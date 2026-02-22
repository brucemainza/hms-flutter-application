from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from ..models import User, HostelBlock, PasswordResetCode
# MVP NOTE: Room & Bedspace models are commented out
# from ..models import Room, Bedspace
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

    # MVP NOTE: Room permissions disabled - model commented out
    #    room_ct = ContentType.objects.get_for_model(Room)
    #    perms = Permission.objects.filter(content_type=room_ct)
    #    user.user_permissions.add(*perms)

    # User view permission
        user_ct = ContentType.objects.get_for_model(User)
        view_user_perm = Permission.objects.get(content_type=user_ct, codename='view_user')
        user.user_permissions.add(view_user_perm)

        user.save()

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # included minimal claims for frontend routing
        token['role'] = getattr(user, 'role', None) or ('landlord' if getattr(user, 'is_landlord', False) else 'student')
        token['user_id'] = user.pk
        token['email'] = user.email
        return token

class UserSignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    password2 = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    confirm_password = serializers.CharField(write_only=True, required=False)
    class Meta:
        model = User
        fields = ['name', 'gender', 'dob', 'email', 'phone', 'emergencyCont', 'emergencyName',
                  'address', 'nrc_number', 'university', 'study_program', 'studentid', 'profile_picture', 'role', 'landlord_signature',
                  'mobile_network', 'mobile_money_number', 'account_name','account_holder_name',
                    'bank_name', 'bank_account_number',
                  'password', 'password2', 'confirm_password'
                  ]
    
    def to_internal_value(self, data):
        d = dict(data)
        d.setdefault("password2", d.get("confirm_password"))
        d.setdefault("address", d.get("residence"))
        d.setdefault("emergencyName", d.get("emergency_contact_name"))
        d.setdefault("emergencyCont", d.get("emergency_contact_phone"))
        d.setdefault("nrc_number", d.get("nrc"))
        d.setdefault("university", d.get("institution"))
        d.setdefault("study_program", d.get("program"))
        d.setdefault("profile_picture", d.get("profile_image"))
        d.setdefault("studentid", d.get("student_id_image"))
        return super().to_internal_value(d)

    def validate(self, attrs):
        pw = attrs.get("password")
        pw2 = attrs.get("password2") or attrs.get("confirm_password")
        if not pw:
            raise serializers.ValidationError({"password": "This field is required."})
        if pw != pw2:
            raise serializers.ValidationError({"password2": "Passwords do not match."})
        
        # if registering as landlord, require signature + nrc, phone
        if attrs.get("role") == "SuperAdmin":
            if not attrs.get("landlord_signature"):
                raise serializers.ValidationError({"landlord_signature": "Landlord signature is required for landlord registration."})
            if not attrs.get("nrc_number"):
                raise serializers.ValidationError({"nrc_number": "NRC number is required for landlord registration."})
            if not attrs.get("phone"):
                raise serializers.ValidationError({"phone": "Phone number is required for landlord registration."})
        validate_password(pw)

        return super().validate(attrs)
    
    def create(self, validated):
        validated.pop("password2", None)
        validated.pop("confirm_password", None)
        password = validated.pop("password")

        user = super().create(validated)
        user.set_password(password)
        user.save()

        # assign landlord perms
        role = validated.get("role")
        if role in ("SuperAdmin", "landlord"):
            assign_landlord_permissions(user)

        return user

class UserProfileUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating user profile information (excludes password fields).
    Used for PATCH/PUT requests to the profile endpoint.
    Properly handles partial updates and image deletion.
    """
    # Make file fields optional and allow null
    profile_picture = serializers.ImageField(required=False, allow_null=True)
    studentid = serializers.ImageField(required=False, allow_null=True)
    
    class Meta:
        model = User
        fields = ['name', 'gender', 'dob', 'email', 'phone', 'emergencyCont', 'emergencyName',
                  'address', 'nrc_number', 'university', 'study_program', 'studentid', 'profile_picture',
                  'mobile_network', 'mobile_money_number', 'account_name','account_holder_name',
                  'bank_name', 'bank_account_number', 'role'
                  ]
        # All fields are optional for partial updates
        extra_kwargs = {field: {'required': False} for field in fields}
    
    def to_internal_value(self, data):
        """Map frontend field names to backend field names and handle deletion flags"""
        # Don't convert to dict - keep as-is to preserve file objects
        d = data if hasattr(data, 'get') else dict(data)
        
        # Store deletion flags for later use in update()
        self._profile_picture_delete = d.get("profile_picture_delete") == "true"
        self._studentid_delete = d.get("studentid_delete") == "true"
        
        # Create a new dict for mapping while preserving actual files
        mapped_data = {}
        
        # Copy all fields, applying field name mappings
        for key, value in d.items():
            # Skip deletion flags
            if key in ("profile_picture_delete", "studentid_delete"):
                continue
            
            # Apply field name mappings
            if key == "residence":
                mapped_data["address"] = value
            elif key == "emergency_contact_name":
                mapped_data["emergencyName"] = value
            elif key == "emergency_contact_phone":
                mapped_data["emergencyCont"] = value
            elif key == "nrc":
                mapped_data["nrc_number"] = value
            elif key == "institution":
                mapped_data["university"] = value
            elif key == "program":
                mapped_data["study_program"] = value
            elif key == "profile_image":
                mapped_data["profile_picture"] = value
            elif key == "student_id_image":
                mapped_data["studentid"] = value
            else:
                mapped_data[key] = value
        
        return super().to_internal_value(mapped_data)
    
    def update(self, instance, validated_data):
        """
        Custom update to handle image deletion and preserve existing images.
        """
        # Handle profile picture deletion
        if self._profile_picture_delete:
            if instance.profile_picture:
                instance.profile_picture.delete(save=False)
            instance.profile_picture = None
            validated_data.pop("profile_picture", None)
        else:
            # If profile_picture is None in validated_data (field was empty), remove it to preserve existing
            if validated_data.get("profile_picture") is None:
                validated_data.pop("profile_picture", None)
        
        # Handle student ID deletion
        if self._studentid_delete:
            if instance.studentid:
                instance.studentid.delete(save=False)
            instance.studentid = None
            validated_data.pop("studentid", None)
        else:
            # If studentid is None in validated_data (field was empty), remove it to preserve existing
            if validated_data.get("studentid") is None:
                validated_data.pop("studentid", None)
        
        # Update all other fields
        return super().update(instance, validated_data)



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

class PasswordResetVerifySerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField(max_length=16)

    def validate(self, attrs):
        try:
            user = User.objects.get(email__iexact=attrs["email"])
        except User.DoesNotExist:
            raise serializers.ValidationError({"email": "Invalid code or email."})

        pr = PasswordResetCode.objects.filter(
            user=user,
            code=attrs["code"],
            used=False
        ).order_by('-created_at').first()

        if not pr or not pr.is_valid():
            raise serializers.ValidationError({"code": "Invalid or expired code."})

        attrs["user_obj"] = user
        attrs["pr_obj"] = pr
        return attrs

    def save(self):
        # No state change here; just verify code
        return self.validated_data
    
class HostelBlockSerializer(serializers.ModelSerializer):
    landlord_name = serializers.CharField(source='landlord.name', read_only=True)
    landlord_email = serializers.CharField(source='landlord.email', read_only=True)
    landlord_phone = serializers.CharField(source='landlord.phone', read_only=True)
    
    class Meta:
        model = HostelBlock
        fields = [
            "id", "name", "location", "room_count", 
            "total_bedspaces", "available_bedspaces", "bedspace_price", # New MVP fields
            "gender_policy",
            "landlord", "landlord_name", "landlord_email", "landlord_phone",
            "hostel_images", "hostel_features", "hostel_feature_tags",
            "caretaker_name", "caretaker_phone", "proof_of_ownership", "hostel_terms",
            "rules"
        ]
        read_only_fields = ['id', 'landlord', 'available_bedspaces', 'landlord_name', 'landlord_email', 'landlord_phone']

    def validate_name(self, value):
        # Allow keeping the same name on update; otherwise ensure uniqueness
        qs = HostelBlock.objects.filter(name=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A hostel block with this name already exists.")
        return value
    
    def validate_hostel_images(self, value):
        # value expected as list (JSONField)
        if value is None:
            return value
        if not isinstance(value, list):
            raise serializers.ValidationError("Hostel images must be a list of image URLs/files.")
        # Enforce minimum only on create; allow partial updates where images may be added incrementally
        if self.instance is None:
            if len(value) < 5:
                raise serializers.ValidationError("At least 5 images are required for the hostel block.")
        # Always enforce maximum
        if len(value) > 20:
            raise serializers.ValidationError("A maximum of 20 images are allowed for the hostel block.")
        return value
    
    def validate_hostel_feature_tags(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Hostel feature tags must be a list of one-word tags.")
        for t in value:
            if not isinstance(t, str) or ' ' in t.strip():
                raise serializers.ValidationError("Each feature tag must be a single word string (e.g., wifi, solar).")
        return value
    
    def create(self, validated_data):
        #Auto-set available_bedspaces to total_bedspaces on creation
        if 'available_bedspaces' not in validated_data:
            validated_data['available_bedspaces'] = validated_data.get('total_bedspaces', 0)
        return super().create(validated_data)

# =============================================================================
# MVP NOTE: Room and Bedspace serializers commented out - using simple block-level tracking
# =============================================================================
# class RoomSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Room
#         fields = '__all__'

#     def validate(self, data):
#         block = data.get('block')  # or 'hostel_block' depending on your field name
#         room_number = data.get('room_number')
#         if Room.objects.filter(block=block, room_number=room_number).exists():
#             raise serializers.ValidationError("A room with this number already exists in this hostel block.")
#         return data

# class BedspaceSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Bedspace
#         fields = '__all__'
#         read_only_fields = ('occupant',)

#     def validate(self, data):
#         # occupant will be set from requst.user in view; allow passing user via context
#         occupant = data.get('occupant') or (self.context['request'].user if self.context.get('request') else None)
#         if not occupant or not getattr(occupant, 'gender', None):
#             raise serializers.ValidationError({'gender': 'You must set your gender before applying for a bedspace.'})
#         return data
# =============================================================================

