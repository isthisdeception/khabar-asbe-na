from django.db import models
from apps.catalog.models import Food


class SimulatedOrder(models.Model):
    STATUS_CHOICES = [
        ('created', 'অর্ডার গৃহীত হয়েছে'),
        ('kitchen_preparing', 'রান্নাঘর প্রস্তুত করছে'),
        ('rider_assigned', 'রাইডার রওয়ানা দিয়েছে'),
        ('rider_stuck', 'রাইডার জ্যামে আটকে আছে'),
        ('punchline_revealed', 'খাবার আসবে না (সিমুলেশন সম্পন্ন)'),
    ]

    public_order_code = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        verbose_name='পাবলিক অর্ডার কোড'
    )
    customer_name = models.CharField(max_length=150, verbose_name='গ্রাহকের নাম')
    customer_phone = models.CharField(max_length=30, verbose_name='মোবাইল নম্বর (নর্মালাইজড)')
    division = models.CharField(max_length=100, blank=True, verbose_name='বিভাগ')
    district = models.CharField(max_length=100, verbose_name='জেলা')
    area = models.CharField(max_length=255, verbose_name='এলাকা / থানা')
    consent_given = models.BooleanField(default=False, verbose_name='সম্মতি প্রদান করা হয়েছে')
    consent_timestamp = models.DateTimeField(null=True, blank=True, verbose_name='সম্মতির সময়')
    anonymous_session_id = models.CharField(max_length=100, blank=True, verbose_name='অ্যানোনিমাস সেশন আইডি')
    items_total_bdt = models.PositiveIntegerField(default=0, verbose_name='আইটেমের মোট মূল্য (টাকা)')
    display_total_bdt = models.PositiveIntegerField(default=0, verbose_name='প্রদর্শিত মোট মূল্য (টাকা)')
    simulation_status = models.CharField(
        max_length=50,
        choices=STATUS_CHOICES,
        default='created',
        verbose_name='সিমুলেশন স্ট্যাটাস'
    )
    is_test = models.BooleanField(default=False, verbose_name='টেস্ট অর্ডার')
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='অর্ডারের সময়')

    class Meta:
        verbose_name = 'কাল্পনিক অর্ডার'
        verbose_name_plural = 'কাল্পনিক অর্ডারসমূহ'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['public_order_code']),
            models.Index(fields=['created_at']),
            models.Index(fields=['district']),
        ]

    def __str__(self):
        return f"{self.public_order_code} - {self.district} ({self.display_total_bdt} ৳)"


class SimulatedOrderItem(models.Model):
    order = models.ForeignKey(
        SimulatedOrder,
        on_delete=models.CASCADE,
        related_name='items',
        verbose_name='অর্ডার'
    )
    food = models.ForeignKey(
        Food,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='order_items',
        verbose_name='খাবার'
    )
    food_name_snapshot_bn = models.CharField(max_length=200, verbose_name='খাবারের নাম (স্ন্যাপশট)')
    unit_price_snapshot_bdt = models.PositiveIntegerField(verbose_name='একক মূল্য (স্ন্যাপশট)')
    quantity = models.PositiveIntegerField(default=1, verbose_name='পরিমাণ')
    selected_options_snapshot = models.JSONField(default=list, blank=True, verbose_name='নির্বাচিত অপশন (স্ন্যাপশট)')
    line_total_bdt = models.PositiveIntegerField(verbose_name='আইটেম মোট মূল্য (টাকা)')

    class Meta:
        verbose_name = 'অর্ডারের আইটেম'
        verbose_name_plural = 'অর্ডারের আইটেমসমূহ'

    def __str__(self):
        return f"{self.food_name_snapshot_bn} × {self.quantity}"


class RiderJoke(models.Model):
    EVENT_TYPES = [
        ('traffic', 'যানজট'),
        ('lost_way', 'রাস্তা ভুল'),
        ('weather', 'বৃষ্টি ও আবহাওয়া'),
        ('tea_break', 'চা বিরতি'),
        ('funny_excuse', 'হাস্যকর অজুহাত'),
        ('final_punchline', 'চূড়ান্ত ঘোষণা'),
    ]

    title_bn = models.CharField(max_length=200, verbose_name='ইভেন্টের শিরোনাম')
    dialogue_bn = models.TextField(verbose_name='রাইডারের সংলাপ / কৌতুকপূর্ণ আপডেট')
    event_type = models.CharField(
        max_length=50,
        choices=EVENT_TYPES,
        default='traffic',
        verbose_name='ইভেন্টের ধরন'
    )
    delay_minutes = models.PositiveIntegerField(default=5, verbose_name='বিলম্বিত সময় (মিনিট)')
    sort_order = models.PositiveIntegerField(default=0, verbose_name='ক্রম')
    is_active = models.BooleanField(default=True, verbose_name='সক্রিয়')

    class Meta:
        verbose_name = 'রাইডার জোকস টেমপ্লেট'
        verbose_name_plural = 'রাইডার জোকস টেমপ্লেটসমূহ'
        ordering = ['sort_order', 'id']

    def __str__(self):
        return f"[{self.get_event_type_display()}] {self.title_bn}"
