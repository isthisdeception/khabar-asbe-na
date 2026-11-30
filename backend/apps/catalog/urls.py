from django.urls import path
from .views import (
    CategoryListView,
    FoodListView,
    FoodDetailView,
    ActiveDealsView,
    PublicStatsView,
    RecordVisitView,
)

urlpatterns = [
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('foods/', FoodListView.as_view(), name='food-list'),
    path('foods/<slug:slug>/', FoodDetailView.as_view(), name='food-detail'),
    path('deals/active/', ActiveDealsView.as_view(), name='deal-active-list'),
    path('stats/public/', PublicStatsView.as_view(), name='stats-public'),
    path('stats/visit/', RecordVisitView.as_view(), name='stats-visit'),
]
