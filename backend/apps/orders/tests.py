import io
import json
from unittest.mock import patch

from django.test import TestCase, override_settings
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
from apps.orders.models import (
    SimulatedOrder,
    SimulatedOrderItem,
    RiderJoke,
    PaymentMethod,
    Contribution,
    ContributionAttempt,
    DonationRecord,
)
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


class ContributionAndTransparencyTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cat = FoodCategory.objects.create(name_bn="মেনু", slug="menu-cat")
        self.food = Food.objects.create(
            category=self.cat,
            name_bn="মোরগ পোলাও",
            slug="morog-polao",
            price_bdt=280,
            is_active=True
        )
        PaymentMethod.objects.all().delete()
        self.bkash = PaymentMethod.objects.create(
            code="bkash",
            name_bn="বিকাশ (bKash)",
            recipient_number="01700000001",
            instructions_bn="বিকাশ অ্যাপ থেকে Send Money করুন",
            is_active=True,
            sort_order=1
        )
        self.nagad = PaymentMethod.objects.create(
            code="nagad",
            name_bn="নগদ (Nagad)",
            recipient_number="01800000002",
            instructions_bn="নগদ অ্যাপ থেকে Send Money করুন",
            is_active=True,
            sort_order=2
        )
        self.empty_method = PaymentMethod.objects.create(
            code="rocket",
            name_bn="রকেট (Rocket)",
            recipient_number="",  # Not configured
            instructions_bn="রকেট এখনো কনফিগার করা হয়নি",
            is_active=True,
            sort_order=3
        )

    def _create_order_payload(self, **extra):
        base = {
            "customer_name": "রাহাত খান",
            "customer_phone": "01712345678",
            "district": "ঢাকা",
            "area": "ধানমন্ডি",
            "consent_given": True,
            "items": [{"food_id": self.food.id, "quantity": 1}],
            "contribution_option": "zero",
            "contribution_amount": 0,
        }
        base.update(extra)
        return base

    def test_zero_taka_order_creates_no_contribution(self):
        payload = self._create_order_payload(contribution_option="zero", contribution_amount=0)
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        data = resp.json()
        self.assertIsNone(data.get('contribution'))
        self.assertEqual(Contribution.objects.count(), 0)

    def test_one_taka_contribution_creates_pending_contribution(self):
        payload = self._create_order_payload(
            contribution_option="one",
            consent_leaderboard=True,
            public_name="রাহাত"
        )
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        data = resp.json()
        contrib_data = data.get('contribution')
        self.assertIsNotNone(contrib_data)
        self.assertEqual(contrib_data['amount_bdt'], 1)
        self.assertEqual(contrib_data['status'], 'AWAITING_PAYMENT')
        self.assertTrue(contrib_data['consent_leaderboard'])
        self.assertEqual(contrib_data['public_name'], "রাহাত")

        contrib = Contribution.objects.get(public_code=contrib_data['public_code'])
        self.assertEqual(contrib.amount_bdt, 1)
        self.assertEqual(contrib.status, 'AWAITING_PAYMENT')

    def test_custom_contribution_amount_validation(self):
        # Valid custom amount
        payload = self._create_order_payload(
            contribution_option="custom",
            contribution_amount=500
        )
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        contrib_data = resp.json().get('contribution')
        self.assertEqual(contrib_data['amount_bdt'], 500)

        # Negative amount
        invalid_payload = self._create_order_payload(
            contribution_option="custom",
            contribution_amount=-10
        )
        resp_neg = self.client.post('/api/v1/orders/', data=invalid_payload, format='json')
        self.assertEqual(resp_neg.status_code, status.HTTP_400_BAD_REQUEST)

        # Zero amount on custom option
        resp_zero = self.client.post('/api/v1/orders/', data=self._create_order_payload(
            contribution_option="custom",
            contribution_amount=0
        ), format='json')
        self.assertEqual(resp_zero.status_code, status.HTTP_400_BAD_REQUEST)

        # Amount exceeding limit (> 100,000)
        resp_excess = self.client.post('/api/v1/orders/', data=self._create_order_payload(
            contribution_option="custom",
            contribution_amount=100001
        ), format='json')
        self.assertEqual(resp_excess.status_code, status.HTTP_400_BAD_REQUEST)

    def test_payment_methods_api_only_returns_configured_active(self):
        resp = self.client.get('/api/v1/contributions/payment-methods/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        codes = [m['code'] for m in data]
        self.assertIn("bkash", codes)
        self.assertIn("nagad", codes)
        # Rocket has empty recipient_number so must NOT be in public list
        self.assertNotIn("rocket", codes)

    def test_submit_transaction_id_and_duplicate_prevention(self):
        # Create contribution
        payload = self._create_order_payload(contribution_option="one", consent_leaderboard=True, public_name="সুমন")
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        code = resp.json()['contribution']['public_code']

        # Submit valid TxID
        submit_resp = self.client.post(
            f'/api/v1/contributions/{code}/submit-payment/',
            data={
                "payment_method": "bkash",
                "transaction_id": "TXN12345678",
                "sender_phone": "01712345678",
            },
            format='json'
        )
        self.assertEqual(submit_resp.status_code, status.HTTP_200_OK)
        contrib_data = submit_resp.json()['contribution']
        self.assertEqual(contrib_data['status'], 'PENDING_VERIFICATION')
        self.assertEqual(contrib_data['transaction_id'], 'TXN12345678')

        # Create another contribution and try to use same TxID
        payload2 = self._create_order_payload(contribution_option="one")
        resp2 = self.client.post('/api/v1/orders/', data=payload2, format='json')
        code2 = resp2.json()['contribution']['public_code']

        dup_resp = self.client.post(
            f'/api/v1/contributions/{code2}/submit-payment/',
            data={
                "payment_method": "bkash",
                "transaction_id": "txn12345678",  # Case-insensitive duplicate
            },
            format='json'
        )
        self.assertEqual(dup_resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("ইতিমধ্যে", dup_resp.json()['details']['transaction_id'][0])

    def test_contribution_status_public_endpoint_protects_pii(self):
        payload = self._create_order_payload(contribution_option="custom", contribution_amount=200, public_name="শফিক")
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        code = resp.json()['contribution']['public_code']

        detail_resp = self.client.get(f'/api/v1/contributions/{code}/')
        self.assertEqual(detail_resp.status_code, status.HTTP_200_OK)
        content = detail_resp.content.decode('utf-8')

        # Assert no customer PII
        self.assertNotIn("রাহাত খান", content)
        self.assertNotIn("01712345678", content)
        self.assertNotIn("ধানমন্ডি", content)
        self.assertNotIn("participant_hash", detail_resp.json())

    def test_verified_contribution_updates_totals_and_leaderboard(self):
        # Create 2 contributions: 1 consenting, 1 not consenting
        p1 = self._create_order_payload(
            customer_phone="01711111111",
            contribution_option="custom",
            contribution_amount=500,
            consent_leaderboard=True,
            public_name="নাসির আহমেদ"
        )
        r1 = self.client.post('/api/v1/orders/', data=p1, format='json')
        cb1 = Contribution.objects.get(public_code=r1.json()['contribution']['public_code'])

        p2 = self._create_order_payload(
            customer_phone="01722222222",
            contribution_option="custom",
            contribution_amount=300,
            consent_leaderboard=False,
            public_name="গোপন দান"
        )
        r2 = self.client.post('/api/v1/orders/', data=p2, format='json')
        cb2 = Contribution.objects.get(public_code=r2.json()['contribution']['public_code'])

        # Before verification: total collected = 0, leaderboard is empty
        t_resp = self.client.get('/api/v1/contributions/transparency/')
        self.assertEqual(t_resp.json()['total_collected_bdt'], 0)

        lb_resp = self.client.get('/api/v1/contributions/leaderboard/')
        self.assertEqual(lb_resp.json()['total_contributors'], 0)

        # Verify both contributions
        cb1.status = 'VERIFIED'
        cb1.verified_at = timezone.now()
        cb1.save()

        cb2.status = 'VERIFIED'
        cb2.verified_at = timezone.now()
        cb2.save()

        # Transparency total collected = 500 + 300 = 800
        t_resp2 = self.client.get('/api/v1/contributions/transparency/')
        self.assertEqual(t_resp2.json()['total_collected_bdt'], 800)
        self.assertEqual(t_resp2.json()['total_verified_contributions_count'], 2)

        # Leaderboard: only consenting user (cb1) should appear
        lb_resp2 = self.client.get('/api/v1/contributions/leaderboard/')
        lb_data = lb_resp2.json()
        self.assertEqual(lb_data['total_contributors'], 1)
        self.assertEqual(lb_data['total_verified_amount_bdt'], 500)
        podium = lb_data['podium']
        self.assertEqual(len(podium), 1)
        self.assertEqual(podium[0]['display_name'], "নাসির আহমেদ")
        self.assertEqual(podium[0]['total_amount_bdt'], 500)
        self.assertEqual(podium[0]['rank'], 1)

        # Ensure no phone numbers or hashes leaked
        lb_str = lb_resp2.content.decode('utf-8')
        self.assertNotIn("01711111111", lb_str)
        self.assertNotIn("01722222222", lb_str)
        self.assertNotIn("গোপন দান", lb_str)

    def test_donation_records_update_transparency_metrics(self):
        # Create verified contribution of 1000
        cb = Contribution.objects.create(
            public_code="CB-TEST-TOTAL-1",
            amount_bdt=1000,
            status='VERIFIED',
            verified_at=timezone.now()
        )

        # Check before donation
        t1 = self.client.get('/api/v1/contributions/transparency/').json()
        self.assertEqual(t1['total_collected_bdt'], 1000)
        self.assertEqual(t1['total_donated_bdt'], 0)
        self.assertEqual(t1['remaining_to_donate_bdt'], 1000)

        # Create published donation of 400 BDT
        DonationRecord.objects.create(
            amount_bdt=400,
            donation_date=timezone.now().date(),
            recipient_organization_bn="বিদ্যানন্দ ফাউন্ডেশন",
            purpose_bn="ছিন্নমূল শিশুদের খাবার বিতরণ",
            is_published=True
        )

        # Create unpublished donation of 200 BDT (must NOT count)
        DonationRecord.objects.create(
            amount_bdt=200,
            donation_date=timezone.now().date(),
            recipient_organization_bn="অপ্রকাশিত রেকর্ড",
            purpose_bn="খসড়া রেকর্ড",
            is_published=False
        )

        t2 = self.client.get('/api/v1/contributions/transparency/').json()
        self.assertEqual(t2['total_collected_bdt'], 1000)
        self.assertEqual(t2['total_donated_bdt'], 400)
        self.assertEqual(t2['remaining_to_donate_bdt'], 600)
        self.assertEqual(len(t2['donations']), 1)
        self.assertEqual(t2['donations'][0]['recipient_organization_bn'], "বিদ্যানন্দ ফাউন্ডেশন")

    def test_rejected_contribution_behavior_and_retry(self):
        # Create contribution and submit invalid txid
        payload = self._create_order_payload(contribution_option="custom", contribution_amount=100)
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        code = resp.json()['contribution']['public_code']

        self.client.post(
            f'/api/v1/contributions/{code}/submit-payment/',
            data={"payment_method": "bkash", "transaction_id": "WRONG_TXN_1"},
            format='json'
        )

        # Admin rejects
        contrib = Contribution.objects.get(public_code=code)
        contrib.status = 'REJECTED'
        contrib.rejection_reason_bn = 'লেনদেন খুঁজে পাওয়া যায়নি।'
        contrib.save()

        # Check detail shows rejection reason
        detail = self.client.get(f'/api/v1/contributions/{code}/').json()
        self.assertEqual(detail['status'], 'REJECTED')
        self.assertEqual(detail['rejection_reason_bn'], 'লেনদেন খুঁজে পাওয়া যায়নি।')

        # Retry with corrected TxID
        retry_resp = self.client.post(
            f'/api/v1/contributions/{code}/submit-payment/',
            data={"payment_method": "nagad", "transaction_id": "CORRECT_TXN_2"},
            format='json'
        )
        self.assertEqual(retry_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(retry_resp.json()['contribution']['status'], 'PENDING_VERIFICATION')
        self.assertEqual(retry_resp.json()['contribution']['transaction_id'], 'CORRECT_TXN_2')
        self.assertEqual(retry_resp.json()['contribution']['rejection_reason_bn'], '')

    def test_anonymous_zero_taka_order_without_any_personal_info(self):
        """Minimal checkout: ৳0 order without name, phone, district, area, or consent."""
        payload = {
            "items": [{"food_id": self.food.id, "quantity": 1}],
            "contribution_option": "zero",
            "anonymous_session_id": "session-test-xyz"
        }
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        data = resp.json()
        self.assertTrue(data['public_order_code'].startswith('KB-'))
        self.assertTrue(len(data['pseudonym']) > 0)
        self.assertIsNone(data['contribution'])

        # Verify tracking returns pseudonym
        status_resp = self.client.get(f'/api/v1/orders/{data["public_order_code"]}/status/')
        self.assertEqual(status_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(status_resp.json()['pseudonym'], data['pseudonym'])

    def test_checkout_direct_payment_submission_with_note_and_anonymous(self):
        """Paid contribution with TxID, donor note, and anonymous toggle directly at checkout."""
        payload = {
            "items": [{"food_id": self.food.id, "quantity": 1}],
            "contribution_option": "custom",
            "contribution_amount": 250,
            "payment_method_code": "bkash",
            "transaction_id": "TXN_CHECKOUT_123",
            "donor_note": "মানুষের খাবার হোক!",
            "is_anonymous": True,
            "anonymous_session_id": "session-checkout-abc"
        }
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        contrib_data = resp.json()['contribution']
        self.assertEqual(contrib_data['amount_bdt'], 250)
        self.assertEqual(contrib_data['status'], 'PENDING_VERIFICATION')
        self.assertEqual(contrib_data['public_name'], 'Anonymous')

        # Check DB model stored donor_note
        contrib = Contribution.objects.get(public_code=contrib_data['public_code'])
        self.assertEqual(contrib.donor_note, "মানুষের খাবার হোক!")
        self.assertEqual(contrib.attempts.count(), 1)

    def test_orders_leaderboard_tab(self):
        """Verify tab=orders returns visitors ranked by completed fictional orders."""
        # Create orders for session A (2 orders) and session B (1 order)
        s_a = "session-leaderboard-a"
        s_b = "session-leaderboard-b"
        p_a = {"items": [{"food_id": self.food.id, "quantity": 1}], "anonymous_session_id": s_a}
        p_b = {"items": [{"food_id": self.food.id, "quantity": 1}], "anonymous_session_id": s_b}
        self.client.post('/api/v1/orders/', data=p_a, format='json')
        self.client.post('/api/v1/orders/', data=p_a, format='json')
        self.client.post('/api/v1/orders/', data=p_b, format='json')

        resp = self.client.get('/api/v1/contributions/leaderboard/?tab=orders')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        self.assertEqual(data['tab'], 'orders')
        self.assertGreaterEqual(data['total_count'], 2)
        top = data['podium'][0]
        self.assertGreaterEqual(top['order_count'], 2)
        self.assertTrue(len(top['display_name']) > 0)


class SecurityAndDonationRateLimitTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cat = FoodCategory.objects.create(name_bn="খিচুড়ি", slug="khichuri")
        self.food = Food.objects.create(
            category=self.cat,
            name_bn="ভুনা খিচুড়ি",
            slug="bhuna-khichuri",
            price_bdt=220,
            is_active=True
        )

    def test_first_order_is_donation_eligible_and_credits_0_05_bdt(self):
        payload = {
            "items": [{"food_id": self.food.id, "quantity": 1}],
            "anonymous_session_id": "user-sess-1",
        }
        resp = self.client.post('/api/v1/orders/', data=payload, format='json', HTTP_X_FORWARDED_FOR='103.20.10.1')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        data = resp.json()
        self.assertTrue(data['is_donation_eligible'])
        self.assertEqual(float(data['donation_amount_bdt']), 0.05)
        self.assertEqual(data['donation_credited_reason'], 'credited')
        self.assertIn('৫ পয়সা', data['donation_message_bn'])

    def test_second_order_within_60_minutes_is_not_donation_eligible(self):
        payload = {
            "items": [{"food_id": self.food.id, "quantity": 1}],
            "anonymous_session_id": "user-sess-2",
        }
        # Order 1
        r1 = self.client.post('/api/v1/orders/', data=payload, format='json', HTTP_X_FORWARDED_FOR='103.20.10.2')
        self.assertEqual(r1.status_code, status.HTTP_201_CREATED)
        self.assertTrue(r1.json()['is_donation_eligible'])

        # Order 2 from same IP 1 minute later
        r2 = self.client.post('/api/v1/orders/', data=payload, format='json', HTTP_X_FORWARDED_FOR='103.20.10.2')
        self.assertEqual(r2.status_code, status.HTTP_201_CREATED)
        d2 = r2.json()
        self.assertFalse(d2['is_donation_eligible'])
        self.assertEqual(float(d2['donation_amount_bdt']), 0.0)
        self.assertEqual(d2['donation_credited_reason'], 'already_credited_recent')
        self.assertIn('৬০ মিনিটে ১ বার', d2['donation_message_bn'])
        self.assertGreater(d2['next_donation_available_in_seconds'], 0)

    def test_different_ip_is_donation_eligible(self):
        p1 = {"items": [{"food_id": self.food.id, "quantity": 1}], "anonymous_session_id": "s-a"}
        p2 = {"items": [{"food_id": self.food.id, "quantity": 1}], "anonymous_session_id": "s-b"}

        r1 = self.client.post('/api/v1/orders/', data=p1, format='json', HTTP_X_FORWARDED_FOR='103.20.10.3')
        r2 = self.client.post('/api/v1/orders/', data=p2, format='json', HTTP_X_FORWARDED_FOR='103.20.10.4')
        self.assertEqual(r1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(r2.status_code, status.HTTP_201_CREATED)
        self.assertTrue(r1.json()['is_donation_eligible'])
        self.assertTrue(r2.json()['is_donation_eligible'])

    def test_honeypot_rejection(self):
        payload = {
            "items": [{"food_id": self.food.id, "quantity": 1}],
            "website": "https://evil-bot-spam.com",
        }
        resp = self.client.post('/api/v1/orders/', data=payload, format='json')
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("বট", resp.json()['error'])

    def test_transparency_dashboard_returns_creator_pledged_and_orders_counts(self):
        self.client.post('/api/v1/orders/', data={"items": [{"food_id": self.food.id, "quantity": 1}], "anonymous_session_id": "ip-5"}, format='json', HTTP_X_FORWARDED_FOR='103.20.10.5')
        self.client.post('/api/v1/orders/', data={"items": [{"food_id": self.food.id, "quantity": 1}], "anonymous_session_id": "ip-6"}, format='json', HTTP_X_FORWARDED_FOR='103.20.10.6')

        resp = self.client.get('/api/v1/contributions/transparency/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        self.assertGreaterEqual(data['total_orders_count'], 2)
        self.assertGreaterEqual(data['total_credited_orders_count'], 2)
        self.assertEqual(data['donation_per_order_bdt'], 0.05)
        self.assertGreaterEqual(data['total_creator_pledged_bdt'], 0.10)

    @override_settings(CLOUDFLARE_TURNSTILE_SECRET_KEY='cf-secret-test-key')
    def test_turnstile_required_when_secret_configured(self):
        resp = self.client.post(
            '/api/v1/orders/',
            data={"items": [{"food_id": self.food.id, "quantity": 1}]},
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("বট ভেরিফিকেশন", resp.json()['error'])

    @override_settings(CLOUDFLARE_TURNSTILE_SECRET_KEY='cf-secret-test-key')
    @patch('urllib.request.urlopen')
    def test_turnstile_valid_and_invalid_tokens(self, mock_urlopen):
        class _FakeResponse:
            def __init__(self, body: dict):
                self._buf = io.BytesIO(json.dumps(body).encode('utf-8'))

            def read(self):
                return self._buf.read()

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

        mock_urlopen.return_value = _FakeResponse({'success': False})
        bad_resp = self.client.post(
            '/api/v1/orders/',
            data={
                "items": [{"food_id": self.food.id, "quantity": 1}],
                "turnstile_token": "bad-token",
            },
            format='json',
        )
        self.assertEqual(bad_resp.status_code, status.HTTP_400_BAD_REQUEST)

        mock_urlopen.return_value = _FakeResponse({'success': True})
        ok_resp = self.client.post(
            '/api/v1/orders/',
            data={
                "items": [{"food_id": self.food.id, "quantity": 1}],
                "turnstile_token": "valid-token",
            },
            format='json',
        )
        self.assertEqual(ok_resp.status_code, status.HTTP_201_CREATED)




