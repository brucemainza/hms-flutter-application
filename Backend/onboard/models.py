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
    is_superuser = models.BooleanField(default=False)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')

    # Personal Information
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=255)
    username = models.CharField(max_length=150, unique=True,)
    dob = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, null=True, blank=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    emergencyCont = models.CharField(max_length=20, null=True, blank=True)
    emergencyName = models.CharField(max_length=100, null=True, blank=True)
    address = models.CharField(max_length=255, null=True, blank=True)
    profile_picture = models.ImageField(upload_to='profile_pics/', null=True, blank=True, validators=[validate_image])
    nrc_number = models.CharField(max_length= 15, unique=True, null=True, blank=True, validators=[validate_nrc])

    # School related information
    university = models.CharField(max_length=100, null=True, blank=True)
    studentid = models.ImageField(upload_to='student_IDs/', null=True, blank=True, validators=[validate_image])
    study_program = models.CharField(max_length=255, null=True, blank=True)

    ownership_proof = models.ImageField(upload_to='ownership_proofs/', null=True, blank=True, validators=[validate_image])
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
    room_count = models.IntegerField()
    gender_policy = models.CharField(max_length=10, choices=POLICY_CHOICES, default='co')
    # Landlord is a foreign key to User
    landlord = models.ForeignKey(User, on_delete=models.CASCADE)
    picture = models.ImageField(upload_to='hostel_blocks/', null=True, blank=True, validators=[validate_image])
    description = models.TextField(null=True, blank=True)
    # Landlord-defined rules for this block
    rules = models.TextField(null=True, blank=True, help_text="Hostel-specific rules andrequlations set by the lanflord during onboarding")

    # Landlord digital signature (Upload during onboarding)
    landlord_signature = models.ImageField(upload_to='landlord_signatures/', null=True, blank=True, help_text="Landlord's digital sognature for contracts")

    def __str__(self):
        return self.name
    
    
    def save(self, *args, **kwargs):
        """
        Ensure Room records reflect room_count:
        - on create: create `room_count` rooms
        - on update: if increased -> create additional rooms
                     if decreased -> delete extra rooms only if they have no occupants
        Defaults: capacity and price come from settings (DEFAULT_ROOM_CAPACITY / DEFAULT_ROOM_PRICE).
        """
        is_new = self.pk is None

        old_count = None
        if not is_new:
            try:
                old = HostelBlock.objects.get(pk=self.pk)
                old_count = old.room_count
            except HostelBlock.DoesNotExist:
                is_new = True

        # Save block first to have PK for FK relations
        super().save(*args, **kwargs)

        # Auto-create contract template for new block
        if is_new:
            from apply.models import ContractTemplate  # local import to avoid circular dependency
            ContractTemplate.objects.get_or_create(
                block=self,
                defaults={
                    'title': f"Standard Lease Agreement for {self.name}",
                }
            )

        # Adjust rooms only when crated or room_count changed
        if is_new or (old_count is not None and self.room_count != old_count):
            desired = max(0, int(self.room_count))
            # use default settings for new rooms if present
            #TODO: import settings and use DEFAULT_ROOM_CAPACITY / DEFAULT_ROOM_PRICE
            default_capacity = getattr(settings, 'DEFAULT_ROOM_CAPACITY', 1)
            default_price = getattr(settings, 'DEFAULT_ROOM_PRICE', 0.00)

            from .models import Room, Bedspace # local to avoid circular import issues
            # Current rooms count
            current = self.rooms.count()

            if desired > current:
                # create missing rooms
                to_create = desired - current
                with transaction.atomic():
                    start_index = current + 1
                    for i in range(start_index, start_index + to_create):
                        # create the room with capacity - Room.save will create its bedspaces
                        room = Room.objects.create(
                            block=self,
                            room_number=str(i),
                            capacity=default_capacity,
                            price_per_month=default_price
                        )
            elif desired < current:
                # attempt to remove extra rooms (remove highest-numbered rooms first)
                extra = current - desired
                # select candidate rooms to delete (ordered by id desc)
                candidate_rooms = list(self.rooms.all().order_by('-id')[:extra])
                # check occupants
                occupied = []
                for room in candidate_rooms:
                    if room.bedspaces.filter(occupant__isnull=False).exists():
                        occupied.append(room)
                if occupied:
                    raise ValidationError(
                        f"Cannot redude room_count: {len(occupied)} room(s) selected for removal have occupants."
                        "Romove occupaants or lower room_count manually after relocating them."
                    )
                # safe to delete candidate rooms
                with transaction.atomic():
                    for room in candidate_rooms:
                        # delete bedspaces then room
                        room.bedspaces.all().delete()
                        room.delete()
    def get_occupancy_report(self):
        """
        Returns a list of all rooms + bedspaces + occupant details.
        Useful for landlord view.
        """
        report = []
        for room in self.rooms.all():
            for bed in room.bedspaces.all():
                report.append({
                    'room': room.room_number,
                    'bed': bed.bed_number,
                    'occupant': bed.occupant.name if bed.occupant else 'Unoccupied',
                    'occupant_email': bed.occupant.email if bed.occupant else 'N/A'
                })
        return report
        
    def __str__(self):
        return self.name

    def get_room_occupancy(self):
        """Returns occupants for all beds in the block (admin view)."""
        data = []
        for bed in self.bedspaces.all():
            data.append({
                'bed_number': bed.bed_number,
                'occupant': bed.occupant.name if bed.occupant else 'Unoccupied',
                'occupant_email': bed.occupant.email if bed.occupant else 'N/A'
            })
        return data

    def get_financial_report(self):
            """
            Returns payment details for each bed:
            - last payment month
            - amount paid
            - overdue status
            """
            report = []
            for room in self.rooms.all():
                for bed in room.bedspaces.all():

                    tenant = bed.occupant
                    if tenant:
                        last_payment = tenant.payments.filter(room=room).order_by('-month').first()

                        report.append({
                            'room': room.room_number,
                            'bed': bed.bed_number,
                            'tenant': tenant.name,
                            'last_paid_month': last_payment.month if last_payment else 'N/A',
                            'amount_paid': last_payment.amount_paid if last_payment else 0,
                            'status': 'Paid' if last_payment else 'Overdue'
                        })
                    else:
                        # Empty bed entry
                        report.append({
                            'room': room.room_number,
                            'bed': bed.bed_number,
                            'tenant': 'Unoccupied',
                            'last_paid_month': 'N/A',
                            'amount_paid': 0,
                            'status': 'N/A'
                        })
            return report
    
# Model representing a room in a hostel block
class Room(models.Model):
    block = models.ForeignKey(HostelBlock, related_name='rooms', on_delete=models.CASCADE)
    room_number = models.CharField(max_length=10)
    capacity = models.IntegerField()
    is_occupied = models.BooleanField(default=False)
    price_per_month = models.DecimalField(max_digits=8, decimal_places=2)
    assigned_gender = models.CharField(max_length=10, choices=GENDER_CHOICES, null=True, blank=True)
    #Logic for assigning gender of the room based on the gender of the first occupant of that room
    def refresh_assigned_gender(self):
        """Recompute assigned_gender from current occupants."""
        occupants = User.objects.filter(bedspace__room=self, bedspace__occupant__isnull=False).distinct()
        genders = set(o.gender for o in occupants if o.gender)
        if len(genders) == 0:
            self.assigned_gender = None
        elif len(genders) == 1:
            self.assigned_gender = genders.pop()
        else:
            #Conflicting genders - keep as is or raise
            raise ValidationError("Conflicting occupant genders in room")
        self.save(update_fields=['assigned_gender'])

    def save(self, *args, **kwargs):
        """
        Ensure bedspaces exist according to capacity on create/update.
         - on create: create `capacity` bedspaces
         - on update: if increased -> create additional bedspaces
                      if decreased -> delete extra bedspaces only if they have no occupants
        """
        is_new = self.pk is None
        old_capacity = None
        if not is_new:
            try:
                old = Room.objects.get(pk=self.pk)
                old_capacity = old.capacity
            except Room.DoesNotExist:
                is_new = True
        
        # Save room first to get PK for bedspaces
        super().save(*args, **kwargs)

        # Sync bedspaces only when created or capacity changed
        if is_new or (old_capacity is not None and self.capacity != old_capacity):
            desired = max(0, int(self.capacity))
            from .models import Bedspace  # local to avoid circular import issues
            current = self.bedspaces.count()

            if desired > current:
                # create missing bedspaces
                to_create = desired - current
                with transaction.atomic():
                    # compute next available bed number based on existing bed_numbers
                    existing_nums = []
                    for b in self.bedspaces.all():
                        try:
                            existing_nums.append(int(b.bed_number))
                        except Exception:
                            # skip non-numeric bed_number values
                            pass
                    next_num = (max(existing_nums) + 1) if existing_nums else 1

                    for i in range(to_create):
                        Bedspace.objects.create(
                            room=self,
                            bed_number=str(next_num + i)
                        )
            elif desired < current:
                # attempt to remove extra bedspaces (highest id first)
                extra = current - desired
                candidate_beds = list(self.bedspaces.all().order_by('-id')[:extra])
                occupied = [b for b in candidate_beds if b.occupant is not None]
                if occupied:
                    raise ValidationError(
                        f"Cannot reduce capacity: {len(occupied)} bedspace(s) selected for removal have occupants."
                        "Remove occupants or lower capacity manually after relocating them."
                    )
                with transaction.atomic():
                    for bed in candidate_beds:
                        bed.delete()

    def __str__(self):
        return f"{self.block.name} - Room {self.room_number}"

# Model representing a bedspace in a room
class Bedspace(models.Model):
    room = models.ForeignKey(Room, related_name='bedspaces', on_delete=models.CASCADE)
    bed_number = models.CharField()
    is_occupied = models.BooleanField(default=False)
    #Occupant is a foreign key to User, can be null or blank
    occupant = models.ForeignKey(User, related_name='bedspace', null=True, blank=True, on_delete=models.SET_NULL)

    class Meta:
        # ensure uniqueness of bed numbers within a room
        unique_together = ('room', 'bed_number')
    
    def clean(self):
        """Enforce gender rules before saving/assigning occupant"""
        if self.occupant:
            user_gender = self.occupant.gender
            if not user_gender:
                raise ValidationError({'occupant': 'Occupant must have gender set'})
        
            block_policy = self.room.block.gender_policy
        #uni-gender block check
            if block_policy in ('male', 'female') and user_gender != block_policy:
                raise ValidationError({'occupant': f"Hostel block is {block_policy}-only."})
        
        #co-gender block: check/assign room.assigned_gender
            if block_policy == 'co':
                assigned = self.room.assigned_gender
                if assigned and user_gender != assigned:
                    raise ValidationError({'occupant': 'This room is assigned to the other gender.'})

        #capacity check
        occupied_count = self.room.bedspaces.filter(occupant__isnull=False).exclude(pk=self.pk if self.pk else None).count() 
        if self.occupant and occupied_count >= self.room.capacity:
            raise ValidationError({'occupant': 'Room capacity exceeded.'})
           
        return super().clean()
    
    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
        self.room.refresh_assigned_gender()
        occupied_count = self.room.bedspaces.filter(occupant__isnull=False).count()
        self.room.is_occupied = occupied_count > 0
        self.room.save(update_fields=['is_occupied'])

    def __str__(self):
        return f"{self.room.block.name} - Room {self.room.room_number} - Bed {self.bed_number}"
    
class Wishlist(models.Model):
    user = models.ForeignKey(User, related_name='wishlist', on_delete=models.CASCADE)
    block = models.ForeignKey(HostelBlock, related_name='wishlisted_by', on_delete=models.CASCADE)

    class Meta:
        unique_together = ('user', 'block')  # Prevent duplicate wishlist entries

    def __str__(self):
        return f"{self.user.email} - {self.block.name}"


# -------------------------------
# Notification system for tenants
# -------------------------------
class Notification(models.Model):
    # Sender (usually admin or landlord)
    sender = models.ForeignKey(
        User,
        related_name="sent_notifications",
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    # Recipient (tenant)
    recipient = models.ForeignKey(
        User,
        related_name="notifications",
        on_delete=models.CASCADE
    )

    # Notification content
    title = models.CharField(max_length=255)
    message = models.TextField()

    # Category types for filtering UI
    category = models.CharField(
        max_length=50,
        choices=[
            ("maintenance", "Maintenance"),
            ("inspection", "Inspection"),
            ("roommate_change", "Roommate Change"),
            ("general", "General"),
        ],
        default="general"
    )

    # Other attributes
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def mark_as_read(self):
        """Mark notification as read."""
        self.is_read = True
        self.save()

    def __str__(self):
        return f"{self.title} -> {self.recipient.email}"


# --------------------------------------
# Damage reporting system for tenants
# --------------------------------------
class DamageReport(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('fixed', 'Fixed'),
    ]
    
    tenant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='damage_reports')
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='damage_reports', null=True, blank=True)
    hostel_block = models.ForeignKey(HostelBlock, on_delete=models.CASCADE, related_name='damage_reports', null=True, blank=True)

    description = models.TextField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    date_reported = models.DateTimeField(auto_now_add=True)
    date_fixed = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return f"Damage Report by {self.tenant.name} - {self.status}"

    def mark_as_fixed(self):
        """Mark a report as fixed and timestamp it."""
        self.status = 'fixed'
        self.date_fixed = timezone.now()
        self.save()

    def mark_as_pending(self):
        """Revert status back to pending."""
        self.status = 'pending'
        self.save()

# -------------------------------------
# Payment records for rent transactions
# -------------------------------------
class Payment(models.Model):
    tenant = models.ForeignKey(User, on_delete=models.CASCADE, related_name="payments")
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name="payments")
    amount_paid = models.DecimalField(max_digits=8, decimal_places=2)
    month = models.DateField()  # Month the rent applies to
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.tenant.email} - {self.month} - {self.amount_paid}"