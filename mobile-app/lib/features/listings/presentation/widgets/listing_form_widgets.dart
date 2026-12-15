import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/auth/presentation/widgets/login_widgets.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:hms/features/listings/presentation/add_listing_viewmodel.dart';
import 'package:hms/shared/widgets/listing_image.dart';

class StepHeading extends StatelessWidget {
  const StepHeading(this.title, this.subtitle, {super.key});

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

class FieldLabel extends StatelessWidget {
  const FieldLabel(this.text, {super.key});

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

class ListingField extends StatelessWidget {
  const ListingField({
    super.key,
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
          FieldLabel(label),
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

class ListingTypeCard extends StatelessWidget {
  const ListingTypeCard({
    super.key,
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

class CountStepper extends StatelessWidget {
  const CountStepper({
    super.key,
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
        Expanded(child: FieldLabel(label)),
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

class PhotoStrip extends StatelessWidget {
  const PhotoStrip({super.key, required this.viewModel});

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

class RoomEditor extends StatelessWidget {
  const RoomEditor({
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
          ListingField(
            label: 'Number available',
            hint: 'e.g. 4',
            value: room.count,
            onChanged: (v) => room.count = v,
            numeric: true,
          ),
          ListingField(
            label: 'Monthly rent per room (K)',
            hint: 'e.g. 1200',
            value: room.rent,
            onChanged: (v) => room.rent = v,
            numeric: true,
          ),
          ListingField(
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

class ReviewRow extends StatelessWidget {
  const ReviewRow(this.label, this.value, {super.key});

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
