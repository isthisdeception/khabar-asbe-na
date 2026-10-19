from django.urls import path
from .views import OrderCreateView, OrderStatusView

urlpatterns = [
    path('orders/', OrderCreateView.as_view(), name='order-create'),
    path('orders/<str:public_order_code>/status/', OrderStatusView.as_view(), name='order-status'),
]
