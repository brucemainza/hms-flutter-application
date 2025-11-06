from django.db import models, transaction
from django.conf import settings
from django.core.exceptions import ValidationError
from django.utils import timezone
from django.apps import apps
# import existing bedspace model and assignment service
from onboard.models import Bedspace
from onboard.service import assign_bedspace_to_user

# Create your models here.
User = settings.AUTH_USER_MODEL

STATUS_PENDING = "PENDING"
STATUS_APPROVED = "ACCEPTED"
STATUS_OFFERED = "OFFERED"
STATUS_PAID = "PAID"
STATUS_EXPIRED = "EXPIRED"
STATUS_REJECTED = "REJECTED"
STATUS_CANCELLED = "CANCELLED"

STATUS_CHOICES = [
    (STATUS_PENDING, "Pending"),
    (STATUS_APPROVED, "Accepted (signed)"),
    (STATUS_REJECTED, "Rejected"),
    (STATUS_OFFERED, "Offered"),
    (STATUS_PAID, "Paid"),
    (STATUS_EXPIRED, "Expired"),
    (STATUS_CANCELLED, "Cancelled"),
]

class Application(models.Model):
    """
    Block-level application: applicant applies to a HostelBlock (not a specific Room/Bedspace).
    Lifecycle:
    - PENDING: initial state when applicant submits application
    - OFFERED: landlord reviewed and offered a bedspace (not yet accepted by applicant)
    - ACCEPTED: applicant accepted the offered bedspace (signed agreement) -> system assigns a room/bedspace (pending payment)
    - PAID: applicant paid for the assigned bedspace
    - EXPIRED / REJECTED / CANCELLED: terminal states
    """
    applicant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='applications')
    block = models.ForeignKey('onboard.HostelBlock', on_delete=models.CASCADE, related_name='applications')

    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default=STATUS_PENDING)

    # Contract / acceptance fields
    contract_signed = models.BooleanField(default=False)
    contract_signed_at = models.DateTimeField(null=True, blank=True)
    contract_signature = models.TextField(null=True, blank=True)  # could store a digital signature or similar
    stay_duration_months = models.PositiveIntegerField(null=True, blank=True)

    # Offer / accept deadlines & payment
    accept_deadline = models.DateTimeField(null=True, blank=True)
    payment_made = models.BooleanField(default=False)
    payment_deadline = models.DateTimeField(null=True, blank=True)

    # Assignment result (room assigned). We intentionally do not expose bedspace number to landlords.
    room_assigned = models.ForeignKey('onboard.Room', null=True, blank=True, on_delete=models.SET_NULL, related_name='assigned_applications')


    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    processed_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='processed_applications')

    class Meta:
        unique_together = ('applicant', 'block') # prevent duplicate application records
        ordering = ['-created_at']

    def clean(self):
        # Prevent applicant applying if they already have an assigned bedspace (Occupying a bedspace)
        BedspaceModel = apps.get_model('onboard', 'Bedspace')
        if BedspaceModel.objects.filter(occupant=self.applicant.pk).exists():
            raise ValidationError({"Applicant": "Applicant already has an assigned bedspace."})

        return super().clean()
    
    def offer(self, by_user, accept_deadline: timezone.datetime):
        """
        Landlord offers the applicant a slot. Sets status to OFFERED and records accept deadline.
        """
        if self.status not in (STATUS_PENDING, STATUS_EXPIRED):
            raise ValidationError("Only pending applications can be offered.")
        self.status = STATUS_OFFERED
        self.accept_deadline = accept_deadline
        self.processed_at = timezone.now()
        self.processed_by = by_user if by_user and by_user.pk != self.applicant.pk else None
        self.save(update_fields=["status", "accept_deadline", "processed_at", "processed_by"])
        # TODO: enqueue notification to applicant
        return self
    
    def sign_contract(self, by_user, signature: str, stay_duration_months: int):
        """
        Applicant signs a contract and system automatically assigns a room/bedspace.
        Transition to ACCEPTED state. Payment still pending. (payment_made=False)
        """
        if self.applicant_id != by_user.pk:
            raise ValidationError("Only the applicant can sign the contract.")
        
        if self.status != STATUS_OFFERED:
            raise ValidationError("Contract can only be signed after an offer has been made.")
        
        if self.accept_deadline and timezone.now() > self.accept_deadline:
            self.status = STATUS_EXPIRED
            self.processed_at = timezone.now()
            self.save(update_fields=["status", "processed_at"])
            raise ValidationError("The offer has expired and cannot be accepted.")
        
        # Find a room in the block with available bedspace
        RoomModel = apps.get_model('onboard', 'Room')
        BedspaceModel = apps.get_model('onboard', 'Bedspace')

        with transaction.atomic():
            room_qs = RoomModel.objects.select_for_update().filter(block_id=self.block.pk).order_by('id').prefetch_related('bedspaces')
            selected_bed = None
            for room in room_qs:
                available_bed = room.bedspaces.filter(occupant__isnull=True).first()
                if available_bed:
                    selected_bed = available_bed
                    break

            if selected_bed is None:
                raise ValidationError("No available bedspace in this block to fulfill the signed contract.")
            
            # Atomic assignment using existing service (will validate gender/capacity)
            try:
                assigned_bed = assign_bedspace_to_user(self.applicant, selected_bed.pk)
            except ValidationError as exc:
                # bubble up assignment errors
                raise

            # assignment succeeded, update application record
            self.room_assigned = assigned_bed.room
            self.contract_signed = True
            self.contract_signed_at = timezone.now()
            self.contract_signature = signature
            self.stay_duration_months = stay_duration_months
            self.status = STATUS_APPROVED
            self.processed_at = timezone.now()

            # Processed_by remains the landlord who made the offer
            self.save(update_fields=[
                "room_assigned", "contract_signed", "contract_signed_at",
                "contract_signature", "stay_duration_months",
                "status", "processed_at"
            ])

        # Note: do Not aito-cancel other offered applications here.
        # Cancellation of other offers should occour when payment is confirmed.
        # TODO: enqueue notification to landlord and applicant
        return self
    
    def mark_payment(self, by_user, payment_deadline=None):
        """
        Mark payment done for this application (finalizes the assignment).
        When payment is recorded the system should cancel other offered applications for the same applicant.
        """
        if self.status != STATUS_APPROVED:
            raise ValidationError("Payment can only be marked for accepted applications.")
        
        self.payment_made = True
        self.payment_deadline = payment_deadline
        self.status = STATUS_PAID
        self.processed_at = timezone.now()
        self.processed_by = by_user if by_user and by_user.pk != self.applicant.pk else None
        self.save(update_fields=["payment_made", "payment_deadline", "status", "processed_at", "processed_by"])

        # Auto-cancel other offered applications for the same applicant (only OFFERED / ACCEPTED states)
        other_apps = Application.objects.filter(applicant=self.applicant).exclude(pk=self.pk).filter(status__in=[STATUS_OFFERED, STATUS_APPROVED])
        other_apps.update(status=STATUS_CANCELLED, processed_at=timezone.now(), processed_by=by_user if by_user and by_user.pk != self.applicant.pk else None)

        #TODO: notify other landlords of cancellation
        return self
    
    def expire(self):
        """
        Expire the offer if past accept_deadline.
        Can be called by a periodic job
        """
        if self.status != STATUS_OFFERED:
            return self
        if self.accept_deadline and timezone.now() > self.accept_deadline:
            self.status = STATUS_EXPIRED
            self.processed_at = timezone.now()
            self.save(update_fields=["status", "processed_at"])
            #TODO: notify applicant
        return self
    
    def withdraw(self):
        """
        Applicant withdraws application. If already assigned (ACCEPTED/PAID) withdrawal should be restricted.
        """
        if self.status in (STATUS_APPROVED, STATUS_PAID):
            raise ValidationError("Cannot withdraw an application that is already approved or paid. Please contact support.")
        self.status = STATUS_CANCELLED
        self.processed_at = timezone.now()
        self.processed_by = self.applicant
        self.save(update_fields=["status", "processed_at", "processed_by"])
        return self

    def approve(self, by_user):
        """Approve the application and atomically assign the bedspace using onboard.service.assign_bedspace"""
        if self.status != STATUS_PENDING:
            raise ValidationError("Only pending applications can be approved.")
        
        with transaction.atomic():
            # call existing atomic assign service (raises validation error on failure)
            assigned = assign_bedspace_to_user(self.applicant, self.bedspace.pk)
            # if assign_bedspace succeeded, record approval
            self.status = STATUS_APPROVED
            self.processed_at = timezone.now()
            self.processed_by = by_user if by_user and by_user.pk != self.applicant.pk else None
            self.save(update_fields=["status", "processed_at", "processed_by"])
            return assigned

    def reject(self, by_user, reason=None):
        if self.status != STATUS_PENDING:
            raise ValidationError("Only pending applications can be rejected.")
        self.status = STATUS_REJECTED
        self.processed_at = timezone.now()
        self.processed_by = by_user if by_user and by_user.pk != self.applicant.pk else None
        if reason:
            # append reason to message for audit
            self.message = (self.message or "") + f"\n\n[Rejected reason]: {reason}"
        self.save(update_fields=["status", "processed_at", "processed_by", "message"])
        return self
       
# --- Contract templates and contracts models ---
class ContractTemplate(models.Model):
    """
    Landlord creates a reusable template for a HostelBlock.
    Template text may include placeholders like {applicant_name}, {start_date}, {end_date}, etc.
    """
    block = models.ForeignKey('onboard.HostelBlock', on_delete=models.CASCADE, related_name='contract_templates')
    landlord = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='contract_templates')
    title = models.CharField(max_length=200)
    body = models.TextField(help_text="Template text with placeholders")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('block', 'title')
        ordering = ['-created_at']

    def __call__(self, *args, **kwds):
        return f"{self.block} - {self.title}"
    
class Contract(models.Model):
    """
    Contract instance linked to an application.
    - Landlord creates a template (optional)
    - A contract instance holds the filled fields and the uploaded signed document.
    - Once signed_contract is uploaded the contract is marked immutable.
    """

    application = models.OneToOneField('apply.Application', on_delete=models.CASCADE, related_name='contract')
    template = models.ForeignKey(ContractTemplate, null=True, blank=True, on_delete=models.SET_NULL, related_name='contracts')

    # Filled fields (applicant provided)
    applicant_name = models.CharField(max_length=200)
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    stay_duration_months = models.PositiveIntegerField(null=True, blank=True)

    # applicant signature (text or base64 stamp) and timestamp
    signature_text = models.TextField(null=True, blank=True)
    signed_at = models.DateTimeField(null=True, blank=True)
    signed_by_applicant = models.BooleanField(default=False)

    # final signed copy (PDF/Image)
    signed_document = models.FileField(upload_to='contracts/signed/', null=True, blank=True)
    immutable = models.BooleanField(default=False)  # once signed document is uploaded, contract becomes immutable

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def clean(self):
        # if immutable, prevent changes
        if self.pk and self.immutable:
            #if an attempt to change any field is made, raise error
            orig = Contract.objects.filter(pk=self.pk).first()  
            if orig:
                immutable_fields = ['template', 'applicant_name', 'start_date', 'end_date', 'stay_duration_months', 'signature_text', 'signed_at', 'signed_by_applicant']
                for f in immutable_fields:
                    if getattr(orig, f) != getattr(self, f):
                        raise ValidationError("Cannot modify an immutable contract.")
        return super().clean()

    def mark_immutable(self):
        """Mark the contract as immutable (after signed document upload)"""
        if not self.signed_document:
            raise ValidationError("Cannot mark contract as immutable without a signed document.")
        self.immutable = True
        self.save(update_fields=['immutable'])

    def upload_signed_document(self, document_file):
        """
        Upload the final signed document (PDF/image). This will set signed_at and immutable.
        Callers should ensure only applicant or landlord uploads.
        """
        if self.immutable:
            raise ValidationError("Contract is already final and immutable.")
        self.signed_document = document_file
        self.signed_at = timezone.now()
        self.signed_by_applicant = True  # assuming applicant uploads the signed document

        self.mark_immutable()
        self.save(update_fields=['signed_document', 'signed_at', 'signed_by_applicant',])
        return self