# Buniyaad Setu — Project Notes

## Structure
- `BuniyaadSetu/` — .NET 8 Web API (backend), port 5000
- `buniyaad-setu-web/` — React + Vite + Tailwind PWA, port 3000
- `buniyaad-setu-web/android/` — Capacitor Android project (generated)
- `DatabaseSchema.sql` — DB schema + stored procedures (DB: BuniyaadSetu on `(localdb)\MSSQLLocalDB`)

## Run (dev)
- Backend: `dotnet run --project BuniyaadSetu --urls http://0.0.0.0:5000`
- Frontend: `cd buniyaad-setu-web; npm run dev -- --host` → http://192.168.1.14:3000
- Node is via fnm: `C:\Users\Rishabh\AppData\Roaming\fnm\node-versions\v26.14.0\installation`
- Java: `C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot`; Android SDK: `E:\Android\Sdk`

## Build APK
```
cd buniyaad-setu-web
npm run build
npx cap sync android
cd android; .\gradlew.bat assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```
APK API host is hardcoded to `192.168.1.14:5000` for native builds (see api.ts, VITE_API_HOST override).

## Notes
- OTP: in-memory store; SMS via Msg91 when `Sms:AuthKey` set in appsettings.json. Dev returns `devOtp`.
- Photo uploads: `POST /api/upload/photo` → `wwwroot/uploads/`, served via UseStaticFiles.
- DB SPs live in DB; update both DB and DatabaseSchema.sql when changing.
