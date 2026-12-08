import 'package:hms/features/notifications/data/notification_data.dart';
import 'package:hms/features/notifications/domain/app_notification.dart';

class NotificationRepository {
  const NotificationRepository();

  List<AppNotification> fetchNotifications() => notificationItems;
}
