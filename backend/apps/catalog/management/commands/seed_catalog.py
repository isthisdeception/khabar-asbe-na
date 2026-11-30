from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta

from apps.catalog.models import FoodCategory, Food, FoodOption, Deal
from apps.recipes.models import Recipe
from apps.journal.models import Article
from apps.orders.models import RiderJoke
from apps.catalog.seed_data import (
    CATEGORIES_DATA,
    FOODS_DATA,
    DRINKS_DATA,
    RECIPES_DATA,
    ARTICLES_DATA,
    RIDER_JOKES_DATA,
)


class Command(BaseCommand):
    help = 'আইডেমপোটেন্ট পদ্ধতিতে খাদ্য ক্যাটালগ, রেসিপি, গল্প ও রাইডার জোকসের প্রাথমিক তথ্য সিড করে।'

    def handle(self, *args, **options):
        import sys
        if hasattr(sys.stdout, 'reconfigure'):
            try:
                sys.stdout.reconfigure(encoding='utf-8')
            except Exception:
                pass

        self.stdout.write(self.style.NOTICE('খাবার আসবে না — ডেটাবেজ সিডিং শুরু হচ্ছে...'))

        # ১. ক্যাটাগরি সিডিং
        categories_map = {}
        for cat_data in CATEGORIES_DATA:
            category, created = FoodCategory.objects.update_or_create(
                slug=cat_data['slug'],
                defaults={
                    'name_bn': cat_data['name_bn'],
                    'description_bn': cat_data['description_bn'],
                    'sort_order': cat_data['sort_order'],
                    'is_active': True,
                }
            )
            categories_map[cat_data['slug']] = category
        self.stdout.write(self.style.SUCCESS(f'✓ ক্যাটাগরি সম্পন্ন: {len(categories_map)}টি'))

        # ২. খাবার সিডিং (is_drink=False)
        foods_map = {}
        food_count = 0
        for item in FOODS_DATA:
            cat = categories_map.get(item['category_slug'])
            if not cat:
                continue

            food, created = Food.objects.update_or_create(
                slug=item['slug'],
                defaults={
                    'category': cat,
                    'name_bn': item['name_bn'],
                    'short_description_bn': item.get('short_desc_bn', ''),
                    'description_bn': item.get('desc_bn', ''),
                    'price_bdt': item['price_bdt'],
                    'image_url': item.get('image_url', ''),
                    'image_alt_bn': item.get('image_alt_bn', item['name_bn']),
                    'spice_level': item.get('spice_level', 'মাঝারি'),
                    'tags': item.get('tags', []),
                    'is_vegetarian': item.get('is_vegetarian', False),
                    'is_drink': False,
                    'is_featured': item.get('is_featured', False),
                    'is_trending': item.get('is_trending', False),
                    'is_active': True,
                }
            )
            foods_map[item['slug']] = food
            food_count += 1

            # স্ট্যান্ডার্ড খাবার অপশন (পরিমাণ ও অতিরিক্ত)
            FoodOption.objects.update_or_create(
                food=food,
                group_name_bn='পরিমাণ',
                option_name_bn='মাঝারি প্লেট (রেগুলার)',
                defaults={'extra_price_bdt': 0, 'sort_order': 1, 'is_active': True}
            )
            FoodOption.objects.update_or_create(
                food=food,
                group_name_bn='পরিমাণ',
                option_name_bn='বড় প্লেট (স্পেশাল)',
                defaults={'extra_price_bdt': 80, 'sort_order': 2, 'is_active': True}
            )
            FoodOption.objects.update_or_create(
                food=food,
                group_name_bn='ঝাল',
                option_name_bn='স্বাভাবিক ঝাল',
                defaults={'extra_price_bdt': 0, 'sort_order': 1, 'is_active': True}
            )
            FoodOption.objects.update_or_create(
                food=food,
                group_name_bn='ঝাল',
                option_name_bn='অতিরিক্ত কাঁচামরিচ',
                defaults={'extra_price_bdt': 10, 'sort_order': 2, 'is_active': True}
            )
        self.stdout.write(self.style.SUCCESS(f'✓ খাদ্য আইটেম সম্পন্ন: {food_count}টি'))

        # ৩. পানীয় সিডিং (is_drink=True)
        drink_count = 0
        for item in DRINKS_DATA:
            cat = categories_map.get(item['category_slug'])
            if not cat:
                continue

            drink, created = Food.objects.update_or_create(
                slug=item['slug'],
                defaults={
                    'category': cat,
                    'name_bn': item['name_bn'],
                    'short_description_bn': item.get('short_desc_bn', ''),
                    'description_bn': item.get('desc_bn', ''),
                    'price_bdt': item['price_bdt'],
                    'image_url': item.get('image_url', ''),
                    'image_alt_bn': item.get('image_alt_bn', item['name_bn']),
                    'spice_level': item.get('spice_level', 'মিষ্টি'),
                    'tags': item.get('tags', []),
                    'is_vegetarian': True,
                    'is_drink': True,
                    'is_featured': item.get('is_featured', False),
                    'is_trending': item.get('is_trending', False),
                    'is_active': True,
                }
            )
            foods_map[item['slug']] = drink
            drink_count += 1

            # পানীয়র অপশন
            FoodOption.objects.update_or_create(
                food=drink,
                group_name_bn='সাইজ',
                option_name_bn='রেগুলার গ্লাস',
                defaults={'extra_price_bdt': 0, 'sort_order': 1, 'is_active': True}
            )
            FoodOption.objects.update_or_create(
                food=drink,
                group_name_bn='সাইজ',
                option_name_bn='বড় গ্লাস',
                defaults={'extra_price_bdt': 30, 'sort_order': 2, 'is_active': True}
            )
            FoodOption.objects.update_or_create(
                food=drink,
                group_name_bn='বরফ',
                option_name_bn='বরফ সহ',
                defaults={'extra_price_bdt': 0, 'sort_order': 1, 'is_active': True}
            )
            FoodOption.objects.update_or_create(
                food=drink,
                group_name_bn='বরফ',
                option_name_bn='বরফ ছাড়া',
                defaults={'extra_price_bdt': 0, 'sort_order': 2, 'is_active': True}
            )
        self.stdout.write(self.style.SUCCESS(f'✓ পানীয় আইটেম সম্পন্ন: {drink_count}টি'))

        # ৪. রেসিপি সিডিং
        recipe_count = 0
        for r_data in RECIPES_DATA:
            matched_food = foods_map.get(r_data.get('food_slug'))
            recipe_image_url = r_data.get('image_url') or (matched_food.image_url if matched_food else '')
            recipe_image_alt = r_data.get('image_alt_bn') or (
                matched_food.image_alt_bn if matched_food and matched_food.image_alt_bn else r_data['title_bn']
            )
            Recipe.objects.update_or_create(
                slug=r_data['slug'],
                defaults={
                    'food': matched_food,
                    'title_bn': r_data['title_bn'],
                    'summary_bn': r_data['summary_bn'],
                    'ingredients': r_data['ingredients'],
                    'steps': r_data['steps'],
                    'prep_minutes': r_data['prep_minutes'],
                    'cook_minutes': r_data['cook_minutes'],
                    'servings': r_data['servings'],
                    'difficulty_bn': r_data['difficulty_bn'],
                    'tags': r_data['tags'],
                    'image_url': recipe_image_url,
                    'image_alt_bn': recipe_image_alt,
                    'is_published': True,
                }
            )
            recipe_count += 1
        self.stdout.write(self.style.SUCCESS(f'✓ রেসিপি সম্পন্ন: {recipe_count}টি'))

        # ৫. গল্প ও ব্লগ নিবন্ধ সিডিং
        article_count = 0
        now = timezone.now()
        for a_data in ARTICLES_DATA:
            Article.objects.update_or_create(
                slug=a_data['slug'],
                defaults={
                    'title_bn': a_data['title_bn'],
                    'summary_bn': a_data['summary_bn'],
                    'body_bn': a_data['body_bn'],
                    'cover_image': a_data.get('cover_image', ''),
                    'cover_alt_bn': a_data.get('cover_alt_bn', a_data['title_bn']),
                    'reading_minutes': a_data['reading_minutes'],
                    'is_published': True,
                    'published_at': now - timedelta(days=article_count * 2),
                }
            )
            article_count += 1
        self.stdout.write(self.style.SUCCESS(f'✓ ব্লগ নিবন্ধ সম্পন্ন: {article_count}টি'))

        # ৬. রাইডার জোকস টেমপ্লেট সিডিং
        joke_count = 0
        for j_data in RIDER_JOKES_DATA:
            RiderJoke.objects.update_or_create(
                title_bn=j_data['title_bn'],
                defaults={
                    'dialogue_bn': j_data['dialogue_bn'],
                    'event_type': j_data['event_type'],
                    'delay_minutes': j_data['delay_minutes'],
                    'sort_order': j_data['sort_order'],
                    'is_active': True,
                }
            )
            joke_count += 1
        self.stdout.write(self.style.SUCCESS(f'✓ রাইডার জোকস সম্পন্ন: {joke_count}টি'))

        # ৭. ডিল সিডিং
        deals_config = [
            {
                "title_bn": "শাহী কাচ্চিতে বিশেষ ধামাকা ছাড়!",
                "caption_bn": "আজকের অর্ডারে ২০% ছাড় এবং সাথে অতিরিক্ত বোরহানি!",
                "food_slug": "puran-dhaka-kacchi-biryani",
                "discount_percent": 20,
            },
            {
                "title_bn": "মেজবানি কালাভুনা কম্বো ধামাকা!",
                "caption_bn": "কালাভুনার সাথে গরম ভাতের থালি উপভোগ করুন ২৫% ছাড়ে!",
                "food_slug": "chittagong-mezbani-kala-bhuna",
                "discount_percent": 25,
            },
            {
                "title_bn": "বিকেলের নাশতায় মুচমুচে ফুচকা ফেস্টিভ্যাল!",
                "caption_bn": "স্পেশাল ফুচকা প্ল্যাটারে ১৫% ছাড়!",
                "food_slug": "special-fuchka-platter",
                "discount_percent": 15,
            },
        ]

        deals_count = 0
        for d_cfg in deals_config:
            f = foods_map.get(d_cfg['food_slug'])
            if f:
                Deal.objects.update_or_create(
                    food=f,
                    defaults={
                        'title_bn': d_cfg['title_bn'],
                        'caption_bn': d_cfg['caption_bn'],
                        'discount_percent': d_cfg['discount_percent'],
                        'starts_at': now - timedelta(days=1),
                        'ends_at': now + timedelta(days=30),
                        'is_active': True,
                        'sort_order': deals_count + 1,
                    }
                )
                deals_count += 1
        self.stdout.write(self.style.SUCCESS(f'✓ ডিল সম্পন্ন: {deals_count}টি'))

        self.stdout.write(
            self.style.SUCCESS(
                f'\n=== সিডিং সফলভাবে সমাপ্ত হয়েছে ===\n'
                f'ক্যাটাগরি: {len(categories_map)} | খাবার: {food_count} | পানীয়: {drink_count} | '
                f'রেসিপি: {recipe_count} | ব্লগ: {article_count} | জোকস: {joke_count} | ডিল: {deals_count}'
            )
        )
