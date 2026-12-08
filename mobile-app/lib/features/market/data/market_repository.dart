import 'package:flutter/material.dart';
import 'package:hms/features/market/data/market_data.dart';
import 'package:hms/features/market/domain/vendor.dart';

/// Repository for Student Market listings, catalog entries and reviews.
class MarketRepository {
  const MarketRepository();

  List<String> get categories => marketCategories;
  List<Vendor> get vendors => marketVendors;
  List<(String, int, IconData)> get catalogPreview => catalogPreviewItems;
  List<(String, String, int, String)> get reviews => serviceReviews;
}
