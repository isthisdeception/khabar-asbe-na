from django.contrib import admin
from .models import Article


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ['title_bn', 'reading_minutes', 'is_published', 'published_at', 'created_at']
    list_editable = ['is_published', 'reading_minutes']
    search_fields = ['title_bn', 'slug', 'summary_bn', 'body_bn']
    list_filter = ['is_published', 'published_at', 'created_at']
    prepopulated_fields = {'slug': ('title_bn',)}
