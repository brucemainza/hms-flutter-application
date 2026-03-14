import os
import uuid
from django.core.files.storage import default_storage
from django.conf import settings
from rest_framework import serializers
from reports.models import DamageReport
from onboard.models import User


class DamageReportCreateSerializer(serializers.ModelSerializer):
    landlord_id = serializers.PrimaryKeyRelatedField(
        source="landlordID", queryset=User.objects.all(), write_only=True
    )
    uploaded_images = serializers.ListField(
        child=serializers.ImageField(), write_only=True, required=False, allow_empty=True
    )

    class Meta:
        model = DamageReport
        fields = [
            "id", "landlord_id", "description", "location", "priority", "uploaded_images",
            "images", "status", "created_at"
        ]
        read_only_fields = ["id", "images", "status", "created_at"]

        def validate_landlordID(self, value):
            if not value.groups.filter(name='Landlord').exists() and not value.is_superuser:
                raise serializers.ValidationError("The selected user is not a landlord.")
            return value
        
        def create(self, validated_data):
            request = self.context["request"]
            uploaded_images = validated_data.pop("uploaded_images", [])

            image_urls = []
            for image in uploaded_images:
                ext = os.path.splitext(image.name)[1] or ".jpg"
                filename = f"reports/damage/{uuid.uuid4().hex}{ext}"
                saved_path = default_storage.save(filename, image)
                image_urls.append(f"{settings.MEDIA_URL}{saved_path}")

            report = DamageReport.objects.create(
                tenantID=request.user,
                images=image_urls,
                **validated_data
            )
            return report
        
class DamageReportListSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(source="tenantID.username", read_only=True)
    tenant_email = serializers.EmailField(source="tenantID.email", read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    priority_display = serializers.CharField(source="get_priority_display", read_only=True)

    class Meta:
        model = DamageReport
        fields = [
            "id", "tenantID", "tenant_name", "tenant_email", "landlordID", "description",
            "location", "priority", "priority_display", "status", "status_display",
            "landlord_note", "images", "created_at", "in_progress_at", "resolved_at"
        ]

class LandlordNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = DamageReport
        fields = ["landlord_note"]