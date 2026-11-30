from datetime import timedelta
from django.test import TestCase
from django.utils import timezone
from django.core.management import call_command
from rest_framework.test import APIClient
from rest_framework import status

from apps.catalog.models import FoodCategory, Food, FoodOption, Deal
from apps.recipes.models import Recipe
from apps.journal.models import Article
from apps.orders.models import RiderJoke, SimulatedOrder


class CatalogModelAndSeedTests(TestCase):
    def test_seed_command_is_idempotent_and_meets_requirements(self):
        call_command('seed_catalog')
        cat_count_1 = FoodCategory.objects.count()
        food_count_1 = Food.objects.filter(is_drink=False).count()
        drink_count_1 = Food.objects.filter(is_drink=True).count()
        recipe_count_1 = Recipe.objects.count()
        article_count_1 = Article.objects.count()
        joke_count_1 = RiderJoke.objects.count()

        # Check required minimum thresholds
        self.assertGreaterEqual(cat_count_1, 8, "Must have at least 8 categories")
        self.assertGreaterEqual(food_count_1, 60, "Must have at least 60 food items")
        self.assertGreaterEqual(drink_count_1, 20, "Must have at least 20 drink items")
        self.assertGreaterEqual(recipe_count_1, 20, "Must have at least 20 recipes")
        self.assertGreaterEqual(article_count_1, 5, "Must have at least 5 articles")
        self.assertGreaterEqual(joke_count_1, 10, "Must have at least 10 rider jokes")

        # Second call to verify idempotency (no duplicates created)
        call_command('seed_catalog')
        self.assertEqual(FoodCategory.objects.count(), cat_count_1)
        self.assertEqual(Food.objects.filter(is_drink=False).count(), food_count_1)
        self.assertEqual(Food.objects.filter(is_drink=True).count(), drink_count_1)
        self.assertEqual(Recipe.objects.count(), recipe_count_1)
        self.assertEqual(Article.objects.count(), article_count_1)
        self.assertEqual(RiderJoke.objects.count(), joke_count_1)

    def test_food_str_and_price_is_integer(self):
        cat = FoodCategory.objects.create(name_bn="টেস্ট ক্যাটাগরি", slug="test-cat")
        food = Food.objects.create(
            category=cat,
            name_bn="টেস্ট বিরিয়ানি",
            slug="test-biryani",
            price_bdt=250,
            is_active=True
        )
        self.assertEqual(food.price_bdt, 250)
        self.assertIsInstance(food.price_bdt, int)
        self.assertIn("টেস্ট বিরিয়ানি", str(food))


class CatalogAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.cat1 = FoodCategory.objects.create(
            name_bn="বিরিয়ানি ও পোলাও",
            slug="biryani-polao",
            description_bn="সুস্বাদু বিরিয়ানি",
            sort_order=1,
            is_active=True
        )
        self.cat2 = FoodCategory.objects.create(
            name_bn="মিষ্টি ও মিষ্টান্ন",
            slug="sweets",
            sort_order=2,
            is_active=True
        )
        self.inactive_cat = FoodCategory.objects.create(
            name_bn="পুরোনো ক্যাটাগরি",
            slug="old-cat",
            sort_order=3,
            is_active=False
        )

        self.food1 = Food.objects.create(
            category=self.cat1,
            name_bn="পুরান ঢাকার কাচ্চি বিরিয়ানি",
            slug="dhaka-kacchi",
            short_description_bn="খাসির কাচ্চি বাসমতী চাল",
            description_bn="ঐতিহ্যবাহী পুরান ঢাকার খাঁটি স্বাদের কাচ্চি বিরিয়ানি।",
            price_bdt=380,
            tags=["কাচ্চি", "বিরিয়ানি", "জনপ্রিয়"],
            spice_level="মাঝারি",
            is_drink=False,
            is_featured=True,
            is_trending=True,
            is_active=True
        )
        self.food2 = Food.objects.create(
            category=self.cat1,
            name_bn="স্পেশাল বোরহানি",
            slug="special-borhani",
            short_description_bn="টক-মিষ্টি মসলাদার বোরহানি",
            price_bdt=90,
            tags=["বোরহানি", "পানীয়"],
            is_drink=True,
            is_featured=False,
            is_trending=True,
            is_active=True
        )
        self.inactive_food = Food.objects.create(
            category=self.cat1,
            name_bn="অনুপলব্ধ বিরিয়ানি",
            slug="unavailable-biryani",
            price_bdt=500,
            is_active=False
        )

        self.option1 = FoodOption.objects.create(
            food=self.food1,
            group_name_bn="সাইজ",
            option_name_bn="বড় প্লেট",
            extra_price_bdt=70,
            sort_order=1,
            is_active=True
        )

        now = timezone.now()
        self.deal = Deal.objects.create(
            title_bn="কাচ্চি মহাধামাকা অফার",
            caption_bn="সীমিত সময়ের বিশেষ ছাড়",
            food=self.food1,
            discount_percent=20,
            starts_at=now - timedelta(hours=1),
            ends_at=now + timedelta(hours=3),
            is_active=True,
            sort_order=1
        )
        self.expired_deal = Deal.objects.create(
            title_bn="মেয়াদোত্তীর্ণ ডিল",
            food=self.food1,
            discount_percent=50,
            starts_at=now - timedelta(days=2),
            ends_at=now - timedelta(days=1),
            is_active=True
        )

    def test_get_categories_list(self):
        resp = self.client.get('/api/v1/categories/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        self.assertEqual(len(data), 2)  # Inactive category excluded
        slugs = [c['slug'] for c in data]
        self.assertIn('biryani-polao', slugs)
        self.assertIn('sweets', slugs)
        self.assertNotIn('old-cat', slugs)
        # Check foods count
        cat1_data = next(c for c in data if c['slug'] == 'biryani-polao')
        self.assertEqual(cat1_data['foods_count'], 2)

    def test_get_foods_list_and_filters(self):
        # Default active foods list (paginated)
        resp = self.client.get('/api/v1/foods/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        self.assertEqual(data['count'], 2)  # Inactive food excluded
        results = data['results']
        names = [f['name_bn'] for f in results]
        self.assertIn('পুরান ঢাকার কাচ্চি বিরিয়ানি', names)
        self.assertNotIn('অনুপলব্ধ বিরিয়ানি', names)

        # Filter by category
        resp_cat = self.client.get('/api/v1/foods/?category=biryani-polao')
        self.assertEqual(resp_cat.json()['count'], 2)
        resp_empty = self.client.get('/api/v1/foods/?category=sweets')
        self.assertEqual(resp_empty.json()['count'], 0)

        # Filter by is_drink
        resp_drink = self.client.get('/api/v1/foods/?is_drink=true')
        self.assertEqual(resp_drink.json()['count'], 1)
        self.assertEqual(resp_drink.json()['results'][0]['slug'], 'special-borhani')

        resp_food_only = self.client.get('/api/v1/foods/?is_drink=false')
        self.assertEqual(resp_food_only.json()['count'], 1)
        self.assertEqual(resp_food_only.json()['results'][0]['slug'], 'dhaka-kacchi')

        # Bengali search
        resp_search = self.client.get('/api/v1/foods/?search=কাচ্চি')
        self.assertEqual(resp_search.json()['count'], 1)
        self.assertEqual(resp_search.json()['results'][0]['slug'], 'dhaka-kacchi')

    def test_food_detail_endpoint(self):
        resp = self.client.get(f'/api/v1/foods/{self.food1.slug}/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        self.assertEqual(data['name_bn'], self.food1.name_bn)
        self.assertEqual(data['price_bdt'], 380)
        self.assertEqual(len(data['options']), 1)
        self.assertEqual(data['options'][0]['option_name_bn'], 'বড় প্লেট')
        self.assertEqual(data['options'][0]['extra_price_bdt'], 70)

        # Inactive food returns 404
        resp_inactive = self.client.get(f'/api/v1/foods/{self.inactive_food.slug}/')
        self.assertEqual(resp_inactive.status_code, status.HTTP_404_NOT_FOUND)

    def test_active_deals_endpoint(self):
        resp = self.client.get('/api/v1/deals/active/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        self.assertEqual(len(data), 1)
        deal_item = data[0]
        self.assertEqual(deal_item['title_bn'], 'কাচ্চি মহাধামাকা অফার')
        self.assertEqual(deal_item['original_price_bdt'], 380)
        self.assertEqual(deal_item['discount_percent'], 20)
        self.assertEqual(deal_item['discounted_price_bdt'], 304)  # 380 * 0.8
        self.assertGreater(deal_item['remaining_seconds'], 0)

    def test_public_stats_endpoint_returns_no_pii(self):
        resp = self.client.get('/api/v1/stats/public/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        data = resp.json()
        self.assertIn('total_simulated_orders', data)
        self.assertIn('total_foods', data)
        self.assertIn('total_categories', data)
        self.assertIn('total_recipes', data)
        # Verify absolutely no personal data fields present
        for forbidden in ['customer_name', 'customer_phone', 'phone', 'address', 'district', 'area', 'name']:
            self.assertNotIn(forbidden, data)


class RecipeAndJournalAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.recipe = Recipe.objects.create(
            title_bn="ঘরোয়া বিরিয়ানি রেসিপি",
            slug="home-biryani-recipe",
            summary_bn="সহজ উপায়ে বিরিয়ানি তৈরির প্রণালী",
            ingredients=[{"name": "বাসমতী চাল", "quantity": "৫০০", "unit": "গ্রাম"}],
            steps=["চাল ধুয়ে ভিজিয়ে রাখুন", "মাংস কষিয়ে দম দিন"],
            prep_minutes=20,
            cook_minutes=45,
            servings=4,
            is_published=True
        )
        self.article = Article.objects.create(
            title_bn="ঢাকার বিরিয়ানির ইতিহাস",
            slug="history-of-dhaka-biryani",
            summary_bn="পুরান ঢাকার বিরিয়ানির পেছনের ঐতিহ্য",
            body_bn="ঢাকার বিরিয়ানির এক সমৃদ্ধ ও মুখরোচক ইতিহাস রয়েছে...",
            is_published=True
        )

    def test_recipe_list_and_detail(self):
        resp_list = self.client.get('/api/v1/recipes/')
        self.assertEqual(resp_list.status_code, status.HTTP_200_OK)
        data = resp_list.json()
        self.assertEqual(data['count'], 1)
        self.assertEqual(data['results'][0]['slug'], 'home-biryani-recipe')

        resp_detail = self.client.get('/api/v1/recipes/home-biryani-recipe/')
        self.assertEqual(resp_detail.status_code, status.HTTP_200_OK)
        detail_data = resp_detail.json()
        self.assertEqual(detail_data['title_bn'], "ঘরোয়া বিরিয়ানি রেসিপি")
        self.assertEqual(len(detail_data['steps']), 2)

    def test_article_list_and_detail(self):
        resp_list = self.client.get('/api/v1/articles/')
        self.assertEqual(resp_list.status_code, status.HTTP_200_OK)
        data = resp_list.json()
        self.assertEqual(data['count'], 1)
        self.assertEqual(data['results'][0]['slug'], 'history-of-dhaka-biryani')

        resp_detail = self.client.get('/api/v1/articles/history-of-dhaka-biryani/')
        self.assertEqual(resp_detail.status_code, status.HTTP_200_OK)
        detail_data = resp_detail.json()
        self.assertEqual(detail_data['title_bn'], "ঢাকার বিরিয়ানির ইতিহাস")


class VisitorCounterTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def test_unique_visitor_deduplicates_within_60_minutes_and_excludes_bots(self):
        # 1. First visit counts both visitor and page view
        r1 = self.client.post(
            '/api/v1/stats/visit/',
            data={'session_id': 'visit-sess-1'},
            format='json',
            HTTP_X_FORWARDED_FOR='103.10.20.1',
            HTTP_USER_AGENT='Mozilla/5.0',
        )
        self.assertEqual(r1.status_code, status.HTTP_200_OK)
        self.assertTrue(r1.json()['counted'])
        self.assertEqual(r1.json()['total_visitors'], 1)
        self.assertEqual(r1.json()['total_page_views'], 1)

        # 2. Repeat visit from same IP/session within 60 mins does NOT increment total_visitors
        r2 = self.client.post(
            '/api/v1/stats/visit/',
            data={'session_id': 'visit-sess-1'},
            format='json',
            HTTP_X_FORWARDED_FOR='103.10.20.1',
            HTTP_USER_AGENT='Mozilla/5.0',
        )
        self.assertEqual(r2.status_code, status.HTTP_200_OK)
        self.assertFalse(r2.json()['counted'])
        self.assertEqual(r2.json()['total_visitors'], 1)
        self.assertEqual(r2.json()['total_page_views'], 2)

        # 3. Different visitor increments total_visitors
        r3 = self.client.post(
            '/api/v1/stats/visit/',
            data={'session_id': 'visit-sess-2'},
            format='json',
            HTTP_X_FORWARDED_FOR='103.10.20.2',
            HTTP_USER_AGENT='Mozilla/5.0',
        )
        self.assertEqual(r3.status_code, status.HTTP_200_OK)
        self.assertTrue(r3.json()['counted'])
        self.assertEqual(r3.json()['total_visitors'], 2)

        # 4. Crawler user agent is ignored
        r_bot = self.client.post(
            '/api/v1/stats/visit/',
            data={'session_id': 'bot-sess'},
            format='json',
            HTTP_X_FORWARDED_FOR='103.10.20.99',
            HTTP_USER_AGENT='Mozilla/5.0 (compatible; Googlebot/2.1)',
        )
        self.assertEqual(r_bot.status_code, status.HTTP_200_OK)
        self.assertFalse(r_bot.json()['counted'])
        self.assertEqual(r_bot.json()['total_visitors'], 2)

        # 5. Public stats endpoint exposes total_visitors cleanly
        stats_resp = self.client.get('/api/v1/stats/public/')
        self.assertEqual(stats_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(stats_resp.json()['total_visitors'], 2)

