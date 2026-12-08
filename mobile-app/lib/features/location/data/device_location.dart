import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart' as geo;
import 'package:hms/features/location/domain/geo.dart';
import 'package:logging/logging.dart';

final _log = Logger('DeviceLocation');

/// Why the device's position could not be found.
enum DeviceLocationProblem {
  /// Location (GPS) is switched off on the device.
  serviceOff,

  /// The user refused permission; asking again may work.
  denied,

  /// The user refused permission for good; only system settings can change it.
  deniedForever,

  /// Anything else: no fix in time, no hardware, an unsupported platform.
  unavailable,
}

class DeviceLocationException implements Exception {
  const DeviceLocationException(this.problem, [this.cause]);

  final DeviceLocationProblem problem;
  final Object? cause;

  @override
  String toString() =>
      'DeviceLocationException: ${problem.name}'
      '${cause == null ? '' : ' ($cause)'}';
}

/// Finds where the device is. Callers depend on this interface so tests can
/// supply a fixed position.
abstract interface class DeviceLocator {
  /// The device's position, asking for permission if needed.
  ///
  /// Throws [DeviceLocationException] when it cannot be found.
  Future<GeoPoint> currentPosition();

  /// Opens the system screen that fixes [problem] (location or app settings).
  /// Returns whether a settings screen was opened.
  Future<bool> openSettingsFor(DeviceLocationProblem problem);
}

/// [DeviceLocator] backed by the `geolocator` package: the phone's own
/// location services. No API key and no cost.
class GeolocatorDeviceLocator implements DeviceLocator {
  const GeolocatorDeviceLocator({this.timeLimit = const Duration(seconds: 15)});

  /// How long to wait for a fresh position.
  final Duration timeLimit;

  @override
  Future<GeoPoint> currentPosition() async {
    try {
      if (!await geo.Geolocator.isLocationServiceEnabled()) {
        throw const DeviceLocationException(DeviceLocationProblem.serviceOff);
      }
      var permission = await geo.Geolocator.checkPermission();
      if (permission == geo.LocationPermission.denied) {
        permission = await geo.Geolocator.requestPermission();
      }
      switch (permission) {
        case geo.LocationPermission.denied:
          throw const DeviceLocationException(DeviceLocationProblem.denied);
        case geo.LocationPermission.deniedForever:
          throw const DeviceLocationException(
            DeviceLocationProblem.deniedForever,
          );
        case geo.LocationPermission.whileInUse ||
            geo.LocationPermission.always ||
            geo.LocationPermission.unableToDetermine:
          break;
      }
      final position = await _freshOrLastKnown();
      return GeoPoint(position.latitude, position.longitude);
    } on DeviceLocationException {
      rethrow;
    } on Object catch (error) {
      // Plugin missing (tests, Linux), no fix in time, and so on.
      throw DeviceLocationException(DeviceLocationProblem.unavailable, error);
    }
  }

  /// A town-level fix is all the app needs, so low accuracy is used: it is
  /// faster and gentler on the battery. Falls back to the last known position
  /// if no fresh one arrives in time.
  Future<geo.Position> _freshOrLastKnown() async {
    try {
      return await geo.Geolocator.getCurrentPosition(
        locationSettings: geo.LocationSettings(
          accuracy: geo.LocationAccuracy.low,
          timeLimit: timeLimit,
        ),
      );
    } on Object {
      final last = kIsWeb ? null : await geo.Geolocator.getLastKnownPosition();
      if (last == null) rethrow;
      return last;
    }
  }

  @override
  Future<bool> openSettingsFor(DeviceLocationProblem problem) async {
    try {
      return switch (problem) {
        DeviceLocationProblem.serviceOff =>
          await geo.Geolocator.openLocationSettings(),
        DeviceLocationProblem.deniedForever =>
          await geo.Geolocator.openAppSettings(),
        DeviceLocationProblem.denied ||
        DeviceLocationProblem.unavailable => false,
      };
    } on Object catch (error) {
      _log.warning('Could not open settings', error);
      return false;
    }
  }
}
