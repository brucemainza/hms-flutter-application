import 'package:hms/features/booking/domain/booking.dart';
import 'package:hms/features/listings/data/house_repository.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/room.dart';

/// Read-only access to listings for screens without mutable state.
class CatalogViewModel {
  const CatalogViewModel({this.repository = const HouseRepository()});

  final HouseRepository repository;

  House get defaultHouse => repository.sampleHouses.first;
  Room get defaultRoom => repository.allRooms.first;

  Booking get defaultBooking => Booking(
    house: defaultHouse,
    room: defaultRoom,
    moveIn: DateTime(2026, 12, 1),
  );

  /// The rooms a boarding house offers.
  List<Room> roomsFor(House house) =>
      house.rooms.isEmpty ? repository.allRooms : house.rooms;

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
    moveIn: DateTime(2026, 12, 1),
  );

  /// Other listings to suggest next to [house].
  List<House> relatedTo(House house) => repository.similarHouses(house);
}
