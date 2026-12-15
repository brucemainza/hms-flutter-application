import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

/// A [ChangeNotifier] that ignores notifications arriving after disposal.
abstract class BaseViewModel extends ChangeNotifier {
  bool _disposed = false;

  bool get isDisposed => _disposed;

  void notify() {
    if (!_disposed) notifyListeners();
  }

  @override
  void dispose() {
    _disposed = true;
    super.dispose();
  }
}
