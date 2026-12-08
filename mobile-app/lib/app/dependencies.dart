import 'package:clock/clock.dart';
import 'package:hms/core/config/app_config.dart';
import 'package:hms/core/network/api_client.dart';
import 'package:hms/core/services/contact_service.dart';
import 'package:hms/core/services/media_service.dart';
import 'package:hms/core/storage/key_value_store.dart';
import 'package:hms/features/auth/data/auth_repository.dart';
import 'package:hms/features/booking/data/lenco_payment_repository.dart';
import 'package:hms/features/booking/domain/payment_repository.dart';
import 'package:hms/features/listings/data/in_memory_listing_repository.dart';
import 'package:hms/features/listings/domain/listing_repository.dart';
import 'package:hms/features/location/data/device_location.dart';
import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/data/geo/geocoder_decorators.dart';
import 'package:hms/features/location/data/geo/nominatim_geocoder.dart';
import 'package:hms/features/location/data/location_repository.dart';
import 'package:hms/features/market/data/sample_market_repository.dart';
import 'package:hms/features/market/domain/market_repository.dart';
import 'package:hms/features/notifications/data/sample_notification_repository.dart';
import 'package:hms/features/notifications/domain/notification_repository.dart';
import 'package:hms/features/onboarding/data/onboarding_repository.dart';
import 'package:http/http.dart' as http;
import 'package:provider/provider.dart';
import 'package:provider/single_child_widget.dart';

/// Every long-lived object the app shares, built in one place.
///
/// This is the app's composition root: the only place that chooses concrete
/// classes. Screens and view models receive interfaces through [providers]
/// and never construct services themselves.
///
/// To connect a real backend, change the implementation chosen here (for
/// example an API-backed [ListingRepository]); nothing else changes.
class AppDependencies {
  AppDependencies._({
    required this.config,
    required this.clock,
    required this.keyValueStore,
    required this.api,
    required this.listings,
    required this.payments,
    required this.locations,
    required this.onboarding,
    required this.auth,
    required this.market,
    required this.notifications,
    required this.media,
    required this.contact,
    required this._onDispose,
  });

  /// Builds the app's dependencies. Tests pass fakes for the parts they
  /// control; everything else gets the real implementation.
  factory AppDependencies.create({
    AppConfig? config,
    Clock clock = const Clock(),
    http.Client? httpClient,
    KeyValueStore keyValueStore = const SharedPreferencesStore(),
    Geocoder? geocoder,
    DeviceLocator locator = const GeolocatorDeviceLocator(),
    ListingRepository? listings,
    PaymentRepository? payments,
    MarketRepository market = const SampleMarketRepository(),
    NotificationRepository notifications = const SampleNotificationRepository(),
    MediaService? media,
    ContactService contact = const ContactService(),
  }) {
    final settings = config ?? AppConfig.fromEnvironment();
    final client = httpClient ?? http.Client();
    final api = ApiClient(
      baseUrl: settings.apiBaseUrl,
      httpClient: client,
      // The development backend accepts this token outside production. The
      // signed-in user's token replaces it once sessions are stored.
      accessToken: () async =>
          settings.isProduction ? null : 'dev-student-token',
    );
    final ownListings = listings == null ? InMemoryListingRepository() : null;

    return AppDependencies._(
      config: settings,
      clock: clock,
      keyValueStore: keyValueStore,
      api: api,
      listings: listings ?? ownListings!,
      payments: payments ?? LencoPaymentRepository(api),
      locations: LocationRepository(
        // One shared geocoder, so the cache and Nominatim's limit of one
        // request a second cover every screen. The cache sits outside the
        // throttle so a cached answer never waits for a turn.
        geocoder:
            geocoder ??
            CachingGeocoder(
              ThrottledGeocoder(NominatimGeocoder(client: client)),
            ),
        locator: locator,
      ),
      onboarding: OnboardingRepository(store: keyValueStore),
      auth: const AuthRepository(),
      market: market,
      notifications: notifications,
      media: media ?? MediaService(),
      contact: contact,
      onDispose: () {
        api.close();
        ownListings?.dispose();
      },
    );
  }

  final AppConfig config;
  final Clock clock;
  final KeyValueStore keyValueStore;
  final ApiClient api;
  final ListingRepository listings;
  final PaymentRepository payments;
  final LocationRepository locations;
  final OnboardingRepository onboarding;
  final AuthRepository auth;
  final MarketRepository market;
  final NotificationRepository notifications;
  final MediaService media;
  final ContactService contact;
  final void Function() _onDispose;

  /// Makes every dependency available below the app with
  /// `context.read<T>()`.
  List<SingleChildWidget> get providers => [
    Provider<AppConfig>.value(value: config),
    Provider<Clock>.value(value: clock),
    Provider<KeyValueStore>.value(value: keyValueStore),
    Provider<ListingRepository>.value(value: listings),
    Provider<PaymentRepository>.value(value: payments),
    Provider<LocationRepository>.value(value: locations),
    Provider<OnboardingRepository>.value(value: onboarding),
    Provider<AuthRepository>.value(value: auth),
    Provider<MarketRepository>.value(value: market),
    Provider<NotificationRepository>.value(value: notifications),
    Provider<MediaService>.value(value: media),
    Provider<ContactService>.value(value: contact),
  ];

  /// Releases network connections and listeners.
  void dispose() => _onDispose();
}
