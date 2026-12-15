import 'dart:async';

import 'package:url_launcher/url_launcher.dart';

enum ContactMethod { call, whatsApp, sms }

/// Opens the phone, WhatsApp or messaging app for a number.
class ContactService {
  const ContactService();

  Future<bool> open(
    ContactMethod method,
    String phone, {
    String message = '',
  }) async {
    final digits = phone.replaceAll(RegExp(r'\D'), '');
    if (digits.isEmpty) return false;
    // WhatsApp needs the country code; local numbers start with 0.
    final international = digits.startsWith('0')
        ? '260${digits.substring(1)}'
        : digits;
    final uri = switch (method) {
      ContactMethod.call => Uri(scheme: 'tel', path: digits),
      ContactMethod.sms => Uri.parse(
        'sms:$digits?body=${Uri.encodeComponent(message)}',
      ),
      ContactMethod.whatsApp => Uri.parse(
        'https://wa.me/$international?text=${Uri.encodeComponent(message)}',
      ),
    };
    try {
      return await launchUrl(uri, mode: LaunchMode.externalApplication);
    } on Object {
      return false;
    }
  }
}
