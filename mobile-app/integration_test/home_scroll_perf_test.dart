// Measures how smoothly Home scrolls on a real phone.
//
// Run in profile mode (debug builds are always slower):
//   flutter drive --profile -d <device> \
//     --driver=test_driver/perf_driver.dart \
//     --target=integration_test/home_scroll_perf_test.dart
//
// The frame timings land in build/home_scroll.timeline_summary.json.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/app/hms_app.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/features/onboarding/data/onboarding_repository.dart';
import 'package:integration_test/integration_test.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  // Draw every frame the screen asks for, like the real app, rather than
  // only when the test pumps.
  binding.framePolicy = LiveTestWidgetsFlutterBindingFramePolicy.fullyLive;

  testWidgets('Home scrolls smoothly', (tester) async {
    SharedPreferences.setMockInitialValues({
      OnboardingRepository.completedKey: true,
    });
    await tester.pumpWidget(
      const HmsApp(splashMinDisplay: Duration(milliseconds: 200)),
    );
    await tester.pumpAndSettle(const Duration(milliseconds: 100));
    tester
        .state<NavigatorState>(find.byType(Navigator).first)
        .pushNamedAndRemoveUntil(Routes.home, (_) => false);
    await tester.pumpAndSettle();
    // Let listing photos download and decode before measuring.
    await tester.pump(const Duration(seconds: 3));
    await tester.pumpAndSettle();

    final list = find.byType(CustomScrollView);
    await binding.traceAction(() async {
      for (var round = 0; round < 3; round++) {
        // Slow drags, like reading, then quick flings, like hunting.
        for (var i = 0; i < 4; i++) {
          await tester.timedDrag(
            list,
            const Offset(0, -300),
            const Duration(milliseconds: 500),
          );
        }
        await tester.fling(list, const Offset(0, -900), 2500);
        await tester.pumpAndSettle();
        await tester.fling(list, const Offset(0, 1800), 3000);
        await tester.pumpAndSettle();
      }
    }, reportKey: 'home_scroll');
  });
}
