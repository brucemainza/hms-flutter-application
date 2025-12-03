from rest_framework import serializers
from ..models import User, HostelBlock, Room, Bedspace, PasswordResetCode
from django.contrib.auth.models import Permission, Group
from django.contrib.contenttypes.models import ContentType
from django.contrib.auth import authenticate
from  django.contrib.auth.password_validation import validate_password
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings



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
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    password2 = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    class Meta:
        model = User
        fields = ['name', 'gender', 'dob', 'email', 'phone', 'emergencyCont', 
                  'address', 'university', 'studentid', 'profile_picture','ownership_proof', 'role',
                  'password', 'password2'
                  ]

    def validate(self, data):
        # password match + strength
        pw = data.get('password')
        pw2 = data.get('password2')
        if pw != pw2:
            raise serializers.ValidationError({"password2": "Passwords do not match."})
        validate_password(pw, user=User(email=data.get('email')))
        if not data.get('password'):
            raise serializers.ValidationError({'password': 'This field is required.'})

        # role-based required fields validation
        # NOTE: role may be injected by the view (perform_create). Only run role-specific
        # required-field checks when role is present in incoming data.
        role = data.get('role', None)
        if role == 'student':
            required_fields = ['name','email','university','emergencyCont', 'dob', 'gender']
            for field in required_fields:
                if not data.get(field):
                    raise serializers.ValidationError({field: f"{field} is required for students."})
        elif role == 'SuperAdmin':
            #Add any specific validations for SuperAdmin if needed
            required_fields = ['name', 'ownership_proof']
            for field in required_fields:
                if not data.get(field):
                    raise serializers.ValidationError({field: f"{field} is required for SuperAdmin."})
        return data
    
    def create(self, validated_data):
        password = validated_data.pop('password', None)
        validated_data.pop('password2', None)
        role = validated_data.get('role')
        user = super().create(validated_data)
        if password:
            user.set_password(password)
            user.save()

        #Group assignment
        # Map app role -> Canonical group name
        if role == 'student':
            group_name = 'Tenant'
        elif role == 'SuperAdmin':
            group_name = 'Landlord'
        else:
            group_name = None

        if group_name:
            group, _ = Group.objects.get_or_create(name=group_name)
            user.groups.add(group)
            if role == 'SuperAdmin':
                assign_landlord_permissions(user)
        return user
    
#PasswordSetupSerializer removed - Signup uses password + password2 in UserSignupSerializer.
# If Dr.Muke will later need a password-reset-confirm endpoint, reintroduce a minimal serializer that
# validates password and confirm_password and Django's password reser token

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True, write_only=True, style={'input_type': 'password'})
    new_password = serializers.CharField(required=True, write_only=True, style={'input_type': 'password'})
    confirm_password = serializers.CharField(required=True, write_only=True, style={'input_type': 'password'})

    def validate_old_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is not correct.")
        return value

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "New passwords do not match."})
        #Validate strength
        validate_password(attrs['new_password'], user=self.context['request'].user)
        return attrs
    
class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def save(self):
        email = self.validated_data["email"].lower()
        try:
            user = User.objects.get(email__iexact=email)
        except User.DoesNotExist:
            # Do not reveal user existance to caller -- return success silently
            return None
        # generate code and email
        pr = PasswordResetCode.generate_for_user(user)
        subject = "Password reset code"
        from_email = getattr(settings, "DEFAULT_FROM_EMAIL", None)
        body = f"Your password rest code is: {pr.code}\nThis code expires at {pr.expires_at.isoformat()}."
        try:
            send_mail(subject, body, from_email, [user.email], fail_silently=False)
        except Exception:
            # do not raise to caller; logs/backoff can be added
            pass
        body = f"Your password reset code is: {pr.code}\n This code expires at {pr.expires_at.isoformat()}."
        # use fail_silently=True so tests (locmeme backend) won't raise accidentally
        send_mail(subject, body, from_email, [user.email], fail_silently=True)
        return pr
    
class PasswordResetConfirmSerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField(max_length=16)
    new_password = serializers.CharField(write_only=True)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        # password strength
        validate_password(attrs["new_password"])
        # find user + code
        try:
            user = User.objects.get(email__iexact=attrs["email"])
        except User.DoesNotExist:
            raise serializers.ValidationError({"email": "Invalid code or email."})
        
        # Find most recent unused matching code
        pr = PasswordResetCode.objects.filter(user=user, code=attrs["code"], used=False).order_by('-created_at').first()
        if not pr or not pr.is_valid():
            raise serializers.ValidationError({"code": "Invalid or expired code."})
        attrs["user_obj"] = user
        attrs["pr_obj"] = pr
        return attrs
    
    def save(self):
        user = self.validated_data["user_obj"]
        pr = self.validated_data["pr_obj"]
        new_pw = self.validated_data["new_password"]
        user.set_password(new_pw)
        user.save()
        pr.mark_used()
        # Optional: cleanup old codes
        PasswordResetCode.objects.filter(user=user, used=False, expires_at__lt=timezone.now()).delete()
        return user
    
class HostelBlockSerializer(serializers.ModelSerializer):
    class Meta:
        model = HostelBlock
        fields = [
            'id', 'name', 'address', 'total_rooms', 'available_rooms',
            'pictures', 'gender_policy', 'landlord',
            'rules', 'landlord_signature',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'landlord', 'created_at', 'updated_at']
    
    def validate_landlord_signature(self, value):
        """Validate signature image"""
        if value:
            if value.size > 5 * 1024 * 1024:
                raise serializers.ValidationError("Signature image size should not exceed 5MB.")
            if not value.content_type.startswith('image/'):
                raise serializers.ValidationError("Uploaded file must be an image.")
        return value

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

