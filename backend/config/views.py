import os
from xml.sax.saxutils import escape

from django.db import connection
from django.http import HttpResponse
from django.utils import timezone
from django.views import View
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Food
from apps.journal.models import Article


STATIC_SITEMAP_ROUTES = (
    ("/", "daily", "1.0"),
    ("/food", "daily", "0.9"),
    ("/blog", "weekly", "0.8"),
    ("/leaderboard", "daily", "0.8"),
    ("/about", "monthly", "0.6"),
    ("/faq", "monthly", "0.7"),
    ("/sponsor", "monthly", "0.5"),
    ("/photo-credits", "monthly", "0.4"),
    ("/contact", "monthly", "0.5"),
    ("/privacy", "yearly", "0.3"),
    ("/terms", "yearly", "0.3"),
)


def _format_url_entry(loc: str, changefreq: str, priority: str, lastmod: str | None = None) -> str:
    parts = [f"  <url>\n    <loc>{escape(loc)}</loc>"]
    if lastmod:
        parts.append(f"    <lastmod>{escape(lastmod)}</lastmod>")
    parts.append(f"    <changefreq>{changefreq}</changefreq>")
    parts.append(f"    <priority>{priority}</priority>")
    parts.append("  </url>")
    return "\n".join(parts)


class SitemapXmlView(View):
    """Dynamically serves /sitemap.xml with static routes, active foods, and published blog posts."""

    def get(self, request):
        site_url = os.getenv("PUBLIC_SITE_URL", "https://khabarasbena.site").rstrip("/")
        entries = [
            _format_url_entry(f"{site_url}{path}", changefreq, priority)
            for path, changefreq, priority in STATIC_SITEMAP_ROUTES
        ]

        for food in Food.objects.filter(is_active=True).only("slug", "updated_at").order_by("id"):
            lastmod = food.updated_at.date().isoformat() if food.updated_at else None
            entries.append(_format_url_entry(f"{site_url}/food/{food.slug}", "weekly", "0.8", lastmod))

        for article in (
            Article.objects.filter(is_published=True)
            .only("slug", "updated_at", "published_at")
            .order_by("-published_at", "-id")
        ):
            dt = article.updated_at or article.published_at
            lastmod = dt.date().isoformat() if dt else None
            entries.append(_format_url_entry(f"{site_url}/blog/{article.slug}", "monthly", "0.7", lastmod))

        xml_body = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + "\n".join(entries)
            + "\n</urlset>\n"
        )
        response = HttpResponse(xml_body, content_type="application/xml; charset=utf-8")
        response["Cache-Control"] = "public, max-age=3600"
        return response


class HealthCheckView(APIView):
    """
    Public health check endpoint at /api/v1/health/
    Exposes safe server and database readiness status in Bengali without leaking sensitive settings.
    """
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        db_connected = False
        db_message = ""
        try:
            connection.ensure_connection()
            db_connected = True
            db_message = "পোস্টগ্রেসকিউএল ডেটাবেজের সাথে সফলভাবে সংযোগ স্থাপিত হয়েছে।"
        except Exception:
            db_connected = False
            db_message = (
                "পোস্টগ্রেসকিউএল ডেটাবেজের সাথে সংযোগের অপেক্ষায় রয়েছে। "
                "দয়া করে লোকাল PostgreSQL সার্ভিস চালু আছে কিনা এবং .env ফাইলে "
                "ডেটাবেজ কনফিগারেশন সঠিক দেওয়া আছে কিনা যাচাই করুন।"
            )

        data = {
            "status": "healthy" if db_connected else "degraded",
            "message_bn": "খাবার আসবে না ব্যাকএন্ড সার্ভার সক্রিয় আছে।",
            "database": {
                "status": "connected" if db_connected else "waiting_for_connection",
                "engine": "PostgreSQL",
                "message_bn": db_message,
            },
            "server_time": timezone.now().isoformat(),
        }
        return Response(data, status=status.HTTP_200_OK)
