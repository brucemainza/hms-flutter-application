import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/data/location_repository.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:hms/features/location/presentation/place_search.dart';

/// Chooses a listing's position by searching for a place or tapping the map.
class LocationPickerViewModel extends BaseViewModel with PlaceSearching {
  LocationPickerViewModel({
    PickedLocation? initial,
    LocationRepository? locations,
  }) : _initial = initial,
       _selected = initial,
       locations = locations ?? LocationRepository();

  static const searchDelay = Duration(milliseconds: 600);
  static const minQueryLength = 3;
  static const pinnedLabel = 'Pinned location';

  /// Close enough to see the street a listing is on.
  static const pinZoom = 16.0;

  @override
  final LocationRepository locations;
  final PickedLocation? _initial;
  PickedLocation? _selected;
  Timer? _debounce;
  int _pinId = 0;

  PickedLocation? get selected => _selected;

  GeoPoint get initialCenter => _initial?.point ?? locations.region.center;

  double get initialZoom => _initial == null ? locations.region.zoom : pinZoom;

  /// Searches shortly after the user stops typing.
  void onQueryChanged(String text) {
    _debounce?.cancel();
    clearSearch();
    if (text.trim().length >= minQueryLength) {
      _debounce = Timer(searchDelay, () => search(text));
    }
  }

  /// Searches now, for example when the keyboard's search key is pressed.
  Future<void> search(String text) async {
    if (text.trim().length < minQueryLength) return;
    _debounce?.cancel();
    await searchPlaces(text);
  }

  void choose(PickedLocation location) {
    _pinId++;
    _selected = location;
    _cancelSearch();
  }

  /// Drops a pin at [point], then looks up a name for it.
  Future<void> pinAt(GeoPoint point) async {
    final id = ++_pinId;
    _selected = PickedLocation(
      latitude: point.latitude,
      longitude: point.longitude,
      address: pinnedLabel,
    );
    _cancelSearch();
    String? address;
    try {
      address = await locations.describe(point);
    } on GeocoderException catch (error) {
      // The pin still counts; it keeps its generic label.
      debugPrint('Naming the pin failed: $error');
    }
    // Ignore the name if another pin or place was chosen meanwhile.
    if (id != _pinId || isDisposed || address == null) return;
    _selected = PickedLocation(
      latitude: point.latitude,
      longitude: point.longitude,
      address: address,
    );
    notify();
  }

  void _cancelSearch() {
    _debounce?.cancel();
    clearSearch();
  }

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }
}
