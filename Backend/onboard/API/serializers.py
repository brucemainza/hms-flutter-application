from rest_framework import serializers
from ..models import User, HostelBlock, Room, bedspace

class UserSignupSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['name', 'Gender', 'dob', 'email', 'phone', 'Emergency_contact', 'address', 'university', 'program', 'id_picture', 'profile_picture', 'role']

class PasswordSetupSerializer(serializers.Serializer):
    password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError("Passwords do not match")
        return data
    
class HostelBlockSerializer(serializers.ModelSerializer):
    class Meta:
        model = HostelBlock
        fields = '__all__'

class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = '__all__'

class BedspaceSerializer(serializers.ModelSerializer):
    class Meta:
        model = bedspace
        fields = '__all__'

