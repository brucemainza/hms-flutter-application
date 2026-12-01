import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;
import 'dart:ui';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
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
import 'package:geolocator/geolocator.dart' as geo;
import 'package:google_maps_flutter/google_maps_flutter.dart' as gmaps;
import 'package:http/http.dart' as http;
import 'package:image_picker/image_picker.dart';
import 'package:latlong2/latlong.dart' show LatLng;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:shimmer/shimmer.dart';
import 'package:url_launcher/url_launcher.dart';

part 'core/app_constants.dart';
part 'core/routes.dart';
part 'models/house.dart';
part 'models/room.dart';
part 'models/payment_session.dart';
part 'models/vendor.dart';
part 'models/app_notification.dart';
part 'data/mock_data.dart';
part 'data/market_data.dart';
part 'data/notification_data.dart';
part 'utils/formatters.dart';
part 'services/hms_api.dart';
part 'services/media_service.dart';
part 'repositories/auth_repository.dart';
part 'repositories/house_repository.dart';
part 'repositories/payment_repository.dart';
part 'repositories/market_repository.dart';
part 'repositories/notification_repository.dart';
part 'viewmodels/auth_viewmodel.dart';
part 'viewmodels/home_viewmodel.dart';
part 'viewmodels/booking_viewmodel.dart';
part 'viewmodels/base_viewmodel.dart';
part 'viewmodels/catalog_viewmodel.dart';
part 'viewmodels/saved_viewmodel.dart';
part 'viewmodels/notifications_viewmodel.dart';
part 'viewmodels/verification_viewmodel.dart';
part 'viewmodels/filter_viewmodel.dart';
part 'viewmodels/enquire_viewmodel.dart';
part 'viewmodels/map_viewmodel.dart';
part 'viewmodels/booking_calendar_viewmodel.dart';
part 'viewmodels/market_viewmodel.dart';
part 'viewmodels/post_service_viewmodel.dart';
part 'app/hms_app.dart';
part 'views/screens/auth/splash_screen.dart';
part 'views/screens/auth/login_screen.dart';
part 'views/screens/auth/signup_screen.dart';
part 'views/screens/auth/verification_screen.dart';
part 'views/screens/payment/payment_screen.dart';
part 'views/screens/payment/booking_flow_screens.dart';
part 'views/screens/payment/success_screen.dart';
part 'views/screens/payment/receipt_screen.dart';
part 'views/screens/account/account_screen.dart';
part 'views/screens/map/map_screen.dart';
part 'views/screens/account/profile_screen.dart';
part 'views/screens/account/my_accommodation_screen.dart';
part 'views/screens/account/customer_care_screen.dart';
part 'views/screens/account/settings_screen.dart';
part 'views/screens/search/filter_screen.dart';
part 'views/widgets/auth_widgets.dart';
part 'views/widgets/login_widgets.dart';
part 'views/widgets/app_chrome.dart';
part 'views/widgets/home_widgets.dart';
part 'views/widgets/room_widgets.dart';
part 'views/widgets/payment_widgets.dart';
part 'views/widgets/common_widgets.dart';
part 'views/widgets/map_widgets.dart';
part 'views/widgets/google_map_view.dart';
part 'views/widgets/osm_map_view.dart';
part 'views/widgets/placeholder_page.dart';
part 'views/widgets/shimmer_widgets.dart';
part 'utils/ui_feedback.dart';
part 'data/listing_store.dart';
part 'models/booking.dart';
part 'models/listing_type.dart';
part 'models/geo.dart';
part 'models/onboarding_page.dart';
part 'models/listing_filters.dart';
part 'data/onboarding_data.dart';
part 'services/key_value_store.dart';
part 'repositories/onboarding_repository.dart';
part 'viewmodels/onboarding_viewmodel.dart';
part 'views/screens/auth/onboarding_screen.dart';
part 'views/widgets/onboarding_widgets.dart';
part 'views/widgets/splash_widgets.dart';
part 'views/widgets/home_header.dart';
part 'views/widgets/typing_hint.dart';
part 'services/device_location.dart';
part 'models/picked_location.dart';
part 'services/contact_service.dart';
part 'services/geo/geocoder.dart';
part 'services/geo/geocoder_decorators.dart';
part 'services/geo/nominatim_geocoder.dart';
part 'repositories/location_repository.dart';
part 'viewmodels/add_listing_viewmodel.dart';
part 'viewmodels/contact_viewmodel.dart';
part 'viewmodels/location_picker_viewmodel.dart';
part 'viewmodels/place_search.dart';
part 'viewmodels/my_listings_viewmodel.dart';
part 'views/screens/account/payout_details_screen.dart';
part 'views/screens/browse/enquire_screen.dart';
part 'views/screens/browse/home_screen.dart';
part 'views/screens/browse/house_detail_screen.dart';
part 'views/screens/browse/notifications_screen.dart';
part 'views/screens/browse/room_list_screen.dart';
part 'views/screens/browse/saved_screen.dart';
part 'views/screens/listing/add_listing_screen.dart';
part 'views/screens/listing/add_listing_steps.dart';
part 'views/screens/listing/listing_published_screen.dart';
part 'views/screens/listing/location_picker_screen.dart';
part 'views/screens/listing/my_listings_screen.dart';
part 'views/screens/market/market_screen.dart';
part 'views/screens/market/marketplace_screens.dart';
part 'views/widgets/detail_actions.dart';
part 'views/widgets/listing_form_widgets.dart';
part 'views/widgets/listing_image.dart';

void main() {
  runApp(const HmsApp());
}
