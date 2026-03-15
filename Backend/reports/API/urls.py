from django.urls import path
from reports.views import (
    TenantDamageReportCreationView,
    TenantDamageReportListView,
    LandlordDamageReportListView,
    LandlordAddNoteView,
    LandlordStartFixView,
    LandlordResolveView,
    LandlordDeleteResolvedReportView,
)

urlpatterns = [
    # Tenant endpoints
    path("api/damage-reports/create/", TenantDamageReportCreationView.as_view(), name="tenant-damage-report-create"),
    path("api/damage-reports/my/", TenantDamageReportListView.as_view(), name="tenant-damage-report-list"),

    # Landlord endpoints
    path("api/damage-reports/landlord/", LandlordDamageReportListView.as_view(), name="landlord-damage-report-list"),
    path("api/damage-reports/<int:pk>/add-note/", LandlordAddNoteView.as_view(), name="landlord-add-note"),
    path("api/damage-reports/<int:pk>/start-fix/", LandlordStartFixView.as_view(), name="landlord-start-fix"),
    path("api/damage-reports/<int:pk>/resolve/", LandlordResolveView.as_view(), name="landlord-resolve"),
    path("api/damage-reports/<int:pk>/delete/", LandlordDeleteResolvedReportView.as_view(), name="delete-resolved-report"),
]
