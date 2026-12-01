# TEST_READY: SWEEPR Cleaner E2E Verification Suite

**Status**: VERIFIED GREEN — ALL SUITES PASSING (M8 Phase 2 Tier-5 Hardening Round 2 Complete)  
**Author**: E2E Test Writer (`teamwork_test_writer_e2e_3`) · Updated by M8 Phase 2 Tier-5 Worker  
**Timestamp**: 2026-12-01T14:29:00Z  
**Test Framework**: Node.js Test Runner (`node:test`, `node:assert/strict`) via `tsx`

---

## 1. Quick Start / Test Runner Invocations

### Run Complete E2E Acceptance Suite (`server/test/e2e-*.test.ts`)
```bash
cd server
npm run test:e2e
```

### Run Competitive Baseline & M1–M7 Remediation Suites Directly
```bash
cd server

# Baseline Regression Suite (100% PASS on current codebase)
npx tsx --test test/e2e-competitive-baseline.test.ts

# M1–M7 Acceptance Gates (Tiers 1–4)
npx tsx --test test/e2e-competitive-remediation.test.ts
```

### Run Pre-Existing E2E Suites Individually
```bash
cd server
npx tsx --test test/e2e-seo-hygiene.test.ts
npx tsx --test test/e2e-distribution-packaging.test.ts
npx tsx --test test/e2e-crm-changelog.test.ts
npx tsx --test test/e2e-p0-verification.test.ts
npx tsx --test test/e2e-p2-p3-acceptance.test.ts
```

### Run TypeScript Typecheck & Full Server Regression Suite
```bash
cd server
npm run typecheck
npm test
```

---

## 2. Complete E2E Suite Inventory

| File Path | Description | Tests | Current Status |
| :--- | :--- | :---: | :---: |
| `server/test/e2e-competitive-baseline.test.ts` | **[NEW]** Fast (`~4-15s`) baseline regression across Tiers 1–4 for `#3`, `#5`, `#8/#10/#12/#18`, `#9`, `#14/#15/#21/#23`, and `#20` Phase 1. | 22 | **22 PASS, 0 FAIL** |
| `server/test/e2e-competitive-remediation.test.ts` | **[NEW]** Hardened opaque-box Tier 1–4 acceptance gates for Milestones `M1`–`M7` (`TC-M1-*` .. `TC-M7-*`). | 74 | **74 PASS, 0 FAIL** |
| `server/test/e2e-seo-hygiene.test.ts` | Technical SEO, dual sitemap parity, localized `noindex`, 301 redirects, guide `subLocations`, attribution badge, `Organization` `sameAs`, locked titles. | 29 | **29 PASS, 0 FAIL** |
| `server/test/e2e-distribution-packaging.test.ts` | Winget manifests, Chocolatey package, SHA-256 & Authenticode parity, 6 Tier-1 portals, AlternativeTo, read-only PowerShell scripts, GSC plan. | 32 | **32 PASS, 0 FAIL** |
| `server/test/e2e-crm-changelog.test.ts` | Local `sweepr.db` and central `sweepr-crm.db` `seo_changelog` schemas, Basic Auth REST API, 5-project seeding, sync bridge, `SEO_CHANGELOG.md` parity. | 13 | **13 PASS, 0 FAIL** |
| `server/test/e2e-p0-verification.test.ts` | 30-currency catalog & DOM, Free tier, add-on gates, conversion offer, consent/experiments, iOS WebClip `.mobileconfig`, UA routing (incl. ChromeOS picker & M4 Linux parity). | 56 | **56 PASS, 0 FAIL** |
| `server/test/e2e-p2-p3-acceptance.test.ts` | Real screenshots, Top-25 proofs, `safety.rs` boundaries, `6.76 MB`/IV branding, JSON-LD, `llms.txt`, `/about`, `/refund`, `pad.xml`. | 60 | **60 PASS, 0 FAIL** |
| **Total Automated E2E Tests** | **7 `e2e-*.test.ts` Suites (Tiers 1–4, 46 `node:test` suites)** | **286** | **286 PASS, 0 FAIL** |

*(Full server regression `npm test` across all `26` `server/test/*.test.ts` files: **644 PASS, 0 FAIL** across `77` suites; `app/tests/tier5-ui-guards.test.mjs`: **22 PASS, 0 FAIL**; `cargo test --lib`: **137 passed, 0 failed, 1 ignored**.)*

---

## 3. Tier 1–4 Coverage Breakdown by Competitive Feature Group

*(Baseline + Remediation = **38 Tier 1**, **38 Tier 2**, **11 Tier 3**, **9 Tier 4** = **96 new tests** across all 7 feature areas.)*

### Feature 1 (`M1`, `#3`): Commercial Pricing, SKUs, TCO & 30-Day Refund Parity
- **Baseline (`e2e-competitive-baseline.test.ts`)**: `TC-BL-T1-01..03`, `TC-BL-T2-01..02`, `TC-BL-T3-01`, `TC-BL-T4-01` (30 currencies, GBP/US/DE/JP/SE localization, `/pricing`/`/order`/`/refund`/`/terms`, `ActivateModal.svelte`, `/v1/conversion/offer`, consumer activation + QR pairing).
- **Remediation Gates (`e2e-competitive-remediation.test.ts`, 13 tests — currently `13 PASS, 0 FAIL`)**:
  - **Tier 1**: `TC-M1-T1-01` (Flat Renewal / No 5× Price Spike & 2/3-yr TCO — **PASS**), `TC-M1-T1-02` (`WELCOME20` visibility across `/pricing`, `/order`, `ActivateModal.svelte` — **PASS**), `TC-M1-T1-03` (`solo_annual` & `lifetime` in `/api/pricing` & `/api/checkout-config` — **PASS**), `TC-M1-T1-04` (`/api/create-subscription` & `/v1/checkout` for `solo_annual` & `lifetime` — **PASS**), `TC-M1-T1-05` (30-day Annual/6-Mo vs 14-day Monthly refund parity across `/pricing`, `/order`, `/refund`, `/terms`, `ActivateModal.svelte` `$derived` `{activeRefundDays}-Day`, and `/api/checkout-config` — **PASS**).
  - **Tier 2**: `TC-M1-T2-01` (`solo_annual` 1-device cap & `403 device_limit` — **PASS**), `TC-M1-T2-02` (30-currency minor-unit invariants for `solo_annual` & `lifetime` — **PASS**), `TC-M1-T2-03` (`lifetime` one-time payment mode, non-recurring — **PASS**), `TC-M1-T2-04` (clause-aware negative 14-day Annual/6-Mo guarantee check — **PASS**), `TC-M1-T2-05` (TCO comparison `NaN`/savings invariants — **PASS**), `TC-M1-T2-06` (`WELCOME20` 20% discount checkout calculation on lifetime & annual — **PASS**).
  - **Tier 3**: `TC-M1-T3-01` (`pricing.ts` ↔ `/api/checkout-config` ↔ `/order` ↔ checkout parity in USD/JPY — **PASS**).
  - **Tier 4**: `TC-M1-T4-01` (Skeptical switcher buyer journey `/vs/ccleaner -> /trust -> /pricing -> /order -> /refund` — **PASS**).

### Feature 2 (`M2`, `#4`): Native iOS App Store Readiness (`mobile/ios/`)
- **Remediation Gates (`e2e-competitive-remediation.test.ts`, 10 tests — currently `10 PASS, 0 FAIL`)**:
  - **Tier 1**: `TC-M2-T1-01` (required iOS App Store artifacts), `TC-M2-T1-02` (`PrivacyInfo.xcprivacy` `NSPrivacyTracking=false` & API reasons), `TC-M2-T1-03` (`ExportOptions.plist`), `TC-M2-T1-04` (`Secrets.xcconfig.example` + `.gitignore` `*Secrets*.xcconfig`).
  - **Tier 2**: `TC-M2-T2-01` (zero committed real RevenueCat/Stripe/PEM secrets), `TC-M2-T2-02` (`verify-ios-release.sh` LF & safety), `TC-M2-T2-03` (`ios-release.yml` step/job-scoped secret-gated archive/TestFlight), `TC-M2-T2-04` (`PrivacyInfo.xcprivacy` required reason codes).
  - **Tier 3**: `TC-M2-T3-01` (`project.yml` ↔ `ExportOptions.plist` ↔ `Sweepr.entitlements` ↔ `SweeprApp.swift` bundle ID & key wiring).
  - **Tier 4**: `TC-M2-T4-01` (End-to-end iOS App Store & TestFlight pipeline audit).

### Feature 3 (`M3`, `#5`): Trust, `/trust` Route, VirusTotal Links, Directories & Signing Readiness
- **Baseline (`e2e-competitive-baseline.test.ts`)**: `TC-BL-T1-04..05`, `TC-BL-T2-03` (strict 3-binary `exe`/`msi`/`dmg` on-disk parity), `TC-BL-T3-02`, `TC-BL-T4-02` (`/about` UK address & SSL.com thumbprint, `DEFAULT_PUBKEY_B64`, `public-rules-catalog.json`).
- **Remediation Gates (`e2e-competitive-remediation.test.ts`, 10 tests — currently `10 PASS, 0 FAIL`)**:
  - **Tier 1**: `TC-M3-T1-01` (`GET /trust` HTTP 200 + thumbprint + UK address + hashes — **PASS**), `TC-M3-T1-02` (VirusTotal permalinks on `/trust`, `/about`, `docs/trust-verification.md` — **PASS**), `TC-M3-T1-03` (`scripts/verify-signing-and-trust.ps1` & CI secrets checklist — **PASS**).
  - **Tier 2**: `TC-M3-T2-01` (`/trust` indexable & valid JSON-LD — **PASS**), `TC-M3-T2-02` (VT URL SHA-256 exact match with `release-manifest.json` — **PASS**), `TC-M3-T2-03` (case-insensitive spaced/unspaced stale `6.5 MB`/`6.5MB`/`5.8 MB`/`38E5CDF3`/`377-path` purge in `docs/distribution/` — **PASS**), `TC-M3-T2-04` (`verify-signing-and-trust.ps1` PowerShell AST & read-only safety — **PASS**).
  - **Tier 3**: `TC-M3-T3-01` (4-way `/trust` ↔ `/about` ↔ `release-manifest.json` ↔ `trust-verification.md` parity — **PASS**), `TC-M3-T3-02` (`public-rules-catalog.json` ↔ `rules.rs` rule IDs — **PASS**).
  - **Tier 4**: `TC-M3-T4-01` (End-to-end trust & signing verification audit — **PASS**).

### Feature 4 (`M4`, `#8, #10, #12, #18`): Cross-OS Parity & Linux `/download` Support
- **Baseline (`e2e-competitive-baseline.test.ts`)**: `TC-BL-T1-06`, `TC-BL-T1-10` (Cross-OS DiskSpaceMap/SecurityHealth/MacosMaintenance IPCs, Windows/macOS/Android/iOS `/download` routing).
- **Remediation Gates (`e2e-competitive-remediation.test.ts`, 10 tests — currently `10 PASS, 0 FAIL`)**:
  - **Tier 1**: `TC-M4-T1-01` (`/download?platform=linux` & Linux UA serve `.deb`/`.rpm`/`.AppImage` — **PASS**), `TC-M4-T1-02` (`release-manifest.json` `linux` metadata — **PASS**), `TC-M4-T1-03` (`scripts/verify-linux.sh`, `scripts/verify-macos.sh` LF + `set -euo pipefail` + `APPLE_*`, & Finder Quick Action readiness `#8` — **PASS**), `TC-M4-T1-04` (Cross-OS Rust IPC registration — **PASS**).
  - **Tier 2**: `TC-M4-T2-01` (Android vs Linux vs iOS vs bogus UA matrix — **PASS**), `TC-M4-T2-02` (`?platform=linux&stream=1` never streams `.exe`/`.msi`/`.dmg` — **PASS**), `TC-M4-T2-03` (LF/safety/`bash -n` syntax on Linux/macOS scripts — **PASS**), `TC-M4-T2-04` (`release-manifest.json` Linux `deb`/`rpm`/`appImage` URL + 64-hex SHA-256 + positive `bytes` validation — **PASS**).
  - **Tier 3**: `TC-M4-T3-01` (`release-manifest.json` ↔ `/download?platform=linux` ↔ `verify-linux.sh` parity — **PASS**).
  - **Tier 4**: `TC-M4-T4-01` (Linux / SteamOS user download journey — **PASS**).

### Feature 5 (`M5`, `#9`): Microsoft Store MSIX, Store Submissions & Universal Sync
- **Baseline (`e2e-competitive-baseline.test.ts`)**: `TC-BL-T1-07`, `TC-BL-T2-04` (Scoop, Homebrew, `pad.xml`, `release-manifest.json`, `tauri.conf.json` `0.1.0` & HTTPS/SHA-256 parity).
- **Remediation Gates (`e2e-competitive-remediation.test.ts`, 9 tests — currently `9 PASS, 0 FAIL`)**:
  - **Tier 1**: `TC-M5-T1-01` (`packaging/msix/AppxManifest.xml` Windows 10 namespace, `0.1.0.0`, `<Application>` & `<Capabilities>` — **PASS**), `TC-M5-T1-02` (`scripts/build-msix.ps1` — **PASS**), `TC-M5-T1-03` (`docs/store-submissions.md` MS Store/Setapp/MAS/Winget #480164 — **PASS**).
  - **Tier 2**: `TC-M5-T2-01` (`AppxManifest.xml` 4-part version parity — **PASS**), `TC-M5-T2-02` (`build-msix.ps1` PowerShell AST & missing `makeappx.exe` handling — **PASS**), `TC-M5-T2-03` (Scoop/Homebrew HTTPS & 64-hex SHA-256 — **PASS**), `TC-M5-T2-04` (`store-submissions.md` DMG sync & zero leaked credentials — **PASS**).
  - **Tier 3**: `TC-M5-T3-01` (Universal 7-source version & hash sync matrix + `AppxManifest.xml` — **PASS**).
  - **Tier 4**: `TC-M5-T4-01` (`update-release-listings.mjs --dry-run` clean execution — **PASS**).

### Feature 6 (`M6`, `#14, #15, #21, #23`): Portable ZIP, UAC & Hardware Contracts
- **Baseline (`e2e-competitive-baseline.test.ts`)**: `TC-BL-T1-08`, `TC-BL-T2-05..06`, `TC-BL-T3-03` (`shredder.rs` SSD guard, `lib.rs` `portable.flag`/`--portable`, `system_tools.rs` TRIM & Hibernation, `mdm-deployment.md` portable parity).
- **Remediation Gates (`e2e-competitive-remediation.test.ts`, 9 tests — currently `9 PASS, 0 FAIL`)**:
  - **Tier 1**: `TC-M6-T1-01` (`scripts/build-portable-zip.ps1` `SWEEPRCleaner.exe` + `portable.flag` -> `.zip` + `.sha256`), `TC-M6-T1-02` (`scripts/verify-uac-and-hardware.ps1` & `docs/hardware-uac-verification.md`), `TC-M6-T1-03` (Tauri `invoke_handler` registration).
  - **Tier 2**: `TC-M6-T2-01` (`build-portable-zip.ps1` PowerShell AST & `portable.flag`), `TC-M6-T2-02` (`verify-uac-and-hardware.ps1` PowerShell AST, UAC, HDD media guard, ARM64), `TC-M6-T2-03` (`shredder.rs` & `Shredder.svelte` SSD guard), `TC-M6-T2-04` (`Performance.svelte` Fast Startup & TRIM/Hibernation IPCs).
  - **Tier 3**: `TC-M6-T3-01` (`build-portable-zip.ps1` ↔ `lib.rs` ↔ `build-apps.yml` ↔ `mdm-deployment.md` parity).
  - **Tier 4**: `TC-M6-T4-01` (Portable ZIP packaging contract + live `-DryRun -Arch x64` & `-Arch arm64` execution).

### Feature 7 (`M7`, `#20` Phase 2): Enterprise ADMX/ADML, `.mobileconfig`, Multi-Seat SKUs & Admin Console
- **Baseline (`e2e-competitive-baseline.test.ts`)**: `TC-BL-T1-09`, `TC-BL-T2-07` (Phase 1 `licensing.rs` registry keys, `mdm-deployment.md`, iOS WebClip `.mobileconfig`, 5-device consumer pool).
- **Remediation Gates (`e2e-competitive-remediation.test.ts`, 13 tests — currently `13 PASS, 0 FAIL`)**:
  - **Tier 1**: `TC-M7-T1-01` (`SWEEPRCleaner.admx` & `en-US/SWEEPRCleaner.adml` comment-stripped schema/key/`valueName` string checks — **PASS**), `TC-M7-T1-02` (`SWEEPRCleaner-Enterprise.mobileconfig` `PayloadContent` managed preference payload — **PASS**), `TC-M7-T1-03` (`docs/mdm-deployment.md` Phase 2 — **PASS**), `TC-M7-T1-04` (`team_10`/`team_25`/`team_100` in pricing/checkout — **PASS**), `TC-M7-T1-05` (Multi-seat Admin Console Bearer/Cookie auth `401`, `maxDevices`/`devices_max=10`, non-empty genuine MDM/CSV policy export & UI — **PASS**), `TC-M7-T1-06` (`POST /v1/entitlement` JWS issuance — **PASS**).
  - **Tier 2**: `TC-M7-T2-01` (`team_10` 10/11, `team_25` 25/26, `team_100` 100/101 `403 device_limit` — **PASS**), `TC-M7-T2-02` (Admin Console `401` & cross-account IDOR prevention across discovered M7 & portal revocation routes — **PASS**), `TC-M7-T2-03` (ADMX/ADML comment-stripped `$(string.*)`/`$(presentation.*)` resolution & zero `HKCU` — **PASS**), `TC-M7-T2-04` (`.mobileconfig` unique `PayloadUUID`s & distinct identifier — **PASS**), `TC-M7-T2-05` (30-currency `maxDevices` & minor-unit invariants for `team_10`/`team_25`/`team_100` — **PASS**).
  - **Tier 3**: `TC-M7-T3-01` (`licensing.rs:531-534` ↔ ADMX ↔ Enterprise `.mobileconfig` ↔ `mdm-deployment.md` parity while preserving `server/public/SWEEPRCleaner.mobileconfig` — **PASS**).
  - **Tier 4**: `TC-M7-T4-01` (IT Admin multi-seat `team_10` rollout -> 10/10 cap -> iterate discovered revoke endpoints -> enroll 11th -> split-auth `exportHeaders` non-empty genuine MDM/CSV export — **PASS**).

---

## 4. Verification Gate & Legacy Fence Escalation Notes

1. **M4 Legacy Fence Note (`server/test/e2e-p0-verification.test.ts`) — RESOLVED**:
   - Pre-existing tests `T1-P0-1.1`, `T1-P0-1.2`, `T1-P0-6.5`, `T2-BVA-6`, and `T2-BVA-7` in `server/test/e2e-p0-verification.test.ts` previously asserted the pre-M4 non-Linux state.
   - **Resolved in M4 & M8**: M4 updated `e2e-p0-verification.test.ts` for `.deb`/`.rpm`/`.AppImage` Linux `/download` parity and added `T2-BVA-7b` (`56` tests total), and M8 refreshed `server/public/vs/bleachbit.html` and `server/public/alternatives/bleachbit.html` while preserving `"no hosted PPA or official distro repository yet"`.
2. **TypeScript Compilation Status**:
   - `npx tsc --noEmit` in `server/` exits with code **`0`** (zero errors across `server/src/` and `server/test/`).
3. **Milestone Gate Status**:
   - `e2e-competitive-baseline.test.ts` is **22/22 PASS** (`~3.16s` suite).
   - `e2e-competitive-remediation.test.ts` is **74/74 PASS** (`M1` `13/13`, `M2` `10/10`, `M3` `10/10`, `M4` `10/10`, `M5` `9/9`, `M6` `9/9`, and `M7` `13/13` — all 100% green).
   - Full E2E (`npm run test:e2e`) is **286/286 PASS** (`46` suites, `~65.70s`), and full server regression (`npm test` across `26` `.test.ts` files) is **644/644 PASS** (`77` suites, `~471.07s`).

---

## 5. Verification Sign-Off
All 7 E2E test suites (`286` total E2E tests, `286/286 PASS`) and all `26` server test files (`644/644 PASS`) pass 100% under `server/package.json` (`"test:e2e"` and `"test"`), alongside `node --test app/tests/tier5-ui-guards.test.mjs` (`22/22 PASS`) and `cargo test --lib` (`137 passed, 0 failed, 1 ignored`).
