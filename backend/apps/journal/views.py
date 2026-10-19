from rest_framework import generics
from .models import Article
from .serializers import ArticleListSerializer, ArticleDetailSerializer
from apps.catalog.pagination import StandardResultsSetPagination


class ArticleListView(generics.ListAPIView):
    """
    GET /api/v1/articles/
    Returns list of published Bengali articles with pagination.
    """
    serializer_class = ArticleListSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        return Article.objects.filter(is_published=True).order_by('-published_at', '-created_at')


class ArticleDetailView(generics.RetrieveAPIView):
    """
    GET /api/v1/articles/<slug>/
    Returns full article detail.
    """
    serializer_class = ArticleDetailSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Article.objects.filter(is_published=True)
