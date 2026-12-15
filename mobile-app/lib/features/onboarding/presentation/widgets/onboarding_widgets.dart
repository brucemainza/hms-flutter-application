import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/auth/presentation/widgets/login_widgets.dart';
import 'package:hms/features/onboarding/domain/onboarding_page.dart';

/// One introduction page: a full-width photo under a teal tint, with the
/// rounded white sheet, icon badge and text over its lower edge.
class OnboardingSlide extends StatelessWidget {
  const OnboardingSlide({
    super.key,
    required this.page,
    required this.index,
    required this.controller,
    required this.entrance,
    required this.photoHeight,
    required this.bottomInset,
    this.parallax = true,
  });

  final OnboardingPage page;
  final int index;

  /// The page view's controller, followed for the parallax effect.
  final PageController controller;
  final Animation<double> entrance;
  final double photoHeight;

  /// Height kept clear at the bottom for the shared controls.
  final double bottomInset;
  final bool parallax;

  static const _badgeSize = 76.0;

  @override
  Widget build(BuildContext context) {
    return Stack(
      children: [
        Positioned(
          top: 0,
          left: 0,
          right: 0,
          height: photoHeight + sheetCornerRadius,
          child: ClipRect(
            child: AnimatedBuilder(
              animation: controller,
              builder: (context, child) {
                // How far this page is from the centre, -1 to 1.
                final offset = parallax && controller.position.haveDimensions
                    ? (controller.page ?? 0) - index
                    : 0.0;
                return Transform.translate(
                  offset: Offset(
                    offset * MediaQuery.sizeOf(context).width * 0.35,
                    0,
                  ),
                  child: child,
                );
              },
              child: ScaleTransition(
                scale: Tween<double>(begin: 1.12, end: 1).animate(
                  CurvedAnimation(parent: entrance, curve: Curves.easeOutCubic),
                ),
                child: _OnboardingPhoto(page: page),
              ),
            ),
          ),
        ),
        Positioned(
          top: photoHeight,
          left: 0,
          right: 0,
          bottom: 0,
          child: Container(
            decoration: const BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.vertical(
                top: Radius.circular(sheetCornerRadius),
              ),
            ),
            padding: EdgeInsets.fromLTRB(
              28,
              _badgeSize / 2 + 22,
              28,
              bottomInset,
            ),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 420),
                child: SingleChildScrollView(
                  physics: const ClampingScrollPhysics(),
                  child: Column(
                    children: [
                      StaggeredEntrance(
                        animation: entrance,
                        order: 0,
                        child: Text(
                          page.title,
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                            color: brandDark,
                            fontSize: 26,
                            height: 1.2,
                            fontWeight: FontWeight.w900,
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      StaggeredEntrance(
                        animation: entrance,
                        order: 1,
                        child: Text(
                          page.body,
                          textAlign: TextAlign.center,
                          style: const TextStyle(
                            color: grayText,
                            fontSize: 15.5,
                            height: 1.45,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
        Positioned(
          top: photoHeight - _badgeSize / 2,
          left: 0,
          right: 0,
          child: Center(
            child: ScaleTransition(
              scale: CurvedAnimation(
                parent: entrance,
                curve: const Interval(0.2, 0.65, curve: Curves.easeOutBack),
              ),
              child: OnboardingBadge(icon: page.icon, size: _badgeSize),
            ),
          ),
        ),
      ],
    );
  }
}

class _OnboardingPhoto extends StatelessWidget {
  const _OnboardingPhoto({required this.page});

  final OnboardingPage page;

  @override
  Widget build(BuildContext context) {
    return Stack(
      fit: StackFit.expand,
      children: [
        const ColoredBox(color: brandDark),
        Image.asset(
          page.image,
          fit: BoxFit.cover,
          alignment: page.imageAlignment,
          semanticLabel: page.imageDescription,
          // Keep the photo sharp on high-density screens.
          filterQuality: FilterQuality.medium,
        ),
        // The same tint as the sign in header, so white text and the status
        // bar stay readable on any photo.
        DecoratedBox(
          decoration: BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              stops: const [0, 0.35, 1],
              colors: [
                brandDark.withValues(alpha: 0.55),
                brandDark.withValues(alpha: 0.05),
                brandPrimary.withValues(alpha: 0.22),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

/// The app's rounded-square teal tile, as on the splash screen, with an icon.
class OnboardingBadge extends StatelessWidget {
  const OnboardingBadge({super.key, required this.icon, this.size = 76});

  final IconData icon;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: brandPrimary,
        borderRadius: BorderRadius.circular(size * 0.3),
        border: Border.all(color: Colors.white, width: 5),
        boxShadow: [
          BoxShadow(
            color: brandDark.withValues(alpha: 0.25),
            blurRadius: 18,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Icon(icon, color: Colors.white, size: size * 0.48),
    );
  }
}

/// Page position dots: the current page is a longer teal pill.
class PageDots extends StatelessWidget {
  const PageDots({super.key, required this.count, required this.index});

  final int count;
  final int index;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: 'Page ${index + 1} of $count',
      child: ExcludeSemantics(
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (var i = 0; i < count; i++)
              AnimatedContainer(
                duration: const Duration(milliseconds: 260),
                curve: Curves.easeOutCubic,
                margin: const EdgeInsets.symmetric(horizontal: 4),
                width: i == index ? 26 : 8,
                height: 8,
                decoration: BoxDecoration(
                  color: i == index ? brandPrimary : brandLight,
                  borderRadius: BorderRadius.circular(4),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
