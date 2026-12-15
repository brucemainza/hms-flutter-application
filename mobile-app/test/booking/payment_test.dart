import 'dart:collection';
import 'dart:convert';

import 'package:clock/clock.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/core/errors/app_failure.dart';
import 'package:hms/core/errors/result.dart';
import 'package:hms/core/network/api_client.dart';
import 'package:hms/features/booking/data/lenco_payment_repository.dart';
import 'package:hms/features/booking/domain/payment_options.dart';
import 'package:hms/features/booking/domain/payment_repository.dart';
import 'package:hms/features/booking/domain/payment_session.dart';
import 'package:hms/features/booking/presentation/booking_viewmodel.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

LencoPaymentRepository lencoAnswering(MockClientHandler handler) =>
    LencoPaymentRepository(
      ApiClient(
        baseUrl: 'https://api.test/api',
        httpClient: MockClient(handler),
      ),
    );

http.Response json(Object body, [int status = 200]) =>
    http.Response(jsonEncode(body), status);

Map<String, Object?> answer(String status, {String reference = 'HMS-1'}) => {
  'message': 'Approve the payment on your phone',
  'data': {
    'reference': reference,
    'status': status,
    'amount': '1450.00',
    'currency': 'ZMW',
    'lencoReference': 'LEN-9',
  },
};

PaymentSession session(PaymentStatus status) => PaymentSession(
  reference: 'HMS-1',
  status: status,
  message: '',
  amount: '1450.00',
  currency: 'ZMW',
);

/// Answers each payment call with the next scripted result.
class ScriptedPayments implements PaymentRepository {
  ScriptedPayments(Iterable<Result<PaymentSession>> answers)
    : _answers = Queue.of(answers);

  final Queue<Result<PaymentSession>> _answers;
  final checked = <String>[];
  var requests = 0;

  @override
  Future<Result<PaymentSession>> requestMobileMoney({
    required int amount,
    required String phone,
    required MobileMoneyOperator operator,
    required String description,
  }) async {
    requests++;
    return _answers.removeFirst();
  }

  @override
  Future<Result<PaymentSession>> check(String reference) async {
    checked.add(reference);
    return _answers.removeFirst();
  }
}

void main() {
  group('PaymentStatus', () {
    test('reads every Lenco status, and anything else as unknown', () {
      expect(PaymentStatus.parse('pending'), PaymentStatus.pending);
      expect(PaymentStatus.parse('pay-offline'), PaymentStatus.payOffline);
      expect(PaymentStatus.parse('otp-required'), PaymentStatus.otpRequired);
      expect(PaymentStatus.parse('successful'), PaymentStatus.successful);
      expect(PaymentStatus.parse('failed'), PaymentStatus.failed);
      expect(PaymentStatus.parse('refunded'), PaymentStatus.unknown);
      expect(PaymentStatus.parse(null), PaymentStatus.unknown);
    });

    test('only success and failure are final', () {
      expect(PaymentStatus.values.where((status) => status.isFinal), [
        PaymentStatus.successful,
        PaymentStatus.failed,
      ]);
    });
  });

  group('LencoPaymentRepository', () {
    test('asks the backend for a mobile money payment', () async {
      late http.Request sent;
      final payments = lencoAnswering((request) async {
        sent = request;
        return json(answer('pay-offline'), 201);
      });

      final result = await payments.requestMobileMoney(
        amount: 1450,
        phone: '0971234567',
        operator: MobileMoneyOperator.mtn,
        description: 'Single room',
      );

      expect(sent.method, 'POST');
      expect(
        sent.url.toString(),
        'https://api.test/api/payments/lenco/mobile-money',
      );
      expect(jsonDecode(sent.body), {
        'amount': 1450,
        'currency': 'ZMW',
        'phone': '0971234567',
        'operator': 'mtn',
        'roomType': 'Single room',
      });
      final started = result.valueOrNull!;
      expect(started.reference, 'HMS-1');
      expect(started.status, PaymentStatus.payOffline);
      expect(started.providerReference, 'LEN-9');
    });

    test('checks a payment by its encoded reference', () async {
      late Uri asked;
      final payments = lencoAnswering((request) async {
        asked = request.url;
        return json(answer('successful', reference: 'HMS 1/2'));
      });

      final result = await payments.check('HMS 1/2');

      expect(asked.path, '/api/payments/lenco/HMS%201%2F2');
      expect(result.valueOrNull?.status, PaymentStatus.successful);
    });

    test('an answer without a payment is a parse failure', () async {
      final payments = lencoAnswering((_) async => json({'message': 'ok'}));

      final result = await payments.check('HMS-1');

      expect(result.failureOrNull, isA<ParseFailure>());
    });

    test('an answer without a reference is a parse failure', () async {
      final payments = lencoAnswering(
        (_) async => json({
          'data': {'status': 'pending'},
        }),
      );

      final result = await payments.check('HMS-1');

      expect(result.failureOrNull, isA<ParseFailure>());
    });

    test('a server error keeps its status code', () async {
      final payments = lencoAnswering(
        (_) async => json({'message': 'Lenco is unavailable'}, 502),
      );

      final result = await payments.check('HMS-1');

      expect(
        result.failureOrNull,
        isA<ServerFailure>().having((f) => f.statusCode, 'statusCode', 502),
      );
    });
  });

  group('BookingViewModel', () {
    final clock = Clock.fixed(DateTime(2026, 12, 8, 21, 30));

    BookingViewModel bookingWith(ScriptedPayments payments) =>
        BookingViewModel(payments: payments, clock: clock)
          ..setPhone('0971234567');

    test('offers moving in a week from today', () {
      final viewModel = bookingWith(ScriptedPayments([]));
      expect(viewModel.moveInDate, DateTime(2026, 12, 15));
      viewModel.dispose();
    });

    test('waits for approval, then reports the payment collected', () async {
      final payments = ScriptedPayments([
        Ok(session(PaymentStatus.payOffline)),
        Ok(session(PaymentStatus.successful)),
      ]);
      final viewModel = bookingWith(payments);

      expect(await viewModel.pay(amount: 1450, roomType: 'Single'), isFalse);
      expect(viewModel.session?.status, PaymentStatus.payOffline);
      expect(viewModel.error, isNull);
      expect(viewModel.processing, isFalse);

      expect(await viewModel.verifyPayment(), isTrue);
      expect(payments.checked, ['HMS-1']);
      viewModel.dispose();
    });

    test('a declined payment explains that nothing was taken', () async {
      final viewModel = bookingWith(
        ScriptedPayments([Ok(session(PaymentStatus.failed))]),
      );

      expect(await viewModel.pay(amount: 1450, roomType: 'Single'), isFalse);
      expect(viewModel.error, contains('No money was taken'));
      viewModel.dispose();
    });

    test('a connection problem shows a message the user can act on', () async {
      final viewModel = bookingWith(
        ScriptedPayments([const Err(NetworkFailure(cause: 'socket closed'))]),
      );

      expect(await viewModel.pay(amount: 1450, roomType: 'Single'), isFalse);
      expect(viewModel.error, const NetworkFailure().message);
      expect(viewModel.error, isNot(contains('socket')));
      viewModel.dispose();
    });

    test('there is nothing to verify before paying', () async {
      final payments = ScriptedPayments([]);
      final viewModel = bookingWith(payments);

      expect(await viewModel.verifyPayment(), isFalse);
      expect(payments.checked, isEmpty);
      viewModel.dispose();
    });

    test('retries stop after the limit', () async {
      final payments = ScriptedPayments([
        for (var i = 0; i < BookingViewModel.maxRetries; i++)
          const Err(NetworkFailure()),
      ]);
      final viewModel = bookingWith(payments);

      for (var i = 0; i < BookingViewModel.maxRetries; i++) {
        await viewModel.retryPayment(amount: 1450, roomType: 'Single');
      }
      expect(payments.requests, BookingViewModel.maxRetries);

      expect(
        await viewModel.retryPayment(amount: 1450, roomType: 'Single'),
        isFalse,
      );
      expect(payments.requests, BookingViewModel.maxRetries);
      expect(viewModel.error, contains('Too many attempts'));
      viewModel.dispose();
    });
  });
}
