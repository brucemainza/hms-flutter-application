import 'package:flutter/widgets.dart';
import 'package:hms/features/market/data/market_data.dart';
import 'package:hms/features/market/domain/market_repository.dart';
import 'package:hms/features/market/domain/vendor.dart';

/// The Market's built-in sample data. The Market is behind the `market`
/// feature flag until a backend provides real listings.
class SampleMarketRepository implements MarketRepository {
  const SampleMarketRepository();

  @override
  List<String> get categories => marketCategories;

  @override
  List<Vendor> get vendors => marketVendors;

  @override
  List<(String, int, IconData)> get catalogPreview => catalogPreviewItems;

  @override
  List<(String, String, int, String)> get reviews => serviceReviews;
}
