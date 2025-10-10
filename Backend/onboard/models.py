from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin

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
        ('student', 'Student'),
        ('Admin', 'Staff'),
        ('SuperAdmin', 'Landlord'),
    ]
    GENDER_CHOICES = [
        ('M', 'Male'),
        ('F', 'Female'),
        ('N', 'Not Specified'),
    ]
    is_superuser = models.BooleanField(default=False)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=255)
    dob = models.DateField(null=True, blank=True)
    GENDER_CHOICES = [
        ('male', 'Male'),
        ('female', 'Female'),
        ('other', 'Other'),
    ]
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, null=True, blank=True)
    phone = models.CharField(max_length=20, null=True, blank=True)
    emergencyCont = models.CharField(max_length=20, null=True, blank=True)
    address = models.CharField(max_length=255, null=True, blank=True)
    university = models.CharField(max_length=100, null=True, blank=True)
    studentid = models.ImageField(upload_to='student_IDs/', null=True, blank=True)
    profile_picture = models.ImageField(upload_to='profile_pics/', null=True, blank=True)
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
    
# Model representing a hostel block
class HostelBlock(models.Model):
    name = models.CharField(max_length=100)
    location = models.CharField(max_length=255)
    room_count = models.IntegerField()
    # Manager is a foreign key to User
    manager = models.ForeignKey(User, on_delete=models.CASCADE)
    picture = models.ImageField(upload_to='hostel_blocks/', null=True, blank=True)
    description = models.TextField(null=True, blank=True)

    def __str__(self):
        return self.name

# Model representing a room in a hostel block
class Room(models.Model):
    block = models.ForeignKey(HostelBlock, related_name='room_count', on_delete=models.CASCADE)
    room_number = models.CharField(max_length=10)
    capacity = models.IntegerField()
    is_occupied = models.BooleanField(default=False)
    price_per_month = models.DecimalField(max_digits=8, decimal_places=2)

    def __str__(self):
        return f"{self.block.name} - Room {self.room_number}"

# Model representing a bedspace in a room
class bedspace(models.Model):
    room = models.ForeignKey(Room, related_name='bedspaces', on_delete=models.CASCADE)
    bed_number = models.CharField(max_length=10)
    is_occupied = models.BooleanField(default=False)
    # Occupant is a foreign key to User, can be null or blank
    occupant = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.room} - Bed {self.bed_number}"