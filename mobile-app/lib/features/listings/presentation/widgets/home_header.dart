import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/presentation/home_viewmodel.dart';
import 'package:hms/shared/widgets/app_chrome.dart';

/// The home screen's pinned header, drawn for any point between open and
/// collapsed.
///
/// [progress] follows the scroll position exactly (0 open, 1 collapsed), so
/// the change tracks the finger instead of jumping at a threshold:
/// * the teal background fades to solid white;
/// * the "HMS" title fades up and away;
/// * the search field glides up into the top row and narrows;
/// * the current location fades in on the left;
/// * the bell slides into the row and turns from white to dark.
///
/// Every child stays in the tree at every [progress], so the search field
/// keeps its focus and text while scrolling.
///
/// Built to stay inside a 120 Hz frame (8 ms): parts fade by the alpha of
/// their colours rather than with [Opacity], and there is no backdrop blur,
/// because both force an extra off-screen drawing pass on every frame.
class HomeHeader extends StatelessWidget {
  const HomeHeader({
    super.key,
    required this.progress,
    required this.topPadding,
    required this.locationLabel,
    required this.locationStatus,
    required this.onLocationTap,
  });

  final double progress;
  final double topPadding;
  final String locationLabel;
  final HeaderLocationStatus locationStatus;
  final VoidCallback onLocationTap;

  // Open layout: title row, then the search field underneath.
  static const openHeight = 120.0;
  static const collapsedHeight = 64.0;
  static const _side = 14.0;
  static const _button = 48.0;
  static const _searchHeight = 52.0;
  static const _titleTop = 10.0;
  static const _openSearchTop = _titleTop + _button + 4;
  static const _rowTop = (collapsedHeight - _searchHeight) / 2;
  static const _labelMaxWidth = 120.0;
  static const _pinWidth = 22.0 + 6;

  static const _labelStyle = TextStyle(
    color: brandDark,
    fontSize: 16,
    fontWeight: FontWeight.w800,
  );

  // The header is rebuilt on every scroll frame but the label rarely changes,
  // so its measured width is remembered.
  static String? _measuredKey;
  static double _measuredWidth = 0;

  /// The width the location label needs, capped at [_labelMaxWidth].
  double _labelWidth(BuildContext context) {
    final scaler = MediaQuery.textScalerOf(context);
    final direction = Directionality.of(context);
    final inherited = DefaultTextStyle.of(context).style;
    final key =
        '$locationLabel|${scaler.scale(16)}|$direction|${inherited.hashCode}';
    if (key == _measuredKey) return _measuredWidth;
    final painter = TextPainter(
      // Measure with the same inherited style the label is drawn with (the
      // theme adds letter-spacing), or the text comes out wider than its slot.
      text: TextSpan(
        text: locationLabel,
        style: DefaultTextStyle.of(context).style.merge(_labelStyle),
      ),
      maxLines: 1,
      textDirection: direction,
      textScaler: scaler,
    )..layout(maxWidth: _labelMaxWidth);
    // Rounded up so sub-pixel differences never make the text ellipsise.
    _measuredWidth = painter.width.ceilToDouble();
    _measuredKey = key;
    painter.dispose();
    return _measuredWidth;
  }

  @override
  Widget build(BuildContext context) {
    final t = progress.clamp(0.0, 1.0);
    // Open-only parts are gone by halfway; collapsed-only parts arrive after.
    final openParts = Curves.easeOut.transform((1 - t * 2).clamp(0.0, 1.0));
    final collapsedParts = Curves.easeIn.transform(
      ((t - 0.4) / 0.6).clamp(0.0, 1.0),
    );
    final ink = Color.lerp(Colors.white, brandDark, t)!;
    final top = topPadding;

    return AnnotatedRegion<SystemUiOverlayStyle>(
      value: (t < 0.5 ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark)
          .copyWith(statusBarColor: Colors.transparent),
      child: ClipRect(
        child: DecoratedBox(
          decoration: BoxDecoration(
            // Solid, like WhatsApp's bar: a see-through bar without blur
            // shows the content behind it as ghosted text.
            color: Color.lerp(brandPrimary, Colors.white, t),
            border: Border(
              bottom: BorderSide(
                color: Colors.black.withValues(alpha: 0.06 * t),
              ),
            ),
          ),
          // The label's width animates when its text changes (for example
          // "Locating…" to "Lusaka"), so the search field never jumps.
          child: TweenAnimationBuilder<double>(
            tween: Tween(end: _pinWidth + _labelWidth(context)),
            duration: const Duration(milliseconds: 280),
            curve: Curves.easeOutCubic,
            builder: (context, locationWidth, _) => Stack(
              children: [
                Positioned(
                  left: _side,
                  top: top + _titleTop - 20 * t,
                  height: _button,
                  child: Align(
                    alignment: Alignment.centerLeft,
                    child: Text(
                      'HMS',
                      style: TextStyle(
                        color: Colors.white.withValues(alpha: openParts),
                        fontSize: 18,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                  ),
                ),
                Positioned(
                  left: _side,
                  top: top + _rowTop,
                  height: _searchHeight,
                  width: locationWidth,
                  child: IgnorePointer(
                    // Only tappable once it is mostly showing.
                    ignoring: collapsedParts < 0.5,
                    child: Transform.translate(
                      offset: Offset(-10 * (1 - collapsedParts), 0),
                      child: _LocationLabel(
                        label: locationLabel,
                        status: locationStatus,
                        style: _labelStyle,
                        opacity: collapsedParts,
                        onTap: onLocationTap,
                      ),
                    ),
                  ),
                ),
                Positioned(
                  left: lerpDouble(_side, _side + locationWidth + 10, t),
                  right: lerpDouble(_side, _side + _button + 2, t),
                  top: lerpDouble(top + _openSearchTop, top + _rowTop, t),
                  height: _searchHeight,
                  child: const CompactSearchField(),
                ),
                Positioned(
                  right: _side,
                  top: lerpDouble(
                    top + _titleTop,
                    top + _rowTop + (_searchHeight - _button) / 2,
                    t,
                  ),
                  child: IconButton(
                    onPressed: () =>
                        Navigator.pushNamed(context, Routes.notifications),
                    tooltip: 'Notifications',
                    icon: Icon(
                      Icons.notifications_outlined,
                      color: ink,
                      size: lerpDouble(28, 24, t),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// The pin and town name. Tapping it looks the location up again, or opens
/// settings when location is off.
class _LocationLabel extends StatelessWidget {
  const _LocationLabel({
    required this.label,
    required this.status,
    required this.style,
    required this.opacity,
    required this.onTap,
  });

  final String label;
  final HeaderLocationStatus status;
  final TextStyle style;

  /// Applied to the colours, not as a layer, to keep scrolling cheap.
  final double opacity;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final icon = switch (status) {
      HeaderLocationStatus.found => Icons.location_on,
      HeaderLocationStatus.locating => Icons.location_searching,
      HeaderLocationStatus.off => Icons.location_off_outlined,
    };
    return Semantics(
      button: true,
      label: status == HeaderLocationStatus.found
          ? 'Current location: $label'
          : label,
      child: ExcludeSemantics(
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(12),
          child: Row(
            children: [
              AnimatedSwitcher(
                duration: const Duration(milliseconds: 220),
                child: Icon(
                  icon,
                  key: ValueKey(icon),
                  color: brandPrimary.withValues(alpha: opacity),
                  size: 22,
                ),
              ),
              const SizedBox(width: 6),
              Flexible(
                child: AnimatedSwitcher(
                  duration: const Duration(milliseconds: 220),
                  layoutBuilder: (current, previous) => Stack(
                    alignment: Alignment.centerLeft,
                    children: [...previous, ?current],
                  ),
                  child: Text(
                    label,
                    key: ValueKey(label),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: style.copyWith(
                      color: style.color!.withValues(alpha: opacity),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
