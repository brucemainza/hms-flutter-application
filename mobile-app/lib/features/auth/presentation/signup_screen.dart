import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/auth/presentation/auth_viewmodel.dart';
import 'package:hms/features/auth/presentation/widgets/auth_widgets.dart';
import 'package:hms/features/auth/presentation/widgets/login_widgets.dart';
import 'package:provider/provider.dart';

class SignUpScreen extends StatefulWidget {
  const SignUpScreen({super.key});

  @override
  State<SignUpScreen> createState() => _SignUpScreenState();
}

class _SignUpScreenState extends State<SignUpScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController entrance = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1300),
  );
  final fullNameController = TextEditingController();
  final phoneController = TextEditingController();
  final emailController = TextEditingController();
  final passwordController = TextEditingController();
  final confirmPasswordController = TextEditingController();
  late final viewModel = AuthViewModel(repository: context.read());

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
    viewModel.removeListener(_onViewModelChanged);
    viewModel.dispose();
    fullNameController.dispose();
    phoneController.dispose();
    emailController.dispose();
    passwordController.dispose();
    confirmPasswordController.dispose();
    super.dispose();
  }

  void _onViewModelChanged() {
    if (!mounted) return;
    setState(() {});
  }

  Future<void> _continue() async {
    final valid = await viewModel.validateRegistration(
      fullName: fullNameController.text.trim(),
      phone: phoneController.text.trim(),
      email: emailController.text.trim(),
      password: passwordController.text,
      confirmPassword: confirmPasswordController.text,
    );
    if (!mounted || !valid) return;
    Navigator.pushNamed(
      context,
      Routes.verification,
      arguments: emailController.text.trim(),
    );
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
                'Create Account',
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
                'One account to rent, buy and list property.',
                textAlign: TextAlign.center,
                style: TextStyle(fontSize: 13, color: grayText),
              ),
            ),
            const SizedBox(height: 20),
            AnimatedSize(
              duration: const Duration(milliseconds: 240),
              alignment: Alignment.topCenter,
              child: Semantics(
                liveRegion: true,
                child: ErrorText(viewModel.errorMessage),
              ),
            ),
            _enter(
              2,
              Padding(
                padding: const EdgeInsets.only(bottom: 14),
                child: LoginField(
                  label: 'Full Name',
                  hint: 'Enter your full name',
                  controller: fullNameController,
                  keyboardType: TextInputType.name,
                  textInputAction: TextInputAction.next,
                  autofillHints: const [AutofillHints.name],
                  onChanged: (_) => viewModel.clearError(),
                ),
              ),
            ),
            _enter(
              3,
              Padding(
                padding: const EdgeInsets.only(bottom: 14),
                child: LoginField(
                  label: 'Phone Number',
                  hint: 'Enter your 10-digit number',
                  controller: phoneController,
                  keyboardType: TextInputType.phone,
                  maxLength: 10,
                  inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                  textInputAction: TextInputAction.next,
                  autofillHints: const [AutofillHints.telephoneNumberNational],
                  onChanged: (_) => viewModel.clearError(),
                ),
              ),
            ),
            _enter(
              4,
              Padding(
                padding: const EdgeInsets.only(bottom: 14),
                child: LoginField(
                  label: 'Email',
                  hint: 'you@example.com',
                  controller: emailController,
                  keyboardType: TextInputType.emailAddress,
                  textInputAction: TextInputAction.next,
                  autofillHints: const [AutofillHints.email],
                  onChanged: (_) => viewModel.clearError(),
                ),
              ),
            ),
            _enter(
              5,
              Padding(
                padding: const EdgeInsets.only(bottom: 14),
                child: LoginField(
                  label: 'Password',
                  hint: 'Create a password',
                  controller: passwordController,
                  obscureText: true,
                  textInputAction: TextInputAction.next,
                  autofillHints: const [AutofillHints.newPassword],
                  onChanged: (_) => viewModel.clearError(),
                ),
              ),
            ),
            _enter(
              6,
              Padding(
                padding: const EdgeInsets.only(bottom: 14),
                child: LoginField(
                  label: 'Confirm Password',
                  hint: 'Type it again',
                  controller: confirmPasswordController,
                  obscureText: true,
                  onSubmitted: (_) => _continue(),
                  textInputAction: TextInputAction.done,
                  autofillHints: const [AutofillHints.newPassword],
                  onChanged: (_) => viewModel.clearError(),
                ),
              ),
            ),
            const SizedBox(height: 8),
            _enter(
              7,
              LoginPrimaryButton(
                label: 'Sign Up',
                loading: viewModel.loading,
                onPressed: _continue,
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
                    'Already have an account?',
                    style: TextStyle(fontSize: 13, color: grayText),
                  ),
                  TextButton(
                    onPressed: () => Navigator.pop(context),
                    child: const Text(
                      'Login here',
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
