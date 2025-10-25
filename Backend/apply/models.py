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
STATUS_APPROVED = "APPROVED"
STATUS_REJECTED = "REJECTED"
STATUS_CANCELLED = "CANCELLED"

STATUS_CHOICES = [
    (STATUS_PENDING, "Pending"),
    (STATUS_APPROVED, "Approved"),
    (STATUS_REJECTED, "Rejected"),
    (STATUS_CANCELLED, "Cancelled"),
]

class Application(models.Model):
    applicant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='applications')
    bedspace = models.ForeignKey(Bedspace, on_delete=models.CASCADE, related_name='applications')
    message = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default=STATUS_PENDING)
    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    processed_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='processed_applications')

    class Meta:
        unique_together = ('applicant', 'bedspace') # prevent duplicate application records

    def clean(self):
        # Ensure applicant is not applying for an already occupied bedspace
        if self.bedspace and self.bedspace.occupant is not None and self.status == STATUS_PENDING:
            raise ValidationError("Cannot apply for an already occupied bedspace.")
        
        # Prevent applicant having an existing approved bedspace
        BedspaceModel = apps.get_model('onboard', 'Bedspace')
        if BedspaceModel.objects.filter(occupant=self.applicant.pk).exists():
            raise ValidationError({"Applicant": "Applicant already has an assigned bedspace."})

        return super().clean()
    
    