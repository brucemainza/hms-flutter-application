import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

/// A position on Earth in decimal degrees.
///
/// This is the app's own coordinate type. Models, repositories and view models
/// use it instead of a map package's type, so the map package can change
/// without touching them. Only `views/widgets/map_widgets.dart` converts it.
@immutable
class GeoPoint {
  const GeoPoint(this.latitude, this.longitude)
    : assert(latitude >= -90 && latitude <= 90),
      assert(longitude >= -180 && longitude <= 180);

  final double latitude;
  final double longitude;

  /// The point to five decimal places (about one metre), e.g. "-15.39220, 28.32280".
  String get label =>
      '${latitude.toStringAsFixed(5)}, ${longitude.toStringAsFixed(5)}';

  @override
  bool operator ==(Object other) =>
      other is GeoPoint &&
      other.latitude == latitude &&
      other.longitude == longitude;

  @override
  int get hashCode => Object.hash(latitude, longitude);

  @override
  String toString() => 'GeoPoint($label)';
}

/// A latitude and longitude rectangle.
@immutable
class GeoBounds {
  const GeoBounds({
    required this.south,
    required this.west,
    required this.north,
    required this.east,
  }) : assert(south <= north),
       assert(west <= east);

  final double south;
  final double west;
  final double north;
  final double east;

  bool contains(GeoPoint point) =>
      point.latitude >= south &&
      point.latitude <= north &&
      point.longitude >= west &&
      point.longitude <= east;
}

/// The area the app serves: where maps open and where place search looks.
@immutable
class MapRegion {
  const MapRegion({
    required this.name,
    required this.countryCode,
    required this.center,
    required this.bounds,
    this.zoom = 12.5,
  });

  final String name;

  /// ISO 3166-1 alpha-2 code, lower case, e.g. "zm".
  final String countryCode;

  /// Where a map opens when it has nothing more specific to show.
  final GeoPoint center;
  final GeoBounds bounds;

  /// The zoom a map opens at on [center].
  final double zoom;
}
