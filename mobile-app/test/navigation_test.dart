import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/app/hms_app.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/features/listings/presentation/add_listing_screen.dart';
import 'package:hms/features/listings/presentation/home_screen.dart';
import 'package:hms/features/location/presentation/map_screen.dart';
import 'package:hms/features/location/presentation/widgets/map_widgets.dart';
import 'package:hms/features/onboarding/data/onboarding_repository.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:hms/app/dependencies.dart';
import 'helpers/test_dependencies.dart';

late AppDependencies deps;

Future<void> settle(WidgetTester tester) async {
  for (var i = 0; i < 10; i++) {
    await tester.pump(const Duration(milliseconds: 150));
  }
}

/// Opens the app on [route], past splash and onboarding.
Future<void> openOn(WidgetTester tester, String route) async {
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
  tester
      .state<NavigatorState>(find.byType(Navigator).first)
      .pushNamedAndRemoveUntil(route, (_) => false);
  await settle(tester);
}

Future<void> close(WidgetTester tester) async {
  await tester.pumpWidget(const SizedBox.shrink());
  await tester.pump(const Duration(seconds: 12));
}

void main() {
  setUp(() {
    deps = testDependencies();
    addTearDown(deps.dispose);
    SharedPreferences.setMockInitialValues({
      OnboardingRepository.completedKey: true,
    });
    MapProvider.debugOverride = MapProvider.openStreetMap;
  });
  tearDown(() => MapProvider.debugOverride = null);

  testWidgets('the bottom bar has Map in the middle and no plus', (
    tester,
  ) async {
    await openOn(tester, Routes.home);
    final dock = find.byType(HmsBottomNavigationDock);
    final labels = ['Home', 'Properties', 'Map', 'Saved', 'Profile'];
    final xs = [
      for (final label in labels)
        tester
            .getCenter(find.descendant(of: dock, matching: find.text(label)))
            .dx,
    ];

    expect(xs, orderedEquals([...xs]..sort()), reason: 'left to right');
    final middle = tester.getCenter(dock).dx;
    expect((xs[2] - middle).abs(), lessThan(4), reason: 'Map is centred');
    expect(
      find.descendant(of: dock, matching: find.byIcon(Icons.add_rounded)),
      findsNothing,
    );
    await close(tester);
  });

  testWidgets('the add button floats bottom right, above the bar', (
    tester,
  ) async {
    await openOn(tester, Routes.home);
    final fab = find.byType(AddListingFab);
    final dock = find.byType(HmsBottomNavigationDock);

    expect(fab, findsOneWidget);
    expect(tester.getCenter(fab).dx, greaterThan(412 * 0.75));
    expect(
      tester.getBottomLeft(fab).dy,
      lessThanOrEqualTo(tester.getTopLeft(dock).dy),
    );

    await tester.tap(find.byTooltip('Add a property'));
    await settle(tester);
    expect(find.byType(AddListingScreen), findsOneWidget);
    await close(tester);
  });

  for (final (route, hasFab) in const [
    (Routes.home, true),
    (Routes.myListings, true),
    (Routes.saved, true),
    (Routes.account, true),
    (Routes.map, false),
  ]) {
    testWidgets('$route ${hasFab ? 'has' : 'has no'} add button', (
      tester,
    ) async {
      await openOn(tester, route);
      expect(
        find.byType(AddListingFab),
        hasFab ? findsOneWidget : findsNothing,
      );
      await close(tester);
    });
  }

  testWidgets('the Map tab opens the map with the bar, highlighted', (
    tester,
  ) async {
    await openOn(tester, Routes.home);
    final dock = find.byType(HmsBottomNavigationDock);

    await tester.tap(find.descendant(of: dock, matching: find.text('Map')));
    await settle(tester);

    expect(find.byType(MapScreen), findsOneWidget);
    expect(tester.widget<HmsBottomNavigationDock>(dock).current, HmsTab.map);
    // Back returns to Home, like the other tabs.
    await tester.pageBack();
    await settle(tester);
    expect(find.byType(HomeScreen), findsOneWidget);
    await close(tester);
  });

  testWidgets('a map opened for one listing has no bottom bar', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(412, 915);
    addTearDown(tester.view.reset);
    final house = deps.listings.all.firstWhere((h) => h.hasCoordinates);
    await tester.pumpWidget(
      withDependencies(deps, MaterialApp(home: MapScreen(focus: house))),
    );
    await settle(tester);

    expect(find.byType(HmsBottomNavigationDock), findsNothing);
    await close(tester);
  });
}
