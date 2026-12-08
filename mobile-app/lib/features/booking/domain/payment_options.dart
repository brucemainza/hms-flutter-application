/// How a booking is paid for.
enum PaymentMethod {
  mobileMoney('Mobile money'),
  card('Card');

  const PaymentMethod(this.label);

  final String label;
}

/// Mobile money operators the app can charge.
enum MobileMoneyOperator {
  airtel('Airtel Money', 'airtel'),
  mtn('MTN Money', 'mtn'),
  zamtel('Zamtel Kwacha', 'zamtel');

  const MobileMoneyOperator(this.label, this.code);

  /// The name customers know, e.g. "Airtel Money".
  final String label;

  /// The provider's code for it.
  final String code;
}
