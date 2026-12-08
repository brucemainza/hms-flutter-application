import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/features/auth/data/auth_repository.dart';

class AuthViewModel extends ChangeNotifier {
  AuthViewModel({AuthRepository? repository})
    : _repository = repository ?? const AuthRepository();

  final AuthRepository _repository;
  bool _disposed = false;

  @override
  void dispose() {
    _disposed = true;
    super.dispose();
  }

  void _notify() {
    if (!_disposed) notifyListeners();
  }

  String _errorMessage = '';
  bool _loading = false;

  String get errorMessage => _errorMessage;
  bool get loading => _loading;

  void clearError() {
    if (_errorMessage.isEmpty) return;
    _errorMessage = '';
    _notify();
  }

  Future<({bool success, String? route})> login({
    required String phone,
    required String password,
  }) async {
    _loading = true;
    _errorMessage = '';
    _notify();

    final result = await _repository.login(phone: phone, password: password);

    _loading = false;
    _errorMessage = result.success ? '' : result.message;
    _notify();

    if (!result.success) {
      return (success: false, route: null);
    }
    return (success: true, route: Routes.home);
  }

  Future<bool> validateRegistration({
    required String fullName,
    required String phone,
    required String email,
    required String password,
    required String confirmPassword,
  }) async {
    _loading = true;
    _errorMessage = '';
    _notify();

    final result = await _repository.validateRegistration(
      fullName: fullName,
      phone: phone,
      email: email,
      password: password,
      confirmPassword: confirmPassword,
    );

    _loading = false;
    _errorMessage = result.success ? '' : result.message;
    _notify();

    return result.success;
  }
}
