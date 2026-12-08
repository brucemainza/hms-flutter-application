import 'dart:async';

import 'package:flutter/material.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/domain/listing_filters.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:hms/features/listings/presentation/filter_screen.dart';
import 'package:hms/features/listings/presentation/home_viewmodel.dart';
import 'package:hms/features/listings/presentation/widgets/home_header.dart';
import 'package:hms/features/listings/presentation/widgets/home_widgets.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:hms/shared/widgets/common_widgets.dart';
import 'package:shimmer/shimmer.dart';
import 'package:provider/provider.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, this.viewModel});

  /// Injected by tests.
  final HomeViewModel? viewModel;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late final viewModel =
      widget.viewModel ??
      HomeViewModel(listings: context.read(), locations: context.read());
  late final AppLifecycleListener _lifecycle;

  @override
  void initState() {
    super.initState();
    viewModel.addListener(_onViewModelChanged);
    unawaited(viewModel.loadHouses());
    unawaited(viewModel.loadLocation());
    // Coming back from settings (or after a while away): look again.
    _lifecycle = AppLifecycleListener(onResume: viewModel.loadLocation);
  }

  @override
  void dispose() {
    _lifecycle.dispose();
    viewModel.removeListener(_onViewModelChanged);
    viewModel.dispose();
    super.dispose();
  }

  void _onViewModelChanged() {
    if (!mounted) return;
    setState(() {});
  }

  Future<void> selectFilters() async {
    final result = await showModalBottomSheet<ListingFilters>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (_) => FilterScreen(initial: viewModel.filters),
    );
    if (!mounted || result == null) return;
    viewModel.setFilters(result);
  }

  @override
  Widget build(BuildContext context) {
    final topPadding = MediaQuery.paddingOf(context).top;

    return Scaffold(
      bottomNavigationBar: const HmsBottomNavigationDock(current: HmsTab.home),
      floatingActionButton: const AddListingFab(),
      body: RefreshIndicator(
        onRefresh: () async {
          await Future.wait([viewModel.loadHouses(), viewModel.loadLocation()]);
        },
        color: brandPrimary,
        child: CustomScrollView(
          physics: const BouncingScrollPhysics(
            parent: AlwaysScrollableScrollPhysics(),
          ),
          slivers: [
            SliverPersistentHeader(
              pinned: true,
              delegate: _HomeHeaderDelegate(
                topPadding: topPadding,
                locationLabel: viewModel.locationLabel,
                locationStatus: viewModel.locationStatus,
                onLocationTap: viewModel.retryLocation,
              ),
            ),
            const SliverToBoxAdapter(child: SizedBox(height: 16)),
            const SliverToBoxAdapter(child: AdCarousel()),
            const SliverToBoxAdapter(child: SizedBox(height: 16)),
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: _TypeSelector(
                            selected: viewModel.selectedType,
                            onChanged: viewModel.selectType,
                          ),
                        ),
                        const SizedBox(width: 8),
                        IconButton.outlined(
                          tooltip: 'Filters',
                          onPressed: selectFilters,
                          style: IconButton.styleFrom(
                            foregroundColor: brandDark,
                            side: const BorderSide(color: brandPrimary),
                          ),
                          icon: const Icon(Icons.tune_rounded),
                        ),
                      ],
                    ),
                    if (viewModel.activeFilters.isNotEmpty ||
                        viewModel.activeAreas.isNotEmpty) ...[
                      const SizedBox(height: 12),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          for (final area in viewModel.activeAreas)
                            FilterPill(
                              label: area,
                              icon: Icons.location_on,
                              onRemove: () => viewModel.removeArea(area),
                            ),
                          for (final filter in viewModel.activeFilters)
                            FilterPill(
                              label: filter,
                              onRemove: () => viewModel.removeFilter(filter),
                            ),
                        ],
                      ),
                    ],
                    const SizedBox(height: 14),
                    Text(
                      'Explore properties',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        fontSize: 18,
                        fontWeight: FontWeight.w900,
                        color: const Color(0xFF101010),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SliverToBoxAdapter(child: SizedBox(height: 12)),
            _buildHouseSliverList(),
            const SliverToBoxAdapter(
              child: SizedBox(height: AddListingFab.clearance),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildHouseSliverList() {
    if (viewModel.loading) {
      return SliverPadding(
        padding: const EdgeInsets.symmetric(horizontal: 14),
        sliver: SliverList.list(
          children: const [
            _HouseSkeleton(),
            SizedBox(height: 14),
            _HouseSkeleton(),
          ],
        ),
      );
    }

    if (viewModel.error != null) {
      return SliverPadding(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 24),
        sliver: SliverToBoxAdapter(
          child: Column(
            children: [
              Text(
                viewModel.error!,
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.red),
              ),
              const SizedBox(height: 12),
              ElevatedButton(
                onPressed: viewModel.loadHouses,
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }

    if (viewModel.houses.isEmpty) {
      return const SliverPadding(
        padding: EdgeInsets.symmetric(horizontal: 14, vertical: 32),
        sliver: SliverToBoxAdapter(
          child: Center(
            child: Text(
              'No properties found. Try adjusting your filters.',
              textAlign: TextAlign.center,
              style: TextStyle(color: grayText),
            ),
          ),
        ),
      );
    }

    return SliverPadding(
      padding: const EdgeInsets.symmetric(horizontal: 14),
      sliver: SliverList.separated(
        itemCount: viewModel.houses.length,
        separatorBuilder: (context, index) => const SizedBox(height: 14),
        itemBuilder: (context, index) {
          final house = viewModel.houses[index];
          return HouseCard(
            house: house,
            onTap: () => Navigator.pushNamed(
              context,
              Routes.houseDetail,
              arguments: house,
            ),
          );
        },
      ),
    );
  }
}

class _TypeSelector extends StatelessWidget {
  const _TypeSelector({required this.selected, required this.onChanged});

  final ListingType? selected;
  final ValueChanged<ListingType?> onChanged;

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: [
          for (final type in <ListingType?>[null, ...ListingType.values])
            Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ChoiceChip(
                label: Text(type?.badge ?? 'All'),
                selected: selected == type,
                showCheckmark: false,
                onSelected: (_) => onChanged(type),
                selectedColor: brandPrimary,
                backgroundColor: Colors.white,
                side: const BorderSide(color: brandPrimary),
                shape: const StadiumBorder(),
                labelStyle: TextStyle(
                  fontWeight: FontWeight.w700,
                  color: selected == type ? Colors.white : brandDark,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _HomeHeaderDelegate extends SliverPersistentHeaderDelegate {
  const _HomeHeaderDelegate({
    required this.topPadding,
    required this.locationLabel,
    required this.locationStatus,
    required this.onLocationTap,
  });

  final double topPadding;
  final String locationLabel;
  final HeaderLocationStatus locationStatus;
  final VoidCallback onLocationTap;

  @override
  double get maxExtent => topPadding + HomeHeader.openHeight;

  @override
  double get minExtent => topPadding + HomeHeader.collapsedHeight;

  @override
  Widget build(
    BuildContext context,
    double shrinkOffset,
    bool overlapsContent,
  ) {
    return HomeHeader(
      progress: shrinkOffset / (maxExtent - minExtent),
      topPadding: topPadding,
      locationLabel: locationLabel,
      locationStatus: locationStatus,
      onLocationTap: onLocationTap,
    );
  }

  @override
  bool shouldRebuild(covariant _HomeHeaderDelegate oldDelegate) {
    return oldDelegate.topPadding != topPadding ||
        oldDelegate.locationLabel != locationLabel ||
        oldDelegate.locationStatus != locationStatus;
  }
}

class _HouseSkeleton extends StatelessWidget {
  const _HouseSkeleton();

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(18),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.06),
            blurRadius: 8,
            offset: const Offset(0, 3),
          ),
        ],
      ),
      child: Shimmer.fromColors(
        baseColor: const Color(0xFFE2E2E2),
        highlightColor: Colors.white,
        period: const Duration(milliseconds: 1300),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              height: 180,
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(18)),
              ),
            ),
            Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: 160,
                    height: 16,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Container(
                    width: 100,
                    height: 14,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(7),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Container(
                    width: 80,
                    height: 18,
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(9),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
