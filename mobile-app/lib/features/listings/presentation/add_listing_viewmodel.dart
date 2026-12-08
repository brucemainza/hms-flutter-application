import 'package:hms/features/listings/domain/listing_repository.dart';
import 'dart:async';
import 'dart:math' as math;

import 'package:hms/core/app_constants.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/core/services/media_service.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/listing_type.dart';
import 'package:hms/features/listings/domain/room.dart';
import 'package:hms/features/location/domain/picked_location.dart';

enum ListingStep { type, details, rooms, location, review }

/// One room type being entered for a boarding house.
class RoomDraft {
  RoomDraft(this.id);

  final int id;
  String type = '';
  String count = '1';
  String rent = '';
  String deposit = '';
}

/// The multi-step "add a property" form.
class AddListingViewModel extends BaseViewModel {
  AddListingViewModel({required this._listings, required this._media}) {
    _rooms.add(RoomDraft(_nextRoomId++));
  }

  static const maxPhotos = 8;
  static const roomTypes = [
    'Single room',
    'Double room',
    'Shared room',
    'Self-contained',
    'Bedsitter',
  ];
  static const amenityOptions = [
    'WiFi',
    'Parking',
    'Security',
    'Water 24/7',
    'Backup power',
    'Furnished',
    'Kitchen',
    'Garden',
    'Borehole',
    'Wall fence',
  ];

  final ListingRepository _listings;
  final MediaService _media;

  ListingType? _type;
  int _stepIndex = 0;
  int _nextRoomId = 0;
  final List<RoomDraft> _rooms = [];
  final Set<String> _amenities = {};
  final List<String> _photos = [];
  PickedLocation? _location;
  int _bedrooms = 2;
  int _bathrooms = 1;

  // Text answers are written straight from the form fields.
  String title = '';
  String description = '';
  String price = '';
  String deposit = '';
  String contactName = '';
  String contactPhone = '';

  ListingType? get type => _type;
  List<ListingStep> get steps => [
    ListingStep.type,
    ListingStep.details,
    if (_type == ListingType.boardingHouse) ListingStep.rooms,
    ListingStep.location,
    ListingStep.review,
  ];
  int get stepIndex => _stepIndex;
  ListingStep get step => steps[_stepIndex];
  bool get isFirstStep => _stepIndex == 0;
  bool get isLastStep => _stepIndex == steps.length - 1;
  double get progress => (_stepIndex + 1) / steps.length;
  List<RoomDraft> get rooms => _rooms;
  Set<String> get amenities => _amenities;
  List<String> get photos => _photos;
  PickedLocation? get location => _location;
  int get bedrooms => _bedrooms;
  int get bathrooms => _bathrooms;

  void selectType(ListingType value) {
    _type = value;
    notify();
  }

  void toggleAmenity(String amenity) {
    if (!_amenities.add(amenity)) _amenities.remove(amenity);
    notify();
  }

  void setBedrooms(int value) {
    _bedrooms = value.clamp(1, 20);
    notify();
  }

  void setBathrooms(int value) {
    _bathrooms = value.clamp(1, 20);
    notify();
  }

  void addRoom() {
    _rooms.add(RoomDraft(_nextRoomId++));
    notify();
  }

  void removeRoom(RoomDraft room) {
    if (_rooms.length > 1 && _rooms.remove(room)) notify();
  }

  void setRoomType(RoomDraft room, String value) {
    room.type = value;
    notify();
  }

  Future<void> addPhoto() async {
    if (_photos.length >= maxPhotos) return;
    final file = await _media.pickFromGallery(maxWidth: 1600);
    if (file == null || isDisposed) return;
    _photos.add(file.path);
    notify();
  }

  void removePhoto(String path) {
    if (_photos.remove(path)) notify();
  }

  void setLocation(PickedLocation value) {
    _location = value;
    notify();
  }

  /// Moves forward, or returns why the current step is incomplete.
  String? next() {
    final problem = validate(step);
    if (problem != null) return problem;
    if (!isLastStep) {
      _stepIndex++;
      notify();
    }
    return null;
  }

  /// Moves back one step. Returns false on the first step.
  bool back() {
    if (isFirstStep) return false;
    _stepIndex--;
    notify();
    return true;
  }

  void goTo(ListingStep target) {
    final index = steps.indexOf(target);
    if (index < 0 || index > _stepIndex) return;
    _stepIndex = index;
    notify();
  }

  String? validate(ListingStep target) {
    switch (target) {
      case ListingStep.type:
        return _type == null ? 'Choose what you are listing' : null;
      case ListingStep.details:
        if (title.trim().isEmpty) return 'Give your listing a title';
        if (description.trim().isEmpty) return 'Describe the property';
        if (_type != ListingType.boardingHouse && _amount(price) <= 0) {
          return _type == ListingType.sale
              ? 'Enter the asking price'
              : 'Enter the monthly rent';
        }
        if (contactName.trim().isEmpty) return 'Enter a contact name';
        if (contactPhone.replaceAll(RegExp(r'\D'), '').length < 10) {
          return 'Enter a phone number with at least 10 digits';
        }
        return null;
      case ListingStep.rooms:
        for (final (index, room) in _rooms.indexed) {
          final label = 'Room type ${index + 1}';
          if (room.type.trim().isEmpty) return '$label: choose a type';
          if (_amount(room.count) < 1) {
            return '$label: enter how many are available';
          }
          if (_amount(room.rent) <= 0) return '$label: enter the monthly rent';
        }
        return null;
      case ListingStep.location:
        return _location == null ? 'Choose the location on the map' : null;
      case ListingStep.review:
        return null;
    }
  }

  /// The listing as entered so far. Call only once all steps are valid.
  House buildListing() {
    final type = _type!;
    final isBoarding = type == ListingType.boardingHouse;
    final rooms = [
      if (isBoarding)
        for (final draft in _rooms)
          Room(
            type: draft.type.trim(),
            rent: _amount(draft.rent),
            deposit: _amount(draft.deposit),
            count: _amount(draft.count),
            available: true,
            features: ['${_amount(draft.count)} available'],
          ),
    ];
    return House(
      name: title.trim(),
      type: type,
      description: description.trim(),
      location: _location!.address,
      latitude: _location!.latitude,
      longitude: _location!.longitude,
      price: isBoarding
          ? rooms.map((room) => room.rent).reduce(math.min)
          : _amount(price),
      deposit: type == ListingType.rental ? _amount(deposit) : 0,
      bedrooms: isBoarding ? null : _bedrooms,
      bathrooms: isBoarding ? null : _bathrooms,
      rooms: rooms,
      availableSpaces: isBoarding
          ? rooms.fold(0, (sum, room) => sum + room.count)
          : 1,
      rating: 0,
      accent: brandPrimary,
      amenities: _amenities.toList(),
      imageUrls: List.unmodifiable(_photos),
      contactName: contactName.trim(),
      contactPhone: contactPhone.trim(),
      paymentMethods: type.isPaidInApp ? const ['Mobile money pay'] : const [],
      isMine: true,
    );
  }

  bool _publishing = false;
  String? _publishError;

  /// True while the listing is being saved.
  bool get publishing => _publishing;

  /// Why the last attempt to publish failed, safe to show the user.
  String? get publishError => _publishError;

  /// Saves the listing. Returns null after jumping to an incomplete step, or
  /// if saving failed ([publishError] says why).
  Future<House?> publish() async {
    for (final target in steps) {
      if (validate(target) != null) {
        goTo(target);
        return null;
      }
    }
    if (_publishing) return null;
    _publishing = true;
    _publishError = null;
    notify();

    final result = await _listings.publish(buildListing());
    _publishing = false;
    _publishError = result.failureOrNull?.message;
    notify();
    return result.valueOrNull;
  }

  int _amount(String text) =>
      int.tryParse(text.replaceAll(RegExp(r'[^0-9]'), '')) ?? 0;
}
