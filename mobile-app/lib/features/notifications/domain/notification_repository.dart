import 'package:hms/features/notifications/domain/app_notification.dart';

/// The user's notifications.
abstract interface class NotificationRepository {
  List<AppNotification> fetchNotifications();
}
