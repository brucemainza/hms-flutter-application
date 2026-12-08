import 'package:flutter/material.dart';

/// What a listing offers. Rentals are paid for in the app; sales are not.
enum ListingType {
  boardingHouse(
    label: 'Boarding house',
    badge: 'Boarding',
    description: 'Rooms rented out individually',
    icon: Icons.bed_outlined,
  ),
  rental(
    label: 'House for rent',
    badge: 'For rent',
    description: 'A whole house or flat rented monthly',
    icon: Icons.vpn_key_outlined,
  ),
  sale(
    label: 'House for sale',
    badge: 'For sale',
    description: 'Buyers contact you directly',
    icon: Icons.sell_outlined,
  );

  const ListingType({
    required this.label,
    required this.badge,
    required this.description,
    required this.icon,
  });

  final String label;
  final String badge;
  final String description;
  final IconData icon;

  bool get isPaidInApp => this != ListingType.sale;
}
