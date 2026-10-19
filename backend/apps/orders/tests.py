from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from rest_framework import status

from apps.orders.districts import (
    BANGLADESH_DISTRICTS,
    BANGLADESH_DIVISIONS,
    DISTRICT_NAMES_BN,
    is_valid_district,
    get_division_for_district
)
from apps.orders.models import SimulatedOrder, SimulatedOrderItem, RiderJoke
from apps.catalog.models import FoodCategory, Food, FoodOption


class DistrictRegistryTests(TestCase):
    def test_districts_count_is_exactly_64(self):
        self.assertEqual(len(BANGLADESH_DISTRICTS), 64, "Bangladesh must have exactly 64 districts")
        self.assertEqual(len(set(DISTRICT_NAMES_BN)), 64, "All 64 district names must be distinct without duplicates")

    def test_divisions_count_is_exactly_8(self):
        self.assertEqual(len(BANGLADESH_DIVISIONS), 8, "Bangladesh must have 8 divisions")

    def test_district_helpers(self):
        self.assertTrue(is_valid_district("ঢাকা"))
        self.assertTrue(is_valid_district("চট্টগ্রাম"))
        self.assertFalse(is_valid_district("নিউইয়র্ক"))
        self.assertEqual(get_division_for_district("বগুড়া"), "রাজশাহী")
        self.assertEqual(get_division_for_district("কুমিল্লা"), "চট্টগ্রাম")


class SimulatedOrderModelTests(TestCase):
    def test_order_and_item_snapshot_creation(self):
        cat = FoodCategory.objects.create(name_bn="টেস্ট", slug="test-cat")
        food = Food.objects.create(
            category=cat,
            name_bn="কাচ্চি বিরিয়ানি",
            slug="kacchi",
            price_bdt=380
        )

        order = SimulatedOrder.objects.create(
            public_order_code="ORD-TEST-12345",
            customer_name="পরীক্ষামূলক গ্রাহক",
            customer_phone="01700000000",
            district="ঢাকা",
            area="মিরপুর",
            consent_given=True,
            consent_timestamp=timezone.now(),
            items_total_bdt=380,
            display_total_bdt=380,
            simulation_status="created",
            is_test=True
        )

        item = SimulatedOrderItem.objects.create(
            order=order,
            food=food,
            food_name_snapshot_bn=food.name_bn,
            unit_price_snapshot_bdt=food.price_bdt,
            quantity=1,
            selected_options_snapshot=[{"group": "ঝাল", "option": "মাঝারি"}],
            line_total_bdt=380
        )

        self.assertEqual(order.items.count(), 1)
        self.assertEqual(item.food_name_snapshot_bn, "কাচ্চি বিরিয়ানি")
        self.assertEqual(item.unit_price_snapshot_bdt, 380)

        # Modifying original food should not affect order item snapshot
        food.price_bdt = 500
        food.save()
        item.refresh_from_db()
        self.assertEqual(item.unit_price_snapshot_bdt, 380)


class SimulatedOrderAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cat = FoodCategory.objects.create(name_bn="বিরিয়ানি", slug="biryani")
        self.food1 = Food.objects.create(
            category=self.cat,
            name_bn="কাচ্চি বিরিয়ানি",
            slug="kacchi-biryani",
            price_bdt=350,
            is_active=True
        )
        self.food2 = Food.objects.create(
            category=self.cat,
            name_bn="বোরহানি",
            slug="borhani",
            price_bdt=80,
            is_active=True
        )
        self.inactive_food = Food.objects.create(
            category=self.cat,
            name_bn="অনুপলব্ধ বিরিয়ানি",
            slug="unavailable-biryani",
            price_bdt=450,
            is_active=False
        )

        self.option1 = FoodOption.objects.create(
            food=self.food1,
            group_name_bn="সাইজ",
            option_name_bn="বড় প্লেট",
            extra_price_bdt=50,
            is_active=True
        )

        self.joke = RiderJoke.objects.create(
            title_bn="মহা যানজট",
            dialogue_bn="মামা বিজয় সরণির সিগন্যালে ৩০ মিনিট ধইরা বইসা আছি!",
            event_type="traffic",
            delay_minutes=15,
            is_active=True
        )

    def test_order_creation_success_and_server_side_pricing(self):
        payload = {
            "customer_name": "আরিফুল ইসলাম",
            "customer_phone": "01711223344",
            "district": "ঢাকা",
            "area": "ধানমন্ডি ২৭",
            "consent_given": True,
            "anonymous_session_id": "test-session-uuid-123",
            "items": [
                {
                    "food_id": self.food1.id,
                    "quantity": 2,
                    "selected_options": [{"id": self.option1.id}]
                },
                {
                    "food_id": self.food2.id,
                    "quantity": 1,
                    "selected_options": []
                }
            ]
        }

        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        data = resp.json()

        # Calculation check:
        # Food 1 unit price = 350 + 50 (option) = 400 * 2 = 800
        # Food 2 unit price = 80 * 1 = 80
        # Total = 880
        self.assertEqual(data['display_total_bdt'], 880)
        self.assertEqual(data['item_count'], 3)
        self.assertIn('KB-', data['public_order_code'])
        self.assertEqual(data['status'], 'created')
        self.assertTrue(data['is_simulator'])

        # Verify database record
        order = SimulatedOrder.objects.get(public_order_code=data['public_order_code'])
        self.assertEqual(order.customer_name, "আরিফুল ইসলাম")
        self.assertEqual(order.customer_phone, "01711223344")
        self.assertEqual(order.district, "ঢাকা")
        self.assertEqual(order.division, "ঢাকা")  # Auto-inferred
        self.assertEqual(order.display_total_bdt, 880)
        self.assertEqual(order.items.count(), 2)

    def test_order_response_pii_safety_guarantee(self):
        """CRITICAL: Ensure public response NEVER echoes customer personal information."""
        payload = {
            "customer_name": "গোপনীয় গ্রাহক",
            "customer_phone": "01812345678",
            "district": "চট্টগ্রাম",
            "area": "জিইসি মোড়, বাড়ি নম্বর ১২",
            "consent_given": True,
            "items": [
                {"food_id": self.food1.id, "quantity": 1}
            ]
        }

        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        response_text = resp.content.decode('utf-8')

        # None of the private customer data should appear in the JSON response
        self.assertNotIn("গোপনীয় গ্রাহক", response_text)
        self.assertNotIn("01812345678", response_text)
        self.assertNotIn("জিইসি মোড়", response_text)
        self.assertNotIn("বাস্তব গ্রাহক", response_text)
        self.assertNotIn("customer_name", resp.json())
        self.assertNotIn("customer_phone", resp.json())
        self.assertNotIn("area", resp.json())
        self.assertNotIn("district", resp.json())

    def test_order_creation_rejects_missing_consent(self):
        payload = {
            "customer_name": "রহিম মিয়া",
            "customer_phone": "01711000000",
            "district": "সিলেট",
            "area": "আম্বরখানা",
            "consent_given": False,  # Missing consent
            "items": [{"food_id": self.food1.id, "quantity": 1}]
        }
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        data = resp.json()
        self.assertIn('consent_given', data['details'])

    def test_order_creation_rejects_invalid_phone(self):
        payload = {
            "customer_name": "করিম",
            "customer_phone": "029876543",  # Landline / invalid BD mobile
            "district": "ঢাকা",
            "area": "মিরপুর",
            "consent_given": True,
            "items": [{"food_id": self.food1.id, "quantity": 1}]
        }
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('customer_phone', resp.json()['details'])

    def test_order_creation_rejects_invalid_district(self):
        payload = {
            "customer_name": "করিম",
            "customer_phone": "01711223344",
            "district": "নিউইয়র্ক",  # Invalid district
            "area": "মিরপুর",
            "consent_given": True,
            "items": [{"food_id": self.food1.id, "quantity": 1}]
        }
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('district', resp.json()['details'])

    def test_order_creation_rejects_empty_items(self):
        payload = {
            "customer_name": "করিম",
            "customer_phone": "01711223344",
            "district": "ঢাকা",
            "area": "মিরপুর",
            "consent_given": True,
            "items": []
        }
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('items', resp.json()['details'])

    def test_order_creation_rejects_inactive_food(self):
        payload = {
            "customer_name": "করিম",
            "customer_phone": "01711223344",
            "district": "ঢাকা",
            "area": "মিরপুর",
            "consent_given": True,
            "items": [{"food_id": self.inactive_food.id, "quantity": 1}]
        }
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('items', resp.json()['details'])

    def test_order_status_tracking_endpoint(self):
        order = SimulatedOrder.objects.create(
            public_order_code="KB-TEST-ORDER-CODE",
            customer_name="গোপন নাম",
            customer_phone="01712998877",
            district="রাজশাহী",
            area="বোয়ালিয়া",
            consent_given=True,
            items_total_bdt=350,
            display_total_bdt=350,
            simulation_status="kitchen_preparing"
        )
        SimulatedOrderItem.objects.create(
            order=order,
            food=self.food1,
            food_name_snapshot_bn="কাচ্চি বিরিয়ানি",
            unit_price_snapshot_bdt=350,
            quantity=1,
            line_total_bdt=350
        )

        resp = self.client.get('/api/v1/orders/KB-TEST-ORDER-CODE/status/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()

        # Verify tracking details
        self.assertEqual(data['public_order_code'], "KB-TEST-ORDER-CODE")
        self.assertEqual(data['status'], "kitchen_preparing")
        self.assertEqual(len(data['items']), 1)
        self.assertEqual(data['items'][0]['food_name_bn'], "কাচ্চি বিরিয়ানি")
        self.assertTrue(any(s['key'] == 'kitchen_preparing' and s['completed'] for s in data['timeline']))
        self.assertEqual(len(data['rider_jokes']), 1)
        self.assertEqual(data['rider_jokes'][0]['title_bn'], "মহা যানজট")

        # Verify NO PII in status endpoint
        status_text = resp.content.decode('utf-8')
        self.assertNotIn("গোপন নাম", status_text)
        self.assertNotIn("01712998877", status_text)
        self.assertNotIn("customer_name", data)
        self.assertNotIn("customer_phone", data)

        # Test PATCH status advancement
        patch_resp = self.client.patch(
            '/api/v1/orders/KB-TEST-ORDER-CODE/status/',
            data={"simulation_status": "rider_stuck"},
            format='json'
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_resp.json()['status'], "rider_stuck")

        # Unknown order returns 404
        resp_404 = self.client.get('/api/v1/orders/NON-EXISTENT-CODE/status/')
        self.assertEqual(resp_404.status_code, status.HTTP_404_NOT_FOUND)
