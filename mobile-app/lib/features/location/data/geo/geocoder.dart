import 'dart:async';

import 'package:hms/features/location/data/geo/geocoder_decorators.dart';
import 'package:hms/features/location/data/geo/nominatim_geocoder.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';

/// Turns place names into positions, and positions into place names.
///
/// Everything above the service layer depends on this interface, never on a
/// provider, so the provider can be swapped or faked in tests without changing
/// its callers. The app uses OpenStreetMap's free Nominatim service through
/// [openStreetMapGeocoder].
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

/// The geocoder the whole app shares, created on first use.
///
/// There is one instance so that the cache and Nominatim's limit of one
/// request a second apply to every screen together. The cache sits outside
/// the throttle so a cached answer never waits for a turn.
final Geocoder openStreetMapGeocoder = CachingGeocoder(
  ThrottledGeocoder(NominatimGeocoder()),
);
