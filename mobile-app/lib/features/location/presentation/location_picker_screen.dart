import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:hms/features/location/presentation/location_picker_viewmodel.dart';
import 'package:hms/features/location/presentation/place_search.dart';
import 'package:hms/features/location/presentation/widgets/map_widgets.dart';
import 'package:hms/shared/widgets/app_chrome.dart';
import 'package:provider/provider.dart';

/// Full screen map where a listing's position is searched for or pinned.
/// Pops with the chosen [PickedLocation].
class LocationPickerScreen extends StatefulWidget {
  const LocationPickerScreen({super.key, this.initial, this.viewModel});

  final PickedLocation? initial;

  /// Injected by tests.
  final LocationPickerViewModel? viewModel;

  @override
  State<LocationPickerScreen> createState() => _LocationPickerScreenState();
}

class _LocationPickerScreenState extends State<LocationPickerScreen> {
  late final viewModel =
      widget.viewModel ??
      LocationPickerViewModel(
        locations: context.read(),
        initial: widget.initial,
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

  void _choose(PickedLocation location) {
    FocusScope.of(context).unfocus();
    searchController.text = location.address;
    viewModel.choose(location);
    mapController.moveTo(location.point, zoom: LocationPickerViewModel.pinZoom);
  }

  void _pin(GeoPoint point) {
    FocusScope.of(context).unfocus();
    searchController.clear();
    unawaited(HapticFeedback.selectionClick());
    unawaited(viewModel.pinAt(point));
  }

  @override
  Widget build(BuildContext context) {
    final selected = viewModel.selected;
    return Scaffold(
      appBar: const HmsAppBar(title: 'Property location'),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 10),
            child: TextField(
              controller: searchController,
              textInputAction: TextInputAction.search,
              onChanged: viewModel.onQueryChanged,
              onSubmitted: viewModel.search,
              decoration: InputDecoration(
                hintText: 'Search an area, road or landmark',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: viewModel.searching ? const FieldSpinner() : null,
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
                    onTap: _pin,
                    pins: [
                      if (selected != null)
                        MapPin(
                          key: const ValueKey('picked-location'),
                          point: selected.point,
                          label: selected.address,
                          style: MapPinStyle.selected,
                        ),
                    ],
                  ),
                ),
                ..._searchFeedback(),
              ],
            ),
          ),
          SafeArea(
            top: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (selected == null)
                    const Text(
                      'Search above, or tap the map to drop a pin.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: grayText),
                    )
                  else ...[
                    Text(
                      selected.address,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontWeight: FontWeight.w800,
                        color: brandDark,
                      ),
                    ),
                    Text(
                      selected.coordinates,
                      style: const TextStyle(color: grayText, fontSize: 12),
                    ),
                  ],
                  const SizedBox(height: 10),
                  ElevatedButton(
                    onPressed: selected == null
                        ? null
                        : () => Navigator.pop(context, selected),
                    child: const Text('Use this location'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  /// The results list, or a hint when the search found nothing or failed.
  List<Widget> _searchFeedback() {
    return switch (viewModel.searchStatus) {
      PlaceSearchStatus.found => [
        MapSearchPanel(
          child: ListView(
            shrinkWrap: true,
            padding: EdgeInsets.zero,
            children: [
              for (final result in viewModel.results)
                ListTile(
                  leading: const Icon(
                    Icons.location_on_outlined,
                    color: brandPrimary,
                  ),
                  title: Text(result.address),
                  onTap: () => _choose(result),
                ),
            ],
          ),
        ),
      ],
      PlaceSearchStatus.notFound => [
        MapSearchPanel(
          child: ListTile(
            leading: const Icon(Icons.touch_app_outlined, color: brandPrimary),
            title: Text('Couldn’t find “${viewModel.query}”'),
            subtitle: const Text(
              'Move around the map and tap the exact spot to drop a pin.',
            ),
          ),
        ),
      ],
      PlaceSearchStatus.unavailable => [
        const MapSearchPanel(
          child: ListTile(
            leading: Icon(Icons.cloud_off_outlined, color: brandPrimary),
            title: Text('Search is unavailable right now'),
            subtitle: Text(
              'Check your connection, or tap the exact spot on the map to '
              'drop a pin.',
            ),
          ),
        ),
      ],
      PlaceSearchStatus.idle || PlaceSearchStatus.searching => const [],
    };
  }
}
