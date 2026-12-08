import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/presentation/filter_viewmodel.dart';
import 'package:hms/features/listings/presentation/home_screen.dart';
import 'package:hms/features/listings/presentation/home_viewmodel.dart';
import 'package:hms/features/listings/presentation/widgets/home_widgets.dart';
import 'package:hms/shared/widgets/common_widgets.dart';
import 'package:hms/app/dependencies.dart';
import 'package:hms/features/listings/domain/listing_query.dart';
import 'helpers/test_dependencies.dart';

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
  late AppDependencies deps;
  setUp(() => deps = testDependencies());
  tearDown(() => deps.dispose());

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
    test('areas come from the listings, sorted, without repeats', () {
      final areas = ListingQuery.areasOf(deps.listings.all);
      expect(areas, containsAll(['Kalingalinga', 'Woodlands', 'Kabulonga']));
      expect(areas, orderedEquals([...areas]..sort()));
      expect(areas.toSet(), hasLength(areas.length));
    });

    test('a listing placed from the map counts under its first area', () async {
      final house = deps.listings.all.first;
      await deps.listings.publish(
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
      expect(ListingQuery.areasOf(deps.listings.all), contains('Chelstone'));
      final found = ListingQuery.filter(
        deps.listings.all,
        areas: {'chelstone'},
      );
      expect(found.map((h) => h.name), ['Pinned flat']);
    });

    test('filtering by areas keeps only listings there', () {
      final found = ListingQuery.filter(
        deps.listings.all,
        areas: {'Woodlands', 'Libala'},
      );
      expect(found, isNotEmpty);
      expect(
        found.map(ListingQuery.areaOf),
        everyElement(isIn(['Woodlands', 'Libala'])),
      );
    });

    test('the sheet searches areas and keeps chosen ones first', () {
      final viewModel = FilterViewModel(listings: deps.listings);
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
        listings: deps.listings,
        locations: deps.locations,
      );
      await tester.pumpWidget(
        withDependencies(
          deps,
          MaterialApp(home: HomeScreen(viewModel: viewModel)),
        ),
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
        viewModel.houses.map(ListingQuery.areaOf),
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
