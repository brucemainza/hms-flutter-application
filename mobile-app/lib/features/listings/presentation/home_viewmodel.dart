import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/listings/data/house_repository.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/listing_filters.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:hms/features/location/data/device_location.dart';
import 'package:hms/features/location/data/location_repository.dart';

/// Where the header's current-location label stands.
enum HeaderLocationStatus { locating, found, off }

class HomeViewModel extends BaseViewModel {
  HomeViewModel({HouseRepository? repository, LocationRepository? locations})
    : _repository = repository ?? const HouseRepository(),
      _locations = locations ?? LocationRepository() {
    _repository.changes.addListener(_onListingsChanged);
    final known = LocationRepository.lastKnownArea;
    if (known != null) {
      _area = known;
      _locationStatus = HeaderLocationStatus.found;
    }
  }

  static const locatingLabel = 'Locating…';
  static const offLabel = 'Location off';

  final HouseRepository _repository;
  final LocationRepository _locations;
  CurrentArea? _area;
  HeaderLocationStatus _locationStatus = HeaderLocationStatus.locating;
  DeviceLocationProblem? _locationProblem;
  bool _locating = false;

  List<House> _allHouses = [];
  List<House> _filteredHouses = [];
  ListingType? _selectedType;
  final Set<String> _activeFilters = {};
  final Set<String> _activeAreas = {};
  bool _loading = true;
  String? _error;

  List<House> get houses => _filteredHouses;
  bool get loading => _loading;
  String? get error => _error;
  ListingType? get selectedType => _selectedType;
  Set<String> get activeFilters => _activeFilters;

  /// Areas the listings are limited to; empty means anywhere.
  Set<String> get activeAreas => _activeAreas;

  /// The current filters, to open the filter sheet with.
  ListingFilters get filters =>
      ListingFilters(tags: {..._activeFilters}, areas: {..._activeAreas});

  HeaderLocationStatus get locationStatus => _locationStatus;

  /// The text beside the location pin in the header.
  String get locationLabel => switch (_locationStatus) {
    HeaderLocationStatus.found => _area!.name,
    HeaderLocationStatus.locating => locatingLabel,
    HeaderLocationStatus.off => offLabel,
  };

  /// Finds the device's town for the header. A previous answer stays on
  /// screen while a new one is looked up.
  Future<void> loadLocation() async {
    if (_locating) return;
    _locating = true;
    if (_area == null) {
      _locationStatus = HeaderLocationStatus.locating;
      notify();
    }
    try {
      _area = await _locations.currentArea();
      _locationStatus = HeaderLocationStatus.found;
      _locationProblem = null;
    } on DeviceLocationException catch (error) {
      debugPrint('Current location unavailable: $error');
      _locationProblem = error.problem;
      // Keep showing an earlier answer rather than "off" after a hiccup.
      if (_area == null) _locationStatus = HeaderLocationStatus.off;
    } finally {
      _locating = false;
      notify();
    }
  }

  /// Called when the location label is tapped: opens the right settings
  /// screen if only that can fix the problem, then tries again.
  Future<void> retryLocation() async {
    final problem = _locationProblem;
    if (problem != null) await _locations.openSettingsFor(problem);
    await loadLocation();
  }

  @override
  void dispose() {
    _repository.changes.removeListener(_onListingsChanged);
    super.dispose();
  }

  Future<void> loadHouses() async {
    _loading = true;
    _error = null;
    notify();

    try {
      _allHouses = await _repository.fetchHouses();
      _applyFilters();
    } on Object catch (e) {
      _error = 'Failed to load properties: $e';
    } finally {
      _loading = false;
      notify();
    }
  }

  /// Shows only one kind of listing, or everything when [type] is null.
  void selectType(ListingType? type) {
    _selectedType = type;
    _applyFilters();
  }

  void setFilters(ListingFilters filters) {
    _activeFilters
      ..clear()
      ..addAll(filters.tags);
    _activeAreas
      ..clear()
      ..addAll(filters.areas);
    _applyFilters();
  }

  void removeArea(String area) {
    if (!_activeAreas.remove(area)) return;
    _applyFilters();
  }

  void removeFilter(String filter) {
    if (!_activeFilters.remove(filter)) return;
    _applyFilters();
  }

  void _onListingsChanged() {
    _allHouses = _repository.allHouses;
    _applyFilters();
  }

  void _applyFilters() {
    _filteredHouses = _repository.filterHouses(
      _allHouses,
      type: _selectedType,
      filters: _activeFilters,
      areas: _activeAreas,
    );
    notify();
  }
}
