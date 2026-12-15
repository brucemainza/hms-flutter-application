import 'dart:async';

import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/shared/widgets/common_widgets.dart';
import 'package:hms/shared/widgets/listing_image.dart';

// ─── Ad Carousel ─────────────────────────────────────────────────────────────

/// The promotions carousel at the top of Home.
///
/// It moves forward through every slide on its own and keeps going round:
/// after the last slide comes the first again, still sliding forward rather
/// than rewinding. It pauses while a finger is on it, and after a manual swipe
/// it waits a full interval before moving on.
class AdCarousel extends StatefulWidget {
  const AdCarousel({super.key, this.interval = const Duration(seconds: 3)});

  /// How long each slide stays before the next one.
  final Duration interval;

  static int get slideCount => _AdCarouselState._ads.length;

  @override
  State<AdCarousel> createState() => _AdCarouselState();
}

class _AdCarouselState extends State<AdCarousel> {
  // Photos from Unsplash (free under the Unsplash License), bundled in
  // assets/images/carousel/:
  //   slide1 photo-1560448204-e02f11c3d0e2   slide2 photo-1502672260266-1c1ef2d93688
  //   slide3 photo-1505693416388-ac5ce068fe85 slide4 photo-1560448075-bb485b067938
  //   slide5 photo-1522708323590-d24dbb6b0267
  static const _ads = [
    _AdSlide(
      headline: 'Get accommodation the\neasy way',
      highlight: 'accommodation',
      image: 'assets/images/carousel/slide1.jpg',
    ),
    _AdSlide(
      headline: 'Compare prices in\nyour area',
      highlight: 'prices',
      image: 'assets/images/carousel/slide2.jpg',
    ),
    _AdSlide(
      headline: 'Rent securely with\nmobile money',
      highlight: 'secure',
      image: 'assets/images/carousel/slide3.jpg',
    ),
    _AdSlide(
      headline: 'Buy or sell a home\nwith confidence',
      highlight: 'home',
      image: 'assets/images/carousel/slide4.jpg',
    ),
    _AdSlide(
      headline: 'List your property\nthe easy way',
      highlight: 'easy',
      image: 'assets/images/carousel/slide5.jpg',
    ),
  ];

  // The page view never ends; page n shows slide n % length. Starting far
  // from zero lets it loop forward indefinitely (and back, if swiped).
  static final _firstPage = _ads.length * 1000;

  late final PageController _controller = PageController(
    initialPage: _firstPage,
  );
  Timer? _timer;
  int _page = _firstPage;

  int get _slide => _page % _ads.length;

  @override
  void initState() {
    super.initState();
    _startTimer();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    // Decode every slide up front so none is blank as it slides in.
    for (final ad in _ads) {
      unawaited(precacheImage(AssetImage(ad.image), context));
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    _controller.dispose();
    super.dispose();
  }

  void _startTimer() {
    _timer?.cancel();
    _timer = Timer.periodic(widget.interval, (_) => _advance());
  }

  void _stopTimer() => _timer?.cancel();

  /// Slides forward to the next page.
  void _advance() {
    // Skip while another screen covers Home.
    if (!mounted ||
        !_controller.hasClients ||
        !TickerMode.valuesOf(context).enabled) {
      return;
    }
    // Never slide while the page itself is being scrolled: two animations at
    // once would compete for the same frames.
    final page = Scrollable.maybeOf(context)?.position;
    if (page != null && page.isScrollingNotifier.value) return;
    final next = (_controller.page?.round() ?? _page) + 1;
    if (MediaQuery.disableAnimationsOf(context)) {
      _controller.jumpToPage(next);
    } else {
      _controller.animateToPage(
        next,
        duration: const Duration(milliseconds: 550),
        curve: Curves.easeInOutCubic,
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        SizedBox(
          height: 200,
          // A finger on the carousel pauses it; letting go restarts the wait.
          child: Listener(
            onPointerDown: (_) => _stopTimer(),
            onPointerUp: (_) => _startTimer(),
            onPointerCancel: (_) => _startTimer(),
            child: PageView.builder(
              controller: _controller,
              onPageChanged: (page) => setState(() => _page = page),
              itemBuilder: (context, index) =>
                  _AdCard(slide: _ads[index % _ads.length]),
            ),
          ),
        ),
        const SizedBox(height: 12),
        Semantics(
          label: 'Slide ${_slide + 1} of ${_ads.length}',
          child: ExcludeSemantics(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                for (var i = 0; i < _ads.length; i++)
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 280),
                    curve: Curves.easeOutCubic,
                    margin: const EdgeInsets.symmetric(horizontal: 4),
                    width: i == _slide ? 24 : 7,
                    height: 7,
                    decoration: BoxDecoration(
                      color: i == _slide
                          ? brandPrimary
                          : Colors.grey.withValues(alpha: 0.4),
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _AdSlide {
  final String headline;
  final String highlight;

  /// Bundled photo, so every slide shows at once, even offline.
  final String image;

  const _AdSlide({
    required this.headline,
    required this.highlight,
    required this.image,
  });
}

class _AdCard extends StatelessWidget {
  const _AdCard({required this.slide});

  final _AdSlide slide;

  @override
  Widget build(BuildContext context) {
    return Container(
      color: brandLight,
      child: Stack(
        fit: StackFit.expand,
        children: [
          // Background image
          Image.asset(
            slide.image,
            fit: BoxFit.cover,
            excludeFromSemantics: true,
            errorBuilder: (context, error, stackTrace) =>
                const ColoredBox(color: brandLight),
          ),
          // Dark overlay for text visibility
          Positioned(
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.centerLeft,
                  end: Alignment.centerRight,
                  colors: [
                    Colors.black.withValues(alpha: 0.55),
                    Colors.black.withValues(alpha: 0.12),
                  ],
                ),
              ),
            ),
          ),
          // Headline text
          Positioned(
            left: 26,
            right: 80,
            top: 36,
            child: _AdHeadline(slide: slide),
          ),
        ],
      ),
    );
  }
}

class _AdHeadline extends StatelessWidget {
  const _AdHeadline({required this.slide});

  final _AdSlide slide;

  @override
  Widget build(BuildContext context) {
    final parts = slide.headline.split(slide.highlight);
    return Text.rich(
      TextSpan(
        children: [
          TextSpan(text: parts.first),
          TextSpan(
            text: slide.highlight,
            style: const TextStyle(
              fontWeight: FontWeight.w900,
              color: brandPrimary,
            ),
          ),
          if (parts.length > 1) TextSpan(text: parts.last),
        ],
      ),
      style: const TextStyle(
        color: Colors.white,
        fontSize: 32,
        height: 1.12,
        fontWeight: FontWeight.w500,
      ),
    );
  }
}

// ─── House Card ───────────────────────────────────────────────────────────────

class HouseCard extends StatefulWidget {
  const HouseCard({super.key, required this.house, required this.onTap});

  final House house;
  final VoidCallback onTap;

  @override
  State<HouseCard> createState() => _HouseCardState();
}

class _HouseCardState extends State<HouseCard> {
  bool _isFavorite = false;
  int _activeImage = 0;
  final PageController _pageController = PageController();

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      borderRadius: BorderRadius.circular(18),
      elevation: 0,
      child: InkWell(
        borderRadius: BorderRadius.circular(18),
        onTap: widget.onTap,
        child: Container(
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(18),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.10),
                blurRadius: 10,
                offset: const Offset(0, 4),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ClipRRect(
                borderRadius: const BorderRadius.vertical(
                  top: Radius.circular(18),
                ),
                child: SizedBox(
                  height: 180,
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      PageView.builder(
                        controller: _pageController,
                        itemCount: widget.house.gallery.length,
                        onPageChanged: (index) {
                          setState(() => _activeImage = index);
                        },
                        itemBuilder: (context, index) {
                          return ListingImage(
                            widget.house.gallery[index],
                            fallback: PropertyFallback(house: widget.house),
                          );
                        },
                      ),
                      Positioned(
                        left: 0,
                        right: 0,
                        bottom: 14,
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: List.generate(widget.house.gallery.length, (
                            index,
                          ) {
                            final active = index == _activeImage;
                            return AnimatedContainer(
                              duration: const Duration(milliseconds: 250),
                              margin: const EdgeInsets.symmetric(horizontal: 3),
                              width: active ? 24 : 8,
                              height: 8,
                              decoration: BoxDecoration(
                                color: active
                                    ? Colors.white
                                    : Colors.white.withValues(alpha: 0.55),
                                borderRadius: BorderRadius.circular(10),
                              ),
                            );
                          }),
                        ),
                      ),
                      Positioned(
                        top: 12,
                        left: 12,
                        child: ListingTypeBadge(widget.house.type),
                      ),
                      Positioned(
                        top: 12,
                        right: 12,
                        child: FavoriteHeart(
                          isFavorite: _isFavorite,
                          size: 26,
                          onTap: () {
                            setState(() => _isFavorite = !_isFavorite);
                          },
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(14, 12, 14, 14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      widget.house.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w900,
                        color: Color(0xFF111111),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Icon(
                          Icons.location_on_outlined,
                          size: 16,
                          color: Colors.grey.shade700,
                        ),
                        const SizedBox(width: 3),
                        Expanded(
                          child: Text(
                            [
                              widget.house.location,
                              widget.house.summary,
                            ].where((part) => part.isNotEmpty).join(' · '),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontSize: 13,
                              color: Colors.grey.shade700,
                              fontWeight: FontWeight.w500,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    Text(
                      widget.house.priceLabel,
                      style: const TextStyle(
                        color: mintGreen,
                        fontSize: 18,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: [
                        for (final amenity in widget.house.amenities.take(4))
                          FeatureTag(
                            label: amenity,
                            icon: _amenityIcon(amenity),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  IconData? _amenityIcon(String amenity) {
    final lower = amenity.toLowerCase();
    if (lower.contains('wifi')) return Icons.wifi_rounded;
    if (lower.contains('water')) return Icons.water_drop_outlined;
    if (lower.contains('security')) return Icons.security_rounded;
    if (lower.contains('parking') || lower.contains('car')) {
      return Icons.local_parking_rounded;
    }
    if (lower.contains('kitchen')) return Icons.kitchen_outlined;
    if (lower.contains('power')) return Icons.solar_power_outlined;
    if (lower.contains('laundry')) return Icons.local_laundry_service_outlined;
    if (lower.contains('study')) return Icons.menu_book_outlined;
    return Icons.check_rounded;
  }
}

// ─── Property Hero ────────────────────────────────────────────────────────────

class PropertyHero extends StatelessWidget {
  const PropertyHero({
    super.key,
    required this.house,
    required this.height,
    this.showFavorite = true,
    this.isFavorite = false,
    this.onFavoritePressed,
  });

  final House house;
  final double height;
  final bool showFavorite;
  final bool isFavorite;
  final VoidCallback? onFavoritePressed;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: height,
      width: double.infinity,
      child: Stack(
        fit: StackFit.expand,
        children: [
          ListingImage(
            house.imageUrl,
            fallback: PropertyFallback(house: house),
          ),
          Positioned(
            left: 0,
            right: 0,
            top: 0,
            height: 54,
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Colors.black.withValues(alpha: 0.24),
                    Colors.transparent,
                  ],
                ),
              ),
            ),
          ),
          if (showFavorite)
            Positioned(
              top: 12,
              right: 12,
              child: GestureDetector(
                onTap: onFavoritePressed,
                child: Container(
                  width: height > 200 ? 44 : 38,
                  height: height > 200 ? 44 : 38,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: Colors.black.withValues(alpha: 0.2),
                  ),
                  child: Center(
                    child: Icon(
                      isFavorite
                          ? Icons.favorite_rounded
                          : Icons.favorite_outline_rounded,
                      color: isFavorite
                          ? const Color(0xFFE9003F)
                          : Colors.white.withValues(alpha: 0.8),
                      size: height > 200 ? 24 : 20,
                      shadows: [
                        Shadow(
                          color: Colors.black.withValues(alpha: 0.3),
                          blurRadius: 4,
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

class PropertyFallback extends StatelessWidget {
  const PropertyFallback({super.key, required this.house});

  final House house;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [
            house.accent.withValues(alpha: 0.65),
            brandLight,
            Colors.white,
          ],
        ),
      ),
    );
  }
}
