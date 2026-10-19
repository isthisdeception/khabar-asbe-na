from rest_framework import serializers
from .models import Recipe


class RecipeListSerializer(serializers.ModelSerializer):
    food_name_bn = serializers.CharField(source='food.name_bn', read_only=True)
    food_slug = serializers.CharField(source='food.slug', read_only=True)

    class Meta:
        model = Recipe
        fields = [
            'id',
            'food',
            'food_name_bn',
            'food_slug',
            'title_bn',
            'slug',
            'summary_bn',
            'prep_minutes',
            'cook_minutes',
            'servings',
            'difficulty_bn',
            'tags',
            'image_url',
            'image_alt_bn',
            'is_published',
            'created_at',
        ]


class RecipeDetailSerializer(serializers.ModelSerializer):
    food_name_bn = serializers.CharField(source='food.name_bn', read_only=True)
    food_slug = serializers.CharField(source='food.slug', read_only=True)

    class Meta:
        model = Recipe
        fields = [
            'id',
            'food',
            'food_name_bn',
            'food_slug',
            'title_bn',
            'slug',
            'summary_bn',
            'ingredients',
            'steps',
            'prep_minutes',
            'cook_minutes',
            'servings',
            'difficulty_bn',
            'tags',
            'image_url',
            'image_alt_bn',
            'is_published',
            'created_at',
            'updated_at',
        ]
