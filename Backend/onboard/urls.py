from django.urls import path
from .views import register_user, signup_view, setup_password_view, hostel_blocks_view

urlpatterns = [
    path('register/', register_user, name='register_user'),
    path('signup/', signup_view, name='signup'),
    path('set_password/<int:user_id>/', setup_password_view, name='set_password'),
    path('hostel_blocks/', hostel_blocks_view, name='hostel_blocks'),
]