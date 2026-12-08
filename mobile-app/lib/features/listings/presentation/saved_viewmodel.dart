import 'package:hms/core/presentation/base_viewmodel.dart';
import 'package:hms/features/listings/data/house_repository.dart';
import 'package:hms/features/listings/domain/house.dart';

class SavedViewModel extends BaseViewModel {
  SavedViewModel({HouseRepository? repository})
    : _repository = repository ?? const HouseRepository();

  final HouseRepository _repository;

  late final Set<String> _savedNames = {
    for (final house in _repository.sampleHouses.take(2)) house.name,
  };

  List<House> get savedHouses => _repository.allHouses
      .where((house) => _savedNames.contains(house.name))
      .toList();

  void remove(House house) {
    _savedNames.remove(house.name);
    notify();
  }
}
