from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, HostelBlock
# MVP NOTE: Room & Bedspace models are commented out in models.py
# from .models import Bedspace, Room
from .forms import UserSignupForm

# Register your models here.
class UserAdmin(BaseUserAdmin):
    add_form = UserSignupForm
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal info', {'fields': ('name', 'dob', 'gender', 'phone', 'emergencyCont', 'address', 'university', 'studentid', 'profile_picture', 'role')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'name', 'password1', 'password2', 'role', 'is_active', 'is_staff', 'is_superuser')}
        ),
    )
    list_display = ('email', 'name', 'role', 'is_staff', 'is_superuser')
    search_fields = ('email', 'name')
    ordering = ('email',)
@admin.register(HostelBlock)
class HostelBlockAdmin(admin.ModelAdmin):
    list_display = ('name', 'landlord', 'room_count', 'available_rooms', 'gender_policy', 'has_rules', 'has_signature',)
    search_fields = ('name', 'address', 'landlord__email')
    list_filter = ('gender_policy',)
    readonly_fields = []

    def has_rules(self, obj):
        return bool(getattr(obj, 'rules', None) and getattr(obj, 'rules', '').strip())
    has_rules.boolean = True
    has_rules.short_description = 'Rules Set'

    def has_signature(self, obj):
        """Check if block has landlord signature"""
        signature = getattr(obj, 'landlord_signature', None)
        # Check if field exists and has file
        if signature:
            try:
                # This will be True if file exists
                return bool(signature.name)
            except (ValueError, AttributeError):
                return False
        return False
    has_signature.boolean = True
    has_signature.short_description = 'Landlord Signature'

    def available_rooms(self, obj):
        """MVP: Use simple bedspace tracking at block level"""
        return obj.available_bedspaces
    available_rooms.short_description = 'Available Bedspaces'


admin.site.register(User, UserAdmin)
# MVP NOTE: Room & Bedspace models are commented out
# admin.site.register(Room)
# admin.site.register(Bedspace)