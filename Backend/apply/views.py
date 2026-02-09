from django.utils import timezone
from django.forms import ValidationError as DjangoValidationError
from django.shortcuts import get_object_or_404
from django.db.models import Sum, Count
from django.db.models.functions import TruncMonth, TruncYear
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import generics, status
from rest_framework.views import APIView

from django.conf import settings

from .models import Application, Payment, Contract
from apply.API.serializers import ApplicationCreateSerializer, ApplicationDetailSerializer, PaymentInitiateSerializer, PaymentSerializer, PaymentHistorySerializer
from apply.services.payment_gateway import payment_gateway
from onboard.permissions import *
from onboard.models import HostelBlock
from .models import Application, ContractTemplate, Contract, STATUS_PENDING, STATUS_OFFERED, STATUS_ACCEPTED, STATUS_CANCELLED, Notification
from .API.serializers import *
from onboard.permissions import IsLandlordUser
from .utils import html_to_pdf_and_attach, render_contract_html

from datetime import datetime, timedelta
import json
import logging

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

# Download contract PDF with proper headers
class ContractDownloadView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request, pk):
        from django.http import FileResponse, Http404
        import os
        
        try:
            contract = Contract.objects.get(pk=pk)
        except Contract.DoesNotExist:
            raise Http404("Contract not found")
        
        # Check permissions
        user = request.user
        if (contract.application.applicant_id != user.pk and 
            contract.application.block.landlord_id != user.pk and 
            not user.groups.filter(name="Landlord").exists()):
            return Response(
                {"error": "Not authorized to download this contract"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        if not contract.signed_document:
            return Response(
                {"error": "Contract PDF not available yet"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Serve the file
        file_path = contract.signed_document.path
        if not os.path.exists(file_path):
            return Response(
                {"error": "Contract file not found on server"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        response = FileResponse(
            open(file_path, 'rb'),
            content_type='application/pdf'
        )
        response['Content-Disposition'] = f'attachment; filename="contract_{contract.id}.pdf"'
        return response
    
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
    
logger = logging.getLogger(__name__)

class PaymentInitiateView(APIView):
    """
    Initiate a payment for a finalized contract.
    POST: { contract_id, payment_method, phone_number (for mobile money) }
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = PaymentInitiateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        contract_id = serializer.validated_data['contract_id']
        payment_method = serializer.validated_data['payment_method']
        phone_number = serializer.validated_data.get('phone_number')

        contract = get_object_or_404(Contract, pk=contract_id)

        # Verify user is the applicant
        if contract.application.applicant != request.user:
            return Response(
                {"detail": "You can only pay for your own contracts."},
                status=status.HTTP_403_FORBIDDEN
            )
        # Check for existing pending payment
        existing_pending = Payment.objects.filter(
            contract=contract,
            status='pending'
        ).first()

        if existing_pending:
            if existing_pending.created_at > timezone.now() - timedelta(minutes=30):
                gateway_result = payment_gateway.initiate_payment(existing_pending)
                return Response({
                    "detail": "Existing payment session reused.",
                    "payment": PaymentSerializer(existing_pending).data,
                    "payment_url": gateway_result.get('payment_url'),
                })
            else:
                # Cancel old pending payment
                existing_pending.status = 'cancelled'
                existing_pending.save(update_fields=['status', 'updated_at'])

        payment = Payment.objects.create(
            payer=request.user,
            contract=contract,
            hostel_block=contract.application.block,
            landlord=contract.application.block.landlord,
            amount=contract.application.block.bedspace_price,
            payment_method=payment_method,
            phone_number=phone_number,
            payment_period_start=contract.start_date,
            payment_period_end=contract.end_date,
        )

        gateway_result = payment_gateway.initiate_payment(payment)
        if gateway_result['success']:
            payment.gateway_reference = gateway_result.get('gateway_reference')
            payment_status = 'processing'
            payment.save(update_fields=['gateway_reference', 'status', 'updated_at'])

            # In test mode, mark payment successful immediately.
            if payment_gateway.test_mode:
                payment.mark_success(
                    gateway_reference=gateway_result.get('gateway_reference', f"TEST-{payment.reference}"),
                    gateway_response={'test_mode': True, 'message': 'Auto-marked success on initiate'}
                )

            return Response({
                "detail": "Payment initiated successfully.",
                "payment": PaymentSerializer(payment).data,
                "payment_url": gateway_result.get('payment_url'),
            }, status=status.HTTP_201_CREATED)
        else:
            payment.status = 'failed'
            payment.status_message = gateway_result.get('message')
            payment.save(update_fields=['status', 'status_message', 'updated_at'])

            return Response({
                "detail": gateway_result.get('message', 'Failed to initiate payment.'),
            }, status=status.HTTP_400_BAD_REQUEST)
        
class PaymentWebhookView(APIView):
    
    permission_classes = [AllowAny]

    def post(self,request, *args, **kwargs):
        signature = request.headers.get('X-Webhook-Signature', '')

        # Verify webhook signature
        raw_body = request.body
        if not payment_gateway.verify_webhook_signature(raw_body, signature):
            logger.warning("Invalid webhook signature received")
            return Response({"detail": "Invalid signature"}, status=status.HTTP_401_UNAUTHORIZED)
        
        # Parse webhook payload
        try:
            if request.content_type == 'application/x-www-form-urlencoded':
                payload = request.POST.dict()
            else:
                payload = json.loads(raw_body) if isinstance(raw_body, bytes) else request.data
        except json.JSONDecodeError:
            return Response({"detail": "Invalid JSON payload"}, status=status.HTTP_400_BAD_REQUEST)
        
        reference = payload.get('reference') or payload.get('data', {}).get('reference')
        gateway_status = payload.get('status') or payload.get('data', {}).get('status')
        gateway_reference = payload.get('gateway_reference') or payload.get('data', {}).get('id')

        if not reference:
            logger.error(f"Webhook missing reference: {payload}")
            return Response({"detail": "Missing reference"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            payment = Payment.objects.get(reference=reference)
        except Payment.DoesNotExist:
            logger.error(f"Payment not found for reference: {reference}")
            return Response({"detail": "Payment not found"}, status=status.HTTP_404_NOT_FOUND)

        # update payment based on status
        logger.info(f"Webhook received payment {reference}: status={gateway_status}")

        if gateway_status in ['success', 'successful', 'completed']:
            # Idempotency: avoid re-marking if already successful
            if payment.status == 'success' or (payment.contract and payment.contract.payment_made):
                logger.info(f"Payment {reference} already processed; skipping re-mark.")
                return Response({"detail": "Already processed"}, status=status.HTTP_200_OK)
            payment.mark_success(
                gateway_reference=gateway_reference,
                gateway_response=payload
            )
            logger.info(f"Payment {reference} marked as successful")

        elif gateway_status in ['failed', 'failure', 'declined']:
            payment.mark_failed(
                message=payload.get('message', 'Payment failed'),
                gateway_response=payload
            )
            logger.info(f"Payment {reference} marked as failed")

        elif gateway_status in ['pending', 'processing']:
            payment.status = 'processing'
            payment.gateway_response = payload
            payment.save(update_fields=['status', 'gateway_response', 'updated_at'])

        return Response({"detail": "Webhook processed"}, status=status.HTTP_200_OK)
    
class PaymentVerifyView(APIView):
    """
    Manually verify payment status (called by frontend after redirect)
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, reference, *args, **kwargs):
        payment = get_object_or_404(Payment, reference=reference)

        # Verify user has access
        if payment.payer != request.user and payment.landlord != request.user:
            return Response({"detail": "Not Authorized."}, status=status.HTTP_403_FORBIDDEN)

        if payment.status in ['pending', 'processing']:
            gateway_result = payment_gateway.verify_payment(reference)

            if gateway_result.get('success') and gateway_result.get('status') == 'success':
                payment.mark_success(
                    gateway_reference=gateway_result.get('gateway_reference'),
                    gateway_response=gateway_result
                )
            elif gateway_result.get('status') in ['failed', 'declined']:
                payment.mark_failed(
                    message=gateway_result.get('message'),
                    gateway_response=gateway_result
                )
            # In test mode, auto-mark as success if gateway says it's processing
            elif payment_gateway.test_mode and gateway_result.get('status') == 'processing':
                payment.mark_success(
                    gateway_reference=gateway_result.get('gateway_reference', f"TEST-{payment.reference}"),
                    gateway_response={'test_mode': True, 'message': 'Auto-marked success in test mode'}
                )

        return Response(PaymentSerializer(payment).data)
    
class PaymentSimulateView(APIView):
    """
    DEV ONLY: Simulate successful payment for testing. Remove in production
    """
    permission_classes = [AllowAny]

    def get(self, request, reference, *args, **kwargs):
        # Allow in debug or test mode (no credentials/gateway configured)
        from django.conf import settings as dj_settings
        allow_sim = getattr(dj_settings, 'DEBUG', False) or not getattr(dj_settings, 'PAYMENT_GATEWAY_API_KEY', '')
        if not allow_sim:
            return Response({"detail": "Not Available"}, status=status.HTTP_404_NOT_FOUND)
        
        payment =  get_object_or_404(Payment, reference=reference)

        html = f"""
        <html>
        <head>
            <title>Simulate Payment</title>
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <style>
                body {{ font-family: sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; }}
                .card {{ border: 1px solid #ccc; padding: 20px; border-radius: 8px; }}
                .btn {{ padding: 10px 20px; color: white; border: none; border-radius: 4px; cursor: pointer; display: block; width: 100%; margin: 10px 0; font-size: 16px; }}
                .btn-success {{ background-color: #28a745; }}
                .btn-danger {{ background-color: #dc3545; }}
            </style>
        </head>
        <body>
            <div class="card">
                <h1>Test Payment Gateway</h1>
                <p><strong>Reference:</strong> {payment.reference}</p>
                <p><strong>Amount:</strong> {payment.amount} {payment.currency}</p>
                <p><strong>Hostel:</strong> {payment.hostel_block.name}</p>
                <form method="post" action="/api/payments/webhook/">
                    <input type="hidden" name="reference" value="{payment.reference}">
                    <input type="hidden" name="gateway_reference" value="SIMULATED-{payment.reference}">
                    <!-- Buttons send their value as 'status' when clicked -->
                    <button type="submit" name="status" value="success" class="btn btn-success">Simulate Successful Payment</button>
                    <button type="submit" name="status" value="failed" class="btn btn-danger">Simulate Failed Payment</button>
                </form>
            </div>
        </body>
        </html>
        """
        from django.http import HttpResponse
        return HttpResponse(html)
    
    def post(self, request, reference, *args, **kwargs):
        from django.conf import settings as dj_settings
        allow_sim = getattr(dj_settings, 'DEBUG', False) or not getattr(dj_settings, 'PAYMENT_GATEWAY_API_KEY', '')
        if not allow_sim:
            return Response({"detail": "Not Available"}, status=status.HTTP_404_NOT_FOUND)
        
        payment = get_object_or_404(Payment, reference=reference)
        action = request.data.get('action') or request.POST.get('action')
        if action == 'success':
            payment.mark_success(gateway_reference=f"SIM-{reference}")
            return Response({"detail": "Payment marked as successful."})
        else:
            payment.mark_failed(message="Simulated failure.")
            return Response({"detail": "Payment marked as failed."})
        

class TenantPaymentHistoryView(generics.ListAPIView):
    """
    List payment history for authenticated tenant user.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = PaymentHistorySerializer

    def get_queryset(self):
        return Payment.objects.filter(payer=self.request.user).order_by("-created_at")
    
class LandlordPaymentHistoryView(generics.ListAPIView):
    """
    List payments received by the landlord.
    Supports filtering by hostel_block, status, date range.
    """
    permission_classes = [IsLandlordUser]
    serializer_class = PaymentSerializer

    def get_queryset(self):
        qs = Payment.objects.filter(landlord=self.request.user)

        block_id = self.request.query_params.get('block_id')
        if block_id:
            qs = qs.filter(hostel_block_id=block_id)

        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')
        if start_date:
            qs = qs.filter(created_at__date__gte=start_date)
        if end_date:
            qs = qs.filter(created_at__date__lte=end_date)
        
        return qs.order_by('-created_at')

class FinancialReportView(APIView):
    """
    Supports monthly and yearly aggregation.
    """
    permission_classes = [IsLandlordUser]

    def get(self, request, *args, **kwargs):
        user = request.user

        # Get filter parameter
        block_id = request.query_params.get('block_id')
        period = request.query_params.get('period', 'monthly')  # 'monthly' or 'yearly'
        year = request.query_params.get('year', timezone.now().year)

        qs = Payment.objects.filter(
            landlord = user,
            status='success'
        )
        if block_id:
            qs = qs.filter(hostel_block_id=block_id)
        
        qs = qs.filter(paid_at__year=year)

        if period == 'yearly':
            aggregated = qs.annotate(
                period=TruncYear('paid_at')
            ).values('period').annotate(
                total_amount=Sum('amount'),
                payment_count=Count('id')
            ).order_by('period')
        else:
            aggregated = qs.annotate(
                period=TruncMonth('paid_at')
            ).values('period').annotate(
                total_amount=Sum('amount'),
                payment_count=Count('id')
            ).order_by('period')

        totals = qs.aggregate(
            total_revenue=Sum('amount'),
            total_payments=Count('id')
        )

        per_hostel = qs.values(
            'hostel_block__id',
            'hostel_block__name'
        ).annotate(
            total_amount=Sum('amount'),
            payment_count=Count('id')
        ).order_by('-total_amount')

        recent_payments = PaymentHistorySerializer(
            qs.order_by('-paid_at')[:10],
            many=True
        ).data

        return Response({
            'year': year,
            'period': period,
            'summary': {
                'total_revenue': totals['total_revenue'] or 0,
                'total_payments': totals['total_payments'] or 0,
                'currency': 'ZMW',
            },
            'breakdown_by_period': [
                {
                    'period': entry['period'],
                    'total_amount': entry['total_amount'],
                    'payment_count': entry['payment_count'],
                }
                for entry in aggregated
            ],
            'breakdown_by_hostel': [
                {
                    'hostel_block_id': entry['hostel_block__id'],
                    'hostel_block_name': entry['hostel_block__name'],
                    'total_amount': entry['total_amount'],
                    'payment_count': entry['payment_count'],
                }
                for entry in per_hostel
            ],
            'recent_payments': recent_payments
        })
    
