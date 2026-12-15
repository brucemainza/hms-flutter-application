# Build configuration

Pass one of these files to every `flutter run` and `flutter build`:

```bash
flutter run --dart-define-from-file=config/dev.json        # Android emulator
flutter run -d chrome --dart-define-from-file=config/dev_web.json
flutter build appbundle --dart-define-from-file=config/prod.json
```

| Key | Meaning |
| --- | --- |
| `HMS_ENV` | `dev`, `staging` or `prod`. |
| `HMS_API_BASE_URL` | The HMS API, ending in `/api`, with no trailing slash. |
| `HMS_FLAG_CARD_PAYMENTS` | Simulated card payments. Off in prod. |
| `HMS_FLAG_MARKET` | The services Market (sample data). Off in prod. |
| `HMS_FLAG_DEV_TOOLS` | Developer screens such as the Lenco test page. Off in prod. |

`lib/core/config/app_config.dart` reads these values. A prod build refuses
to start if the API is not `https` or a demo feature is on.

**Before the first release:** replace the placeholder `api.hms.invalid` in
`prod.json` with the real API address.
