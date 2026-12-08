import 'package:flutter_test/flutter_test.dart';
import 'package:flutter/material.dart';
import 'package:hms/app/hms_app.dart';
import 'package:hms/features/listings/presentation/home_screen.dart';
import 'package:hms/features/onboarding/data/onboarding_repository.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:hms/app/dependencies.dart';
import 'helpers/test_dependencies.dart';

void main() {
  // These tests are about later launches; onboarding has its own tests.
  late AppDependencies deps;
  setUp(() {
    deps = testDependencies();
    addTearDown(deps.dispose);
    SharedPreferences.setMockInitialValues({
      OnboardingRepository.completedKey: true,
    });
  });

  testWidgets('HMS launches to splash screen', (tester) async {
    await tester.pumpWidget(
      HmsApp(
        dependencies: deps,
        splashMinDisplay: const Duration(milliseconds: 100),
      ),
    );

    expect(find.byKey(const ValueKey('splash-wordmark')), findsOneWidget);
    // Allow the splash timer to fire and navigation to complete so no
    // pending timers remain when the widget tree is torn down.
    await tester.pump(const Duration(milliseconds: 200));
    await tester.pumpWidget(const SizedBox.shrink());
  });

  testWidgets('Splash navigates to login', (tester) async {
    await tester.pumpWidget(
      HmsApp(
        dependencies: deps,
        splashMinDisplay: const Duration(milliseconds: 100),
      ),
    );
    await tester.pump(const Duration(milliseconds: 200));
    await tester.pump();

    expect(find.text('Phone Number'), findsOneWidget);
    await tester.pumpWidget(const SizedBox.shrink());
  });

  testWidgets('Home renders properties after loading', (tester) async {
    await tester.pumpWidget(
      withDependencies(deps, const MaterialApp(home: HomeScreen())),
    );

    expect(find.text('Explore properties'), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 350));
    await tester.pump();

    expect(find.text('Mr Chanda BH'), findsOneWidget);
    await tester.pumpWidget(const SizedBox.shrink());
  });
}
