import 'dart:async';

import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';

/// Turns place names into positions, and positions into place names.
///
/// Everything above the service layer depends on this interface, never on a
/// provider, so the provider can be swapped or faked in tests without changing
/// its callers. The app uses OpenStreetMap's free Nominatim service, built
/// once in `AppDependencies` so its cache and rate limit cover every screen.
abstract interface class Geocoder {
  /// Places matching [query], best match first. Empty when nothing matches.
  ///
  /// Throws [GeocoderException] if the lookup itself fails.
  Future<List<PickedLocation>> search(String query);

  /// A short readable name for [point], or null if it has none.
  ///
  /// Throws [GeocoderException] if the lookup itself fails.
  Future<String?> describe(GeoPoint point);

  /// The town or city [point] is in, e.g. "Lusaka", or null if unknown.
  ///
  /// Throws [GeocoderException] if the lookup itself fails.
  Future<String?> area(GeoPoint point);
}

/// A lookup that could not be completed (offline, timed out, refused). This is
/// different from a lookup that worked but found nothing.
class GeocoderException implements Exception {
  const GeocoderException(this.message, [this.cause]);

  final String message;
  final Object? cause;

  @override
  String toString() => cause == null
      ? 'GeocoderException: $message'
      : 'GeocoderException: $message ($cause)';
}
