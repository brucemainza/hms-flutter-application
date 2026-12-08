import 'dart:async';

import 'package:flutter/material.dart';
import 'package:hms/features/auth/presentation/widgets/login_widgets.dart';
import 'package:hms/features/onboarding/data/onboarding_data.dart';
import 'package:hms/features/onboarding/presentation/onboarding_viewmodel.dart';
import 'package:hms/features/onboarding/presentation/widgets/splash_widgets.dart';
import 'package:provider/provider.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({
    super.key,
    this.minDisplayDuration = const Duration(milliseconds: 2200),
    this.startup,
  });

  final Duration minDisplayDuration;

  /// Decides where to go next. Built from the app's dependencies if null.
  final StartupViewModel? startup;

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1900),
  );
  bool _initialized = false;

  @override
  void initState() {
    super.initState();
    unawaited(_initializeApp());
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // Decode the login photo now so it does not pop in during the transition.
    unawaited(precacheImage(loginHeaderImage, context));
    unawaited(precacheImage(AssetImage(onboardingPages.first.image), context));
    if (MediaQuery.disableAnimationsOf(context)) {
      _controller.value = 1;
    } else if (_controller.isDismissed) {
      _controller.forward();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _initializeApp() async {
    // Avoid double initialization if the widget rebuilds quickly.
    if (_initialized) return;
    _initialized = true;

    // Look up the next screen while the branding shows for its minimum time.
    final (route, _) = await (
      (widget.startup ?? StartupViewModel(onboarding: context.read()))
          .startupRoute(),
      Future<void>.delayed(widget.minDisplayDuration),
    ).wait;

    if (!mounted) return;
    Navigator.pushReplacementNamed(context, route);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: Center(child: SplashAnimation(progress: _controller)),
    );
  }
}
