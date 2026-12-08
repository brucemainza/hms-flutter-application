part of '../../../main.dart';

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
          const _IconBadge(icon: Icons.check, color: mintGreen),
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
          _FlowCard(
            title: booking.house.name,
            children: [
              _FlowRow(label: 'Move-in', value: shortDate(booking.moveIn)),
              _FlowRow(label: 'Move-out', value: shortDate(booking.moveOut)),
              const _FlowRow(label: 'Rental period', value: 'Monthly'),
            ],
          ),
          _PrimaryFlowButton(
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
