import 'package:hms/core/errors/result.dart';
import 'package:hms/features/booking/domain/payment_options.dart';
import 'package:hms/features/booking/domain/payment_session.dart';

/// Starts and checks mobile money payments.
abstract interface class PaymentRepository {
  /// Asks [operator] to collect [amount] kwacha from [phone].
  ///
  /// [description] says what is being paid for, e.g. the room type.
  Future<Result<PaymentSession>> requestMobileMoney({
    required int amount,
    required String phone,
    required MobileMoneyOperator operator,
    required String description,
  });

  /// The latest status of the payment with [reference].
  Future<Result<PaymentSession>> check(String reference);
}
