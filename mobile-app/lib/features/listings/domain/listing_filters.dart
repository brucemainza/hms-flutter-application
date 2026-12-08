import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

/// What the filter sheet narrows listings down to.
@immutable
class ListingFilters {
  const ListingFilters({this.tags = const {}, this.areas = const {}});

  /// Amenities, price bands and similar labels, e.g. "WiFi".
  final Set<String> tags;

  /// Areas a listing must be in, e.g. "Woodlands". Empty means anywhere.
  final Set<String> areas;

  bool get isEmpty => tags.isEmpty && areas.isEmpty;
}
