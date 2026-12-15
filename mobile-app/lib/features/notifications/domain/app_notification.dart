import 'package:flutter/material.dart';

class AppNotification {
  const AppNotification({
    required this.title,
    required this.message,
    required this.timestamp,
    required this.icon,
    required this.read,
  });

  final String title;
  final String message;
  final String timestamp;
  final IconData icon;
  final bool read;
}
