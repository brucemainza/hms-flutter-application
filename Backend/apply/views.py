from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import generics, status
from .models import Application
from apply.API.serializers import ApplicationCreateSerializer, ApplicationDetailSerializer
from onboard.permissions import *
from onboard.models import HostelBlock, Room, Bedspace

# Create your views here.

def _is_block_manager(user, block):
    if getattr(user, "is_superuser", False):
        return True
    if hasattr(block, "manager_id") and block.manager_id == getattr(user, "pk", None):
        return True
    # also allow users in Landlord group
    return user.groups.filter(name="Landlord").exists()

class ApplicationCreateView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = ApplicationCreateSerializer
    queryset = Application.objects.all()

    def perform_create(self, serializer):
        serializer.save()

class UserApplicationListView(generics.ListAPIView):
    permission_classes = [IsLandlordUser]
    serializer_class = ApplicationDetailSerializer

    def get_queryset(self):
        return Application.objects.filter(applicant = self.request.user).order_by("-created_at")
    
class ApplicationReviewView(generics.GenericAPIView):
    permission_classes = [IsAuthenticated, IsLandlordUser]
    serializer_class = ApplicationDetailSerializer

    def post(self, request, pk, *args, **kwargs):
        """
        POST with {"action": "approve"} or {"action": "reject", "reason": "..."}
        Only block manager / landlord can approve/reject.
        """

        app = get_object_or_404(Application, pk=pk)
        block = app.bedspace.room.block
        if not _is_block_manager(request.user, block):
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
        
        action = request.data.get("action")
        if action == "approve":
            try:
                assigned = app.approve(by_user=request.user)
            except Exception as exc:
                return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            return Response({"detail": "Approved", "bedspace_id": assigned.pk}, status=status.HTTP_200_OK)
        elif action == "reject":
            reason = request.data.get("reason")
            app.reject(by_user=request.user, reason=reason)
            return Response({"detail": "Rejected"}, status=status.HTTP_200_OK)
        else:
            return Response({"detail": "Unknown action"}, status=status.HTTP_400_BAD_REQUEST)