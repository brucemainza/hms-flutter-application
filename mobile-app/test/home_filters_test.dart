import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/data/house_repository.dart';
import 'package:hms/features/listings/data/listing_store.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/presentation/filter_viewmodel.dart';
import 'package:hms/features/listings/presentation/home_screen.dart';
import 'package:hms/features/listings/presentation/home_viewmodel.dart';
import 'package:hms/features/listings/presentation/widgets/home_widgets.dart';
import 'package:hms/features/location/data/device_location.dart';
import 'package:hms/features/location/data/location_repository.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/shared/widgets/common_widgets.dart';

void phone(WidgetTester tester) {
  tester.view.devicePixelRatio = 1;
  tester.view.physicalSize = const Size(412, 1400);
  addTearDown(tester.view.reset);
}

Future<void> settle(WidgetTester tester) async {
  for (var i = 0; i < 8; i++) {
    await tester.pump(const Duration(milliseconds: 150));
  }
}

Future<void> unmount(WidgetTester tester) async {
  await tester.pumpWidget(const SizedBox.shrink());
  await tester.pump(const Duration(seconds: 12));
}

void main() {
  setUp(listingStore.clear);

  group('carousel', () {
    testWidgets('visits every slide, then carries on forward', (tester) async {
      phone(tester);
      await tester.pumpWidget(
        const MaterialApp(home: Scaffold(body: AdCarousel())),
      );
      await tester.pump();

      final pageView = tester.widget<PageView>(find.byType(PageView));
      final controller = pageView.controller!;
      final start = controller.page!.round();
      final seen = <String>{};

      String slideLabel() {
        final semantics = tester.widget<Semantics>(
          find.byWidgetPredicate(
            (w) =>
                w is Semantics &&
                (w.properties.label ?? '').startsWith('Slide '),
          ),
        );
        return semantics.properties.label!;
      }

      seen.add(slideLabel());
      final pages = <int>[start];
      for (var i = 0; i < AdCarousel.slideCount; i++) {
        // Wait for the timer, then let the slide animation finish.
        await tester.pump(const Duration(seconds: 3));
        await tester.pumpAndSettle();
        pages.add(controller.page!.round());
        seen.add(slideLabel());
      }

      // All five slides were shown, not just the first three.
      expect(seen, hasLength(AdCarousel.slideCount));
      // Every move was one page forward, including after the last slide.
      for (var i = 1; i < pages.length; i++) {
        expect(pages[i], pages[i - 1] + 1);
      }
      expect(slideLabel(), 'Slide 1 of ${AdCarousel.slideCount}');
      await unmount(tester);
    });

    testWidgets('every slide image is bundled with the app', (tester) async {
      phone(tester);
      await tester.pumpWidget(
        const MaterialApp(home: Scaffold(body: AdCarousel())),
      );
      await tester.pump();
      final controller = tester
          .widget<PageView>(find.byType(PageView))
          .controller!;

      for (var i = 0; i < AdCarousel.slideCount; i++) {
        final image = tester.widget<Image>(find.byType(Image).first);
        expect(image.image, isA<AssetImage>());
        controller.jumpToPage(controller.page!.round() + 1);
        await tester.pump();
      }
      await unmount(tester);
    });
  });

  group('location filter', () {
    const repository = HouseRepository();

    test('areas come from the listings, sorted, without repeats', () {
      final areas = repository.areas;
      expect(areas, containsAll(['Kalingalinga', 'Woodlands', 'Kabulonga']));
      expect(areas, orderedEquals([...areas]..sort()));
      expect(areas.toSet(), hasLength(areas.length));
    });

    test('a listing placed from the map counts under its first area', () {
      final house = listingStore.all.first;
      listingStore.add(
        House(
          name: 'Pinned flat',
          location: 'Chelstone, Lusaka, Lusaka Province',
          price: 2000,
          rating: 0,
          availableSpaces: 1,
          accent: brandPrimary,
          amenities: const [],
          imageUrls: const [],
          type: house.type,
        ),
      );
      expect(repository.areas, contains('Chelstone'));
      final found = repository.filterHouses(
        listingStore.all,
        areas: {'chelstone'},
      );
      expect(found.map((h) => h.name), ['Pinned flat']);
    });

    test('filtering by areas keeps only listings there', () {
      final found = repository.filterHouses(
        listingStore.all,
        areas: {'Woodlands', 'Libala'},
      );
      expect(found, isNotEmpty);
      expect(
        found.map(HouseRepository.areaOf),
        everyElement(isIn(['Woodlands', 'Libala'])),
      );
    });

    test('the sheet searches areas and keeps chosen ones first', () {
      final viewModel = FilterViewModel();
      expect(viewModel.areaSummary, 'Any area');

      viewModel.toggleArea('Woodlands');
      viewModel.searchAreas('ka');
      expect(viewModel.visibleAreas.first, 'Woodlands');
      expect(
        viewModel.visibleAreas.skip(1),
        everyElement(predicate<String>((a) => a.toLowerCase().contains('ka'))),
      );
      expect(viewModel.areaSummary, 'Woodlands');
      viewModel.toggleArea('Kabulonga');
      expect(viewModel.areaSummary, '2 areas');
      expect(viewModel.result.areas, {'Woodlands', 'Kabulonga'});

      viewModel.reset();
      expect(viewModel.result.isEmpty, isTrue);
      viewModel.dispose();
    });

    testWidgets('choosing an area on the sheet filters Home', (tester) async {
      phone(tester);
      final viewModel = HomeViewModel(
        locations: LocationRepository(locator: const _NoLocation()),
      );
      await tester.pumpWidget(
        MaterialApp(home: HomeScreen(viewModel: viewModel)),
      );
      await settle(tester);
      final everything = viewModel.houses.length;

      await tester.tap(find.byTooltip('Filters'));
      await settle(tester);
      expect(find.text('Location'), findsOneWidget);
      await tester.enterText(find.byKey(const ValueKey('area-search')), 'wood');
      await settle(tester);
      await tester.tap(find.byKey(const ValueKey('area-Woodlands')));
      await settle(tester);
      await tester.tap(find.widgetWithText(ElevatedButton, 'Show results'));
      await settle(tester);

      expect(viewModel.activeAreas, {'Woodlands'});
      expect(viewModel.houses, isNotEmpty);
      expect(viewModel.houses.length, lessThan(everything));
      expect(
        viewModel.houses.map(HouseRepository.areaOf),
        everyElement('Woodlands'),
      );
      // The chosen area shows as a removable pill.
      final pill = find.widgetWithText(FilterPill, 'Woodlands');
      expect(pill, findsOneWidget);
      await tester.tap(
        find.descendant(of: pill, matching: find.byIcon(Icons.close)),
      );
      await settle(tester);
      expect(viewModel.houses.length, everything);
      await unmount(tester);
    });
  });
}

class _NoLocation implements DeviceLocator {
  const _NoLocation();

  @override
  Future<GeoPoint> currentPosition() async =>
      throw const DeviceLocationException(DeviceLocationProblem.unavailable);

  @override
  Future<bool> openSettingsFor(DeviceLocationProblem problem) async => false;
}
