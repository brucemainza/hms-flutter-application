from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from ..models import User, HostelBlock, Room, bedspace
from .serializers import *

class UserSignupAPIView(generics.CreateAPIView):
    serializer_class = UserSignupSerializer

    def perform_create(self, serializer):
        user = serializer.save()
        user.set_unusable_password()
        user.save()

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
    
class HostelBlockListView(generics.ListAPIView):
    queryset = HostelBlock.objects.all()
    serializer_class = HostelBlockSerializer
    permission_classes = [IsAuthenticated]

class RoomListView(generics.ListAPIView):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer
    permission_classes = [IsAuthenticated]

class BedspaceListView(generics.ListAPIView):
    queryset = bedspace.objects.all()
    serializer_class = BedspaceSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        room_id = self.kwargs.get('room_id')
        return bedspace.objects.filter(room_id=room_id)