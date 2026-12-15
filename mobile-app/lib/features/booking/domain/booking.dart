import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/room.dart';

/// A rental being booked and paid for.
class Booking {
  const Booking({
    required this.house,
    required this.room,
    required this.moveIn,
    this.provider = 'Airtel Money',
    this.phone = '+260 97 123 4567',
  });

  final House house;
  final Room room;
  final DateTime moveIn;
  final String provider;
  final String phone;

  /// The last day of the first rental month.
  DateTime get moveOut =>
      DateTime(moveIn.year, moveIn.month + 1, moveIn.day - 1);

  int get total => room.rent + room.deposit;

  Booking copyWith({DateTime? moveIn, String? provider, String? phone}) {
    return Booking(
      house: house,
      room: room,
      moveIn: moveIn ?? this.moveIn,
      provider: provider ?? this.provider,
      phone: phone ?? this.phone,
    );
  }
}
