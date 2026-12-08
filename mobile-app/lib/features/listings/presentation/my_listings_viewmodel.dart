import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/listings/data/house_repository.dart';
import 'package:hms/features/listings/domain/house.dart';

class MyListingsViewModel extends BaseViewModel {
  MyListingsViewModel({HouseRepository? repository})
    : _repository = repository ?? const HouseRepository() {
    _repository.changes.addListener(notify);
  }

  final HouseRepository _repository;

  List<House> get listings =>
      _repository.allHouses.where((house) => house.isMine).toList();

  void remove(House listing) => _repository.removeListing(listing);

  @override
  void dispose() {
    _repository.changes.removeListener(notify);
    super.dispose();
  }
}
