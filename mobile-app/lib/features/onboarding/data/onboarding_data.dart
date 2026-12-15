import 'package:flutter/material.dart';
import 'package:hms/features/onboarding/domain/onboarding_page.dart';

// Photos are from Unsplash (free to use under the Unsplash License), cropped
// to portrait and bundled so they are sharp and work offline:
//   discover.jpg  https://images.unsplash.com/photo-1502672260266-1c1ef2d93688
//   map.jpg       https://images.unsplash.com/photo-1524661135-423995f22d0b
//   pay.jpg       https://images.unsplash.com/photo-1512428559087-560fa5ceab42
//   list.jpg      https://images.unsplash.com/photo-1560518883-ce09059eeffa

const onboardingPages = [
  OnboardingPage(
    image: 'assets/images/onboarding/discover.jpg',
    imageDescription: 'A bright living room with a sofa and plants',
    icon: Icons.home_work_rounded,
    title: 'Find your next home',
    body:
        'Browse boarding houses, rentals and homes for sale across Zambia, '
        'with real photos, prices and amenities.',
  ),
  OnboardingPage(
    image: 'assets/images/onboarding/map.jpg',
    imageDescription: 'A wall map with coloured pins',
    icon: Icons.map_rounded,
    title: 'See it on the map',
    body:
        'Search any area, road or landmark and see exactly where each place '
        'is. Tap a pin to open the listing.',
    // Keep Africa in view rather than the Arctic.
    imageAlignment: Alignment(0, 0.45),
  ),
  OnboardingPage(
    image: 'assets/images/onboarding/pay.jpg',
    imageDescription: 'A person tapping on a mobile phone',
    icon: Icons.phone_android_rounded,
    title: 'Pay with mobile money',
    body:
        'Book rooms and rentals with Airtel Money, MTN Money or Zamtel Kwacha. '
        'Buying a home? Call, WhatsApp or text the seller.',
    imageAlignment: Alignment(0, 0.3),
  ),
  OnboardingPage(
    image: 'assets/images/onboarding/list.jpg',
    imageDescription: 'A small model house next to a set of keys',
    icon: Icons.add_home_work_rounded,
    title: 'List your property',
    body:
        'Anyone can list. Add photos, set your price and pin the location '
        'on the map in a few minutes.',
  ),
];
