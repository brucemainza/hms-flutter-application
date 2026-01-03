from django.test import TestCase
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient
from rest_framework import status
from ..models import User
from PIL import Image
import io

class LandlordRegistrationTestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = '/api/register/landlord/'
        
    def create_test_image(self, name='test.png', size=(100, 100), color='red'):
        """Helper to create a test image file"""
        file = io.BytesIO()
        image = Image.new('RGB', size, color)
        image.save(file, 'PNG')
        file.seek(0)
        return SimpleUploadedFile(name, file.read(), content_type='image/png')
    
    def test_landlord_registration_with_mobile_money_details(self):
        """Test successful landlord registration with mobile money payment details"""
        signature = self.create_test_image('signature.png')
        profile_pic = self.create_test_image('profile.jpg')
        
        data = {
            'name': 'John Landlord',
            'email': 'john@landlord.com',
            'phone': '+260123456789',
            'nrc_number': '123456/78/9',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'landlord_signature': signature,
            'profile_picture': profile_pic,
            'role': 'SuperAdmin',
            # Mobile money payment details
            'mobile_network': 'mtn',
            'mobile_money_number': '+260977123456',
            'account_name': 'John Landlord',
        }
        
        response = self.client.post(self.url, data, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email='john@landlord.com').exists())
        
        user = User.objects.get(email='john@landlord.com')
        self.assertEqual(user.role, 'SuperAdmin')
        self.assertTrue(user.landlord_signature)
        self.assertTrue(user.profile_picture)
        # Verify mobile money details
        self.assertEqual(user.mobile_network, 'mtn')
        self.assertEqual(user.mobile_money_number, '+260977123456')
        self.assertEqual(user.account_name, 'John Landlord')
        # Bank details should be null
        self.assertIsNone(user.bank_name)
        self.assertIsNone(user.bank_account_number)
    
    def test_landlord_registration_with_bank_details(self):
        """Test successful landlord registration with bank payment details"""
        signature = self.create_test_image('signature.png')
        
        data = {
            'name': 'Jane Landlord',
            'email': 'jane@landlord.com',
            'phone': '+260987654321',
            'nrc_number': '987654/32/1',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'landlord_signature': signature,
            'role': 'SuperAdmin',
            # Bank payment details
            'bank_name': 'Zanaco',
            'bank_account_number': '1234567890',
            'account_holder_name': 'Jane Landlord',
        }
        
        response = self.client.post(self.url, data, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        user = User.objects.get(email='jane@landlord.com')
        self.assertEqual(user.role, 'SuperAdmin')
        self.assertTrue(user.landlord_signature)
        # Verify bank details
        self.assertEqual(user.bank_name, 'Zanaco')
        self.assertEqual(user.bank_account_number, '1234567890')
        self.assertEqual(user.account_holder_name, 'Jane Landlord')
        # Mobile money details should be null
        self.assertIsNone(user.mobile_network)
        self.assertIsNone(user.mobile_money_number)
    
    def test_landlord_registration_with_both_payment_methods(self):
        """Test landlord registration with both mobile money and bank details"""
        signature = self.create_test_image('signature.png')
        profile_pic = self.create_test_image('profile.jpg')
        
        data = {
            'name': 'Multi Payment Landlord',
            'email': 'multi@landlord.com',
            'phone': '+260955111222',
            'nrc_number': '555555/55/5',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'landlord_signature': signature,
            'profile_picture': profile_pic,
            'role': 'SuperAdmin',
            # Mobile money details
            'mobile_network': 'airtel',
            'mobile_money_number': '+260966333444',
            'account_name': 'Multi Payment Landlord',
            # Bank details
            'bank_name': 'FNB',
            'bank_account_number': '9876543210',
            'account_holder_name': 'Multi Payment Landlord',
        }
        
        response = self.client.post(self.url, data, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        user = User.objects.get(email='multi@landlord.com')
        # Verify both payment methods are saved
        self.assertEqual(user.mobile_network, 'airtel')
        self.assertEqual(user.mobile_money_number, '+260966333444')
        self.assertEqual(user.account_name, 'Multi Payment Landlord')
        self.assertEqual(user.bank_name, 'FNB')
        self.assertEqual(user.bank_account_number, '9876543210')
        self.assertEqual(user.account_holder_name, 'Multi Payment Landlord')
    
    def test_landlord_registration_with_zamtel_network(self):
        """Test landlord registration with Zamtel mobile money"""
        signature = self.create_test_image('signature.png')
        
        data = {
            'name': 'Zamtel Landlord',
            'email': 'zamtel@landlord.com',
            'phone': '+260211555666',
            'nrc_number': '666666/66/6',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'landlord_signature': signature,
            'role': 'SuperAdmin',
            # Zamtel mobile money details
            'mobile_network': 'zamtel',
            'mobile_money_number': '+260211555666',
            'account_name': 'Zamtel Landlord',
        }
        
        response = self.client.post(self.url, data, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        user = User.objects.get(email='zamtel@landlord.com')
        self.assertEqual(user.mobile_network, 'zamtel')
        self.assertEqual(user.mobile_money_number, '+260211555666')
    
    def test_landlord_registration_without_optional_profile_picture(self):
        """Test landlord registration without profile picture (optional)"""
        signature = self.create_test_image('signature.png')
        
        data = {
            'name': 'No Profile Landlord',
            'email': 'noprofile@landlord.com',
            'phone': '+260777888999',
            'nrc_number': '777777/77/7',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'landlord_signature': signature,
            'role': 'SuperAdmin',
        }
        
        response = self.client.post(self.url, data, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email='noprofile@landlord.com')
        self.assertTrue(user.landlord_signature)
        self.assertFalse(user.profile_picture)  # Should be null/empty
    
    def test_landlord_registration_missing_signature(self):
        """Test that registration fails without required signature"""
        data = {
            'name': 'No Sig Landlord',
            'email': 'nosig@landlord.com',
            'phone': '+260111111111',
            'nrc_number': '111111/11/1',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'role': 'SuperAdmin',
        }
        
        response = self.client.post(self.url, data, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('landlord_signature', response.data)
    
    def test_landlord_registration_password_mismatch(self):
        """Test that registration fails when passwords don't match"""
        signature = self.create_test_image('signature.png')
        
        data = {
            'name': 'Bad Pass Landlord',
            'email': 'badpass@landlord.com',
            'phone': '+260222222222',
            'nrc_number': '222222/22/2',
            'password': 'SecurePass123!',
            'password2': 'DifferentPass123!',
            'landlord_signature': signature,
            'role': 'SuperAdmin',
        }
        
        response = self.client.post(self.url, data, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password2', response.data)
    
    def test_landlord_registration_missing_required_fields(self):
        """Test that registration fails when required fields are missing"""
        signature = self.create_test_image('signature.png')
        
        # Missing phone number
        data = {
            'name': 'Missing Phone',
            'email': 'nophone@landlord.com',
            'nrc_number': '333333/33/3',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'landlord_signature': signature,
            'role': 'SuperAdmin',
        }
        
        response = self.client.post(self.url, data, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('phone', response.data)
    
    def test_landlord_registration_invalid_mobile_network(self):
        """Test that registration fails with invalid mobile network choice"""
        signature = self.create_test_image('signature.png')
        
        data = {
            'name': 'Invalid Network Landlord',
            'email': 'invalidnet@landlord.com',
            'phone': '+260888999000',
            'nrc_number': '888888/88/8',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'landlord_signature': signature,
            'role': 'SuperAdmin',
            'mobile_network': 'invalid_network',  # Invalid choice
            'mobile_money_number': '+260888999000',
        }
        
        response = self.client.post(self.url, data, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('mobile_network', response.data)
    
    def test_landlord_can_login_after_registration(self):
        """Test that landlord can obtain token after successful registration"""
        # Register
        signature = self.create_test_image('signature.png')
        data = {
            'name': 'Login Test Landlord',
            'email': 'login@landlord.com',
            'phone': '+260444444444',
            'nrc_number': '444444/44/4',
            'password': 'SecurePass123!',
            'password2': 'SecurePass123!',
            'landlord_signature': signature,
            'role': 'SuperAdmin',
            'mobile_network': 'mtn',
            'mobile_money_number': '+260444444444',
            'account_name': 'Login Test Landlord',
        }
        
        reg_response = self.client.post(self.url, data, format='multipart')
        self.assertEqual(reg_response.status_code, status.HTTP_201_CREATED)
        
        # Login
        login_data = {
            'email': 'login@landlord.com',
            'password': 'SecurePass123!',
        }
        
        login_response = self.client.post('/api/token/', login_data, format='json')
        self.assertEqual(login_response.status_code, status.HTTP_200_OK)
        self.assertIn('access', login_response.data)
        self.assertIn('refresh', login_response.data)
        
        # Verify token contains correct role
        import base64, json
        token = login_response.data['access']
        payload_b64 = token.split('.')[1]
        # Add padding if needed
        payload_b64 += '=' * ((4 - len(payload_b64) % 4) % 4)
        payload = json.loads(base64.urlsafe_b64decode(payload_b64))
        
        self.assertEqual(payload['role'], 'SuperAdmin')
        self.assertEqual(payload['email'], 'login@landlord.com')