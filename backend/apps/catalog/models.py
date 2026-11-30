from django.db import models


class FoodCategory(models.Model):
    name_bn = models.CharField(max_length=150, verbose_name='ক্যাটাগরির নাম (বাংলা)')
    slug = models.SlugField(max_length=160, unique=True, verbose_name='স্লাগ')
    description_bn = models.TextField(blank=True, verbose_name='বিবরণ (বাংলা)')
    sort_order = models.PositiveIntegerField(default=0, verbose_name='ক্রম')
    is_active = models.BooleanField(default=True, verbose_name='সক্রিয়')

    class Meta:
        verbose_name = 'খাবারের ক্যাটাগরি'
        verbose_name_plural = 'খাবারের ক্যাটাগরিসমূহ'
        ordering = ['sort_order', 'id']

    def __str__(self):
        return self.name_bn


class Food(models.Model):
    category = models.ForeignKey(
        FoodCategory,
        on_delete=models.CASCADE,
        related_name='foods',
        verbose_name='ক্যাটাগরি'
    )
    name_bn = models.CharField(max_length=200, verbose_name='খাবারের নাম (বাংলা)')
    slug = models.SlugField(max_length=220, unique=True, verbose_name='স্লাগ')
    short_description_bn = models.CharField(max_length=300, blank=True, verbose_name='সংক্ষিপ্ত বিবরণ')
    description_bn = models.TextField(blank=True, verbose_name='বিস্তারিত বিবরণ')
    price_bdt = models.PositiveIntegerField(verbose_name='কাল্পনিক মূল্য (টাকা)')
    image_url = models.CharField(max_length=500, blank=True, verbose_name='ছবির লিংক বা পাথ')
    image_alt_bn = models.CharField(max_length=255, blank=True, verbose_name='ছবির বিবরণ (অল্টার টেক্সট)')
    tags = models.JSONField(default=list, blank=True, verbose_name='ট্যাগসমূহ')
    spice_level = models.CharField(max_length=50, default='মাঝারি', blank=True, verbose_name='ঝালের মাত্রা')
    is_vegetarian = models.BooleanField(default=False, verbose_name='নিরামিষ / ভেজ')
    is_drink = models.BooleanField(default=False, verbose_name='পানীয় কিনা')
    is_featured = models.BooleanField(default=False, verbose_name='বিশেষভাবে প্রদর্শিত')
    is_trending = models.BooleanField(default=False, verbose_name='এখন জনপ্রিয়')
    is_active = models.BooleanField(default=True, verbose_name='সক্রিয়')
    customization_schema = models.JSONField(default=dict, blank=True, verbose_name='কাস্টমাইজেশন স্কিমা')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='তৈরির সময়')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='হালনাগাদের সময়')

    class Meta:
        verbose_name = 'খাবার'
        verbose_name_plural = 'খাবারসমূহ'
        ordering = ['-is_featured', '-is_trending', 'id']
        indexes = [
            models.Index(fields=['slug']),
            models.Index(fields=['is_active', 'category']),
            models.Index(fields=['is_active', 'is_featured']),
            models.Index(fields=['is_active', 'is_trending']),
            models.Index(fields=['is_active', 'is_drink']),
        ]

    def __str__(self):
        return f"{self.name_bn} ({self.price_bdt} ৳)"


class FoodOption(models.Model):
    food = models.ForeignKey(
        Food,
        on_delete=models.CASCADE,
        related_name='options',
        verbose_name='খাবার'
    )
    group_name_bn = models.CharField(max_length=100, verbose_name='অপশন গ্রুপ (যেমন: পরিমাণ, ঝাল)')
    option_name_bn = models.CharField(max_length=150, verbose_name='অপশনের নাম (যেমন: বড় বাটি)')
    extra_price_bdt = models.IntegerField(default=0, verbose_name='অতিরিক্ত মূল্য (টাকা)')
    sort_order = models.PositiveIntegerField(default=0, verbose_name='ক্রম')
    is_active = models.BooleanField(default=True, verbose_name='সক্রিয়')

    class Meta:
        verbose_name = 'খাবারের অপশন'
        verbose_name_plural = 'খাবারের অপশনসমূহ'
        ordering = ['sort_order', 'id']

    def __str__(self):
        return f"{self.food.name_bn} - {self.group_name_bn}: {self.option_name_bn} (+{self.extra_price_bdt} ৳)"


class Deal(models.Model):
    title_bn = models.CharField(max_length=200, verbose_name='ডিলের শিরোনাম')
    caption_bn = models.CharField(max_length=300, blank=True, verbose_name='ক্যাপশন / বিবরণ')
    food = models.ForeignKey(
        Food,
        on_delete=models.CASCADE,
        related_name='deals',
        verbose_name='খাবার'
    )
    discount_percent = models.PositiveIntegerField(default=0, verbose_name='কাল্পনিক ছাড়ের শতকরা (%)')
    starts_at = models.DateTimeField(verbose_name='শুরুর সময়')
    ends_at = models.DateTimeField(verbose_name='শেষের সময়')
    is_active = models.BooleanField(default=True, verbose_name='সক্রিয়')
    sort_order = models.PositiveIntegerField(default=0, verbose_name='ক্রম')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='তৈরির সময়')

    class Meta:
        verbose_name = 'কাল্পনিক ডিল'
        verbose_name_plural = 'কাল্পনিক ডিলসমূহ'
        ordering = ['sort_order', 'ends_at']

    def __str__(self):
        return f"{self.title_bn} ({self.discount_percent}% ছাড়)"


class SiteMetric(models.Model):
    """Singleton aggregate counters for public website metrics."""
    key = models.CharField(max_length=50, unique=True, default='default')
    total_visitors = models.PositiveIntegerField(default=0, verbose_name='মোট ইউনিক ভিজিটর')
    total_page_views = models.PositiveIntegerField(default=0, verbose_name='মোট পেজ ভিজিট')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='হালনাগাদের সময়')

    class Meta:
        verbose_name = 'সাইট পরিসংখ্যান'
        verbose_name_plural = 'সাইট পরিসংখ্যান'

    def __str__(self):
        return f"{self.key}: {self.total_visitors} visitors"


class VisitorLog(models.Model):
    """Privacy-preserving visit deduplication log storing only HMAC-hashed IPs."""
    client_ip_hash = models.CharField(max_length=128, db_index=True)
    session_key = models.CharField(max_length=100, blank=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        verbose_name = 'ভিজিটর লগ'
        verbose_name_plural = 'ভিজিটর লগসমূহ'
        indexes = [
            models.Index(fields=['client_ip_hash', 'created_at']),
            models.Index(fields=['session_key', 'created_at']),
        ]

    def __str__(self):
        return f"Visit {self.created_at:%Y-%m-%d %H:%M}"
