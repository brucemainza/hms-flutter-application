part of '../main.dart';

class NotificationsViewModel {
  const NotificationsViewModel({
    this._repository = const NotificationRepository(),
  });

  final NotificationRepository _repository;

  List<AppNotification> get notifications => _repository.fetchNotifications();
}
