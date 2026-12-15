import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/booking/domain/payment_session.dart';

class PaymentStatusPanel extends StatelessWidget {
  const PaymentStatusPanel({super.key, required this.session});

  final PaymentSession session;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: brandLight.withValues(alpha: 0.55),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: brandPrimary.withValues(alpha: 0.24)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Payment status: ${session.status.label}',
            style: const TextStyle(fontWeight: FontWeight.w900),
          ),
          const SizedBox(height: 6),
          Text('Reference: ${session.reference}'),
          if (session.providerReference != null)
            Text('Provider reference: ${session.providerReference}'),
          if (session.status == PaymentStatus.payOffline)
            const Padding(
              padding: EdgeInsets.only(top: 8),
              child: Text(
                'Authorize the mobile-money prompt on your phone, then check the status.',
                style: TextStyle(color: grayText),
              ),
            ),
        ],
      ),
    );
  }
}
