/// Why an operation failed, with a [message] that is safe to show users.
///
/// The technical detail stays in [cause], which is for logs only. Screens
/// show [message] and never the raw exception text.
sealed class AppFailure implements Exception {
  const AppFailure(this.message, {this.cause});

  /// A short explanation in plain words, ready for a snack bar.
  final String message;

  /// The underlying error, for logging. Never shown to users.
  final Object? cause;

  @override
  String toString() =>
      '$runtimeType: $message${cause == null ? '' : ' (cause: $cause)'}';
}

/// The device could not reach the server.
final class NetworkFailure extends AppFailure {
  const NetworkFailure({super.cause})
    : super('Could not connect. Check your internet connection and try again.');
}

/// The server took too long to answer.
final class TimeoutFailure extends AppFailure {
  const TimeoutFailure({super.cause})
    : super('The server is taking too long to answer. Please try again.');
}

/// The user is not signed in, or their session has expired.
final class UnauthorizedFailure extends AppFailure {
  const UnauthorizedFailure({super.cause})
    : super('Your session has ended. Please log in again.');
}

/// The server answered with an error. [message] is the server's own
/// explanation when it gave one.
final class ServerFailure extends AppFailure {
  const ServerFailure(this.statusCode, super.message, {super.cause});

  final int statusCode;
}

/// The server's answer could not be understood.
final class ParseFailure extends AppFailure {
  const ParseFailure({super.cause})
    : super(
        'Something went wrong reading the server\'s answer. Please try again.',
      );
}

/// Input the user can correct, such as a missing field.
final class ValidationFailure extends AppFailure {
  const ValidationFailure(super.message);
}

/// Anything else.
final class UnknownFailure extends AppFailure {
  const UnknownFailure({super.cause})
    : super('Something went wrong. Please try again.');
}
