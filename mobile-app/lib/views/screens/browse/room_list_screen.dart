part of '../../../main.dart';

class RoomListScreen extends StatelessWidget {
  const RoomListScreen({super.key, required this.house});

  final House house;

  @override
  Widget build(BuildContext context) {
    final rooms = const CatalogViewModel().roomsFor(house);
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
