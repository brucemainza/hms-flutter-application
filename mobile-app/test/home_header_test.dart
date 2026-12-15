import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/features/listings/presentation/home_screen.dart';
import 'package:hms/features/listings/presentation/home_viewmodel.dart';
import 'package:hms/features/listings/presentation/widgets/home_header.dart';
import 'package:hms/features/location/data/device_location.dart';
import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/data/geo/geocoder_decorators.dart';
import 'package:hms/features/location/data/geo/nominatim_geocoder.dart';
import 'package:hms/features/location/data/location_repository.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:hms/features/listings/data/in_memory_listing_repository.dart';
import 'helpers/test_dependencies.dart';

const lusaka = GeoPoint(-15.4167, 28.2833);

/// A [DeviceLocator] with a scripted answer.
class FakeLocator implements DeviceLocator {
  FakeLocator({this.point = lusaka, this.problem});

  GeoPoint point;
  DeviceLocationProblem? problem;
  final openedSettingsFor = <DeviceLocationProblem>[];
  int requests = 0;

  @override
  Future<GeoPoint> currentPosition() async {
    requests++;
    final problem = this.problem;
    if (problem != null) throw DeviceLocationException(problem);
    return point;
  }

  @override
  Future<bool> openSettingsFor(DeviceLocationProblem problem) async {
    openedSettingsFor.add(problem);
    return true;
  }
}

/// A [Geocoder] that only names areas.
class AreaGeocoder implements Geocoder {
  AreaGeocoder({this.name = 'Lusaka', this.fails = false});

  String? name;
  bool fails;

  @override
  Future<String?> area(GeoPoint point) async {
    if (fails) throw const GeocoderException('offline');
    return name;
  }

  @override
  Future<String?> describe(GeoPoint point) async => null;

  @override
  Future<List<PickedLocation>> search(String query) async => const [];
}

LocationRepository repositoryWith(FakeLocator locator, [AreaGeocoder? geo]) =>
    LocationRepository(geocoder: geo ?? AreaGeocoder(), locator: locator);

void main() {
  late InMemoryListingRepository listings;
  setUp(() => listings = InMemoryListingRepository(latency: Duration.zero));
  tearDown(() => listings.dispose());

  group('area names', () {
    test('Nominatim asks at town level and names the town', () async {
      late Uri asked;
      final geocoder = NominatimGeocoder(
        client: MockClient((request) async {
          asked = request.url;
          return http.Response(
            jsonEncode({
              'address': {
                'suburb': 'Kabulonga',
                'city': 'Lusaka',
                'state': 'Lusaka Province',
                'country': 'Zambia',
              },
            }),
            200,
          );
        }),
      );

      expect(await geocoder.area(lusaka), 'Lusaka');
      expect(asked.path, '/reverse');
      expect(asked.queryParameters['zoom'], '10');
    });

    test('falls back from city to town, village and wider areas', () {
      const formatter = AddressFormatter();
      expect(
        formatter.area({
          'address': {'town': 'Kafue', 'state': 'Lusaka Province'},
        }),
        'Kafue',
      );
      expect(
        formatter.area({
          'address': {'state': 'Central Province'},
        }),
        'Central Province',
      );
      expect(formatter.area({'address': <String, Object?>{}}), isNull);
    });

    test('nearby points share a cached area', () async {
      var asked = 0;
      final cache = CachingGeocoder(
        NominatimGeocoder(
          client: MockClient((_) async {
            asked++;
            return http.Response(
              jsonEncode({
                'address': {'city': 'Lusaka'},
              }),
              200,
            );
          }),
        ),
      );

      await cache.area(const GeoPoint(-15.4161, 28.2831));
      await cache.area(const GeoPoint(-15.4189, 28.2802));
      expect(asked, 1);
    });
  });

  group('LocationRepository.currentArea', () {
    test('names where the device is and remembers it', () async {
      final repository = repositoryWith(FakeLocator());
      final area = await repository.currentArea();

      expect(area.name, 'Lusaka');
      expect(area.point, lusaka);
      expect(repository.lastKnownArea, area);
    });

    test('still returns the position if naming it fails', () async {
      final area = await repositoryWith(
        FakeLocator(),
        AreaGeocoder(fails: true),
      ).currentArea();

      expect(area.name, CurrentArea.unnamed);
    });

    test('reports why the position is unknown', () {
      final repository = repositoryWith(
        FakeLocator(problem: DeviceLocationProblem.denied),
      );
      expect(
        repository.currentArea(),
        throwsA(
          isA<DeviceLocationException>().having(
            (e) => e.problem,
            'problem',
            DeviceLocationProblem.denied,
          ),
        ),
      );
    });
  });

  group('HomeViewModel location', () {
    test('locating, then the town', () async {
      final viewModel = HomeViewModel(
        listings: listings,
        locations: repositoryWith(FakeLocator()),
      );
      expect(viewModel.locationLabel, HomeViewModel.locatingLabel);

      await viewModel.loadLocation();

      expect(viewModel.locationStatus, HeaderLocationStatus.found);
      expect(viewModel.locationLabel, 'Lusaka');
      viewModel.dispose();
    });

    test('location off; tapping opens settings, then tries again', () async {
      final locator = FakeLocator(problem: DeviceLocationProblem.deniedForever);
      final viewModel = HomeViewModel(
        listings: listings,
        locations: repositoryWith(locator),
      );

      await viewModel.loadLocation();
      expect(viewModel.locationLabel, HomeViewModel.offLabel);

      locator.problem = null; // The user allowed it in settings.
      await viewModel.retryLocation();

      expect(locator.openedSettingsFor, [DeviceLocationProblem.deniedForever]);
      expect(viewModel.locationLabel, 'Lusaka');
      viewModel.dispose();
    });

    test('a later failure keeps the town already shown', () async {
      final locator = FakeLocator();
      final viewModel = HomeViewModel(
        listings: listings,
        locations: repositoryWith(locator),
      );
      await viewModel.loadLocation();

      locator.problem = DeviceLocationProblem.unavailable;
      await viewModel.loadLocation();

      expect(viewModel.locationLabel, 'Lusaka');
      viewModel.dispose();
    });

    test('a new screen shows the last town at once', () async {
      final locations = repositoryWith(FakeLocator());
      await locations.currentArea();
      final viewModel = HomeViewModel(listings: listings, locations: locations);

      expect(viewModel.locationLabel, 'Lusaka');
      viewModel.dispose();
    });
  });

  group('HomeHeader', () {
    Future<void> pumpHeader(
      WidgetTester tester,
      double progress, {
      VoidCallback? onTap,
    }) async {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(412, 300);
      addTearDown(tester.view.reset);
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: SizedBox(
              height: HomeHeader.openHeight,
              child: HomeHeader(
                progress: progress,
                topPadding: 0,
                locationLabel: 'Lusaka',
                locationStatus: HeaderLocationStatus.found,
                onLocationTap: onTap ?? () {},
              ),
            ),
          ),
        ),
      );
      await tester.pump(const Duration(milliseconds: 400));
    }

    // Parts fade by the alpha of their colour (no Opacity layers).
    double opacityOf(WidgetTester tester, String text) =>
        tester.widget<Text>(find.text(text)).style!.color!.a;

    double searchTop(WidgetTester tester) =>
        tester.getTopLeft(find.byType(CompactSearchField)).dy;

    testWidgets('changes gradually with scroll, not all at once', (
      tester,
    ) async {
      final tops = <double>[];
      final locationOpacity = <double>[];
      final titleOpacity = <double>[];
      for (final progress in [0.0, 0.25, 0.5, 0.75, 1.0]) {
        await pumpHeader(tester, progress);
        tops.add(searchTop(tester));
        locationOpacity.add(opacityOf(tester, 'Lusaka'));
        titleOpacity.add(opacityOf(tester, 'HMS'));
      }

      // The search field rises steadily, a step at a time.
      for (var i = 1; i < tops.length; i++) {
        expect(tops[i], lessThan(tops[i - 1]));
      }
      expect(tops.first - tops.last, greaterThan(40));
      // The title fades out as the location fades in.
      expect(titleOpacity.first, closeTo(1, 0.01));
      expect(titleOpacity.last, closeTo(0, 0.01));
      expect(locationOpacity.first, closeTo(0, 0.01));
      expect(locationOpacity.last, closeTo(1, 0.01));
      expect(
        locationOpacity,
        orderedEquals([...locationOpacity]..sort()),
        reason: 'location only ever fades in while scrolling down',
      );
    });

    testWidgets('the town name is shown in full, never cut off', (
      tester,
    ) async {
      await pumpHeader(tester, 1);
      final paragraph = tester.renderObject<RenderParagraph>(
        find.text('Lusaka'),
      );
      expect(paragraph.didExceedMaxLines, isFalse);
    });

    testWidgets('mid-scroll frames use no blur or opacity layers', (
      tester,
    ) async {
      await pumpHeader(tester, 0.5);
      final header = find.byType(HomeHeader);
      expect(
        find.descendant(of: header, matching: find.byType(BackdropFilter)),
        findsNothing,
      );
      expect(
        find.descendant(of: header, matching: find.byType(Opacity)),
        findsNothing,
      );
    });

    testWidgets('the location takes taps only when it is showing', (
      tester,
    ) async {
      var taps = 0;
      await pumpHeader(tester, 0, onTap: () => taps++);
      await tester.tap(find.text('Lusaka'), warnIfMissed: false);
      expect(taps, 0);

      await pumpHeader(tester, 1, onTap: () => taps++);
      await tester.tap(find.text('Lusaka'));
      expect(taps, 1);
    });
  });

  testWidgets('scrolling home collapses the header smoothly', (tester) async {
    tester.view.devicePixelRatio = 1;
    tester.view.physicalSize = const Size(412, 915);
    addTearDown(tester.view.reset);
    final deps = testDependencies(
      locator: FakeLocator(),
      geocoder: AreaGeocoder(),
    );
    addTearDown(deps.dispose);
    final viewModel = HomeViewModel(
      listings: deps.listings,
      locations: deps.locations,
    );
    await tester.pumpWidget(
      withDependencies(
        deps,
        MaterialApp(home: HomeScreen(viewModel: viewModel)),
      ),
    );
    await tester.pump(const Duration(milliseconds: 400));
    await tester.pump(const Duration(milliseconds: 400));

    double current() =>
        tester.widget<HomeHeader>(find.byType(HomeHeader)).progress;

    // One continuous finger movement, sampled every few pixels.
    final progress = <double>[current()];
    final finger = await tester.startGesture(
      tester.getCenter(find.byType(CustomScrollView)),
    );
    for (var i = 0; i < 12; i++) {
      await finger.moveBy(const Offset(0, -8));
      await tester.pump();
      progress.add(current());
    }
    await finger.up();
    await tester.pump();

    expect(progress.first, 0);
    expect(progress.last, greaterThan(0.5));
    // Each few pixels of scroll moves the header a small step, never a jump.
    for (var i = 1; i < progress.length; i++) {
      expect(progress[i], greaterThanOrEqualTo(progress[i - 1]));
      expect(progress[i] - progress[i - 1], lessThan(0.2));
    }
    expect(progress.where((p) => p > 0 && p < 1).length, greaterThan(3));
    expect(find.text('Lusaka'), findsOneWidget);

    await tester.pumpWidget(const SizedBox.shrink());
    await tester.pump(const Duration(seconds: 4));
  });
}
