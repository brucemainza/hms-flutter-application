import 'package:hms/core/presentation/base_viewmodel.dart';
import 'dart:async';

import 'package:hms/app/routes.dart';
import 'package:hms/features/auth/data/auth_repository.dart';

class AuthViewModel extends BaseViewModel {
  AuthViewModel({required this._repository});

  final AuthRepository _repository;

  String _errorMessage = '';
  bool _loading = false;

  String get errorMessage => _errorMessage;
  bool get loading => _loading;

  void clearError() {
    if (_errorMessage.isEmpty) return;
    _errorMessage = '';
    notify();
  }

  Future<({bool success, String? route})> login({
    required String phone,
    required String password,
  }) async {
    _loading = true;
    _errorMessage = '';
    notify();

    final result = await _repository.login(phone: phone, password: password);

    _loading = false;
    _errorMessage = result.success ? '' : result.message;
    notify();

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
    notify();

    final result = await _repository.validateRegistration(
      fullName: fullName,
      phone: phone,
      email: email,
      password: password,
      confirmPassword: confirmPassword,
    );

    _loading = false;
    _errorMessage = result.success ? '' : result.message;
    notify();

    return result.success;
  }
}
