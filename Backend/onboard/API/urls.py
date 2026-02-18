from django.urls import path
from .views import *
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    # Public list (for students/visitors to browse all hostels)
    path('api/hostel_blocks/', HostelBlockListView.as_view(), name='api_hostel_blocks'),
    # Landlord-only list (for landlords to see their own hostels)
    path('api/my_hostel_blocks/', LandlordHostelBlockListView.as_view(), name='api_my_hostel_blocks'),
    # MVP NOTE: Room and Bedspace routes commented out - using simple block-level tracking
    # path('api/hostel_blocks/<int:block_id>/rooms/', RoomListView.as_view(), name='api_rooms'),
    # path('api/rooms/<int:room_id>/bedspaces/', BedspaceListView.as_view(), name='api_bedspaces'),

    # Create endpoints (separate paths)
    path('api/hostel_blocks/create/', HostelBlockListCreateView.as_view(), name='api_hostel_blocks_create'),
    # path('api/hostel_blocks/<int:block_id>/rooms/create/', RoomListCreateView.as_view(), name='api_rooms_create'),
    # path('api/rooms/<int:room_id>/bedspaces/create/', BedspaceListCreateView.as_view(), name='api_bedspaces_create'),

    # Details
    path('api/hostel_block/<int:pk>/', HostelBlockDetailView.as_view(), name='api_hostelblock_detail'),
    # path('api/rooms/<int:pk>/', RoomDetailView.as_view(), name='api_room_detail'),
    # path('api/bedspace/<int:pk>/', BedspaceDetailView.as_view(), name='api_bedspace_detail'),

    # Profile
    path('api/profile/', UserProfileView.as_view(), name='api_user_profile'),

    # Onboarding meta
    path('onboarding/options/', OnboardingOptionsView.as_view(), name="onboarding_options"),

    # Registration (matches frontend /api/register/tenant/)
    path('api/register/tenant/', TenantRegisterView.as_view(), name='register_tenant'),
    path('api/register/landlord/', LandlordRegisterView.as_view(), name='register_landlord'),

    # Auth/Passwords
    path('api/auth/change-password/', ChangePasswordView.as_view(), name='change_password'),
    path('api/auth/delete-account/', DeleteAccountView.as_view(), name='delete_account'),
    path('api/token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/me/', CurrentUserView.as_view(), name='current_user'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/logout/', LogoutView.as_view(), name='auth_logout'),
    path('api/auth/password-change/', ChangePasswordView.as_view(), name='password_change'),
    path('api/auth/password-reset/', PasswordResetRequestView.as_view(), name='password_reset_request'),
    path('api/auth/password-reset/verify/', PasswordResetVerifyView.as_view(), name='password_reset_verify'),
    path('api/auth/password-reset/confirm/', PasswordResetConfirmView.as_view(), name='password_reset_confirm'),
    path('debug/mail-outbox/', MailOutboxView.as_view(), name='debug_mail_outbox'),

    # Wishlist endpoints
    path('api/wishlist/', WishlistListView.as_view(), name='wishlist_list'),
    path('api/wishlist/add/', WishlistAddView.as_view(), name='wishlist_add'),
    path('api/wishlist/remove/', WishlistRemoveView.as_view(), name='wishlist_remove'),
]