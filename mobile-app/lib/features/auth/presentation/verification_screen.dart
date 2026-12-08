import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/auth/presentation/verification_viewmodel.dart';
import 'package:hms/features/auth/presentation/widgets/auth_widgets.dart';

class VerificationScreen extends StatefulWidget {
  const VerificationScreen({super.key, required this.email});

  final String email;

  @override
  State<VerificationScreen> createState() => _VerificationScreenState();
}

class _VerificationScreenState extends State<VerificationScreen> {
  final viewModel = VerificationViewModel();

  @override
  void initState() {
    super.initState();
    viewModel.addListener(_onViewModelChanged);
    viewModel.startTimer();
  }

  void _onViewModelChanged() {
    if (mounted) setState(() {});
  }

  late final List<TextEditingController> controllers = List.generate(
    6,
    (_) => TextEditingController(),
  );
  late final List<FocusNode> focusNodes = List.generate(6, (_) => FocusNode());
  @override
  void dispose() {
    viewModel.removeListener(_onViewModelChanged);
    viewModel.dispose();
    for (final controller in controllers) {
      controller.dispose();
    }
    for (final node in focusNodes) {
      node.dispose();
    }
    super.dispose();
  }

  void verify() {
    final route = viewModel.verify(
      controllers.map((controller) => controller.text).join(),
    );
    if (route == null) return;
    Navigator.pushNamedAndRemoveUntil(context, route, (_) => false);
  }

  void onCodeChanged(int index, String value) {
    if (value.isNotEmpty && index < focusNodes.length - 1) {
      focusNodes[index + 1].requestFocus();
    } else if (value.isEmpty && index > 0) {
      focusNodes[index - 1].requestFocus();
    }
    viewModel.clearError();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 20),
          onPressed: () => Navigator.pop(context),
        ),
        title: const Text('Email verification'),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const _VerificationBadge(),
              const SizedBox(height: 28),
              const Text(
                'Verify your email',
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: brandPrimary,
                  fontSize: 28,
                  fontWeight: FontWeight.w900,
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'We’ve sent a 6-digit code by email. Enter it below to continue.',
                textAlign: TextAlign.center,
                style: TextStyle(color: grayText, fontSize: 15, height: 1.35),
              ),
              const SizedBox(height: 26),
              TextField(
                readOnly: true,
                decoration: InputDecoration(
                  prefixIcon: const Icon(Icons.mail_outline, color: grayText),
                  hintText: widget.email,
                ),
              ),
              Center(
                child: TextButton(
                  onPressed: () => Navigator.pop(context),
                  child: const Text('Change email address'),
                ),
              ),
              const SizedBox(height: 8),
              const Text(
                'Verification code',
                style: TextStyle(fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 8),
              Row(
                children: List.generate(6, (index) {
                  return Expanded(
                    child: Padding(
                      padding: EdgeInsets.only(right: index == 5 ? 0 : 8),
                      child: SizedBox(
                        height: 60,
                        child: TextField(
                          controller: controllers[index],
                          focusNode: focusNodes[index],
                          textAlign: TextAlign.center,
                          keyboardType: TextInputType.number,
                          inputFormatters: [
                            FilteringTextInputFormatter.digitsOnly,
                            LengthLimitingTextInputFormatter(1),
                          ],
                          style: const TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.w800,
                          ),
                          decoration: InputDecoration(
                            hintText: '–',
                            hintStyle: const TextStyle(color: grayText),
                            contentPadding: EdgeInsets.zero,
                            border: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                              borderSide: const BorderSide(color: borderGray),
                            ),
                            focusedBorder: OutlineInputBorder(
                              borderRadius: BorderRadius.circular(12),
                              borderSide: const BorderSide(
                                color: brandPrimary,
                                width: 2,
                              ),
                            ),
                          ),
                          onChanged: (value) => onCodeChanged(index, value),
                        ),
                      ),
                    ),
                  );
                }),
              ),
              const SizedBox(height: 12),
              ErrorText(viewModel.errorMessage),
              const SizedBox(height: 12),
              ElevatedButton(onPressed: verify, child: const Text('Verify')),
              const SizedBox(height: 20),
              const Text(
                'Didn’t receive a code?',
                textAlign: TextAlign.center,
                style: TextStyle(color: grayText),
              ),
              TextButton.icon(
                onPressed: viewModel.secondsLeft == 0
                    ? viewModel.resendCode
                    : null,
                icon: const Icon(Icons.access_time, size: 18),
                label: Text(
                  viewModel.secondsLeft == 0
                      ? 'Resend code'
                      : 'Resend code in 00:${viewModel.secondsLeft.toString().padLeft(2, '0')}',
                ),
              ),
              const SizedBox(height: 22),
              const Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(
                    Icons.verified_user_outlined,
                    color: brandPrimary,
                    size: 17,
                  ),
                  SizedBox(width: 6),
                  Flexible(
                    child: Text(
                      'Your email stays safe with HMS.',
                      style: TextStyle(color: grayText, fontSize: 12),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _VerificationBadge extends StatelessWidget {
  const _VerificationBadge();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Container(
        width: 96,
        height: 96,
        decoration: const BoxDecoration(
          color: brandTint,
          shape: BoxShape.circle,
        ),
        child: const Icon(Icons.mail_outline, color: brandPrimary, size: 48),
      ),
    );
  }
}
