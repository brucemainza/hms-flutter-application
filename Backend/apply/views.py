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
from .models import Application, ContractTemplate, Contract, STATUS_OFFERED, STATUS_ACCEPTED
from .API.serializers import *
from onboard.permissions import IsLandlordUser
from .utils import html_to_pdf_and_attach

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
    permission_classes = [AllowAny]
    serializer_class = ApplicationDetailSerializer

    def get_queryset(self):
        user = self.request.user
        if not getattr(user, "is_authenticated", False):
            return Application.objects.none()
        # blocks managed by this user
        blocks = HostelBlock.objects.filter(manager=user)
        return Application.objects.filter(block__in=blocks).order_by("-created_at")
    
class ApplicationReviewView(generics.GenericAPIView):
    """
    Landlord/block manager can offer or reject applications.

    POST body:
    - action: "offer" or "reject"
    - accept_deadline: ISO datetime string (required if action == "offer")
    - reason: (optional, if action == "reject")
    """
    permission_classes = [IsLandlordUser]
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
                app.offer(by_user=request.user, accept_deadline=deadline_dt)
            except Exception as exc:
                return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            return Response({"detail": "Offered", "accept_deadline": deadline_dt}, status=status.HTTP_200_OK)
        
        elif action == "reject":
            reason = request.data.get("reason", "")
            try:
                app.reject(by_user=request.user, reason=reason)
            except Exception as exc:
                return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
            return Response({"detail": "Application rejected"}, status=status.HTTP_200_OK)
        
        else:
            return Response({"detail": "Unknown action. Use 'approve' or 'reject'."}, status=status.HTTP_400_BAD_REQUEST)
        
# ---- Contract filling (applicant enters data before finalization) ----
class ContractFillView(generics.UpdateAPIView):
    """
    Applicant fills editable contract fields (name, dates, duration, signature_text draft).
    Only applicant, and only while contract not immutable.
    PATCH/PUT body may include:
      applicant_name, start_date (YYYY-MM-DD), end_date (YYYY-MM-DD),
      stay_duration_months, signature_text
    """
    permission_classes = [IsStudentUser]
    serializer_class = ContractFillSerializer
    queryset = Contract.objects.all()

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
        if obj.application.applicant_id != user.pk and not obj.application.block.manager_id == user.pk and not user.groups.filter(name="Landlord").exists():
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
        serializer.save()
    
class ContractUploadView(generics.UpdateAPIView):
    """
    Upload a signed contract document. Only the applicant can upload, and only if the contract is not immutable.
    """
    permission_classes = [IsAuthenticated]
    serializer_class = ContractUploadSerializer
    queryset = Contract.objects.all()

    def get_object(self):
        obj = super().get_object()
        # only applicant may upload signed document
        user = self.request.user
        # allow applicant OR block manager / landlord group to upload
        if not (obj.application.applicant_id == user.pk or _is_block_manager(user, obj.application.block)):
            self.permission_denied(self.request, message="Not authorized to upload contract document for this application.")
        if obj.immutable:
            self.permission_denied(self.request, message="Contract is immutable; cannot upload document.")
        return obj
    
    def put(self, request, *args, **kwargs):
        return self.update(request, *args, **kwargs)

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
        if app_obj.status != STATUS_OFFERED:
            return Response({"detail": "Applicant must be OFFERED befrore finalizing contract."}, status=status.HTTP_400_BAD_REQUEST)
        if app_obj.accept_deadline and timezone.now() > app_obj.accept_deadline:
            return Response({"detail": "Offer has expired."}, status=status.HTTP_400_BAD_REQUEST)
        
        html_string = request.data.get("contract_html")
        html_url = request.data.get("contract_url")
        if not (html_string or html_url):
            return Response({"detail": "Either contract_html or contract_url must be provided."}, status=status.HTTP_400_BAD_REQUEST)
        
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
            # Generate and attach PDF/HTML
            html_to_pdf_and_attach(contract, html_string=html_string, html_url=html_url, sanitize=True)
            contract.signature_text = request.data.get("signature_text", contract.signature_text)
            contract.signed_by_applicant = True
            contract.save(update_fields=["signature_text", "signed_by_aplicant"])

            # Now finalize and assign room
            contract.finalize_and_assign(by_user=user)

            # update application status to ACCEPTED
            app_obj.status = STATUS_ACCEPTED
            app_obj.processed_at = timezone.now()
            app_obj.save(update_fields=["status", "processed_at"])

        except DjangoValidationError as ve:
            return Response({"detail": str(ve)}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as exc:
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