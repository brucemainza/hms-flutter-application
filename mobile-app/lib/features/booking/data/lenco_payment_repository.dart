import 'package:hms/core/errors/app_failure.dart';
import 'package:hms/core/errors/result.dart';
import 'package:hms/core/network/api_client.dart';
import 'package:hms/features/booking/domain/payment_options.dart';
import 'package:hms/features/booking/domain/payment_repository.dart';
import 'package:hms/features/booking/domain/payment_session.dart';

/// Mobile money payments through Lenco, by way of the HMS backend.
///
/// The backend holds the Lenco secret key and calls Lenco; the app never
/// talks to Lenco directly.
class LencoPaymentRepository implements PaymentRepository {
  const LencoPaymentRepository(this._api);

  final ApiClient _api;

  @override
  Future<Result<PaymentSession>> requestMobileMoney({
    required int amount,
    required String phone,
    required MobileMoneyOperator operator,
    required String description,
  }) async {
    final result = await _api.post(
      '/payments/lenco/mobile-money',
      body: {
        'amount': amount,
        'currency': 'ZMW',
        'phone': phone,
        'operator': operator.code,
        'roomType': description,
      },
    );
    return _session(result);
  }

  @override
  Future<Result<PaymentSession>> check(String reference) async {
    final result = await _api.get(
      '/payments/lenco/${Uri.encodeComponent(reference)}',
    );
    return _session(result);
  }

  /// Reads `{message, data: {reference, status, ...}}`.
  static Result<PaymentSession> _session(Result<JsonMap> result) {
    switch (result) {
      case Err(:final failure):
        return Err(failure);
      case Ok(value: final json):
        final data = json['data'];
        if (data is! Map<String, Object?>) {
          return Err(ParseFailure(cause: 'Payment answer has no data: $json'));
        }
        final reference = data['reference'];
        if (reference is! String || reference.isEmpty) {
          return Err(ParseFailure(cause: 'Payment answer has no reference'));
        }
        return Ok(
          PaymentSession(
            reference: reference,
            status: PaymentStatus.parse(data['status'] as String?),
            message: (json['message'] ?? '').toString(),
            amount: (data['amount'] ?? '').toString(),
            currency: (data['currency'] ?? 'ZMW').toString(),
            providerReference: data['lencoReference'] as String?,
          ),
        );
    }
  }
}
