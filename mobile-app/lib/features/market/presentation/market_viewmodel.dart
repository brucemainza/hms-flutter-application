import 'package:flutter/material.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/market/data/market_repository.dart';
import 'package:hms/features/market/domain/vendor.dart';

class MarketViewModel extends BaseViewModel {
  MarketViewModel({MarketRepository? repository})
    : _repository = repository ?? const MarketRepository();

  final MarketRepository _repository;
  final List<Vendor> _mine = [];
  String _query = '';
  String _category = 'All';
  int _promo = 0;

  List<String> get categories => _repository.categories;
  String get query => _query;
  String get category => _category;
  int get promo => _promo;

  List<Vendor> get filtered {
    final q = _query.trim().toLowerCase();
    return [..._mine, ..._repository.vendors]
        .where(
          (v) =>
              (_category == 'All' || v.category == _category) &&
              (q.isEmpty ||
                  v.name.toLowerCase().contains(q) ||
                  v.tagline.toLowerCase().contains(q) ||
                  v.category.toLowerCase().contains(q)),
        )
        .toList();
  }

  void setQuery(String value) {
    _query = value;
    notify();
  }

  void selectCategory(String value) {
    _category = value;
    notify();
  }

  void setPromo(int value) {
    _promo = value;
    notify();
  }

  void addListing(Vendor listing) {
    _mine.insert(0, listing);
    _category = 'All';
    _query = '';
    notify();
  }
}

/// State for the marketplace landing screen.
class MarketplaceViewModel extends BaseViewModel {
  String _category = 'All';

  String get category => _category;

  void selectCategory(String value) {
    _category = value;
    notify();
  }
}

/// Catalog and reviews shown on the service profile screens.
class ServiceProfileViewModel {
  const ServiceProfileViewModel({this._repository = const MarketRepository()});

  final MarketRepository _repository;

  List<(String, int, IconData)> get catalog => _repository.catalogPreview;
  List<(String, String, int, String)> get reviews => _repository.reviews;
}

class RateServiceViewModel extends BaseViewModel {
  int _rating = 4;

  int get rating => _rating;
  String get ratingSummary => _rating >= 4 ? 'Good' : 'Fair';

  void setRating(int value) {
    _rating = value;
    notify();
  }
}
