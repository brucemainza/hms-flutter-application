from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager

# Create your models here.
class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('The Email field must be set')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

class User(AbstractBaseUser):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('Admin', 'Admin'),
        ('SuperAdmin', 'SuperAdmin'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    objects = CustomUserManager()

    def __str__(self):
        return self.email
    
class HostelBlock(models.Model):
    name = models.CharField(max_length=100)
    location = models.CharField(max_length=255)
    room_count = models.IntegerField()
    manager = models.ForeignKey(User, on_delete=models.CASCADE)
    picture = models.ImageField(upload_to='hostel_blocks/', null=True, blank=True)
    description = models.TextField(null=True, blank=True)

class Room(models.Model):
    block = models.ForeignKey(HostelBlock, on_delete=models.CASCADE)
    room_number = models.CharField(max_length=10)
    capacity = models.IntegerField()
    is_occupied = models.BooleanField(default=False)
    price_per_month = models.DecimalField(max_digits=8, decimal_places=2)

class bedspace(models.Model):
    room = models.ForeignKey(Room, on_delete=models.CASCADE)
    bed_number = models.CharField(max_length=10)
    is_occupied = models.BooleanField(default=False)
    occupant = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

#Hello Debs