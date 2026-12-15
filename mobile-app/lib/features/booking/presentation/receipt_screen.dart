import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/utils/formatters.dart';
import 'package:hms/features/booking/domain/booking.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:hms/shared/widgets/common_widgets.dart';

class ReceiptScreen extends StatelessWidget {
  const ReceiptScreen({super.key, required this.booking});

  final Booking booking;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const HmsAppBar(title: 'Receipt'),
      body: ListView(
        padding: const EdgeInsets.all(18),
        children: [
          const Text('Booking Reference:', style: TextStyle(color: grayText)),
          const SizedBox(height: 4),
          const Text(
            '#BH-2025-001234',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900),
          ),
          const SizedBox(height: 20),
          ReceiptPanel(
            title: booking.house.name,
            lines: [booking.room.type, '${kwacha(booking.room.rent)}/m'],
          ),
          const SizedBox(height: 18),
          InfoRow(
            icon: Icons.login,
            text: 'Move-in: ${shortDate(booking.moveIn)}',
          ),
          InfoRow(
            icon: Icons.logout,
            text: 'Move-out: ${shortDate(booking.moveOut)}',
          ),
          const SizedBox(height: 18),
          ReceiptPanel(
            title: 'Cost Breakdown',
            lines: [
              'Security: ${kwacha(booking.room.deposit)}',
              'Rent: ${kwacha(booking.room.rent)}',
              'Total: ${kwacha(booking.total)}',
            ],
          ),
          const SizedBox(height: 20),
          const Text(
            'Paid via Lenco Pay',
            style: TextStyle(fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 6),
          const Text(
            'Transaction ID: test-verified-001234',
            style: TextStyle(color: grayText),
          ),
        ],
      ),
    );
  }
}
