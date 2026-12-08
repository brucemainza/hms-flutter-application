import 'dart:async';

import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/listings/data/house_repository.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/location/data/location_repository.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:hms/features/location/presentation/place_search.dart';

/// The map of all listings, with place search.
class MapViewModel extends BaseViewModel with PlaceSearching {
  MapViewModel({
    this.focus,
    this._houses = const HouseRepository(),
    LocationRepository? locations,
  }) : _selected = focus?.point == null ? null : focus,
       locations = locations ?? LocationRepository();

  /// Close enough to pick out one listing.
  static const focusZoom = 15.0;

  /// Close enough to see the neighbourhood around a searched place.
  static const resultZoom = 14.5;

  /// The listing the map was opened for, if any.
  final House? focus;
  final HouseRepository _houses;
  @override
  final LocationRepository locations;
  House? _selected;

  /// Listings that have been placed on the map.
  List<House> get listings =>
      _houses.allHouses.where((house) => house.hasCoordinates).toList();

  /// The listing whose preview is showing.
  House? get selected => _selected;

  /// The best match for the last search, if it found one.
  PickedLocation? get searched =>
      searchStatus == PlaceSearchStatus.found ? results.first : null;

  GeoPoint get initialCenter => focus?.point ?? locations.region.center;

  double get initialZoom =>
      focus?.point == null ? locations.region.zoom : focusZoom;

  /// Shows [house]'s preview, or hides the preview when null.
  void select(House? house) {
    if (identical(house, _selected)) return;
    _selected = house;
    notify();
  }

  /// Searches for [text] and returns where to move the map, or null if
  /// nothing was found. [searchStatus] says why.
  Future<GeoPoint?> search(String text) async {
    await searchPlaces(text);
    return searched?.point;
  }
}
