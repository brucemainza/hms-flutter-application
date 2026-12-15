import 'package:hms/core/errors/app_failure.dart';

/// The outcome of an operation that can fail: an [Ok] value or an [Err]
/// failure.
///
/// Repositories return a [Result] instead of throwing, so every caller has
/// to decide what to do about failure. Use a `switch` to handle both:
///
/// ```dart
/// switch (await repository.load()) {
///   case Ok(:final value): show(value);
///   case Err(:final failure): showError(failure.message);
/// }
/// ```
sealed class Result<T> {
  const Result();

  const factory Result.ok(T value) = Ok<T>;
  const factory Result.err(AppFailure failure) = Err<T>;

  bool get isOk => this is Ok<T>;

  /// The value, or null on failure.
  T? get valueOrNull => switch (this) {
    Ok(:final value) => value,
    Err() => null,
  };

  /// The failure, or null on success.
  AppFailure? get failureOrNull => switch (this) {
    Ok() => null,
    Err(:final failure) => failure,
  };

  /// A result with the value changed by [transform]; failures pass through.
  Result<R> map<R>(R Function(T value) transform) => switch (this) {
    Ok(:final value) => Ok(transform(value)),
    Err(:final failure) => Err(failure),
  };
}

final class Ok<T> extends Result<T> {
  const Ok(this.value);

  final T value;

  @override
  String toString() => 'Ok($value)';
}

final class Err<T> extends Result<T> {
  const Err(this.failure);

  final AppFailure failure;

  @override
  String toString() => 'Err($failure)';
}
