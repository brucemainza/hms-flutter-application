import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:hms/core/utils/formatters.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:hms/features/listings/domain/room.dart';
import 'package:hms/features/location/domain/geo.dart';

/// A property listing: a boarding house, a rental or a house for sale.
class House {
  const House({
    required this.name,
    required this.location,
    required this.price,
    required this.rating,
    required this.availableSpaces,
    required this.accent,
    required this.amenities,
    required this.imageUrls,
    this.type = ListingType.boardingHouse,
    this.description = '',
    this.latitude,
    this.longitude,
    this.deposit = 0,
    this.bedrooms,
    this.bathrooms,
    this.rooms = const [],
    this.contactName = '',
    this.contactPhone = '',
    this.paymentMethods = const [],
    this.isMine = false,
  });

  final String name;
  final String location;

  /// Monthly rent, the cheapest room's rent, or the asking price for a sale.
  final int price;
  final double rating;
  final int availableSpaces;
  final Color accent;
  final List<String> amenities;

  /// Web addresses or local file paths of the photos.
  final List<String> imageUrls;
  final ListingType type;
  final String description;
  final double? latitude;
  final double? longitude;
  final int deposit;
  final int? bedrooms;
  final int? bathrooms;
  final List<Room> rooms;
  final String contactName;
  final String contactPhone;
  final List<String> paymentMethods;

  /// True for listings added by the current user.
  final bool isMine;

  /// Photos to show, with an empty entry standing in when there are none.
  List<String> get gallery => imageUrls.isEmpty ? const [''] : imageUrls;

  String get imageUrl => gallery.first;

  bool get hasCoordinates => latitude != null && longitude != null;

  /// Where the listing is on the map, or null if it was never placed.
  GeoPoint? get point =>
      hasCoordinates ? GeoPoint(latitude!, longitude!) : null;

  String get priceLabel =>
      type == ListingType.sale ? kwacha(price) : '${kwacha(price)}/mo';

  /// Short facts shown under the location, such as bedroom counts.
  String get summary {
    if (type == ListingType.boardingHouse) {
      return '$availableSpaces spaces available';
    }
    return [
      if (bedrooms != null) '$bedrooms bed',
      if (bathrooms != null) '$bathrooms bath',
    ].join(' · ');
  }
}
