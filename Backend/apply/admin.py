from django.contrib import admin
from django.utils import timezone
from .models import Application, ContractTemplate, Contract

# Register your models here.
@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = ("id", "applicant", "block", "status", "created_at")
    list_filter = ("status", "created_at", "block")
    search_fields = ("applicant__email", "applicant__name",)
    actions = ['expire_old_offers']

    def expire_old_offers(self, request, queryset):
        """Expire offered applications past their deadline"""
        from .models import STATUS_OFFERED, STATUS_EXPIRED
        expired_count = 0
        for app in queryset.filter(status=STATUS_OFFERED):
            if app.accept_deadline:
                deadline_dt = timezone.make_aware(
                    timezone.datetime.combine(app.accept_deadline, timezone.datetime.max.time())
                )
                if timezone.now() > deadline_dt:
                    app.status = STATUS_EXPIRED
                    app.processed_at = timezone.now()
                    app.save(update_fields=["status", "processed_at"])
                    expired_count += 1
        
        self.message_user(request, f"Expired {expired_count} application(s).")
    expire_old_offers.short_description = "Expire applications past deadline"

@admin.register(ContractTemplate)
class ContractTemplateAdmin(admin.ModelAdmin):
    list_display = ("id", "block", "title", "created_at")
    search_fields = ("title", "block__name",)
    readonly_fields = ("created_at", "updated_at")

@admin.register(Contract)
class ContractAdmin(admin.ModelAdmin):
    list_display = ("id", "application", "applicant_name", "immutable", "created_at")
    readonly_fields = ("immutable", "signed_at", "signed_by_applicant", "payment_deadline", "room")
    search_fields = ("applicant_name", "application__id", "application__applicant__email",)
    list_filter = ("immutable", "payment_made", "signed_by_applicant", "created_at")
    date_hierarchy = "created_at"