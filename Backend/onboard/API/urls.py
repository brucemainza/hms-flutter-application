from django.urls import path
from .views import *

urlpatterns = [
    path('api/signup/', UserSignupAPIView.as_view(), name='api_signup'),
    path('api/set_password/<int:user_id>/', PasswordSetupAPIView.as_view(), name='api_set_password'),
    path('api/hostel_blocks/', HostelBlockListView.as_view(), name='api_hostel_blocks'),
    path('api/hostel_blocks/<int:block_id>/rooms/', RoomListView.as_view(), name='api_rooms'),
    path('api/rooms/<int:room_id>/bedspaces/', BedspaceListView.as_view(), name='api_bedspaces'),
    path('register/', RegisterUserView.as_view(), name='register'),
    path('api/hostel_blocks/', HostelBlockListCreateView.as_view(), name='api_hostel_blocks_create'),  # New endpoint
    path('api/hostel_blocks/<int:block_id>/rooms/', RoomListCreateView.as_view(), name='api_rooms_create'),  # New endpoint
    path('api/rooms/<int:room_id>/bedspaces/', BedspaceListCreateView.as_view(), name='api_bedspaces_create'),  # New endpoint
    path('api/financial_report/', FinancialReportView.as_view(), name='api_financial_report'),  # New endpoint
]