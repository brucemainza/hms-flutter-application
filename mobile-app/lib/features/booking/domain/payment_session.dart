import 'package:flutter/foundation.dart';

/// Where a payment stands, as reported by the payment provider.
enum PaymentStatus {
  /// Created; the provider has not reached the payer yet.
  pending,

  /// Waiting for the payer to approve the request on their phone.
  payOffline,

  /// The provider needs a one-time code from the payer.
  otpRequired,

  /// The money has been collected.
  successful,

  /// The payer declined, or the payment could not be completed.
  failed,

  /// A status this version of the app does not know.
  unknown;

  /// No further change is expected.
  bool get isFinal => this == successful || this == failed;

  /// The status in plain words.
  String get label => switch (this) {
    pending => 'Pending',
    payOffline => 'Waiting for you to approve it on your phone',
    otpRequired => 'Waiting for a one-time code',
    successful => 'Paid',
    failed => 'Not paid',
    unknown => 'Unknown',
  };

  static PaymentStatus parse(String? value) => switch (value) {
    'pending' => pending,
    'pay-offline' => payOffline,
    'otp-required' => otpRequired,
    'successful' => successful,
    'failed' => failed,
    _ => unknown,
  };
}

/// A mobile money payment that has been started.
@immutable
class PaymentSession {
  const PaymentSession({
    required this.reference,
    required this.status,
    required this.message,
    required this.amount,
    required this.currency,
    this.providerReference,
  });

  /// The HMS reference, used to check the payment later.
  final String reference;
  final PaymentStatus status;

  /// The provider's explanation, if any.
  final String message;

  /// The amount as the provider reports it, e.g. "1450.00".
  final String amount;
  final String currency;

  /// The payment provider's own reference, for support queries.
  final String? providerReference;

  @override
  String toString() => 'PaymentSession($reference, ${status.name})';
}
