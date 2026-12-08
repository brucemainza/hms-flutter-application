import 'package:hms/features/listings/data/mock_data.dart';
import 'package:hms/features/listings/domain/listing_repository.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/listings/domain/house.dart';

class SavedViewModel extends BaseViewModel {
  SavedViewModel({required this._listings});

  final ListingRepository _listings;

  // Bug B10: saved homes are seeded from the first two sample listings,
  // matched by name, and never stored. Fixed when listings get ids.
  late final Set<String> _savedNames = {
    for (final house in sampleListings.take(2)) house.name,
  };

  List<House> get savedHouses =>
      _listings.all.where((house) => _savedNames.contains(house.name)).toList();

  void remove(House house) {
    _savedNames.remove(house.name);
    notify();
  }
}
