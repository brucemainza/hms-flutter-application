from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from ..models import User
from django.core.files.uploadedfile import SimpleUploadedFile

class UserRegistrationTests(APITestCase):
    def test_user_signup(self):
        url = reverse('register')
        minimal_png = (
        b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01'
        b'\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00'
        b'\x00\x00\nIDATx\xdac\xf8\x0f\x00\x01\x01\x01\x00'
        b'\x18\xdd\x8d\xe1\x00\x00\x00\x00IEND\xaeB`\x82'
        )
        data = {
            "email": "testuser@example.com",
            "name": "Test User",
            "password": "testpassword",
            "confirm_password": "testpassword",
            "role": "student",
            "university": "Test University",
            "studentid": SimpleUploadedFile("studentid.jpg", minimal_png, content_type="image/jpeg")
        }
        response = self.client.post(url, data, format='multipart')
        print(response.data)  # Debugging line to print response data
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email="testuser@example.com").exists())

    def test_landlord_group_assignment(self):
        url = reverse('register')
        data = {
            "email": "landlord@example.com",
            "name": "Landlord User",
            "password": "landlordpassword",
            "confirm_password": "landlordpassword",
            "role": "SuperAdmin"
        }
        response = self.client.post(url, data, format='json')
        print(response.data)  # Debugging line to print response data
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(email="landlord@example.com")
        self.assertTrue(user.groups.filter(name='Landlord').exists())