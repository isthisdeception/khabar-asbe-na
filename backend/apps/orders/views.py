import zoneinfo
from django.db.models import Sum, Count, Min, Max
from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import (
    SimulatedOrder,
    PaymentMethod,
    Contribution,
    ContributionAttempt,
    DonationRecord,
)
from .security import (
    get_client_ip,
    hash_ip,
    check_honeypot,
    check_submission_speed,
    verify_turnstile_token,
    evaluate_donation_eligibility,
    DEFAULT_DONATION_PER_ORDER,
)
from .throttling import OrderCreateRateThrottle
from .serializers import (
    SimulatedOrderCreateSerializer,
    SimulatedOrderCreateResponseSerializer,
    SimulatedOrderStatusSerializer,
    PaymentMethodPublicSerializer,
    ContributionPublicSerializer,
    ContributionSubmitPaymentSerializer,
    LeaderboardResponseSerializer,
    TransparencyDashboardSerializer,
)


class OrderCreateView(APIView):
    """
    POST /api/v1/orders/
    Validates customer input, consent, district, and items.
    Calculates total strictly server-side from database prices.
    Enforces anti-bot defense (honeypot, timing, Cloudflare Turnstile).
    Enforces 60-minute rate limit for creator-backed donation crediting (0.05 BDT per eligible order).
    CRITICAL: Returns public response WITHOUT echoing customer PII.
    """
    authentication_classes = []
    permission_classes = []
    throttle_classes = [OrderCreateRateThrottle]

    def post(self, request):
        # 1. Anti-bot honeypot check
        if check_honeypot(request.data):
            return Response(
                {"error": "স্বয়ংক্রিয় বট বা স্ক্রিপ্টের কারণে অনুরোধ বাতিল করা হয়েছে।"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 2. Minimum human submission speed check
        if check_submission_speed(request.data):
            return Response(
                {"error": "অতিরিক্ত দ্রুত অনুরোধ পাঠানো হয়েছে। অনুগ্রহ করে স্বাভাবিকভাবে চেষ্টা করুন।"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 3. Extract and secure client IP
        client_ip = get_client_ip(request)
        raw_token = request.data.get('turnstile_token', '')
        turnstile_token = raw_token.strip() if isinstance(raw_token, str) else ''
        if not verify_turnstile_token(turnstile_token, client_ip):
            return Response(
                {"error": "বট ভেরিফিকেশন সম্পন্ন হয়নি। মানব-যাচাই (Turnstile) সম্পন্ন করে আবার চেষ্টা করুন।"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 4. Hash IP and evaluate 60-minute donation eligibility
        client_ip_hash = hash_ip(client_ip)
        anon_sid = request.data.get('anonymous_session_id', '').strip()
        is_eligible, donation_amount, reason, remaining_sec = evaluate_donation_eligibility(
            client_ip_hash=client_ip_hash,
            anonymous_session_id=anon_sid,
        )

        serializer = SimulatedOrderCreateSerializer(
            data=request.data,
            context={
                'request': request,
                'client_ip_hash': client_ip_hash,
                'is_donation_eligible': is_eligible,
                'donation_amount_bdt': donation_amount,
                'donation_credited_reason': reason,
                'remaining_seconds': remaining_sec,
            }
        )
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
            .prefetch_related('items', 'contributions')
            .first()
        )

    def get(self, request, public_order_code):
        order = self.get_order(public_order_code)
        if not order:
            return Response(
                {"error": "এই কোডের কোনো অর্ডার খুঁজে পাওয়া যায়নি।"},
                status=status.HTTP_404_NOT_FOUND
            )

        serializer = SimulatedOrderStatusSerializer(order)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def patch(self, request, public_order_code):
        order = self.get_order(public_order_code)
        if not order:
            return Response(
                {"error": "এই কোডের কোনো অর্ডার খুঁজে পাওয়া যায়নি।"},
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


class PaymentMethodListView(APIView):
    """
    GET /api/v1/contributions/payment-methods/
    Returns active payment methods configured with valid recipient numbers.
    """
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        methods = PaymentMethod.objects.filter(
            is_active=True
        ).exclude(recipient_number='').order_by('sort_order', 'id')
        serializer = PaymentMethodPublicSerializer(methods, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ContributionDetailView(APIView):
    """
    GET /api/v1/contributions/<public_code>/
    Returns safe, non-sensitive contribution state.
    """
    authentication_classes = []
    permission_classes = []

    def get(self, request, public_code):
        contrib = (
            Contribution.objects.filter(public_code=public_code)
            .select_related('payment_method', 'order')
            .first()
        )
        if not contrib:
            return Response(
                {"error": "এই কোডের কোনো অবদান খুঁজে পাওয়া যায়নি।"},
                status=status.HTTP_404_NOT_FOUND
            )
        serializer = ContributionPublicSerializer(contrib)
        return Response(serializer.data, status=status.HTTP_200_OK)


class ContributionSubmitPaymentView(APIView):
    """
    POST /api/v1/contributions/<public_code>/submit-payment/
    Validates Send Money transaction submission and updates status to PENDING_VERIFICATION.
    Enforces duplicate TxID prevention and logs submission attempt.
    """
    authentication_classes = []
    permission_classes = []

    def post(self, request, public_code):
        contrib = (
            Contribution.objects.filter(public_code=public_code)
            .select_related('payment_method')
            .first()
        )
        if not contrib:
            return Response(
                {"error": "এই কোডের কোনো অবদান খুঁজে পাওয়া যায়নি।"},
                status=status.HTTP_404_NOT_FOUND
            )

        if contrib.status == 'VERIFIED':
            return Response(
                {"error": "এই অবদানটি ইতিমধ্যে যাচাই করা হয়েছে। পুনরায় সাবমিট করার প্রয়োজন নেই।"},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = ContributionSubmitPaymentSerializer(
            data=request.data,
            context={'contribution': contrib}
        )
        if not serializer.is_valid():
            return Response(
                {
                    "error": "পেমেন্ট তথ্য যাচাই করা সম্ভব হয়নি। অনুগ্রহ করে সঠিক তথ্য দিন।",
                    "details": serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        validated = serializer.validated_data
        method = validated['payment_method']
        tx_id = validated['transaction_id']
        sender_phone = validated.get('sender_phone', '')
        public_name = validated.get('public_name', '')
        is_anonymous = validated.get('is_anonymous', False)
        donor_note = validated.get('donor_note', '').strip()
        consent_leaderboard = validated.get('consent_leaderboard')

        # Update contribution fields
        contrib.payment_method = method
        contrib.transaction_id = tx_id
        if sender_phone:
            contrib.sender_phone = sender_phone

        if is_anonymous:
            contrib.public_name = 'Anonymous'
        elif public_name:
            contrib.public_name = public_name.strip()
        else:
            contrib.public_name = 'Anonymous'

        if donor_note:
            contrib.donor_note = donor_note
        if consent_leaderboard is not None:
            contrib.consent_leaderboard = consent_leaderboard
        else:
            contrib.consent_leaderboard = True

        contrib.status = 'PENDING_VERIFICATION'
        contrib.submitted_at = timezone.now()
        contrib.rejection_reason_bn = ''
        contrib.save()

        # Audit attempt
        ContributionAttempt.objects.create(
            contribution=contrib,
            payment_method=method,
            transaction_id=tx_id,
            sender_phone=sender_phone,
            status='submitted',
            note=f"ব্যবহারকারী সাবমিট: {donor_note}" if donor_note else 'ব্যবহারকারী কর্তৃক সাবমিট করা হয়েছে।'
        )

        resp_serializer = ContributionPublicSerializer(contrib)
        return Response(
            {
                "message_bn": "আপনার লেনদেনের তথ্য জমা হয়েছে। যাচাই সম্পন্ন হলে অবদানের অবস্থা আপডেট হবে।",
                "contribution": resp_serializer.data,
            },
            status=status.HTTP_200_OK
        )


class LeaderboardView(APIView):
    """
    GET /api/v1/contributions/leaderboard/?tab=orders|contributions&sort=highest|recent&timeframe=all|month
    Provides contribution leaderboard with:
      - sort=highest (default): Ranks supporters by total verified donation amount
      - sort=recent: Lists recent verified contributions with donor messages
      - tab=orders (backwards compatibility): Ranks visitors by completed fictional orders
    CRITICAL: Privacy preserved — never returns raw phone, address, or TxIDs.
    """
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        tab = request.query_params.get('tab', 'contributions')
        if tab not in ('orders', 'contributions'):
            tab = 'contributions'

        sort_by = request.query_params.get('sort', 'recent')
        if sort_by not in ('highest', 'recent'):
            sort_by = 'recent'

        timeframe = request.query_params.get('timeframe', 'all')
        if timeframe not in ('all', 'month'):
            timeframe = 'all'

        dhaka_tz = zoneinfo.ZoneInfo('Asia/Dhaka')
        now_dhaka = timezone.now().astimezone(dhaka_tz)

        total_orders_count = SimulatedOrder.objects.count()
        total_credited_orders_count = SimulatedOrder.objects.filter(is_donation_eligible=True).count()
        total_creator_pledged = round(float(total_credited_orders_count) * float(DEFAULT_DONATION_PER_ORDER), 2)
        total_verified_amount_bdt = Contribution.objects.filter(status='VERIFIED').aggregate(s=Sum('amount_bdt'))['s'] or 0
        total_contributors = Contribution.objects.filter(status='VERIFIED').values('participant_hash').distinct().count()

        if tab == 'orders':
            orders_qs = SimulatedOrder.objects.exclude(pseudonym='')
            if timeframe == 'month':
                orders_qs = orders_qs.filter(
                    created_at__year=now_dhaka.year,
                    created_at__month=now_dhaka.month
                )

            aggregated = (
                orders_qs.values('pseudonym')
                .annotate(
                    order_count=Count('id'),
                    earliest_order=Min('created_at'),
                    display_name=Max('pseudonym')
                )
                .order_by('-order_count', 'earliest_order')
            )

            entries = []
            for idx, item in enumerate(aggregated, start=1):
                name = (item['display_name'] or '').strip()
                if not name:
                    name = f'কাচ্চি প্রেমিক #{idx:04X}'
                entries.append({
                    'rank': idx,
                    'display_name': name,
                    'total_amount_bdt': 0,
                    'donation_amount_bdt': 0.05,
                    'is_donation_eligible': True,
                    'items_summary': '',
                    'contribution_count': 0,
                    'order_count': item['order_count'],
                    'is_podium': idx <= 3,
                    'donor_note': '',
                    'district': '',
                    'verified_at': None,
                })

            podium = entries[:3]
            rankings = entries[3:]

            payload = {
                'tab': 'orders',
                'sort': 'highest',
                'timeframe': timeframe,
                'total_count': len(entries),
                'total_contributors': len(entries),
                'total_verified_amount_bdt': 0,
                'total_orders_count': total_orders_count,
                'total_credited_orders_count': total_credited_orders_count,
                'total_donation_amount_bdt': total_creator_pledged,
                'donation_per_order_bdt': float(DEFAULT_DONATION_PER_ORDER),
                'podium': podium,
                'rankings': rankings,
            }
            serializer = LeaderboardResponseSerializer(payload)
            return Response(serializer.data, status=status.HTTP_200_OK)

        else:
            # tab == 'contributions' (Default Orders & Donation Feed)
            contrib_qs = Contribution.objects.filter(
                status='VERIFIED',
                consent_leaderboard=True
            ).select_related('order')

            zero_orders_qs = (
                SimulatedOrder.objects.filter(
                    contributions__isnull=True,
                    is_test=False
                )
                .prefetch_related('items')
            )

            if timeframe == 'month':
                contrib_qs = contrib_qs.filter(
                    verified_at__year=now_dhaka.year,
                    verified_at__month=now_dhaka.month
                )
                zero_orders_qs = zero_orders_qs.filter(
                    created_at__year=now_dhaka.year,
                    created_at__month=now_dhaka.month
                )

            if sort_by == 'recent':
                contrib_qs = contrib_qs.order_by('-verified_at', '-created_at')[:100]
                zero_orders_qs = zero_orders_qs.order_by('-created_at')[:100]

            items = []
            for c in contrib_qs:
                name = (c.public_name or '').strip()
                if not name or name.lower() == 'anonymous':
                    name = 'কাচ্চি প্রেমিক'
                v_date = c.verified_at or c.created_at
                c_dist = c.order.district if c.order and c.order.district else ''
                items.append({
                    'display_name': name,
                    'total_amount_bdt': c.amount_bdt,
                    'donation_amount_bdt': float(c.amount_bdt),
                    'is_donation_eligible': True,
                    'items_summary': '',
                    'donor_note': c.donor_note.strip() if c.donor_note else '',
                    'district': c_dist,
                    'verified_at': v_date,
                    'timestamp': v_date.timestamp() if v_date else 0,
                })

            for o in zero_orders_qs:
                name = (o.customer_name or o.pseudonym or 'কাচ্চি প্রেমিক').strip()
                if not name or name.lower() == 'anonymous':
                    name = o.pseudonym or 'কাচ্চি প্রেমিক'
                item_names = [f"{it.food_name_snapshot_bn} × {it.quantity}" for it in o.items.all()[:3]]
                items_summary = ", ".join(item_names) if item_names else 'খাবার অর্ডার'

                items.append({
                    'display_name': name,
                    'total_amount_bdt': o.display_total_bdt,
                    'donation_amount_bdt': float(o.donation_amount_bdt),
                    'is_donation_eligible': o.is_donation_eligible,
                    'items_summary': items_summary,
                    'donor_note': o.customer_note.strip() if o.customer_note else '',
                    'district': o.district or '',
                    'verified_at': o.created_at,
                    'timestamp': o.created_at.timestamp() if o.created_at else 0,
                })

            if sort_by == 'recent':
                items.sort(key=lambda x: -x['timestamp'])
            else:
                # sort_by == 'highest' (default): amount descending, then newest descending
                items.sort(key=lambda x: (-x['total_amount_bdt'], -x['timestamp']))

            entries = []
            for idx, item in enumerate(items, start=1):
                entries.append({
                    'rank': idx,
                    'display_name': item['display_name'],
                    'total_amount_bdt': item['total_amount_bdt'],
                    'donation_amount_bdt': item.get('donation_amount_bdt', 0.05),
                    'is_donation_eligible': item.get('is_donation_eligible', True),
                    'items_summary': item.get('items_summary', ''),
                    'contribution_count': 1,
                    'order_count': 1,
                    'is_podium': idx <= 3,
                    'donor_note': item['donor_note'],
                    'district': item.get('district', ''),
                    'verified_at': item['verified_at'],
                })

            podium = entries[:3]
            rankings = entries[3:]

            payload = {
                'tab': 'contributions',
                'sort': sort_by,
                'timeframe': timeframe,
                'total_count': len(entries),
                'total_contributors': len(entries),
                'total_verified_amount_bdt': sum(e['total_amount_bdt'] for e in entries),
                'total_orders_count': total_orders_count,
                'total_credited_orders_count': total_credited_orders_count,
                'total_donation_amount_bdt': total_creator_pledged,
                'donation_per_order_bdt': float(DEFAULT_DONATION_PER_ORDER),
                'podium': podium,
                'rankings': rankings,
            }

            serializer = LeaderboardResponseSerializer(payload)
            return Response(serializer.data, status=status.HTTP_200_OK)


class TransparencyDashboardView(APIView):
    """
    GET /api/v1/contributions/transparency/
    Calculates total collected (from verified contributions),
    total donated (from published donation records), and remaining to donate.
    """
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        total_collected = Contribution.objects.filter(status='VERIFIED').aggregate(
            total=Sum('amount_bdt')
        )['total'] or 0

        donations_qs = DonationRecord.objects.filter(
            is_published=True
        ).order_by('-donation_date', '-created_at')

        total_donated = donations_qs.aggregate(
            total=Sum('amount_bdt')
        )['total'] or 0

        total_orders_count = SimulatedOrder.objects.count()
        total_credited_orders_count = SimulatedOrder.objects.filter(is_donation_eligible=True).count()
        total_creator_pledged = round(float(total_credited_orders_count) * float(DEFAULT_DONATION_PER_ORDER), 2)
        total_effective_pool = total_collected + int(total_creator_pledged)
        remaining = max(0, total_effective_pool - total_donated)
        verified_count = Contribution.objects.filter(status='VERIFIED').count()

        payload = {
            'total_collected_bdt': total_collected,
            'total_donated_bdt': total_donated,
            'remaining_to_donate_bdt': remaining,
            'total_verified_contributions_count': verified_count,
            'total_orders_count': total_orders_count,
            'total_credited_orders_count': total_credited_orders_count,
            'donation_per_order_bdt': float(DEFAULT_DONATION_PER_ORDER),
            'total_creator_pledged_bdt': total_creator_pledged,
            'donations': donations_qs,
        }

        serializer = TransparencyDashboardSerializer(payload)
        return Response(serializer.data, status=status.HTTP_200_OK)


