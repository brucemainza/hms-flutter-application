import 'dart:async';
import 'dart:convert';

import 'package:flutter_test/flutter_test.dart';
import 'package:hms/core/errors/app_failure.dart';
import 'package:hms/core/errors/result.dart';
import 'package:hms/core/network/api_client.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

ApiClient clientFor(
  MockClientHandler handler, {
  AccessTokenProvider? token,
  void Function()? onUnauthorized,
  Duration timeout = const Duration(seconds: 5),
}) => ApiClient(
  baseUrl: 'https://api.test/api',
  httpClient: MockClient(handler),
  accessToken: token,
  onUnauthorized: onUnauthorized,
  timeout: timeout,
);

http.Response json(Object body, int status) =>
    http.Response(jsonEncode(body), status);

void main() {
  test('joins the base URL and path, and sends JSON with the token', () async {
    late http.Request sent;
    final api = clientFor((request) async {
      sent = request;
      return json({'ok': true}, 200);
    }, token: () async => 'secret-token');

    final result = await api.post('/payments', body: {'amount': 5});

    expect(result, isA<Ok<JsonMap>>());
    expect(result.valueOrNull, {'ok': true});
    expect(sent.method, 'POST');
    expect(sent.url.toString(), 'https://api.test/api/payments');
    expect(sent.headers['Authorization'], 'Bearer secret-token');
    expect(sent.headers['Content-Type'], startsWith('application/json'));
    expect(jsonDecode(sent.body), {'amount': 5});
  });

  test('sends no Authorization header when signed out', () async {
    late http.Request sent;
    final api = clientFor((request) async {
      sent = request;
      return json({}, 200);
    }, token: () async => null);
    await api.get('/health');
    expect(sent.headers.containsKey('Authorization'), isFalse);
  });

  test('an empty successful answer is an empty map', () async {
    final api = clientFor((_) async => http.Response('', 204));
    expect((await api.get('/x')).valueOrNull, isEmpty);
  });

  test('a successful answer that is not JSON is a ParseFailure', () async {
    final api = clientFor((_) async => http.Response('<html>oops</html>', 200));
    expect((await api.get('/x')).failureOrNull, isA<ParseFailure>());
  });

  test('an error answer uses the server message', () async {
    final api = clientFor(
      (_) async => json({'message': 'Phone number already exists'}, 409),
    );
    final failure = (await api.get('/x')).failureOrNull;
    expect(failure, isA<ServerFailure>());
    expect((failure! as ServerFailure).statusCode, 409);
    expect(failure.message, 'Phone number already exists');
  });

  test('an error answer without a message gets a plain one', () async {
    final api = clientFor((_) async => http.Response('Bad Gateway', 502));
    final failure = (await api.get('/x')).failureOrNull;
    expect(failure, isA<ServerFailure>());
    expect(
      failure!.message,
      'Our server had a problem. Please try again shortly.',
    );
  });

  test('401 is an UnauthorizedFailure and ends the session', () async {
    var ended = 0;
    final api = clientFor(
      (_) async => json({'message': 'Unauthorized'}, 401),
      onUnauthorized: () => ended++,
    );
    expect((await api.get('/x')).failureOrNull, isA<UnauthorizedFailure>());
    expect(ended, 1);
  });

  test('no connection is a NetworkFailure', () async {
    final api = clientFor(
      (_) async => throw http.ClientException('Connection refused'),
    );
    final failure = (await api.get('/x')).failureOrNull;
    expect(failure, isA<NetworkFailure>());
    expect(failure!.message, isNot(contains('Connection refused')));
  });

  test('a slow server is a TimeoutFailure', () async {
    final api = clientFor(
      (_) => Completer<http.Response>().future,
      timeout: const Duration(milliseconds: 10),
    );
    expect((await api.get('/x')).failureOrNull, isA<TimeoutFailure>());
  });

  test('an unexpected error is an UnknownFailure, not an exception', () async {
    final api = clientFor((_) async => throw StateError('boom'));
    expect((await api.get('/x')).failureOrNull, isA<UnknownFailure>());
  });
}
