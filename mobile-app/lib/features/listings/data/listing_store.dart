import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:hms/features/listings/data/mock_data.dart';
import 'package:hms/features/listings/domain/house.dart';

/// In-memory listings. Anything added here is lost when the app restarts;
/// replace with the listings API once the backend provides one.
class ListingStore extends ChangeNotifier {
  final List<House> _added = [];

  List<House> get all => [..._added, ...houses];

  void add(House listing) {
    _added.insert(0, listing);
    notifyListeners();
  }

  void remove(House listing) {
    if (_added.remove(listing)) notifyListeners();
  }

  void clear() {
    _added.clear();
    notifyListeners();
  }
}

final listingStore = ListingStore();
