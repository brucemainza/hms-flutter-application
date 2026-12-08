import 'package:flutter/material.dart';
import 'package:hms/features/booking/presentation/booking_flow_screens.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/utils/formatters.dart';
import 'package:hms/features/booking/domain/booking.dart';
import 'package:hms/shared/widgets/app_chrome.dart';

class SuccessScreen extends StatelessWidget {
  const SuccessScreen({super.key, required this.booking});

  final Booking booking;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const HmsAppBar(title: 'Booking confirmed'),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const SizedBox(height: 20),
          const FlowIconBadge(icon: Icons.check, color: mintGreen),
          const SizedBox(height: 20),
          const Text(
            'You’re booked, Bruce!',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 26, fontWeight: FontWeight.w900),
          ),
          const SizedBox(height: 8),
          Text(
            'Your rental at ${booking.house.name} is confirmed.',
            textAlign: TextAlign.center,
            style: const TextStyle(color: grayText),
          ),
          const SizedBox(height: 22),
          FlowCard(
            title: booking.house.name,
            children: [
              FlowRow(label: 'Move-in', value: shortDate(booking.moveIn)),
              FlowRow(label: 'Move-out', value: shortDate(booking.moveOut)),
              const FlowRow(label: 'Rental period', value: 'Monthly'),
            ],
          ),
          PrimaryFlowButton(
            label: 'View receipt',
            onPressed: () => Navigator.pushNamed(
              context,
              Routes.receipt,
              arguments: booking,
            ),
          ),
          const SizedBox(height: 10),
          OutlinedButton(
            onPressed: () =>
                Navigator.pushNamed(context, Routes.myAccommodation),
            child: const Text('My accommodation'),
          ),
        ],
      ),
    );
  }
}
