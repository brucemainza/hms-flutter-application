import 'package:hms/features/notifications/domain/notification_repository.dart';
import 'package:hms/features/notifications/domain/app_notification.dart';

class NotificationsViewModel {
  const NotificationsViewModel({required this._repository});

  final NotificationRepository _repository;

  List<AppNotification> get notifications => _repository.fetchNotifications();
}
