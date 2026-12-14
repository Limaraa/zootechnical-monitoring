from django.contrib.auth.models import User, Group
from django.test import TestCase, override_settings
from rest_framework.test import APIClient


@override_settings(ALLOWED_HOSTS=['localhost', 'testserver'])
class FarmAPITests(TestCase):

    @classmethod
    def setUpTestData(cls):
        cls.admin_group = Group.objects.create(name='Administrator')
        cls.zootechnician_group = Group.objects.create(name='Zootechnician')
        cls.farmmanager_group = Group.objects.create(name='FarmManager')

        cls.admin = User.objects.create_user(
            username='test_admin',
            password='TestPassword123!'
        )
        cls.admin.groups.add(cls.admin_group)

        cls.zootechnician = User.objects.create_user(
            username='test_zootechnician',
            password='TestPassword123!'
        )
        cls.zootechnician.groups.add(cls.zootechnician_group)

        cls.farmmanager = User.objects.create_user(
            username='test_farmmanager',
            password='TestPassword123!'
        )
        cls.farmmanager.groups.add(cls.farmmanager_group)

    def get_client(self, user):
        client = APIClient()
        client.defaults['HTTP_HOST'] = 'localhost'
        client.force_authenticate(user=user)
        return client

    def test_admin_can_view_animals(self):
        client = self.get_client(self.admin)

        response = client.get('/api/animals/')

        self.assertEqual(response.status_code, 200)

    def test_zootechnician_can_create_animal(self):
        client = self.get_client(self.zootechnician)

        response = client.post(
            '/api/animals/',
            {
                'ear_tag': 'TEST-001',
                'name': 'Тестовая корова',
                'breed': 'Голштинская',
                'birth_date': '2024-01-15',
                'sex': 'female',
                'status': 'active',
            },
            format='json'
        )

        self.assertEqual(response.status_code, 201)

    def test_farm_manager_cannot_create_animal(self):
        client = self.get_client(self.farmmanager)

        response = client.post(
            '/api/animals/',
            {
                'ear_tag': 'TEST-002',
                'name': 'Запрещённая запись',
                'breed': 'Голштинская',
                'birth_date': '2024-01-15',
                'sex': 'female',
                'status': 'active',
            },
            format='json'
        )

        self.assertEqual(response.status_code, 403)

    def test_zootechnician_cannot_create_feed(self):
        client = self.get_client(self.zootechnician)

        response = client.post(
            '/api/feeds/',
            {
                'name': 'Тестовый корм',
                'feed_type': 'Сено',
            },
            format='json'
        )

        self.assertEqual(response.status_code, 403)

    def test_all_roles_can_view_analytics(self):
        for user in [
            self.admin,
            self.zootechnician,
            self.farmmanager,
        ]:
            with self.subTest(username=user.username):
                client = self.get_client(user)
                response = client.get('/api/analytics/')

                self.assertEqual(response.status_code, 200)

    def test_all_roles_can_view_monthly_analytics(self):
        for user in [
            self.admin,
            self.zootechnician,
            self.farmmanager,
        ]:
            with self.subTest(username=user.username):
                client = self.get_client(user)
                response = client.get(
                    '/api/analytics/milk-monthly/'
                )

                self.assertEqual(response.status_code, 200)
