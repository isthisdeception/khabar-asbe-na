from django.contrib import admin
from django.urls import path, include
from config.views import HealthCheckView, SitemapXmlView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('sitemap.xml', SitemapXmlView.as_view(), name='sitemap-xml'),
    path('api/v1/health/', HealthCheckView.as_view(), name='api-health-check'),
    path('api/v1/', include('apps.catalog.urls')),
    path('api/v1/', include('apps.recipes.urls')),
    path('api/v1/', include('apps.journal.urls')),
    path('api/v1/', include('apps.orders.urls')),
]
