import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:logging/logging.dart';

/// Records errors so they can be investigated later.
///
/// The app only logs them for now. A crash-reporting service such as Sentry
/// or Firebase Crashlytics plugs in as another implementation, with no
/// change to the code that reports errors.
abstract interface class CrashReporter {
  void recordError(
    Object error,
    StackTrace? stack, {
    required bool fatal,
    String? reason,
  });
}

/// A [CrashReporter] that writes errors to the log.
class LoggingCrashReporter implements CrashReporter {
  LoggingCrashReporter();

  static final _log = Logger('CrashReporter');

  @override
  void recordError(
    Object error,
    StackTrace? stack, {
    required bool fatal,
    String? reason,
  }) {
    _log.severe(
      '${fatal ? 'Uncaught' : 'Caught'} error${reason == null ? '' : ': $reason'}',
      error,
      stack,
    );
  }
}

StreamSubscription<LogRecord>? _printer;

/// Sends log records to the console in debug and profile builds.
///
/// Each class logs through its own `Logger('ClassName')`. Release builds
/// keep only warnings and above, and print nothing.
void configureLogging() {
  Logger.root.level = kReleaseMode ? Level.WARNING : Level.ALL;
  unawaited(_printer?.cancel());
  _printer = kReleaseMode
      ? null
      : Logger.root.onRecord.listen((record) {
          final error = record.error == null ? '' : ' — ${record.error}';
          debugPrint(
            '[${record.level.name}] ${record.loggerName}: '
            '${record.message}$error',
          );
          if (record.stackTrace != null && record.level >= Level.SEVERE) {
            debugPrint(record.stackTrace.toString());
          }
        });
}

/// Sends every uncaught Flutter and platform error to [reporter].
void installErrorHandlers(CrashReporter reporter) {
  FlutterError.onError = (details) {
    FlutterError.presentError(details);
    reporter.recordError(
      details.exception,
      details.stack,
      fatal: false,
      reason: details.context?.toDescription(),
    );
  };
  PlatformDispatcher.instance.onError = (error, stack) {
    reporter.recordError(error, stack, fatal: true);
    return true;
  };
}
