from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.db import connection
from django.utils import timezone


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
