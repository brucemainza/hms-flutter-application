import 'package:clock/clock.dart';
import 'package:hms/core/errors/result.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/booking/domain/payment_options.dart';
import 'package:hms/features/booking/domain/payment_repository.dart';
import 'package:hms/features/booking/domain/payment_session.dart';
import 'package:logging/logging.dart';

final _log = Logger('BookingViewModel');

/// The payment form: method, operator, phone, and the payment itself.
class BookingViewModel extends BaseViewModel {
  BookingViewModel({required this._payments, required Clock clock})
    : _moveInDate = _dateOnly(clock.now()).add(const Duration(days: 7));

  /// How many times a failed payment may be retried.
  static const maxRetries = 3;

  final PaymentRepository _payments;

  DateTime _moveInDate;
  PaymentMethod _paymentMethod = PaymentMethod.mobileMoney;
  MobileMoneyOperator _operator = MobileMoneyOperator.airtel;
  String _phone = '';
  bool _processing = false;
  String? _error;
  PaymentSession? _session;
  int _retryCount = 0;

  DateTime get moveInDate => _moveInDate;
  PaymentMethod get paymentMethod => _paymentMethod;
  MobileMoneyOperator get operator => _operator;
  String get phone => _phone;
  bool get processing => _processing;

  /// A message to show the user, safe for display.
  String? get error => _error;
  PaymentSession? get session => _session;

  void setMoveInDate(DateTime date) {
    if (_moveInDate == date) return;
    _moveInDate = date;
    notify();
  }

  void setPaymentMethod(PaymentMethod method) {
    if (_paymentMethod == method) return;
    _paymentMethod = method;
    _error = null;
    notify();
  }

  void setOperator(MobileMoneyOperator operator) {
    if (_operator == operator) return;
    _operator = operator;
    notify();
  }

  void setPhone(String phone) {
    _phone = phone;
  }

  void clearError() {
    if (_error == null) return;
    _error = null;
    notify();
  }

  /// Starts the payment. True once the money has been collected.
  Future<bool> pay({required int amount, required String roomType}) async {
    if (_paymentMethod == PaymentMethod.card) {
      return _simulateCardPayment();
    }
    return _run(
      () => _payments.requestMobileMoney(
        amount: amount,
        phone: _phone,
        operator: _operator,
        description: roomType,
      ),
    );
  }

  /// Checks a started payment again. True once the money has been collected.
  Future<bool> verifyPayment() async {
    final current = _session;
    if (current == null) return false;
    return _run(() => _payments.check(current.reference));
  }

  /// Starts the payment again, at most [maxRetries] times.
  Future<bool> retryPayment({
    required int amount,
    required String roomType,
  }) async {
    if (_retryCount >= maxRetries) {
      _error = 'Too many attempts. Please try again later.';
      notify();
      return false;
    }
    _retryCount++;
    return pay(amount: amount, roomType: roomType);
  }

  Future<bool> _run(Future<Result<PaymentSession>> Function() request) async {
    _processing = true;
    _error = null;
    notify();

    final result = await request();
    _processing = false;
    switch (result) {
      case Ok(value: final session):
        _session = session;
        if (session.status == PaymentStatus.successful) _retryCount = 0;
        if (session.status == PaymentStatus.failed) {
          _error = 'The payment was not approved. No money was taken.';
        }
      case Err(:final failure):
        _log.warning('Payment request failed', failure);
        _error = failure.message;
    }
    notify();
    return _session?.status == PaymentStatus.successful && result.isOk;
  }

  // Bug B3: card payments are only simulated and always succeed. Phase 5
  // hides them behind the cardPayments feature flag.
  Future<bool> _simulateCardPayment() async {
    _processing = true;
    _error = null;
    notify();

    await Future<void>.delayed(const Duration(seconds: 2));

    _processing = false;
    notify();
    return true;
  }

  static DateTime _dateOnly(DateTime time) =>
      DateTime(time.year, time.month, time.day);
}
