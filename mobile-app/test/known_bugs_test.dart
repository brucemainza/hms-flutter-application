// Characterization tests for known production bugs.
//
// Each test pins today's WRONG behaviour so the refactor cannot change it by
// accident. The phase that fixes a bug flips its test to the correct
// expectation and drops the "BUG" marker. See the cleanup plan's bug register.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/app/hms_app.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/features/auth/data/auth_repository.dart';
import 'package:hms/features/auth/presentation/login_screen.dart';
import 'package:hms/features/booking/presentation/booking_flow_screens.dart';
import 'package:hms/features/booking/presentation/success_screen.dart';
import 'package:hms/features/listings/presentation/catalog_viewmodel.dart';
import 'package:hms/features/location/presentation/widgets/map_widgets.dart';
import 'package:hms/features/onboarding/data/onboarding_repository.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:hms/app/dependencies.dart';
import 'helpers/test_dependencies.dart';
import 'package:hms/features/listings/data/in_memory_listing_repository.dart';
import 'package:hms/features/listings/data/mock_data.dart';

late AppDependencies deps;

Future<void> settle(WidgetTester tester) async {
  for (var i = 0; i < 10; i++) {
    await tester.pump(const Duration(milliseconds: 150));
  }
}

/// Opens the app on [route] with [arguments], past splash and onboarding.
Future<void> openOn(
  WidgetTester tester,
  String route, {
  Object? arguments,
}) async {
  tester.view.devicePixelRatio = 1;
  tester.view.physicalSize = const Size(412, 915);
  addTearDown(tester.view.reset);
  await tester.pumpWidget(
    HmsApp(
      dependencies: deps,
      splashMinDisplay: const Duration(milliseconds: 50),
    ),
  );
  await settle(tester);
  unawaitedPush(tester, route, arguments);
  await settle(tester);
}

void unawaitedPush(WidgetTester tester, String route, Object? arguments) {
  // The pushed route's result is not needed.
  // ignore: discarded_futures
  tester
      .state<NavigatorState>(find.byType(Navigator).first)
      .pushNamedAndRemoveUntil(route, (_) => false, arguments: arguments);
}

Future<void> close(WidgetTester tester) async {
  await tester.pumpWidget(const SizedBox.shrink());
  await tester.pump(const Duration(seconds: 12));
}

void main() {
  final catalog = CatalogViewModel(
    listings: InMemoryListingRepository(),
    clock: testClock,
  );
  final house = sampleListings[1];

  setUp(() {
    deps = testDependencies();
    addTearDown(deps.dispose);
    SharedPreferences.setMockInitialValues({
      OnboardingRepository.completedKey: true,
    });
    MapProvider.debugOverride = MapProvider.openStreetMap;
  });
  tearDown(() => MapProvider.debugOverride = null);

  testWidgets('BUG B1: processing always reports success after 3 seconds', (
    tester,
  ) async {
    final booking = catalog.rentalBooking(house);
    await openOn(tester, Routes.processing, arguments: booking);
    expect(find.byType(ProcessingScreen), findsOneWidget);

    // No payment request is made; a timer simply moves on to success.
    await tester.pump(const Duration(seconds: 3));
    await settle(tester);
    expect(find.byType(SuccessScreen), findsOneWidget);
    expect(find.textContaining(house.name), findsWidgets);
    await close(tester);
  });

  testWidgets('BUG B2: the failed screen shows made-up payment details', (
    tester,
  ) async {
    await openOn(tester, Routes.failed);
    expect(find.text('K1,450'), findsOneWidget);
    expect(find.text('+260 97 123 4567'), findsOneWidget);
    await close(tester);
  });

  testWidgets('BUG B2: retrying a failed payment books the sample house', (
    tester,
  ) async {
    await openOn(tester, Routes.failed);
    await tester.ensureVisible(find.text('Retry payment'));
    await tester.tap(find.text('Retry payment'));
    await settle(tester);
    expect(find.byType(ProcessingScreen), findsOneWidget);
    await tester.pump(const Duration(seconds: 3));
    await settle(tester);

    // The user's own booking is lost; the sample one succeeds instead.
    expect(find.byType(SuccessScreen), findsOneWidget);
    expect(find.textContaining(catalog.defaultHouse.name), findsWidgets);
    await close(tester);
  });

  test('BUG B4: login accepts any 10-digit phone number', () async {
    final result = await const AuthRepository().login(
      phone: '0000000000',
      password: 'x',
    );
    expect(result.success, isTrue);
  });

  testWidgets('BUG B9: a detail route without a house shows the sample one', (
    tester,
  ) async {
    await openOn(tester, Routes.houseDetail);
    expect(find.text(catalog.defaultHouse.name), findsWidgets);
    await close(tester);
  });

  testWidgets('BUG B9: an unknown route silently opens login', (tester) async {
    await openOn(tester, '/no-such-page');
    expect(find.byType(LoginScreen), findsOneWidget);
    await close(tester);
  });
}
