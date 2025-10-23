from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from ..models import User

class AuthTests(APITestCase):
    def setUp(self):
        self.email = "user@example.com"
        self.password = "securepassword"
        self.user = User.objects.create_user(
            email=self.email,
            password=self.password,
            name="Test User",
            role="student"
        )

    def test_login_returns_tokens_on_success(self):
        url = reverse('token_obtain_pair')
        resp = self.client.post(url, {'email': self.email, 'password': self.password}, format='json')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertIn('access', resp.data)
        self.assertIn('refresh', resp.data)

    def test_login_fails_with_wrong_password(self):
        url = reverse('token_obtain_pair')
        resp = self.client.post(url, {'email': self.email, 'password': 'wrongpassword'}, format='json')
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertNotIn('access', resp.data)
        self.assertNotIn('refresh', resp.data)
