import 'dart:async';

import 'package:flutter/material.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/utils/formatters.dart';
import 'package:hms/features/booking/domain/booking.dart';
import 'package:hms/features/booking/presentation/booking_calendar_viewmodel.dart';
import 'package:hms/features/listings/presentation/catalog_viewmodel.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:hms/shared/widgets/listing_image.dart';

class BookingCalendarScreen extends StatefulWidget {
  const BookingCalendarScreen({super.key, required this.booking});

  final Booking booking;

  @override
  State<BookingCalendarScreen> createState() => _BookingCalendarScreenState();
}

class _BookingCalendarScreenState extends State<BookingCalendarScreen> {
  late final viewModel = BookingCalendarViewModel(
    initialDate: widget.booking.moveIn,
  );

  @override
  void initState() {
    super.initState();
    viewModel.addListener(_onViewModelChanged);
  }

  void _onViewModelChanged() {
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    viewModel.removeListener(_onViewModelChanged);
    viewModel.dispose();
    super.dispose();
  }

  Future<void> _selectDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: viewModel.selectedDate,
      firstDate: DateTime(2026, 1),
      lastDate: DateTime(2030, 12, 31),
      builder: (context, child) => Theme(
        data: Theme.of(context).copyWith(
          colorScheme: Theme.of(
            context,
          ).colorScheme.copyWith(primary: brandPrimary),
        ),
        child: child!,
      ),
    );
    if (picked == null || !mounted) return;
    viewModel.jumpTo(picked);
  }

  @override
  Widget build(BuildContext context) {
    final firstDay = DateTime(
      viewModel.visibleMonth.year,
      viewModel.visibleMonth.month,
      1,
    );
    final daysInMonth = DateTime(
      viewModel.visibleMonth.year,
      viewModel.visibleMonth.month + 1,
      0,
    ).day;
    final leadingDays = firstDay.weekday - DateTime.monday;
    final days = <DateTime?>[
      ...List<DateTime?>.filled(leadingDays, null),
      for (var day = 1; day <= daysInMonth; day++)
        DateTime(
          viewModel.visibleMonth.year,
          viewModel.visibleMonth.month,
          day,
        ),
    ];

    return Scaffold(
      appBar: const HmsAppBar(title: 'Choose move-in date'),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
        children: [
          const Text(
            'When would you like to move in?',
            style: TextStyle(fontSize: 24, fontWeight: FontWeight.w900),
          ),
          const SizedBox(height: 8),
          const Text(
            'Choose the date your rental starts.',
            style: TextStyle(color: grayText),
          ),
          const SizedBox(height: 20),
          _FlowHouseHeader(booking: widget.booking),
          const SizedBox(height: 20),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              border: Border.all(color: borderGray),
              borderRadius: BorderRadius.circular(14),
            ),
            child: Column(
              children: [
                Row(
                  children: [
                    IconButton(
                      onPressed: () => viewModel.changeMonth(-1),
                      icon: const Icon(Icons.chevron_left),
                    ),
                    Expanded(
                      child: Text(
                        '${monthNames[viewModel.visibleMonth.month - 1]} ${viewModel.visibleMonth.year}',
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontSize: 17,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                    IconButton(
                      onPressed: () => viewModel.changeMonth(1),
                      icon: const Icon(Icons.chevron_right),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    for (final day in ['M', 'T', 'W', 'T', 'F', 'S', 'S'])
                      Expanded(
                        child: Center(
                          child: Text(
                            day,
                            style: const TextStyle(
                              color: grayText,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 8),
                GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: days.length,
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 7,
                    childAspectRatio: 1,
                  ),
                  itemBuilder: (context, index) {
                    final date = days[index];
                    if (date == null) return const SizedBox.shrink();
                    final selected =
                        date.year == viewModel.selectedDate.year &&
                        date.month == viewModel.selectedDate.month &&
                        date.day == viewModel.selectedDate.day;
                    return GestureDetector(
                      onTap: () => viewModel.selectDay(date),
                      child: Container(
                        margin: const EdgeInsets.all(3),
                        decoration: BoxDecoration(
                          color: selected ? brandPrimary : Colors.transparent,
                          shape: BoxShape.circle,
                        ),
                        child: Center(
                          child: Text(
                            '${date.day}',
                            style: TextStyle(
                              fontWeight: FontWeight.w700,
                              color: selected ? Colors.white : Colors.black,
                            ),
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          OutlinedButton.icon(
            onPressed: _selectDate,
            icon: const Icon(Icons.calendar_today_outlined),
            label: Text(
              'Selected: ${viewModel.selectedDate.day} ${monthNames[viewModel.selectedDate.month - 1]} ${viewModel.selectedDate.year}',
            ),
          ),
          const SizedBox(height: 20),
          PrimaryFlowButton(
            label: 'Continue',
            onPressed: () => Navigator.pushNamed(
              context,
              Routes.bookingSummary,
              arguments: widget.booking.copyWith(
                moveIn: viewModel.selectedDate,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class BookingSummaryScreen extends StatelessWidget {
  const BookingSummaryScreen({super.key, required this.booking});

  final Booking booking;

  @override
  Widget build(BuildContext context) {
    final room = booking.room;
    final month = monthNames[booking.moveIn.month - 1];
    return Scaffold(
      appBar: const HmsAppBar(title: 'Booking summary'),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
        children: [
          _FlowHouseHeader(booking: booking),
          const SizedBox(height: 16),
          FlowCard(
            title: 'Your stay',
            children: [
              FlowRow(label: 'Move-in', value: shortDate(booking.moveIn)),
              FlowRow(label: 'Move-out', value: shortDate(booking.moveOut)),
              const FlowRow(label: 'Rental period', value: 'Monthly'),
            ],
          ),
          FlowCard(
            title: 'Price breakdown',
            children: [
              FlowRow(
                label: 'Rent · $month ${booking.moveIn.year}',
                value: kwacha(room.rent),
              ),
              FlowRow(label: 'Deposit', value: kwacha(room.deposit)),
              FlowRow(
                label: 'Total to pay',
                value: kwacha(booking.total),
                valueColor: mintGreen,
              ),
            ],
          ),
          const FlowRow(label: 'Guest', value: 'Bruce Mainza'),
          const SizedBox(height: 12),
          _NoticeCard(
            title: 'Secure your $month rental',
            message:
                'Your booking is confirmed only after payment. The deposit is included in the total.',
          ),
          const SizedBox(height: 24),
          PrimaryFlowButton(
            label: 'Pay ${kwacha(booking.total)}',
            onPressed: () => _showPaymentSheet(context),
          ),
        ],
      ),
    );
  }

  void _showPaymentSheet(BuildContext context) {
    unawaited(
      showModalBottomSheet<void>(
        context: context,
        isScrollControlled: true,
        backgroundColor: Colors.transparent,
        builder: (context) => _MobileMoneySheet(booking: booking),
      ),
    );
  }
}

class _MobileMoneySheet extends StatefulWidget {
  const _MobileMoneySheet({required this.booking});

  final Booking booking;

  @override
  State<_MobileMoneySheet> createState() => _MobileMoneySheetState();
}

class _MobileMoneySheetState extends State<_MobileMoneySheet> {
  final viewModel = MobileMoneyViewModel();

  @override
  void initState() {
    super.initState();
    viewModel.addListener(_onViewModelChanged);
  }

  void _onViewModelChanged() {
    if (mounted) setState(() {});
  }

  final phoneController = TextEditingController(text: '+260 97 123 4567');

  @override
  void dispose() {
    phoneController.dispose();
    viewModel.removeListener(_onViewModelChanged);
    viewModel.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Material(
      borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
      color: Colors.white,
      child: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Center(
                child: Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: borderGray,
                    borderRadius: BorderRadius.circular(4),
                  ),
                ),
              ),
              Row(
                children: [
                  const Expanded(
                    child: Text(
                      'Pay with mobile money',
                      style: TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                  IconButton(
                    onPressed: () => Navigator.pop(context),
                    icon: const Icon(Icons.close),
                  ),
                ],
              ),
              Text(
                '${widget.booking.house.name} · ${widget.booking.room.type}',
                style: const TextStyle(color: grayText),
              ),
              const SizedBox(height: 14),
              for (final option in viewModel.providers)
                _ProviderTile(
                  label: option,
                  selected: viewModel.provider == option,
                  onTap: () => viewModel.selectProvider(option),
                ),
              const SizedBox(height: 10),
              const Text(
                'Mobile money number',
                style: TextStyle(fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 6),
              TextField(
                controller: phoneController,
                keyboardType: TextInputType.phone,
              ),
              const SizedBox(height: 12),
              const Text(
                'Approve the request on your phone. Never share your mobile money PIN with anyone.',
                style: TextStyle(color: grayText, fontSize: 12),
              ),
              const SizedBox(height: 16),
              PrimaryFlowButton(
                label: 'Pay ${kwacha(widget.booking.total)}',
                onPressed: () {
                  final paying = widget.booking.copyWith(
                    provider: viewModel.provider,
                    phone: phoneController.text.trim(),
                  );
                  Navigator.pop(context);
                  Navigator.pushNamed(
                    context,
                    Routes.processing,
                    arguments: paying,
                  );
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class ProcessingScreen extends StatefulWidget {
  const ProcessingScreen({super.key, required this.booking});

  final Booking booking;

  @override
  State<ProcessingScreen> createState() => _ProcessingScreenState();
}

class _ProcessingScreenState extends State<ProcessingScreen> {
  Timer? timer;

  @override
  void initState() {
    super.initState();
    timer = Timer(const Duration(seconds: 3), () {
      if (!mounted) return;
      Navigator.pushReplacementNamed(
        context,
        Routes.success,
        arguments: widget.booking,
      );
    });
  }

  @override
  void dispose() {
    timer?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const HmsAppBar(title: 'Payment processing'),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const FlowIconBadge(icon: Icons.phone_android_outlined),
          const SizedBox(height: 22),
          const Text(
            'Approve on your phone',
            textAlign: TextAlign.center,
            style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 12),
          Text(
            'An ${widget.booking.provider} request has been sent to ${widget.booking.phone}.',
            textAlign: TextAlign.center,
            style: const TextStyle(color: grayText),
          ),
          const SizedBox(height: 22),
          Text(
            kwacha(widget.booking.total),
            textAlign: TextAlign.center,
            style: const TextStyle(
              fontSize: 32,
              color: brandPrimary,
              fontWeight: FontWeight.w900,
            ),
          ),
          const SizedBox(height: 24),
          FlowCard(
            title: 'Booking',
            children: [
              FlowRow(label: 'Property', value: widget.booking.house.name),
              FlowRow(
                label: 'Rental period',
                value:
                    '${shortDate(widget.booking.moveIn)} – ${shortDate(widget.booking.moveOut)}',
              ),
            ],
          ),
          const _NoticeCard(
            title: 'Please do not close this screen',
            message: 'Keep HMS open while we confirm your payment.',
          ),
        ],
      ),
    );
  }
}

class FailedPaymentScreen extends StatelessWidget {
  const FailedPaymentScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const HmsAppBar(title: 'Payment not completed'),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const FlowIconBadge(icon: Icons.error_outline, color: Colors.red),
          const SizedBox(height: 20),
          const Text(
            'Payment not completed',
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 25,
              color: Colors.red,
              fontWeight: FontWeight.w800,
            ),
          ),
          const SizedBox(height: 12),
          const Text(
            'The Airtel Money request was not approved. No booking has been confirmed.',
            textAlign: TextAlign.center,
            style: TextStyle(color: grayText),
          ),
          const SizedBox(height: 24),
          const FlowCard(
            title: 'Payment details',
            children: [
              FlowRow(label: 'Payment amount', value: 'K1,450'),
              FlowRow(label: 'Payment method', value: 'Airtel Money'),
              FlowRow(label: 'Mobile number', value: '+260 97 123 4567'),
            ],
          ),
          const SizedBox(height: 24),
          PrimaryFlowButton(
            label: 'Retry payment',
            onPressed: () =>
                Navigator.pushReplacementNamed(context, Routes.processing),
          ),
          const SizedBox(height: 10),
          OutlinedButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Change payment method'),
          ),
        ],
      ),
    );
  }
}

class BookingDetailScreen extends StatelessWidget {
  const BookingDetailScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const HmsAppBar(title: 'Booking details'),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Wrap(
            spacing: 8,
            children: [
              Chip(label: Text('Confirmed')),
              Chip(label: Text('Payment received')),
            ],
          ),
          const SizedBox(height: 8),
          const Text('US-261201-0842', style: TextStyle(color: grayText)),
          const SizedBox(height: 16),
          _FlowHouseHeader(
            booking: CatalogViewModel.of(context).defaultBooking,
          ),
          const FlowCard(
            title: 'Your stay',
            children: [
              FlowRow(label: 'Move-in', value: '01 Dec 2026'),
              FlowRow(label: 'Move-out', value: '31 Dec 2026'),
              FlowRow(label: 'Rental period', value: 'Monthly'),
              FlowRow(label: 'Guest', value: 'Bruce Mainza'),
            ],
          ),
          const FlowCard(
            title: 'Payment details',
            children: [
              FlowRow(label: 'Rent · December 2026', value: 'K1,200'),
              FlowRow(label: 'Deposit', value: 'K250'),
              FlowRow(
                label: 'Total paid',
                value: 'K1,450',
                valueColor: mintGreen,
              ),
            ],
          ),
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: () => Navigator.pushNamed(context, Routes.receipt),
                  child: const Text('View receipt'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: OutlinedButton(
                  onPressed: () =>
                      Navigator.pushNamed(context, Routes.customerCare),
                  child: const Text('Get help'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class OfflineScreen extends StatelessWidget {
  const OfflineScreen({super.key});

  @override
  Widget build(BuildContext context) => _StateScreen(
    title: 'No connection',
    icon: Icons.wifi_off_outlined,
    heading: 'You’re offline',
    message:
        'Check your mobile data or Wi-Fi connection. We’ll help you find your next home when you’re back online.',
    button: 'Retry',
    onPressed: () => Navigator.pop(context),
  );
}

class ErrorStateScreen extends StatelessWidget {
  const ErrorStateScreen({super.key});

  @override
  Widget build(BuildContext context) => _StateScreen(
    title: 'Something went wrong',
    icon: Icons.error_outline,
    heading: 'Something went wrong',
    message: 'We couldn’t load this page. Please try again in a moment.',
    button: 'Try again',
    onPressed: () => Navigator.pop(context),
  );
}

class _StateScreen extends StatelessWidget {
  const _StateScreen({
    required this.title,
    required this.icon,
    required this.heading,
    required this.message,
    required this.button,
    required this.onPressed,
  });
  final String title;
  final IconData icon;
  final String heading;
  final String message;
  final String button;
  final VoidCallback onPressed;
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: HmsAppBar(title: title),
    body: Padding(
      padding: const EdgeInsets.all(16),
      child: Column(
        children: [
          const SizedBox(height: 50),
          FlowIconBadge(icon: icon),
          const SizedBox(height: 22),
          Text(
            heading,
            style: const TextStyle(fontSize: 25, fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 12),
          Text(
            message,
            textAlign: TextAlign.center,
            style: const TextStyle(color: grayText),
          ),
          const SizedBox(height: 24),
          PrimaryFlowButton(label: button, onPressed: onPressed),
        ],
      ),
    ),
  );
}

class _FlowHouseHeader extends StatelessWidget {
  const _FlowHouseHeader({required this.booking});
  final Booking booking;
  @override
  Widget build(BuildContext context) => Row(
    children: [
      ClipRRect(
        borderRadius: BorderRadius.circular(12),
        child: ListingImage(booking.house.imageUrl, width: 94, height: 78),
      ),
      const SizedBox(width: 12),
      Expanded(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              booking.house.name,
              style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 17),
            ),
            Text(
              '${booking.room.type} · ${booking.house.location}',
              style: const TextStyle(color: grayText),
            ),
            Text(
              '${kwacha(booking.room.rent)}/m',
              style: const TextStyle(
                color: mintGreen,
                fontWeight: FontWeight.w800,
                fontSize: 16,
              ),
            ),
          ],
        ),
      ),
    ],
  );
}

class FlowCard extends StatelessWidget {
  const FlowCard({super.key, required this.title, required this.children});
  final String title;
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Container(
    margin: const EdgeInsets.only(bottom: 16),
    padding: const EdgeInsets.all(16),
    decoration: BoxDecoration(
      border: Border.all(color: borderGray),
      borderRadius: BorderRadius.circular(12),
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          title,
          style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
        ),
        const SizedBox(height: 10),
        ...children,
      ],
    ),
  );
}

class FlowRow extends StatelessWidget {
  const FlowRow({
    super.key,
    required this.label,
    required this.value,
    this.valueColor = Colors.black,
  });
  final String label;
  final String value;
  final Color valueColor;
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 5),
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          child: Text(label, style: const TextStyle(color: grayText)),
        ),
        const SizedBox(width: 12),
        // A long value wraps within its half of the row instead of
        // overflowing.
        Flexible(
          child: Text(
            value,
            textAlign: TextAlign.end,
            style: TextStyle(fontWeight: FontWeight.w700, color: valueColor),
          ),
        ),
      ],
    ),
  );
}

class _NoticeCard extends StatelessWidget {
  const _NoticeCard({required this.title, required this.message});
  final String title;
  final String message;
  @override
  Widget build(BuildContext context) => Container(
    margin: const EdgeInsets.only(bottom: 16),
    padding: const EdgeInsets.all(14),
    decoration: BoxDecoration(
      color: brandTint,
      borderRadius: BorderRadius.circular(12),
    ),
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
        const SizedBox(height: 6),
        Text(message, style: const TextStyle(color: grayText)),
      ],
    ),
  );
}

class FlowIconBadge extends StatelessWidget {
  const FlowIconBadge({
    super.key,
    required this.icon,
    this.color = brandPrimary,
  });
  final IconData icon;
  final Color color;
  @override
  Widget build(BuildContext context) => Center(
    child: Container(
      width: 88,
      height: 88,
      decoration: const BoxDecoration(color: brandTint, shape: BoxShape.circle),
      child: Icon(icon, size: 44, color: color),
    ),
  );
}

class PrimaryFlowButton extends StatelessWidget {
  const PrimaryFlowButton({
    super.key,
    required this.label,
    required this.onPressed,
  });
  final String label;
  final VoidCallback onPressed;
  @override
  Widget build(BuildContext context) => SizedBox(
    width: double.infinity,
    child: ElevatedButton(onPressed: onPressed, child: Text(label)),
  );
}

class _ProviderTile extends StatelessWidget {
  const _ProviderTile({
    required this.label,
    required this.selected,
    required this.onTap,
  });
  final String label;
  final bool selected;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => GestureDetector(
    onTap: onTap,
    child: Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: selected ? brandTint : Colors.white,
        border: Border.all(color: selected ? brandPrimary : borderGray),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        children: [
          Icon(
            selected ? Icons.radio_button_checked : Icons.radio_button_off,
            color: selected ? brandPrimary : grayText,
          ),
          const SizedBox(width: 10),
          Text(
            label,
            style: TextStyle(
              fontWeight: selected ? FontWeight.w800 : FontWeight.w400,
            ),
          ),
        ],
      ),
    ),
  );
}
