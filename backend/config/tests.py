from django.test import TestCase

from apps.catalog.models import Food, FoodCategory
from apps.journal.models import Article


class SitemapXmlViewTests(TestCase):
    def test_sitemap_includes_static_active_foods_and_published_articles(self):
        cat = FoodCategory.objects.create(name_bn='বিরিয়ানি', slug='biryani-cat')
        Food.objects.create(
            category=cat,
            name_bn='কাচ্চি বিরিয়ানি',
            slug='test-kacchi',
            price_bdt=350,
            is_active=True,
        )
        Food.objects.create(
            category=cat,
            name_bn='লুকানো খাবার',
            slug='hidden-food',
            price_bdt=120,
            is_active=False,
        )
        Article.objects.create(
            title_bn='প্রকাশিত গল্প',
            slug='published-story',
            summary_bn='সংক্ষিপ্ত বিবরণ',
            body_bn='বিস্তারিত লেখা',
            is_published=True,
        )
        Article.objects.create(
            title_bn='ড্রাফট গল্প',
            slug='draft-story',
            summary_bn='সংক্ষিপ্ত',
            body_bn='ড্রাফট',
            is_published=False,
        )

        res = self.client.get('/sitemap.xml')
        body = res.content.decode('utf-8')

        self.assertEqual(res.status_code, 200)
        self.assertIn('application/xml', res['Content-Type'])
        self.assertIn('<loc>https://khabarasbena.site/</loc>', body)
        self.assertIn('<loc>https://khabarasbena.site/food</loc>', body)
        self.assertIn('<loc>https://khabarasbena.site/faq</loc>', body)
        self.assertIn('<loc>https://khabarasbena.site/food/test-kacchi</loc>', body)
        self.assertNotIn('hidden-food', body)
        self.assertIn('<loc>https://khabarasbena.site/blog/published-story</loc>', body)
        self.assertNotIn('draft-story', body)
