# SWEEPR Cleaner — E2E Testing Infrastructure (`TEST_INFRA.md`)

## 1. Overview
This document defines the automated End-to-End (E2E) testing infrastructure, architecture, test runner invocations, and 4-tier coverage methodology for SWEEPR Cleaner. The suite provides opaque-box verification across technical SEO hygiene, distribution packaging/manifests, dual CRM changelog, P0/P2/P3 invariants, and the 7 competitive-remediation feature areas (`#3`, `#4`, `#5`, `#8/#10/#12/#18`, `#9`, `#14/#15/#21/#23`, `#20` Phase 2).

---

## 2. Test Architecture & Runner

### 2.1 Technology Stack
- **Runtime**: Node.js ESM (`"type": "module"`, `>=24.0.0`)
- **Test Runner**: Native Node.js test runner (`node:test`, `node:assert/strict`)
- **TypeScript Execution**: `tsx` (`tsx --test`, `tsc --noEmit` for typecheck)
- **HTTP Simulation**: Hono in-process `app.request()` dispatcher (zero network port bindings)
- **Database Engine**: Native SQLite (`node:sqlite`, `DatabaseSync`, `:memory:` for isolated E2E suites)
- **Cryptographic Verification**: Native `node:crypto` (`createHash("sha256")`, Ed25519 keypair)
- **Static / Packaging Verification**: Native `node:fs` XML/plist/JSON/YAML/shell parsing + PowerShell AST validation on Windows (`System.Management.Automation.Language.Parser`)

### 2.2 Dedicated Test Scripts (`server/package.json`)
```json
{
  "scripts": {
    "test": "tsx --test --test-concurrency=1 test/*.test.ts",
    "test:e2e": "tsx --test --test-concurrency=3 test/e2e-*.test.ts",
    "typecheck": "tsc --noEmit"
  }
}
```

- `npm run test:e2e` (in `server/`): Executes all `test/e2e-*.test.ts` acceptance suites concurrently (`--test-concurrency=3`).
- `npm test` (in `server/`): Executes the full server regression suite (all 26 `test/*.test.ts` files, 644 tests across 77 suites).
- `npm run typecheck` (in `server/`): Runs `tsc --noEmit` across `server/src/` and `server/test/`.

---

## 3. Complete `e2e-*.test.ts` Suite Inventory (7 Suites, 286 Tests)

| Suite | File Path | Tests | Scope & Focus Areas |
| :--- | :--- | :---: | :--- |
| **SEO Hygiene & Routing** | `server/test/e2e-seo-hygiene.test.ts` | 29 | Dynamic & static `sitemap.xml` parity, `X-Robots-Tag: noindex, follow` on `/de`/`/fr`/`/es`, phantom 301 redirects, top 25 `subLocations`, attribution badge, `Organization` `sameAs` JSON-LD schema, locked title preservation. |
| **Distribution & Packaging** | `server/test/e2e-distribution-packaging.test.ts` | 32 | Winget 3-file YAML (`Sweepr.SweeprCleaner`), Chocolatey (`.nuspec`, `chocolateyInstall.ps1`, `chocolateyUninstall.ps1`), SHA-256 & Authenticode parity, `/S` & `/qn /norestart`, HTTPS enforcement, 6 Tier-1 portals, AlternativeTo competitors, read-only PowerShell scripts, GSC plan. |
| **Dual CRM SEO Changelog** | `server/test/e2e-crm-changelog.test.ts` | 13 | Local `sweepr.db` and central `sweepr-crm.db` `seo_changelog` schemas, Basic Auth `/api/crm/seo/changelog`, 5-project seeding, sync bridge, `SEO_CHANGELOG.md` parity. |
| **P0 Competitive Verification** | `server/test/e2e-p0-verification.test.ts` | 56 | 30-currency catalog & DOM, Free tier Unlimited Temp & Browser Cache, add-on 402 gates, `/v1/conversion/offer`, consent/experiment hygiene, iOS WebClip `.mobileconfig`, UA routing (incl. ChromeOS picker & M4 Linux parity). |
| **P2/P3 Entity & Trust Acceptance** | `server/test/e2e-p2-p3-acceptance.test.ts` | 60 | Real screenshots, Top-25 proofs, `safety.rs` boundaries, `6.76 MB`/IV branding, JSON-LD, `llms.txt`, `/about` UK address & 1-business-day SLA, `/refund` paths, `pad.xml`. |
| **Competitive Baseline Regression** | `server/test/e2e-competitive-baseline.test.ts` | 22 | **[NEW]** Fast (`~3-15s` in-process) baseline regression across Tiers 1–4 for `#3` (30 currencies, pricing/checkout/refund/terms, `ActivateModal.svelte`), `#5` (`/about`, UK address, SSL.com thumbprint, `DEFAULT_PUBKEY_B64`, strict 3-binary `release-manifest.json` parity, `public-rules-catalog.json`), `#8/#10/#18` desktop IPC contracts, `#9` Scoop/Homebrew/PAD/Tauri `0.1.0`, `#14/#15/#21/#23` Shredder/Portable/TRIM/Hibernation contracts, and `#20` Phase 1 MDM/WebClip. |
| **Competitive Remediation Gates (M1–M7)** | `server/test/e2e-competitive-remediation.test.ts` | 74 | **[NEW]** Hardened opaque-box Tier 1–4 acceptance gates tagged `[M1]`..`[M7]` covering all 7 remediation feature areas (`#3`, `#4`, `#5`, `#8/#10/#12/#18`, `#9`, `#14/#15/#21/#23`, `#20` Phase 2). |
| **Total Automated E2E Tests** | **All 7 `e2e-*.test.ts` Suites** | **286** | **190 pre-existing + 96 competitive-remediation baseline & gate tests.** |

---

## 4. 4-Tier Test Coverage Methodology (Competitive Remediation Track)

```
┌──────────────────────────────────────────────────────────────┐
│ Tier 4: Real-World End-User & Admin Journeys                 │
├──────────────────────────────────────────────────────────────┤
│ Tier 3: Cross-Feature Pairwise Parity & Sync Contracts       │
├──────────────────────────────────────────────────────────────┤
│ Tier 2: Boundary, Corner Cases, Security & Negative Gates    │
├──────────────────────────────────────────────────────────────┤
│ Tier 1: Feature Coverage, Schema & Happy-Path Acceptance     │
└──────────────────────────────────────────────────────────────┘
```

### Coverage Summary Across Both New Competitive Suites (`96` Tests)
- **Tier 1 (Feature Coverage)**: `38` tests (`10` Baseline + `28` M1–M7 Gates)
- **Tier 2 (Boundary & Corner)**: `38` tests (`7` Baseline + `31` M1–M7 Gates)
- **Tier 3 (Cross-Feature Pairwise)**: `11` tests (`3` Baseline + `8` M1–M7 Gates)
- **Tier 4 (Real-World Scenarios)**: `9` tests (`2` Baseline + `7` M1–M7 Gates)

### 4.1 M4 Legacy Fence Caveat (`server/test/e2e-p0-verification.test.ts`) — RESOLVED
Five pre-existing tests in `server/test/e2e-p0-verification.test.ts` previously asserted the pre-M4 non-Linux state (`T1-P0-1.1`, `T1-P0-1.2`, `T1-P0-6.5`, `T2-BVA-6`, `T2-BVA-7`). **Resolved in M4 & M8**: M4 updated those assertions for `.deb`/`.rpm`/`.AppImage` Linux `/download` parity and added `T2-BVA-7b` (ChromeOS picker & `?platform=bogus` isolation, bringing `e2e-p0-verification.test.ts` to `56` tests), and M8 refreshed the static Linux prose on `server/public/vs/bleachbit.html` and `server/public/alternatives/bleachbit.html` while keeping `"no hosted PPA or official distro repository yet"`. `npm run test:e2e` runs 100% green (`286/286`).

---

## 5. How to Run the Tests

### 5.1 Run All E2E Suites
```bash
cd server
npm run test:e2e
```

### 5.2 Run Individual E2E Suites
```bash
cd server

# Competitive Baseline Regression (must pass 100% on current main)
npx tsx --test test/e2e-competitive-baseline.test.ts

# Competitive Remediation Acceptance Gates (M1–M7 Tiers 1–4)
npx tsx --test test/e2e-competitive-remediation.test.ts

# Pre-existing E2E Suites
npx tsx --test test/e2e-seo-hygiene.test.ts
npx tsx --test test/e2e-distribution-packaging.test.ts
npx tsx --test test/e2e-crm-changelog.test.ts
npx tsx --test test/e2e-p0-verification.test.ts
npx tsx --test test/e2e-p2-p3-acceptance.test.ts
```

### 5.3 TypeScript & Full Regression Suite
```bash
cd server
npm run typecheck
npm test
```

---

## 6. Current Execution Snapshot (2026-12-01)

| Test Suite | Total | Pass | Fail / Pending | Notes |
| :--- | :---: | :---: | :---: | :--- |
| TypeScript Check (`npx tsc --noEmit`) | — | **0 err** | 0 | Exits `0` across `server/src/` and `server/test/`. |
| Pre-existing `e2e-*.test.ts` (5 suites) | 190 | **190** | 0 | Verified green (`e2e-p0-verification.test.ts` = `56` tests incl. `T2-BVA-7b`). |
| `e2e-competitive-baseline.test.ts` | 22 | **22** | 0 | 100% green across Tiers 1–4 (`~3.16s` suite). |
| `e2e-competitive-remediation.test.ts` | 74 | **74** | 0 | `M1` (`13/13`), `M2` (`10/10`), `M3` (`10/10`), `M4` (`10/10`), `M5` (`9/9`), `M6` (`9/9`), and `M7` (`13/13`) all 100% green. |
| **Total E2E Inventory (`npm run test:e2e`)** | **286** | **286** | **0** | **46 `node:test` suites, 0 failures (`~65.70s` under `--test-concurrency=3`).** |
| **Full Server Regression (`npm test`)** | **644** | **644** | **0** | **All 26 `server/test/*.test.ts` files (`77` suites, `~471.07s` under `--test-concurrency=1`; includes +9 M8 Phase 2 Tier-5 tests across Rounds 1–2).** |
