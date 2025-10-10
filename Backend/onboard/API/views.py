from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from ..models import User, HostelBlock, Room, bedspace
from .serializers import *
from ..permissions import IsAdminUser, IsLandlordUser, IsStudentUser
from rest_framework.views import APIView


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
        errors.update(user_serializer.errors)
        errors.update(password_serializer.errors)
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
    
class HostelBlockListCreateView(generics.ListCreateAPIView):
    queryset = HostelBlock.objects.all()
    serializer_class = HostelBlockSerializer
    permission_classes = [IsLandlordUser]
    
class HostelBlockListView(generics.ListAPIView):
    queryset = HostelBlock.objects.all()
    serializer_class = HostelBlockSerializer
    permission_classes = [AllowAny]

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
    permission_classes = [IsLandlordUser | IsStudentUser]

class BedspaceListCreateView(generics.ListCreateAPIView):
    queryset = bedspace.objects.all()
    serializer_class = BedspaceSerializer
    permission_classes = [IsLandlordUser]

    def get_queryset(self):
        room_id = self.kwargs.get('room_id')
        return bedspace.objects.filter(room_id=room_id)
    
    def perform_create(self, serializer):
        room_id = self.kwargs.get('room_id')
        room = Room.objects.get(id=room_id)
        serializer.save(room=room)

class BedspaceListView(generics.ListAPIView):
    queryset = bedspace.objects.all()
    serializer_class = BedspaceSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        room_id = self.kwargs.get('room_id')
        return bedspace.objects.filter(room_id=room_id)
    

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
    permission_classes = [IsAdminUser | IsLandlordUser]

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
    
