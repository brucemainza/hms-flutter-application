import 'package:clock/clock.dart';
import 'package:flutter/widgets.dart';
import 'package:hms/app/dependencies.dart';
import 'package:hms/core/config/app_config.dart';
import 'package:hms/core/storage/key_value_store.dart';
import 'package:hms/features/booking/domain/payment_repository.dart';
import 'package:hms/features/listings/data/in_memory_listing_repository.dart';
import 'package:hms/features/listings/domain/listing_repository.dart';
import 'package:hms/features/location/data/device_location.dart';
import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:provider/provider.dart';

/// 09:00 on Tuesday 8 December 2026, so dates in tests never drift.
final testClock = Clock.fixed(DateTime(2026, 12, 8, 9));

/// A development build with every feature switched on.
const testConfig = AppConfig(
  environment: AppEnvironment.dev,
  apiBaseUrl: 'https://api.test/api',
  flags: FeatureFlags.allOn,
);

/// The app's dependencies with nothing that reaches the network or the
/// device. Pass a fake for any part a test wants to control.
///
/// API calls get a 503 unless [httpClient] answers them. Place search and
/// the device location fail as if offline unless [geocoder] or [locator] is
/// given. Settings go to `shared_preferences`, so tests can seed them with
/// `SharedPreferences.setMockInitialValues`.
AppDependencies testDependencies({
  AppConfig config = testConfig,
  Clock? clock,
  http.Client? httpClient,
  KeyValueStore keyValueStore = const SharedPreferencesStore(),
  Geocoder geocoder = const OfflineGeocoder(),
  DeviceLocator locator = const NoDeviceLocation(),
  ListingRepository? listings,
  PaymentRepository? payments,
}) => AppDependencies.create(
  config: config,
  clock: clock ?? testClock,
  httpClient:
      httpClient ??
      MockClient(
        (_) async => http.Response('{"message":"Tests have no network"}', 503),
      ),
  keyValueStore: keyValueStore,
  geocoder: geocoder,
  locator: locator,
  listings: listings ?? InMemoryListingRepository(),
  payments: payments,
);

/// Puts [dependencies] above [child], as the app does, for testing a screen
/// on its own.
Widget withDependencies(AppDependencies dependencies, Widget child) =>
    MultiProvider(providers: dependencies.providers, child: child);

/// A place search that always fails, as when offline.
class OfflineGeocoder implements Geocoder {
  const OfflineGeocoder();

  static const _offline = GeocoderException('Tests have no network');

  @override
  Future<List<PickedLocation>> search(String query) async => throw _offline;

  @override
  Future<String?> describe(GeoPoint point) async => throw _offline;

  @override
  Future<String?> area(GeoPoint point) async => throw _offline;
}

/// A device whose position is never known.
class NoDeviceLocation implements DeviceLocator {
  const NoDeviceLocation();

  @override
  Future<GeoPoint> currentPosition() async =>
      throw const DeviceLocationException(DeviceLocationProblem.unavailable);

  @override
  Future<bool> openSettingsFor(DeviceLocationProblem problem) async => false;
}
