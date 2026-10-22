from django.contrib import admin
from django.utils import timezone
from .models import (
    SimulatedOrder,
    SimulatedOrderItem,
    RiderJoke,
    PaymentMethod,
    Contribution,
    ContributionAttempt,
    DonationRecord,
)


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
        'pseudonym',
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
        'pseudonym',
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
        'pseudonym',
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


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    list_display = ['name_bn', 'code', 'recipient_number', 'is_active', 'sort_order']
    list_editable = ['recipient_number', 'is_active', 'sort_order']
    search_fields = ['name_bn', 'code', 'recipient_number']
    list_filter = ['is_active']


class ContributionAttemptInline(admin.TabularInline):
    model = ContributionAttempt
    extra = 0
    readonly_fields = ['payment_method', 'transaction_id', 'sender_phone', 'status', 'submitted_at', 'note']
    can_delete = False


@admin.register(Contribution)
class ContributionAdmin(admin.ModelAdmin):
    list_display = [
        'public_code',
        'amount_bdt',
        'payment_method',
        'transaction_id',
        'status',
        'consent_leaderboard',
        'public_name',
        'donor_note',
        'submitted_at',
        'verified_at',
        'verified_by',
    ]
    list_filter = ['status', 'payment_method', 'consent_leaderboard', 'created_at', 'verified_at']
    search_fields = ['public_code', 'transaction_id', 'sender_phone', 'order__public_order_code', 'public_name', 'donor_note']
    readonly_fields = ['public_code', 'participant_hash', 'created_at', 'updated_at']
    inlines = [ContributionAttemptInline]
    actions = ['verify_contributions', 'reject_contributions']

    @admin.action(description='নির্বাচিত অবদানসমূহ যাচাইকৃত (VERIFIED) করুন')
    def verify_contributions(self, request, queryset):
        count = 0
        for contribution in queryset.filter(status__in=['AWAITING_PAYMENT', 'PENDING_VERIFICATION', 'REJECTED']):
            contribution.status = 'VERIFIED'
            contribution.verified_at = timezone.now()
            contribution.verified_by = request.user
            contribution.rejection_reason_bn = ''
            contribution.save()
            count += 1
        self.message_user(request, f"{count}টি অবদান সফলভাবে যাচাই করা হয়েছে।")

    @admin.action(description='নির্বাচিত অবদানসমূহ প্রত্যাখ্যান (REJECTED) করুন')
    def reject_contributions(self, request, queryset):
        count = 0
        for contribution in queryset.exclude(status='REJECTED'):
            contribution.status = 'REJECTED'
            if not contribution.rejection_reason_bn:
                contribution.rejection_reason_bn = 'প্রদত্ত লেনদেন আইডিটি মেলানো যায়নি বা যাচাই করা সম্ভব হয়নি।'
            contribution.save()
            count += 1
        self.message_user(request, f"{count}টি অবদান প্রত্যাখ্যান করা হয়েছে।")


@admin.register(DonationRecord)
class DonationRecordAdmin(admin.ModelAdmin):
    list_display = [
        'donation_date',
        'amount_bdt',
        'recipient_organization_bn',
        'purpose_bn',
        'is_published',
        'created_at',
    ]
    list_editable = ['is_published']
    list_filter = ['is_published', 'donation_date']
    search_fields = ['recipient_organization_bn', 'purpose_bn', 'description_bn']
    readonly_fields = ['created_by', 'created_at', 'updated_at']

    def save_model(self, request, obj, form, change):
        if not obj.pk and not obj.created_by:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)

