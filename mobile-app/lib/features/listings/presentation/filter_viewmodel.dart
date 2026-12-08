import 'package:hms/features/listings/domain/listing_query.dart';
import 'package:hms/features/listings/domain/listing_repository.dart';
import 'package:flutter/material.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/listings/domain/listing_filters.dart';

class FilterViewModel extends BaseViewModel {
  FilterViewModel({
    ListingFilters initial = const ListingFilters(),
    required ListingRepository listings,
  }) : _selected = {...initial.tags},
       _areas = {...initial.areas},
       _allAreas = ListingQuery.areasOf(listings.all);

  static const defaultPriceRange = RangeValues(800, 2000);
  static const defaultDistance = 3.0;

  final Set<String> _selected;
  final Set<String> _areas;
  final List<String> _allAreas;
  RangeValues _priceRange = defaultPriceRange;
  double _distance = defaultDistance;
  String _areaQuery = '';

  List<String> get selectedFilters => _selected.toList();
  RangeValues get priceRange => _priceRange;
  double get distance => _distance;

  /// What the sheet hands back when "Show results" is pressed.
  ListingFilters get result =>
      ListingFilters(tags: {..._selected}, areas: {..._areas});

  bool isSelected(String filter) => _selected.contains(filter);

  void toggle(String filter) {
    if (!_selected.add(filter)) _selected.remove(filter);
    notify();
  }

  // Location.

  Set<String> get selectedAreas => _areas;
  bool isAreaSelected(String area) => _areas.contains(area);
  String get areaQuery => _areaQuery;

  /// Areas to offer: chosen ones first, then the rest matching the search.
  List<String> get visibleAreas {
    final query = _areaQuery.trim().toLowerCase();
    return [
      ..._allAreas.where(_areas.contains),
      ..._allAreas.where(
        (area) =>
            !_areas.contains(area) &&
            (query.isEmpty || area.toLowerCase().contains(query)),
      ),
    ];
  }

  /// Shown beside the "Location" heading.
  String get areaSummary => switch (_areas.length) {
    0 => 'Any area',
    1 => _areas.first,
    final count => '$count areas',
  };

  void searchAreas(String query) {
    _areaQuery = query;
    notify();
  }

  void toggleArea(String area) {
    if (!_areas.add(area)) _areas.remove(area);
    notify();
  }

  void setPriceRange(RangeValues value) {
    _priceRange = value;
    notify();
  }

  void setDistance(double value) {
    _distance = value;
    notify();
  }

  void reset() {
    _selected.clear();
    _areas.clear();
    _areaQuery = '';
    _priceRange = defaultPriceRange;
    _distance = defaultDistance;
    notify();
  }
}
