// Opens every named route on its own. Any exception (a missing provider, a
// layout overflow, a crash while building) fails the test with its details.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/app/dependencies.dart';
import 'package:hms/app/hms_app.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/features/location/presentation/widgets/map_widgets.dart';
import 'package:hms/features/onboarding/data/onboarding_repository.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'helpers/test_dependencies.dart';

const everyRoute = [
  Routes.onboarding,
  Routes.login,
  Routes.signup,
  Routes.verification,
  Routes.home,
  Routes.saved,
  Routes.houseDetail,
  Routes.roomList,
  Routes.enquire,
  Routes.bookingCalendar,
  Routes.payment,
  Routes.bookingSummary,
  Routes.processing,
  Routes.failed,
  Routes.bookingDetail,
  Routes.offline,
  Routes.error,
  Routes.success,
  Routes.receipt,
  Routes.account,
  Routes.profile,
  Routes.myAccommodation,
  Routes.customerCare,
  Routes.settings,
  Routes.map,
  Routes.notifications,
  Routes.filters,
  Routes.lencoTest,
  Routes.market,
  Routes.serviceProfile,
  Routes.postService,
  Routes.myServices,
  Routes.manageCatalog,
  Routes.addCatalogItem,
  Routes.editCatalogItem,
  Routes.editService,
  Routes.allReviews,
  Routes.rateService,
  Routes.reviewSubmitted,
  Routes.myListings,
  Routes.addListing,
  Routes.listingPublished,
  Routes.payoutDetails,
];

Future<void> settle(WidgetTester tester) async {
  for (var i = 0; i < 10; i++) {
    await tester.pump(const Duration(milliseconds: 150));
  }
}

void main() {
  late AppDependencies deps;

  setUp(() {
    deps = testDependencies();
    addTearDown(deps.dispose);
    SharedPreferences.setMockInitialValues({
      OnboardingRepository.completedKey: true,
    });
    MapProvider.debugOverride = MapProvider.openStreetMap;
  });
  tearDown(() => MapProvider.debugOverride = null);

  for (final route in everyRoute) {
    testWidgets('$route opens', (tester) async {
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

      // The pushed route's result is not needed.
      // ignore: discarded_futures
      tester
          .state<NavigatorState>(find.byType(Navigator).first)
          .pushNamedAndRemoveUntil(route, (_) => false);
      await settle(tester);

      expect(find.byType(ErrorWidget), findsNothing);

      await tester.pumpWidget(const SizedBox.shrink());
      await tester.pump(const Duration(seconds: 12));
    });
  }
}
