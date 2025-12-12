from django.contrib import admin
from django.utils import timezone
from .models import Application, ContractTemplate, Contract

# Register your models here.
@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ("id", "applicant", "block", "status", "created_at")
    list_filter = ("status", "created_at", "block")
    search_fields = ("applicant__email", "applicant__name",)

@admin.register(ContractTemplate)
class ContractTemplateAdmin(admin.ModelAdmin):
    list_display = ("id", "block", "title", "created_at")
    search_fields = ("title", "block__name",)
    readonly_fields = ("created_at", "updated_at")

@admin.register(Contract)
class ContractAdmin(admin.ModelAdmin):
    list_display = ("id", "application", "applicant_name", "immutable", "created_at")
    readonly_fields = ("immutable", "signed_at", "signed_by_applicant",)
    search_fields = ("applicant_name", "application__id", "application__applicant__email",)