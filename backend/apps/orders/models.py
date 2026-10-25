import hashlib
import hmac
import random
import re
import secrets
from django.conf import settings
from django.db import models
from apps.catalog.models import Food


FICTIONAL_FOOD_TITLES = [
    'কাচ্চি প্রেমিক',
    'ফুচকা ফ্যান',
    'বিরিয়ানি সম্রাট',
    'চা খোর',
    'তেহারি লাভার',
    'মোরগ পোলাও ভক্ত',
    'লেবু চা রসিক',
    'ফুচকা বিশেষজ্ঞ',
    'হালিম সাধক',
    'জিলাপি গুরু',
    'বোরহানি ওস্তাদ',
    'খিচুড়ি প্রেমী',
    'মিষ্টিপ্রেমী খাদক',
    'কাবাব সমঝদার',
    'ঝালমুড়ি পাগল',
]


def generate_fictional_pseudonym() -> str:
    title = random.choice(FICTIONAL_FOOD_TITLES)
    tag = secrets.token_hex(2).upper()
    return f"{title} #{tag}"


def generate_participant_hash(phone: str) -> str:
    clean = re.sub(r'[\s\-]', '', phone or '')
    if clean.startswith('+88'):
        clean = clean[3:]
    elif clean.startswith('88'):
        clean = clean[2:]
    secret = getattr(settings, 'SECRET_KEY', 'default-khabar-key')
    return hmac.new(secret.encode('utf-8'), clean.encode('utf-8'), hashlib.sha256).hexdigest()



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
    customer_name = models.CharField(max_length=150, blank=True, default='', verbose_name='গ্রাহকের নাম')
    customer_phone = models.CharField(max_length=30, blank=True, default='', verbose_name='মোবাইল নম্বর')
    division = models.CharField(max_length=100, blank=True, default='', verbose_name='বিভাগ')
    district = models.CharField(max_length=100, blank=True, default='ঢাকা', verbose_name='জেলা')
    area = models.CharField(max_length=255, blank=True, default='কাল্পনিক ডেলিভারি এরিনা', verbose_name='এলাকা / থানা')
    customer_note = models.CharField(max_length=255, blank=True, default='', verbose_name='গ্রাহকের বার্তা / মনের কথা')
    pseudonym = models.CharField(max_length=100, blank=True, default='', db_index=True, verbose_name='কাল্পনিক প্রদর্শন নাম')
    consent_given = models.BooleanField(default=True, verbose_name='সম্মতি প্রদান করা হয়েছে')
    consent_timestamp = models.DateTimeField(null=True, blank=True, verbose_name='সম্মতির সময়')
    anonymous_session_id = models.CharField(max_length=100, blank=True, db_index=True, verbose_name='অ্যানোনিমাস সেশন আইডি')
    client_ip_hash = models.CharField(max_length=64, blank=True, db_index=True, verbose_name='ক্লায়েন্ট আইপি হ্যাশ')
    is_donation_eligible = models.BooleanField(default=False, db_index=True, verbose_name='অনুদানযোগ্য অর্ডার')
    donation_amount_bdt = models.DecimalField(max_digits=8, decimal_places=2, default=0.00, verbose_name='অনুদানের পরিমাণ (টাকা)')
    donation_credited_reason = models.CharField(max_length=100, blank=True, default='', verbose_name='অনুদানের অবস্থা বা কারণ')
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
            models.Index(fields=['client_ip_hash', 'created_at']),
            models.Index(fields=['anonymous_session_id', 'created_at']),
            models.Index(fields=['is_donation_eligible', 'created_at']),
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


class PaymentMethod(models.Model):
    code = models.CharField(max_length=50, unique=True, verbose_name='পদ্ধতির কোড (যেমন: bkash, nagad, rocket)')
    name_bn = models.CharField(max_length=100, verbose_name='পদ্ধতির নাম (বাংলা)')
    recipient_number = models.CharField(max_length=30, blank=True, verbose_name='প্রাপকের নম্বর')
    instructions_bn = models.TextField(blank=True, verbose_name='Send Money নির্দেশিকা (বাংলা)')
    is_active = models.BooleanField(default=True, verbose_name='সক্রিয়')
    sort_order = models.PositiveIntegerField(default=0, verbose_name='ক্রম')

    class Meta:
        verbose_name = 'পেমেন্ট পদ্ধতি'
        verbose_name_plural = 'পেমেন্ট পদ্ধতিসমূহ'
        ordering = ['sort_order', 'id']

    def __str__(self):
        return f"{self.name_bn} ({self.recipient_number or 'নম্বর কনফিগার করা হয়নি'})"


class Contribution(models.Model):
    STATUS_CHOICES = [
        ('AWAITING_PAYMENT', 'পেমেন্টের অপেক্ষায়'),
        ('PENDING_VERIFICATION', 'লেনদেন যাচাইয়ের অপেক্ষায়'),
        ('VERIFIED', 'অবদান যাচাই হয়েছে'),
        ('REJECTED', 'লেনদেন যাচাই করা যায়নি'),
        ('CANCELLED', 'বাতিল'),
    ]

    public_code = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        verbose_name='পাবলিক অবদান কোড'
    )
    order = models.ForeignKey(
        SimulatedOrder,
        on_delete=models.CASCADE,
        related_name='contributions',
        null=True,
        blank=True,
        verbose_name='সম্পর্কিত কাল্পনিক অর্ডার'
    )
    amount_bdt = models.PositiveIntegerField(verbose_name='অবদানের পরিমাণ (টাকা)')
    payment_method = models.ForeignKey(
        PaymentMethod,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='contributions',
        verbose_name='পেমেন্ট পদ্ধতি'
    )
    transaction_id = models.CharField(
        max_length=100,
        blank=True,
        db_index=True,
        verbose_name='ট্রানজ্যাকশন আইডি'
    )
    sender_phone = models.CharField(
        max_length=30,
        blank=True,
        verbose_name='প্রেরকের মোবাইল নম্বর (ঐচ্ছিক)'
    )
    status = models.CharField(
        max_length=30,
        choices=STATUS_CHOICES,
        default='AWAITING_PAYMENT',
        db_index=True,
        verbose_name='অবস্থার বিবরণ'
    )
    public_name = models.CharField(
        max_length=100,
        blank=True,
        verbose_name='লিডারবোর্ডে প্রদর্শনের নাম'
    )
    consent_leaderboard = models.BooleanField(
        default=False,
        db_index=True,
        verbose_name='লিডারবোর্ডে অংশ নেওয়ার সম্মতি'
    )
    participant_hash = models.CharField(
        max_length=64,
        blank=True,
        db_index=True,
        verbose_name='পার্টিসিপ্যান্ট হ্যাশ (প্রাইভেট)'
    )
    donor_note = models.CharField(
        max_length=255,
        blank=True,
        default='',
        verbose_name='ব্যবহারকারীর বার্তা (ঐচ্ছিক)'
    )
    admin_note = models.TextField(
        blank=True,
        verbose_name='অ্যাডমিন অভ্যন্তরীণ নোট (গোপনীয়)'
    )
    rejection_reason_bn = models.TextField(
        blank=True,
        verbose_name='প্রত্যাখ্যানের কারণ (ইউজারকে প্রদর্শনযোগ্য)'
    )
    submitted_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='লেনদেন জমার সময়'
    )
    verified_at = models.DateTimeField(
        null=True,
        blank=True,
        db_index=True,
        verbose_name='যাচাইয়ের সময়'
    )
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='verified_contributions',
        verbose_name='যাচাইকারী অ্যাডমিন'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        db_index=True,
        verbose_name='তৈরির সময়'
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='হালনাগাদের সময়'
    )

    class Meta:
        verbose_name = 'খাবার দানের অবদান'
        verbose_name_plural = 'খাবার দানের অবদানসমূহ'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['public_code']),
            models.Index(fields=['status']),
            models.Index(fields=['participant_hash', 'status']),
            models.Index(fields=['created_at']),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=['transaction_id'],
                condition=models.Q(status__in=['PENDING_VERIFICATION', 'VERIFIED']) & ~models.Q(transaction_id=''),
                name='unique_active_transaction_id'
            )
        ]

    def __str__(self):
        return f"{self.public_code} — {self.amount_bdt} ৳ [{self.get_status_display()}]"


class ContributionAttempt(models.Model):
    contribution = models.ForeignKey(
        Contribution,
        on_delete=models.CASCADE,
        related_name='attempts',
        verbose_name='অবদান'
    )
    payment_method = models.ForeignKey(
        PaymentMethod,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name='পেমেন্ট পদ্ধতি'
    )
    transaction_id = models.CharField(max_length=100, verbose_name='ট্রানজ্যাকশন আইডি')
    sender_phone = models.CharField(max_length=30, blank=True, verbose_name='প্রেরকের নম্বর')
    status = models.CharField(max_length=30, default='submitted', verbose_name='স্ট্যাটাস')
    note = models.TextField(blank=True, verbose_name='নোট')
    submitted_at = models.DateTimeField(auto_now_add=True, verbose_name='জমার সময়')

    class Meta:
        verbose_name = 'পেমেন্ট জমার প্রচেষ্টা'
        verbose_name_plural = 'পেমেন্ট জমার প্রচেষ্টাসমূহ'
        ordering = ['-submitted_at']

    def __str__(self):
        return f"{self.contribution.public_code} — {self.transaction_id} ({self.status})"


class DonationRecord(models.Model):
    amount_bdt = models.PositiveIntegerField(verbose_name='দানের পরিমাণ (টাকা)')
    donation_date = models.DateField(db_index=True, verbose_name='দানের তারিখ')
    recipient_organization_bn = models.CharField(max_length=255, verbose_name='গ্রহীতা ব্যক্তি/সংস্থার নাম (বাংলা)')
    purpose_bn = models.CharField(max_length=255, verbose_name='খাবার দানের উদ্দেশ্য (বাংলা)')
    description_bn = models.TextField(blank=True, verbose_name='বিস্তারিত বিবরণ (বাংলা)')
    evidence_url = models.URLField(max_length=500, blank=True, verbose_name='প্রমাণ বা রশিদের নিরাপদ লিঙ্ক')
    is_published = models.BooleanField(default=False, db_index=True, verbose_name='পাবলিক ড্যাশবোর্ডে প্রকাশিত')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        verbose_name='রেকর্ডকারী অ্যাডমিন'
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='তৈরির সময়')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='হালনাগাদের সময়')

    class Meta:
        verbose_name = 'প্রকৃত খাদ্য বিতরণ রেকর্ড'
        verbose_name_plural = 'প্রকৃত খাদ্য বিতরণ রেকর্ডসমূহ'
        ordering = ['-donation_date', '-created_at']

    def __str__(self):
        return f"{self.donation_date}: {self.amount_bdt} ৳ — {self.recipient_organization_bn}"

