import 'dart:async';

import 'package:shared_preferences/shared_preferences.dart';

/// Small settings kept on the device between launches.
///
/// Repositories depend on this interface rather than on a storage package,
/// so tests can use an in-memory store.
abstract interface class KeyValueStore {
  Future<bool?> getBool(String key);
  Future<void> setBool(String key, bool value);
}

/// [KeyValueStore] backed by the `shared_preferences` package.
class SharedPreferencesStore implements KeyValueStore {
  const SharedPreferencesStore();

  @override
  Future<bool?> getBool(String key) async =>
      (await SharedPreferences.getInstance()).getBool(key);

  @override
  Future<void> setBool(String key, bool value) async {
    await (await SharedPreferences.getInstance()).setBool(key, value);
  }
}
