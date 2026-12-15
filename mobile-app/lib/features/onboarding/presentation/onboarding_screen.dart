import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/auth/presentation/widgets/login_widgets.dart';
import 'package:hms/features/onboarding/presentation/onboarding_viewmodel.dart';
import 'package:hms/features/onboarding/presentation/widgets/onboarding_widgets.dart';
import 'package:provider/provider.dart';

/// The first-launch introduction: a few swipeable pages, each a photo above
/// the white rounded sheet used by the sign in screens.
class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key, this.viewModel});

  /// Injected by tests.
  final OnboardingViewModel? viewModel;

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen>
    with SingleTickerProviderStateMixin {
  late final viewModel =
      widget.viewModel ?? OnboardingViewModel(repository: context.read());
  final pageController = PageController();
  late final AnimationController entrance = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1100),
  );
  bool _leaving = false;

  static const _pageTurn = Duration(milliseconds: 420);

  @override
  void initState() {
    super.initState();
    viewModel.addListener(_onViewModelChanged);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    for (final page in viewModel.pages) {
      unawaited(precacheImage(AssetImage(page.image), context));
    }
    if (_reduceMotion) {
      entrance.value = 1;
    } else if (entrance.isDismissed) {
      entrance.forward();
    }
  }

  @override
  void dispose() {
    viewModel.removeListener(_onViewModelChanged);
    viewModel.dispose();
    pageController.dispose();
    entrance.dispose();
    super.dispose();
  }

  void _onViewModelChanged() {
    if (mounted) setState(() {});
  }

  bool get _reduceMotion => MediaQuery.disableAnimationsOf(context);

  void _goTo(int index) {
    if (_reduceMotion) {
      pageController.jumpToPage(index);
    } else {
      pageController.animateToPage(
        index,
        duration: _pageTurn,
        curve: Curves.easeOutCubic,
      );
    }
  }

  void _next() {
    final next = viewModel.nextIndex;
    if (next == null) {
      unawaited(_finish(createAccount: true));
    } else {
      _goTo(next);
    }
  }

  /// Leaves the introduction for sign in, or for sign up when
  /// [createAccount] is true (sign in stays underneath it).
  Future<void> _finish({required bool createAccount}) async {
    if (_leaving) return;
    _leaving = true;
    final navigator = Navigator.of(context);
    await viewModel.complete();
    if (!mounted) return;
    navigator.pushReplacementNamed(Routes.login);
    if (createAccount) navigator.pushNamed(Routes.signup);
  }

  @override
  Widget build(BuildContext context) {
    final media = MediaQuery.of(context);
    final photoHeight = (media.size.height * 0.5).clamp(220.0, 480.0);
    final controlsHeight = 156 + media.padding.bottom;
    final pages = viewModel.pages;

    return PopScope(
      canPop: viewModel.index == 0,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _goTo(viewModel.index - 1);
      },
      child: AnnotatedRegion<SystemUiOverlayStyle>(
        value: SystemUiOverlayStyle.light.copyWith(
          statusBarColor: Colors.transparent,
          systemNavigationBarColor: Colors.white,
          systemNavigationBarIconBrightness: Brightness.dark,
        ),
        child: Scaffold(
          backgroundColor: Colors.white,
          body: Stack(
            children: [
              PageView.builder(
                controller: pageController,
                itemCount: pages.length,
                onPageChanged: viewModel.showPage,
                itemBuilder: (context, index) => OnboardingSlide(
                  page: pages[index],
                  index: index,
                  controller: pageController,
                  entrance: entrance,
                  photoHeight: photoHeight,
                  bottomInset: controlsHeight,
                  parallax: !_reduceMotion,
                ),
              ),
              Positioned(
                top: media.padding.top + 8,
                right: 12,
                child: AnimatedOpacity(
                  opacity: viewModel.isLast ? 0 : 1,
                  duration: const Duration(milliseconds: 200),
                  child: IgnorePointer(
                    ignoring: viewModel.isLast,
                    child: TextButton(
                      onPressed: () => _finish(createAccount: false),
                      style: TextButton.styleFrom(
                        foregroundColor: Colors.white,
                        backgroundColor: Colors.black26,
                        shape: const StadiumBorder(),
                        padding: const EdgeInsets.symmetric(horizontal: 18),
                        textStyle: const TextStyle(
                          fontSize: 15,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      child: const Text('Skip'),
                    ),
                  ),
                ),
              ),
              Positioned(
                left: 0,
                right: 0,
                bottom: 0,
                height: controlsHeight,
                child: _OnboardingControls(
                  entrance: entrance,
                  count: pages.length,
                  index: viewModel.index,
                  isLast: viewModel.isLast,
                  onNext: _next,
                  onSignIn: () => _finish(createAccount: false),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _OnboardingControls extends StatelessWidget {
  const _OnboardingControls({
    required this.entrance,
    required this.count,
    required this.index,
    required this.isLast,
    required this.onNext,
    required this.onSignIn,
  });

  final Animation<double> entrance;
  final int count;
  final int index;
  final bool isLast;
  final VoidCallback onNext;
  final VoidCallback onSignIn;

  @override
  Widget build(BuildContext context) {
    return ColoredBox(
      color: Colors.white,
      child: SafeArea(
        top: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 8, 24, 12),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                children: [
                  StaggeredEntrance(
                    animation: entrance,
                    order: 3,
                    child: PageDots(count: count, index: index),
                  ),
                  const SizedBox(height: 20),
                  StaggeredEntrance(
                    animation: entrance,
                    order: 4,
                    child: PressableScale(
                      child: ElevatedButton(
                        onPressed: onNext,
                        child: AnimatedSwitcher(
                          duration: const Duration(milliseconds: 220),
                          child: Row(
                            key: ValueKey(isLast),
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Text(isLast ? 'Get started' : 'Next'),
                              const SizedBox(width: 8),
                              Icon(
                                isLast
                                    ? Icons.check_rounded
                                    : Icons.arrow_forward_rounded,
                                size: 22,
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 6),
                  AnimatedOpacity(
                    opacity: isLast ? 1 : 0,
                    duration: const Duration(milliseconds: 220),
                    child: IgnorePointer(
                      ignoring: !isLast,
                      child: TextButton(
                        onPressed: onSignIn,
                        style: TextButton.styleFrom(
                          foregroundColor: brandPrimary,
                          shape: const StadiumBorder(),
                          textStyle: const TextStyle(
                            fontSize: 15,
                            fontWeight: FontWeight.w800,
                          ),
                        ),
                        child: const Text('I already have an account'),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
