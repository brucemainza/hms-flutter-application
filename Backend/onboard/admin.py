from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import Bedspace, User, HostelBlock, Room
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

admin.site.register(User, UserAdmin)
admin.site.register(HostelBlock)
admin.site.register(Room)
admin.site.register(Bedspace)