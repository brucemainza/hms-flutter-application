# HMS Frontend App

React Native mobile app for the Hostel Management System, built with Expo Router.

## Project Structure

```
app/
├── _layout.jsx              # Root layout with global providers (Auth, Theme, SafeArea)
├── index.jsx                # Welcome/landing screen
├── (auth)/                  # Authentication flow
│   ├── Login.jsx
│   └── PasswordReset.jsx
├── (super_admin)/           # Super admin screens
│   ├── Home.jsx            # Dashboard
│   ├── Applications.jsx    # Manage applications
│   ├── Hostels.jsx         # Browse/manage hostels
│   ├── Analytics.jsx       # Platform metrics
│   └── ...
├── (tenant)/                # Tenant/student screens
│   ├── Home.jsx            # Dashboard
│   ├── Search.jsx          # Find hostels
│   ├── Applications.jsx    # Track applications
│   ├── Payment.jsx         # Payments
│   └── ...
└── Onboarding (Registration)/
    ├── UserRegistrationType.jsx
    ├── Landlord_Registration/
    │   ├── LandlordOnboardingLandingPage.jsx
    │   └── LandlordOnboarding1-4.jsx
    └── Tenant_Registration/
        ├── TenantOnboardingLandingPage.jsx
        └── Tenantonboarding1-5.jsx

components/         # Reusable UI components
contexts/          # React contexts (Auth, Theme)
services/          # API client and utilities
assets/            # Images, icons, fonts
```

## Navigation

- **Expo Router**: File-based routing; folder names in parentheses `(auth)` create route groups without adding path segments.
- **Route Segments**:
  - `/` → Welcome screen
  - `/(auth)/Login` → Login
  - `/(tenant)/Home` → Tenant dashboard
  - `/(super_admin)/Home` → Admin dashboard
  - `/Onboarding (Registration)/UserRegistrationType` → Registration flow

## Key Features

### Global Providers (`_layout.jsx`)
- **AuthProvider**: Manages authentication state across the app
- **ThemeProvider**: Light/dark mode support
- **SafeAreaProvider**: Handles device notches and safe areas
- **Keyboard Handling**: Auto-adjusts for keyboard on iOS
- **Status Bar**: Theme-aware translucent status bar
- **Disabled Animations**: Instant route transitions for consistency

### User Flows
1. **Welcome** → Choose registration type → Onboarding (multi-step) → Dashboard
2. **Login** → Role-based redirect (tenant/admin home)
3. **Tenant**: Search hostels → Apply → Sign contract → Make payment
4. **Admin**: Manage hostels → Review applications → Track analytics

## Development

### Setup
```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Run on specific platform
npx expo start --android
npx expo start --ios
npx expo start --web
```

### Environment
- **Platform**: React Native (Expo)
- **Router**: Expo Router (file-based)
- **State**: Context API
- **Styling**: StyleSheet with theme-aware colors
- **Backend**: Django REST API (see `services/api.js`)

### Code Conventions
- Each screen includes a top-level overview comment explaining its purpose
- Theme colors accessed via `useTheme()` hook
- Navigation via `useRouter()` from Expo Router
- Form validation inline with real-time feedback
- Image uploads handled via `expo-image-picker`

## Theming

Light/dark mode toggle available on welcome screen. Theme colors:
- `colors.background` - Screen background
- `colors.textDark` - Primary text
- `colors.textMuted` - Secondary text
- `colors.primary` - Brand color / CTAs
- `colors.border` - Dividers and borders

Access via:
```jsx
import { useTheme } from '../contexts/ThemeContext';
const { colors, isDarkMode, toggleTheme } = useTheme();
```

## Backend Integration

API client: `services/api.js`
- Token-based auth (JWT)
- Automatic token refresh
- File upload support for profile pics, student IDs, contracts
- Error handling and logging

## Next Steps

- Review individual screen files for implementation details
- Check `contexts/` for auth and theme logic
- See `components/` for reusable UI elements
- Explore `services/api.js` for backend endpoints
