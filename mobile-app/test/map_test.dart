import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart' as gmaps;
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/data/geo/geocoder_decorators.dart';
import 'package:hms/features/location/data/geo/nominatim_geocoder.dart';
import 'package:hms/features/location/data/location_repository.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:hms/features/location/presentation/location_picker_screen.dart';
import 'package:hms/features/location/presentation/location_picker_viewmodel.dart';
import 'package:hms/features/location/presentation/map_screen.dart';
import 'package:hms/features/location/presentation/map_viewmodel.dart';
import 'package:hms/features/location/presentation/place_search.dart';
import 'package:hms/features/location/presentation/widgets/map_widgets.dart';
import 'package:hms/features/location/presentation/widgets/osm_map_view.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:hms/features/listings/data/in_memory_listing_repository.dart';
import 'helpers/test_dependencies.dart';

const woodlands = PickedLocation(
  latitude: -15.43,
  longitude: 28.33,
  address: 'Woodlands, Lusaka',
);

/// A [Geocoder] that answers from a script and records what it was asked.
class ScriptedGeocoder implements Geocoder {
  ScriptedGeocoder({
    this.places = const {},
    this.name = 'Dropped near Lusaka',
    this.error,
  });

  final Map<String, List<PickedLocation>> places;
  final String? name;

  /// Thrown by every lookup when set.
  Object? error;
  final searches = <String>[];
  final described = <GeoPoint>[];

  /// When set, searches wait for it, so tests control when answers arrive.
  Completer<void>? gate;

  @override
  Future<List<PickedLocation>> search(String query) async {
    searches.add(query);
    await gate?.future;
    if (error != null) throw error!;
    return places[query] ?? const [];
  }

  @override
  Future<String?> describe(GeoPoint point) async {
    described.add(point);
    if (error != null) throw error!;
    return name;
  }

  final areas = <GeoPoint>[];

  @override
  Future<String?> area(GeoPoint point) async {
    areas.add(point);
    if (error != null) throw error!;
    return 'Lusaka';
  }
}

http.Response jsonResponse(Object body, [int status = 200]) => http.Response(
  jsonEncode(body),
  status,
  headers: {'content-type': 'application/json; charset=utf-8'},
);

void main() {
  late InMemoryListingRepository listings;
  setUp(() => listings = InMemoryListingRepository(latency: Duration.zero));
  tearDown(() => listings.dispose());

  group('NominatimGeocoder', () {
    test('searches Zambia and adapts results to the app model', () async {
      late Uri asked;
      late Map<String, String> headers;
      final geocoder = NominatimGeocoder(
        client: MockClient((request) async {
          asked = request.url;
          headers = request.headers;
          return jsonResponse([
            {
              'lat': '-15.3929',
              'lon': '28.3301',
              'name': 'University of Zambia',
              'address': {
                'road': 'Great East Road',
                'suburb': 'Kalingalinga',
                'city': 'Lusaka',
                'state': 'Lusaka Province',
                'country': 'Zambia',
              },
            },
            // The whole country: too vague to be a listing's location.
            {
              'lat': '-14.5',
              'lon': '27.8',
              'name': 'Zambia',
              'address': {'country': 'Zambia'},
            },
            // No usable position.
            {'lat': 'n/a', 'lon': '28.0', 'name': 'Broken'},
          ]);
        }),
      );

      final results = await geocoder.search('UNZA');

      expect(asked.host, 'nominatim.openstreetmap.org');
      expect(asked.path, '/search');
      expect(asked.queryParameters, containsPair('q', 'UNZA'));
      expect(asked.queryParameters, containsPair('countrycodes', 'zm'));
      expect(asked.queryParameters, containsPair('format', 'jsonv2'));
      expect(headers['User-Agent'], NominatimGeocoder.userAgent);
      expect(results, hasLength(1));
      expect(results.single.latitude, -15.3929);
      expect(results.single.longitude, 28.3301);
      expect(
        results.single.address,
        'University of Zambia, Great East Road, Kalingalinga, Lusaka, '
        'Lusaka Province',
      );
    });

    test('names a point, or returns null where nothing is mapped', () async {
      var mapped = true;
      final geocoder = NominatimGeocoder(
        client: MockClient((request) async {
          expect(request.url.path, '/reverse');
          expect(request.url.queryParameters['lat'], '-15.4');
          return mapped
              ? jsonResponse({
                  'address': {
                    'road': 'Burma Road',
                    'neighbourhood': 'Libala',
                    'city': 'Lusaka',
                  },
                })
              : jsonResponse({'error': 'Unable to geocode'});
        }),
      );

      expect(
        await geocoder.describe(const GeoPoint(-15.4, 28.3)),
        'Burma Road, Libala, Lusaka',
      );
      mapped = false;
      expect(await geocoder.describe(const GeoPoint(-15.4, 28.3)), isNull);
    });

    test('reports failures as GeocoderException, not as "not found"', () {
      NominatimGeocoder failing(Future<http.Response> Function() respond) =>
          NominatimGeocoder(client: MockClient((_) => respond()));

      expect(
        failing(() async => http.Response('busy', 429)).search('x'),
        throwsA(isA<GeocoderException>()),
      );
      expect(
        failing(() async => http.Response('<html>', 200)).search('x'),
        throwsA(isA<GeocoderException>()),
      );
      expect(
        failing(() async => jsonResponse({'not': 'a list'})).search('x'),
        throwsA(isA<GeocoderException>()),
      );
      expect(
        failing(
          () => throw http.ClientException('offline'),
        ).describe(const GeoPoint(-15, 28)),
        throwsA(isA<GeocoderException>()),
      );
    });

    test('gives up after the timeout', () async {
      final geocoder = NominatimGeocoder(
        timeout: const Duration(milliseconds: 10),
        client: MockClient((_) => Completer<http.Response>().future),
      );
      await expectLater(
        geocoder.search('slow'),
        throwsA(isA<GeocoderException>()),
      );
    });
  });

  group('AddressFormatter', () {
    const formatter = AddressFormatter();

    test('uses the first key of each group and skips repeats', () {
      expect(
        formatter.format({
          'name': 'Cairo Road',
          'address': {
            'road': 'Cairo Road',
            'suburb': 'Central',
            'quarter': 'Ignored',
            'town': 'Lusaka',
            'country': 'Zambia',
          },
        }),
        'Cairo Road, Central, Lusaka',
      );
    });

    test('is null when only the country is known', () {
      expect(
        formatter.format({
          'name': 'Zambia',
          'address': {'country': 'Zambia'},
        }),
        isNull,
      );
      expect(formatter.format({}), isNull);
    });
  });

  group('CachingGeocoder', () {
    test('asks once for repeated and concurrent lookups', () async {
      final inner = ScriptedGeocoder(
        places: {
          'Woodlands': [woodlands],
        },
      );
      final cache = CachingGeocoder(inner);

      final both = await Future.wait([
        cache.search('Woodlands'),
        cache.search('  woodlands '),
      ]);
      await cache.search('WOODLANDS');
      await cache.describe(const GeoPoint(-15.400001, 28.3));
      await cache.describe(const GeoPoint(-15.4, 28.3));

      expect(both.first.single.address, 'Woodlands, Lusaka');
      expect(inner.searches, ['Woodlands']);
      expect(inner.described, hasLength(1));
    });

    test('does not remember failures', () async {
      final inner = ScriptedGeocoder(error: const GeocoderException('down'));
      final cache = CachingGeocoder(inner);

      await expectLater(
        cache.search('Kabwe'),
        throwsA(isA<GeocoderException>()),
      );
      inner.error = null;
      expect(await cache.search('Kabwe'), isEmpty);
      expect(inner.searches, ['Kabwe', 'Kabwe']);
    });

    test('forgets the least recently used answer when full', () async {
      final inner = ScriptedGeocoder();
      final cache = CachingGeocoder(inner, capacity: 2);

      await cache.search('a');
      await cache.search('b');
      await cache.search('a'); // Cached; "b" is now the stalest.
      await cache.search('c'); // Evicts "b".
      await cache.search('a');
      await cache.search('b');

      expect(inner.searches, ['a', 'b', 'c', 'b']);
    });
  });

  group('ThrottledGeocoder', () {
    test('starts requests at least the interval apart, in order', () async {
      var now = DateTime(2026);
      final waits = <Duration>[];
      final inner = ScriptedGeocoder();
      final throttled = ThrottledGeocoder(
        inner,
        clock: () => now,
        wait: (delay) async => waits.add(delay),
      );

      await Future.wait([
        throttled.search('first'),
        throttled.search('second'),
        throttled.describe(const GeoPoint(-15, 28)),
      ]);
      expect(waits, [const Duration(seconds: 1), const Duration(seconds: 2)]);
      expect(inner.searches, ['first', 'second']);

      // After a quiet spell the next request goes straight out.
      now = now.add(const Duration(seconds: 10));
      await throttled.search('later');
      expect(waits, hasLength(2));
    });
  });

  group('LocationRepository', () {
    test('keeps results inside the region and skips blank queries', () async {
      const nairobi = PickedLocation(
        latitude: -1.29,
        longitude: 36.82,
        address: 'Nairobi',
      );
      final inner = ScriptedGeocoder(
        places: {
          'Woodlands': [nairobi, woodlands],
        },
      );
      final repository = LocationRepository(
        locator: const NoDeviceLocation(),
        geocoder: inner,
      );

      expect(await repository.search('  '), isEmpty);
      expect(inner.searches, isEmpty);
      final results = await repository.search(' Woodlands ');
      expect(results.map((place) => place.address), ['Woodlands, Lusaka']);
    });
  });

  group('LocationPickerViewModel', () {
    test('a failed search is unavailable, not "not found"', () async {
      final inner = ScriptedGeocoder(error: const GeocoderException('down'));
      final viewModel = LocationPickerViewModel(
        locations: LocationRepository(
          locator: const NoDeviceLocation(),
          geocoder: inner,
        ),
      );

      await viewModel.search('Woodlands');

      expect(viewModel.searchStatus, PlaceSearchStatus.unavailable);
      expect(viewModel.results, isEmpty);
      viewModel.dispose();
    });

    test('a pin keeps its generic label if naming it fails', () async {
      final inner = ScriptedGeocoder(error: const GeocoderException('down'));
      final viewModel = LocationPickerViewModel(
        locations: LocationRepository(
          locator: const NoDeviceLocation(),
          geocoder: inner,
        ),
      );

      await viewModel.pinAt(const GeoPoint(-15.5, 28.4));

      expect(viewModel.selected!.address, LocationPickerViewModel.pinnedLabel);
      expect(viewModel.selected!.point, const GeoPoint(-15.5, 28.4));
      viewModel.dispose();
    });

    test('ignores the answer to a search that was replaced', () async {
      final inner = ScriptedGeocoder(
        places: {
          'Woodlands': [woodlands],
        },
      )..gate = Completer<void>();
      final viewModel = LocationPickerViewModel(
        locations: LocationRepository(
          locator: const NoDeviceLocation(),
          geocoder: inner,
        ),
      );

      final stale = viewModel.search('Woodlands');
      expect(viewModel.searching, isTrue);
      viewModel.choose(woodlands);
      inner.gate!.complete();
      await stale;

      expect(viewModel.searchStatus, PlaceSearchStatus.idle);
      expect(viewModel.results, isEmpty);
      viewModel.dispose();
    });

    test('opens on the initial location, or on the region', () {
      final fresh = LocationPickerViewModel(
        locations: LocationRepository(
          locator: const NoDeviceLocation(),
          geocoder: ScriptedGeocoder(),
        ),
      );
      final editing = LocationPickerViewModel(
        initial: woodlands,
        locations: LocationRepository(
          locator: const NoDeviceLocation(),
          geocoder: ScriptedGeocoder(),
        ),
      );

      expect(fresh.initialCenter, hmsRegion.center);
      expect(fresh.initialZoom, hmsRegion.zoom);
      expect(editing.initialCenter, woodlands.point);
      expect(editing.initialZoom, LocationPickerViewModel.pinZoom);
      fresh.dispose();
      editing.dispose();
    });
  });

  group('MapViewModel', () {
    MapViewModel build({House? focus, ScriptedGeocoder? geocoder}) =>
        MapViewModel(
          listings: listings,
          focus: focus,
          locations: LocationRepository(
            locator: const NoDeviceLocation(),
            geocoder: geocoder ?? ScriptedGeocoder(),
          ),
        );

    test('shows only placed listings and centres on the focus', () {
      final house = listings.all.first;
      final viewModel = build(focus: house);

      expect(
        viewModel.listings,
        everyElement(predicate<House>((h) => h.hasCoordinates)),
      );
      expect(viewModel.initialCenter, house.point);
      expect(viewModel.initialZoom, MapViewModel.focusZoom);
      expect(viewModel.selected, house);
      expect(build().initialCenter, hmsRegion.center);
    });

    test('search reports where to go, or why it cannot', () async {
      final geocoder = ScriptedGeocoder(
        places: {
          'Woodlands': [woodlands],
        },
      );
      final viewModel = build(geocoder: geocoder);

      expect(await viewModel.search('Woodlands'), woodlands.point);
      expect(viewModel.searched, woodlands);

      expect(await viewModel.search('Nowhere'), isNull);
      expect(viewModel.searchStatus, PlaceSearchStatus.notFound);
      expect(viewModel.searched, isNull);

      geocoder.error = const GeocoderException('down');
      expect(await viewModel.search('Woodlands'), isNull);
      expect(viewModel.searchStatus, PlaceSearchStatus.unavailable);
      viewModel.dispose();
    });
  });

  group('MapProvider', () {
    tearDown(() => debugDefaultTargetPlatformOverride = null);

    test('Google on Android, OpenStreetMap elsewhere', () {
      debugDefaultTargetPlatformOverride = TargetPlatform.android;
      expect(MapProvider.current, MapProvider.google);
      for (final platform in [TargetPlatform.iOS, TargetPlatform.linux]) {
        debugDefaultTargetPlatformOverride = platform;
        expect(MapProvider.current, MapProvider.openStreetMap);
      }
    });

    testWidgets('Google renderer shows every pin in the region', (
      tester,
    ) async {
      var tapped = false;
      await tester.pumpWidget(
        MaterialApp(
          home: HmsMap(
            provider: MapProvider.google,
            center: hmsRegion.center,
            zoom: 12,
            pins: [
              MapPin(point: woodlands.point, onTap: () => tapped = true),
              MapPin(
                point: hmsRegion.center,
                label: 'Searched',
                style: MapPinStyle.searched,
              ),
            ],
          ),
        ),
      );

      final map = tester.widget<gmaps.GoogleMap>(find.byType(gmaps.GoogleMap));
      expect(
        map.initialCameraPosition.target.latitude,
        hmsRegion.center.latitude,
      );
      expect(map.rotateGesturesEnabled, isFalse);
      expect(
        map.cameraTargetBounds.bounds!.southwest.latitude,
        hmsRegion.bounds.south,
      );
      final markers = map.markers.toList();
      expect(markers, hasLength(2));
      expect(markers.first.position.latitude, woodlands.latitude);
      expect(markers.first.consumeTapEvents, isTrue);
      markers.first.onTap!();
      expect(tapped, isTrue);
      expect(markers.last.infoWindow.title, 'Searched');
      expect(find.byType(OpenStreetMapView), findsNothing);
    });
  });

  group('map screens', () {
    // These tests tap and measure pins, which needs the Flutter-drawn map.
    setUp(() => MapProvider.debugOverride = MapProvider.openStreetMap);
    tearDown(() => MapProvider.debugOverride = null);

    void phone(WidgetTester tester) {
      tester.view.devicePixelRatio = 1;
      tester.view.physicalSize = const Size(430, 900);
      addTearDown(tester.view.reset);
    }

    Future<void> settle(WidgetTester tester) async {
      for (var i = 0; i < 8; i++) {
        await tester.pump(const Duration(milliseconds: 150));
      }
    }

    Future<void> unmount(WidgetTester tester) async {
      await tester.pumpWidget(const SizedBox.shrink());
      await tester.pump(const Duration(seconds: 2));
    }

    testWidgets('tapping a listing pin previews it and opens the listing', (
      tester,
    ) async {
      phone(tester);
      final house = listings.all.firstWhere((h) => h.hasCoordinates);
      final viewModel = MapViewModel(
        listings: listings,
        locations: LocationRepository(
          locator: const NoDeviceLocation(),
          geocoder: ScriptedGeocoder(),
        ),
      );
      String? opened;
      await tester.pumpWidget(
        MaterialApp(
          home: MapScreen(viewModel: viewModel),
          onGenerateRoute: (settings) {
            opened = settings.name;
            return MaterialPageRoute(builder: (_) => const Scaffold());
          },
        ),
      );
      await settle(tester);
      expect(find.text('© OpenStreetMap contributors'), findsOneWidget);

      viewModel.select(null);
      await tester.tap(find.byKey(ValueKey(house)), warnIfMissed: false);
      await settle(tester);
      expect(viewModel.selected, house);
      expect(find.text(house.priceLabel), findsOneWidget);

      await tester.tap(find.text(house.name));
      await settle(tester);
      expect(opened, Routes.houseDetail);
      await unmount(tester);
    });

    testWidgets('searching moves to the place and marks it', (tester) async {
      phone(tester);
      final viewModel = MapViewModel(
        listings: listings,
        locations: LocationRepository(
          locator: const NoDeviceLocation(),
          geocoder: ScriptedGeocoder(
            places: {
              'Woodlands': [woodlands],
            },
          ),
        ),
      );
      await tester.pumpWidget(
        MaterialApp(home: MapScreen(viewModel: viewModel)),
      );
      await settle(tester);

      await tester.enterText(find.byType(TextField), 'Nowhere');
      await tester.testTextInput.receiveAction(TextInputAction.search);
      await settle(tester);
      expect(find.text('Couldn’t find “Nowhere”'), findsOneWidget);

      await tester.enterText(find.byType(TextField), 'Woodlands');
      await tester.testTextInput.receiveAction(TextInputAction.search);
      await settle(tester);
      final pin = find.byKey(const ValueKey('searched-place'));
      expect(pin, findsOneWidget);
      // The camera moved there: the pin's tip is in the middle of the map.
      final tip =
          tester.getBottomLeft(pin) + Offset(tester.getSize(pin).width / 2, 0);
      final middle = tester.getCenter(find.byType(HmsMap));
      expect((tip - middle).distance, lessThan(2));
      await unmount(tester);
    });

    testWidgets('tapping the picker map drops a named pin', (tester) async {
      phone(tester);
      final geocoder = ScriptedGeocoder();
      final viewModel = LocationPickerViewModel(
        locations: LocationRepository(
          locator: const NoDeviceLocation(),
          geocoder: geocoder,
        ),
      );
      await tester.pumpWidget(
        MaterialApp(home: LocationPickerScreen(viewModel: viewModel)),
      );
      await settle(tester);

      await tester.tapAt(tester.getCenter(find.byType(HmsMap)));
      await settle(tester);

      expect(geocoder.described, hasLength(1));
      final pinned = geocoder.described.single;
      expect(hmsRegion.bounds.contains(pinned), isTrue);
      expect(find.text('Dropped near Lusaka'), findsWidgets);
      final button = find.widgetWithText(ElevatedButton, 'Use this location');
      expect(tester.widget<ElevatedButton>(button).onPressed, isNotNull);
      await unmount(tester);
    });
  });
}
