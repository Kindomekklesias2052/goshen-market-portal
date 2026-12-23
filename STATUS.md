# Project Status: Goshen Christian Commerce & Stewardship Portal
**Last Updated:** 2026-12-23

## Current Objective
- **Live Web App** on Firebase Hosting (`https://goshen-market-portal.web.app`) + **Cloud Firestore (`eur3`)** + **Google Sign-In & Auto Drive Backup** + **Capacitor Android (`android/`)** + **GitHub Actions APK workflow** are all ready.

## Recently Completed
- `.github/workflows/build-android-apk.yml`: Added free GitHub Actions cloud build workflow (Node 22 + Java 21 + `npm run build` + `npx cap sync android` + `./gradlew assembleDebug`) uploading `goshen-market-debug-apk` artifact on every push to `main`/`master` or manual dispatch.
- `.gitignore`: Added clean ignore rules for `node_modules`, `dist`, `.env`, and Android build caches.
- `src/storage/firestoreSync.ts` & `src/App.tsx`: Real-time Firestore multi-device sync (`onSnapshot` for active listings & QR revocations + non-blocking writes).
- `capacitor.config.ts` & `android/`: Native Android project generated and synced (`app.goshenmarket.portal`).

## Open Issues / Blockers
- No `.git` repository initialized yet in `C:\Users\LENOVO\.gemini\antigravity\scratch\goshen-portal`.

## Next Exact Step
- Initialize Git, connect/create a GitHub repository, and push so GitHub Actions builds your downloadable `goshen-market-debug-apk`.
