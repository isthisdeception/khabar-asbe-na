import sys
from rest_framework.throttling import SimpleRateThrottle
from .security import get_client_ip, hash_ip


class OrderCreateRateThrottle(SimpleRateThrottle):
    """
    Limits simulated order creation attempts to prevent DoS attacks and bot flooding.
    Default: 15 requests per minute per IP.
    """
    scope = 'order_create'
    rate = '15/minute'

    def allow_request(self, request, view):
        # Allow test suite to run unhindered unless explicitly testing throttle
        if 'test' in sys.argv and not getattr(request, '_test_throttle_enforce', False):
            return True
        return super().allow_request(request, view)

    def get_cache_key(self, request, view):
        client_ip = get_client_ip(request)
        hashed = hash_ip(client_ip)
        return f"throttle_{self.scope}_{hashed}"

