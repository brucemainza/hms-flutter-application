import 'package:hms/features/notifications/data/notification_repository.dart';
import 'package:hms/features/notifications/domain/app_notification.dart';

class NotificationsViewModel {
  const NotificationsViewModel({
    this._repository = const NotificationRepository(),
  });

  final NotificationRepository _repository;

  List<AppNotification> get notifications => _repository.fetchNotifications();
}
