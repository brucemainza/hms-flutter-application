import 'dart:async';

import 'package:hms/core/services/contact_service.dart';
import 'package:hms/features/listings/domain/house.dart';

/// Lets a visitor reach the person behind a listing.
class ContactViewModel {
  const ContactViewModel({this.service = const ContactService()});

  final ContactService service;

  /// Returns a message to show if the contact app could not be opened.
  Future<String?> contact(ContactMethod method, House listing) async {
    final opened = await service.open(
      method,
      listing.contactPhone,
      message: 'Hi, I am interested in "${listing.name}" listed on HMS.',
    );
    if (opened) return null;
    return 'Could not open the app. Number: ${listing.contactPhone}';
  }
}
