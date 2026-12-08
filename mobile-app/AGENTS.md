# HMS — Agent Guide

This repository contains **HMS**, a Flutter accommodation listing, renting and sales app with a small Node/Express backend. The project was bootstrapped with the standard Flutter template and targets Android, iOS, web, and Linux.

## Product

HMS is a general accommodation platform for Zambia. One account type: anyone can search or list.

- `ListingType.boardingHouse` and `ListingType.rental` are paid in the app by mobile money.
- `ListingType.sale` is contact only (call, WhatsApp, SMS). Never offer payment for a sale.
- A listing's location always comes from the map (`LocationPickerScreen`), never from free text.
- Listings are held in memory (`InMemoryListingRepository`, behind the `ListingRepository` interface) until the backend provides an API.
- Maps are Google Maps on Android and OpenStreetMap (`flutter_map`) on iOS, web and Linux, chosen by `MapProvider`. Place search is always the free OpenStreetMap Nominatim service. Do not add the `geocoding` package or the paid Google Geocoding API.
- Older sections below that mention students or landlord screens describe the original UniStay app.

## Project Overview

- **Frontend:** Flutter (Dart SDK `^3.12.0`), Material 3 design.
- **Backend:** Node.js/Express (`backend/`), JWT auth, in-memory stores, Lenco Pay collection integration in mock mode by default.
- **Package name:** `com.example.hms`
- **Architecture:** feature-first folders under `lib/features/`, one library per file, MVVM (see Code Organization).

## Technology Stack

### Frontend (`/`)

| File | Purpose |
|------|---------|
| `pubspec.yaml` | Flutter package manifest. Dependencies: `cupertino_icons`, `http`, `google_maps_flutter`, `flutter_map` and `latlong2` (OpenStreetMap), `shared_preferences`, `shimmer`, `image_picker`, `url_launcher`. Dev: `flutter_lints`, `flutter_test`. |
| `analysis_options.yaml` | `flutter_lints` plus strict casts, inference and raw types, and async-safety lints. |
| `.metadata` | Flutter tool metadata; project is on the `stable` channel. |
| `lib/main.dart` | App entry point. |
| `android/app/build.gradle.kts` | Android app module. `namespace = "com.example.hms"`, Java/Kotlin target JVM 17, signing uses debug config in release builds (not production-ready). |

### Backend (`backend/`)

| File | Purpose |
|------|---------|
| `package.json` | Node module manifest. `type: "module"`. Scripts: `dev` (watch mode), `start`. Dependencies: `express`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`, `nanoid`. |
| `.env.example` | Required environment variables: `PORT`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `LENCO_MOCK`, `LENCO_SECRET_KEY`, `LENCO_BASE_URL`, `CORS_ORIGINS`. |
| `src/server.js` | Single-file Express server with auth, payment, and webhook routes. Uses in-memory `Map`s for users and payments. |

## Code Organization

All Flutter code lives under `lib/`, organised by feature. Each file is its own library and imports what it uses with `package:hms/...` imports.

```
lib/
├── main.dart                 # Entry point only
├── app/                      # HmsApp (MaterialApp, theme, routing), route names, dependencies
├── core/                     # Code with no feature knowledge
│   ├── app_constants.dart    # Brand colours, shared sizes, hmsRegion
│   ├── config/               # AppConfig and feature flags, from --dart-define-from-file
│   ├── errors/               # AppFailure (user-safe messages) and Result<T>
│   ├── logging/              # package:logging setup and the CrashReporter interface
│   ├── network/              # ApiClient: the one HTTP client for the HMS backend
│   ├── presentation/         # BaseViewModel
│   ├── services/             # Device services: media picker, contact launcher
│   ├── storage/              # KeyValueStore
│   └── utils/                # formatters (kwacha), ui_feedback (showSnack)
├── shared/widgets/           # Widgets used by more than one feature
└── features/
    ├── account/              # Profile, settings, accommodation, payouts
    ├── auth/                 # Login, sign-up, verification
    ├── booking/              # Booking calendar, payment, receipt
    ├── listings/             # Home, detail, saved, filters, add and manage listings
    ├── location/             # Maps, place search, device location, location picker
    ├── market/               # Services marketplace
    ├── notifications/
    └── onboarding/           # Splash and introduction
```

Inside a feature:

- `domain/`: plain data classes, enums, and repository interfaces.
- `data/`: implementations of those interfaces, services, and sample data.
- `presentation/`: screens, view models, and `widgets/` for that feature.

### MVVM Rules

- Dependencies point one way: View → ViewModel → Repository → Service / data.
- Views never read sample data or call repositories or services directly.
- Screen state and business logic belong in a view model. View models with mutable state extend `BaseViewModel`.
- Repositories return `Result<T>`. A failure carries an `AppFailure` whose `message` is safe to show; log the failure itself, never show raw exception text.
- View models do not take a `BuildContext` and do not navigate; views handle navigation and snack bars.
- Purely visual state (animations, page controllers, expanded panels, text controllers) may stay in the widget.

### Important Conventions

- Import project code with `package:hms/...` imports. Keep names private (`_Name`) unless another file needs them.
- A widget used by several screens of one feature goes in that feature's `presentation/widgets/`; one used by several features goes in `lib/shared/widgets/`.
- Constants are defined in `lib/core/app_constants.dart` and used throughout the app.
- Navigation is centralized in `lib/app/hms_app.dart` via `onGenerateRoute`. Add new routes to both `lib/app/routes.dart` and the switch statement in `hms_app.dart`.
- Currency formatting uses `kwacha(int)` from `lib/core/utils/formatters.dart`.
- Feedback uses `showSnack(BuildContext, String)` from `lib/core/utils/ui_feedback.dart`.
- Run `tool/check.sh` (format, analyze with `--fatal-infos`, tests) before every commit.

### Dependency Injection

- `lib/app/dependencies.dart` (`AppDependencies`) is the composition root: the only place that chooses concrete classes. `HmsApp` exposes them with `provider`.
- View models take every dependency as a required constructor argument. Screens build them from the tree: `late final viewModel = widget.viewModel ?? HomeViewModel(listings: context.read(), locations: context.read());`.
- No globals and no static state. Anything shared (the geocoder, the listing store, the last known area) is one instance owned by `AppDependencies`.
- Use the injected `Clock` (`package:clock`), never `DateTime.now()`, so dates can be tested.
- Tests build `testDependencies()` from `test/helpers/test_dependencies.dart` (no network, no device location, fixed clock) and pass it to `HmsApp(dependencies: …)`, or wrap a single screen with `withDependencies`.
- To connect a backend, write a new implementation of the repository interface and choose it in `AppDependencies.create`. Nothing else changes.

## Maps and Place Search

Maps are drawn by Google Maps on Android and by OpenStreetMap (`flutter_map`) everywhere else; `MapProvider.current` decides. Place search always uses the free Nominatim service.

**Google Maps key (Android):**
- Put `MAPS_API_KEY=...` in `android/local.properties`. Git ignores that file, so the key is never committed.
- `android/app/build.gradle.kts` passes the key to the manifest.
- In Google Cloud Console, restrict the key to *Maps SDK for Android* and to this app's package name and SHA-1. Map loads from the Maps SDK for Android are free, but the project needs a billing account. The restriction stops anyone from using the key for paid APIs.
- Google on iOS needs `GMSServices.provideAPIKey` in `AppDelegate.swift`. Until that is set up, iOS uses OpenStreetMap.

| Layer | File | Role |
|-------|------|------|
| Model | `features/location/domain/geo.dart` | `GeoPoint`, `GeoBounds`, `MapRegion`: the app's own coordinate types. `hmsRegion` (Zambia, opening on Lusaka) is in `core/app_constants.dart`. |
| Service | `features/location/data/geo/geocoder.dart` | `Geocoder` interface and `GeocoderException`. The shared instance is built in `AppDependencies`. |
| Service | `features/location/data/geo/nominatim_geocoder.dart` | `NominatimGeocoder` (HTTP + JSON) and `AddressFormatter` (short readable addresses). |
| Service | `features/location/data/geo/geocoder_decorators.dart` | `CachingGeocoder` (LRU cache, joins duplicate in-flight lookups) and `ThrottledGeocoder` (one request a second). |
| Repository | `features/location/data/location_repository.dart` | The only entry point view models use; keeps results inside the region. |
| ViewModel | `features/location/presentation/place_search.dart` | `PlaceSearching` mixin and `PlaceSearchStatus`: search state and protection against stale answers. |
| ViewModel | `features/location/presentation/map_viewmodel.dart`, `location_picker_viewmodel.dart` | Screen state for the listings map and the location picker. |
| View | `features/location/presentation/widgets/map_widgets.dart` | `HmsMap`, `MapPin`, `HmsMapController`, `MapProvider`: what screens use. |
| View | `features/location/presentation/widgets/google_map_view.dart`, `osm_map_view.dart` | The two renderers. **The only files that use `google_maps_flutter`, `flutter_map` or a `LatLng` type.** |

Rules:

- Outside the two renderer files, use `GeoPoint`, never a `LatLng`, and never use map package types.
- Screens show maps with `HmsMap` and move them with `HmsMapController`.
- View models reach place search only through `LocationRepository`. Never create a `NominatimGeocoder` in a view model.
- Keep the single geocoder built in `AppDependencies` (`CachingGeocoder(ThrottledGeocoder(NominatimGeocoder()))`) so the throttle and cache cover every screen. Nominatim's policy allows at most one request a second, needs an identifying User-Agent, and expects results to be cached.
- The OpenStreetMap renderer must always show the `© OpenStreetMap contributors` credit; `OpenStreetMapView` does this. Google Maps shows its own logo.
- Map widget tests that tap or measure pins set `MapProvider.debugOverride = MapProvider.openStreetMap`, because Google Maps is a native view.
- `flutter_map` caches tiles on the device (not on web), as the OSM tile policy asks.
- Known trade-off: a search already queued behind the throttle is still sent even if the user has typed something newer. Its answer is ignored. The debounce keeps this rare.
- The public OSM tile server is fine for development and a school demo. For heavy production traffic, change `MapTileSource` to a hosted OpenStreetMap tile provider; that is the only change needed. In debug builds `flutter_map` prints a reminder about this in the console.

Design principles and patterns used:

- **SOLID.**
  - *Single responsibility:* fetching (`NominatimGeocoder`), formatting (`AddressFormatter`), caching, throttling, region policy (`LocationRepository`) and drawing (`HmsMap`) each live in their own class.
  - *Open/closed:* a new provider or behaviour is a new `Geocoder` or decorator; existing classes do not change.
  - *Liskov substitution:* the decorators and the test fakes can each stand in for any `Geocoder`.
  - *Interface segregation:* `Geocoder` has only the two lookups callers need.
  - *Dependency inversion:* view models depend on `LocationRepository` and `Geocoder`, injected through their constructors from `AppDependencies`.
- **GoF.**
  - *Strategy:* `Geocoder`, `MapProvider` (Google or OpenStreetMap renderer), and `MapTileSource`.
  - *Adapter:* Nominatim JSON to `PickedLocation`, and `GeoPoint` to `LatLng` inside `map_widgets.dart`.
  - *Decorator:* `CachingGeocoder` and `ThrottledGeocoder`.
  - *Proxy:* the cache and the throttle also guard access to the remote service.
  - *Facade:* `LocationRepository`, and `HmsMap` over both map packages.
  - *Bridge:* `HmsMapController` drives either renderer's camera through `_MapCamera`.
  - *Observer:* view models are `ChangeNotifier`s.
  - *Singleton (shared instance):* one geocoder per app, owned by `AppDependencies` and injected everywhere it is used.
- **GRASP.**
  - *Information expert:* `House.point`, `GeoBounds.contains`, `MapRegion`.
  - *Creator:* screens create their view model and `HmsMapController`, and own both.
  - *Controller:* view models handle screen events.
  - *Low coupling:* the map package is confined to one file.
  - *High cohesion.*
  - *Pure fabrication:* `AddressFormatter`, `PlaceSearching`, `HmsMapController`.
  - *Indirection:* `LocationRepository`.
  - *Protected variations:* `Geocoder`, `MapTileSource`, `GeoPoint`.
  - *Polymorphism:* the `Geocoder` implementations.

## Performance (120 Hz)

On a 120 Hz screen each frame has about 8 ms.

- **High refresh rate:** `android/.../MainActivity.kt` asks Android for the screen's fastest mode. Without it, Samsung and other adaptive phones often run Flutter apps at 60 Hz. Keep it.
- **Scrolling headers and lists:**
  - Do not use `BackdropFilter` or `Opacity` with in-between values. Each forces an off-screen drawing pass on every frame.
  - Fade by the alpha of a colour instead, as `HomeHeader` does.
- **Rebuilt every frame:** do not repeat expensive work, such as text measurement, on every rebuild. Cache it.
- **Auto-animations:** pause them while the page scrolls, as `AdCarousel` does.
- **Judging smoothness:** debug builds are much slower, so always use `--profile` or `--release`.
- **Measuring on a phone:**

  ```bash
  flutter drive --profile --no-dds -d <device> --driver=test_driver/perf_driver.dart --target=integration_test/home_scroll_perf_test.dart
  ```

  Results go to `build/home_scroll.timeline_summary.json`. Compare the frame build and rasterizer percentiles with the 8.3 ms budget.

## Build and Run

### Frontend

```bash
flutter pub get
flutter run
```

For Android emulator against the local backend, the default API base URL is `http://10.0.2.2:4000/api`. For web or desktop, override it at build time:

```bash
flutter run --dart-define=HMS_API_BASE_URL=http://localhost:4000/api
```

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set JWT_SECRET to a long random value.
npm install
npm run dev
```

The server listens on `http://localhost:4000` by default.

### Available Backend Routes

| Method | Route | Notes |
|--------|-------|-------|
| `GET` | `/health` | Service health + Lenco mode |
| `POST` | `/api/auth/register` | `{ fullName, phone, email, password, role? }` |
| `POST` | `/api/auth/login` | `{ phone, password }` |
| `POST` | `/api/payments/lenco/mobile-money` | Auth required; `{ amount, currency?, phone, operator, roomType? }` |
| `GET` | `/api/payments/lenco/:reference` | Auth required; checks payment status |
| `POST` | `/api/webhooks/lenco` | Raw JSON webhook endpoint (currently just acknowledges) |

Auth accepts a real JWT **or** the literal `Bearer dev-student-token` outside production.

## Testing

### Frontend

```bash
flutter analyze
flutter test
```

- `test/widget_test.dart`: splash, login navigation and home.
- `test/listing_test.dart`: the add listing flow for each listing type, the location picker, and a smoke test that every route builds.
- `test/map_test.dart`: the map and place search layers. The Nominatim adapter against a mocked HTTP client, the cache and throttle decorators, `LocationRepository`, both map view models, and widget tests for pins, search and tap to pin.

Tests never reach the network. Pass a fake `Geocoder` through `LocationRepository(geocoder: ...)`, or a `MockClient` to `NominatimGeocoder`.

### Backend

There are no automated backend tests yet. Verify manually with `curl` or run the app against the local server.

## Code Style Guidelines

- Follow the rules in `analysis_options.yaml`. Run `tool/check.sh` before finishing changes.
- Prefer `const` constructors where possible.
- Keep widgets small and stateless when feasible; reuse components in `lib/shared/widgets/` and each feature's `presentation/widgets/`.
- Use the existing color constants from `lib/core/app_constants.dart` rather than inline hex colors.
- Match the existing rounded-corner aesthetic (large border radii, teal primary, mint green for prices).
- If a new third-party package is needed, add it to `pubspec.yaml` and import it only in the files that use it.

## Security Considerations

- **Backend secrets:** `JWT_SECRET` must be replaced with a cryptographically secure random value for any real deployment. The example `.env` values are not safe for production.
- **Lenco credentials:** `LENCO_SECRET_KEY` is never sent to the Flutter app. The backend attaches it when calling Lenco. Keep `LENCO_MOCK=true` until live credentials are available.
- **In-memory storage:** The backend stores users and payments in `Map` objects. This is fine for development and demos but must be replaced with a real database before production.
- **CORS:** Configure `CORS_ORIGINS` with the actual deployed frontend origin(s).
- **Debug signing:** The Android release build currently signs with the debug keystore. Replace `signingConfig` before releasing.
- **Dev token:** `dev-student-token` is accepted when `NODE_ENV !== 'production'`. Do not deploy with this behavior enabled.

## Deployment Notes

- No CI/CD configuration or Docker files are present in the repository.
- The backend expects environment variables at runtime; copy `.env.example` to `.env` and fill in real values on the host.
- The Flutter web build can be produced with `flutter build web` and served from any static host. Remember to set `HMS_API_BASE_URL` to the deployed backend.
- The Android release APK/App Bundle requires a proper signing configuration in `android/app/build.gradle.kts`.

## Useful Documentation

- `README.md` — Quick start for frontend and backend.
- `backend/README.md` — Backend setup and route summary.
- `TECHNICAL_DOCUMENTATION.md` — Detailed UI/UX specification (screen layouts, color palette, navigation flows) written for the original design; the Flutter implementation is based on it.
