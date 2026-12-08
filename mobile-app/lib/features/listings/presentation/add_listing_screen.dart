import 'dart:async';
import 'package:flutter/material.dart';
import 'package:hms/features/listings/presentation/widgets/listing_form_widgets.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/utils/formatters.dart';
import 'package:hms/core/utils/ui_feedback.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:hms/features/listings/presentation/add_listing_viewmodel.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:hms/features/location/presentation/location_picker_screen.dart';
import 'package:hms/shared/widgets/listing_image.dart';
import 'package:provider/provider.dart';

class AddListingScreen extends StatefulWidget {
  const AddListingScreen({super.key, this.viewModel});

  /// Injected by tests.
  final AddListingViewModel? viewModel;

  @override
  State<AddListingScreen> createState() => _AddListingScreenState();
}

class _AddListingScreenState extends State<AddListingScreen> {
  late final viewModel =
      widget.viewModel ??
      AddListingViewModel(listings: context.read(), media: context.read());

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
    super.dispose();
  }

  Future<void> _continue() async {
    FocusScope.of(context).unfocus();
    if (viewModel.isLastStep) {
      final listing = await viewModel.publish();
      if (!mounted) return;
      if (listing == null) {
        final error = viewModel.publishError;
        if (error != null) showSnack(context, error);
        return;
      }
      unawaited(
        Navigator.pushReplacementNamed(
          context,
          Routes.listingPublished,
          arguments: listing,
        ),
      );
      return;
    }
    final problem = viewModel.next();
    if (problem != null) showSnack(context, problem);
  }

  void _back() {
    FocusScope.of(context).unfocus();
    if (!viewModel.back()) Navigator.pop(context);
  }

  Future<void> _pickLocation() async {
    final picked = await Navigator.push<PickedLocation>(
      context,
      MaterialPageRoute(
        builder: (_) => LocationPickerScreen(initial: viewModel.location),
      ),
    );
    if (picked != null && mounted) viewModel.setLocation(picked);
  }

  @override
  Widget build(BuildContext context) {
    final step = viewModel.step;
    return PopScope(
      canPop: viewModel.isFirstStep,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) viewModel.back();
      },
      child: Scaffold(
        appBar: AppBar(
          leading: IconButton(
            icon: Icon(viewModel.isFirstStep ? Icons.close : Icons.arrow_back),
            tooltip: viewModel.isFirstStep ? 'Close' : 'Back',
            onPressed: _back,
          ),
          title: const Text('Add a property'),
          bottom: PreferredSize(
            preferredSize: const Size.fromHeight(4),
            child: TweenAnimationBuilder<double>(
              tween: Tween(end: viewModel.progress),
              duration: const Duration(milliseconds: 350),
              curve: Curves.easeOutCubic,
              builder: (_, value, _) => LinearProgressIndicator(
                value: value,
                minHeight: 4,
                color: brandPrimary,
                backgroundColor: brandTint,
              ),
            ),
          ),
        ),
        body: AnimatedSwitcher(
          duration: const Duration(milliseconds: 280),
          switchInCurve: Curves.easeOutCubic,
          switchOutCurve: Curves.easeInCubic,
          transitionBuilder: (child, animation) => FadeTransition(
            opacity: animation,
            child: SlideTransition(
              position: Tween<Offset>(
                begin: const Offset(0.06, 0),
                end: Offset.zero,
              ).animate(animation),
              child: child,
            ),
          ),
          child: ListView(
            key: ValueKey(step),
            keyboardDismissBehavior: ScrollViewKeyboardDismissBehavior.onDrag,
            padding: const EdgeInsets.fromLTRB(20, 20, 20, 24),
            children: switch (step) {
              ListingStep.type => _typeStep(viewModel),
              ListingStep.details => _detailsStep(viewModel),
              ListingStep.rooms => _roomsStep(viewModel),
              ListingStep.location => _locationStep(viewModel, _pickLocation),
              ListingStep.review => _reviewStep(viewModel),
            },
          ),
        ),
        bottomNavigationBar: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 8, 20, 12),
            child: ElevatedButton(
              onPressed: _continue,
              child: Text(
                viewModel.isLastStep ? 'Publish listing' : 'Continue',
              ),
            ),
          ),
        ),
      ),
    );
  }
}

// The form for each step of the add listing flow.

List<Widget> _typeStep(AddListingViewModel viewModel) => [
  const StepHeading(
    'What are you listing?',
    'Pick the option that fits your property.',
  ),
  for (final type in ListingType.values)
    ListingTypeCard(
      type: type,
      selected: viewModel.type == type,
      onTap: () => viewModel.selectType(type),
    ),
];

List<Widget> _detailsStep(AddListingViewModel viewModel) {
  final type = viewModel.type!;
  return [
    const StepHeading(
      'Property details',
      'Tell people what makes your place worth it.',
    ),
    ListingField(
      label: 'Title',
      hint: type == ListingType.boardingHouse
          ? 'e.g. Green Gate Boarding House'
          : 'e.g. 3 bedroom house in Woodlands',
      value: viewModel.title,
      onChanged: (v) => viewModel.title = v,
    ),
    ListingField(
      label: 'Description',
      hint: 'Size, condition, rules, what is nearby',
      value: viewModel.description,
      onChanged: (v) => viewModel.description = v,
      maxLines: 4,
    ),
    if (type == ListingType.sale)
      ListingField(
        label: 'Asking price (K)',
        hint: 'e.g. 850000',
        value: viewModel.price,
        onChanged: (v) => viewModel.price = v,
        numeric: true,
      ),
    if (type == ListingType.rental) ...[
      ListingField(
        label: 'Monthly rent (K)',
        hint: 'e.g. 4500',
        value: viewModel.price,
        onChanged: (v) => viewModel.price = v,
        numeric: true,
      ),
      ListingField(
        label: 'Security deposit (K, optional)',
        hint: 'e.g. 4500',
        value: viewModel.deposit,
        onChanged: (v) => viewModel.deposit = v,
        numeric: true,
      ),
    ],
    if (type != ListingType.boardingHouse) ...[
      CountStepper(
        label: 'Bedrooms',
        value: viewModel.bedrooms,
        onChanged: viewModel.setBedrooms,
      ),
      CountStepper(
        label: 'Bathrooms',
        value: viewModel.bathrooms,
        onChanged: viewModel.setBathrooms,
      ),
      const SizedBox(height: 8),
    ],
    const FieldLabel('Amenities'),
    Wrap(
      spacing: 8,
      runSpacing: 4,
      children: [
        for (final amenity in AddListingViewModel.amenityOptions)
          FilterChip(
            label: Text(amenity),
            selected: viewModel.amenities.contains(amenity),
            onSelected: (_) => viewModel.toggleAmenity(amenity),
            selectedColor: brandLight,
          ),
      ],
    ),
    const SizedBox(height: 18),
    const FieldLabel('Photos (optional)'),
    PhotoStrip(viewModel: viewModel),
    const SizedBox(height: 18),
    ListingField(
      label: 'Contact name',
      hint: 'Who should people ask for?',
      value: viewModel.contactName,
      onChanged: (v) => viewModel.contactName = v,
    ),
    ListingField(
      label: 'Contact phone / WhatsApp',
      hint: 'e.g. 0977123456',
      value: viewModel.contactPhone,
      onChanged: (v) => viewModel.contactPhone = v,
      keyboardType: TextInputType.phone,
    ),
  ];
}

List<Widget> _roomsStep(AddListingViewModel viewModel) => [
  const StepHeading(
    'Rooms available',
    'Add each type of room, how many are free and what they cost.',
  ),
  for (final (index, room) in viewModel.rooms.indexed)
    RoomEditor(
      key: ValueKey(room.id),
      number: index + 1,
      room: room,
      onType: (type) => viewModel.setRoomType(room, type),
      onRemove: viewModel.rooms.length > 1
          ? () => viewModel.removeRoom(room)
          : null,
    ),
  OutlinedButton.icon(
    onPressed: viewModel.addRoom,
    icon: const Icon(Icons.add),
    label: const Text('Add another room type'),
  ),
];

List<Widget> _locationStep(AddListingViewModel viewModel, VoidCallback onPick) {
  final location = viewModel.location;
  return [
    const StepHeading(
      'Where is it?',
      'Find the property on the map so people can get there.',
    ),
    Material(
      color: brandTint,
      borderRadius: BorderRadius.circular(20),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onPick,
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              Icon(
                location == null
                    ? Icons.add_location_alt_outlined
                    : Icons.location_on,
                size: 48,
                color: brandPrimary,
              ),
              const SizedBox(height: 12),
              Text(
                location?.address ?? 'Choose on map',
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w800,
                  color: brandDark,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                location == null
                    ? 'Search for the place, or tap the map to drop a pin'
                    : '${location.coordinates}\nTap to change',
                textAlign: TextAlign.center,
                style: const TextStyle(color: grayText, fontSize: 12),
              ),
            ],
          ),
        ),
      ),
    ),
  ];
}

List<Widget> _reviewStep(AddListingViewModel viewModel) {
  final listing = viewModel.buildListing();
  return [
    const StepHeading('Review', 'Check everything before you publish.'),
    ClipRRect(
      borderRadius: BorderRadius.circular(18),
      child: ListingImage(
        listing.imageUrl,
        height: 180,
        width: double.infinity,
      ),
    ),
    const SizedBox(height: 14),
    Align(
      alignment: Alignment.centerLeft,
      child: ListingTypeBadge(listing.type),
    ),
    const SizedBox(height: 8),
    Text(
      listing.name,
      style: const TextStyle(
        fontSize: 22,
        fontWeight: FontWeight.w900,
        color: brandDark,
      ),
    ),
    const SizedBox(height: 4),
    Text(
      listing.type == ListingType.boardingHouse
          ? 'From ${listing.priceLabel}'
          : listing.priceLabel,
      style: const TextStyle(
        color: mintGreen,
        fontSize: 20,
        fontWeight: FontWeight.w900,
      ),
    ),
    const SizedBox(height: 10),
    ReviewRow('Location', listing.location),
    ReviewRow('Summary', listing.summary),
    for (final room in listing.rooms)
      ReviewRow(room.type, '${room.count} × ${kwacha(room.rent)}/mo'),
    if (listing.amenities.isNotEmpty)
      ReviewRow('Amenities', listing.amenities.join(', ')),
    ReviewRow('Contact', '${listing.contactName}, ${listing.contactPhone}'),
    const SizedBox(height: 8),
    Text(listing.description, style: const TextStyle(height: 1.4)),
    const SizedBox(height: 14),
    Text(
      listing.type.isPaidInApp
          ? 'Tenants pay through the app with mobile money.'
          : 'Buyers will contact you directly. No payment is taken in the app.',
      style: const TextStyle(color: grayText, fontSize: 12),
    ),
  ];
}
