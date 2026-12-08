import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/presentation/widgets/google_map_view.dart';
import 'package:hms/features/location/presentation/widgets/osm_map_view.dart';

// Screens draw maps only through [HmsMap], [MapPin] and [HmsMapController].
// Which map package does the drawing is decided here, by [MapProvider]:
//   google_map_view.dart  Google Maps (google_maps_flutter), on Android.
//   osm_map_view.dart     OpenStreetMap (flutter_map), everywhere else.
// Those two files are the only ones that use a map package.

/// Which map service draws [HmsMap].
enum MapProvider {
  /// Google Maps. Needs an API key: see "Maps and Place Search" in AGENTS.md.
  google,

  /// OpenStreetMap. Free, no key.
  openStreetMap;

  /// Set by tests to force one provider. Leave null in the app.
  static MapProvider? debugOverride;

  /// Google Maps where it is set up (Android), OpenStreetMap elsewhere.
  ///
  /// Google Maps for iOS needs its own key in the Xcode project, and on the
  /// web a separately billed JavaScript key; Linux has no Google Maps at all.
  static MapProvider get current {
    final override = debugOverride;
    if (override != null) return override;
    if (!kIsWeb && defaultTargetPlatform == TargetPlatform.android) {
      return MapProvider.google;
    }
    return MapProvider.openStreetMap;
  }
}

/// How a [MapPin] looks.
enum MapPinStyle {
  listing(brandPrimary, Icons.location_on),
  selected(brandAccent, Icons.location_on),
  searched(brandDark, Icons.place);

  const MapPinStyle(this.color, this.icon);

  final Color color;
  final IconData icon;
}

/// A pin on an [HmsMap].
@immutable
class MapPin {
  const MapPin({
    required this.point,
    this.label = '',
    this.style = MapPinStyle.listing,
    this.onTap,
    this.key,
  });

  final GeoPoint point;

  /// Read out by screen readers, and shown when a pin without [onTap] is
  /// tapped on Google Maps.
  final String label;
  final MapPinStyle style;
  final VoidCallback? onTap;
  final Key? key;
}

/// Moves a map's camera, whichever provider draws it.
abstract interface class MapCamera {
  void move(GeoPoint point, double zoom);
}

/// Moves an [HmsMap]'s camera from outside the map.
///
/// The screen that owns the map creates and disposes it. A move asked for
/// before the map has finished building happens as soon as it has.
class HmsMapController {
  MapCamera? _camera;
  (GeoPoint, double)? _pending;

  void moveTo(GeoPoint point, {required double zoom}) {
    final camera = _camera;
    if (camera == null) {
      _pending = (point, zoom);
    } else {
      camera.move(point, zoom);
    }
  }

  /// Called by the map view once its camera can move.
  void attachCamera(MapCamera camera) {
    _camera = camera;
    final pending = _pending;
    _pending = null;
    if (pending != null) camera.move(pending.$1, pending.$2);
  }

  /// Called by the map view when it goes away.
  void detachCamera(MapCamera camera) {
    if (identical(_camera, camera)) _camera = null;
  }

  void dispose() {
    _camera = null;
    _pending = null;
  }
}

/// A map of the app's region, with pins, drawn by [MapProvider.current].
class HmsMap extends StatelessWidget {
  const HmsMap({
    super.key,
    required this.center,
    required this.zoom,
    this.pins = const [],
    this.onTap,
    this.controller,
    this.region = hmsRegion,
    this.provider,
  });

  /// Where the map opens. Later changes have no effect; use [controller].
  final GeoPoint center;
  final double zoom;
  final List<MapPin> pins;

  /// Called with the position of a tap on the map (not on a pin).
  final ValueChanged<GeoPoint>? onTap;
  final HmsMapController? controller;

  /// The map cannot be panned away from this region.
  final MapRegion region;

  /// Who draws the map. Defaults to [MapProvider.current].
  final MapProvider? provider;

  static const minZoom = 5.0;
  static const maxZoom = 18.0;

  @override
  Widget build(BuildContext context) {
    return switch (provider ?? MapProvider.current) {
      MapProvider.google => GoogleMapView(map: this),
      MapProvider.openStreetMap => OpenStreetMapView(map: this),
    };
  }
}

/// A floating list under a search field, over the map.
class MapSearchPanel extends StatelessWidget {
  const MapSearchPanel({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Positioned(
      top: 0,
      left: 16,
      right: 16,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxHeight: 280),
        child: Material(
          color: Colors.white,
          elevation: 6,
          borderRadius: BorderRadius.circular(16),
          clipBehavior: Clip.antiAlias,
          child: child,
        ),
      ),
    );
  }
}

/// A small spinner that fits a text field's suffix.
class FieldSpinner extends StatelessWidget {
  const FieldSpinner({super.key});

  @override
  Widget build(BuildContext context) {
    return const Padding(
      padding: EdgeInsets.all(14),
      child: SizedBox(
        width: 18,
        height: 18,
        child: CircularProgressIndicator(strokeWidth: 2.5),
      ),
    );
  }
}
