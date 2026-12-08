import 'package:hms/features/listings/domain/listing_repository.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/listings/domain/house.dart';

class MyListingsViewModel extends BaseViewModel {
  MyListingsViewModel({required this._listings}) {
    _listings.changes.addListener(notify);
  }

  final ListingRepository _listings;

  List<House> get listings =>
      _listings.all.where((house) => house.isMine).toList();

  Future<void> remove(House listing) => _listings.remove(listing);

  @override
  void dispose() {
    _listings.changes.removeListener(notify);
    super.dispose();
  }
}
