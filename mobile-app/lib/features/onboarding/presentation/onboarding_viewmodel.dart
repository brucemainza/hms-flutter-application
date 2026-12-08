import 'dart:async';

import 'package:hms/app/routes.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/onboarding/data/onboarding_repository.dart';
import 'package:hms/features/onboarding/domain/onboarding_page.dart';

/// Which introduction page is showing, and finishing the introduction.
class OnboardingViewModel extends BaseViewModel {
  OnboardingViewModel({this.repository = const OnboardingRepository()});

  final OnboardingRepository repository;
  int _index = 0;

  List<OnboardingPage> get pages => repository.pages;
  int get index => _index;
  OnboardingPage get page => pages[_index];
  bool get isLast => _index == pages.length - 1;

  /// Call when the user swipes to [value].
  void showPage(int value) {
    final clamped = value.clamp(0, pages.length - 1);
    if (clamped == _index) return;
    _index = clamped;
    notify();
  }

  /// The page after this one, or null on the last page.
  int? get nextIndex => isLast ? null : _index + 1;

  /// Remembers that the introduction is done, whether finished or skipped.
  Future<void> complete() => repository.markCompleted();
}

/// Decides where the app goes once the splash screen has shown.
class StartupViewModel {
  const StartupViewModel({this.onboarding = const OnboardingRepository()});

  final OnboardingRepository onboarding;

  /// The introduction on first launch, otherwise sign in.
  Future<String> startupRoute() async {
    // TODO: send signed-in users home once sessions are stored.
    return await onboarding.hasCompleted() ? Routes.login : Routes.onboarding;
  }
}
