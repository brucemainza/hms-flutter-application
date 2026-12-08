import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:hms/features/location/domain/geo.dart';

// HMS brand palette.
const brandLight = Color(0xFF8ECAE6);
const brandPrimary = Color(0xFF219EBC);
const brandDark = Color(0xFF023047);
const brandAmber = Color(0xFFFFB703);
const brandAccent = Color(0xFFFB8500);
// Pale shade of brandLight for large background fills.
const brandTint = Color(0xFFEAF6FB);

const mintGreen = Color(0xFF2EBD8A);
const grayText = Color(0xFF757575);
const lightGray = Color(0xFFF5F5F5);
const borderGray = Color(0xFFE0E0E0);
const dottedLineGray = Color(0xFFBDBDBD);

// Corner radius of the white sheet that rises over a photo (sign in, onboarding).
const sheetCornerRadius = 32.0;

// HMS serves Zambia. Maps open on Lusaka and place search stays in the country.
const hmsRegion = MapRegion(
  name: 'Zambia',
  countryCode: 'zm',
  center: GeoPoint(-15.3922, 28.3228),
  bounds: GeoBounds(south: -18.2, west: 21.9, north: -8.1, east: 33.8),
);
