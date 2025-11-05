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
    """Students create block-level applications. Authentication required."""
    permission_classes = [IsAuthenticated]
    serializer_class = ApplicationCreateSerializer
    queryset = Application.objects.all()

    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user)

class UserApplicationListView(generics.ListAPIView):
    """List applications made by the authenticated user."""
    permission_classes = [IsAuthenticated]
    serializer_class = ApplicationDetailSerializer

    def get_queryset(self):
        return Application.objects.filter(applicant = self.request.user).order_by("-created_at")
    
class LandlordApplicationListView(generics.ListAPIView):
    """List all applications for blocks managed by the landlord/block manager."""
    permission_classes = [IsLandlordUser]
    serializer_class = ApplicationDetailSerializer

    def get_queryset(self):
        user = self.request.user
        # blocks managed by this user
        blocks = HostelBlock.objects.filter(manager=user)
        return Application.objects.filter(bedspace__room__block__in=blocks).order_by("-created_at")
    
class ApplicationReviewView(generics.GenericAPIView):
    """
    Landlord/block manager can approve or reject applications for their blocks.
    
    POST body:
    - action: "approve" or "reject"
    - accept_deadline: ISO datetime string (required if action is "approve")
    - reason: string (optional, if action is "reject")
    """
    permission_classes = [IsLandlordUser]
    serializer_class = ApplicationDetailSerializer

    def post(self, request, pk, *args, **kwargs):
        app = get_object_or_404(Application, pk=pk)
        block = app.block # application is block-level now

        if not _is_block_manager(request.user, block):
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
        
        action = (request.data.get("action") or "").lower()
        if action == "approve":
            accept_deadline = request.data.get("accept_deadline")
            if not accept_deadline:
                return Response({"detail": "accept_deadline is required for approval."}, status=status.HTTP_400_BAD_REQUEST)
            try:
                from django.utils.dateparse import parse_datetime
                deadline_dt = parse_datetime(accept_deadline)
                if deadline_dt is None:
                    raise ValueError("Invalid datetime format.")
                if timezone.is_naive(deadline_dt):
                    from django.utils import timezone
                    deadline_dt = timezone.make_aware(deadline_dt, timezone.get_current_timezone())
            except Exception as exc:
                return Response({"detail": f"Invalid accept_deadline: {str(exc)}"}, status=status.HTTP_400_BAD_REQUEST)
            
            try:
                app.approve(by_user=request.user, accept_deadline=deadline_dt)
            except Exception as exc:
                return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            return Response({"detail": "Approved", "accept_deadline": deadline_dt}, status=status.HTTP_200_OK)
        
        elif action == "reject":
            reason = request.data.get("reason", "")
            try:
                app.reject(by_user=request.user, reason=reason)
            except Exception as exc:
                return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            return Response({"detail": "Application rejected"}, status=status.HTTP_200_OK)
        
        else:
            return Response({"detail": "Unknown action. Use 'approve' or 'reject'."}, status=status.HTTP_400_BAD_REQUEST)
