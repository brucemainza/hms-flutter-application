import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:hms/core/storage/key_value_store.dart';
import 'package:hms/features/onboarding/data/onboarding_data.dart';
import 'package:hms/features/onboarding/domain/onboarding_page.dart';

/// The first-launch introduction: its pages, and whether it has been seen.
class OnboardingRepository {
  const OnboardingRepository({this.store = const SharedPreferencesStore()});

  static const completedKey = 'onboarding_completed';

  final KeyValueStore store;

  List<OnboardingPage> get pages => onboardingPages;

  /// Whether the introduction has been finished or skipped on this device.
  /// If storage cannot be read, it is shown again rather than blocking launch.
  Future<bool> hasCompleted() async {
    try {
      return await store.getBool(completedKey) ?? false;
    } on Object catch (error) {
      debugPrint('Could not read onboarding state: $error');
      return false;
    }
  }

  /// Remembers that the introduction has been seen. If saving fails, the user
  /// just sees it again next launch, so the failure is logged and ignored.
  Future<void> markCompleted() async {
    try {
      await store.setBool(completedKey, true);
    } on Object catch (error) {
      debugPrint('Could not save onboarding state: $error');
    }
  }
}
