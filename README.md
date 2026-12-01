# Hostel Management System (HMS)

Hostel Management System (HMS) is a multi-client accommodation management platform for privately owned student hostels. It provides a Django REST API, a Flutter mobile application, and React/Vite web applications for landlords, administrators, and student tenants.

> **Project status:** Active prototype / MVP. This repository contains working development flows, but it is not production-ready. The specification document describes the target product; this README records the current implementation boundary.

## Contents

- [Product scope](#product-scope)
- [Repository structure](#repository-structure)
- [Current implementation status](#current-implementation-status)
- [Technology stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Backend setup](#backend-setup)
- [Mobile app setup](#mobile-app-setup)
- [Web app setup](#web-app-setup)
- [API and development URLs](#api-and-development-urls)
- [Configuration](#configuration)
- [Testing and quality checks](#testing-and-quality-checks)
- [Known limitations and unfinished work](#known-limitations-and-unfinished-work)
- [Production readiness](#production-readiness)
- [Contributing](#contributing)

## Product scope

HMS is intended to support the complete accommodation lifecycle:

- Landlord and administrator hostel operations
- Student registration, profiles, and authentication
- Hostel discovery and applications
- Block-level availability tracking
- Contract creation, signing, download, and payment-related workflows
- Tenant damage reporting and landlord resolution workflows
- Payment initiation, verification, history, and financial reporting
- Notifications and operational communication

The product requirements and target business goals are defined in the supplied Hostel Management System Specification Document. The implementation is currently an MVP subset of that target scope.

## Repository structure

```text
HMS/
├── Backend/                 Django REST API and SQLite development database
│   ├── HMS/                 Django project configuration and URL routing
│   ├── onboard/             Users, registration, profiles, hostel blocks, auth
│   ├── apply/               Applications, contracts, payments, notifications
│   ├── reports/             Damage reports
│   ├── media/               Uploaded development media
│   ├── manage.py
│   └── Pipfile
├── mobile-application/          Flutter mobile application
├── frontend-web/            React/Vite web client
├── backup_all.json          Project data backup
└── backup_all_fixed.json    Backend data backup
```

There is no single workspace-level package manager. Install backend and client dependencies in their respective directories.

## Current implementation status

### Implemented or substantially implemented

- Custom Django user model using email authentication, with student and SuperAdmin roles.
- Tenant and landlord registration, login, JWT access/refresh tokens, logout, password change, password reset, and current-user/profile endpoints.
- Hostel block creation, listing, detail views, landlord-owned block views, images/metadata, location, gender policy, rules, features, caretaker details, and block-level bedspace counts.
- Student applications to hostel blocks with review, offer, accept, cancel, expiry, rejection, and payment-related lifecycle states.
- Contract templates and contract instances, applicant signatures, generated/downloadable signed documents, finalization, and contract payment workflow endpoints.
- Tenant damage report submission and listing.
- Landlord damage report listing, notes, start-fix, resolve, and deletion of resolved reports.
- Notification list, unread-count, and mark-read endpoints in the application API.
- Payment initiation, webhook, verification, development simulation, tenant payment history, landlord payment history, and financial report endpoints.
- Swagger and ReDoc API documentation routes.
- Flutter mobile UI for authentication, property discovery and listing, booking and payment, and a services market (mostly on sample data; not yet connected to the Django API).
- Vite web client implementations with production build and lint scripts.

### Partial or MVP-only implementation

- **Occupancy:** availability is tracked at the hostel-block level with `total_bedspaces` and `available_bedspaces`. The specification's individual Room and Bedspace entities are not active in the current MVP.
- **Applications:** applicants apply to a block first. A specific room/bedspace is not automatically assigned by the API; the code documents manual caretaker assignment as the current approach.
- **Contracts:** contract workflows exist, but automatic room/bedspace assignment after finalization is disabled until Room/Bedspace models are restored.
- **Payments:** endpoint and service flows exist, including a development simulation route, but a real payment provider must be configured and verified before production use.
- **Notifications:** in-app notification endpoints exist, while background delivery, SMS/email delivery, and complete event-driven notification coverage are not yet production integrations.
- **Web clients:** both Vite projects are present and may represent different stages of the web UI. Confirm the intended client with the team before deploying one as the canonical web frontend.

### Not yet delivered to the specification level

- Individual room and bedspace CRUD, occupancy records, and reliable student-to-bedspace relationships.
- Automated, transactional bedspace assignment and prevention of double allocation.
- Full multi-location operational model and horizontal production scaling.
- Verified 99.9% uptime, nightly backups, disaster recovery, and a tested recovery plan.
- Demonstrated support for 500 concurrent users and a measured under-two-second page-load target.
- The specification's target of at least 80% automated test coverage.
- Production TLS, secret management, observability, deployment automation, and security review.
- Complete real-time alerts through configured email/SMS/mobile channels.

## Technology stack

### Backend

- Python 3.13 target from `Backend/Pipfile`
- Django 5.2
- Django REST Framework
- Simple JWT authentication
- SQLite for current development
- `django-filter`, `drf-yasg`, CORS headers, Pillow, ReportLab, Requests

### Clients

- Flutter (Material 3) for mobile
- React 19, Vite, Tailwind CSS, React Router, Lucide, and related UI libraries for web
- Axios (web) and the Dart `http` package (mobile) for API communication

## Prerequisites

Install the following before setup:

- Python 3.13 or a compatible Python version and `venv`
- Node.js compatible with the installed Vite toolchain and npm
- Flutter SDK (Dart 3.12 or later) for the mobile app
- Android Studio/emulator or a physical Android device for mobile testing (iOS requires macOS and Xcode)

The backend dependencies are listed in [Backend/requirements.txt](Backend/requirements.txt). The root `Pipfile` is empty; `Backend/Pipfile` is retained as legacy metadata and is not required for the setup below.

## Backend setup

From the repository root, create and activate a virtual environment before starting the backend:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install -r Backend/requirements.txt
cd Backend
python manage.py migrate
python manage.py check
python manage.py runserver 127.0.0.1:8000
```

On subsequent runs, activate the existing environment before starting Django:

```bash
source .venv/bin/activate
cd Backend
python manage.py check
python manage.py runserver 127.0.0.1:8000
```

The API is then available at `http://127.0.0.1:8000/`.

Create a local administrator for Django admin access when needed:

```bash
cd Backend
python manage.py createsuperuser
```

The development database is `Backend/db.sqlite3`. Do not treat it as a production database or place production data in the repository.

## Mobile app setup

The mobile app is written in Flutter and follows MVVM (see [mobile-application/AGENTS.md](mobile-application/AGENTS.md)). It needs a Flutter SDK with Dart 3.12 or later.

```bash
cd mobile-application
flutter pub get
flutter run
```

The app lists boarding houses, houses for rent and houses for sale. Rentals are paid by mobile money (simulated for now); sales are contact only. Listing locations are chosen on a map: Google Maps on Android, OpenStreetMap on iOS and web. Place search uses the free OpenStreetMap Nominatim service. For Google Maps on Android, put `MAPS_API_KEY=your-key` in `mobile-application/android/local.properties`; git ignores that file.

Most screens currently use sample data and local validation; the app is not yet connected to the Django API. Its mobile money checkout calls the small Node backend in `mobile-application/backend/`, which runs in mock mode by default:

```bash
cd mobile-application/backend
cp .env.example .env
npm install
npm run dev
```

The default API URL is `http://10.0.2.2:4000/api` (Android emulator). Override it for web or a physical device:

```bash
flutter run --dart-define=HMS_API_BASE_URL=http://192.168.1.10:4000/api
```

Quality checks:

```bash
flutter analyze
flutter test
```

## Web app setup

Two Vite applications are included. `frontend-web-2.0` is the newer implementation; `frontend-web` is an alternate implementation and should be treated as a separate client.

Run the newer web client:

```bash
cd frontend-web-2.0
npm install
npm run dev
```

Run the alternate web client instead:

```bash
cd frontend-web
npm install
npm run dev
```

Both clients support:

```bash
npm run build
npm run lint
npm run preview
```

The Vite development server normally starts on `http://localhost:5173`. Check the terminal output if that port is already in use.

## API and development URLs

With the backend running on port 8000:

| Area | URL |
| --- | --- |
| Django admin | `http://127.0.0.1:8000/admin/` |
| Swagger UI | `http://127.0.0.1:8000/swagger/` |
| ReDoc | `http://127.0.0.1:8000/redoc/` |
| Token obtain | `POST /api/token/` |
| Token refresh | `POST /api/token/refresh/` |
| Current user | `GET /api/me/` |
| Hostel blocks | `/api/api/hostel_blocks/` or the corresponding included API route |
| Applications | `/apply/apply/`, `/apply/my-applications/` |
| Contracts | `/apply/contracts/...` |
| Payments | `/apply/api/payments/...` |
| Damage reports | `/reports/api/damage-reports/...` |

Some routes are included under both `/api/` and the app-specific prefixes. Swagger/ReDoc is the authoritative way to inspect the exact current route list and request schemas.

All DRF endpoints default to authenticated access unless a view explicitly permits public access. Send the JWT access token as:

```http
Authorization: Bearer <access-token>
```

## Configuration

Create or review `Backend/.env` locally. Never commit secrets, API keys, webhook secrets, or production credentials.

Supported settings include:

```dotenv
AI_API_KEY=
AI_ENABLED=false
PAYMENT_GATEWAY_API_KEY=
PAYMENT_GATEWAY_SECRET=
PAYMENT_GATEWAY_URL=https://api.paymentgateway.com
PAYMENT_WEBHOOK_SECRET=
BASE_URL=http://127.0.0.1:8000
FRONTEND_URL=http://localhost:5173
```

The current settings file contains development defaults, including `DEBUG=True`, SQLite, a local email backend, and a development secret key. Override these before any deployment. Add the web or device origin you use to the backend CORS configuration as required.

## Testing and quality checks

Backend checks:

```bash
cd Backend
python manage.py check
python manage.py test
```

Client checks:

```bash
cd frontend-web-2.0
npm run lint
npm run build
```

Run the equivalent commands in `frontend-web` for the alternate web client.

## Known limitations and unfinished work

The following items should be resolved before calling HMS production-ready:

1. Restore and migrate the Room and Bedspace domain models, serializers, permissions, routes, and tests.
2. Replace manual caretaker assignment with atomic, transaction-safe allocation and double-booking protection.
3. Configure and integration-test the real payment provider, webhook signature validation, idempotency, reconciliation, and refunds.
4. Implement reliable email/SMS/push notification delivery and background jobs.
5. Move secrets and environment-specific settings out of source control; rotate any credentials that have ever been stored in local environment files.
6. Replace SQLite and the local email backend for production deployment.
7. Add deployment configuration, TLS, backups, monitoring, audit logging, rate limiting, and incident recovery procedures.
8. Expand automated tests and measure coverage against the specification's 80% target.
9. Reconcile duplicate/legacy routes and select one canonical web client.
10. Resolve specification inconsistencies, including the duplicate FR12/FR13 damage-report requirement and repeated QR4 quality identifier.

## Production readiness

This repository is suitable for local development, API exploration, and MVP demonstrations. It is not a production deployment recipe. Before deployment, complete the Django deployment checklist, set `DEBUG=False`, use a strong environment-provided `SECRET_KEY`, configure `ALLOWED_HOSTS`, enforce HTTPS and secure cookies, protect media and admin access, use a managed database, and run migrations and backups through a controlled release process.

## Contributing

1. Create a focused branch for the change.
2. Keep backend and client changes scoped to the owning application.
3. Add or update tests for behavior changes.
4. Run Django checks/tests and the relevant web lint/build commands.
5. Document new environment variables, endpoints, and known limitations.
6. Open a pull request describing the user-facing behavior and validation performed.

## License

No license file is currently included in this repository. Add the project's approved license before distributing HMS outside the development team.
