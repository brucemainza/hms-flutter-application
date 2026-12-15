import 'package:flutter/material.dart';
import 'package:hms/features/notifications/domain/app_notification.dart';

const notificationItems = [
  AppNotification(
    title: 'New property available',
    message: 'A new 2-bedroom house has been added in Woodlands',
    timestamp: '2 hours ago',
    icon: Icons.home_outlined,
    read: false,
  ),
  AppNotification(
    title: 'Payment successful',
    message:
        'Your payment of K1,200 for Mr Chanda\'s Boarding House has been processed',
    timestamp: '5 hours ago',
    icon: Icons.check_circle_outline,
    read: true,
  ),
  AppNotification(
    title: 'Booking confirmation',
    message: 'Your booking for Room 201 has been confirmed',
    timestamp: '1 day ago',
    icon: Icons.event_available_outlined,
    read: true,
  ),
  AppNotification(
    title: 'Price drop alert',
    message: 'A house you liked has reduced its price by K100',
    timestamp: '2 days ago',
    icon: Icons.trending_down_outlined,
    read: true,
  ),
];
