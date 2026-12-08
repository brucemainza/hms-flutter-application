import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/utils/ui_feedback.dart';
import 'package:hms/shared/widgets/app_chrome.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const HmsAppBar(title: 'My Profile'),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Center(
            child: CircleAvatar(
              radius: 38,
              backgroundColor: brandTint,
              child: Icon(Icons.person_outline, color: brandPrimary, size: 44),
            ),
          ),
          const SizedBox(height: 10),
          const Center(child: Chip(label: Text('Verified account'))),
          for (final field in const [
            ('Full name', 'Bruce Mainza'),
            ('Email address', 'bruce@example.com'),
            ('Phone number', '+260 97 123 4567'),
          ]) ...[
            Text(field.$1, style: const TextStyle(fontWeight: FontWeight.w700)),
            const SizedBox(height: 6),
            TextField(decoration: InputDecoration(hintText: field.$2)),
            const SizedBox(height: 14),
          ],
          ElevatedButton(
            onPressed: () => showSnack(context, 'Profile saved'),
            child: const Text('Save changes'),
          ),
        ],
      ),
    );
  }
}
