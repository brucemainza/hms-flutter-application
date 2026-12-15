import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/app/hms_app.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/utils/formatters.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:hms/features/listings/presentation/add_listing_screen.dart';
import 'package:hms/features/listings/presentation/add_listing_viewmodel.dart';
import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/data/location_repository.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:hms/features/location/presentation/location_picker_screen.dart';
import 'package:hms/features/location/presentation/location_picker_viewmodel.dart';
import 'package:hms/features/onboarding/data/onboarding_repository.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:hms/app/dependencies.dart';
import 'helpers/test_dependencies.dart';

class FakeGeocoder implements Geocoder {
  const FakeGeocoder();

  @override
  Future<List<PickedLocation>> search(String query) async {
    if (query != 'Woodlands') return const [];
    return const [
      PickedLocation(
        latitude: -15.43,
        longitude: 28.33,
        address: 'Woodlands, Lusaka',
      ),
    ];
  }

  @override
  Future<String?> describe(GeoPoint point) async => 'Dropped near Lusaka';

  @override
  Future<String?> area(GeoPoint point) async => 'Lusaka';
}

const location = PickedLocation(
  latitude: -15.4,
  longitude: 28.3,
  address: 'Kalingalinga, Lusaka',
);

void tall(WidgetTester tester) {
  tester.view.devicePixelRatio = 1;
  tester.view.physicalSize = const Size(430, 2400);
  addTearDown(tester.view.reset);
}

Future<void> settle(WidgetTester tester) async {
  for (var i = 0; i < 10; i++) {
    await tester.pump(const Duration(milliseconds: 150));
  }
}

Future<void> start(WidgetTester tester, [String? route, Object? args]) async {
  tall(tester);
  await tester.pumpWidget(
    HmsApp(
      dependencies: deps,
      splashMinDisplay: const Duration(milliseconds: 50),
    ),
  );
  await settle(tester);
  if (route == null) return;
  final navigator = tester.state<NavigatorState>(find.byType(Navigator).first);
  navigator.pushNamedAndRemoveUntil(route, (_) => false, arguments: args);
  await settle(tester);
}

Future<void> tap(WidgetTester tester, Finder finder) async {
  await tester.ensureVisible(finder.first);
  await tester.pump();
  await tester.tap(finder.first);
  await settle(tester);
}

/// Unmounts the app and lets any pending timers finish. Any exception
/// raised along the way fails the test.
Future<void> finish(WidgetTester tester) async {
  await tester.pumpWidget(const SizedBox.shrink());
  await tester.pump(const Duration(seconds: 12));
}

Future<void> fill(WidgetTester tester, String label, String value) async {
  final field = find.byKey(ValueKey(label));
  await tester.ensureVisible(field.first);
  await tester.enterText(field.first, value);
  await tester.pump();
}

late AppDependencies deps;

House sample(ListingType type) =>
    deps.listings.all.firstWhere((house) => house.type == type);

void main() {
  setUp(() {
    deps = testDependencies();
    addTearDown(deps.dispose);
    // Start at sign in; onboarding has its own tests.
    SharedPreferences.setMockInitialValues({
      OnboardingRepository.completedKey: true,
    });
  });

  testWidgets('login and sign up have no role choice', (tester) async {
    await start(tester);
    expect(find.text('Student'), findsNothing);
    expect(find.text('Landlord'), findsNothing);
    await tester.enterText(find.byType(TextField).at(0), '0977000000');
    await tester.enterText(find.byType(TextField).at(1), 'secret');
    await tap(tester, find.widgetWithText(ElevatedButton, 'Login'));
    expect(find.text('Explore properties'), findsOneWidget);
    await finish(tester);
  });

  testWidgets('sign up goes through verification to home', (tester) async {
    await start(tester);
    await tap(tester, find.text('Register here'));
    final values = ['Test Person', '0977000000', 'a@b.com', 'secret', 'secret'];
    for (var i = 0; i < values.length; i++) {
      final field = find.byType(TextField).at(i);
      await tester.ensureVisible(field);
      await tester.enterText(field, values[i]);
    }
    await tap(tester, find.widgetWithText(ElevatedButton, 'Sign Up'));
    expect(find.text('Email verification'), findsOneWidget);
    for (var i = 0; i < 6; i++) {
      // Field 0 is the read-only email address.
      await tester.enterText(find.byType(TextField).at(i + 1), '1');
    }
    await tap(tester, find.widgetWithText(ElevatedButton, 'Verify'));
    expect(find.text('Explore properties'), findsOneWidget);
    await finish(tester);
  });

  testWidgets('central button opens the add form, tabs switch', (tester) async {
    await start(tester, Routes.home);
    await tap(tester, find.text('Properties'));
    expect(find.text('No properties listed yet'), findsOneWidget);
    await tap(tester, find.byTooltip('Add a property'));
    expect(find.text('What are you listing?'), findsOneWidget);
    await tap(tester, find.byTooltip('Close'));
    await tap(tester, find.text('Saved'));
    await tap(tester, find.text('Profile'));
    expect(find.text('Payout details'), findsOneWidget);
    await tap(tester, find.text('Home'));
    expect(find.text('Explore properties'), findsOneWidget);
    await finish(tester);
  });

  testWidgets('home filters by listing type', (tester) async {
    await start(tester, Routes.home);
    await tap(tester, find.widgetWithText(ChoiceChip, 'For sale'));
    expect(find.text('Ibex Hill House'), findsOneWidget);
    expect(find.text('Mr Chanda BH'), findsNothing);
    await tap(tester, find.widgetWithText(ChoiceChip, 'All'));
    expect(find.text('Mr Chanda BH'), findsOneWidget);
    await finish(tester);
  });

  testWidgets('a house for sale offers contact only', (tester) async {
    await start(tester, Routes.houseDetail, sample(ListingType.sale));
    expect(find.text('Contact seller'), findsOneWidget);
    expect(find.text('Rent now'), findsNothing);
    expect(find.text('View Rooms'), findsNothing);
    expect(find.text('Mobile money pay'), findsNothing);
    await tap(tester, find.text('Contact seller'));
    expect(find.text('Call'), findsOneWidget);
    expect(find.text('WhatsApp'), findsWidgets);
    await finish(tester);
  });

  testWidgets('renting a house pays by mobile money', (tester) async {
    final house = sample(ListingType.rental);
    await start(tester, Routes.houseDetail, house);
    await tap(tester, find.text('Rent now'));
    await tap(tester, find.widgetWithText(ElevatedButton, 'Continue'));
    final total = kwacha(house.price + house.deposit);
    await tap(tester, find.text('Pay $total'));
    await tap(tester, find.text('MTN Money'));
    await tap(tester, find.text('Pay $total').last);
    expect(find.textContaining('An MTN Money request'), findsOneWidget);
    expect(find.text(house.name), findsOneWidget);
    await tester.pump(const Duration(seconds: 4));
    await settle(tester);
    expect(find.textContaining('Your rental at ${house.name}'), findsOneWidget);
    await tap(tester, find.text('View receipt'));
    expect(find.text('Total: $total'), findsOneWidget);
    await finish(tester);
  });

  testWidgets('boarding house books a room', (tester) async {
    await start(tester, Routes.houseDetail, sample(ListingType.boardingHouse));
    await tap(tester, find.text('View Rooms'));
    await tap(tester, find.text('Book now'));
    expect(find.text('When would you like to move in?'), findsOneWidget);
    await finish(tester);
  });

  for (final type in ListingType.values) {
    testWidgets('adding a ${type.name} publishes it', (tester) async {
      tall(tester);
      final viewModel = AddListingViewModel(
        listings: deps.listings,
        media: deps.media,
      );
      await tester.pumpWidget(
        MaterialApp(
          home: AddListingScreen(viewModel: viewModel),
          onGenerateRoute: (settings) => MaterialPageRoute(
            builder: (_) => const Scaffold(body: Text('published')),
          ),
        ),
      );
      Future<void> next() =>
          tap(tester, find.widgetWithText(ElevatedButton, 'Continue'));

      await next();
      expect(viewModel.step, ListingStep.type, reason: 'type is required');
      await tap(tester, find.text(type.label));
      await next();

      await next();
      expect(viewModel.step, ListingStep.details, reason: 'details required');
      await fill(tester, 'Title', 'My place');
      await fill(tester, 'Description', 'Quiet and clean');
      if (type == ListingType.sale) {
        await fill(tester, 'Asking price (K)', '850000');
      }
      if (type == ListingType.rental) {
        await fill(tester, 'Monthly rent (K)', '4500');
      }
      await fill(tester, 'Contact name', 'Owner');
      await fill(tester, 'Contact phone / WhatsApp', '0977123456');
      await next();

      if (type == ListingType.boardingHouse) {
        expect(viewModel.step, ListingStep.rooms);
        await tap(tester, find.text('Single room'));
        await fill(tester, 'Number available', '4');
        await fill(tester, 'Monthly rent per room (K)', '1200');
        await tap(tester, find.text('Add another room type'));
        await tap(tester, find.text('Double room').last);
        await tester.enterText(
          find.byKey(const ValueKey('Monthly rent per room (K)')).last,
          '900',
        );
        await next();
      }

      expect(viewModel.step, ListingStep.location);
      await next();
      expect(viewModel.step, ListingStep.location, reason: 'map pin needed');
      await tester.pump(const Duration(seconds: 5));
      viewModel.setLocation(location);
      await settle(tester);
      await next();

      expect(viewModel.step, ListingStep.review);
      // Going back keeps what was typed.
      await tap(tester, find.byTooltip('Back'));
      await next();
      await tap(tester, find.widgetWithText(ElevatedButton, 'Publish listing'));
      expect(find.text('published'), findsOneWidget);

      final added = deps.listings.all.first;
      expect(added.isMine, isTrue);
      expect(added.type, type);
      expect(added.location, location.address);
      expect(added.latitude, location.latitude);
      switch (type) {
        case ListingType.boardingHouse:
          expect(added.price, 900);
          expect(added.availableSpaces, 5);
          expect(added.rooms.length, 2);
        case ListingType.rental:
          expect(added.price, 4500);
        case ListingType.sale:
          expect(added.price, 850000);
          expect(added.paymentMethods, isEmpty);
      }
      await finish(tester);
    });
  }

  testWidgets('location search, no match, then pin on the map', (tester) async {
    tall(tester);
    final viewModel = LocationPickerViewModel(
      locations: LocationRepository(
        geocoder: const FakeGeocoder(),
        locator: const NoDeviceLocation(),
      ),
    );
    await tester.pumpWidget(
      MaterialApp(home: LocationPickerScreen(viewModel: viewModel)),
    );
    final button = find.widgetWithText(ElevatedButton, 'Use this location');
    expect(tester.widget<ElevatedButton>(button).onPressed, isNull);

    await tester.enterText(find.byType(TextField), 'Nowhere');
    await settle(tester);
    expect(find.textContaining('tap the exact spot'), findsOneWidget);
    // Typed text alone never becomes the location.
    expect(viewModel.selected, isNull);

    await tester.enterText(find.byType(TextField), 'Woodlands');
    await settle(tester);
    await tap(tester, find.text('Woodlands, Lusaka'));
    expect(viewModel.selected!.latitude, -15.43);

    await viewModel.pinAt(const GeoPoint(-15.5, 28.4));
    await settle(tester);
    expect(find.text('Dropped near Lusaka'), findsOneWidget);
    expect(tester.widget<ElevatedButton>(button).onPressed, isNotNull);
    await finish(tester);
  });

  testWidgets('every route builds', (tester) async {
    const routes = [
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
    for (final route in routes) {
      await start(tester, route);
      await finish(tester);
    }
  });
}
