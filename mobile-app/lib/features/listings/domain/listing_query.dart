import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/listing_type.dart';

/// Searching, filtering and grouping listings.
///
/// Pure functions of the listings they are given, so they work the same
/// whichever repository supplied them.
abstract final class ListingQuery {
  /// The area a listing is in: the first part of its location, so a listing
  /// placed at "Woodlands, Lusaka, Lusaka Province" is in "Woodlands".
  static String areaOf(House house) => house.location.split(',').first.trim();

  /// The areas that have listings, e.g. "Kabulonga", sorted by name, each
  /// once whatever its capitalisation.
  static List<String> areasOf(Iterable<House> listings) {
    final byKey = <String, String>{};
    for (final house in listings) {
      final area = areaOf(house);
      if (area.isNotEmpty) byKey.putIfAbsent(area.toLowerCase(), () => area);
    }
    return byKey.values.toList()
      ..sort((a, b) => a.toLowerCase().compareTo(b.toLowerCase()));
  }

  /// The listings in [source] that match every condition given.
  ///
  /// [tags] are amenities or price bands, all of which must match.
  /// [areas] and [type] are left out when empty or null.
  static List<House> filter(
    Iterable<House> source, {
    ListingType? type,
    Set<String> tags = const {},
    Set<String> areas = const {},
    String query = '',
  }) {
    final wantedAreas = {for (final area in areas) area.toLowerCase()};
    final text = query.trim().toLowerCase();
    return source.where((house) {
      final matchesType = type == null || house.type == type;
      final matchesArea =
          wantedAreas.isEmpty ||
          wantedAreas.contains(areaOf(house).toLowerCase());
      final matchesQuery =
          text.isEmpty ||
          house.name.toLowerCase().contains(text) ||
          house.location.toLowerCase().contains(text);
      final matchesTags = tags.every((tag) {
        final lower = tag.toLowerCase();
        return house.amenities.any(
              (amenity) => amenity.toLowerCase().contains(lower),
            ) ||
            _priceMatches(house.price, lower);
      });
      return matchesType && matchesArea && matchesQuery && matchesTags;
    }).toList();
  }

  /// Other listings of the same kind as [target].
  static List<House> similarTo(House target, Iterable<House> listings) =>
      listings
          .where((house) => house != target && house.type == target.type)
          .toList();

  static bool _priceMatches(int price, String tag) {
    if (tag.contains('k500') && tag.contains('k1,000')) {
      return price >= 500 && price <= 1000;
    }
    if (tag.contains('k1,000') && tag.contains('k1,500')) {
      return price >= 1000 && price <= 1500;
    }
    if (tag.contains('k1,500+')) {
      return price > 1500;
    }
    return false;
  }
}
