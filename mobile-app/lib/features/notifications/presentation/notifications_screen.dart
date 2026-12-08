import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/notifications/domain/app_notification.dart';
import 'package:hms/features/notifications/presentation/notifications_viewmodel.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:provider/provider.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  late final viewModel = NotificationsViewModel(repository: context.read());

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: HmsAppBar(title: 'Notifications'),
      body: ListView.builder(
        padding: const EdgeInsets.all(8),
        itemCount: viewModel.notifications.length,
        itemBuilder: (context, index) {
          final notification = viewModel.notifications[index];
          return _NotificationCard(notification: notification);
        },
      ),
      bottomNavigationBar: const HmsBottomNavigationDock(),
    );
  }
}

class _NotificationCard extends StatelessWidget {
  const _NotificationCard({required this.notification});

  final AppNotification notification;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.symmetric(vertical: 6, horizontal: 8),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: notification.read
            ? Colors.white
            : brandPrimary.withValues(alpha: 0.08),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(
          color: notification.read
              ? Colors.grey.withValues(alpha: 0.2)
              : brandPrimary.withValues(alpha: 0.3),
        ),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: notification.read
                  ? Colors.grey.withValues(alpha: 0.1)
                  : brandPrimary.withValues(alpha: 0.2),
            ),
            child: Icon(
              notification.icon,
              color: notification.read ? Colors.grey : brandPrimary,
              size: 24,
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  notification.title,
                  style: TextStyle(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    color: Colors.black87,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  notification.message,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 13,
                    color: Colors.grey[600],
                    fontWeight: FontWeight.w400,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  notification.timestamp,
                  style: TextStyle(
                    fontSize: 12,
                    color: Colors.grey[500],
                    fontWeight: FontWeight.w400,
                  ),
                ),
              ],
            ),
          ),
          if (!notification.read)
            Padding(
              padding: const EdgeInsets.only(left: 8),
              child: Container(
                width: 8,
                height: 8,
                decoration: const BoxDecoration(
                  shape: BoxShape.circle,
                  color: brandAccent,
                ),
              ),
            ),
        ],
      ),
    );
  }
}
