from django.contrib import admin
from .models import SimulatedOrder, SimulatedOrderItem, RiderJoke


class SimulatedOrderItemInline(admin.TabularInline):
    model = SimulatedOrderItem
    extra = 0
    readonly_fields = [
        'food_name_snapshot_bn',
        'unit_price_snapshot_bdt',
        'quantity',
        'selected_options_snapshot',
        'line_total_bdt'
    ]
    can_delete = False


@admin.register(SimulatedOrder)
class SimulatedOrderAdmin(admin.ModelAdmin):
    list_display = [
        'public_order_code',
        'customer_name',
        'customer_phone',
        'district',
        'area',
        'display_total_bdt',
        'simulation_status',
        'is_test',
        'created_at'
    ]
    search_fields = [
        'public_order_code',
        'customer_name',
        'customer_phone',
        'district',
        'area'
    ]
    list_filter = [
        'simulation_status',
        'district',
        'division',
        'is_test',
        'created_at'
    ]
    readonly_fields = [
        'public_order_code',
        'consent_timestamp',
        'anonymous_session_id',
        'created_at'
    ]
    inlines = [SimulatedOrderItemInline]


@admin.register(RiderJoke)
class RiderJokeAdmin(admin.ModelAdmin):
    list_display = ['title_bn', 'event_type', 'delay_minutes', 'sort_order', 'is_active']
    list_editable = ['delay_minutes', 'sort_order', 'is_active']
    search_fields = ['title_bn', 'dialogue_bn']
    list_filter = ['event_type', 'is_active']
