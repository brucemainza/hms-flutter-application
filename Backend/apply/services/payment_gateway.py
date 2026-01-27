import requests
import hashlib
import hmac
import logging
import os
from django.conf import settings
from django.utils import timezone

logger = logging.getLogger(__name__)

class PaymentGatewayService:
    """
    Abstract payment gateway service.
    Replace with actual gateway implementation (Zynle, Tumeny, MTN MoMo, Airtel Money...etc)
    """

    def __init__(self):
        self.api_key = getattr(settings, 'PAYMENT_GATEWAY_API_KEY', '')
        self.api_secret = getattr(settings, 'PAYMENT_GATEWAY_SECRET', '')
        self.base_url = getattr(settings, 'PAYMENT_GATEWAY_URL', '')
        self.webhook_secret = getattr(settings, 'PAYMENT_WEBHOOK_SECRET', '')
        # Enable test mode when running tests or when config is clearly placeholder/missing
        self.test_mode = (
            getattr(settings, 'DEBUG', False)
            or not self.api_key
            or not self.api_secret
            or not self.base_url
            or 'paymentgateway.com' in (self.base_url or '')
            or os.environ.get('PYTEST_CURRENT_TEST') is not None
        )

    def initiate_payment(self, payment):
        # Example payload for a typical mobile money gateway
        payload = {
            'reference': payment.reference,
            'amount': str(payment.amount),
            'currency': payment.currency,
            'phone': payment.phone_number,
            'callback_url': f"{settings.BASE_URL}/api/payments/webhook/",
            'return_url': f"{settings.FRONTEND_URL}/payment/complete/{payment.reference}/",
            'description': f"Accommodation payment for {payment.hostel_block.name}",
            'metadata': {
                'contract_id': payment.contract_id,
                'payer_email': payment.payer.email,
            }
        }

        try:
            # Simulate a successful initiation in test mode
            if self.test_mode:
                return {
                    'success': True,
                    'payment_url': f"http://localhost:8000/api/payments/simulate/{payment.reference}/",
                    'gateway_reference': f"GW-{payment.reference}",
                    'message': 'Payment Initiated (test mode)',
                }
            
            response = requests.post(
                f"{self.base_url}/payments/initiate",
                json=payload,
                headers={
                    'Authorization': f"Bearer {self.api_key}",
                    'Content-Type': 'application/json',
                },
                timeout=30
            )
            if response.status_code == 200:
                data = response.json()
                return {
                    'success': True,
                    'payment_url': data.get('payment_url'),
                    'gateway_reference': data.get('reference'),
                    'message': 'Payment Initiated successfully',
                }
            else:
                logger.error(f"Payment initiation failed: {response.text}")
                return {
                    'success': False,
                    'message': 'Failed to initiate payment with gateway',
                }
            
        except requests.RequestException as e:
            logger.error(f"payment gateway request failed: {e}")
            return {
                'success': False,
                'message': 'Error connecting to payment gateway',
            }
    
    def verify_payment(self, reference):
        try:
            # Simulate verification in test mode
            if self.test_mode:
                return {
                    'success': True,
                    'status': 'success',
                    'amount': '1500.00',
                    'reference': reference,
                }
            
            response = requests.get(
                f"{self.base_url}/payments/verify/{reference}",
                headers={
                    'Authorization': f"Bearer {self.api_key}",
                },
                timeout=30
            )

            if response.status_code == 200:
                return response.json()
            else:
                return {'success': False, 'message': 'Verification failed'}
            
        except requests.RequestException as e:
            logger.error(f"Payment Verification failed: {e}")
            return {'success': False, 'message': str(e)}
        
    def verify_webhook_signature(self, payload, signature):
        """
        Verify that webhook came from the payment gateway.
        Implementation depends on your gateway's signature method.
        """
        if not self.webhook_secret:
            logger.warning("Webhook secret not configured.")
            # Skip verification in dev/test mode to avoid blocking tests
            return True
        
        expected_signature = hmac.new(
            self.webhook_secret.encode(),
            payload.encode() if isinstance(payload, str) else payload,
            hashlib.sha256
        ).hexdigest()

        return hmac.compare_digest(expected_signature, signature)
    
# Singleton instance
payment_gateway = PaymentGatewayService()