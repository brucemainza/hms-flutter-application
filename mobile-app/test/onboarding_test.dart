import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/app/hms_app.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/storage/key_value_store.dart';
import 'package:hms/features/onboarding/data/onboarding_data.dart';
import 'package:hms/features/onboarding/data/onboarding_repository.dart';
import 'package:hms/features/onboarding/presentation/onboarding_screen.dart';
import 'package:hms/features/onboarding/presentation/onboarding_viewmodel.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:hms/app/dependencies.dart';
import 'helpers/test_dependencies.dart';

/// A [KeyValueStore] in memory that can be told to fail.
class MemoryStore implements KeyValueStore {
  final values = <String, bool>{};
  bool failing = false;

  @override
  Future<bool?> getBool(String key) async {
    if (failing) throw StateError('storage unavailable');
    return values[key];
  }

  @override
  Future<void> setBool(String key, bool value) async {
    if (failing) throw StateError('storage unavailable');
    values[key] = value;
  }
}

late AppDependencies deps;

void phone(WidgetTester tester, [Size size = const Size(412, 915)]) {
  tester.view.devicePixelRatio = 1;
  tester.view.physicalSize = size;
  addTearDown(tester.view.reset);
}

Future<void> settle(WidgetTester tester) async {
  for (var i = 0; i < 12; i++) {
    await tester.pump(const Duration(milliseconds: 150));
  }
}

/// Launches the whole app from the splash screen.
Future<void> launch(WidgetTester tester) async {
  await tester.pumpWidget(
    HmsApp(
      dependencies: deps,
      splashMinDisplay: const Duration(milliseconds: 50),
    ),
  );
  await settle(tester);
}

Future<bool?> savedCompletion() async => (await SharedPreferences.getInstance())
    .getBool(OnboardingRepository.completedKey);

Finder button(String text) => find.widgetWithText(ElevatedButton, text);

void main() {
  setUp(() {
    deps = testDependencies();
    addTearDown(deps.dispose);
    SharedPreferences.setMockInitialValues({});
  });

  group('first launch', () {
    testWidgets('pages through to the end, then signs in', (tester) async {
      phone(tester);
      await launch(tester);

      final pages = onboardingPages;
      for (var i = 0; i < pages.length; i++) {
        expect(find.text(pages[i].title), findsOneWidget);
        expect(
          find.bySemanticsLabel('Page ${i + 1} of ${pages.length}'),
          findsOneWidget,
        );
        if (i < pages.length - 1) {
          await tester.tap(button('Next'));
          await settle(tester);
        }
      }
      expect(button('Get started'), findsOneWidget);
      expect(find.text('Skip'), findsOneWidget); // Faded out, not removed.

      await tester.tap(find.text('I already have an account'));
      await settle(tester);

      expect(find.text('Phone Number'), findsOneWidget);
      expect(await savedCompletion(), isTrue);
    });

    testWidgets('Get started opens sign up, with sign in underneath', (
      tester,
    ) async {
      phone(tester);
      await launch(tester);
      for (var i = 0; i < onboardingPages.length - 1; i++) {
        await tester.drag(find.byType(PageView), const Offset(-400, 0));
        await settle(tester);
      }
      expect(find.text(onboardingPages.last.title), findsOneWidget);

      await tester.tap(button('Get started'));
      await settle(tester);
      expect(find.widgetWithText(ElevatedButton, 'Sign Up'), findsOneWidget);

      await tester.pageBack();
      await settle(tester);
      expect(find.text('Phone Number'), findsOneWidget);
      expect(await savedCompletion(), isTrue);
    });

    testWidgets('Skip goes straight to sign in', (tester) async {
      phone(tester);
      await launch(tester);

      await tester.tap(find.text('Skip'));
      await settle(tester);

      expect(find.text('Phone Number'), findsOneWidget);
      expect(await savedCompletion(), isTrue);
    });

    testWidgets('system back returns to the previous page', (tester) async {
      phone(tester);
      await launch(tester);
      await tester.tap(button('Next'));
      await settle(tester);
      expect(find.text(onboardingPages[1].title), findsOneWidget);

      await tester.binding.handlePopRoute();
      await settle(tester);

      expect(find.text(onboardingPages[0].title), findsOneWidget);
    });
  });

  testWidgets('later launches skip onboarding', (tester) async {
    SharedPreferences.setMockInitialValues({
      OnboardingRepository.completedKey: true,
    });
    phone(tester);
    await launch(tester);

    expect(find.text(onboardingPages.first.title), findsNothing);
    expect(find.text('Phone Number'), findsOneWidget);
  });

  for (final size in const [Size(360, 640), Size(412, 915), Size(800, 1280)]) {
    testWidgets('every page fits a ${size.width.toInt()}x'
        '${size.height.toInt()} screen', (tester) async {
      phone(tester, size);
      await tester.pumpWidget(
        withDependencies(deps, const MaterialApp(home: OnboardingScreen())),
      );
      await settle(tester);
      for (var i = 0; i < onboardingPages.length; i++) {
        // An overflow anywhere on the page would be reported here.
        expect(tester.takeException(), isNull, reason: 'page ${i + 1}');
        expect(find.text(onboardingPages[i].title), findsOneWidget);
        if (i < onboardingPages.length - 1) {
          await tester.tap(button('Next'));
          await settle(tester);
        }
      }
    });
  }

  group('OnboardingRepository', () {
    test('remembers completion', () async {
      final store = MemoryStore();
      final repository = OnboardingRepository(store: store);

      expect(await repository.hasCompleted(), isFalse);
      await repository.markCompleted();
      expect(await repository.hasCompleted(), isTrue);
    });

    test('storage failures show onboarding instead of crashing', () async {
      final store = MemoryStore()..failing = true;
      final repository = OnboardingRepository(store: store);

      expect(await repository.hasCompleted(), isFalse);
      await expectLater(repository.markCompleted(), completes);
    });
  });

  group('OnboardingViewModel', () {
    test('tracks the page and knows the last one', () {
      final viewModel = OnboardingViewModel(
        repository: OnboardingRepository(store: MemoryStore()),
      );
      final last = viewModel.pages.length - 1;

      expect(viewModel.nextIndex, 1);
      viewModel.showPage(99);
      expect(viewModel.index, last);
      expect(viewModel.isLast, isTrue);
      expect(viewModel.nextIndex, isNull);
      viewModel.showPage(-3);
      expect(viewModel.index, 0);
      viewModel.dispose();
    });

    test('StartupViewModel routes by completion', () async {
      final store = MemoryStore();
      final startup = StartupViewModel(
        onboarding: OnboardingRepository(store: store),
      );

      expect(await startup.startupRoute(), Routes.onboarding);
      store.values[OnboardingRepository.completedKey] = true;
      expect(await startup.startupRoute(), Routes.login);
    });
  });
}
