import 'dart:async';

import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart' as gmaps;
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/presentation/widgets/map_widgets.dart';

/// [HmsMap] drawn by Google Maps (`google_maps_flutter`).
///
/// The API key is not in the source. On Android it comes from
/// `MAPS_API_KEY` in `android/local.properties`, which git ignores.
class GoogleMapView extends StatefulWidget {
  const GoogleMapView({super.key, required this.map});

  final HmsMap map;

  @override
  State<GoogleMapView> createState() => _GoogleMapViewState();
}

class _GoogleMapViewState extends State<GoogleMapView> implements MapCamera {
  gmaps.GoogleMapController? _mapController;

  @override
  void move(GeoPoint point, double zoom) {
    unawaited(
      _mapController?.moveCamera(
        gmaps.CameraUpdate.newLatLngZoom(point._gLatLng, zoom),
      ),
    );
  }

  @override
  void dispose() {
    // The GoogleMap widget disposes its own controller.
    widget.map.controller?.detachCamera(this);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final map = widget.map;
    final bounds = map.region.bounds;
    final onTap = map.onTap;
    return gmaps.GoogleMap(
      initialCameraPosition: gmaps.CameraPosition(
        target: map.center._gLatLng,
        zoom: map.zoom,
      ),
      onMapCreated: (controller) {
        _mapController = controller;
        map.controller?.attachCamera(this);
      },
      onTap: onTap == null ? null : (point) => onTap(point._geoPoint),
      cameraTargetBounds: gmaps.CameraTargetBounds(
        gmaps.LatLngBounds(
          southwest: gmaps.LatLng(bounds.south, bounds.west),
          northeast: gmaps.LatLng(bounds.north, bounds.east),
        ),
      ),
      minMaxZoomPreference: const gmaps.MinMaxZoomPreference(
        HmsMap.minZoom,
        HmsMap.maxZoom,
      ),
      // Rotation and tilt only confuse people looking for an address.
      rotateGesturesEnabled: false,
      tiltGesturesEnabled: false,
      myLocationButtonEnabled: false,
      mapToolbarEnabled: false,
      zoomControlsEnabled: false,
      markers: {
        for (final (index, pin) in map.pins.indexed) _marker(index, pin),
      },
    );
  }

  gmaps.Marker _marker(int index, MapPin pin) {
    final tappable = pin.onTap != null;
    return gmaps.Marker(
      markerId: gmaps.MarkerId('pin-$index'),
      position: pin.point._gLatLng,
      icon: gmaps.BitmapDescriptor.defaultMarkerWithHue(
        HSVColor.fromColor(pin.style.color).hue,
      ),
      // A tappable pin handles the tap itself (the screen shows a preview);
      // otherwise Google shows the pin's label.
      consumeTapEvents: tappable,
      onTap: pin.onTap,
      infoWindow: tappable || pin.label.isEmpty
          ? gmaps.InfoWindow.noText
          : gmaps.InfoWindow(title: pin.label),
    );
  }
}

// Adapters between the app's coordinates and Google Maps'.

extension _GeoPointToGoogleLatLng on GeoPoint {
  gmaps.LatLng get _gLatLng => gmaps.LatLng(latitude, longitude);
}

extension _GoogleLatLngToGeoPoint on gmaps.LatLng {
  GeoPoint get _geoPoint => GeoPoint(latitude, longitude);
}
