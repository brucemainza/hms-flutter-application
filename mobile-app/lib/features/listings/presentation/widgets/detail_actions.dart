import 'dart:async';

import 'package:flutter/material.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/services/contact_service.dart';
import 'package:hms/core/utils/ui_feedback.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:hms/features/listings/presentation/catalog_viewmodel.dart';
import 'package:hms/features/listings/presentation/contact_viewmodel.dart';

/// The bottom actions of a listing, which depend on what is being offered.
/// Sales only offer contact; payment is only available for rentals.
class ListingActionBar extends StatelessWidget {
  const ListingActionBar({super.key, required this.house});

  final House house;

  static const _label = TextStyle(fontSize: 16, fontWeight: FontWeight.w800);

  Future<void> _contact(BuildContext context, ContactMethod method) async {
    final problem = await const ContactViewModel().contact(method, house);
    if (problem != null && context.mounted) showSnack(context, problem);
  }

  void _showContactOptions(BuildContext context) {
    unawaited(
      showModalBottomSheet<void>(
        context: context,
        showDragHandle: true,
        backgroundColor: Colors.white,
        builder: (sheetContext) => SafeArea(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ListTile(
                title: Text(
                  house.contactName,
                  style: const TextStyle(fontWeight: FontWeight.w800),
                ),
                subtitle: Text(house.contactPhone),
              ),
              for (final (method, icon, label) in const [
                (ContactMethod.call, Icons.call_outlined, 'Call'),
                (ContactMethod.whatsApp, Icons.chat_outlined, 'WhatsApp'),
                (ContactMethod.sms, Icons.sms_outlined, 'Send SMS'),
              ])
                ListTile(
                  leading: Icon(icon, color: brandPrimary),
                  title: Text(label),
                  onTap: () {
                    Navigator.pop(sheetContext);
                    unawaited(_contact(context, method));
                  },
                ),
            ],
          ),
        ),
      ),
    );
  }

  List<Widget> _actions(BuildContext context) {
    if (house.isMine) {
      return [
        _primary(
          'Manage my properties',
          () => Navigator.pushNamedAndRemoveUntil(
            context,
            Routes.myListings,
            ModalRoute.withName(Routes.home),
          ),
        ),
      ];
    }
    return switch (house.type) {
      ListingType.sale => [
        _secondary('WhatsApp', () => _contact(context, ContactMethod.whatsApp)),
        _primary('Contact seller', () => _showContactOptions(context)),
      ],
      ListingType.rental => [
        _secondary('Contact owner', () => _showContactOptions(context)),
        _primary(
          'Rent now',
          () => Navigator.pushNamed(
            context,
            Routes.bookingCalendar,
            arguments: CatalogViewModel.of(context).rentalBooking(house),
          ),
        ),
      ],
      ListingType.boardingHouse => [
        _secondary('Enquire', () => _showContactOptions(context)),
        _primary(
          'View Rooms',
          () => Navigator.pushNamed(context, Routes.roomList, arguments: house),
        ),
      ],
    };
  }

  Widget _primary(String label, VoidCallback onPressed) => ElevatedButton(
    style: ElevatedButton.styleFrom(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    ),
    onPressed: onPressed,
    child: Text(label, style: _label),
  );

  Widget _secondary(String label, VoidCallback onPressed) => OutlinedButton(
    style: OutlinedButton.styleFrom(
      minimumSize: const Size.fromHeight(52),
      side: const BorderSide(color: brandPrimary, width: 2),
      foregroundColor: brandPrimary,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    ),
    onPressed: onPressed,
    child: Text(label, style: _label),
  );

  @override
  Widget build(BuildContext context) {
    final actions = _actions(context);
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.08),
            blurRadius: 20,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: 80,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            child: Row(
              children: [
                for (final (index, action) in actions.indexed) ...[
                  if (index > 0) const SizedBox(width: 12),
                  Expanded(child: action),
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }
}
