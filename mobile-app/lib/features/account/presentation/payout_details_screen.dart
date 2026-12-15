import 'package:flutter/material.dart';
import 'package:hms/shared/widgets/placeholder_page.dart';

class PayoutDetailsScreen extends StatelessWidget {
  const PayoutDetailsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const PlaceholderPage(
      title: 'Payout details',
      icon: Icons.account_balance_wallet_outlined,
      message:
          'Lenco Pay settlement account\nBank: Zanaco\nStatus: Server managed',
    );
  }
}
