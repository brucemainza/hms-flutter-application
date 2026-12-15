import 'dart:math' as math;
import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';

/// The splash animation, driven by one [progress] animation from 0 to 1:
///
/// 1. A teal disc with the house icon rolls in from the left. It turns exactly
///    as far as it travels, so it rolls rather than slides, over a soft shadow.
/// 2. It lands with a small squash and settles into the app's rounded-square
///    tile, with the house upright.
/// 3. The letters H, M and S rise into place under it, then the tagline fades in.
class SplashAnimation extends StatelessWidget {
  const SplashAnimation({super.key, required this.progress});

  final Animation<double> progress;

  static const tileSize = 100.0;

  /// One full turn of a disc this size covers its circumference, π × diameter.
  static const _rollDistance = math.pi * tileSize;

  // Each step's slice of the timeline.
  static const _roll = Interval(0, 0.42, curve: Curves.easeOutCubic);
  static const _squash = Interval(0.36, 0.58);
  static const _morph = Interval(0.4, 0.6, curve: Curves.easeInOutCubic);
  static const _shadowOut = Interval(0.45, 0.65, curve: Curves.easeOut);
  static const _tagline = Interval(0.78, 1, curve: Curves.easeOut);

  // Squash then spring back: 0 → 1 → 0.
  static final _squashAmount = TweenSequence<double>([
    TweenSequenceItem(
      tween: Tween(
        begin: 0.0,
        end: 1.0,
      ).chain(CurveTween(curve: Curves.easeOut)),
      weight: 35,
    ),
    TweenSequenceItem(
      tween: Tween(
        begin: 1.0,
        end: 0.0,
      ).chain(CurveTween(curve: Curves.elasticOut)),
      weight: 65,
    ),
  ]);

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: progress,
      builder: (context, _) {
        final t = progress.value;
        final roll = _roll.transform(t);
        final squash = _squashAmount.transform(_squash.transform(t));
        final morph = _morph.transform(t);
        final shadow = 1 - _shadowOut.transform(t);

        return Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            SizedBox(
              width: tileSize * 1.3,
              height: tileSize + 14,
              child: Stack(
                clipBehavior: Clip.none,
                alignment: Alignment.topCenter,
                children: [
                  // Shadow on the "ground", following the disc.
                  Positioned(
                    top: tileSize + 4,
                    child: Transform.translate(
                      offset: Offset(-_rollDistance * (1 - roll), 0),
                      child: Opacity(
                        opacity: shadow * roll.clamp(0.0, 1.0),
                        child: Container(
                          width: tileSize * (0.7 + 0.15 * squash),
                          height: 10,
                          decoration: BoxDecoration(
                            color: brandDark.withValues(alpha: 0.14),
                            borderRadius: BorderRadius.circular(10),
                          ),
                        ),
                      ),
                    ),
                  ),
                  Transform.translate(
                    offset: Offset(-_rollDistance * (1 - roll), 0),
                    child: Transform(
                      alignment: Alignment.bottomCenter,
                      transform: Matrix4.diagonal3Values(
                        1 + 0.14 * squash,
                        1 - 0.14 * squash,
                        1,
                      ),
                      child: Opacity(
                        opacity: Curves.easeOut.transform(
                          (roll * 3).clamp(0.0, 1.0),
                        ),
                        child: Transform.rotate(
                          // Turning back from -1 turn to upright as it rolls.
                          angle: -2 * math.pi * (1 - roll),
                          child: _Tile(
                            // Disc while rolling, rounded square once settled.
                            radius: lerpDouble(tileSize / 2, 24, morph)!,
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 14),
            _Wordmark(progress: t),
            const SizedBox(height: 12),
            Opacity(
              opacity: _tagline.transform(t),
              child: Transform.translate(
                offset: Offset(0, 8 * (1 - _tagline.transform(t))),
                child: const Column(
                  children: [
                    Text(
                      'Property in Zambia',
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight: FontWeight.w600,
                        color: grayText,
                      ),
                    ),
                    SizedBox(height: 12),
                    Text(
                      'Rent. Buy. List.',
                      style: TextStyle(color: grayText, fontSize: 14),
                    ),
                  ],
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}

class _Tile extends StatelessWidget {
  const _Tile({required this.radius});

  final double radius;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: SplashAnimation.tileSize,
      height: SplashAnimation.tileSize,
      decoration: BoxDecoration(
        color: brandPrimary,
        borderRadius: BorderRadius.circular(radius),
        boxShadow: [
          BoxShadow(
            color: brandPrimary.withValues(alpha: 0.28),
            blurRadius: 20,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: const Icon(Icons.home_work_rounded, size: 64, color: Colors.white),
    );
  }
}

/// "HMS", each letter rising and fading in a moment after the one before.
class _Wordmark extends StatelessWidget {
  const _Wordmark({required this.progress});

  final double progress;

  static const _letters = ['H', 'M', 'S'];
  static const _style = TextStyle(
    fontSize: 42,
    fontWeight: FontWeight.w900,
    color: brandPrimary,
    letterSpacing: 1.2,
    height: 1.1,
  );

  @override
  Widget build(BuildContext context) {
    return Semantics(
      key: const ValueKey('splash-wordmark'),
      label: 'HMS',
      child: ExcludeSemantics(
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (var i = 0; i < _letters.length; i++)
              Builder(
                builder: (context) {
                  final start = 0.55 + i * 0.07;
                  final letter = Interval(
                    start,
                    start + 0.2,
                    curve: Curves.easeOutBack,
                  ).transform(progress);
                  return Opacity(
                    opacity: letter.clamp(0.0, 1.0),
                    child: Transform.translate(
                      offset: Offset(0, 22 * (1 - letter)),
                      child: Text(_letters[i], style: _style),
                    ),
                  );
                },
              ),
          ],
        ),
      ),
    );
  }
}
