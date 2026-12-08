import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/utils/ui_feedback.dart';
import 'package:hms/features/listings/domain/room.dart';
import 'package:hms/features/listings/presentation/enquire_viewmodel.dart';
import 'package:hms/shared/widgets/app_chrome.dart';

class EnquireScreen extends StatefulWidget {
  const EnquireScreen({super.key, required this.room});

  final Room room;

  @override
  State<EnquireScreen> createState() => _EnquireScreenState();
}

class _EnquireScreenState extends State<EnquireScreen> {
  final viewModel = const EnquireViewModel();
  late final TextEditingController messageController = TextEditingController(
    text: viewModel.initialMessage,
  );

  @override
  void dispose() {
    messageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const HmsAppBar(title: 'Enquire about this room'),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Send a message to the property owner before you book.',
            style: TextStyle(color: grayText),
          ),
          const SizedBox(height: 14),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final question in viewModel.quickQuestions)
                ActionChip(
                  label: Text(question),
                  onPressed: () => messageController.text = question,
                ),
            ],
          ),
          const SizedBox(height: 18),
          const Text(
            'Your message',
            style: TextStyle(fontWeight: FontWeight.w800),
          ),
          const SizedBox(height: 6),
          TextField(
            controller: messageController,
            maxLines: 3,
            textCapitalization: TextCapitalization.sentences,
          ),
          const SizedBox(height: 20),
          ElevatedButton(
            onPressed: () {
              showSnack(context, viewModel.send(messageController.text));
            },
            child: const Text('Send enquiry'),
          ),
          const SizedBox(height: 12),
          const Text(
            'Replies will be sent by SMS or WhatsApp.',
            textAlign: TextAlign.center,
            style: TextStyle(color: grayText, fontSize: 12),
          ),
        ],
      ),
    );
  }
}
