import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/domain/listing_filters.dart';
import 'package:hms/features/listings/presentation/filter_viewmodel.dart';
import 'package:provider/provider.dart';

class FilterScreen extends StatefulWidget {
  const FilterScreen({super.key, this.initial = const ListingFilters()});

  final ListingFilters initial;

  @override
  State<FilterScreen> createState() => _FilterScreenState();
}

class _FilterScreenState extends State<FilterScreen> {
  late final viewModel = FilterViewModel(
    initial: widget.initial,
    listings: context.read(),
  );
  final areaSearch = TextEditingController();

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
    areaSearch.dispose();
    super.dispose();
  }

  Widget chip(String label, {bool selected = false, IconData? icon}) {
    final active = selected || viewModel.isSelected(label);
    return FilterChip(
      selected: active,
      showCheckmark: false,
      avatar: icon == null ? null : Icon(icon, size: 15),
      label: Text(label),
      onSelected: (_) => viewModel.toggle(label),
      selectedColor: brandLight,
      backgroundColor: Colors.white,
      side: BorderSide(color: active ? brandPrimary : borderGray),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      labelStyle: const TextStyle(color: Colors.black, fontSize: 13),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.white,
      borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
      child: SafeArea(
        top: false,
        child: SizedBox(
          height: MediaQuery.sizeOf(context).height * 0.83,
          child: Column(
            children: [
              const SizedBox(height: 10),
              Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: borderGray,
                  borderRadius: BorderRadius.circular(4),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 10, 12, 0),
                child: Row(
                  children: [
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Filters',
                            style: TextStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.w900,
                            ),
                          ),
                          Text(
                            'Narrow down your search',
                            style: TextStyle(color: grayText, fontSize: 12),
                          ),
                        ],
                      ),
                    ),
                    IconButton(
                      onPressed: () => Navigator.pop(context),
                      icon: const Icon(Icons.close),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: ListView(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 12),
                  children: [
                    _FilterHeading(
                      title: 'Location',
                      value: viewModel.areaSummary,
                    ),
                    const SizedBox(height: 8),
                    TextField(
                      key: const ValueKey('area-search'),
                      controller: areaSearch,
                      onChanged: viewModel.searchAreas,
                      textInputAction: TextInputAction.search,
                      decoration: const InputDecoration(
                        hintText: 'Search an area, e.g. Woodlands',
                        prefixIcon: Icon(Icons.search, color: brandPrimary),
                        contentPadding: EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 12,
                        ),
                      ),
                    ),
                    const SizedBox(height: 8),
                    _AreaChips(
                      areas: viewModel.visibleAreas,
                      isSelected: viewModel.isAreaSelected,
                      onToggle: viewModel.toggleArea,
                      query: viewModel.areaQuery,
                    ),
                    const SizedBox(height: 14),
                    _FilterHeading(
                      title: 'Price per month',
                      value:
                          'ZMW ${viewModel.priceRange.start.round()} – ${viewModel.priceRange.end.round()}',
                    ),
                    RangeSlider(
                      values: viewModel.priceRange,
                      min: 500,
                      max: 3000,
                      divisions: 25,
                      activeColor: brandPrimary,
                      inactiveColor: brandLight,
                      onChanged: viewModel.setPriceRange,
                    ),
                    const _SliderLabels(left: 'ZMW 500', right: 'ZMW 3,000+'),
                    const SizedBox(height: 10),
                    _FilterHeading(
                      title: 'Distance',
                      value: 'Within ${viewModel.distance.round()} km',
                    ),
                    Slider(
                      value: viewModel.distance,
                      min: 0,
                      max: 5,
                      divisions: 5,
                      activeColor: brandPrimary,
                      inactiveColor: brandLight,
                      onChanged: viewModel.setDistance,
                    ),
                    const _SliderLabels(left: '0 km', right: '5 km+'),
                    const SizedBox(height: 10),
                    const Text(
                      'Bedrooms',
                      style: TextStyle(fontWeight: FontWeight.w800),
                    ),
                    Wrap(
                      spacing: 8,
                      children: [
                        chip('Any bedrooms'),
                        chip('1'),
                        chip('2'),
                        chip('3'),
                        chip('4+'),
                      ],
                    ),
                    const SizedBox(height: 10),
                    const Text(
                      'Amenities',
                      style: TextStyle(fontWeight: FontWeight.w800),
                    ),
                    Wrap(
                      spacing: 8,
                      runSpacing: 4,
                      children: [
                        chip('WiFi', icon: Icons.wifi),
                        chip('Water 24/7'),
                        chip('Security'),
                        chip('Power backup'),
                        chip('Furnished'),
                      ],
                    ),
                    const SizedBox(height: 10),
                    const Text(
                      'Gender preference',
                      style: TextStyle(fontWeight: FontWeight.w800),
                    ),
                    Wrap(
                      spacing: 8,
                      children: [
                        chip('Any gender'),
                        chip('Female only'),
                        chip('Male only'),
                      ],
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: const [
                        Text(
                          'Sort by',
                          style: TextStyle(fontWeight: FontWeight.w800),
                        ),
                        Spacer(),
                        Text(
                          'Recommended ⌄',
                          style: TextStyle(color: brandPrimary),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
                decoration: const BoxDecoration(
                  border: Border(top: BorderSide(color: borderGray)),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () {
                          areaSearch.clear();
                          viewModel.reset();
                        },
                        child: const Text('Reset'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      flex: 2,
                      child: ElevatedButton(
                        onPressed: () =>
                            Navigator.pop(context, viewModel.result),
                        child: const Text('Show results'),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _FilterHeading extends StatelessWidget {
  const _FilterHeading({required this.title, required this.value});

  final String title;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Text(title, style: const TextStyle(fontWeight: FontWeight.w800)),
        const SizedBox(width: 12),
        // A long value, such as several chosen areas, is cut short instead
        // of pushing past the edge of the sheet.
        Expanded(
          child: Text(
            value,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            textAlign: TextAlign.end,
            style: const TextStyle(color: brandPrimary, fontSize: 12),
          ),
        ),
      ],
    );
  }
}

class _SliderLabels extends StatelessWidget {
  const _SliderLabels({required this.left, required this.right});

  final String left;
  final String right;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(left, style: const TextStyle(color: grayText, fontSize: 11)),
        Text(right, style: const TextStyle(color: grayText, fontSize: 11)),
      ],
    );
  }
}

/// One chip per area that has listings; chosen areas are filled teal.
class _AreaChips extends StatelessWidget {
  const _AreaChips({
    required this.areas,
    required this.isSelected,
    required this.onToggle,
    required this.query,
  });

  final List<String> areas;
  final bool Function(String area) isSelected;
  final ValueChanged<String> onToggle;
  final String query;

  @override
  Widget build(BuildContext context) {
    if (areas.isEmpty) {
      final text = query.trim();
      return Padding(
        padding: const EdgeInsets.symmetric(vertical: 6),
        child: Text(
          text.isEmpty
              ? 'No listed areas yet.'
              : 'No listings in an area called \u201c$text\u201d.',
          style: const TextStyle(color: grayText, fontSize: 13),
        ),
      );
    }
    return Wrap(
      spacing: 8,
      runSpacing: 4,
      children: [
        for (final area in areas)
          FilterChip(
            key: ValueKey('area-$area'),
            selected: isSelected(area),
            showCheckmark: false,
            avatar: Icon(
              isSelected(area) ? Icons.location_on : Icons.location_on_outlined,
              size: 16,
              color: isSelected(area) ? Colors.white : brandPrimary,
            ),
            label: Text(area),
            onSelected: (_) => onToggle(area),
            selectedColor: brandPrimary,
            backgroundColor: Colors.white,
            side: BorderSide(
              color: isSelected(area) ? brandPrimary : borderGray,
            ),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(20),
            ),
            labelStyle: TextStyle(
              color: isSelected(area) ? Colors.white : Colors.black,
              fontSize: 13,
              fontWeight: isSelected(area) ? FontWeight.w700 : FontWeight.w400,
            ),
          ),
      ],
    );
  }
}
