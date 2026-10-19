from rest_framework import serializers
from django.utils import timezone
from .models import FoodCategory, Food, FoodOption, Deal


class FoodCategorySerializer(serializers.ModelSerializer):
    foods_count = serializers.SerializerMethodField()

    class Meta:
        model = FoodCategory
        fields = [
            'id',
            'name_bn',
            'slug',
            'description_bn',
            'sort_order',
            'is_active',
            'foods_count',
        ]

    def get_foods_count(self, obj):
        return obj.foods.filter(is_active=True).count()


class FoodOptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodOption
        fields = [
            'id',
            'group_name_bn',
            'option_name_bn',
            'extra_price_bdt',
            'sort_order',
            'is_active',
        ]


class FoodListSerializer(serializers.ModelSerializer):
    category_name_bn = serializers.CharField(source='category.name_bn', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)

    class Meta:
        model = Food
        fields = [
            'id',
            'category',
            'category_name_bn',
            'category_slug',
            'name_bn',
            'slug',
            'short_description_bn',
            'price_bdt',
            'image_url',
            'image_alt_bn',
            'tags',
            'spice_level',
            'is_vegetarian',
            'is_drink',
            'is_featured',
            'is_trending',
            'is_active',
        ]


class FoodDetailSerializer(serializers.ModelSerializer):
    category_name_bn = serializers.CharField(source='category.name_bn', read_only=True)
    category_slug = serializers.CharField(source='category.slug', read_only=True)
    options = serializers.SerializerMethodField()

    class Meta:
        model = Food
        fields = [
            'id',
            'category',
            'category_name_bn',
            'category_slug',
            'name_bn',
            'slug',
            'short_description_bn',
            'description_bn',
            'price_bdt',
            'image_url',
            'image_alt_bn',
            'tags',
            'spice_level',
            'is_vegetarian',
            'is_drink',
            'is_featured',
            'is_trending',
            'is_active',
            'customization_schema',
            'options',
            'created_at',
            'updated_at',
        ]

    def get_options(self, obj):
        active_options = obj.options.filter(is_active=True).order_by('sort_order', 'id')
        return FoodOptionSerializer(active_options, many=True).data


class DealSerializer(serializers.ModelSerializer):
    food_name_bn = serializers.CharField(source='food.name_bn', read_only=True)
    food_slug = serializers.CharField(source='food.slug', read_only=True)
    original_price_bdt = serializers.IntegerField(source='food.price_bdt', read_only=True)
    discounted_price_bdt = serializers.SerializerMethodField()
    remaining_seconds = serializers.SerializerMethodField()

    class Meta:
        model = Deal
        fields = [
            'id',
            'title_bn',
            'caption_bn',
            'food',
            'food_name_bn',
            'food_slug',
            'discount_percent',
            'original_price_bdt',
            'discounted_price_bdt',
            'starts_at',
            'ends_at',
            'remaining_seconds',
            'is_active',
            'sort_order',
        ]

    def get_discounted_price_bdt(self, obj):
        orig = obj.food.price_bdt
        pct = obj.discount_percent
        return max(1, int(orig * (100 - pct) / 100))

    def get_remaining_seconds(self, obj):
        now = timezone.now()
        if obj.ends_at > now:
            return int((obj.ends_at - now).total_seconds())
        return 0
