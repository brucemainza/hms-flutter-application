import 'package:flutter/widgets.dart';
import 'package:hms/features/market/domain/vendor.dart';

/// Market listings, catalog entries and reviews.
abstract interface class MarketRepository {
  List<String> get categories;
  List<Vendor> get vendors;

  /// Catalog items shown on a service profile: name, price, icon.
  List<(String, int, IconData)> get catalogPreview;

  /// Reviews: reviewer, date, stars, text.
  List<(String, String, int, String)> get reviews;
}
