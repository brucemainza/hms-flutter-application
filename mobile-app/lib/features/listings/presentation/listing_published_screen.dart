import 'package:flutter/material.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/domain/house.dart';

class ListingPublishedScreen extends StatelessWidget {
  const ListingPublishedScreen({super.key, required this.listing});

  final House listing;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(32),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                TweenAnimationBuilder<double>(
                  tween: Tween(begin: 0, end: 1),
                  duration: const Duration(milliseconds: 600),
                  curve: Curves.easeOutBack,
                  builder: (_, value, child) =>
                      Transform.scale(scale: value, child: child),
                  child: const Icon(
                    Icons.check_circle,
                    color: mintGreen,
                    size: 96,
                  ),
                ),
                const SizedBox(height: 20),
                const Text(
                  'Listing published',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 26,
                    fontWeight: FontWeight.w900,
                    color: brandDark,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  '"${listing.name}" is now visible on HMS.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(color: grayText),
                ),
                const SizedBox(height: 28),
                ElevatedButton(
                  onPressed: () => Navigator.pushReplacementNamed(
                    context,
                    Routes.houseDetail,
                    arguments: listing,
                  ),
                  child: const Text('View listing'),
                ),
                const SizedBox(height: 10),
                OutlinedButton(
                  onPressed: () => Navigator.pushNamedAndRemoveUntil(
                    context,
                    Routes.myListings,
                    ModalRoute.withName(Routes.home),
                  ),
                  child: const Text('My properties'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
