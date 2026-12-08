import 'package:provider/provider.dart';
import 'package:flutter/widgets.dart';
import 'package:hms/features/listings/domain/listing_repository.dart';
import 'package:hms/features/listings/domain/listing_query.dart';
import 'package:hms/features/listings/data/mock_data.dart';
import 'package:clock/clock.dart';
import 'package:hms/features/booking/domain/booking.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/room.dart';

/// Read-only access to listings for screens without mutable state.
class CatalogViewModel {
  const CatalogViewModel({required this._listings, required this._clock});

  /// The catalog for the app [context] belongs to.
  factory CatalogViewModel.of(BuildContext context) =>
      CatalogViewModel(listings: context.read(), clock: context.read());

  final ListingRepository _listings;
  final Clock _clock;

  // Bug B9: routes opened without a listing fall back to these sample ones.
  // Phase 4 replaces object arguments with ids and removes the fallbacks.
  House get defaultHouse => sampleListings.first;
  Room get defaultRoom => sampleRooms.first;

  Booking get defaultBooking =>
      Booking(house: defaultHouse, room: defaultRoom, moveIn: defaultMoveIn);

  /// A week from today: the first move-in date offered.
  DateTime get defaultMoveIn {
    final now = _clock.now();
    return DateTime(now.year, now.month, now.day + 7);
  }

  /// The rooms a boarding house offers.
  List<Room> roomsFor(House house) =>
      house.rooms.isEmpty ? sampleRooms : house.rooms;

  /// The booking for renting a whole [house].
  Booking rentalBooking(House house) => Booking(
    house: house,
    room: Room(
      type: house.bedrooms == null
          ? 'Whole house'
          : '${house.bedrooms}-bedroom home',
      rent: house.price,
      deposit: house.deposit,
      available: true,
    ),
    moveIn: defaultMoveIn,
  );

  /// Other listings to suggest next to [house].
  List<House> relatedTo(House house) =>
      ListingQuery.similarTo(house, _listings.all);
}
