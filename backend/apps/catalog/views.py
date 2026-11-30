import datetime
from django.db import transaction
from django.db.models import F, Q
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import FoodCategory, Food, Deal, SiteMetric, VisitorLog
from .serializers import (
    FoodCategorySerializer,
    FoodListSerializer,
    FoodDetailSerializer,
    DealSerializer,
)
from .pagination import StandardResultsSetPagination
from apps.orders.models import SimulatedOrder
from apps.orders.security import get_client_ip, hash_ip
from apps.recipes.models import Recipe


class CategoryListView(generics.ListAPIView):
    """
    GET /api/v1/categories/
    Returns all active food categories ordered by sort_order.
    """
    serializer_class = FoodCategorySerializer
    pagination_class = None

    def get_queryset(self):
        return FoodCategory.objects.filter(is_active=True).order_by('sort_order', 'id')


class FoodListView(generics.ListAPIView):
    """
    GET /api/v1/foods/
    Returns list of active foods with Bengali search, filtering, sorting, and pagination.
    """
    serializer_class = FoodListSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        queryset = Food.objects.filter(is_active=True).select_related('category')
        params = self.request.query_params

        # Category filter (by slug)
        category_slug = params.get('category')
        if category_slug and category_slug != 'all':
            queryset = queryset.filter(category__slug=category_slug)

        # Drink filter
        is_drink = params.get('is_drink')
        if is_drink is not None:
            if is_drink.lower() in ('true', '1'):
                queryset = queryset.filter(is_drink=True)
            elif is_drink.lower() in ('false', '0'):
                queryset = queryset.filter(is_drink=False)

        # Featured filter
        is_featured = params.get('is_featured')
        if is_featured is not None and is_featured.lower() in ('true', '1'):
            queryset = queryset.filter(is_featured=True)

        # Trending filter
        is_trending = params.get('is_trending')
        if is_trending is not None and is_trending.lower() in ('true', '1'):
            queryset = queryset.filter(is_trending=True)

        # Vegetarian filter
        is_veg = params.get('is_vegetarian')
        if is_veg is not None and is_veg.lower() in ('true', '1'):
            queryset = queryset.filter(is_vegetarian=True)

        # Spice level filter
        spice = params.get('spice_level')
        if spice:
            queryset = queryset.filter(spice_level=spice)

        # Bengali Search (name, short_desc, desc, tags)
        search = params.get('search', '').strip()
        if search:
            queryset = queryset.filter(
                Q(name_bn__icontains=search) |
                Q(short_description_bn__icontains=search) |
                Q(description_bn__icontains=search) |
                Q(tags__icontains=search)
            )

        # Ordering
        sort = params.get('ordering', params.get('sort', ''))
        if sort == 'price_asc':
            queryset = queryset.order_by('price_bdt', 'id')
        elif sort == 'price_desc':
            queryset = queryset.order_by('-price_bdt', 'id')
        elif sort == 'newest':
            queryset = queryset.order_by('-created_at', 'id')
        elif sort == 'popular':
            queryset = queryset.order_by('-is_trending', '-is_featured', 'id')
        else:
            queryset = queryset.order_by('-is_featured', '-is_trending', 'id')

        return queryset


class FoodDetailView(generics.RetrieveAPIView):
    """
    GET /api/v1/foods/<slug>/
    Returns detailed food information including options.
    """
    serializer_class = FoodDetailSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Food.objects.filter(is_active=True).select_related('category').prefetch_related('options')


class ActiveDealsView(generics.ListAPIView):
    """
    GET /api/v1/deals/active/
    Returns active deals with remaining seconds countdown and discount info.
    """
    serializer_class = DealSerializer
    pagination_class = None

    def get_queryset(self):
        now = timezone.now()
        return (
            Deal.objects.filter(
                is_active=True,
                starts_at__lte=now,
                ends_at__gt=now,
                food__is_active=True
            )
            .select_related('food')
            .order_by('sort_order', 'ends_at')
        )


class PublicStatsView(APIView):
    """
    GET /api/v1/stats/public/
    Returns safe aggregate counts of simulator operations without revealing personal data.
    """
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        total_orders = SimulatedOrder.objects.count()
        total_foods = Food.objects.filter(is_active=True).count()
        total_categories = FoodCategory.objects.filter(is_active=True).count()
        total_recipes = Recipe.objects.filter(is_published=True).count()
        metric = SiteMetric.objects.filter(key='default').first()

        return Response(
            {
                "total_simulated_orders": total_orders,
                "total_foods": total_foods,
                "total_categories": total_categories,
                "total_recipes": total_recipes,
                "total_visitors": metric.total_visitors if metric else 0,
                "total_page_views": metric.total_page_views if metric else 0,
                "message_bn": "খাবার আসবে না — সর্বজনীন পরিসংখ্যান।",
            },
            status=status.HTTP_200_OK
        )


VISITOR_WINDOW_MINUTES = 60
CRAWLER_UA_KEYWORDS = (
    'bot',
    'crawler',
    'spider',
    'facebookexternalhit',
    'whatsapp',
    'slurp',
    'curl/',
    'python-requests',
)


def _is_crawler_request(request) -> bool:
    ua = (request.META.get('HTTP_USER_AGENT') or '').lower()
    return any(keyword in ua for keyword in CRAWLER_UA_KEYWORDS)


class RecordVisitView(APIView):
    """
    POST /api/v1/stats/visit/
    Records a site visit safely with 60-minute deduplication per IP hash or session key.
    """
    authentication_classes = []
    permission_classes = []

    def post(self, request):
        is_bot = _is_crawler_request(request)
        raw_sid = request.data.get('session_id', '') if isinstance(request.data, dict) else ''
        session_key = raw_sid.strip()[:100] if isinstance(raw_sid, str) else ''
        ip_hash = hash_ip(get_client_ip(request))
        cutoff = timezone.now() - datetime.timedelta(minutes=VISITOR_WINDOW_MINUTES)

        counted = False
        with transaction.atomic():
            metric, _ = SiteMetric.objects.select_for_update().get_or_create(key='default')

            if not is_bot:
                filters = Q()
                if ip_hash:
                    filters |= Q(client_ip_hash=ip_hash)
                if session_key:
                    filters |= Q(session_key=session_key)

                already_visited = bool(
                    filters
                    and VisitorLog.objects.filter(filters, created_at__gte=cutoff).exists()
                )

                if already_visited:
                    SiteMetric.objects.filter(pk=metric.pk).update(
                        total_page_views=F('total_page_views') + 1
                    )
                else:
                    SiteMetric.objects.filter(pk=metric.pk).update(
                        total_visitors=F('total_visitors') + 1,
                        total_page_views=F('total_page_views') + 1,
                    )
                    VisitorLog.objects.create(
                        client_ip_hash=ip_hash,
                        session_key=session_key,
                    )
                    counted = True

                metric.refresh_from_db(fields=['total_visitors', 'total_page_views'])

        return Response(
            {
                "counted": counted,
                "total_visitors": metric.total_visitors,
                "total_page_views": metric.total_page_views,
            },
            status=status.HTTP_200_OK,
        )
