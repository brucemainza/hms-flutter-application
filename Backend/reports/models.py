from django.db import models
from django.conf import settings

User = settings.AUTH_USER_MODEL

PRIORITY_CHOICES = [
    ('Low', 'low'),
    ('Medium', 'medium'),
    ('High', 'high'),
]

STATUS_STATE = [
    ('Pending', 'pending'),
    ('In Progress', 'in_progress'),
    ('Resolved', 'resolved'),
]

# Create your models here.
class DamageReport(models.Model):
    tenantID = models.ForeignKey(User, on_delete=models.CASCADE)
    landlordID = models.ForeignKey(User, on_delete=models.CASCADE, related_name='landlord_reports')
    description = models.TextField()
    location = models.CharField(max_length=255)
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES)
    status = models.CharField(max_length=20, choices=STATUS_STATE, default='Pending')
    landlord_note = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    in_progress_at = models.DateTimeField(blank=True, null=True)
    resolved_at = models.DateTimeField(blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(blank=True, null=True)
    deleted_by = models.ForeignKey(User, on_delete=models.SET_NULL, blank=True, null=True, related_name='deleted_reports')
    images = models.JSONField(default=list, blank=True)

    def __str__(self):
        return f"Report {self.id} by {self.tenantID}"
    

