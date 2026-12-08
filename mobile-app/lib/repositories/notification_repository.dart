part of '../main.dart';

class NotificationRepository {
  const NotificationRepository();

  List<AppNotification> fetchNotifications() => notificationItems;
}
