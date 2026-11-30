import datetime
import hashlib
import hmac
import time
from decimal import Decimal
from django.conf import settings
from django.db.models import Q
from django.utils import timezone

from .models import SimulatedOrder

# Base donation amount credited by the platform owner per unique eligible order
DEFAULT_DONATION_PER_ORDER = Decimal('0.05')
DONATION_RATE_LIMIT_MINUTES = 60


def get_client_ip(request) -> str:
    """
    Extracts client IP safely.
    Prioritizes Cloudflare CF-Connecting-IP, then X-Forwarded-For, then REMOTE_ADDR.
    """
    if not request:
        return '127.0.0.1'

    cf_ip = request.META.get('HTTP_CF_CONNECTING_IP')
    if cf_ip:
        return cf_ip.strip()

    x_forwarded = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded:
        parts = [p.strip() for p in x_forwarded.split(',') if p.strip()]
        if parts:
            return parts[0]

    remote_addr = request.META.get('REMOTE_ADDR')
    if remote_addr:
        return remote_addr.strip()

    return '127.0.0.1'


def hash_ip(ip_str: str) -> str:
    """
    Generates a secure HMAC-SHA256 hash of the client IP.
    Ensures raw IP addresses are never exposed in logs or DB.
    """
    clean_ip = (ip_str or '').strip()
    secret = getattr(settings, 'SECRET_KEY', 'default-khabar-security-key')
    return hmac.new(secret.encode('utf-8'), clean_ip.encode('utf-8'), hashlib.sha256).hexdigest()


def check_honeypot(data: dict) -> bool:
    """
    Honeypot anti-bot verification.
    Bots automatically fill out invisible input fields.
    Returns True if bot activity is detected, False otherwise.
    """
    if not isinstance(data, dict):
        return False

    honeypot_fields = ['website', 'company_fax', 'contact_nickname', 'bot_trap']
    for field in honeypot_fields:
        val = data.get(field)
        if val and str(val).strip():
            return True
    return False


def check_submission_speed(data: dict, min_seconds: float = 1.0) -> bool:
    """
    Checks if a submission was made inhumanly fast (e.g. script submitting in < 1 second).
    Frontend can optionally pass `client_render_time` (timestamp in ms).
    Returns True if suspicious speed is detected, False otherwise.
    """
    if not isinstance(data, dict):
        return False

    client_render_time = data.get('client_render_time')
    if client_render_time:
        try:
            render_ms = float(client_render_time)
            current_ms = time.time() * 1000
            diff_seconds = (current_ms - render_ms) / 1000.0
            # If rendered in the future by more than 10 seconds or submitted in < min_seconds
            if diff_seconds < min_seconds:
                return True
        except (ValueError, TypeError):
            pass
    return False


def verify_turnstile_token(token: str, remote_ip: str) -> bool:
    """
    Optionally verifies Cloudflare Turnstile token if configured.
    If no key is configured in settings (local/staging), passes through.
    """
    secret_key = (getattr(settings, 'CLOUDFLARE_TURNSTILE_SECRET_KEY', '') or '').strip()
    if not secret_key:
        # Turnstile not configured, allow pass
        return True

    clean_token = token.strip() if isinstance(token, str) else ''
    if not clean_token:
        return False

    try:
        import urllib.request
        import urllib.parse
        import json

        verify_url = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
        payload = urllib.parse.urlencode({
            'secret': secret_key,
            'response': clean_token,
            'remoteip': remote_ip,
        }).encode('utf-8')

        req = urllib.request.Request(verify_url, data=payload, method='POST')
        with urllib.request.urlopen(req, timeout=3) as resp:
            res_data = json.loads(resp.read().decode('utf-8'))
            return bool(res_data.get('success', False))
    except Exception:
        # In case of network timeout to Cloudflare, fail safe or allow
        return True


def evaluate_donation_eligibility(
    client_ip_hash: str,
    anonymous_session_id: str = '',
    window_minutes: int = DONATION_RATE_LIMIT_MINUTES,
) -> tuple[bool, Decimal, str, int]:
    """
    Evaluates whether this order qualifies for a creator-backed donation (0.05 BDT).
    Rules:
      - 1 counted donation per individual/IP in any 60-minute window.
      - Returns: (is_eligible, donation_amount_bdt, reason_code, remaining_seconds)
    """
    cutoff = timezone.now() - datetime.timedelta(minutes=window_minutes)

    query_filters = Q()
    if client_ip_hash:
        query_filters |= Q(client_ip_hash=client_ip_hash)
    if anonymous_session_id:
        query_filters |= Q(anonymous_session_id=anonymous_session_id)

    if query_filters:
        recent_credited_order = (
            SimulatedOrder.objects.filter(
                query_filters,
                created_at__gte=cutoff,
                is_donation_eligible=True,
            )
            .order_by('-created_at')
            .first()
        )

        if recent_credited_order:
            elapsed = (timezone.now() - recent_credited_order.created_at).total_seconds()
            window_seconds = window_minutes * 60
            remaining_seconds = max(0, int(window_seconds - elapsed))
            return False, Decimal('0.00'), 'already_credited_recent', remaining_seconds

    return True, DEFAULT_DONATION_PER_ORDER, 'credited', 0
