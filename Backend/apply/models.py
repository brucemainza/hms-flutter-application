from django.db import models, transaction
from django.conf import settings
from django.core.exceptions import ValidationError
from django.utils import timezone
from django.apps import apps
from datetime import datetime, time, timedelta

# MVP NOTE: Room & Bedspace models are commented out in onboard/models.py
# The following imports are disabled for MVP - simple bedspace tracking at block level instead
# from onboard.models import Bedspace
# from onboard.service import assign_bedspace_to_user

User = settings.AUTH_USER_MODEL

STATUS_PENDING = "PENDING"
STATUS_ACCEPTED = "ACCEPTED"
STATUS_OFFERED = "OFFERED"
STATUS_PAID = "PAID"
STATUS_EXPIRED = "EXPIRED"
STATUS_REJECTED = "REJECTED"
STATUS_CANCELLED = "CANCELLED"

STATUS_CHOICES = [
    (STATUS_PENDING, "Pending"),
    (STATUS_ACCEPTED, "Awaiting Payment"),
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
    accept_deadline = models.DateField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    processed_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='processed_applications')

    class Meta:
        unique_together = ('applicant', 'block') # prevent duplicate application records
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'created_at']), # For filtering by status
            models.Index(fields=['applicant', 'status']), # For user's applications
            models.Index(fields=['block', 'status']), # For landlord's block applications
        ]

    # MVP NOTE: clean() method commented out - Bedspace model not available
    # Re-enable when Room/Bedspace models are uncommented in onboard/models.py
    # def clean(self):
    #     # Prevent applicant applying if they already have an assigned bedspace (Occupying a bedspace)
    #     BedspaceModel = apps.get_model('onboard', 'Bedspace')
    #     # Use occupant_id to avoid accidental object comparison and make intent explicit
    #     if BedspaceModel.objects.filter(occupant_id=self.applicant.pk).exists():
    #         raise ValidationError({"Applicant": "Applicant already occupies a bedspace and cannot apply."})
    #     
    #     return super().clean()
    pass
    
    def offer(self, by_user, accept_deadline):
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
    
    def accept(self, by_user):
        """
        Applicant accepts the offer (triggers contract creation flow).
        Status remains OFFERED until contract is signed.
        """
        if self.applicant_id != by_user.pk:
            raise ValidationError("Only the applicant can accept the offer.")
        if self.status != STATUS_OFFERED:
            raise ValidationError("Only offered application can be accepted.")
        if self.accept_deadline:
            today = timezone.now().date()
            if today > self.accept_deadline:
                with transaction.atomic():
                    self.status = STATUS_EXPIRED
                    self.processed_at = timezone.now()
                    self.save(update_fields=["status", "processed_at"])
                raise ValidationError("Offer has expired.")
        
        # Don't change status here - it will be changed to ACCEPTED after contract is signed
        # Status remains OFFERED to indicate "offer accepted, awaiting contract signature"
        return self
    
    def reject(self, by_user, reason=None):
        if self.status not in (STATUS_PENDING, STATUS_OFFERED):
            raise ValidationError("Only pending or offered applications can be rejected.")
        self.status = STATUS_REJECTED
        self.processed_at = timezone.now()
        self.processed_by = by_user if by_user and by_user.pk != self.applicant.pk else None
        if reason:
            # append reason to message for audit
            self.message = (self.message or "") + f"\n\n[Rejected reason]: {reason}"
        self.save(update_fields=["status", "processed_at", "processed_by", "message"])
        return self
    
    def expire(self):
        """
        Expire the offer if past accept_deadline.
        Can be called by a periodic job
        """
        if self.status != STATUS_OFFERED:
            return self
        if self.accept_deadline:
            today = timezone.now().date()
            if today > self.accept_deadline:
                self.status = STATUS_EXPIRED
                self.processed_at = timezone.now()
                self.save(update_fields=["status", "processed_at"])
                #TODO: notify applicant
        return self
    
    def withdraw(self):
        """
        Applicant withdraws application. If already assigned (ACCEPTED/PAID) withdrawal should be restricted.
        """
        if self.status in (STATUS_ACCEPTED, STATUS_PAID):
            raise ValidationError("Cannot withdraw an application that is already approved or paid. Please contact support.")
        self.status = STATUS_CANCELLED
        self.processed_at = timezone.now()
        self.processed_by = self.applicant
        self.save(update_fields=["status", "processed_at", "processed_by"])
        
        # Note: do Not auto-cancel other offered applications here.
        # Cancellation of other offers should occour when payment is confirmed.
        # TODO: enqueue notification to landlord and applicant
        return self       
# --- Contract templates and contracts models ---
class ContractTemplate(models.Model):
    """
    Auto-generated template for each hostel block.
    Just links block to contracts - rules and signature come from HostelBlock.
    """
    block = models.ForeignKey('onboard.HostelBlock', on_delete=models.CASCADE, related_name='contract_templates', help_text="Each block has its own contract template with rules and signature")
    title = models.CharField(max_length=200)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Contract Template for Block: {self.block.name}"
    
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
    signature_image = models.ImageField(upload_to='signatures/', null=True, blank=True, help_text="Base64 or uploaded signature image")
    signed_at = models.DateTimeField(null=True, blank=True)
    signed_by_applicant = models.BooleanField(default=False)

    # System-generated contract PDF (shows landlord signature only after finalization)
    signed_document = models.FileField(upload_to='contracts/', null=True, blank=True, help_text="System-generated signed contract PDF")
    immutable = models.BooleanField(default=False) # once signed document is uploaded, contract becomes immutable 

    # Payment & assignment (moved from application model)
    payment_made = models.BooleanField(default=False)
    payment_deadline = models.DateTimeField(null=True, blank=True)
    # store assigned room (nullable until assignment)
    # COMMENTED OUT FOR MVP - Room assignment handled manually by caretaker for now
    # room = models.ForeignKey('onboard.Room', null=True, blank=True, on_delete=models.SET_NULL, related_name='contracts_assigned')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['immutable', 'payment_made']), # For filtering contracts by status
            models.Index(fields=['payment_deadline']), # For checking payment deadlines
        ]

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
    
    # MVP NOTE: finalize_and_assign() commented out - Room/Bedspace models not available
    # For MVP, bedspace assignment is handled manually by caretaker
    # Re-enable when Room/Bedspace models are uncommented in onboard/models.py
    #
    # def finalize_and_assign(self, by_user):
    #     """
    #     Finalize contract (after signed_document uploaded): assign room/bedspace atomically.
    #     Marks immutable after assignment.
    #     """
    #     if self.application.applicant_id != by_user.pk:
    #         raise ValidationError("Only applicant can finalize contract.")
    #     if self.immutable:
    #         raise ValidationError("Contract already finalized.")
    #     if not self.signature_image:
    #         raise ValidationError("Applicant signature is required to finalize contract.")
    #     if not self.signed_document:
    #         raise ValidationError("Signed document required before finalization.")
    #     if not self.signed_document:
    #         raise ValidationError("Signed document PDF must be generated before finalization.")
    #     if not self.start_date or not self.end_date:
    #         raise ValidationError("Contract must have valid start and end dates before finalization.")
    #     if self.start_date >= self.end_date:
    #         raise ValidationError("Start date must be before end date.")
    #
    #     RoomModel = apps.get_model('onboard', 'Room')
    #     from onboard.service import assign_bedspace_to_user
    #
    #     with transaction.atomic():
    #         rooms = RoomModel.objects.select_for_update().filter(block=self.application.block).order_by('id').prefetch_related('bedspaces')
    #         bed = None
    #         for room in rooms:
    #             bed = room.bedspaces.filter(occupant__isnull=True).first()
    #             if bed:
    #                 break
    #         if not bed:
    #             raise ValidationError("No available bedspace in block.")
    #         
    #         try:
    #             assign_bedspace_to_user(bed.pk, self.application.applicant)
    #         except Exception as exc:
    #             raise ValidationError(f"Failed to assign bedspace: {str(exc)}")
    #         
    #         if self.start_date:
    #             from datetime import timedelta
    #             self.payment_deadline = timezone.make_aware(
    #                 timezone.datetime.combine(self.start_date - timedelta(days=3), timezone.datetime.min.time())
    #             )
    #         
    #         self.room = bed.room
    #         self.immutable = True
    #         self.save(update_fields=['room', 'immutable', 'payment_deadline'])
    #
    #     import logging
    #     logger = logging.getLogger(__name__)
    #     logger.info(
    #         f"Contract {self.id} finalized: User {self.application.applicant.email}"
    #         f" assigned to Room {self.room.room_number}, Bedspace {bed.bed_number}."
    #     )
    #     return self
    
    def finalize(self, by_user):
        """
        MVP version: Finalize contract without automatic room/bedspace assignment.
        Room assignment is handled manually by caretaker.
        """
        if self.application.applicant_id != by_user.pk:
            raise ValidationError("Only applicant can finalize contract.")
        if self.immutable:
            raise ValidationError("Contract already finalized.")
        if not self.signature_image:
            raise ValidationError("Applicant signature is required to finalize contract.")
        if not self.signed_document:
            raise ValidationError("Signed document required before finalization.")
        if not self.start_date or not self.end_date:
            raise ValidationError("Contract must have valid start and end dates before finalization.")
        if self.start_date >= self.end_date:
            raise ValidationError("Start date must be before end date.")

        with transaction.atomic():
            # Decrement available bedspaces at block level
            block = self.application.block
            if not block.decrement_bedspace():
                raise ValidationError("No available bedspace in block.")
            
            # Set payment deadline: 3 days before start_date
            if self.start_date:
                self.payment_deadline = timezone.make_aware(
                    timezone.datetime.combine(self.start_date - timedelta(days=3), timezone.datetime.min.time())
                )
            
            self.immutable = True
            self.save(update_fields=['immutable', 'payment_deadline'])

        import logging
        logger = logging.getLogger(__name__)
        logger.info(
            f"Contract {self.id} finalized: User {self.application.applicant.email} "
            f"reserved a bedspace at {block.name}."
        )
        return self
    
    def check_payment_expiry(self):
        """
        MVP version: Check if payment deadline passed. If so, mark contract as expired 
        and increment available bedspaces at block level.
        Should be called by a periodic task (Celery beat).
        """
        if self.payment_made or not self.immutable:
            return
        if self.payment_deadline and timezone.now() > self.payment_deadline:
            with transaction.atomic():
                # Increment available bedspaces at block level
                self.application.block.increment_bedspace()
                
                # Cancel application
                self.application.status = STATUS_EXPIRED
                self.application.processed_at = timezone.now()
                self.application.save(update_fields=["status", "processed_at"])
                # TODO: Send notification
        return self
        
    
    def mark_payment(self, by_user):
        """Mark payment complete; auto-cancel other applications."""
        if not self.immutable:
            raise ValidationError("Contract must be finalized before payment.")
        if self.payment_made:
            raise ValidationError("Payment already recorded.")

        #Check if payment deadline has passeed
        if self.payment_deadline and timezone.now() > self.payment_deadline:
            raise ValidationError(
                f"Payment deadline ({self.payment_deadline.strftime('%B %d, %Y')}) has passed. "
                "Please contact support."
            )
        
        with transaction.atomic():
            self.payment_made = True
            self.save(update_fields=['payment_made'])

        # Cancel other applications
        Application.objects.filter(
            applicant=self.application.applicant,
            status__in=[STATUS_OFFERED, STATUS_ACCEPTED]
        ).exclude(pk=self.application.pk).update(
            status=STATUS_CANCELLED,
            processed_at=timezone.now()
        )
        return self

from django.db.models.signals import post_save
from django.dispatch import receiver

@receiver(post_save, sender=Application)
def create_contract_for_offered_application(sender, instance, created, **kwargs):
    """
    When an application is OFFERED, auto-create a contract if none exists.
    Link it to the block's contract template.
    """
    if instance.status == STATUS_OFFERED:
        if not hasattr(instance, 'contract'):
            # Get or create template for this block
            template, _ = ContractTemplate.objects.get_or_create(
                block=instance.block,
                defaults={'title': f'Standard Contract - {instance.block.name}'}
            )
            Contract.objects.create(
                application=instance,
                template=template,
                applicant_name=instance.applicant.name or instance.applicant.email
            )

@receiver(post_save, sender=Application)
def send_application_notifications(sender, instance, created, **kwargs):
    """
    Send notifications based on application status changes.
    """
    from apply.services.notification import (
        notify_landlord_new_application,
        notify_applicant_offered,
        notify_landlord_accepted,
        notify_applicant_rejected,
    )

    # New application created -> notify landlord
    if created and instance.status == STATUS_PENDING:
        notify_landlord_new_application(instance)

    # Application offered -> notify applicant
    elif instance.status == STATUS_OFFERED:
        notify_applicant_offered(instance)

    # Application accepted -> notify landlord
    elif instance.status == STATUS_ACCEPTED:
        notify_landlord_accepted(instance)

    # Application rejected -> notify applicant
    elif instance.status == STATUS_REJECTED:
        notify_applicant_rejected(instance)

class Notification(models.Model):
    """
    Notification model to track notifications sent to users (Landlords, tenants)
    regarding application and contract status changes.
    """
    NOTIFICATION_TYPES = [
        ('application_received', 'New Application Received'),
        ('application_offered', 'Application Offered'),
        ('application_accepted', 'Application Accepted'),
        ('application_rejected', 'Application Rejected'),
        ('application_expired', 'Application Expired'),
        ('contract_signed', 'Contract Signed'),
        ('payment_received', 'Payment Received'),
        ('payment_overdue', 'Payment Overdue'),
    ]
    recipient = models.ForeignKey('onboard.User', on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=50, choices=NOTIFICATION_TYPES)
    title = models.CharField(max_length=255)
    message = models.TextField()

    related_application = models.ForeignKey('apply.Application', null=True, blank=True, on_delete=models.CASCADE, related_name='notifications')
    related_hostel = models.ForeignKey('onboard.HostelBlock', null=True, blank=True, on_delete=models.CASCADE, related_name='notifications')

    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['recipient', 'is_read']), # For filtering unread notifications
            models.Index(fields=['created_at']), # For ordering by creation time
        ]

    def __str__(self):
        return f"{self.notification_type} to {self.recipient.email} at {self.created_at}"