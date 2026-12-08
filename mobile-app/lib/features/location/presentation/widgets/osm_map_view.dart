import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart'
    show
        CameraConstraint,
        FlutterMap,
        InteractionOptions,
        InteractiveFlag,
        LatLngBounds,
        MapController,
        MapOptions,
        Marker,
        MarkerLayer,
        TileLayer;
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/presentation/widgets/map_widgets.dart';
import 'package:latlong2/latlong.dart' show LatLng;

/// Where OpenStreetMap pictures (tiles) come from.
///
/// Any provider that serves standard `{z}/{x}/{y}` tiles works. The default,
/// [openStreetMap], is free and needs no API key or billing account.
@immutable
class MapTileSource {
  const MapTileSource({
    required this.urlTemplate,
    required this.attribution,
    this.maxNativeZoom = 19,
  });

  /// OpenStreetMap's standard map. Its tile policy
  /// (https://operations.osmfoundation.org/policies/tiles/) requires the
  /// attribution below and an identifying User-Agent, both of which
  /// [OpenStreetMapView] supplies. Fine for development and light use; heavy
  /// production traffic should move to a hosted OpenStreetMap tile server.
  static const openStreetMap = MapTileSource(
    urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: 'OpenStreetMap contributors',
  );

  final String urlTemplate;

  /// Credit the provider requires on the map, without the © sign.
  final String attribution;

  /// The closest zoom the provider has pictures for.
  final int maxNativeZoom;
}

/// [HmsMap] drawn with OpenStreetMap tiles by `flutter_map`.
class OpenStreetMapView extends StatefulWidget {
  const OpenStreetMapView({
    super.key,
    required this.map,
    this.tiles = MapTileSource.openStreetMap,
  });

  final HmsMap map;
  final MapTileSource tiles;

  @override
  State<OpenStreetMapView> createState() => _OpenStreetMapViewState();
}

class _OpenStreetMapViewState extends State<OpenStreetMapView>
    implements MapCamera {
  final _mapController = MapController();

  static const _pinSize = 44.0;

  @override
  void move(GeoPoint point, double zoom) =>
      _mapController.move(point._latLng, zoom);

  @override
  void dispose() {
    widget.map.controller?.detachCamera(this);
    _mapController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final map = widget.map;
    final bounds = map.region.bounds;
    final onTap = map.onTap;
    return FlutterMap(
      mapController: _mapController,
      options: MapOptions(
        initialCenter: map.center._latLng,
        initialZoom: map.zoom,
        minZoom: HmsMap.minZoom,
        maxZoom: HmsMap.maxZoom,
        cameraConstraint: CameraConstraint.containCenter(
          bounds: LatLngBounds(
            LatLng(bounds.south, bounds.west),
            LatLng(bounds.north, bounds.east),
          ),
        ),
        // Rotation only confuses people looking for an address.
        interactionOptions: const InteractionOptions(
          flags: InteractiveFlag.all & ~InteractiveFlag.rotate,
        ),
        onTap: onTap == null ? null : (_, point) => onTap(point._geoPoint),
        onMapReady: () => map.controller?.attachCamera(this),
      ),
      children: [
        TileLayer(
          urlTemplate: widget.tiles.urlTemplate,
          maxNativeZoom: widget.tiles.maxNativeZoom,
          userAgentPackageName: 'com.example.hms',
        ),
        MarkerLayer(
          markers: [
            for (final pin in map.pins)
              Marker(
                key: pin.key,
                point: pin.point._latLng,
                width: _pinSize,
                height: _pinSize,
                // The pin's tip, not its middle, marks the spot.
                alignment: Alignment.topCenter,
                child: _PinIcon(pin: pin, size: _pinSize),
              ),
          ],
        ),
        _Attribution(text: widget.tiles.attribution),
      ],
    );
  }
}

/// The credit the tile provider's licence requires, in the map's corner.
class _Attribution extends StatelessWidget {
  const _Attribution({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: Alignment.bottomRight,
      child: ColoredBox(
        color: Colors.white70,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
          child: Text(
            '© $text',
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(color: brandDark, fontSize: 11),
          ),
        ),
      ),
    );
  }
}

class _PinIcon extends StatelessWidget {
  const _PinIcon({required this.pin, required this.size});

  final MapPin pin;
  final double size;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      label: pin.label,
      button: pin.onTap != null,
      child: GestureDetector(
        onTap: pin.onTap,
        child: Icon(
          pin.style.icon,
          color: pin.style.color,
          size: size,
          shadows: const [Shadow(color: Colors.black38, blurRadius: 4)],
        ),
      ),
    );
  }
}

// Adapters between the app's coordinates and flutter_map's.

extension _GeoPointToLatLng on GeoPoint {
  LatLng get _latLng => LatLng(latitude, longitude);
}

extension _LatLngToGeoPoint on LatLng {
  GeoPoint get _geoPoint => GeoPoint(latitude, longitude);
}
