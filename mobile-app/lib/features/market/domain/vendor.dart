import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';

class Vendor {
  const Vendor(
    this.name,
    this.category,
    this.tagline,
    this.description,
    this.phone,
    this.location,
    this.rating,
    this.reviews,
    this.icon,
    this.color,
    this.items, {
    this.cover,
  });
  final String name, category, tagline, description, phone, location;
  final double rating;
  final int reviews;
  final IconData icon;
  final Color color;
  final List<CatalogItem> items;
  final XFile? cover;
}

class CatalogItem {
  const CatalogItem(this.name, this.price, {this.image});
  final String name;
  final int price;
  final XFile? image;
}
