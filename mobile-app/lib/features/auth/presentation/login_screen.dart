import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/core/utils/ui_feedback.dart';
import 'package:hms/features/auth/presentation/auth_viewmodel.dart';
import 'package:hms/features/auth/presentation/widgets/auth_widgets.dart';
import 'package:hms/features/auth/presentation/widgets/login_widgets.dart';
import 'package:provider/provider.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen>
    with TickerProviderStateMixin {
  final phoneController = TextEditingController();
  final passwordController = TextEditingController();
  final passwordFocus = FocusNode();
  late final viewModel = AuthViewModel(repository: context.read());
  late final AnimationController entrance = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1300),
  );
  late final AnimationController shake = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 450),
  );
  String _lastError = '';

  @override
  void initState() {
    super.initState();
    viewModel.addListener(_onViewModelChanged);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      entrance.value = 1;
    } else if (entrance.isDismissed) {
      entrance.forward();
    }
  }

  @override
  void dispose() {
    entrance.dispose();
    shake.dispose();
    viewModel.removeListener(_onViewModelChanged);
    viewModel.dispose();
    phoneController.dispose();
    passwordController.dispose();
    passwordFocus.dispose();
    super.dispose();
  }

  void _onViewModelChanged() {
    if (!mounted) return;
    final error = viewModel.errorMessage;
    if (error.isNotEmpty && error != _lastError) {
      unawaited(HapticFeedback.mediumImpact());
      if (!MediaQuery.disableAnimationsOf(context)) shake.forward(from: 0);
    }
    _lastError = error;
    setState(() {});
  }

  Future<void> _login() async {
    if (viewModel.loading) return;
    FocusScope.of(context).unfocus();
    final result = await viewModel.login(
      phone: phoneController.text.trim(),
      password: passwordController.text,
    );
    if (!mounted || !result.success || result.route == null) return;
    Navigator.pushNamedAndRemoveUntil(context, result.route!, (route) => false);
  }

  void _comingSoon(String feature) {
    showSnack(context, '$feature is not available yet');
  }

  Widget _enter(int order, Widget child) {
    return StaggeredEntrance(animation: entrance, order: order, child: child);
  }

  @override
  Widget build(BuildContext context) {
    return LoginLayout(
      entrance: entrance,
      child: AutofillGroup(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            _enter(
              0,
              const Text(
                'Welcome Back!',
                textAlign: TextAlign.center,
                style: TextStyle(
                  fontSize: 22,
                  fontWeight: FontWeight.w800,
                  color: brandDark,
                ),
              ),
            ),
            const SizedBox(height: 8),
            _enter(
              1,
              const Text(
                'Log in to find a home to rent or buy,\nor to list your own property.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 13, height: 1.45, color: grayText),
              ),
            ),
            const SizedBox(height: 20),
            AnimatedBuilder(
              animation: shake,
              builder: (context, child) => Transform.translate(
                offset: Offset(
                  math.sin(shake.value * math.pi * 6) * 9 * (1 - shake.value),
                  0,
                ),
                child: child,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  AnimatedSize(
                    duration: const Duration(milliseconds: 240),
                    curve: Curves.easeOutCubic,
                    alignment: Alignment.topCenter,
                    child: Semantics(
                      liveRegion: true,
                      child: ErrorText(viewModel.errorMessage),
                    ),
                  ),
                  _enter(
                    2,
                    LoginField(
                      label: 'Phone Number',
                      hint: 'Enter your 10-digit number',
                      controller: phoneController,
                      keyboardType: TextInputType.phone,
                      textInputAction: TextInputAction.next,
                      maxLength: 10,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      autofillHints: const [
                        AutofillHints.telephoneNumberNational,
                      ],
                      onChanged: (_) => viewModel.clearError(),
                      onSubmitted: (_) => passwordFocus.requestFocus(),
                    ),
                  ),
                  const SizedBox(height: 16),
                  _enter(
                    3,
                    LoginField(
                      label: 'Password',
                      hint: 'Enter your password',
                      controller: passwordController,
                      focusNode: passwordFocus,
                      obscureText: true,
                      textInputAction: TextInputAction.done,
                      autofillHints: const [AutofillHints.password],
                      onChanged: (_) => viewModel.clearError(),
                      onSubmitted: (_) => _login(),
                    ),
                  ),
                ],
              ),
            ),
            _enter(
              4,
              Align(
                alignment: Alignment.centerRight,
                child: TextButton(
                  onPressed: () => _comingSoon('Password reset'),
                  child: const Text(
                    'Forgot Password?',
                    style: TextStyle(fontWeight: FontWeight.w700),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 6),
            _enter(
              5,
              LoginPrimaryButton(
                label: 'Login',
                loading: viewModel.loading,
                onPressed: _login,
              ),
            ),
            const SizedBox(height: 28),
            _enter(
              6,
              SocialLoginButton(
                label: 'Login with Google',
                icon: const GoogleMark(),
                onPressed: () => _comingSoon('Google login'),
              ),
            ),
            const SizedBox(height: 10),
            _enter(
              7,
              SocialLoginButton(
                label: 'Login with Apple ID',
                icon: const Icon(Icons.apple, size: 22, color: Colors.black),
                onPressed: () => _comingSoon('Apple login'),
              ),
            ),
            const SizedBox(height: 14),
            _enter(
              8,
              Wrap(
                alignment: WrapAlignment.center,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  const Text(
                    "Don't have an account?",
                    style: TextStyle(fontSize: 13, color: grayText),
                  ),
                  TextButton(
                    onPressed: () =>
                        Navigator.pushNamed(context, Routes.signup),
                    style: TextButton.styleFrom(
                      padding: const EdgeInsets.symmetric(horizontal: 6),
                    ),
                    child: const Text(
                      'Register here',
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
