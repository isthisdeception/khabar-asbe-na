from django.db.models import Q
from rest_framework import generics
from .models import Recipe
from .serializers import RecipeListSerializer, RecipeDetailSerializer
from apps.catalog.pagination import StandardResultsSetPagination


class RecipeListView(generics.ListAPIView):
    """
    GET /api/v1/recipes/
    Returns list of published recipes with search, difficulty filtering, and pagination.
    """
    serializer_class = RecipeListSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = Recipe.objects.filter(is_published=True).select_related('food')
        params = self.request.query_params

        difficulty = params.get('difficulty')
        if difficulty:
            queryset = queryset.filter(difficulty_bn=difficulty)

        search = params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(title_bn__icontains=search) |
                Q(summary_bn__icontains=search) |
                Q(ingredients__icontains=search) |
                Q(tags__icontains=search)
            )

        return queryset.order_by('-created_at')


class RecipeDetailView(generics.RetrieveAPIView):
    """
    GET /api/v1/recipes/<slug>/
    Returns detailed cookable recipe information.
    """
    serializer_class = RecipeDetailSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Recipe.objects.filter(is_published=True).select_related('food')
