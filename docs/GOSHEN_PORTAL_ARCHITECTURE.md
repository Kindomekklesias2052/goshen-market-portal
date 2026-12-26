# Goshen Christian Commerce & Stewardship Portal — Official System & Functional Architecture

## 1. Core Identity & Technical Foundation (Pillar 8 — Bezalel Anointing)
- **Local-First Progressive Web App (PWA) & Android App:** Engineered to operate seamlessly both online and offline during power or internet blackouts using a 3-Layer stack:
  - **Layer 1 (Service Worker):** Caches the application shell and static assets offline with `skipWaiting` + `clientsClaim` for immediate updates; holds zero private user records.
  - **Layer 2 (Local Database):** 3-Zone IndexedDB device vault (`localDb.ts`, `operationsStore.ts`) where the user's device holds the primary authoritative copy of personal records, paired with **automatic rolling AES-256-GCM encrypted backups** (`autoBackup.ts`) + **Google Drive `appDataFolder` mirroring** when signed in.
  - **Layer 3 (Cloud Firestore Sync Engine):** Live Firebase Firestore (`eur3`, `firestoreSync.ts`) guarded by fail-closed `firestore.rules` syncing active `listings`, `revocations`, `houses`, `fellowship_groups`, Zone 2 `orders`, zero-usury immutable `chama_entries`, referral `office_tickets`, and hash-only `audit_chain` entries.
- **Native Android Packaging:** Wrapped via **Capacitor 9** (`app.goshenmarket.portal`) with custom crown-and-wheat adaptive icons and automated **GitHub Actions** cloud APK builds (Node 24 + Java 21 in `.github/workflows/build-android-apk.yml`).
- **Zero-Surveillance Mandate ("Soul Protection"):** Zero third-party ad trackers, zero behavioral profiling, zero manipulative dark patterns, and zero monetization or resale of community data. Designed for unlinkable Zero-Knowledge Proof (ZKP) membership/eligibility credentials (Poseidon hashes + Baby JubJub signatures in two-circuit Groth16 proofs).
- **7 Rainbow Themes & Global Localization:** 7 Rainbow Color themes (`rainbow-red` through `rainbow-violet`, carrying behind-the-scenes *Isaiah 11:2* Seven Spirits of the LORD and *Revelation 5:12* Seven Virtues of the Lamb metadata), 4 local zero-tracking language packs (English, Kiswahili, Français, Español), 7 multi-currency converters (USD, KES, UGX, NGN, ZAR, GBP, EUR), and 6 Regional Chapters (Global Federated Hub, East Africa, West Africa, Southern Africa, North America, Europe & Diaspora).
- **In-App Concierge & Media Vault ("Ask Goshen Guide"):** Zero-tracking assistant (`GoshenConciergeBot.tsx`) featuring 4 step-by-step form-filling wizards, local `getUserMedia` camera capture (`MediaCaptureModal.tsx`), canvas image compression, and SHA-256 sealing for licenses, permits, and certificates (`shopMedia.ts`).

---

## 2. Marketplace-First Navigation & Ultra-Clean Home Face
- **Single Sleek Top Bar:** Only **`Menu` | Logo | Search | Basket** appear at the top so the face of the app opens immediately to pictures and offerings.
- **Slide-In Left Pop-Out Navigation Drawer:** Auto-closes on every navigation tap and neatly houses:
  - **Account:** Google Sign-In / Sign Out (Firebase Auth)
  - **Marketplace:** Marketplace, My Shop Cockpit, Orders & Barter, Harvest & Events
  - **Community & Governance:** Requests & Referrals, Talents & Workshops, Houses, Ekklesia & Co-ops, Academy & Certify, Our Declaration, Seller Gate, QR Verifier, 8 Pillars, Rules, Terms & Privacy
  - **Operations:** Chama Ledger, Courier Dispatch, Plans & Receipts
  - **Administration:** Steward Admin (owner-locked)
  - **Preferences:** 7 Rainbow Theme picker, Regional Chapter, Language, Currency, Auto-Backup manager, Desktop/Phone `412px` preview toggle, and Online/Offline status.
- **Pictures-First Marketplace (`MarketplaceView.tsx`):** Opens straight into 4 one-tap visual category tiles (*Food & Grain*, *Solar & Housing*, *Wellness*, *Tech & Edu*), dynamic rotating highlights, the quick-scroll business directory, product/service cards, and buying requests—keeping long explanations inside dedicated pages, lessons, and item descriptions.

---

## 3. 9-Module Encrypted Prequalification Academy & Certification (`Academy & Certify`)
- **Anti-Shortcut Sequential Curriculum:** AES-256-GCM encrypted lesson & credential payloads (`academyCrypto.ts`), SHA-256 sequential unlock seals, minimum study timers, comprehension checkpoints, EN/SW/FR/ES translations, and local TTS narration (`speechSynthesis`).
- **Three Certification Tracks:** Track A (Covenant Member & Co-op/Chama), Track B (Consecrated Product & Service Provider — required gate before live storefront publishing), and Track C (Local House Steward & Peer Standards Inspector), with ≥85% exams and 100% Zero-Usury/Safeguarding mastery.
- **Printable Certificates & QR Seals:** Renders Certificate Templates 1 & 2 alongside Ed25519 offline-verifiable QR credentials.

---

## 4. Consecrated Seller Onboarding Gate (`Seller Gate` — Spiritual Legislation)
- **Courts of Heaven Administrative Clearance ("Heaven's Paperwork"):** Mandatory 4-step spiritual alignment before publishing any storefront or offering:
  1. Corporate & Bloodline Repentance before the Righteous Judge through Yeshua's advocacy.
  2. Judicial Dismantling of Mammon Covenants, Bloodline/Territorial Altars, and the Three Matrices of Bondage.
  3. Securing Spiritual Permits, Title Deeds & Written Heart-Mandate for the enterprise.
  4. Enacting Decrees of Co-Ownership, Co-Inheritance & Co-Rulership with Christ.
- **Relational & Covenant Gatekeeping:** Requires a Track B Academy credential, Local House Voucher Code, Dual Quality Guarantee & Provider Rules Charter signatures, and a voluntary Joseph Storehouse Firstfruits % allocation.
- **Zone 1 Privacy Boundary:** Personal prayers and decrees remain strictly in Zone 1 (Device-Only Private Vault), anchored only by a SHA-256 commitment hash.

---

## 5. Cryptographic Offline QR Trust & WORM Audit Studio (`QR Verifier`)
- **Compact Offline-Verifiable QR Tokens (<550 chars):** Signed with **Ed25519** digital signatures inside ZLIB-compressed **COSE/CBOR + Base45** envelopes carrying `nbf` and `exp` timestamps.
- **Peer-Inspected Quality Seals:** `[Certified Organic / Non-GMO]`, `[Pharmakeia-Free Wellness]`, `[Off-Grid Verified]`, and `[Bezalel Tech Verified]`.
- **Live Scanner, Sticker Sheets & Instant Revocation:** Verifiable offline against `/.well-known/jwks.json` and live Firestore `revocations`; generates printable 6-up QR batch sticker sheets.
- **SHA-256 WORM Audit Chain:** Append-only hash log storing only cryptographic event digests (zero raw PII).

---

## 6. Non-Custodial Basket, Sovereign Logistics & 6 Daily Operations Views
- **Pillar 7 Non-Custodial Settlement (Genesis 47 Guardrail):** Supports P2P Direct Settlement, Direct Commodity Barter, 0% Covenant Trust Clearing, and Local House Mutual Credit.
- **Pillar 6 Sovereign Logistics & Diaspora Delivery:** Independent Christian courier corridors, Local House pickup hubs, and Diaspora "Bless Family / Ekklesia Back Home" dispatch with House-Head QR receipt confirmation.
- **6 Daily Operations Workspaces (`operationsStore.ts`):**
  1. *My Shop Cockpit* (`MerchantShopCockpitView.tsx`)
  2. *Orders & Barter* (`MemberBarterDashboardView.tsx`)
  3. *Chama Ledger* (`ChamaInvestmentLedgerView.tsx` — zero-usury invariant)
  4. *Courier Dispatch* (`SovereignCourierDispatchView.tsx`)
  5. *Harvest & Events* (`HarvestEventsTestimoniesView.tsx`)
  6. *Plans & Receipts* (`StewardshipPlansReceiptsView.tsx`)

---

## 7. Houses, Ekklesias, Co-ops & Restorative Conciliation (`Houses, Ekklesia & Co-ops`)
- **Relational Commonwealth Directory:** Connects 5–15 person Local Houses, Ekklesias, Ministry Services, Christian Gatherings, Acts 2–4 Welfare Groups, Zero-Usury Table Banking (Chamas), and Covenant Investment Circles.
- **3-Stage Matthew 18:15–17 Conciliation Engine:** Private one-on-one → impartial mature witness → House & Covenant Leadership restitution.
- **Immediate Safeguarding Bypass:** Immediately overrides conciliation for fraud, coercive control, manipulation, imminent danger, or abuse—isolating evidence and escalating to civil authorities.

---

## 8. Owner-Locked Steward Admin Console (`Steward Admin`)
- **Owner Account Gate:** Locked exclusively to verified owner Google account `k.mwangi012@gmail.com` (rejecting other Google accounts), with an expandable offline local PIN fallback when internet is unavailable.
- **4 Executive Command Tabs:**
  1. **Accounts:** Hold, Suspend, Reinstate, Delete, and Assisted Registration for non-tech-savvy members.
  2. **Certificates:** Direct Ed25519 QR graduation certificate granting for physical/live-online class attendees.
  3. **Moderation & Safeguarding:** Listings moderation, instant QR key revocation, visitor referral tickets, and Safeguarding escalation desk.
  4. **Joseph Storehouse, Income & Themes:** Private storm-house reserves, zero-stigma 50%/100% household welfare vouchers (Matthew 6:3–4), sustainability simulator, and the private 7-Rainbow (*Isaiah 11:2* / *Revelation 5:12*) matrix.

---

## 9. Three-Document Governance Suite (`Rules, Terms & Privacy`)
- **Document 1 — Provider Rules & Quality Standards Charter (Areas 1–5)**
- **Document 2 — Platform Terms & Conditions (Areas 6–10)**
- **Document 3 — Privacy & Soul-Protection Policy (Areas 11–15)** incl. the 3-Zone Data Classification Matrix
- **Leadership Finalization Register:** Tracks 14 `[TBD]` thresholds for leadership sign-off and `.md` charter export.
