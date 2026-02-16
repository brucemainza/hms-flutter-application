from django.utils import timezone
from rest_framework import serializers
from ..models import Application, Payment
# MVP NOTE: Room & Bedspace models are commented out
# from onboard.models import Bedspace, Room
from ..models import Application, Contract, ContractTemplate, Notification
from onboard.models import User, HostelBlock

class ApplicantProfileSerializer(serializers.ModelSerializer):
    """Serializer for applicant profile information visible to landlord/manager"""
    age = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'name', 'email', 'phone', 'dob', 'age', 'gender',
            'address', 'profile_picture', 'university', 'study_program'
        ]
        read_only_fields = fields

    def get_age(self, obj):
        """Calculate age from date of birth"""
        if obj.dob:
            from datetime import date
            today = date.today()
            age = today.year - obj.dob.year - ((today.month, today.day) < (obj.dob.month, obj.dob.day))
            return age
        return None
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
        """Check if user already has an active application for this block and if block has available bedspaces"""
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        block = data.get('block')
        
        if user and block:
            # Check if application already exists and is not cancelled
            active_application = Application.objects.filter(
                applicant=user, 
                block=block
            ).exclude(status='CANCELLED').exists()
            
            if active_application:
                raise serializers.ValidationError("You have already applied to this hostel block.")
            
            # Check if hostel has available bedspaces
            if not block.has_available_space():
                raise serializers.ValidationError("This hostel block is fully booked. No available bedspaces.")
        
        return data
    
    def create(self, validated_data):
        """Create new application or reactivate a cancelled one"""
        user = validated_data.get('applicant')
        block = validated_data.get('block')
        
        # Check if a cancelled application exists
        if user and block:
            cancelled_app = Application.objects.filter(
                applicant=user,
                block=block,
                status='CANCELLED'
            ).first()
            
            if cancelled_app:
                # Reactivate the cancelled application
                cancelled_app.status = 'PENDING'
                cancelled_app.created_at = timezone.now()  # Reset creation time
                cancelled_app.processed_at = None
                cancelled_app.save()
                return cancelled_app
        
        # Create new application if no cancelled one exists
        return Application.objects.create(**validated_data)
    

# MVP NOTE: BedspaceInfoSerializer commented out - Bedspace model not available
# class BedspaceInfoSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Bedspace
#         fields = ("id", "bed_number", "is_occupied")

class ApplicationDetailSerializer(serializers.ModelSerializer):
    applicant = ApplicantProfileSerializer(read_only=True)
    block = serializers.StringRelatedField()
    block_id = serializers.IntegerField(source='block.id', read_only=True)
    hostel_name = serializers.CharField(source='block.name', read_only=True)
    hostel_location = serializers.CharField(source='block.location', read_only=True)
    hostel_image = serializers.SerializerMethodField()
    bedspace_price = serializers.DecimalField(
        source='block.bedspace_price', max_digits=10, decimal_places=2, read_only=True
    )
    # MVP NOTE: room_assigned_id removed - Room model not available
    # room_assigned_id = serializers.IntegerField(read_only=True)
    applicant_id = serializers.IntegerField(source='applicant.id', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    has_contract = serializers.SerializerMethodField()
    contract_id = serializers.SerializerMethodField()
    contract_start_date = serializers.SerializerMethodField()
    contract_end_date = serializers.SerializerMethodField()

    class Meta:
        model = Application 
        fields = (
            "id", "applicant", "applicant_id", "block", "block_id", 
            "hostel_name", "hostel_location", "hostel_image", "bedspace_price",
            "status", "status_display", "accept_deadline",
            "created_at", "processed_at", "processed_by", "has_contract", "contract_id", "contract_start_date", "contract_end_date",
            # "room_assigned_id",  # MVP: Removed - Room model not available
        )
        read_only_fields = fields

    def get_hostel_image(self, obj):
        """Get the first hostel image from the block"""
        if obj.block and hasattr(obj.block, 'hostel_images'):
            images = obj.block.hostel_images
            if isinstance(images, list) and len(images) > 0:
                return images[0]
        return None

    def get_has_contract(self, obj):
        """Check if applicant has an associated contract"""
        return hasattr(obj, 'contract')

    def get_contract_id(self, obj):
        """Get the contract ID if it exists"""
        if hasattr(obj, 'contract'):
            return obj.contract.id
        return None

    def get_contract_end_date(self, obj):
        """Get the contract end date if it exists"""
        if hasattr(obj, 'contract') and obj.contract.end_date:
            return obj.contract.end_date
        return None

    def get_contract_start_date(self, obj):
        """Get the contract start date if it exists"""
        if hasattr(obj, 'contract') and obj.contract.start_date:
            return obj.contract.start_date
        return None

class ContractTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContractTemplate
        fields = ("id", "block", "title", "created_at", "updated_at")
        read_only_fields = ("id", "created_at", "updated_at",)  
class HostelBlockNestedSerializer(serializers.ModelSerializer):
    """Nested serializer for hostel block information in contracts"""
    owner = serializers.SerializerMethodField()
    landlord_signature = serializers.SerializerMethodField()
    caretaker_number = serializers.CharField(source='caretaker_phone', read_only=True)
    
    class Meta:
        model = HostelBlock
        fields = (
            'id', 'name', 'location', 'bedspace_price', 'owner', 'landlord_signature',
            'caretaker_name', 'caretaker_number', 'hostel_terms', 'rules'
        )
        
    def get_owner(self, obj):
        """Return landlord information"""
        if obj.landlord:
            return {
                'id': obj.landlord.id,
                'first_name': obj.landlord.name.split()[0] if obj.landlord.name else '',
                'last_name': ' '.join(obj.landlord.name.split()[1:]) if obj.landlord.name and len(obj.landlord.name.split()) > 1 else '',
                'email': obj.landlord.email,
                'phone': obj.landlord.phone,
            }
        return None
    
    def get_landlord_signature(self, obj):
        """Return landlord signature URL"""
        if obj.landlord and obj.landlord.landlord_signature:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.landlord.landlord_signature.url)
            return obj.landlord.landlord_signature.url
        return None

class ApplicantNestedSerializer(serializers.ModelSerializer):
    """Nested serializer for applicant information in contracts"""
    first_name = serializers.SerializerMethodField()
    last_name = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ('id', 'first_name', 'last_name', 'email', 'phone', 'nrc_number', 'university', 'study_program')
    
    def get_first_name(self, obj):
        return obj.name.split()[0] if obj.name else ''
    
    def get_last_name(self, obj):
        return ' '.join(obj.name.split()[1:]) if obj.name and len(obj.name.split()) > 1 else ''

class ApplicationNestedSerializer(serializers.ModelSerializer):
    """Nested serializer for application information in contracts"""
    applicant = ApplicantNestedSerializer(read_only=True)
    block = HostelBlockNestedSerializer(read_only=True)
    
    class Meta:
        model = Application
        fields = ('id', 'applicant', 'block', 'status', 'accept_deadline')

class ContractSerializer(serializers.ModelSerializer):
    application_id = serializers.IntegerField(read_only=True)
    application = ApplicationNestedSerializer(read_only=True)
    signed_document = serializers.FileField(required=False, allow_null=True)
    immutable = serializers.BooleanField(read_only=True)
    # MVP NOTE: room_id removed - Room model not available
    # room_id = serializers.IntegerField(source='room.id',read_only=True)

    class Meta:
        model = Contract
        fields = (
            "id", "application", "template", "application_id",
            "applicant_name", "start_date", "end_date", "stay_duration_months",
            "signature_image", "signed_at", "signed_by_applicant",
            "signed_document", "immutable", "payment_made", "payment_deadline",
            # "room_id",  # MVP: Removed - Room model not available
            "created_at", "updated_at",
        )
        read_only_fields = ("id", "application_id", "signed_at", "signed_by_applicant", "immutable","payment_made","payment_deadline","signed_document", "created_at", "updated_at")
    
    def validate(self, data):
        # ensure only landlord can set application and template for this application
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        application = data.get('application') or getattr(self.instance, 'application', None)
        template = data.get('template')
        if not user or not user.is_authenticated:
            raise serializers.ValidationError("Authentication required")
        if application and application.applicant_id != user.pk:
            # allow landlord to view but not create/modify applicant-specific fields
            if not (application.block.landlord_id == user.pk or user.groups.filter(name="Landlord").exists()):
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
            "signature_image",
        )
    
    def validate(self, data):
        contract = self.instance
        if contract.immutable:
            raise serializers.ValidationError("Cannot modify an immutable contract.")
        return data

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id',
            'notification_type', 'title', 'message',
            'related_application', 'related_hostel',
            'is_read', 'created_at',
        ]
        read_only_fields = ['id', 'notification_type', 'title', 'message',
                            'related_application', 'related_hostel', 'created_at']
        
class PaymentInitiateSerializer(serializers.Serializer):
    contract_id = serializers.IntegerField()
    payment_method = serializers.ChoiceField(choices=Payment.PAYMENT_METHODS)
    phone_number = serializers.CharField(max_length=15, required=False, allow_blank=True)

    def validate_contract_id(self, value):
        from apply.models import Contract
        try:
            contract = Contract.objects.get(id=value)
        except Contract.DoesNotExist:
            raise serializers.ValidationError("Contract not found.")
        
        if not contract.immutable:
            # Message phrasing to match test expectations
            raise serializers.ValidationError("Payment requires a finalized contract.")
        if contract.payment_made:
            raise serializers.ValidationError("Payment has already been made for this contract.")
        
        return value
    
    def validate(self, attrs):
        payment_method = attrs.get('payment_method')
        phone_number = attrs.get('phone_number')

        if payment_method in ['mtn_momo', 'airtel_money', 'zamtel_kwacha']:
            if not phone_number:
                # Raise a field-specific error so tests can assert on 'phone_number'
                raise serializers.ValidationError({'phone_number': 'Phone number is required for mobile money payments.'})
        return attrs
    
class PaymentSerializer(serializers.ModelSerializer):
    payer_name = serializers.CharField(source='payer.name', read_only=True)
    payer_email = serializers.CharField(source='payer.email', read_only=True)
    hostel_name = serializers.CharField(source='hostel_block.name', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'reference', 'gateway_reference', 
            'payer', 'payer_name', 'payer_email',
            'contract', 'hostel_block', 'hostel_name', 'landlord',
            'amount', 'currency', 'payment_method',
            'phone_number', 'status', 'status_message',
            'created_at', 'updated_at', 'paid_at',
            'payment_period_start', 'payment_period_end',
        ]
        read_only_fields = fields

class PaymentHistorySerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(source='payer.name', read_only=True)
    hostel_name = serializers.CharField(source='hostel_block.name', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'reference', 'tenant_name', 'hostel_name',
            'amount', 'currency', 'payment_method', 'status',
            'created_at', 'paid_at',
        ]