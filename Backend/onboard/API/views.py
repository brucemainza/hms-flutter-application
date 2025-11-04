from rest_framework import generics, status, filters
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.forms import PasswordResetForm
from ..models import User, HostelBlock, Room, Bedspace
from .serializers import *
from ..permissions import *
from ..service import assign_bedspace_to_user as assign_bedspace
from django.core.exceptions import ValidationError
from django_filters.rest_framework import DjangoFilterBackend
from django.apps import apps

class OnboardingOptionsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, *args, **kwargs):
        """
        Returns a small JSON structure describing required/optional fields based on user role.
        Client can use this to dynamically build onboarding forms.
        """
        # base fields any signup needs
        common_required = ["email", "name", "password", "confirm_password", "role"]
        # derive role choice from the User model (role field choices)
        try:
            role_choices = User._meta.get_field('role').choices
        except Exception:
            # fallback if field not found
            role_choices = [("student", "Student"), ("SuperAdmin", "Landlord"),]

        roles = {}
        for key, display in role_choices:
            if key == "student":
                roles[key] = {
                    "display": display,
                    "required_fields": common_required + ["university", "studentid"],
                    "optional_fields": ["gender", "dob", "phone", "emergencyCont", "address", "profile_picture"]
                }
            elif key == "SuperAdmin":
                roles[key] = {
                    "display": display,
                    "required_fields": common_required,
                    "optional_fields": ["phone", "gender"]
                }

        return Response({"roles": roles}, status=200)


class UserSignupAPIView(generics.CreateAPIView):
    serializer_class = UserSignupSerializer

    def perform_create(self, serializer):
        user = serializer.save()
        user.set_unusable_password()
        user.save()

class RegisterUserView(APIView):
    def post(self, request):
        user_serializer = UserSignupSerializer(data=request.data)
        password_serializer = PasswordSetupSerializer(data=request.data)
        if user_serializer.is_valid() and password_serializer.is_valid():
            user = user_serializer.save()
            password = password_serializer.validated_data['password']
            user.set_password(password)
            user.save()
            return Response({"detail": "User registered successfully"}, status=status.HTTP_201_CREATED)
        errors = {}
        if not password_serializer.is_valid():
            errors.update(password_serializer.errors)
        errors.update(user_serializer.errors)
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)
  
class PasswordSetupAPIView(generics.GenericAPIView):
    serializer_class = PasswordSetupSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        user_id = kwargs.get('user_id')
        user = User.objects.get(id=user_id)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        password = serializer.validated_data['password']
        user.set_password(password)
        user.save()
        return Response({"detail": "Password set successfully"}, status=status.HTTP_200_OK)
    
class LogoutView(APIView):
    permission_classes = [IsAuthenticated,]

    def post(self, request, *args, **kwargs):
        """
        Blacklist the provided refresh token. Client must send {"refresh": "<token>"}.
        """
        refresh_token = request.data.get("refresh")
        if not refresh_token:
            return Response({"detail": "This field is required."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"detail": "Logout successful."}, status=status.HTTP_200_OK)
    
class PasswordResetView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        """
        Accepts {"email": "..."} and uses Django's PasswordResetForm to send a reset email.
        Email backend must be configured to send emails. tests use the console or locmem backend.
        """
        email = request.data.get('email')
        if not email:
            return Response({"email": "This field is required."}, status=status.HTTP_400_BAD_REQUEST)
        form = PasswordResetForm(data={'email': email})
        if form.is_valid():
            form.save(
                request=request,
                use_https=request.is_secure(),
            ) #uses configured EMAIL_BACKEND
            return Response({"detail": "Password reset email sent."}, status=status.HTTP_200_OK)
        return Response(form.errors, status=status.HTTP_400_BAD_REQUEST)
    
class HostelBlockListCreateView(generics.ListCreateAPIView):
    queryset = HostelBlock.objects.all()
    serializer_class = HostelBlockSerializer
    permission_classes = [IsLandlordUser]
    
class HostelBlockListView(generics.ListAPIView):
    queryset = HostelBlock.objects.all()
    serializer_class = HostelBlockSerializer
    permission_classes = [AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['name', 'location']  # Add fields you want to filter
    search_fields = ['name', 'location']     # Add fields you want to search by

    def get(self, request, *args, **kwargs):
        """
        Return list of hostel blocks with:
          - id, name, location
          - available_rooms_count (sum of empty bedspaces across rooms in the block)
          - has_vacancy (boolean)
          - min_price (lowest room.price_per_month in the block) or null
          - is_in_wishlist (bool) if authenticated user
          -wishlist_count (total number of wishlists containing this block)
        """

        try:
            Wishlist = apps.get_model('onboard', 'Wishlist')
        except (LookupError, ValueError):
            Wishlist = None

        blocks = HostelBlock.objects.all().order_by('name')
        data = []
        for block in blocks:
            rooms = Room.objects.filter(block=block).prefetch_related('bedspaces')
            available_count = 0
            prices = []
            for r in rooms:
                available_count += r.bedspaces.filter(occupant__isnull=True).count()
                if getattr(r, "price_per_month", None) is not None:
                    prices.append(r.price_per_month)
            min_price = min(prices) if prices else None

            # Wishlist info
            wishlist_count = Wishlist.objects.filter(block=block).count() if Wishlist else 0
            is_in_wishlist = False
            if Wishlist is not None and request.user.is_authenticated:
                is_in_wishlist = Wishlist.objects.filter(block=block, user=request.user).exists()

            data.append({
                "id": block.id,
                "name": getattr(block, "name", None),
                "location": getattr(block, "location", None),
                "available_bedspaces": available_count,
                "has_vacancy": available_count > 0,
                "min_price": min_price,
                "wishlist_count": wishlist_count,
                "is_in_wishlist": is_in_wishlist,
            })
        return Response(data, status=status.HTTP_200_OK)


class RoomListCreateView(generics.ListCreateAPIView):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [IsLandlordUser]

    def get_queryset(self):
        block_id = self.kwargs.get('block_id')
        return Room.objects.filter(block_id=block_id)
    
    def perform_create(self, serializer):
        block_id = self.kwargs.get('block_id')
        block = HostelBlock.objects.get(id=block_id)
        serializer.save(block=block)

class RoomListView(generics.ListAPIView):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [IsLandlordOrReadOnly]

class BedspaceListCreateView(generics.ListCreateAPIView):
    queryset = Bedspace.objects.all()
    serializer_class = BedspaceSerializer
    permission_classes = [IsLandlordUser]

    def get_queryset(self):
        room_id = self.kwargs.get('room_id')
        return Bedspace.objects.filter(room_id=room_id)
    
    def perform_create(self, serializer):
        room_id = self.kwargs.get('room_id')
        room = Room.objects.get(id=room_id)
        serializer.save(room=room)

class BedspaceListView(generics.ListAPIView):
    queryset = Bedspace.objects.all()
    serializer_class = BedspaceSerializer
    permission_classes = [IsLandlordOrReadOnly]

    def get_queryset(self):
        room_id = self.kwargs.get('room_id')
        return Bedspace.objects.filter(room_id=room_id)
    

class FinancialReportView(generics.GenericAPIView):
    permission_classes = [IsLandlordUser]

    def get(self, request, *args, **kwargs):
        # Placeholder for financial report logic
        report_data = {
            "total_revenue": 100000,
            "total_expenses": 50000,
            "net_profit": 50000
        }
        return Response(report_data, status=status.HTTP_200_OK)

class DamageReportView(generics.GenericAPIView):
    permission_classes = [IsLandlordUser]

    def get(self, request, *args, **kwargs):
        # Placeholder for damage report logic
        damage_reports = [
            {"id": 1, "description": "Broken window in Room 101", "status": "Pending"},
            {"id": 2, "description": "Leaking faucet in Room 202", "status": "In Progress"},
        ]
        return Response(damage_reports, status=status.HTTP_200_OK)
    
class BedspaceApplicationView(generics.GenericAPIView):
    permission_classes = [IsStudentUser]
    serializer_class = BedspaceSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(occupant=request.user)
        return Response({"detail": "Bedspace application submitted"}, status=status.HTTP_201_CREATED)
    
class AssignBedspaceView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, bedspace_id=None, *args, **kwargs):
        bedspace_id = bedspace_id or request.data.get('bedspace_id')
        if not bedspace_id:
            return Response({"bedspace_id": "This field is required"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            bed = assign_bedspace(request.user, bedspace_id)
        except ValidationError as exc:
            payload = exc.message_dict if hasattr(exc, 'message_dict') else {'detail': str(exc)}
            return Response(payload, status=status.HTTP_400_BAD_REQUEST)
        return Response({"detail": "Bedspace assigned successfully"}, status=status.HTTP_200_OK)
    
# Additional views for retrieving, updating, and deleting individual HostelBlocks, Rooms, and Bedspaces

class HostelBlockDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = HostelBlock.objects.all()
    serializer_class = HostelBlockSerializer
    permission_classes = [IsLandlordUser]

class RoomDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [IsLandlordUser]

class BedspaceDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Bedspace.objects.all()
    serializer_class = BedspaceSerializer
    permission_classes = [IsLandlordUser]

# This is so that users can view their own profile andcalso update it.

class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSignupSerializer
    permission_classes = [AllowAny]
    def get_object(self):
        return self.request.user

class TenantRegisterView(APIView):
    permission_classes = (AllowAny,)

    def get(self, request, *args, **kwargs):
        #return onboarding metadata for tenant registration
        resp = OnboardingOptionsView().get(request)
        role_data = resp.data.get('roles', {}).get('student', {})
        return Response(role_data, status=status.HTTP_200_OK)

    def post(self, request, *args, **kwargs):
        data = request.data.copy()
        data['role'] = 'student' # server-enforced role
        serializer = UserSignupSerializer(data=data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"detail": "Tenant registered successfully"}, status=status.HTTP_201_CREATED)

class LandlordRegisterView(APIView):
    permission_classes = (AllowAny)

    def get(self, request, *args, **kwargs):
        #return onboarding metadata for landlord registration
        resp = OnboardingOptionsView().get(request)
        role_data = resp.data.get('roles', {}).get('SuperAdmin', {})
        return Response(role_data, status=status.HTTP_200_OK)

    def post(self, request, *args, **kwargs):
        data = request.data.copy()
        data['role'] = 'SuperAdmin' # server-enforced role
        serializer = UserSignupSerializer(data=data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({'detail': 'Landlord registered - pending verification'}, status=status.HTTP_201_CREATED)