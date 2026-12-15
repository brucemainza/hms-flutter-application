import 'package:flutter/foundation.dart';
import 'package:hms/core/errors/result.dart';
import 'package:hms/features/listings/data/mock_data.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/listing_repository.dart';

/// Listings kept in memory: the sample listings plus any the user publishes.
///
/// Published listings are lost when the app restarts. Replace this with an
/// API-backed [ListingRepository] once the backend has a listings endpoint.
class InMemoryListingRepository implements ListingRepository {
  InMemoryListingRepository({
    this._seed = sampleListings,
    this.latency = const Duration(milliseconds: 300),
  });

  /// How long a fetch pretends the network takes, so loading states show.
  final Duration latency;
  final List<House> _seed;
  final List<House> _published = [];
  final _changes = _ListingChanges();

  @override
  Listenable get changes => _changes;

  @override
  List<House> get all => List.unmodifiable([..._published, ..._seed]);

  @override
  Future<Result<List<House>>> fetchAll() async {
    if (latency > Duration.zero) await Future<void>.delayed(latency);
    return Ok(all);
  }

  @override
  Future<Result<House>> publish(House listing) async {
    _published.insert(0, listing);
    _changes.changed();
    return Ok(listing);
  }

  @override
  Future<Result<void>> remove(House listing) async {
    if (_published.remove(listing)) _changes.changed();
    return const Ok(null);
  }

  void dispose() => _changes.dispose();
}

class _ListingChanges extends ChangeNotifier {
  void changed() => notifyListeners();
}
