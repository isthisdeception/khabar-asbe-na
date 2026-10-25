import re
import secrets
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from apps.catalog.models import Food, FoodOption
from .models import (
    SimulatedOrder,
    SimulatedOrderItem,
    RiderJoke,
    PaymentMethod,
    Contribution,
    ContributionAttempt,
    DonationRecord,
    generate_participant_hash,
    generate_fictional_pseudonym,
)
from .districts import is_valid_district, get_division_for_district

# Standard BD phone regex: +8801XXXXXXXXX or 01XXXXXXXXX (operators 3-9)
BD_PHONE_REGEX = re.compile(r'^(?:\+?88)?01[3-9]\d{8}$')


class SimulatedOrderItemInputSerializer(serializers.Serializer):
    food_id = serializers.IntegerField(
        required=True,
        error_messages={'required': 'খাবারের আইডি প্রদান করা আবশ্যক।'}
    )
    quantity = serializers.IntegerField(
        default=1,
        min_value=1,
        max_value=50,
        error_messages={
            'min_value': 'খাবারের পরিমাণ অন্তত ১ হতে হবে।',
            'max_value': 'একবারে সর্বোচ্চ ৫০টি আইটেম নেওয়া যাবে।',
        }
    )
    selected_options = serializers.ListField(
        child=serializers.JSONField(),
        required=False,
        default=list
    )


class SimulatedOrderCreateSerializer(serializers.Serializer):
    # Optional fields for effortless, minimal, and anonymous checkout
    customer_name = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True,
        default=''
    )
    customer_phone = serializers.CharField(
        max_length=30,
        required=False,
        allow_blank=True,
        default=''
    )
    district = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
        default='ঢাকা'
    )
    area = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True,
        default='কাল্পনিক ডেলিভারি এরিনা'
    )
    consent_given = serializers.BooleanField(
        required=False,
        default=True
    )
    anonymous_session_id = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
        default=''
    )
    is_test = serializers.BooleanField(
        required=False,
        default=False
    )
    items = SimulatedOrderItemInputSerializer(
        many=True,
        required=True,
        error_messages={'required': 'অর্ডারে অন্তত একটি খাবার নির্বাচন করতে হবে।'}
    )
    contribution_option = serializers.ChoiceField(
        choices=['zero', 'one', 'custom'],
        required=False,
        default='zero'
    )
    contribution_amount = serializers.IntegerField(
        required=False,
        default=0,
        min_value=0,
        max_value=100000
    )
    consent_leaderboard = serializers.BooleanField(
        required=False,
        default=True
    )
    public_name = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
        default=''
    )
    is_anonymous = serializers.BooleanField(
        required=False,
        default=False
    )
    payment_method_code = serializers.CharField(
        max_length=50,
        required=False,
        allow_blank=True,
        default=''
    )
    transaction_id = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
        default=''
    )
    donor_note = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True,
        default=''
    )
    # Anti-bot honeypot fields & security tokens
    website = serializers.CharField(
        required=False,
        allow_blank=True,
        default=''
    )
    company_fax = serializers.CharField(
        required=False,
        allow_blank=True,
        default=''
    )
    client_render_time = serializers.CharField(
        required=False,
        allow_blank=True,
        default=''
    )
    turnstile_token = serializers.CharField(
        required=False,
        allow_blank=True,
        default=''
    )

    def validate_customer_name(self, value):
        return (value or '').strip()

    def validate_customer_phone(self, value):
        if not value:
            return ''
        raw = re.sub(r'[\s\-]', '', value.strip())
        if raw and not BD_PHONE_REGEX.match(raw):
            raise serializers.ValidationError('একটি সঠিক বাংলাদেশী মোবাইল নম্বর দিন (যেমন: 01712345678)।')
        if raw.startswith('+88'):
            raw = raw[3:]
        elif raw.startswith('88'):
            raw = raw[2:]
        return raw

    def validate_district(self, value):
        dist = (value or '').strip()
        if not dist:
            return 'ঢাকা'
        if not is_valid_district(dist):
            raise serializers.ValidationError('অনুগ্রহ করে বাংলাদেশের ৬৪ জেলার মধ্য থেকে একটি সঠিক জেলা নির্বাচন করুন।')
        return dist

    def validate_area(self, value):
        val = (value or '').strip()
        return val if val else 'কাল্পনিক ডেলিভারি এরিনা'

    def validate_consent_given(self, value):
        if value is False:
            raise serializers.ValidationError('অর্ডার সিমুলেশনের জন্য আপনাকে অবশ্যই সম্মতি দিতে হবে।')
        return True

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError('অর্ডারে অন্তত একটি খাবার নির্বাচন করতে হবে।')
        if len(value) > 50:
            raise serializers.ValidationError('একবারে সর্বোচ্চ ৫০টি আইটেম অর্ডার করা যাবে।')
        return value

    def validate(self, attrs):
        raw_items = attrs.get('items', [])
        validated_items = []
        total_bdt = 0

        # Collect food IDs to query
        food_ids = [item['food_id'] for item in raw_items]
        foods_by_id = {
            f.id: f for f in Food.objects.filter(id__in=food_ids, is_active=True).prefetch_related('options')
        }

        for item in raw_items:
            f_id = item['food_id']
            food = foods_by_id.get(f_id)
            if not food:
                raise serializers.ValidationError({
                    'items': f'আইডি {f_id}-এর খাবারটি বর্তমানে পাওয়া যাচ্ছে না বা নিষ্ক্রিয় রয়েছে।'
                })

            qty = item['quantity']
            selected_options = item.get('selected_options', [])
            extra_price_total = 0
            safe_options_snapshot = []

            # Match and calculate active options from DB
            available_options = {opt.id: opt for opt in food.options.filter(is_active=True)}
            for opt_raw in selected_options:
                opt_id = None
                if isinstance(opt_raw, int):
                    opt_id = opt_raw
                elif isinstance(opt_raw, dict):
                    opt_id = opt_raw.get('id')

                if opt_id and opt_id in available_options:
                    opt_obj = available_options[opt_id]
                    extra_price_total += opt_obj.extra_price_bdt
                    safe_options_snapshot.append({
                        'id': opt_obj.id,
                        'group_bn': opt_obj.group_name_bn,
                        'name_bn': opt_obj.option_name_bn,
                        'extra_price_bdt': opt_obj.extra_price_bdt,
                    })

            unit_price = food.price_bdt + extra_price_total
            line_total = unit_price * qty
            total_bdt += line_total

            validated_items.append({
                'food': food,
                'food_name_snapshot_bn': food.name_bn,
                'unit_price_snapshot_bdt': unit_price,
                'quantity': qty,
                'selected_options_snapshot': safe_options_snapshot,
                'line_total_bdt': line_total,
            })

        # Validate contribution option and amount
        c_option = attrs.get('contribution_option', 'zero')
        c_amount = attrs.get('contribution_amount', 0)
        if c_option == 'zero':
            attrs['contribution_amount'] = 0
        elif c_option == 'one':
            attrs['contribution_amount'] = 1
        elif c_option == 'custom':
            if not c_amount or c_amount < 1:
                raise serializers.ValidationError({
                    'contribution_amount': 'অনুগ্রহ করে ১ টাকা বা তার বেশি অবদানের পরিমাণ উল্লেখ করুন।'
                })
            if c_amount > 100000:
                raise serializers.ValidationError({
                    'contribution_amount': 'একবারে সর্বোচ্চ ১,০০,০০০ ৳ অবদান রাখা সম্ভব।'
                })

        # Check transaction_id deduplication if provided directly at checkout
        raw_tx = attrs.get('transaction_id', '').strip().upper()
        clean_tx = re.sub(r'[\s\-]', '', raw_tx)
        attrs['transaction_id'] = clean_tx
        if clean_tx:
            duplicate = Contribution.objects.filter(
                transaction_id__iexact=clean_tx,
                status__in=['PENDING_VERIFICATION', 'VERIFIED']
            ).exists()
            if duplicate:
                raise serializers.ValidationError({
                    'transaction_id': 'এই লেনদেন আইডিটি (Transaction ID) পূর্বে জমা দেওয়া হয়েছে। অনুগ্রহ করে সঠিক আইডি লিখুন।'
                })

        attrs['_validated_items'] = validated_items
        attrs['_total_bdt'] = total_bdt
        return attrs

    def create(self, validated_data):
        validated_items = validated_data.pop('_validated_items')
        total_bdt = validated_data.pop('_total_bdt')
        validated_data.pop('items')
        c_amount = validated_data.pop('contribution_amount', 0)
        validated_data.pop('contribution_option', 'zero')
        consent_leaderboard = validated_data.pop('consent_leaderboard', True)
        public_name = validated_data.pop('public_name', '').strip()
        is_anonymous = validated_data.pop('is_anonymous', False)
        payment_method_code = validated_data.pop('payment_method_code', '').strip().lower()
        transaction_id = validated_data.pop('transaction_id', '').strip().upper()
        donor_note = validated_data.pop('donor_note', '').strip()

        # Pop anti-bot and security parameters
        validated_data.pop('website', None)
        validated_data.pop('company_fax', None)
        validated_data.pop('client_render_time', None)
        validated_data.pop('turnstile_token', None)

        # Resolve or reuse fun pseudonym for anonymous fictional order
        anon_sid = validated_data.get('anonymous_session_id', '').strip()
        pseudonym = ''
        if anon_sid:
            prev_order = (
                SimulatedOrder.objects.filter(anonymous_session_id=anon_sid)
                .exclude(pseudonym='')
                .first()
            )
            if prev_order:
                pseudonym = prev_order.pseudonym

        if not pseudonym:
            pseudonym = generate_fictional_pseudonym()

        cust_name = validated_data.get('customer_name', '').strip()
        if not cust_name:
            cust_name = pseudonym

        district = validated_data.get('district') or 'ঢাকা'
        division = get_division_for_district(district)
        area = validated_data.get('area') or 'কাল্পনিক ডেলিভারি এরিনা'

        # Resolve donation eligibility from context (or auto-evaluate)
        client_ip_hash = self.context.get('client_ip_hash', '')
        is_donation_eligible = self.context.get('is_donation_eligible')
        donation_amount_bdt = self.context.get('donation_amount_bdt')
        donation_credited_reason = self.context.get('donation_credited_reason', '')

        if is_donation_eligible is None:
            from .security import evaluate_donation_eligibility
            is_donation_eligible, donation_amount_bdt, donation_credited_reason, _ = evaluate_donation_eligibility(
                client_ip_hash=client_ip_hash,
                anonymous_session_id=anon_sid,
            )

        # Generate unique public order code: e.g. KB-XXXX-YYYY-ZZZZ
        while True:
            code = f"KB-{secrets.token_hex(2).upper()}-{secrets.token_hex(2).upper()}-{secrets.token_hex(2).upper()}"
            if not SimulatedOrder.objects.filter(public_order_code=code).exists():
                break

        with transaction.atomic():
            order = SimulatedOrder.objects.create(
                public_order_code=code,
                customer_name=cust_name,
                customer_phone=validated_data.get('customer_phone', ''),
                division=division,
                district=district,
                area=area,
                customer_note=donor_note,
                pseudonym=pseudonym,
                consent_given=True,
                consent_timestamp=timezone.now(),
                anonymous_session_id=anon_sid,
                client_ip_hash=client_ip_hash,
                is_donation_eligible=bool(is_donation_eligible),
                donation_amount_bdt=donation_amount_bdt,
                donation_credited_reason=donation_credited_reason,
                items_total_bdt=total_bdt,
                display_total_bdt=total_bdt,
                simulation_status='created',
                is_test=validated_data.get('is_test', False),
            )

            for item_data in validated_items:
                SimulatedOrderItem.objects.create(
                    order=order,
                    food=item_data['food'],
                    food_name_snapshot_bn=item_data['food_name_snapshot_bn'],
                    unit_price_snapshot_bdt=item_data['unit_price_snapshot_bdt'],
                    quantity=item_data['quantity'],
                    selected_options_snapshot=item_data['selected_options_snapshot'],
                    line_total_bdt=item_data['line_total_bdt'],
                )

            if c_amount > 0:
                while True:
                    cb_code = f"CB-{secrets.token_hex(2).upper()}-{secrets.token_hex(2).upper()}-{secrets.token_hex(2).upper()}"
                    if not Contribution.objects.filter(public_code=cb_code).exists():
                        break

                p_hash = generate_participant_hash(order.customer_phone or anon_sid or cb_code)

                # Resolve public display name
                if is_anonymous:
                    resolved_public_name = 'Anonymous'
                elif public_name:
                    resolved_public_name = public_name
                else:
                    resolved_public_name = 'Anonymous'

                # Check if payment was submitted at checkout
                method_obj = None
                initial_status = 'AWAITING_PAYMENT'
                submitted_at = None
                if payment_method_code:
                    method_obj = PaymentMethod.objects.filter(
                        code=payment_method_code,
                        is_active=True
                    ).first()

                if transaction_id and method_obj:
                    initial_status = 'PENDING_VERIFICATION'
                    submitted_at = timezone.now()

                contrib = Contribution.objects.create(
                    public_code=cb_code,
                    order=order,
                    amount_bdt=c_amount,
                    payment_method=method_obj,
                    transaction_id=transaction_id,
                    sender_phone=order.customer_phone,
                    status=initial_status,
                    consent_leaderboard=consent_leaderboard,
                    public_name=resolved_public_name,
                    participant_hash=p_hash,
                    donor_note=donor_note,
                    submitted_at=submitted_at,
                )

                if initial_status == 'PENDING_VERIFICATION':
                    ContributionAttempt.objects.create(
                        contribution=contrib,
                        payment_method=method_obj,
                        transaction_id=transaction_id,
                        sender_phone=order.customer_phone,
                        status='submitted',
                        note='চেকআউটের সময় ব্যবহারকারী কর্তৃক সরাসরি সাবমিট করা হয়েছে।'
                    )

        return order


class SimulatedOrderCreateResponseSerializer(serializers.ModelSerializer):
    """
    Public response after order creation.
    CRITICAL: Never echoes customer_name, customer_phone, division, district, or area.
    """
    status = serializers.CharField(source='simulation_status', read_only=True)
    status_display_bn = serializers.CharField(source='get_simulation_status_display', read_only=True)
    item_count = serializers.SerializerMethodField()
    items_summary = serializers.SerializerMethodField()
    track_url = serializers.SerializerMethodField()
    is_simulator = serializers.BooleanField(default=True, read_only=True)
    disclaimer_bn = serializers.SerializerMethodField()
    contribution = serializers.SerializerMethodField()
    is_donation_eligible = serializers.BooleanField(read_only=True)
    donation_amount_bdt = serializers.DecimalField(max_digits=8, decimal_places=2, read_only=True)
    donation_credited_reason = serializers.CharField(read_only=True)
    donation_message_bn = serializers.SerializerMethodField()
    next_donation_available_in_seconds = serializers.SerializerMethodField()

    class Meta:
        model = SimulatedOrder
        fields = [
            'public_order_code',
            'pseudonym',
            'status',
            'status_display_bn',
            'display_total_bdt',
            'item_count',
            'items_summary',
            'track_url',
            'is_simulator',
            'disclaimer_bn',
            'contribution',
            'is_donation_eligible',
            'donation_amount_bdt',
            'donation_credited_reason',
            'donation_message_bn',
            'next_donation_available_in_seconds',
            'created_at',
        ]

    def get_donation_message_bn(self, obj):
        if obj.is_donation_eligible:
            return "অভিনন্দন! আপনার এই ফান অর্ডারের জন্য আমরা অসহায় তহবিলে ৫ পয়সা জমা করেছি।"
        return "আপনার অর্ডার গৃহীত হয়েছে (খাবার যথারীতি আসবে না 😜)! তবে ডোনেশন প্রতি ৬০ মিনিটে ১ বার কাউন্ট হয় (আপনার অনুদান ইতোমধ্যে যুক্ত হয়েছে)।"

    def get_next_donation_available_in_seconds(self, obj):
        import datetime
        from django.utils import timezone
        from .security import DONATION_RATE_LIMIT_MINUTES

        if obj.is_donation_eligible:
            return DONATION_RATE_LIMIT_MINUTES * 60

        cutoff = obj.created_at + datetime.timedelta(minutes=DONATION_RATE_LIMIT_MINUTES)
        remaining = int((cutoff - timezone.now()).total_seconds())
        return max(0, remaining)

    def get_item_count(self, obj):
        return sum(item.quantity for item in obj.items.all())

    def get_items_summary(self, obj):
        return [
            {
                'food_name_bn': item.food_name_snapshot_bn,
                'quantity': item.quantity,
                'unit_price_bdt': item.unit_price_snapshot_bdt,
                'line_total_bdt': item.line_total_bdt,
                'image_url': item.food.image_url if item.food and item.food.image_url else '',
            }
            for item in obj.items.select_related('food').all()
        ]

    def get_track_url(self, obj):
        return f"/track/{obj.public_order_code}"

    def get_disclaimer_bn(self, obj):
        return "এটি একটি ফুড ডেলিভারি সিমুলেটর। কোনো আসল খাবার তৈরি বা ডেলিভারি করা হবে না।"

    def get_contribution(self, obj):
        contrib = obj.contributions.first()
        if not contrib:
            return None
        return {
            'public_code': contrib.public_code,
            'amount_bdt': contrib.amount_bdt,
            'status': contrib.status,
            'status_display_bn': contrib.get_status_display(),
            'rejection_reason_bn': contrib.rejection_reason_bn,
            'consent_leaderboard': contrib.consent_leaderboard,
            'public_name': contrib.public_name,
        }


class SimulatedOrderStatusSerializer(serializers.ModelSerializer):
    """
    Public tracking status response.
    Never exposes customer name, phone, or location.
    """
    status = serializers.CharField(source='simulation_status', read_only=True)
    status_display_bn = serializers.CharField(source='get_simulation_status_display', read_only=True)
    items = serializers.SerializerMethodField()
    timeline = serializers.SerializerMethodField()
    rider_jokes = serializers.SerializerMethodField()
    disclaimer_bn = serializers.SerializerMethodField()
    contribution = serializers.SerializerMethodField()

    class Meta:
        model = SimulatedOrder
        fields = [
            'public_order_code',
            'pseudonym',
            'status',
            'status_display_bn',
            'display_total_bdt',
            'created_at',
            'items',
            'timeline',
            'rider_jokes',
            'disclaimer_bn',
            'contribution',
        ]

    def get_items(self, obj):
        return [
            {
                'food_name_bn': item.food_name_snapshot_bn,
                'quantity': item.quantity,
                'unit_price_bdt': item.unit_price_snapshot_bdt,
                'line_total_bdt': item.line_total_bdt,
                'selected_options': item.selected_options_snapshot,
                'image_url': item.food.image_url if item.food and item.food.image_url else '',
            }
            for item in obj.items.select_related('food').all()
        ]

    def get_timeline(self, obj):
        steps = [
            ('created', 'অর্ডার গৃহীত হয়েছে'),
            ('kitchen_preparing', 'রান্নাঘর প্রস্তুত করছে'),
            ('rider_assigned', 'রাইডার রওয়ানা দিয়েছে'),
            ('rider_stuck', 'রাইডার জ্যামে আটকে আছে'),
            ('punchline_revealed', 'খাবার আসবে না (সিমুলেশন সম্পন্ন)'),
        ]
        status_keys = [s[0] for s in steps]
        current_idx = status_keys.index(obj.simulation_status) if obj.simulation_status in status_keys else 0

        timeline_data = []
        for idx, (key, label) in enumerate(steps):
            timeline_data.append({
                'key': key,
                'label_bn': label,
                'completed': idx <= current_idx,
                'is_current': idx == current_idx,
            })
        return timeline_data

    def get_rider_jokes(self, obj):
        jokes = RiderJoke.objects.filter(is_active=True).order_by('sort_order', 'id')
        return [
            {
                'id': j.id,
                'title_bn': j.title_bn,
                'dialogue_bn': j.dialogue_bn,
                'event_type': j.event_type,
                'event_type_display_bn': j.get_event_type_display(),
                'delay_minutes': j.delay_minutes,
            }
            for j in jokes
        ]

    def get_disclaimer_bn(self, obj):
        return "স্মরণ রাখবেন: এটি একটি ফুড সিমুলেটর। বাস্তব খাবার কখনো আসবে না!"

    def get_contribution(self, obj):
        contrib = obj.contributions.first()
        if not contrib:
            return None
        return {
            'public_code': contrib.public_code,
            'amount_bdt': contrib.amount_bdt,
            'status': contrib.status,
            'status_display_bn': contrib.get_status_display(),
            'payment_method_code': contrib.payment_method.code if contrib.payment_method else '',
            'payment_method_name': contrib.payment_method.name_bn if contrib.payment_method else '',
            'transaction_id': contrib.transaction_id,
            'rejection_reason_bn': contrib.rejection_reason_bn,
            'consent_leaderboard': contrib.consent_leaderboard,
            'public_name': contrib.public_name,
            'submitted_at': contrib.submitted_at,
            'verified_at': contrib.verified_at,
        }


class PaymentMethodPublicSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentMethod
        fields = ['code', 'name_bn', 'recipient_number', 'instructions_bn', 'is_active', 'sort_order']


class ContributionPublicSerializer(serializers.ModelSerializer):
    status_display_bn = serializers.CharField(source='get_status_display', read_only=True)
    payment_method_code = serializers.CharField(source='payment_method.code', read_only=True, default='')
    payment_method_name = serializers.CharField(source='payment_method.name_bn', read_only=True, default='')
    order_code = serializers.CharField(source='order.public_order_code', read_only=True, default='')

    class Meta:
        model = Contribution
        fields = [
            'public_code',
            'order_code',
            'amount_bdt',
            'status',
            'status_display_bn',
            'payment_method_code',
            'payment_method_name',
            'transaction_id',
            'rejection_reason_bn',
            'consent_leaderboard',
            'public_name',
            'submitted_at',
            'verified_at',
            'created_at',
        ]


class ContributionSubmitPaymentSerializer(serializers.Serializer):
    payment_method = serializers.CharField(
        required=True,
        error_messages={'required': 'পেমেন্ট মাধ্যম (বিকাশ, নগদ বা রকেট) নির্বাচন করুন।'}
    )
    transaction_id = serializers.CharField(
        max_length=100,
        required=True,
        error_messages={'required': 'লেনদেনের ট্রানজ্যাকশন আইডি প্রদান করা আবশ্যক।'}
    )
    sender_phone = serializers.CharField(
        max_length=30,
        required=False,
        allow_blank=True,
        default=''
    )
    public_name = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
        default=''
    )
    is_anonymous = serializers.BooleanField(
        required=False,
        default=False
    )
    donor_note = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True,
        default=''
    )
    consent_leaderboard = serializers.BooleanField(
        required=False,
        default=None
    )

    def validate_payment_method(self, value):
        method = PaymentMethod.objects.filter(code=value.strip().lower(), is_active=True).first()
        if not method:
            raise serializers.ValidationError('নির্বাচিত পেমেন্ট পদ্ধতিটি বর্তমানে সক্রিয় নয়।')
        if not method.recipient_number.strip():
            raise serializers.ValidationError('এই পদ্ধতিতে পেমেন্ট নম্বর এখনো কনফিগার করা হয়নি, সাময়িকভাবে অনুপলব্ধ।')
        return method

    def validate_transaction_id(self, value):
        raw = value.strip().upper()
        if len(raw) < 4:
            raise serializers.ValidationError('একটি সঠিক ট্রানজ্যাকশন আইডি দিন (কমপক্ষে ৪ অক্ষর)।')

        contribution = self.context.get('contribution')
        qs = Contribution.objects.filter(
            transaction_id__iexact=raw,
            status__in=['PENDING_VERIFICATION', 'VERIFIED']
        )
        if contribution:
            qs = qs.exclude(id=contribution.id)
        if qs.exists():
            raise serializers.ValidationError('এই ট্রানজ্যাকশন আইডিটি ইতিমধ্যে একবার জমা দেওয়া হয়েছে। অনুগ্রহ করে সঠিক আইডি লিখুন।')
        return raw


class LeaderboardEntrySerializer(serializers.Serializer):
    rank = serializers.IntegerField()
    display_name = serializers.CharField()
    total_amount_bdt = serializers.IntegerField(default=0)
    donation_amount_bdt = serializers.FloatField(default=0.05)
    is_donation_eligible = serializers.BooleanField(default=True)
    items_summary = serializers.CharField(required=False, allow_blank=True, default='')
    contribution_count = serializers.IntegerField(default=0)
    order_count = serializers.IntegerField(default=0)
    is_podium = serializers.BooleanField(default=False)
    donor_note = serializers.CharField(required=False, allow_blank=True, default='')
    district = serializers.CharField(required=False, allow_blank=True, default='')
    verified_at = serializers.DateTimeField(required=False, allow_null=True)


class LeaderboardResponseSerializer(serializers.Serializer):
    tab = serializers.CharField(default='contributions')
    sort = serializers.CharField(default='highest')
    timeframe = serializers.CharField(default='all')
    total_count = serializers.IntegerField(default=0)
    total_contributors = serializers.IntegerField(default=0)
    total_verified_amount_bdt = serializers.IntegerField(default=0)
    total_orders_count = serializers.IntegerField(default=0)
    total_credited_orders_count = serializers.IntegerField(default=0)
    total_donation_amount_bdt = serializers.FloatField(default=0.0)
    donation_per_order_bdt = serializers.FloatField(default=0.05)
    podium = LeaderboardEntrySerializer(many=True)
    rankings = LeaderboardEntrySerializer(many=True)


class DonationRecordPublicSerializer(serializers.ModelSerializer):
    class Meta:
        model = DonationRecord
        fields = [
            'id',
            'amount_bdt',
            'donation_date',
            'recipient_organization_bn',
            'purpose_bn',
            'description_bn',
            'evidence_url',
        ]


class TransparencyDashboardSerializer(serializers.Serializer):
    total_collected_bdt = serializers.IntegerField()
    total_donated_bdt = serializers.IntegerField()
    remaining_to_donate_bdt = serializers.IntegerField()
    total_verified_contributions_count = serializers.IntegerField()
    total_orders_count = serializers.IntegerField(default=0)
    total_credited_orders_count = serializers.IntegerField(default=0)
    donation_per_order_bdt = serializers.FloatField(default=0.05)
    total_creator_pledged_bdt = serializers.FloatField(default=0.0)
    donations = DonationRecordPublicSerializer(many=True)


