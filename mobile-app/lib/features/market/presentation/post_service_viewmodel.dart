import 'dart:async';

import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/core/services/media_service.dart';
import 'package:hms/features/market/data/market_repository.dart';
import 'package:hms/features/market/domain/vendor.dart';
import 'package:image_picker/image_picker.dart';

/// An editable catalog row on the "Post your service" form.
class ServiceDraft {
  final name = TextEditingController(), price = TextEditingController();
  XFile? image;
  void dispose() {
    name.dispose();
    price.dispose();
  }
}

class PostServiceViewModel extends BaseViewModel {
  PostServiceViewModel({MarketRepository? repository, MediaService? media})
    : _repository = repository ?? const MarketRepository(),
      _media = media ?? MediaService();

  static const maxItems = 12;

  final MarketRepository _repository;
  final MediaService _media;
  final List<ServiceDraft> _items = [ServiceDraft()];
  String? _category;
  XFile? _cover;

  List<String> get categories => _repository.categories;
  List<ServiceDraft> get items => _items;
  String? get category => _category;
  XFile? get cover => _cover;
  bool get canAddItem => _items.length < maxItems;
  bool get canRemoveItem => _items.length > 1;

  void selectCategory(String? value) {
    _category = value;
    notify();
  }

  void addItem() {
    _items.add(ServiceDraft());
    notify();
  }

  void removeItem(int index) {
    _items.removeAt(index).dispose();
    notify();
  }

  /// Picks the cover photo, or the photo for catalog row [item].
  Future<void> pickImage({int? item}) async {
    final file = await _media.pickFromGallery(
      maxWidth: item == null ? 1600 : 1000,
    );
    if (file == null || isDisposed) return;
    if (item == null) {
      _cover = file;
    } else {
      _items[item].image = file;
    }
    notify();
  }

  /// Returns the message to show if the listing cannot be published yet.
  String? validate({required bool formValid}) {
    if (_category == null) return 'Choose a service category';
    if (!formValid) return 'Complete the required details';
    return null;
  }

  Vendor buildListing({
    required String name,
    required String phone,
    required String location,
    required String tagline,
    required String about,
  }) {
    final services = _items
        .where((i) => i.name.text.trim().isNotEmpty)
        .map(
          (i) => CatalogItem(
            i.name.text.trim(),
            int.tryParse(i.price.text.trim()) ?? 0,
            image: i.image,
          ),
        )
        .toList();
    return Vendor(
      name.trim(),
      _category!,
      tagline.trim(),
      about.trim(),
      phone.trim(),
      location.trim(),
      0,
      0,
      Icons.storefront_rounded,
      brandPrimary,
      services.isEmpty
          ? const [CatalogItem('Contact vendor for pricing', 0)]
          : services,
      cover: _cover,
    );
  }

  @override
  void dispose() {
    for (final item in _items) {
      item.dispose();
    }
    super.dispose();
  }
}
