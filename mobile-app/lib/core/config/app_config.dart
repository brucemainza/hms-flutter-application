import 'package:flutter/foundation.dart';

/// Where the app is running.
enum AppEnvironment {
  dev,
  staging,
  prod;

  static AppEnvironment parse(String value) => switch (value.toLowerCase()) {
    'dev' || 'development' || '' => AppEnvironment.dev,
    'staging' => AppEnvironment.staging,
    'prod' || 'production' => AppEnvironment.prod,
    _ => throw FormatException('Unknown HMS_ENV "$value"'),
  };
}

/// Parts of the app that are switched on or off at build time.
///
/// Each flag guards something that is not ready for real users yet, so all
/// of them are off in production builds.
@immutable
class FeatureFlags {
  const FeatureFlags({
    required this.cardPayments,
    required this.market,
    required this.devTools,
  });

  /// Paying by card. There is no card processor yet, so the card payment is
  /// only simulated.
  final bool cardPayments;

  /// The services Market. Its listings are sample data until a backend
  /// exists.
  final bool market;

  /// Developer-only screens, such as the Lenco payment test page.
  final bool devTools;

  static const allOn = FeatureFlags(
    cardPayments: true,
    market: true,
    devTools: true,
  );

  static const allOff = FeatureFlags(
    cardPayments: false,
    market: false,
    devTools: false,
  );

  bool get anyOn => cardPayments || market || devTools;
}

/// Build-time settings, read from `--dart-define` or
/// `--dart-define-from-file=config/<env>.json`.
///
/// | Key | Meaning | Default |
/// | --- | --- | --- |
/// | `HMS_ENV` | `dev`, `staging` or `prod` | `dev` |
/// | `HMS_API_BASE_URL` | The HMS API, ending in `/api` | Android emulator host |
/// | `HMS_FLAG_CARD_PAYMENTS` | `true` or `false` | on, except in prod |
/// | `HMS_FLAG_MARKET` | `true` or `false` | on, except in prod |
/// | `HMS_FLAG_DEV_TOOLS` | `true` or `false` | on, except in prod |
@immutable
class AppConfig {
  const AppConfig({
    required this.environment,
    required this.apiBaseUrl,
    required this.flags,
  });

  /// The settings this build was compiled with.
  factory AppConfig.fromEnvironment() {
    final environment = AppEnvironment.parse(
      const String.fromEnvironment('HMS_ENV'),
    );
    final demo = environment != AppEnvironment.prod;
    return AppConfig(
      environment: environment,
      apiBaseUrl: const String.fromEnvironment(
        'HMS_API_BASE_URL',
        // The host computer, as seen from the Android emulator.
        defaultValue: 'http://10.0.2.2:4000/api',
      ),
      flags: FeatureFlags(
        cardPayments: _flag(
          const String.fromEnvironment('HMS_FLAG_CARD_PAYMENTS'),
          orElse: demo,
        ),
        market: _flag(
          const String.fromEnvironment('HMS_FLAG_MARKET'),
          orElse: demo,
        ),
        devTools: _flag(
          const String.fromEnvironment('HMS_FLAG_DEV_TOOLS'),
          orElse: demo,
        ),
      ),
    );
  }

  final AppEnvironment environment;

  /// The HMS API, for example `https://api.hms.example/api`. Paths are
  /// appended to it, so it has no trailing slash.
  final String apiBaseUrl;
  final FeatureFlags flags;

  bool get isProduction => environment == AppEnvironment.prod;

  /// What is wrong with these settings for this environment, if anything.
  List<String> get problems => [
    if (Uri.tryParse(apiBaseUrl)?.hasScheme != true)
      'HMS_API_BASE_URL "$apiBaseUrl" is not a full URL',
    if (apiBaseUrl.endsWith('/')) 'HMS_API_BASE_URL must not end with "/"',
    if (isProduction && !apiBaseUrl.startsWith('https://'))
      'Production must call the API over https',
    if (isProduction && flags.anyOn)
      'Production must not enable demo features ($flags)',
  ];

  /// Stops the app from starting with unsafe settings.
  void validate() {
    final found = problems;
    if (found.isNotEmpty) {
      throw StateError('Invalid build configuration: ${found.join('; ')}');
    }
  }

  static bool _flag(String raw, {required bool orElse}) =>
      switch (raw.toLowerCase()) {
        '' => orElse,
        'true' || '1' || 'yes' => true,
        'false' || '0' || 'no' => false,
        _ => throw FormatException('Feature flags must be true or false: $raw'),
      };

  @override
  String toString() =>
      'AppConfig(${environment.name}, $apiBaseUrl, '
      'cardPayments: ${flags.cardPayments}, market: ${flags.market}, '
      'devTools: ${flags.devTools})';
}
