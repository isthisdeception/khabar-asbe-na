from django.contrib import admin
from .models import Recipe


@admin.register(Recipe)
class RecipeAdmin(admin.ModelAdmin):
    list_display = [
        'title_bn',
        'food',
        'difficulty_bn',
        'prep_minutes',
        'cook_minutes',
        'servings',
        'is_published',
        'created_at'
    ]
    list_editable = ['difficulty_bn', 'is_published']
    search_fields = ['title_bn', 'slug', 'summary_bn']
    list_filter = ['is_published', 'difficulty_bn', 'created_at']
    prepopulated_fields = {'slug': ('title_bn',)}
