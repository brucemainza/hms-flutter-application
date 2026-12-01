part of '../main.dart';

/// Repository for Student Market listings, catalog entries and reviews.
class MarketRepository {
  const MarketRepository();

  List<String> get categories => marketCategories;
  List<Vendor> get vendors => marketVendors;
  List<(String, int, IconData)> get catalogPreview => catalogPreviewItems;
  List<(String, String, int, String)> get reviews => serviceReviews;
}
