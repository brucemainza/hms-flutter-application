import 'package:hms/features/notifications/data/notification_data.dart';
import 'package:hms/features/notifications/domain/app_notification.dart';
import 'package:hms/features/notifications/domain/notification_repository.dart';

/// Built-in sample notifications, until a backend sends real ones.
class SampleNotificationRepository implements NotificationRepository {
  const SampleNotificationRepository();

  @override
  List<AppNotification> fetchNotifications() => notificationItems;
}
