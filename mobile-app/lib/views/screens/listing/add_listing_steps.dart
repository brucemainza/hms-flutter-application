part of '../../../main.dart';

List<Widget> _typeStep(AddListingViewModel viewModel) => [
  const _StepHeading(
    'What are you listing?',
    'Pick the option that fits your property.',
  ),
  for (final type in ListingType.values)
    _TypeCard(
      type: type,
      selected: viewModel.type == type,
      onTap: () => viewModel.selectType(type),
    ),
];

List<Widget> _detailsStep(AddListingViewModel viewModel) {
  final type = viewModel.type!;
  return [
    const _StepHeading(
      'Property details',
      'Tell people what makes your place worth it.',
    ),
    _ListingField(
      label: 'Title',
      hint: type == ListingType.boardingHouse
          ? 'e.g. Green Gate Boarding House'
          : 'e.g. 3 bedroom house in Woodlands',
      value: viewModel.title,
      onChanged: (v) => viewModel.title = v,
    ),
    _ListingField(
      label: 'Description',
      hint: 'Size, condition, rules, what is nearby',
      value: viewModel.description,
      onChanged: (v) => viewModel.description = v,
      maxLines: 4,
    ),
    if (type == ListingType.sale)
      _ListingField(
        label: 'Asking price (K)',
        hint: 'e.g. 850000',
        value: viewModel.price,
        onChanged: (v) => viewModel.price = v,
        numeric: true,
      ),
    if (type == ListingType.rental) ...[
      _ListingField(
        label: 'Monthly rent (K)',
        hint: 'e.g. 4500',
        value: viewModel.price,
        onChanged: (v) => viewModel.price = v,
        numeric: true,
      ),
      _ListingField(
        label: 'Security deposit (K, optional)',
        hint: 'e.g. 4500',
        value: viewModel.deposit,
        onChanged: (v) => viewModel.deposit = v,
        numeric: true,
      ),
    ],
    if (type != ListingType.boardingHouse) ...[
      _Stepper(
        label: 'Bedrooms',
        value: viewModel.bedrooms,
        onChanged: viewModel.setBedrooms,
      ),
      _Stepper(
        label: 'Bathrooms',
        value: viewModel.bathrooms,
        onChanged: viewModel.setBathrooms,
      ),
      const SizedBox(height: 8),
    ],
    const _FieldLabel('Amenities'),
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
    const _FieldLabel('Photos (optional)'),
    _PhotoStrip(viewModel: viewModel),
    const SizedBox(height: 18),
    _ListingField(
      label: 'Contact name',
      hint: 'Who should people ask for?',
      value: viewModel.contactName,
      onChanged: (v) => viewModel.contactName = v,
    ),
    _ListingField(
      label: 'Contact phone / WhatsApp',
      hint: 'e.g. 0977123456',
      value: viewModel.contactPhone,
      onChanged: (v) => viewModel.contactPhone = v,
      keyboardType: TextInputType.phone,
    ),
  ];
}

List<Widget> _roomsStep(AddListingViewModel viewModel) => [
  const _StepHeading(
    'Rooms available',
    'Add each type of room, how many are free and what they cost.',
  ),
  for (final (index, room) in viewModel.rooms.indexed)
    _RoomEditor(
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
    const _StepHeading(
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
    const _StepHeading('Review', 'Check everything before you publish.'),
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
    _ReviewRow('Location', listing.location),
    _ReviewRow('Summary', listing.summary),
    for (final room in listing.rooms)
      _ReviewRow(room.type, '${room.count} × ${kwacha(room.rent)}/mo'),
    if (listing.amenities.isNotEmpty)
      _ReviewRow('Amenities', listing.amenities.join(', ')),
    _ReviewRow('Contact', '${listing.contactName}, ${listing.contactPhone}'),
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
