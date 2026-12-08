import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/location/data/device_location.dart';
import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:logging/logging.dart';

final _log = Logger('LocationRepository');

/// Place search for the whole app.
///
/// View models use this instead of a [Geocoder] directly. It keeps results
/// inside the app's [region] and hides which provider answers.
class LocationRepository {
  LocationRepository({
    Geocoder? geocoder,
    this.locator = const GeolocatorDeviceLocator(),
    this.region = hmsRegion,
  }) : _geocoder = geocoder ?? openStreetMapGeocoder;

  final Geocoder _geocoder;
  final DeviceLocator locator;
  final MapRegion region;

  /// The last area found on this run of the app, shown straight away when a
  /// screen opens while a fresh one is looked up.
  static CurrentArea? lastKnownArea;

  /// Where the device is now, named by its town or city.
  ///
  /// Throws [DeviceLocationException] if the device's position is unknown. If
  /// only the name lookup fails, the area is still returned with a generic
  /// name, because the position itself is right.
  Future<CurrentArea> currentArea() async {
    final point = await locator.currentPosition();
    String? name;
    try {
      name = await _geocoder.area(point);
    } on GeocoderException catch (error) {
      _log.warning('Naming the current area failed', error);
    }
    final area = CurrentArea(point: point, name: name ?? CurrentArea.unnamed);
    lastKnownArea = area;
    return area;
  }

  /// Opens the system settings screen that fixes [problem], if there is one.
  Future<bool> openSettingsFor(DeviceLocationProblem problem) =>
      locator.openSettingsFor(problem);

  /// Places in [region] matching [query]. Empty for a blank query.
  ///
  /// Throws [GeocoderException] if the lookup fails.
  Future<List<PickedLocation>> search(String query) async {
    final text = query.trim();
    if (text.isEmpty) return const [];
    final found = await _geocoder.search(text);
    return [
      for (final place in found)
        if (region.bounds.contains(place.point)) place,
    ];
  }

  /// A readable name for [point], or null if it has none.
  ///
  /// Throws [GeocoderException] if the lookup fails.
  Future<String?> describe(GeoPoint point) => _geocoder.describe(point);
}

/// Where the device is, with a short name for the place.
@immutable
class CurrentArea {
  const CurrentArea({required this.point, required this.name});

  /// Used when the position is known but has no name.
  static const unnamed = 'Current location';

  final GeoPoint point;

  /// The town or city, e.g. "Lusaka".
  final String name;
}
