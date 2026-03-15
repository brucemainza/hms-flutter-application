from django.contrib import admin
from .models import DamageReport


@admin.register(DamageReport)
class DamageReportAdmin(admin.ModelAdmin):
    list_display = ("id", "tenantID", "landlordID", "priority", "status", "created_at", "is_deleted")
    list_filter = ("status", "priority", "created_at", "is_deleted")
    search_fields = ("description", "location", "tenantID__email", "landlordID__email")
    readonly_fields = ("created_at", "in_progress_at", "resolved_at", "updated_at", "deleted_at")

