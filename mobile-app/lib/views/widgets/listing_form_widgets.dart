part of '../../main.dart';

class _StepHeading extends StatelessWidget {
  const _StepHeading(this.title, this.subtitle);

  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.w900,
              color: brandDark,
            ),
          ),
          const SizedBox(height: 6),
          Text(subtitle, style: const TextStyle(color: grayText)),
        ],
      ),
    );
  }
}

class _FieldLabel extends StatelessWidget {
  const _FieldLabel(this.text);

  final String text;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Text(
        text,
        style: const TextStyle(
          fontSize: 13,
          fontWeight: FontWeight.w700,
          color: brandDark,
        ),
      ),
    );
  }
}

class _ListingField extends StatelessWidget {
  const _ListingField({
    required this.label,
    required this.hint,
    required this.value,
    required this.onChanged,
    this.numeric = false,
    this.keyboardType,
    this.maxLines = 1,
  });

  final String label;
  final String hint;
  final String value;
  final ValueChanged<String> onChanged;
  final bool numeric;
  final TextInputType? keyboardType;
  final int maxLines;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _FieldLabel(label),
          TextFormField(
            key: ValueKey(label),
            initialValue: value,
            onChanged: onChanged,
            maxLines: maxLines,
            keyboardType: numeric ? TextInputType.number : keyboardType,
            inputFormatters: [
              if (numeric) FilteringTextInputFormatter.digitsOnly,
              if (numeric) LengthLimitingTextInputFormatter(10),
            ],
            textInputAction: maxLines > 1
                ? TextInputAction.newline
                : TextInputAction.next,
            decoration: InputDecoration(hintText: hint),
          ),
        ],
      ),
    );
  }
}

class _TypeCard extends StatelessWidget {
  const _TypeCard({
    required this.type,
    required this.selected,
    required this.onTap,
  });

  final ListingType type;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: PressableScale(
        child: Semantics(
          button: true,
          selected: selected,
          child: GestureDetector(
            onTap: onTap,
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 220),
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: selected ? brandTint : Colors.white,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(
                  color: selected ? brandPrimary : borderGray,
                  width: selected ? 2 : 1,
                ),
              ),
              child: Row(
                children: [
                  Icon(type.icon, color: brandPrimary, size: 32),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          type.label,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w800,
                            color: brandDark,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          type.description,
                          style: const TextStyle(color: grayText, fontSize: 13),
                        ),
                      ],
                    ),
                  ),
                  Icon(
                    selected
                        ? Icons.check_circle
                        : Icons.radio_button_unchecked,
                    color: selected ? brandPrimary : borderGray,
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _Stepper extends StatelessWidget {
  const _Stepper({
    required this.label,
    required this.value,
    required this.onChanged,
  });

  final String label;
  final int value;
  final ValueChanged<int> onChanged;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(child: _FieldLabel(label)),
        IconButton.outlined(
          tooltip: 'Fewer $label',
          onPressed: value > 1 ? () => onChanged(value - 1) : null,
          icon: const Icon(Icons.remove),
        ),
        SizedBox(
          width: 44,
          child: Text(
            '$value',
            textAlign: TextAlign.center,
            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
          ),
        ),
        IconButton.outlined(
          tooltip: 'More $label',
          onPressed: () => onChanged(value + 1),
          icon: const Icon(Icons.add),
        ),
      ],
    );
  }
}

class _PhotoStrip extends StatelessWidget {
  const _PhotoStrip({required this.viewModel});

  final AddListingViewModel viewModel;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 88,
      child: ListView(
        scrollDirection: Axis.horizontal,
        children: [
          for (final photo in viewModel.photos)
            Padding(
              padding: const EdgeInsets.only(right: 10),
              child: Stack(
                children: [
                  ClipRRect(
                    borderRadius: BorderRadius.circular(14),
                    child: ListingImage(photo, width: 88, height: 88),
                  ),
                  Positioned(
                    top: 0,
                    right: 0,
                    child: IconButton.filled(
                      tooltip: 'Remove photo',
                      iconSize: 14,
                      constraints: const BoxConstraints.tightFor(
                        width: 28,
                        height: 28,
                      ),
                      padding: EdgeInsets.zero,
                      style: IconButton.styleFrom(backgroundColor: brandDark),
                      onPressed: () => viewModel.removePhoto(photo),
                      icon: const Icon(Icons.close, color: Colors.white),
                    ),
                  ),
                ],
              ),
            ),
          if (viewModel.photos.length < AddListingViewModel.maxPhotos)
            SizedBox(
              width: 88,
              child: OutlinedButton(
                onPressed: viewModel.addPhoto,
                style: OutlinedButton.styleFrom(
                  padding: EdgeInsets.zero,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                child: const Icon(
                  Icons.add_photo_alternate_outlined,
                  semanticLabel: 'Add photo',
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class _RoomEditor extends StatelessWidget {
  const _RoomEditor({
    super.key,
    required this.number,
    required this.room,
    required this.onType,
    this.onRemove,
  });

  final int number;
  final RoomDraft room;
  final ValueChanged<String> onType;
  final VoidCallback? onRemove;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 4),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: borderGray),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Room type $number',
                  style: const TextStyle(
                    fontWeight: FontWeight.w800,
                    color: brandDark,
                  ),
                ),
              ),
              IconButton(
                tooltip: 'Remove room type',
                onPressed: onRemove,
                icon: const Icon(Icons.delete_outline),
              ),
            ],
          ),
          Wrap(
            spacing: 8,
            runSpacing: 4,
            children: [
              for (final type in AddListingViewModel.roomTypes)
                ChoiceChip(
                  label: Text(type),
                  selected: room.type == type,
                  onSelected: (_) => onType(type),
                  selectedColor: brandLight,
                ),
            ],
          ),
          const SizedBox(height: 12),
          _ListingField(
            label: 'Number available',
            hint: 'e.g. 4',
            value: room.count,
            onChanged: (v) => room.count = v,
            numeric: true,
          ),
          _ListingField(
            label: 'Monthly rent per room (K)',
            hint: 'e.g. 1200',
            value: room.rent,
            onChanged: (v) => room.rent = v,
            numeric: true,
          ),
          _ListingField(
            label: 'Deposit (K, optional)',
            hint: 'e.g. 250',
            value: room.deposit,
            onChanged: (v) => room.deposit = v,
            numeric: true,
          ),
        ],
      ),
    );
  }
}

class _ReviewRow extends StatelessWidget {
  const _ReviewRow(this.label, this.value);

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 110,
            child: Text(label, style: const TextStyle(color: grayText)),
          ),
          Expanded(
            child: Text(
              value,
              style: const TextStyle(fontWeight: FontWeight.w700),
            ),
          ),
        ],
      ),
    );
  }
}
