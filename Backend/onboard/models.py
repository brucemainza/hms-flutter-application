from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.core.exceptions import ValidationError
from .validators import *
from django.db import transaction
from django.conf import settings
from django.utils import timezone
import secrets
from datetime import timedelta
import re

GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
    ]

POLICY_CHOICES = [
    ('co', 'Co-gender'),
    ('male', 'Male-only'),
    ('female', 'Female-only'),
]

def validate_nrc(value):
    pattern = r'^\d{6}/\d{2}/\d{1,2}$'
    if not re.match(pattern, value):
        raise ValidationError("NRC must be in the format xxxxxx/xx/xx")

# Custom manager for User model to handle user creation
class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        # Ensure email is provided
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        # Create user instance
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'SuperAdmin')

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        
        return self.create_user(email, password, **extra_fields)

# Custom User model extending AbstractBaseUser
class User(AbstractBaseUser, PermissionsMixin):
    # Define possible roles for users
    ROLE_CHOICES = [
        ('student', 'Tenant'),
        ('SuperAdmin', 'Landlord'),
    ]

    NETWORK_CHOICES = [
        ('mtn', 'MTN'),
        ('airtel', 'Airtel'),
        ('zamtel', 'Zamtel')
    ]
    is_superuser = models.BooleanField(default=False)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')

    # Personal Information
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=255)
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, null=True, blank=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    emergencyCont = models.CharField(max_length=20, null=True, blank=True)
    emergencyName = models.CharField(max_length=100, null=True, blank=True)
    address = models.CharField(max_length=255, null=True, blank=True)
    profile_picture = models.ImageField(upload_to='profile_pics/', null=True, blank=True, validators=[validate_image])
    nrc_number = models.CharField(max_length= 15, unique=True, null=True, blank=True, validators=[validate_nrc])
    landlord_signature = models.ImageField(upload_to='landlord_signatures/', null=True, blank=True, help_text="Landlord's digital signature for contracts")

    # School related information
    university = models.CharField(max_length=100, null=True, blank=True)
    studentid = models.ImageField(upload_to='student_IDs/', null=True, blank=True, validators=[validate_image])
    study_program = models.CharField(max_length=255, null=True, blank=True)

    # Payment Details
    mobile_network = models.CharField(max_length=20, choices=NETWORK_CHOICES, null=True, blank=True)
    mobile_money_number = models.CharField(max_length=20, null=True, blank=True)
    account_name = models.CharField(max_length=100, null=True, blank=True)

    bank_name = models.CharField(max_length=100, null=True, blank=True)
    bank_account_number = models.CharField(max_length=30, null=True, blank=True)
    account_holder_name = models.CharField(max_length=100, null=True, blank=True)
    

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    # Assign custom manager
    objects = CustomUserManager()

    # Use email as the unique identifier for authentication
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name']

    def __str__(self):
        # String representation of the user
        return self.email  

    def has_perm(self, perm, obj=None):
        return self.is_superuser

    def has_module_perms(self, app_label):
        return self.is_superuser 

class PasswordResetCode(models.Model):
    user = models.ForeignKey("User", on_delete=models.CASCADE, related_name="password_reset_codes")
    code = models.CharField(max_length=6, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    used = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]

    @classmethod
    def generate_for_user(cls, user, ttl_minutes=60):
        """Create a one-time numeric code (6 digits by default)"""
        raw = str(secrets.randbelow(10**6)).zfill(6)
        now = timezone.now()
        expires = now + timedelta(minutes=ttl_minutes)
        obj = cls.objects.create(
            user=user, code=raw, expires_at=expires)
        return obj
    
    def is_valid(self):
        return (not self.used) and (self.expires_at >= timezone.now())
    
    def mark_used(self):
        self.used = True
        self.save(update_fields=["used"])

# Model representing a hostel block
class HostelBlock(models.Model):
    name = models.CharField(max_length=100)
    location = models.CharField(max_length=255)
    room_count = models.PositiveIntegerField(default=0)

    #New: Simple bedspace tracking for MVP
    total_bedspaces = models.PositiveIntegerField(default=0)
    available_bedspaces = models.PositiveIntegerField(default=0)
    bedspace_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    gender_policy = models.CharField(max_length=10, choices=POLICY_CHOICES, default='co')
    landlord = models.ForeignKey(User, on_delete=models.CASCADE)

    hostel_images = models.JSONField(default=list, blank=True) # store list of image URLs/paths (DB-agnostic)
    # If on Postgres only, ArrayField(models.URLField(...), size=5, blannk=True, default=list) is OK
    
    hostel_features = models.TextField(null=True, blank=True)
    hostel_feature_tags = models.JSONField(default=list, blank=True) # or ArrayField once we migrate to Postgres
    
    caretaker_name = models.CharField(max_length=120, blank=True, null=True)
    caretaker_phone = models.CharField(max_length=20, blank=True, null=True)
    proof_of_ownership = models.FileField(upload_to="ownership_docs/", null=True, blank=True)

    hostel_terms = models.TextField(null=True, blank=True) # terms and conditions (different from rules)
    rules = models.TextField(null=True, blank=True, help_text="Hostel-specific rules andrequlations set by the lanflord during onboarding")

    def has_available_space(self):
        """Check if hostel has available bedspaces"""
        return self.available_bedspaces > 0
    
    def decrement_bedspace(self):
        """Decrease available bedspace when someone accepts offer"""
        if self.available_bedspaces > 0:
            self.available_bedspaces -= 1
            self.save(update_fields=['available_bedspaces'])
            return True
        return False
    
    def increment_bedspace(self):
        """Increse available bedspaces when someone leaves (future use)"""
        if self.available_bedspaces < self.total_bedspaces:
            self.available_bedspaces += 1
            self.save(update_fields=['available_bedspaces'])
            return True
        return False

    def save(self, *args, **kwargs):
        """
        Override save to handle bedspace logic:
        - On creation: set available_bedspaces = total_bedspaces
        - On update of total_bedspaces: recalculate available_bedspaces = total_bedspaces - occupied_bedspaces
        """
        is_new = self.pk is None
        
        if is_new:
            # On creation: if available_bedspaces is not set, initialize it to total_bedspaces
            if self.available_bedspaces == 0 and self.total_bedspaces > 0:
                self.available_bedspaces = self.total_bedspaces
        else:
            # On update: if total_bedspaces changed, recalculate available_bedspaces
            try:
                old = HostelBlock.objects.get(pk=self.pk)
                if old.total_bedspaces != self.total_bedspaces:
                    # Calculate occupied bedspaces (count of PAID applications)
                    from apply.models import Application, STATUS_PAID
                    occupied = Application.objects.filter(
                        block=self,
                        status=STATUS_PAID
                    ).count()
                    # Recalculate available: total minus occupied, but don't exceed total
                    new_available = max(0, self.total_bedspaces - occupied)
                    self.available_bedspaces = new_available
            except HostelBlock.DoesNotExist:
                pass
        
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.available_bedspaces}/{self.total_bedspaces} available)"
    

class Wishlist(models.Model):
    user = models.ForeignKey(User, related_name='wishlist', on_delete=models.CASCADE)
    block = models.ForeignKey(HostelBlock, related_name='wishlisted_by', on_delete=models.CASCADE)

    class Meta:
        unique_together = ('user', 'block')  # Prevent duplicate wishlist entries

    def __str__(self):
        return f"{self.user.email} - {self.block.name}"