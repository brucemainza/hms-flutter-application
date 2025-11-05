from django.urls import path
from ..views import *

urlpatterns = [
    # Create / list for applicants
    path("apply/", ApplicationCreateView.as_view(), name="application_create"),
    path("my-applications/", UserApplicationListView.as_view(), name="user_applications"),

    # Landlord / block manager views
    path("landlord/applications/", LandlordApplicationListView.as_view(), name="landlord_applications"),
    path("application/<int:pk>/review/", ApplicationReviewView.as_view(), name="application_review"),
]