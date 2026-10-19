from django.test import SimpleTestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient


class HealthCheckEndpointTests(SimpleTestCase):
    databases = set()

    def setUp(self):
        self.client = APIClient()
        self.url = reverse('api-health-check')

    def test_health_check_returns_200(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_health_check_payload_structure(self):
        response = self.client.get(self.url)
        data = response.json()
        self.assertIn('status', data)
        self.assertIn('message_bn', data)
        self.assertIn('database', data)
        self.assertIn('server_time', data)
        self.assertIn('status', data['database'])
        self.assertIn('engine', data['database'])
        self.assertIn('message_bn', data['database'])
        self.assertEqual(data['database']['engine'], 'PostgreSQL')

    def test_health_check_does_not_leak_secrets(self):
        from django.conf import settings
        response = self.client.get(self.url)
        content_str = response.content.decode('utf-8')
        # Ensure no sensitive config values appear in response
        self.assertNotIn(settings.SECRET_KEY, content_str)
        if settings.DATABASES['default'].get('PASSWORD'):
            self.assertNotIn(settings.DATABASES['default']['PASSWORD'], content_str)
        self.assertNotIn('localhost', content_str.lower())
        self.assertNotIn('5432', content_str)

