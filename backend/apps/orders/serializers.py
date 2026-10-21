import re
import secrets
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from apps.catalog.models import Food, FoodOption
from .models import SimulatedOrder, SimulatedOrderItem, RiderJoke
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
    customer_name = serializers.CharField(
        max_length=150,
        required=True,
        error_messages={'required': 'অনুগ্রহ করে আপনার নাম লিখুন।'}
    )
    customer_phone = serializers.CharField(
        max_length=30,
        required=True,
        error_messages={'required': 'অনুগ্রহ করে আপনার মোবাইল নম্বর লিখুন।'}
    )
    district = serializers.CharField(
        max_length=100,
        required=True,
        error_messages={'required': 'অনুগ্রহ করে আপনার জেলা নির্বাচন করুন।'}
    )
    area = serializers.CharField(
        max_length=255,
        required=True,
        error_messages={'required': 'অনুগ্রহ করে আপনার এলাকা বা থানার নাম লিখুন।'}
    )
    consent_given = serializers.BooleanField(
        required=True,
        error_messages={'required': 'অর্ডার সিমুলেশনের জন্য শর্তাবলীতে সম্মতি প্রদান করা আবশ্যক।'}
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

    def validate_customer_name(self, value):
        name = value.strip()
        if len(name) < 2:
            raise serializers.ValidationError('অনুগ্রহ করে আপনার সঠিক নাম লিখুন (কমপক্ষে ২ অক্ষর)।')
        return name

    def validate_customer_phone(self, value):
        raw = re.sub(r'[\s\-]', '', value.strip())
        if not BD_PHONE_REGEX.match(raw):
            raise serializers.ValidationError('একটি সঠিক বাংলাদেশী মোবাইল নম্বর দিন (যেমন: 01712345678)।')
        # Normalize to 11 digits: 01XXXXXXXXX
        if raw.startswith('+88'):
            raw = raw[3:]
        elif raw.startswith('88'):
            raw = raw[2:]
        return raw

    def validate_district(self, value):
        district = value.strip()
        if not is_valid_district(district):
            raise serializers.ValidationError('অনুগ্রহ করে বাংলাদেশের ৬৪ জেলার মধ্য থেকে একটি সঠিক জেলা নির্বাচন করুন।')
        return district

    def validate_area(self, value):
        area = value.strip()
        if len(area) < 2:
            raise serializers.ValidationError('অনুগ্রহ করে আপনার এলাকা বা থানার নাম সঠিকভাবে লিখুন।')
        return area

    def validate_consent_given(self, value):
        if not value:
            raise serializers.ValidationError('অর্ডার সিমুলেশনের জন্য আপনাকে অবশ্যই সম্মতি দিতে হবে।')
        return value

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

        attrs['_validated_items'] = validated_items
        attrs['_total_bdt'] = total_bdt
        return attrs

    def create(self, validated_data):
        validated_items = validated_data.pop('_validated_items')
        total_bdt = validated_data.pop('_total_bdt')
        validated_data.pop('items')

        # Auto-infer division from district
        district = validated_data['district']
        division = get_division_for_district(district)

        # Generate unique public order code: e.g. KB-XXXX-YYYY-ZZZZ
        while True:
            code = f"KB-{secrets.token_hex(2).upper()}-{secrets.token_hex(2).upper()}-{secrets.token_hex(2).upper()}"
            if not SimulatedOrder.objects.filter(public_order_code=code).exists():
                break

        with transaction.atomic():
            order = SimulatedOrder.objects.create(
                public_order_code=code,
                customer_name=validated_data['customer_name'],
                customer_phone=validated_data['customer_phone'],
                division=division,
                district=district,
                area=validated_data['area'],
                consent_given=validated_data['consent_given'],
                consent_timestamp=timezone.now(),
                anonymous_session_id=validated_data.get('anonymous_session_id', ''),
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

    class Meta:
        model = SimulatedOrder
        fields = [
            'public_order_code',
            'status',
            'status_display_bn',
            'display_total_bdt',
            'item_count',
            'items_summary',
            'track_url',
            'is_simulator',
            'disclaimer_bn',
            'created_at',
        ]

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

    class Meta:
        model = SimulatedOrder
        fields = [
            'public_order_code',
            'status',
            'status_display_bn',
            'display_total_bdt',
            'created_at',
            'items',
            'timeline',
            'rider_jokes',
            'disclaimer_bn',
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
