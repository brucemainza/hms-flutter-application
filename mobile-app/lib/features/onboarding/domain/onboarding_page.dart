import 'package:flutter/material.dart';

/// One page of the first-launch introduction.
@immutable
class OnboardingPage {
  const OnboardingPage({
    required this.image,
    required this.imageDescription,
    required this.icon,
    required this.title,
    required this.body,
    this.imageAlignment = Alignment.center,
  });

  /// Asset path of the photo.
  final String image;

  /// What the photo shows, read out by screen readers.
  final String imageDescription;
  final IconData icon;
  final String title;
  final String body;

  /// Which part of the photo stays visible when it is cropped to fit.
  final Alignment imageAlignment;
}
