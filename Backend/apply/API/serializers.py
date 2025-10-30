from rest_framework import serializers
from ..models import Application
from onboard.models import Bedspace, Room

class ApplicationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = ("id", "bedspace", "message")
        read_only_fields = ("id",)
    
    def validate_bedspace(self, value):
        if value.occupant is not None:
            raise serializers.ValidationError("Bedspace already occupied")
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
    bedspace = BedspaceInfoSerializer(read_only = True)
    applicant_id = serializers.IntegerField(source="applicant_id", read_only=True)

    class Meta:
        model = Application 
        fields = ("id", "applicant_id", "bedspace", "message", "status", "created_at", "processed_at", "processed_by")
        read_only_fields = ("status", "created_at", "processed_at", "processed_by")
