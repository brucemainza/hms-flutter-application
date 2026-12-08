import 'package:flutter/material.dart';
import 'package:hms/app/dependencies.dart';
import 'package:hms/app/routes.dart';
import 'package:hms/core/app_constants.dart';
import 'package:hms/features/account/presentation/account_screen.dart';
import 'package:hms/features/account/presentation/customer_care_screen.dart';
import 'package:hms/features/account/presentation/my_accommodation_screen.dart';
import 'package:hms/features/account/presentation/payout_details_screen.dart';
import 'package:hms/features/account/presentation/profile_screen.dart';
import 'package:hms/features/account/presentation/settings_screen.dart';
import 'package:hms/features/auth/presentation/login_screen.dart';
import 'package:hms/features/auth/presentation/signup_screen.dart';
import 'package:hms/features/auth/presentation/verification_screen.dart';
import 'package:hms/features/booking/domain/booking.dart';
import 'package:hms/features/booking/presentation/booking_flow_screens.dart';
import 'package:hms/features/booking/presentation/payment_screen.dart';
import 'package:hms/features/booking/presentation/receipt_screen.dart';
import 'package:hms/features/booking/presentation/success_screen.dart';
import 'package:hms/features/listings/domain/house.dart';
import 'package:hms/features/listings/domain/listing_filters.dart';
import 'package:hms/features/listings/domain/room.dart';
import 'package:hms/features/listings/presentation/add_listing_screen.dart';
import 'package:hms/features/listings/presentation/catalog_viewmodel.dart';
import 'package:hms/features/listings/presentation/enquire_screen.dart';
import 'package:hms/features/listings/presentation/filter_screen.dart';
import 'package:hms/features/listings/presentation/home_screen.dart';
import 'package:hms/features/listings/presentation/house_detail_screen.dart';
import 'package:hms/features/listings/presentation/listing_published_screen.dart';
import 'package:hms/features/listings/presentation/my_listings_screen.dart';
import 'package:hms/features/listings/presentation/room_list_screen.dart';
import 'package:hms/features/listings/presentation/saved_screen.dart';
import 'package:hms/features/location/presentation/map_screen.dart';
import 'package:hms/features/market/presentation/market_screen.dart';
import 'package:hms/features/market/presentation/marketplace_screens.dart';
import 'package:hms/features/notifications/presentation/notifications_screen.dart';
import 'package:hms/features/onboarding/presentation/onboarding_screen.dart';
import 'package:hms/features/onboarding/presentation/splash_screen.dart';
import 'package:provider/provider.dart';

class HmsApp extends StatefulWidget {
  const HmsApp({super.key, this.dependencies, this.splashMinDisplay});

  /// The app's services. If null, the app creates its own and disposes them
  /// when it closes.
  final AppDependencies? dependencies;

  final Duration? splashMinDisplay;

  @override
  State<HmsApp> createState() => _HmsAppState();
}

class _HmsAppState extends State<HmsApp> {
  AppDependencies? _owned;

  AppDependencies get _dependencies =>
      widget.dependencies ?? (_owned ??= AppDependencies.create());

  @override
  void dispose() {
    _owned?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final dependencies = _dependencies;
    final splashMinDisplay = widget.splashMinDisplay;
    return MultiProvider(
      providers: dependencies.providers,
      child: _app(dependencies, splashMinDisplay),
    );
  }

  Widget _app(AppDependencies dependencies, Duration? splashMinDisplay) {
    return MaterialApp(
      title: 'HMS',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: brandPrimary,
          primary: brandPrimary,
          secondary: mintGreen,
          surface: Colors.white,
        ),
        scaffoldBackgroundColor: Colors.white,
        appBarTheme: const AppBarTheme(
          backgroundColor: Colors.white,
          foregroundColor: Colors.black,
          centerTitle: true,
          elevation: 0,
          scrolledUnderElevation: 0,
          titleTextStyle: TextStyle(
            color: Colors.black,
            fontSize: 20,
            fontWeight: FontWeight.w800,
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: Colors.white,
          contentPadding: const EdgeInsets.symmetric(
            horizontal: 18,
            vertical: 16,
          ),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(25),
            borderSide: const BorderSide(color: brandPrimary),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(25),
            borderSide: const BorderSide(color: brandPrimary),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(25),
            borderSide: const BorderSide(color: brandPrimary, width: 2),
          ),
          errorBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(25),
            borderSide: const BorderSide(color: Colors.red),
          ),
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: brandPrimary,
            foregroundColor: Colors.white,
            minimumSize: const Size.fromHeight(52),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(25),
            ),
            textStyle: const TextStyle(
              fontSize: 18,
              fontWeight: FontWeight.w800,
            ),
          ),
        ),
      ),
      onGenerateRoute: (settings) {
        final catalog = CatalogViewModel(
          listings: dependencies.listings,
          clock: dependencies.clock,
        );
        final args = settings.arguments;
        Widget screen;
        switch (settings.name) {
          case Routes.splash:
            screen = SplashScreen(
              minDisplayDuration:
                  splashMinDisplay ?? const Duration(milliseconds: 2200),
            );
          case Routes.onboarding:
            screen = const OnboardingScreen();
          case Routes.login:
            screen = const LoginScreen();
          case Routes.signup:
            screen = const SignUpScreen();
          case Routes.verification:
            screen = VerificationScreen(
              email: args is String ? args : 'you@example.com',
            );
          case Routes.home:
            screen = const HomeScreen();
          case Routes.saved:
            screen = const SavedScreen();
          case Routes.houseDetail:
            screen = HouseDetailScreen(
              house: args is House ? args : catalog.defaultHouse,
            );
          case Routes.roomList:
            screen = RoomListScreen(
              house: args is House ? args : catalog.defaultHouse,
            );
          case Routes.enquire:
            screen = EnquireScreen(
              room: args is Room ? args : catalog.defaultRoom,
            );
          case Routes.bookingCalendar:
            screen = BookingCalendarScreen(
              booking: args is Booking ? args : catalog.defaultBooking,
            );
          case Routes.payment:
            screen = PaymentScreen(
              room: args is Room ? args : catalog.defaultRoom,
            );
          case Routes.bookingSummary:
            screen = BookingSummaryScreen(
              booking: args is Booking ? args : catalog.defaultBooking,
            );
          case Routes.processing:
            screen = ProcessingScreen(
              booking: args is Booking ? args : catalog.defaultBooking,
            );
          case Routes.failed:
            screen = const FailedPaymentScreen();
          case Routes.bookingDetail:
            screen = const BookingDetailScreen();
          case Routes.offline:
            screen = const OfflineScreen();
          case Routes.error:
            screen = const ErrorStateScreen();
          case Routes.success:
            screen = SuccessScreen(
              booking: args is Booking ? args : catalog.defaultBooking,
            );
          case Routes.receipt:
            screen = ReceiptScreen(
              booking: args is Booking ? args : catalog.defaultBooking,
            );
          case Routes.account:
            screen = const AccountScreen();
          case Routes.profile:
            screen = const ProfileScreen();
          case Routes.myAccommodation:
            screen = const MyAccommodationScreen();
          case Routes.customerCare:
            screen = const CustomerCareScreen();
          case Routes.settings:
            screen = const SettingsScreen();
          case Routes.map:
            screen = MapScreen(focus: args is House ? args : null);
          case Routes.notifications:
            screen = const NotificationsScreen();
          case Routes.market:
            screen = const MarketScreen();
          case Routes.serviceProfile:
            screen = const ServiceProfileScreen();
          case Routes.postService:
            screen = const PostServiceScreen();
          case Routes.myServices:
            screen = const MyServicesScreen();
          case Routes.manageCatalog:
            screen = const ManageCatalogScreen();
          case Routes.addCatalogItem:
            screen = const CatalogItemScreen();
          case Routes.editCatalogItem:
            screen = const CatalogItemScreen(editing: true);
          case Routes.editService:
            screen = const EditServiceScreen();
          case Routes.allReviews:
            screen = const AllReviewsScreen();
          case Routes.rateService:
            screen = const RateServiceScreen();
          case Routes.reviewSubmitted:
            screen = const ReviewSubmittedScreen();
          case Routes.filters:
            screen = FilterScreen(
              initial: args is ListingFilters ? args : const ListingFilters(),
            );
          case Routes.lencoTest:
            screen = PaymentScreen(room: catalog.defaultRoom, devMode: true);
          case Routes.myListings:
            screen = const MyListingsScreen();
          case Routes.addListing:
            screen = const AddListingScreen();
          case Routes.listingPublished:
            screen = ListingPublishedScreen(
              listing: args is House ? args : catalog.defaultHouse,
            );
          case Routes.payoutDetails:
            screen = const PayoutDetailsScreen();
          default:
            screen = const LoginScreen();
        }
        return MaterialPageRoute(builder: (_) => screen, settings: settings);
      },
    );
  }
}
