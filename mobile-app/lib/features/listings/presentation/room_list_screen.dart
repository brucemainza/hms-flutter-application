import 'package:flutter/material.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/features/booking/domain/booking.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/presentation/catalog_viewmodel.dart';
import 'package:hms/features/listings/presentation/widgets/room_widgets.dart';
import 'package:hms/shared/widgets/app_chrome.dart';

class RoomListScreen extends StatelessWidget {
  const RoomListScreen({super.key, required this.house});

  final House house;

  @override
  Widget build(BuildContext context) {
    final rooms = CatalogViewModel.of(context).roomsFor(house);
    return Scaffold(
      appBar: HmsAppBar(title: house.name),
      body: ListView.separated(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 32),
        itemCount: rooms.length,
        separatorBuilder: (_, _) => const SizedBox(height: 20),
        itemBuilder: (context, index) {
          final room = rooms[index];
          return RoomItem(
            room: room,
            imageUrl: house.imageUrl,
            onBook: room.available
                ? () => Navigator.pushNamed(
                    context,
                    Routes.bookingCalendar,
                    arguments: Booking(
                      house: house,
                      room: room,
                      moveIn: DateTime(2026, 12, 1),
                    ),
                  )
                : null,
            onEnquire: () =>
                Navigator.pushNamed(context, Routes.enquire, arguments: room),
          );
        },
      ),
    );
  }
}
