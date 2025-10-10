from rest_framework.permissions import BasePermission

# Permission class to check if user is a Landlord
class IsLandlordUser(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.groups.filter(name='Landlord').exists()
    
# Permission class to check if user is a SuperAdmin
class IsAdminUser(BasePermission):
    def has_permission(self, request, view):
        # User must be authenticated and have role 'SuperAdmin'
        return request.user and request.user.is_authenticated and request.user.role == 'Admin'
    
# Permission class to check if user is a Student
class IsStudentUser(BasePermission):
    def has_permission(self, request, view):
        # User must be authenticated and have role 'student'
        return request.user and request.user.is_authenticated and request.user.groups.filter(name='student').exists()