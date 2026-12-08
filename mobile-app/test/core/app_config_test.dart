import 'package:flutter_test/flutter_test.dart';
import 'package:hms/core/config/app_config.dart';

void main() {
  AppConfig config({
    AppEnvironment environment = AppEnvironment.prod,
    String apiBaseUrl = 'https://api.hms.example/api',
    FeatureFlags flags = FeatureFlags.allOff,
  }) =>
      AppConfig(environment: environment, apiBaseUrl: apiBaseUrl, flags: flags);

  test('a safe production configuration passes', () {
    expect(config().problems, isEmpty);
    config().validate();
  });

  test('production refuses plain http', () {
    final unsafe = config(apiBaseUrl: 'http://api.hms.example/api');
    expect(unsafe.problems, [contains('https')]);
    expect(unsafe.validate, throwsStateError);
  });

  test('production refuses demo features', () {
    final unsafe = config(flags: FeatureFlags.allOn);
    expect(unsafe.problems, [contains('demo features')]);
  });

  test('development may use http and demo features', () {
    final dev = config(
      environment: AppEnvironment.dev,
      apiBaseUrl: 'http://localhost:4000/api',
      flags: FeatureFlags.allOn,
    );
    expect(dev.problems, isEmpty);
  });

  test('the base URL must be a full URL without a trailing slash', () {
    final dev = config(environment: AppEnvironment.dev, apiBaseUrl: 'api/');
    expect(dev.problems, hasLength(2));
  });

  test('environment names are parsed leniently', () {
    expect(AppEnvironment.parse(''), AppEnvironment.dev);
    expect(AppEnvironment.parse('Production'), AppEnvironment.prod);
    expect(() => AppEnvironment.parse('qa'), throwsFormatException);
  });

  test('a build without settings is a development build', () {
    final built = AppConfig.fromEnvironment();
    expect(built.environment, AppEnvironment.dev);
    expect(built.flags.anyOn, isTrue);
  });
}
