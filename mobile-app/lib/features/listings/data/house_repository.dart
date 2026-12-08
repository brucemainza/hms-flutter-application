import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:hms/features/listings/data/listing_store.dart';
import 'package:hms/features/listings/data/mock_data.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:hms/features/listings/domain/room.dart';

/// Repository for property listings.
///
/// Currently backed by the in-memory [listingStore]. When the backend exposes a
/// listings endpoint, swap the implementation to call the API.
class HouseRepository {
  const HouseRepository();

  List<House> get allHouses => listingStore.all;

  List<House> get sampleHouses => houses;

  List<Room> get allRooms => rooms;

  /// Notifies when listings are added or removed.
  Listenable get changes => listingStore;

  void addListing(House listing) => listingStore.add(listing);

  void removeListing(House listing) => listingStore.remove(listing);

  Future<List<House>> fetchHouses() async {
    // Simulate network latency for realistic loading states.
    await Future<void>.delayed(const Duration(milliseconds: 300));
    return allHouses;
  }

  /// The areas that have listings, e.g. "Kabulonga", sorted by name.
  ///
  /// An area is the first part of a listing's location, so a listing placed
  /// at "Woodlands, Lusaka, Lusaka Province" is in "Woodlands".
  List<String> get areas {
    final byKey = <String, String>{};
    for (final house in allHouses) {
      final area = areaOf(house);
      if (area.isNotEmpty) byKey.putIfAbsent(area.toLowerCase(), () => area);
    }
    return byKey.values.toList()
      ..sort((a, b) => a.toLowerCase().compareTo(b.toLowerCase()));
  }

  static String areaOf(House house) => house.location.split(',').first.trim();

  List<House> filterHouses(
    List<House> source, {
    ListingType? type,
    Set<String> filters = const {},
    Set<String> areas = const {},
    String query = '',
  }) {
    final wantedAreas = {for (final area in areas) area.toLowerCase()};
    return source.where((house) {
      final matchesType = type == null || house.type == type;
      final matchesArea =
          wantedAreas.isEmpty ||
          wantedAreas.contains(areaOf(house).toLowerCase());
      final matchesQuery =
          query.isEmpty ||
          house.name.toLowerCase().contains(query.toLowerCase()) ||
          house.location.toLowerCase().contains(query.toLowerCase());
      final matchesFilters = filters.every((filter) {
        final lower = filter.toLowerCase();
        return house.amenities.any(
              (amenity) => amenity.toLowerCase().contains(lower),
            ) ||
            _priceMatches(house.price, lower);
      });
      return matchesType && matchesArea && matchesQuery && matchesFilters;
    }).toList();
  }

  bool _priceMatches(int price, String filter) {
    if (filter.contains('k500') && filter.contains('k1,000')) {
      return price >= 500 && price <= 1000;
    }
    if (filter.contains('k1,000') && filter.contains('k1,500')) {
      return price >= 1000 && price <= 1500;
    }
    if (filter.contains('k1,500+')) {
      return price > 1500;
    }
    return false;
  }

  /// Other listings of the same kind as [target].
  List<House> similarHouses(House target) {
    return allHouses
        .where((h) => h.name != target.name && h.type == target.type)
        .toList();
  }
}
