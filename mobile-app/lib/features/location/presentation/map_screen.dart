import 'dart:async';

import 'package:flutter/material.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/utils/ui_feedback.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/location/presentation/map_viewmodel.dart';
import 'package:hms/features/location/presentation/place_search.dart';
import 'package:hms/features/location/presentation/widgets/map_widgets.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:hms/shared/widgets/listing_image.dart';
import 'package:provider/provider.dart';

/// Every placed listing on an OpenStreetMap map, with place search.
class MapScreen extends StatefulWidget {
  const MapScreen({super.key, this.focus, this.viewModel});

  /// A listing to centre the map on.
  final House? focus;

  /// Injected by tests.
  final MapViewModel? viewModel;

  @override
  State<MapScreen> createState() => _MapScreenState();
}

class _MapScreenState extends State<MapScreen> {
  late final viewModel =
      widget.viewModel ??
      MapViewModel(
        listings: context.read(),
        locations: context.read(),
        focus: widget.focus,
      );
  final searchController = TextEditingController();
  final mapController = HmsMapController();

  @override
  void initState() {
    super.initState();
    viewModel.addListener(_onViewModelChanged);
  }

  void _onViewModelChanged() {
    if (mounted) setState(() {});
  }

  @override
  void dispose() {
    viewModel.removeListener(_onViewModelChanged);
    viewModel.dispose();
    searchController.dispose();
    mapController.dispose();
    super.dispose();
  }

  Future<void> _search() async {
    FocusScope.of(context).unfocus();
    final query = searchController.text.trim();
    if (query.isEmpty) return;
    final target = await viewModel.search(query);
    if (!mounted) return;
    if (target != null) {
      viewModel.select(null);
      mapController.moveTo(target, zoom: MapViewModel.resultZoom);
      return;
    }
    switch (viewModel.searchStatus) {
      case PlaceSearchStatus.notFound:
        showSnack(context, 'Couldn’t find “$query”');
      case PlaceSearchStatus.unavailable:
        showSnack(context, 'Search is unavailable. Check your connection.');
      case PlaceSearchStatus.idle ||
          PlaceSearchStatus.searching ||
          PlaceSearchStatus.found:
        break;
    }
  }

  List<MapPin> get _pins {
    final selected = viewModel.selected;
    final searched = viewModel.searched;
    return [
      for (final house in viewModel.listings)
        MapPin(
          key: ValueKey(house),
          point: house.point!,
          label: house.name,
          style: identical(house, selected)
              ? MapPinStyle.selected
              : MapPinStyle.listing,
          onTap: () => viewModel.select(house),
        ),
      if (searched != null)
        MapPin(
          key: const ValueKey('searched-place'),
          point: searched.point,
          label: searched.address,
          style: MapPinStyle.searched,
        ),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final selected = viewModel.selected;
    return Scaffold(
      // Opened from the bottom bar it is a tab; opened for one listing it is
      // a page of its own with just a back button.
      bottomNavigationBar: widget.focus == null
          ? const HmsBottomNavigationDock(current: HmsTab.map)
          : null,
      body: Column(
        children: [
          SafeArea(
            bottom: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 12),
              child: TextField(
                controller: searchController,
                textInputAction: TextInputAction.search,
                onSubmitted: (_) => _search(),
                decoration: InputDecoration(
                  hintText: 'Search for locations',
                  prefixIcon: IconButton(
                    tooltip: 'Back',
                    icon: const Icon(Icons.arrow_back),
                    onPressed: () => Navigator.maybePop(context),
                  ),
                  suffixIcon: viewModel.searching
                      ? const FieldSpinner()
                      : IconButton(
                          tooltip: 'Search',
                          icon: const Icon(Icons.arrow_forward),
                          onPressed: _search,
                        ),
                ),
              ),
            ),
          ),
          Expanded(
            child: Stack(
              children: [
                Positioned.fill(
                  child: HmsMap(
                    center: viewModel.initialCenter,
                    zoom: viewModel.initialZoom,
                    controller: mapController,
                    pins: _pins,
                    onTap: (_) => viewModel.select(null),
                  ),
                ),
                if (selected != null)
                  Positioned(
                    left: 16,
                    right: 16,
                    bottom: 16,
                    child: SafeArea(
                      top: false,
                      child: _ListingPreview(
                        house: selected,
                        onClose: () => viewModel.select(null),
                        onOpen: () => Navigator.pushNamed(
                          context,
                          Routes.houseDetail,
                          arguments: selected,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// A card for the listing whose pin was tapped.
class _ListingPreview extends StatelessWidget {
  const _ListingPreview({
    required this.house,
    required this.onOpen,
    required this.onClose,
  });

  final House house;
  final VoidCallback onOpen;
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      elevation: 6,
      borderRadius: BorderRadius.circular(20),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onOpen,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(12, 12, 4, 12),
          child: Row(
            children: [
              ClipRRect(
                borderRadius: BorderRadius.circular(14),
                child: ListingImage(house.imageUrl, width: 72, height: 72),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      house.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        color: brandDark,
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    Text(
                      '${house.type.badge} · ${house.location}',
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(color: grayText, fontSize: 13),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      house.priceLabel,
                      style: const TextStyle(
                        color: mintGreen,
                        fontSize: 16,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                  ],
                ),
              ),
              IconButton(
                tooltip: 'Close',
                icon: const Icon(Icons.close),
                onPressed: onClose,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
