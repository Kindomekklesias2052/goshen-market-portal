# Project Status: Goshen Christian Commerce & Stewardship Portal
**Last Updated:** 2026-12-26

## Current Objective
- **All 3 structural upgrades completed locally:** Quick repo/doc cleanup, full Firestore rules + sync alignment & expansion (`listings`, `revocations`, `houses`, `fellowship_groups`, `orders`, `chama_entries`, `office_tickets`, `audit_chain`), and WebP image optimization cutting the PWA precache nearly in half (**5.52 MB → 2.98 MB**).

## Recently Completed
- **Quick Cleanup & Docs:**
  - Added `.firebase` and `tsconfig.tsbuildinfo` to [.gitignore](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/.gitignore).
  - Removed leftover Marketplace copy & outdated comment in [MarketplaceView.tsx](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/src/components/MarketplaceView.tsx) and trimmed subtitle clutter in [DynamicDiscoveryFeed.tsx](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/src/components/DynamicDiscoveryFeed.tsx).
  - Fully refreshed [GOSHEN_PORTAL_ARCHITECTURE.md](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/docs/GOSHEN_PORTAL_ARCHITECTURE.md) (single top bar + left drawer, 7 Rainbow themes, owner-locked Steward Admin, 9-Module Academy, 6 Operations views, Firestore sync, Drive auto-backup, and Capacitor Android CI).
- **Firestore Rules & Real-Time Sync Expansion:**
  - [firestore.rules](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/firestore.rules) updated via `firestore-rules-author` and validated (`OK: No errors detected.`): added `houses` and `fellowship_groups`, extended optional metadata fields on `listings`, `orders`, and `chama_entries`, and preserved all fail-closed invariants (`stewardAdmin` custom claim, `usuryRate == 0`, immutable WORM `audit_chain`).
  - [firestoreSync.ts](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/src/storage/firestoreSync.ts) rewritten to fix 3 schema mismatches (`listings`, `office_tickets`, `revocations`) and add live sync for `houses`, `fellowship_groups`, Zone 2 `orders` (`buyerUid`), and Zone 2 `chama_entries` (`recordedByUid`), wired into [App.tsx](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/src/App.tsx).
- **WebP Mobile Speed Optimization:**
  - Converted all 4 `public/images/*.jpg` assets to WebP (`max 960px`, quality `78`): **`2,848.2 KB` → `298.6 KB` (`89.5%` smaller)**; updated [MarketplaceView.tsx](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/src/components/MarketplaceView.tsx), [firestoreSync.ts](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/src/storage/firestoreSync.ts), and [vite.config.ts](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/goshen-portal/vite.config.ts) (`webp` precache).
  - Removed superseded `.jpg` files; PWA precache dropped from **`5,521.45 KiB` → `2,977.08 KiB`**.
- **Verified Build:** `tsc -b` (`0` errors), Vitest (`6/6` passed), `vite build` (`45` entries / `2,977.08 KiB`), `capacitor sync android` (`EXIT:0`).

## Open Issues / Notes
- **Deploy & Push Pending:** New `firestore.rules`, Hosting build, and GitHub push have not yet been deployed/pushed from the local machine.
- **Note on `chama_entries` & `stewardAdmin` Claims:** `firestore.rules` intentionally keeps `chama_entries` create and `isStewardAdmin()` gated on Firebase Auth custom claims (`houseName`, `stewardAdmin == true`); a Firebase Admin SDK script/Cloud Function is still needed to mint those claims for production multi-user writes.
- **Future Maintainability:** 5 large files (`App.tsx`, `PrequalificationAcademyView.tsx`, `StewardshipAdminView.tsx`, `GoshenConciergeBot.tsx`, `MarketplaceView.tsx`) can be split incrementally if needed later. `boardPosts`, `talentPitches`, and `workshops` remain local-only for now.

## Next Exact Step
- Deploy updated `firestore.rules` + `hosting` to Firebase and push to `origin/main` so GitHub Actions builds the leaner WebP + expanded-sync `app-debug.apk`.
