import 'dart:async';

import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';

// Decorators add behaviour to any [Geocoder] without changing it. They stack:
// see the shared geocoder built in AppDependencies.

/// Remembers answers, so repeating a search or pinning the same spot costs no
/// extra request. Identical lookups that are already running share one
/// request. Failures are forgotten, so trying again really asks again.
class CachingGeocoder implements Geocoder {
  CachingGeocoder(this._inner, {int capacity = 100})
    : _searches = _LruCache(capacity),
      _names = _LruCache(capacity),
      _areas = _LruCache(capacity);

  final Geocoder _inner;
  final _LruCache<String, Future<List<PickedLocation>>> _searches;
  final _LruCache<String, Future<String?>> _names;
  final _LruCache<String, Future<String?>> _areas;

  @override
  Future<List<PickedLocation>> search(String query) => _remember(
    _searches,
    query.trim().toLowerCase(),
    () => _inner.search(query),
  );

  /// Points within about a metre of each other share a name.
  @override
  Future<String?> describe(GeoPoint point) =>
      _remember(_names, point.label, () => _inner.describe(point));

  /// Points within about a kilometre share an area, so moving around town
  /// does not ask again.
  @override
  Future<String?> area(GeoPoint point) => _remember(
    _areas,
    '${point.latitude.toStringAsFixed(2)},${point.longitude.toStringAsFixed(2)}',
    () => _inner.area(point),
  );

  Future<T> _remember<T>(
    _LruCache<String, Future<T>> cache,
    String key,
    Future<T> Function() lookup,
  ) {
    final cached = cache[key];
    if (cached != null) return cached;
    final pending = lookup();
    cache[key] = pending;
    // Drop failures. The caller still receives the error from [pending].
    unawaited(
      pending.then<void>(
        (_) {},
        onError: (Object _) => cache.removeIfSame(key, pending),
      ),
    );
    return pending;
  }
}

/// Starts requests at least [interval] apart, as Nominatim allows only one a
/// second. Requests wait their turn in order; none are dropped.
class ThrottledGeocoder implements Geocoder {
  ThrottledGeocoder(
    this._inner, {
    this.interval = const Duration(seconds: 1),
    DateTime Function()? clock,
    Future<void> Function(Duration)? wait,
  }) : _clock = clock ?? DateTime.now,
       _wait = wait ?? Future<void>.delayed;

  final Geocoder _inner;
  final Duration interval;
  final DateTime Function() _clock;
  final Future<void> Function(Duration) _wait;
  DateTime? _nextSlot;

  @override
  Future<List<PickedLocation>> search(String query) =>
      _inTurn(() => _inner.search(query));

  @override
  Future<String?> describe(GeoPoint point) =>
      _inTurn(() => _inner.describe(point));

  @override
  Future<String?> area(GeoPoint point) => _inTurn(() => _inner.area(point));

  Future<T> _inTurn<T>(Future<T> Function() request) async {
    final now = _clock();
    final next = _nextSlot;
    final slot = next != null && next.isAfter(now) ? next : now;
    // Reserve the slot before waiting so later calls queue behind this one.
    _nextSlot = slot.add(interval);
    final delay = slot.difference(now);
    if (delay > Duration.zero) await _wait(delay);
    return request();
  }
}

/// A map that forgets its least recently used entry once it holds [capacity].
class _LruCache<K, V> {
  _LruCache(this.capacity) : assert(capacity > 0);

  final int capacity;

  // Dart maps keep insertion order, so the first key is the stalest.
  final _entries = <K, V>{};

  V? operator [](K key) {
    final value = _entries.remove(key);
    if (value != null) _entries[key] = value;
    return value;
  }

  void operator []=(K key, V value) {
    _entries
      ..remove(key)
      ..[key] = value;
    if (_entries.length > capacity) _entries.remove(_entries.keys.first);
  }

  void removeIfSame(K key, V value) {
    if (identical(_entries[key], value)) _entries.remove(key);
  }
}
