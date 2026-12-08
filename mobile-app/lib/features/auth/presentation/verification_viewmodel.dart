import 'dart:async';

import 'package:hms/app/routes.dart';
import 'package:hms/core/presentation/base_viewmodel.dart';

class VerificationViewModel extends BaseViewModel {
  static const codeLength = 6;
  static const resendSeconds = 28;

  Timer? _timer;
  int _secondsLeft = resendSeconds;
  String _errorMessage = '';

  int get secondsLeft => _secondsLeft;
  String get errorMessage => _errorMessage;

  void startTimer() {
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (activeTimer) {
      if (_secondsLeft == 0) {
        activeTimer.cancel();
      } else {
        _secondsLeft--;
        notify();
      }
    });
  }

  void resendCode() {
    _secondsLeft = resendSeconds;
    _errorMessage = '';
    notify();
    startTimer();
  }

  /// Returns the route to open, or null if the code is incomplete.
  String? verify(String code) {
    if (code.length != codeLength) {
      _errorMessage = 'Enter the 6 digit code';
      notify();
      return null;
    }
    return Routes.home;
  }

  void clearError() {
    if (_errorMessage.isEmpty) return;
    _errorMessage = '';
    notify();
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }
}
