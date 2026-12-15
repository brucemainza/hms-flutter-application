import 'dart:async';
import 'dart:convert';

import 'package:hms/core/errors/app_failure.dart';
import 'package:hms/core/errors/result.dart';
import 'package:http/http.dart' as http;
import 'package:logging/logging.dart';

/// Returns the signed-in user's access token, or null when signed out.
typedef AccessTokenProvider = Future<String?> Function();

/// JSON returned by the API.
typedef JsonMap = Map<String, Object?>;

/// The one way the app talks to the HMS API.
///
/// - Joins [baseUrl] and the request path.
/// - Sends and reads JSON.
/// - Adds the `Authorization` header from [accessToken].
/// - Gives up after [timeout].
/// - Turns every kind of failure into an [AppFailure] inside a [Result], so
///   no exception escapes to the screens.
///
/// A 401 answer also calls [onUnauthorized], so the session can end.
///
/// Create one for the whole app and [close] it when the app ends: the
/// underlying [http.Client] keeps connections open for reuse.
class ApiClient {
  ApiClient({
    required this._baseUrl,
    required http.Client httpClient,
    this._accessToken,
    this.onUnauthorized,
    this.timeout = const Duration(seconds: 20),
  }) : _http = httpClient;

  static final _log = Logger('ApiClient');

  final String _baseUrl;
  final http.Client _http;
  final AccessTokenProvider? _accessToken;

  /// Called when the server says the session is no longer valid.
  final void Function()? onUnauthorized;
  final Duration timeout;

  Future<Result<JsonMap>> get(String path) => _send('GET', path);

  Future<Result<JsonMap>> post(String path, {JsonMap? body}) =>
      _send('POST', path, body: body);

  void close() => _http.close();

  Future<Result<JsonMap>> _send(String method, String path, {JsonMap? body}) {
    assert(path.startsWith('/'), 'API paths start with "/": $path');
    return _guard(method, path, () async {
      final request = http.Request(method, Uri.parse('$_baseUrl$path'))
        ..headers['Accept'] = 'application/json';
      if (body != null) {
        request.headers['Content-Type'] = 'application/json';
        request.body = jsonEncode(body);
      }
      final token = await _accessToken?.call();
      if (token != null && token.isNotEmpty) {
        request.headers['Authorization'] = 'Bearer $token';
      }
      final streamed = await _http.send(request).timeout(timeout);
      final response = await http.Response.fromStream(
        streamed,
      ).timeout(timeout);
      return _read(response);
    });
  }

  Future<Result<JsonMap>> _guard(
    String method,
    String path,
    Future<Result<JsonMap>> Function() run,
  ) async {
    try {
      return await run();
    } on TimeoutException catch (error) {
      _log.warning('$method $path timed out', error);
      return Err(TimeoutFailure(cause: error));
    } on http.ClientException catch (error) {
      // Also covers SocketException on mobile and fetch errors on the web.
      _log.warning('$method $path could not connect', error);
      return Err(NetworkFailure(cause: error));
    } on Object catch (error, stack) {
      _log.severe('$method $path failed unexpectedly', error, stack);
      return Err(UnknownFailure(cause: error));
    }
  }

  Result<JsonMap> _read(http.Response response) {
    final status = response.statusCode;
    final JsonMap? json;
    try {
      json = _decode(response.body);
    } on FormatException catch (error) {
      _log.warning('Answer is not JSON (HTTP $status)', error);
      return Err(
        status >= 200 && status < 300
            ? ParseFailure(cause: error)
            : ServerFailure(status, _defaultMessage(status), cause: error),
      );
    }

    if (status >= 200 && status < 300) return Ok(json ?? const {});

    if (status == 401) {
      onUnauthorized?.call();
      return Err(UnauthorizedFailure(cause: 'HTTP 401'));
    }
    final serverMessage = json?['message'];
    return Err(
      ServerFailure(
        status,
        serverMessage is String && serverMessage.trim().isNotEmpty
            ? serverMessage
            : _defaultMessage(status),
        cause: 'HTTP $status',
      ),
    );
  }

  /// The body as a JSON object; null when it is empty.
  static JsonMap? _decode(String body) {
    if (body.trim().isEmpty) return null;
    final decoded = jsonDecode(body);
    if (decoded is Map<String, Object?>) return decoded;
    throw const FormatException('Expected a JSON object');
  }

  static String _defaultMessage(int status) => switch (status) {
    403 => 'You do not have permission to do that.',
    404 => 'We could not find what you were looking for.',
    408 || 504 => 'The server is taking too long to answer. Please try again.',
    429 => 'Too many requests. Please wait a moment and try again.',
    >= 500 => 'Our server had a problem. Please try again shortly.',
    _ => 'Something went wrong. Please try again.',
  };
}
