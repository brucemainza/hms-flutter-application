part of '../main.dart';

class EnquireViewModel {
  const EnquireViewModel();

  String get initialMessage => 'Hi, is this room still available?';

  List<String> get quickQuestions => const [
    'Is this available?',
    'Can I visit?',
    'Is water included?',
  ];

  /// Returns the feedback to show after trying to send [message].
  String send(String message) {
    if (message.trim().isEmpty) return 'Enter a message first';
    return 'Enquiry sent to the property owner';
  }
}
