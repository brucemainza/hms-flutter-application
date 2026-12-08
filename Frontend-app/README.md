# HMS Mobile App

HMS is a Flutter app (Material 3) for finding, listing, renting and selling accommodation in Zambia. It is the mobile client of the Hostel Management System. See the [repository README](../README.md) for the whole system.

> **Status:** active prototype. Most screens run on sample data held in memory. The app is **not yet connected to the Django API** in `../Backend`. Its only live server call is mobile money checkout, which goes to the small Node API in `backend/`.

## What the app does

There is one account type. Anyone can search or list.

| Listing type | How it works |
|--------------|--------------|
| Boarding house | Browse, pick a room, pay by mobile money |
| House for rent | Browse, pay by mobile money |
| House for sale | Contact only (call, WhatsApp, SMS). No payment is offered. |

### Features

- **Start up and sign in:** splash screen, onboarding (shown once, remembered on the device), login, sign up with role choice, and OTP verification with a countdown.
- **Discover:** home feed with search, filters, university search, saved listings, house detail, room list and an enquiry form.
- **Map:** a listings map with pins. Google Maps on Android; OpenStreetMap on iOS, web and Linux. Place search uses free OpenStreetMap Nominatim.
- **Booking and payment:** booking calendar, mobile money payment (MTN, Airtel and others through Lenco Pay, mock mode by default), processing, success, failed, receipt and booking summary screens.
- **Listing management:** add a listing in steps, choose its location on the map (never free text), publish it, view and manage "My listings", and set payout details.
- **Services market:** browse service providers, view a profile, read and write reviews, and post, edit and manage a service and its catalog.
- **Account:** profile, my accommodation, settings, customer care, notifications, and offline and error screens.

## Run

You need the Flutter SDK with Dart 3.12 or later.

```bash
flutter pub get
flutter run
```

The app runs on Android, iOS (on macOS), web and Linux.

### Maps key (Android)

Put your Google Maps key in `android/local.properties`. Git ignores that file.

```properties
MAPS_API_KEY=your-key
```

Without a key, Android maps do not load. iOS, web and Linux use OpenStreetMap and need no key.

### Payment backend

Start the Node API in `backend/` so that checkout works (see [backend/README.md](backend/README.md)):

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

The app calls `http://10.0.2.2:4000/api` by default, which reaches your computer from an Android emulator. Override it for a physical device, web or desktop:

```bash
flutter run --dart-define=HMS_API_BASE_URL=http://192.168.1.10:4000/api
```

## Verify

```bash
flutter analyze
flutter test
```

Tests never reach the network. They cover the splash, login and home flow, filters, the home header, onboarding, the add listing flow for each listing type, the map and place search layers, navigation (every route builds) and the typing hint.

To measure scroll smoothness on a real phone (120 Hz budget of about 8 ms per frame):

```bash
flutter drive --profile --no-dds -d <device> --driver=test_driver/perf_driver.dart --target=integration_test/home_scroll_perf_test.dart
```

## Project layout

```text
Frontend-app/
├── lib/
│   ├── main.dart        Entry point and the single library root
│   ├── app/             MaterialApp, theme and routes
│   ├── core/            Brand colors, constants, route names
│   ├── models/          Plain data classes
│   ├── data/            Sample data and the in-memory listing store
│   ├── services/        HTTP client, device services, geocoding
│   ├── repositories/    The only layer that reads data and services
│   ├── viewmodels/      Screen state and logic
│   ├── views/           Screens and reusable widgets
│   └── utils/           Formatting and feedback helpers
├── backend/             Node/Express payment and auth API
├── test/                Widget and unit tests
├── integration_test/    Scroll performance test
└── android/ ios/ web/ linux/   Platform projects
```

The app follows MVVM: View → ViewModel → Repository → Service or data. All of `lib/` is one Dart library split into `part` files; new code must follow that pattern. Read [AGENTS.md](AGENTS.md) for the conventions and the map, performance and security notes.

## Known limitations

- Listings, bookings, saved items and notifications are sample data in memory and are lost on restart. Only the onboarding flag is saved on the device.
- Login and sign up are validated locally and are not wired to the Django API.
- The Node backend keeps users and payments in memory and runs Lenco Pay in mock mode by default.
- The Android release build is signed with the debug key.

## Documentation

- [AGENTS.md](AGENTS.md): architecture, conventions, maps, performance, security.
- [backend/README.md](backend/README.md): the Node payment API.
- [TECHNICAL_DOCUMENTATION.md](TECHNICAL_DOCUMENTATION.md): the original screen-by-screen UI specification.
