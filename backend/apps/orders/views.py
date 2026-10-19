from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import SimulatedOrder
from .serializers import (
    SimulatedOrderCreateSerializer,
    SimulatedOrderCreateResponseSerializer,
    SimulatedOrderStatusSerializer,
)


class OrderCreateView(APIView):
    """
    POST /api/v1/orders/
    Validates customer input, consent, district, and items.
    Calculates total strictly server-side from database prices.
    CRITICAL: Returns public response WITHOUT echoing customer PII.
    """
    authentication_classes = []
    permission_classes = []

    def post(self, request):
        serializer = SimulatedOrderCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {
                    "error": "অর্ডার তৈরি ব্যর্থ হয়েছে। অনুগ্রহ করে তথ্যগুলো পরীক্ষা করুন।",
                    "details": serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        order = serializer.save()
        response_serializer = SimulatedOrderCreateResponseSerializer(order)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)


class OrderStatusView(APIView):
    """
    GET /api/v1/orders/<public_order_code>/status/
    Returns safe simulated order status, timeline, and rider jokes.
    CRITICAL: Zero PII returned.

    PATCH /api/v1/orders/<public_order_code>/status/
    Allows advancing the simulation status during tracking.
    """
    authentication_classes = []
    permission_classes = []

    def get_order(self, public_order_code):
        return (
            SimulatedOrder.objects.filter(public_order_code=public_order_code)
            .prefetch_related('items')
            .first()
        )

    def get(self, request, public_order_code):
        order = self.get_order(public_order_code)
        if not order:
            return Response(
                {"error": "এই কোডের কোনো কাল্পনিক অর্ডার খুঁজে পাওয়া যায়নি।"},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = SimulatedOrderStatusSerializer(order)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request, public_order_code):
        order = self.get_order(public_order_code)
        if not order:
            return Response(
                {"error": "এই কোডের কোনো কাল্পনিক অর্ডার খুঁজে পাওয়া যায়নি।"},
                status=status.HTTP_404_NOT_FOUND
            )

        new_status = request.data.get('simulation_status')
        valid_statuses = [choice[0] for choice in SimulatedOrder.STATUS_CHOICES]
        if new_status and new_status in valid_statuses:
            order.simulation_status = new_status
            order.save(update_fields=['simulation_status'])
            serializer = SimulatedOrderStatusSerializer(order)
            return Response(serializer.data, status=status.HTTP_200_OK)

        return Response(
            {
                "error": "অবৈধ স্ট্যাটাস কোড।",
                "valid_statuses": valid_statuses,
            },
            status=status.HTTP_400_BAD_REQUEST
        )
