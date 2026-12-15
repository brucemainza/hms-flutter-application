import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:hms/features/location/domain/geo.dart';

/// A point chosen on the map, with a readable name for it.
@immutable
class PickedLocation {
  const PickedLocation({
    required this.latitude,
    required this.longitude,
    required this.address,
  });

  final double latitude;
  final double longitude;
  final String address;

  GeoPoint get point => GeoPoint(latitude, longitude);

  String get coordinates => point.label;
}
