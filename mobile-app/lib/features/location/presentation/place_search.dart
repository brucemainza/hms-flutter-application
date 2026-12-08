import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/data/location_repository.dart';
import 'package:hms/features/location/domain/picked_location.dart';

/// Where a place search stands.
enum PlaceSearchStatus {
  /// No search yet, or the last one was cleared.
  idle,
  searching,
  found,

  /// The search worked but matched nothing.
  notFound,

  /// The search could not run, for example while offline.
  unavailable,
}

/// Place search state shared by the map screens' view models: the status, the
/// results, and protection against late answers to a query that has since
/// changed.
mixin PlaceSearching on BaseViewModel {
  /// Where searches are sent.
  LocationRepository get locations;

  PlaceSearchStatus _status = PlaceSearchStatus.idle;
  List<PickedLocation> _results = const [];
  String _query = '';
  int _searchId = 0;

  PlaceSearchStatus get searchStatus => _status;
  bool get searching => _status == PlaceSearchStatus.searching;

  /// Matches for [query], best first. Empty unless [searchStatus] is found.
  List<PickedLocation> get results => _results;

  /// The query that [searchStatus] and [results] describe.
  String get query => _query;

  /// Searches for [text]. An answer that arrives after a newer search started,
  /// or after [clearSearch], is ignored.
  Future<void> searchPlaces(String text) async {
    final id = ++_searchId;
    _query = text.trim();
    if (_query.isEmpty) {
      _show(PlaceSearchStatus.idle);
      return;
    }
    _show(PlaceSearchStatus.searching);
    var found = const <PickedLocation>[];
    var status = PlaceSearchStatus.unavailable;
    try {
      found = await locations.search(_query);
      status = found.isEmpty
          ? PlaceSearchStatus.notFound
          : PlaceSearchStatus.found;
    } on GeocoderException catch (error) {
      debugPrint('Place search failed: $error');
    }
    if (id != _searchId || isDisposed) return;
    _show(status, found);
  }

  /// Cancels any running search and forgets the results.
  void clearSearch() {
    _searchId++;
    _show(PlaceSearchStatus.idle);
  }

  void _show(
    PlaceSearchStatus status, [
    List<PickedLocation> results = const [],
  ]) {
    _status = status;
    _results = results;
    notify();
  }
}
