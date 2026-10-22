from django.urls import path
from .views import (
    OrderCreateView,
    OrderStatusView,
    PaymentMethodListView,
    ContributionDetailView,
    ContributionSubmitPaymentView,
    LeaderboardView,
    TransparencyDashboardView,
)

urlpatterns = [
    path('orders/', OrderCreateView.as_view(), name='order-create'),
    path('orders/<str:public_order_code>/status/', OrderStatusView.as_view(), name='order-status'),
    path('contributions/payment-methods/', PaymentMethodListView.as_view(), name='contribution-payment-methods'),
    path('contributions/leaderboard/', LeaderboardView.as_view(), name='contribution-leaderboard'),
    path('contributions/transparency/', TransparencyDashboardView.as_view(), name='contribution-transparency'),
    path('contributions/<str:public_code>/', ContributionDetailView.as_view(), name='contribution-detail'),
    path('contributions/<str:public_code>/submit-payment/', ContributionSubmitPaymentView.as_view(), name='contribution-submit-payment'),
]

