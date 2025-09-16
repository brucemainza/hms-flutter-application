from rest_framework.permissions import BasePermission

# Permission class to check if user is an Admin
class IsAdminUser(BasePermission):
    def has_permission(self, request, view):
        # User must be authenticated and have role 'Admin'
        return request.user and request.user.is_authenticated and request.user.role == 'Admin'
    
# Permission class to check if user is a SuperAdmin
class IsSuperAdmin(BasePermission):
    def has_permission(self, request, view):
        # User must be authenticated and have role 'SuperAdmin'
        return request.user and request.user.is_authenticated and request.user.role == 'SuperAdmin'
    
# Permission class to check if user is a Student
class IsStudentUser(BasePermission):
    def has_permission(self, request, view):
        # User must be authenticated and have role 'student'
        return request.user and request.user.is_authenticated and request.user.role == 'student'