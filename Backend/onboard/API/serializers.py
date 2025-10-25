from rest_framework import serializers
from ..models import User, HostelBlock, Room, Bedspace
from django.contrib.auth.models import Permission
from django.contrib.contenttypes.models import ContentType
from django.contrib.auth.models import Group

def assign_landlord_permissions(user):
    # HostelBlock permissions
        hostelblock_ct = ContentType.objects.get_for_model(HostelBlock)
        perms = Permission.objects.filter(content_type=hostelblock_ct)
        user.user_permissions.add(*perms)

    # Room permissions
        room_ct = ContentType.objects.get_for_model(Room)
        perms = Permission.objects.filter(content_type=room_ct)
        user.user_permissions.add(*perms)

    # User view permission
        user_ct = ContentType.objects.get_for_model(User)
        view_user_perm = Permission.objects.get(content_type=user_ct, codename='view_user')
        user.user_permissions.add(view_user_perm)

        user.save()
class UserSignupSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['name', 'gender', 'dob', 'email','nrc', 'phone', 'emergencyCont', 'address', 'university', 'studentid', 'profile_picture','ownership_proof', 'role']

    def validate(self, data):
        role = data.get('role')
        if role == 'student':
            required_fields = ['university','studentid','emergencyCont', 'dob']
            for field in required_fields:
                if not data.get(field):
                    raise serializers.ValidationError({field: f"{field} is required for students."})
        elif role == 'SuperAdmin':
            #Add any specific validations for SuperAdmin if needed
            required_fields = ['nrc', 'ownership_proof']
            for field in required_fields:
                if not data.get(field):
                    raise serializers.ValidationError({field: f"{field} is required for SuperAdmin."})
        return data
    
    def create(self, validated_data):
        role = validated_data.get('role')
        user = super().create(validated_data)
        group_name = None
        if role == 'student':
            group_name = 'Student'
        elif role == 'SuperAdmin':
            group_name = 'Landlord'
        if group_name:
            group, created = Group.objects.get_or_create(name=group_name)
            user.groups.add(group)
        if role:
            group, created = Group.objects.get_or_create(name=role)
            user.groups.add(group)
            if role == 'SuperAdmin':
                assign_landlord_permissions(user)
        return user
    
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

    def validate_name(self, value):
        if HostelBlock.objects.filter(name=value).exists():
            raise serializers.ValidationError("A hostel block with this name already exists.")
        return value

class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = '__all__'

    def validate(self, data):
        block = data.get('block')  # or 'hostel_block' depending on your field name
        room_number = data.get('room_number')
        if Room.objects.filter(block=block, room_number=room_number).exists():
            raise serializers.ValidationError("A room with this number already exists in this hostel block.")
        return data

class BedspaceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Bedspace
        fields = '__all__'
        read_only_fields = ('occupant',)

    def validate(self, data):
        # occupant will be set from requst.user in view; allow passing user via context
        occupant = data.get('occupant') or (self.context['request'].user if self.context.get('request') else None)
        if not occupant or not getattr(occupant, 'gender', None):
            raise serializers.ValidationError({'gender': 'You must set your gender before applying for a bedspace.'})
        return data

