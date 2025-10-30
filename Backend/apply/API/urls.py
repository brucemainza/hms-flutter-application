from django.urls import path
from ..views import *

urlpatterns = [
    path("apply/", ApplicationCreateView.as_view(), name="application_create"),
    path("my-applications/", UserApplicationListView.as_view(), name="user_applications"),
    path("application/<int:pk>/review/", ApplicationReviewView.as_view(), name="application_review"),
]