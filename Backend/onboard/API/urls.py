from django.urls import path
from .views import *
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
   #Removed: path('api/signup/', UserSignupAPIView.as_view(), name='api_signup'),
    path('api/set_password/<int:user_id>/', PasswordSetupAPIView.as_view(), name='api_set_password'),
    path('api/hostel_blocks/', HostelBlockListView.as_view(), name='api_hostel_blocks'),
    path('api/hostel_blocks/<int:block_id>/rooms/', RoomListView.as_view(), name='api_rooms'),
    path('api/rooms/<int:room_id>/bedspaces/', BedspaceListView.as_view(), name='api_bedspaces'),
   #Removed: path('api/register/', RegisterUserView.as_view(), name='register'),
    path('api/hostel_blocks/', HostelBlockListCreateView.as_view(), name='api_hostel_blocks_create'),  # Hostel Block Creation endpoint
    path('api/hostel_blocks/<int:block_id>/rooms/', RoomListCreateView.as_view(), name='api_rooms_create'),  # Room Creation endpoint
    path('api/rooms/<int:room_id>/bedspaces/', BedspaceListCreateView.as_view(), name='api_bedspaces_create'),  # Bedspace creation endpoint
    path('api/financial_report/', FinancialReportView.as_view(), name='api_financial_report'),  # Financial Report endpoints
    path('api/hostel_block/<int:pk>/', HostelBlockDetailView.as_view(), name='api_hostelblock_detail'),
    path('api/rooms/<int:pk>/', RoomDetailView.as_view(), name='api_room_detail'),
    path('api/bedspace/<int:pk>/', BedspaceDetailView.as_view(), name='api_bedspace_detail'),
    path('api/profile/', UserProfileView.as_view(), name='api_user_profile'),
    path('bedspaces/<int:bedspace_id>/assign/', AssignBedspaceView.as_view(), name='assign_bedspace'),
    path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/logout/', LogoutView.as_view(), name='auth_logout'),
    path('auth/password-reset/', PasswordResetView.as_view(), name='auth_password_reset'),
    path('onboarding/options/', OnboardingOptionsView.as_view(), name="onboarding_options"),
    path('register/tenant/', TenantRegisterView.as_view(), name='register_tenant'),
    path('register/landlord/', LandlordRegisterView.as_view(), name='register_landlord'),
]