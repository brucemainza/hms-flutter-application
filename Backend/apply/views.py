from django.utils import timezone
from django.forms import ValidationError as DjangoValidationError
from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import generics, status
from .models import Application
from apply.API.serializers import ApplicationCreateSerializer, ApplicationDetailSerializer
from onboard.permissions import *
from onboard.models import HostelBlock
from .models import Application, ContractTemplate, Contract, STATUS_PENDING, STATUS_OFFERED, STATUS_ACCEPTED, STATUS_CANCELLED, Notification
from .API.serializers import *
from onboard.permissions import IsLandlordUser
from .utils import html_to_pdf_and_attach, render_contract_html

# Create your views here.

def _is_block_manager(user, block):
    if getattr(user, "is_superuser", False):
        return True
    if hasattr(block, "landlord_id") and block.landlord_id == getattr(user, "pk", None):
        return True
    
    #Also check if user has is_landlord flag set
    if getattr(user, "is_landlord", False):
        return True
    
    # Fallback: Check Landlord group membership
    return user.groups.filter(name="Landlord").exists()

class ApplicationCreateView(generics.CreateAPIView):
    """Students create block-level applications. Authentication required."""
    permission_classes = [IsAuthenticated]
    serializer_class = ApplicationCreateSerializer
    queryset = Application.objects.all()

    def perform_create(self, serializer):
        """Set the authenticated user as the applicant and create a notification"""
        application = serializer.save(applicant=self.request.user)
        
        # Create notification for the applicant (tenant)
        hostel_block = application.block
        Notification.objects.create(
            recipient=self.request.user,
            notification_type='application_received',
            title='Application Submitted',
            message=f'You have applied for accommodation at {hostel_block.name}. Your application has been sent to the hostel landlord.',
            related_application=application,
            related_hostel=hostel_block,
        )

class UserApplicationListView(generics.ListAPIView):
    """List applications made by the authenticated user."""
    permission_classes = [IsAuthenticated]
    serializer_class = ApplicationDetailSerializer

    def get_queryset(self):
        return Application.objects.filter(applicant = self.request.user).order_by("-created_at")
    
class LandlordApplicationListView(generics.ListAPIView):
    """List all applications for blocks managed by the landlord/block manager."""
    permission_classes = [AllowAny]
    serializer_class = ApplicationDetailSerializer

    def get_queryset(self):
        user = self.request.user
        if not getattr(user, "is_authenticated", False):
            return Application.objects.none()
        # blocks managed by this user
        blocks = HostelBlock.objects.filter(landlord=user)
        return Application.objects.filter(block__in=blocks).order_by("-created_at")
    
class ApplicantProfileView(generics.RetrieveAPIView):
    """
    Landlord views detailed profile of an applicant from their application.
    Permission: Only landlord managing the block can view.
    """
    permission_classes = [IsLandlordUser]
    serializer_class = ApplicantProfileSerializer

    def get_object(self):
        application_id = self.kwargs.get('application_id')
        application = get_object_or_404(Application, pk=application_id)

        # Verify landlord manages this block
        if not _is_block_manager(self.request.user, application.block):
            self.permission_denied(self.request, message="You don't manage this block.")

        return application.applicant
    
class ApplicationReviewView(generics.GenericAPIView):
    """
    Landlord/block manager can offer or reject applications.

    POST body:
    - action: "offer" or "reject"
    - accept_deadline: ISO datetime string (required if action == "offer")
    - reason: (optional, if action == "reject")
    """
    permission_classes = [IsAuthenticated]
    serializer_class = ApplicationDetailSerializer

    def post(self, request, pk, *args, **kwargs):
        app = get_object_or_404(Application, pk=pk)
        block = app.block # application is block-level now

        if not _is_block_manager(request.user, block):
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
        
        action = (request.data.get("action") or "").lower()
        if action == "offer":
            accept_deadline = request.data.get("accept_deadline")
            if not accept_deadline:
                return Response({"detail": "accept_deadline is required for approval."}, status=status.HTTP_400_BAD_REQUEST)
            try:
                from django.utils.dateparse import parse_date
                from datetime import datetime, time

                #parse data string (expect "YYYY-MM-DD")
                deadline_date = parse_date(accept_deadline)
                if deadline_date is None:
                    raise ValueError("Invalid date format. Expected YYYY-MM-DD.")
                
                # Convert date to datetime at the end of the day (23:59:59)
                deadline_dt = timezone.make_aware(
                    datetime.combine(deadline_date, time(23, 59, 59))
                )
            except Exception as exc:
                return Response({"detail": f"Invalid accept_deadline: {str(exc)}"}, status=status.HTTP_400_BAD_REQUEST)
            
            try:
                app.offer(by_user=request.user, accept_deadline=deadline_date)
            except Exception as exc:
                return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            return Response({
                "detail": "Application offered successfully." ,
                "accept_deadline": deadline_date.isoformat()
            }, status=status.HTTP_200_OK)
        
        elif action == "reject":
            reason = request.data.get("reason", "")
            try:
                app.reject(by_user=request.user, reason=reason)
            except Exception as exc:
                return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            return Response({"detail": "Application rejected"}, status=status.HTTP_200_OK)
        
        else:
            return Response({"detail": "Unknown action. Use 'offer' or 'reject'."}, status=status.HTTP_400_BAD_REQUEST)
        
class ApplicationAcceptView(generics.GenericAPIView):
    """
    Applicant accepts an offered application.
    Changes application status from OFFERED to ACCEPTED.
    """
    permission_classes = [IsAuthenticated]
    queryset = Application.objects.all()
    serializer_class = ApplicationDetailSerializer

    def post(self, request, pk, *args, **kwargs):
        application = get_object_or_404(Application, pk=pk)

        # Only the applicant can accept their own application
        if application.applicant != request.user:
            return Response({"detail": "Only the applicant can accept this offer."}, status=status.HTTP_403_FORBIDDEN)
        
        # Check if aplication is in OFFERED status
        if application.status != STATUS_OFFERED:
            return Response({"detail": "Application is not in OFFERED status."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if accept_deadline has passed (compare date only)
        if application.accept_deadline:
            today = timezone.now().date()
            if today > application.accept_deadline:
                return Response(
                    {"detail": "The acceptance deadline has passed."},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        try:
            # Call the accept method from the model
            application.accept(by_user=request.user)
            
            # Create a contract for the accepted application if it doesn't exist
            contract = None
            if not hasattr(application, 'contract'):
                contract = Contract.objects.create(
                    application=application,
                    applicant_name=request.user.name or request.user.email,
                )
            else:
                contract = application.contract
            
            return Response(
                {
                    "detail": "Application accepted successfully",
                    "application": ApplicationDetailSerializer(application).data,
                    "contract_id": contract.id if contract else None
                },
                status=status.HTTP_200_OK
            )
        except DjangoValidationError as e:
            return Response(
                {"detail": str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {"detail": f"Error accepting application: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class ApplicationCancelView(generics.GenericAPIView):
    """
    Applicant can cancel their pending application.
    Only pending applications can be cancelled.
    Once cancelled, the user can reapply to the same hostel.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = ApplicationDetailSerializer

    def post(self, request, pk, *args, **kwargs):
        application = get_object_or_404(Application, pk=pk)

        # Only the applicant can cancel their own application
        if application.applicant != request.user:
            return Response({"detail": "Only the applicant can cancel this application."}, status=status.HTTP_403_FORBIDDEN)
        
        # Only pending applications can be cancelled
        if application.status != STATUS_PENDING:
            return Response({"detail": f"Cannot cancel {application.get_status_display()} applications."}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Set status to cancelled
            application.status = STATUS_CANCELLED
            application.processed_at = timezone.now()
            application.save(update_fields=["status", "processed_at"])
            
            # Create notification for the applicant (tenant)
            hostel_block = application.block
            Notification.objects.create(
                recipient=request.user,
                notification_type='application_rejected',
                title='Application Cancelled',
                message=f'You have cancelled your application for {hostel_block.name}. You can reapply anytime if you change your mind.',
                related_application=application,
                related_hostel=hostel_block,
            )
            
            return Response(
                {
                    "detail": "Application cancelled successfully",
                    "application": ApplicationDetailSerializer(application).data
                },
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response(
                {"detail": f"Error cancelling application: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
        
# ---- Contract filling (applicant enters data before finalization) ----
class ContractFillView(generics.UpdateAPIView):
    """
    Applicant fills editable contract fields (name, dates, duration, signature_text draft).
    Only applicant, and only while contract not immutable.
    PATCH/PUT body may include:
      applicant_name, start_date (YYYY-MM-DD), end_date (YYYY-MM-DD),
      stay_duration_months, signature_text
    """
    # Applicants may fill; rely on applicant-id check below rather than role-based blocker
    permission_classes = [IsAuthenticated]
    serializer_class = ContractFillSerializer
    queryset = Contract.objects.all()

    def update(self, request, *args, **kwargs):
        contract = self.get_object()

        # Permission check
        if contract.application.applicant_id != request.user.pk:
            return Response({"detail": "Not authorized to fill contract for this application."}, status=status.HTTP_403_FORBIDDEN)
        if contract.immutable:
            return Response({"detail": "Contract is Finalized; cannot edit."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Update contract fields
        serializer = self.get_serializer(contract, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        # Generate preview HTML WITHOUT landlord signature
        from .utils import render_contract_html
        preview_html = render_contract_html(contract, show_landlord_signature=False)

        return Response({
            "contract": ContractSerializer(contract).data,
            "preview_html": preview_html,
        }, status=status.HTTP_200_OK)

    def get_object(self):
        obj = super().get_object()
        # only applicant may fill/edit contract
        user = self.request.user
        if obj.application.applicant_id != user.pk:
            self.permission_denied(self.request, message="Not authorized to fill contract for this application.")
        if obj.immutable:
            self.permission_denied(self.request, message="Contract is immutable; cannot edit.")
        return obj
    
    def patch(self, request, *args, **kwargs):
        return self.update(request, *args, **kwargs)
    
    def put(self, request, *args, **kwargs):
        return self.update(request, *args, **kwargs)

# Landlord creates templates for a block they manage
class ContractTemplateCreateView(generics.CreateAPIView):
    permission_classes = [IsLandlordUser]
    serializer_class = ContractTemplateSerializer
    queryset = ContractTemplate.objects.all()

    def perform_create(self, serializer):
        serializer.save(landlord=self.request.user)

# List contract templates for blocks managed by the landlord
class ContractTemplateListView(generics.ListAPIView):
    permission_classes = [IsLandlordUser]
    serializer_class = ContractTemplateSerializer

    def get_queryset(self):
        block_id = self.request.query_params.get("block")
        qs = ContractTemplate.objects.filter(landlord=self.request.user)
        if block_id:
            qs = qs.filter(block_id=block_id)
        return qs.order_by("-created_at")

# Applicant views/creates contract for their approved application
class ContractDetailView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ContractSerializer
    queryset = Contract.objects.all()

    def get_object(self):
        obj = super().get_object()
        # only applicant or landlord may view/update (updates prevented once immutable)
        user = self.request.user
        if obj.application.applicant_id != user.pk and not obj.application.block.landlord_id == user.pk and not user.groups.filter(name="Landlord").exists():
            self.permission_denied(self.request, message="Not authorized to create contract for this application.")
        return obj
    
class ContractCreateView(generics.CreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ContractSerializer
    queryset = Contract.objects.all()

    def perform_create(self, serializer):
        # ensure creator is the applicant of the application
        application = serializer.validated_data.get("application")
        user = self.request.user
        if application.applicant_id != user.pk:
            self.permission_denied(self.request, message="Not authorized to create contract for this application.")
        
        # Check if application is in ACCEPTED status
        if application.status != STATUS_ACCEPTED:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"detail": f"Contract can only be created for ACCEPTED applications. Current status: {application.get_status_display()}"})
        
        # Check if contract already exists
        if hasattr(application, 'contract'):
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"detail": "Contract already exists for this application."})
        
        serializer.save()
class ContractFinalizeView(generics.GenericAPIView):
    """
    Finalize a contract by supplying either contract_html ot contract_url.
    Generates PDF server-side, attaches it, and marks contract immutable.
    Only applicant OR block landlord/manager may finalize (typically applicant).
    """
    permission_classes =  [IsAuthenticated]
    serializer_class = ContractSerializer
    queryset = Contract.objects.all()

    def post(self, request, pk, *args, **kwargs):
        contract = get_object_or_404(Contract, pk=pk)
        user = request.user
        app_obj = contract.application

        # permission check
        if app_obj.applicant_id != user.pk and not _is_block_manager(user, app_obj.block):
            return Response({"detail": "Permission denied."}, status=status.HTTP_403_FORBIDDEN)
        if contract.immutable:
            return Response({"detail": "Contract already finalized."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Allow both OFFERED and ACCEPTED status 
        if app_obj.status not in [STATUS_OFFERED, STATUS_ACCEPTED]:
            return Response({"detail": f"Applicant must be in OFFERED or ACCEPTED to finalizing contract. Current status: {app_obj.get_status_display()}"}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check deadline (accept_deadline is a DateField)
        if app_obj.accept_deadline:
            today = timezone.now().date()
            if today > app_obj.accept_deadline:
                return Response({"detail": "Offer has expired."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Expect signature_image upload (base64 or file)
        signature_image = request.FILES.get("signature_image")
        if not signature_image:
            return Response({"detail": "signature_image is required to finalize contract."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate imge file type
        allowed_types = ['image/jpeg', 'image/jpg', 'image/png']
        if signature_image.content_type not in allowed_types:
            return Response({"detail": "Invalid image type. Allowed types are JPEG and PNG."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate file size (max 5MB)
        max_size = 5 * 1024 * 1024 #5MB
        if signature_image.size > max_size:
            return Response({"detail": "Image file size exceeds 5MB limit."}, status=status.HTTP_400_BAD_REQUEST)

        # Basic date validation & duration derivation
        if contract.start_date and contract.end_date and contract.start_date >= contract.end_date:
            return Response({"detail": "start_date must be before end_date."}, status=status.HTTP_400_BAD_REQUEST)
        
        # Derive stay_duration_months if not provided
        if not contract.stay_duration_months and contract.start_date and contract.end_date:
            month_diff = (contract.end_date.year - contract.start_date.year) * 12 + (contract.end_date.month - contract.start_date.month)
            if month_diff <= 0:
                month_diff = 1
            contract.stay_duration_months = month_diff
            contract.save(update_fields=["stay_duration_months"])

        try:
            # Save signature image
            contract.signature_image = signature_image
            contract.signed_at = timezone.now()
            contract.signed_by_applicant = True
            contract.save(update_fields=["signature_image", "signed_at", "signed_by_applicant"])

            # Generate HTML from template
            html_string = render_contract_html(contract, show_landlord_signature=True)


            # Generate and attach PDF/HTML
            html_to_pdf_and_attach(contract, html_string=html_string, sanitize=False) # sanitized during rendering

            # Mark contract immutable (assignment is manual in MVP)
            contract.immutable = True
            contract.save(update_fields=["immutable"])

            # update application status to ACCEPTED
            app_obj.status = STATUS_ACCEPTED
            app_obj.processed_at = timezone.now()
            app_obj.save(update_fields=["status", "processed_at"])

            # Refresh contract to get all updated fields
            contract.refresh_from_db()

        except DjangoValidationError as ve:
            return Response({"detail": str(ve)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
            import traceback
            import logging
            logger = logging.getLogger(__name__)
            logger.error(f"Contract finalization error: {traceback.format_exc()}")
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(ContractSerializer(contract).data, status=status.HTTP_200_OK)
    
class ContractPaymentView(generics.GenericAPIView):
    """
    Mark payment complete for a finalized contract.
    Only applicant can record payment. Auto-cancels other applications.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = ContractSerializer
    queryset = Contract.objects.all()

    def post(self, request, pk, *args, **kwargs):
        contract = get_object_or_404(Contract, pk=pk)
        user = request.user

        if contract.application.applicant_id != user.pk:
            return Response({"detail": "Only applicant can record payment."}, status=status.HTTP_403_FORBIDDEN)
        
        try:
            contract.mark_payment(by_user=user)
        except DjangoValidationError as ve:
            return Response({"detail": str(ve)}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response({"detail": "Payment recorded successfully."}, status=status.HTTP_200_OK)
    
class NotificationListView(generics.ListAPIView):
    """
    List all notifications for the authenticated user.
    Query params:
        - unread_only=true: Filter to unread notifications only
    """
    permission_classes = [IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        qs = Notification.objects.filter(recipient=self.request.user)
        if self.request.query_params.get('unread_only') == 'true':
            qs = qs.filter(is_read=False)
        return qs.order_by('-created_at')
    
class NotificationMarkReadView(generics.GenericAPIView):
    """
    Mark notification(s) as read.
    POST body:
        - notification_ids: list of notification IDs to mark as read
        - OR mark_all: true to mark all notifications as read
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        notification_ids = request.data.get('notification_ids', [])
        mark_all = request.data.get('mark_all', False)

        if mark_all:
            count = Notification.objects.filter(
                recipient=request.user,
                is_read=False
            ).update(is_read=True)
            return Response({'detail': f'{count} notifications marked as read.'})
        
        if not notification_ids:
            return Response(
                {'detail': 'Provide notification_ids or select mark_all=true.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        count = Notification.objects.filter(
            recipient=request.user,
            id__in=notification_ids,
            is_read=False
        ).update(is_read=True)

        return Response({'detail': f'{count} notifications marked as read.'})
    
class NotificationCountView(generics.GenericAPIView):
    """
    Get count of unread notifications for the authenticated user.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        count = Notification.objects.filter(
            recipient=request.user,
            is_read=False
        ).count()
        return Response({'unread_count': count})