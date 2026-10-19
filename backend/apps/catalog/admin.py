from django.contrib import admin
from .models import FoodCategory, Food, FoodOption, Deal


class FoodOptionInline(admin.TabularInline):
    model = FoodOption
    extra = 1
    fields = ['group_name_bn', 'option_name_bn', 'extra_price_bdt', 'sort_order', 'is_active']


@admin.register(FoodCategory)
class FoodCategoryAdmin(admin.ModelAdmin):
    list_display = ['name_bn', 'slug', 'sort_order', 'is_active']
    list_editable = ['sort_order', 'is_active']
    search_fields = ['name_bn', 'slug', 'description_bn']
    list_filter = ['is_active']
    prepopulated_fields = {'slug': ('name_bn',)}


@admin.register(Food)
class FoodAdmin(admin.ModelAdmin):
    list_display = [
        'name_bn',
        'category',
        'price_bdt',
        'is_drink',
        'is_featured',
        'is_trending',
        'is_active',
        'created_at'
    ]
    list_editable = ['price_bdt', 'is_featured', 'is_trending', 'is_active']
    search_fields = ['name_bn', 'slug', 'description_bn', 'short_description_bn']
    list_filter = [
        'category',
        'is_drink',
        'is_featured',
        'is_trending',
        'is_active',
        'spice_level',
        'is_vegetarian'
    ]
    inlines = [FoodOptionInline]
    prepopulated_fields = {'slug': ('name_bn',)}


@admin.register(FoodOption)
class FoodOptionAdmin(admin.ModelAdmin):
    list_display = ['food', 'group_name_bn', 'option_name_bn', 'extra_price_bdt', 'sort_order', 'is_active']
    list_editable = ['extra_price_bdt', 'sort_order', 'is_active']
    search_fields = ['option_name_bn', 'group_name_bn', 'food__name_bn']
    list_filter = ['group_name_bn', 'is_active']


@admin.register(Deal)
class DealAdmin(admin.ModelAdmin):
    list_display = ['title_bn', 'food', 'discount_percent', 'starts_at', 'ends_at', 'is_active', 'sort_order']
    list_editable = ['discount_percent', 'is_active', 'sort_order']
    search_fields = ['title_bn', 'food__name_bn', 'caption_bn']
    list_filter = ['is_active', 'starts_at', 'ends_at']
