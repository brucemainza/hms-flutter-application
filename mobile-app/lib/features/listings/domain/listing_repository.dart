import 'package:flutter/foundation.dart';
import 'package:hms/core/errors/result.dart';
import 'package:hms/features/listings/domain/house.dart';

/// Where property listings come from and where new ones are published.
///
/// View models depend on this interface only. The app currently uses
/// `InMemoryListingRepository`; a backend-backed implementation replaces it
/// in `AppDependencies` without any view model changing.
abstract interface class ListingRepository {
  /// Notifies when a listing is published or removed.
  Listenable get changes;

  /// Every listing known right now, newest first.
  List<House> get all;

  /// Loads the listings, refreshing [all].
  Future<Result<List<House>>> fetchAll();

  /// Publishes [listing] and returns it as saved.
  Future<Result<House>> publish(House listing);

  /// Takes one of the user's own listings down.
  Future<Result<void>> remove(House listing);
}
