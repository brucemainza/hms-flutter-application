from django.utils import timezone
from rest_framework import serializers
from ..models import Application
from onboard.models import Bedspace, Room
from ..models import Application, Contract, ContractTemplate

class ApplicationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ("id", "block",)
        read_only_fields = ("id",)

    """
    def validate(self,data):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        # prevent user applying if they already have an assigned bedspace
        if user and Bedspace.objects.filter(occupant=user).exists():
            raise serializers.ValidationError({"detail": "You already have an assigned bedspace"})
        return data
    
    def create(self, validated_data):
        user = self.context['request'].user
        return Application.objects.create(applicant=user, **validated_data)

    """
    
    def validate_block(self, value):
        if value is None:
            raise serializers.ValidationError("Block is required")
        return value
    
    def validate(self, data):
        user = self.context['request'].user
        # prevent user applying if they already have an assigned bedspace
        if Bedspace.objects.filter(occupant=user).exists():
            raise serializers.ValidationError({"detail": "You already have an assigned bedspace"})
        return data
    
    def create(self, validated_data):
        user = self.context['request'].user
        return Application.objects.create(applicant=user, **validated_data)
    

class BedspaceInfoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bedspace
        fields = ("id", "bed_number", "is_occupied")

class ApplicationDetailSerializer(serializers.ModelSerializer):
    block_id = serializers.IntegerField(read_only=True)
    room_assigned_id = serializers.IntegerField(read_only=True)
    applicant_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = Application 
        fields = ("id", "applicant_id", "block_id", "message", "status", "accept_deadline", "created_at", "processed_at", "processed_by")
        read_only_fields = ("status", "created_at", "processed_at", "processed_by", "accept_deadline", "block_id")

class ContractTemplateSerializer(serializers.ModelSerializer):
    landlord_id = serializers.IntegerField(source="landlord_id", read_only=True)
    class Meta:
        model = ContractTemplate
        fields = ("id", "block", "landlord_id", "title", "body", "created_at",)
        read_only_fields = ("id", "landlord_id", "created_at")

    def create(self, validated_data):
        # ensure landlord is set from request user
        request = self.context.get('request')
        if request and request.user and request.user.is_authenticated:
            validated_data['landlord'] = request.user
        return super().create(validated_data)
    
class ContractSerializer(serializers.ModelSerializer):
    application_id = serializers.IntegerField(source="application_id", read_only=True)
    signed_document = serializers.FileField(required=False, allow_null=True)
    immutable = serializers.BooleanField(read_only=True)
    room_assigned_id = serializers.IntegerField(source="room_assigned_id", read_only=True)

    class Meta:
        model = Contract
        fields = (
            "id", "application", "template", "application_id",
            "applicant_name", "start_date", "end_date", "stay_duration_months",
            "signature_text", "signed_at", "signed_by_applicant",
            "signed_document", "immutable", "payment_made", "payment_deadline",
            "room_assigned_id","created_at", "updated_at",
        )
        read_only_fields = ("id", "application_id", "signed_at", "signed_by_applicant", "immutable","payment_made", "room_assigned_id", "created_at", "updated_at")
    
    def validate(self, data):
        # ensure only landlord can set application and template for this application
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        application = data.get('application') or getattr(self.instance, 'application', None)
        template = data.get('template')
        if not user or not user.is_authenticated:
            raise serializers.ValidationError("Authentication required")
        if application and application.applicant_id != user.pk:
            # allow landlord/manager to view but not create/modify applicant-specific fields
            if not (application.block.manager_id == user.pk or user.groups.filter(name="Landlord").exists()):
                raise serializers.ValidationError("Not authorized to create contract for this application.")
        if template  and template.landlord_id != getattr(template, "landlord_id", None):
            pass # (landlord ownership already implied; leave or tighten)
        return data
    
class ContractFillSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contract
        fields = (
            "applicant_name",
            "start_date",
            "end_date",
            "stay_duration_months",
            "signature_text",
        )
    
    def validate(self, data):
        contract = self.instance
        if contract.immutable:
            raise serializers.ValidationError("Cannot modify an immutable contract.")
        return data
    
class ContractUploadSerializer(serializers.ModelSerializer):
    signed_document = serializers.FileField(required=True)

    class Meta:
        model = Contract
        fields = ("signed_document",)

    def update(self, instance, validated_data):
        document_file = validated_data.get('signed_document')
        if instance.immutable:
            raise serializers.ValidationError("Cannot upload document to an immutable contract.")
        instance.signed_document = document_file
        instance.signed_at = timezone.now()
        instance.signed_by_applicant = True
        instance.save(update_fields=['signed_document', 'signed_at', 'signed_by_applicant'])
        return instance    