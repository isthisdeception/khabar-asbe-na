from rest_framework import serializers
from .models import Article


class ArticleListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Article
        fields = [
            'id',
            'title_bn',
            'slug',
            'summary_bn',
            'cover_image',
            'cover_alt_bn',
            'reading_minutes',
            'published_at',
            'created_at',
        ]


class ArticleDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Article
        fields = [
            'id',
            'title_bn',
            'slug',
            'summary_bn',
            'body_bn',
            'cover_image',
            'cover_alt_bn',
            'reading_minutes',
            'published_at',
            'created_at',
            'updated_at',
        ]
