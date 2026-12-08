import 'dart:async';
import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/location/data/geo/geocoder.dart';
import 'package:hms/features/location/data/geo/geocoder_decorators.dart';
import 'package:hms/features/location/domain/geo.dart';
import 'package:hms/features/location/domain/picked_location.dart';
import 'package:http/http.dart' as http;

/// [Geocoder] backed by OpenStreetMap's Nominatim service. Free, with no API
/// key and no billing account.
///
/// Nominatim's usage policy (https://operations.osmfoundation.org/policies/nominatim/)
/// asks for at most one request a second, a User-Agent that names the app, and
/// caching of results. [openStreetMapGeocoder] wraps this class in a
/// [ThrottledGeocoder] and a [CachingGeocoder] to follow it.
class NominatimGeocoder implements Geocoder {
  NominatimGeocoder({
    http.Client? client,
    this.region = hmsRegion,
    this.baseUrl = 'https://nominatim.openstreetmap.org',
    this.timeout = const Duration(seconds: 10),
    this.maxResults = 5,
    this.formatter = const AddressFormatter(),
  }) : _client = client ?? http.Client();

  static const userAgent = 'HMS-Flutter/1.0 (accommodation listings app)';

  final http.Client _client;

  /// Results are limited to this region's country and favour its bounds.
  final MapRegion region;
  final String baseUrl;
  final Duration timeout;
  final int maxResults;
  final AddressFormatter formatter;

  @override
  Future<List<PickedLocation>> search(String query) async {
    final bounds = region.bounds;
    final body = await _get('search', {
      'q': query,
      'format': 'jsonv2',
      'addressdetails': '1',
      'limit': '$maxResults',
      'countrycodes': region.countryCode,
      'viewbox':
          '${bounds.west},${bounds.north},${bounds.east},${bounds.south}',
    });
    if (body is! List) {
      throw const GeocoderException('Unexpected search response');
    }
    return [
      for (final place in body.whereType<Map<String, dynamic>>())
        ?_toLocation(place),
    ];
  }

  @override
  Future<String?> describe(GeoPoint point) async {
    final body = await _get('reverse', {
      'lat': '${point.latitude}',
      'lon': '${point.longitude}',
      'format': 'jsonv2',
      'addressdetails': '1',
      'zoom': '18',
    });
    // Nominatim answers {"error": "Unable to geocode"} where nothing is mapped.
    if (body is! Map<String, dynamic> || body.containsKey('error')) return null;
    return formatter.format(body);
  }

  @override
  Future<String?> area(GeoPoint point) async {
    final body = await _get('reverse', {
      'lat': '${point.latitude}',
      'lon': '${point.longitude}',
      'format': 'jsonv2',
      'addressdetails': '1',
      // Town and city level.
      'zoom': '10',
    });
    if (body is! Map<String, dynamic> || body.containsKey('error')) return null;
    return formatter.area(body);
  }

  /// Adapts one Nominatim result to the app's model. Null for results with no
  /// usable position or name, such as a bare match on the whole country.
  PickedLocation? _toLocation(Map<String, dynamic> place) {
    final latitude = double.tryParse('${place['lat']}');
    final longitude = double.tryParse('${place['lon']}');
    final address = formatter.format(place);
    if (latitude == null || longitude == null || address == null) return null;
    return PickedLocation(
      latitude: latitude,
      longitude: longitude,
      address: address,
    );
  }

  Future<Object?> _get(String path, Map<String, String> query) async {
    final uri = Uri.parse('$baseUrl/$path').replace(queryParameters: query);
    final http.Response response;
    try {
      response = await _client.get(uri, headers: _headers).timeout(timeout);
    } on TimeoutException catch (error) {
      throw GeocoderException('Timed out', error);
    } on Exception catch (error) {
      throw GeocoderException('Network error', error);
    }
    if (response.statusCode != 200) {
      throw GeocoderException('HTTP ${response.statusCode}');
    }
    try {
      return jsonDecode(utf8.decode(response.bodyBytes));
    } on FormatException catch (error) {
      throw GeocoderException('Unreadable response', error);
    }
  }

  Map<String, String> get _headers => {
    'Accept-Language': 'en',
    // Browsers send their own User-Agent and do not let a page replace it.
    if (!kIsWeb) 'User-Agent': userAgent,
  };
}

/// Builds a short address such as "Great East Road, Kalingalinga, Lusaka"
/// from a Nominatim result.
class AddressFormatter {
  const AddressFormatter();

  /// Address parts from most to least specific. Each group lists keys that
  /// mean much the same thing; the first one present is used.
  static const _groups = [
    ['road', 'pedestrian', 'footway', 'path'],
    ['neighbourhood', 'suburb', 'quarter', 'residential'],
    ['city', 'town', 'village', 'hamlet'],
    ['state'],
  ];

  /// The short address, or null when the result names nothing more specific
  /// than the country.
  String? format(Map<String, dynamic> place) {
    final details = place['address'];
    final fields = details is Map ? details : const <String, Object?>{};
    final country = _text(fields['country']);
    final parts = <String>[];

    void add(String text) {
      if (text.isNotEmpty && text != country && !parts.contains(text)) {
        parts.add(text);
      }
    }

    // The place's own name, e.g. "University of Zambia".
    add(_text(place['name']));
    for (final group in _groups) {
      add(
        group
            .map((key) => _text(fields[key]))
            .firstWhere((text) => text.isNotEmpty, orElse: () => ''),
      );
    }
    return parts.isEmpty ? null : parts.join(', ');
  }

  /// Keys naming a settlement, most useful first, then wider areas.
  static const _areaKeys = [
    'city',
    'town',
    'village',
    'hamlet',
    'suburb',
    'municipality',
    'county',
    'state',
  ];

  /// The town or city in a Nominatim result, e.g. "Lusaka".
  String? area(Map<String, dynamic> place) {
    final details = place['address'];
    final fields = details is Map ? details : const <String, Object?>{};
    for (final key in _areaKeys) {
      final text = _text(fields[key]);
      if (text.isNotEmpty) return text;
    }
    return null;
  }

  static String _text(Object? value) => value is String ? value.trim() : '';
}
