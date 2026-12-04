# Comprehensive End-to-End Security Audit & Phased Remediation Plan
**Methodology:** [`cloudflare/security-audit-skill/skills/security-audit`](https://github.com/cloudflare/security-audit-skill/tree/main/skills/security-audit)

---

## 1. Audit Profile, Scope & Skill Mapping

- **Operating Mode:** Full End-to-End Audit (`standard`/`deep` multi-agent workflow across all 6 phases of [`SKILL.md`](https://github.com/cloudflare/security-audit-skill/blob/main/skills/security-audit/SKILL.md)).
- **Execution Policy:** `sandboxed-source-and-local-only` (100% source-grounded trace verification; zero live probing of production endpoints).
- **Subsystems Audited:**
  1. **Centralized Multi-Project CRM & Licensing Hub** (`c:\Users\Benjamin\Downloads\sweepr_crm`)
  2. **SWEEPR Cleaner Website, Portal, Checkout, SEO & Webhooks Server** (`c:\Users\Benjamin\Downloads\desktop_cleaner\server`)
  3. **Desktop Application — Rust / Tauri v2 Native Backend & Svelte 5 Frontend** (`c:\Users\Benjamin\Downloads\desktop_cleaner\app`)
  4. **Mobile Applications (Android Kotlin/Compose & iOS Swift/SwiftUI) + CI/Docker/Release Supply Chain** (`c:\Users\Benjamin\Downloads\desktop_cleaner\mobile`, `Dockerfile`s, `installer.nsi`, `scripts/`)

### Applied Cloudflare Security-Audit Skills & Domain Companions

| Skill / Companion File | Applied Subsystems & Trust Boundaries Audited |
| :--- | :--- |
| **`SKILL.md` / `RECONNAISSANCE.md` / `HUNTING.md` / `VALIDATION-AND-REPORTING.md`** | Trust-boundary mapping, lower-trust principal identification, `entrypoint` $\rightarrow$ `propagation` $\rightarrow$ `sink` trace verification, Phase 3/5 independent refutation (e.g., refuting false positives where `#[cfg(debug_assertions)]` already protects `load_pubkey` in `licensing.rs`), and severity calibration. |
| **`ATTACK-CLASSES.md`** | Core classes across all repos: `Injection`, `Access control`, `Resource and file handling`, `Cryptography and secrets`, `Business logic`, `Feature abuse and data leakage`, `Chained vulnerabilities and trust boundaries`, `Wildcard`, and `Obvious things`. |
| **`WEB-PROTOCOL-AND-AUTH.md`** | HTTP proxy/header trust (`X-Forwarded-For`, `CF-Connecting-IP`, `Origin`), session cookies (`sweepr_session`), OTP verification, 6-digit activation keys, Ed25519 JWS token verification & claim binding, and service API key scope (`X-Sweepr-Api-Key`). |
| **`CLIENT-SIDE.md`** | DOM XSS (`innerHTML` / `<a href="...">` scheme injection in CRM dashboard), `postMessage` & `BroadcastChannel` origin/source binding, and credentialed CORS on `/api/crm/*`. |
| **`DESKTOP-MOBILE-AND-LOCAL-IPC.md`** | Tauri v2 IPC commands (`cloud_commands.rs`, `commands.rs`), file shredder/cleaner/vault symlink & TOCTOU safety, Windows binary search-order hijacking, Android `AndroidManifest.xml`/Backup/Keystore rules, and iOS Keychain/Vault/FileProtection boundaries. |
| **`DATA-ISOLATION-AND-LIFECYCLE.md`** | Multi-project entitlement isolation (`cleaner`, `vpn`, `deepblock`, `shopsafe`), device revocation completeness, account deletion (`DELETE /v1/account` & CRM delete) vs. Stripe & Central CRM resurrection. |
| **`PROTOCOLS-RPC-AND-MESSAGING.md`** | Stripe & RevenueCat webhook signature verification, idempotency commit ordering (`claimWebhookEvent`), refund (`charge.refunded`) & dispute (`charge.dispute.created`) state synchronization. |
| **`RESOURCE-EXHAUSTION-AND-AVAILABILITY.md`** | Pre-authentication database/Stripe work amplification on `send-otp`, rate-limiter bounded-map FIFO eviction (`maxKeys = 10_000`), and synchronous `scryptSync` event-loop blocking. |
| **`SUPPLY-CHAIN-AND-RELEASE.md` & `CLOUD-AND-DEPLOYMENT.md`** | Hardcoded secrets in tracked scripts/fallbacks, missing `.dockerignore` leaking `.env` and live SQLite `.db` files into image layers, NSIS `$TEMP` WebView2 bootstrapper execution, and auto-updater manifest/version binding. |
| **`MEMORY-SAFETY-AND-BINARY.md` & `AI-AND-LLM.md`** | Audited all 19 Rust native modules for `unsafe`/FFI/process-spawning and confirmed no LLM prompt-to-tool execution sink exists in the client binaries. |

```mermaid
flowchart TD
    subgraph P1["Phase 1: Critical Auth, Secrets & Entitlement Bypasses (Immediate)"]
        CF01["CF-01: sweepr_crm POST /v1/accounts Email Account Takeover"]
        CF02["CF-02: Hardcoded Admin Password & CRM Shared Secret in Source"]
        CF03["CF-03: Cleaner Server Central OTP Truthiness Bypass"]
        CF04["CF-04: sweepr_crm & Cleaner Free 365-Day Self-Reactivation"]
        CF05["CF-05: Cleaner Portal Unpaid 1-Click Add-On Grant"]
        CF06["CF-06: Cleaner Unauthenticated Referral Pro Minting & Chaining"]
    end

    subgraph P2["Phase 2: High-Severity Billing, Webhooks, CORS & Mobile Crypto"]
        CF07["CF-07: Checkout Session Minting & Unbound Subscription Hijacking"]
        CF08["CF-08: Global 6-Digit activation_code Enumeration & Collision"]
        CF09["CF-09: Credentialed CORS & HTTP Origin Trust on /api/crm/*"]
        CF10["CF-10: Missing Refund/Dispute Revocation & Webhook Commit Drop"]
        CF11["CF-11: Missing Ed25519 JWS Verification on Android & iOS"]
        CF12["CF-12: iOS Vault Single-Round HKDF<SHA256> Key Derivation"]
        CF13["CF-13: Desktop Vault remove_plaintext Protected-Path Bypass"]
        CF14["CF-14: Missing .dockerignore Baking .env & .db into Images"]
        CF15["CF-15: Checkout Geo-Pricing Currency Spoofing & amount_cents Floor"]
    end

    subgraph P3["Phase 3: Medium-Severity Native Bridge, Updater, SSRF & Session"]
        CF16["CF-16..CF-23: Session ver Bypass, SSRF DNS/Redirect, OTP DoS, Desktop Updater/NSIS/PATH/DPAPI, Mobile Backups"]
    end

    subgraph P4["Phase 4: Low-Severity Lifecycle, DOM href, CLI & Container Hardening"]
        CF24["CF-24..CF-27: Account Deletion Cleanup, CRM javascript: href, CLI --data-dir, Non-Root Docker"]
    end

    P1 --> P2 --> P3 --> P4
```

---

## 2. Executive Summary of Confirmed Findings (27 Total)

| ID | Severity | Subsystem | Skill Domain | Title & Summary of Violated Invariant |
| :--- | :--- | :--- | :--- | :--- |
| **CF-01** | **CRITICAL** | `sweepr_crm` | `WEB-PROTOCOL-AND-AUTH` | **Unauthenticated Account Takeover via `POST /v1/accounts`**: Supplying an existing customer's `email` overwrites `accounts.refresh_token_hash` and returns a new `refresh_token` for the victim's account. |
| **CF-02** | **CRITICAL** | `server` & `sweepr_crm` | `CLOUD-AND-DEPLOYMENT` | **Hardcoded Admin Password (`B3njamin123!`) & Service API Key (`sweepr_crm_shared_secret_v1`) in Tracked Source**: Grants full `/api/crm/*` admin access and service-key auth bypass. |
| **CF-03** | **CRITICAL** | `server` | `WEB-PROTOCOL-AND-AUTH` | **Central CRM OTP Truthiness Bypass (`if (centralOtp)`)**: `verifyCentralOtp` returns a non-null `{ valid: false }` object on HTTP 200 responses, which `app.ts` treats as truthy (`valid = true`). |
| **CF-04** | **CRITICAL** | `sweepr_crm` & `server` | `ATTACK-CLASSES` (Business Logic) | **Unconditional Self-Provisioning of Active Pro Entitlement via Reactivate Endpoints**: `/api/account/reactivate` (`sweepr_crm`) and `/api/portal/reactivate-subscription` (`server`) swallow Stripe errors and flip canceled/expired accounts to `active` (+365 days in CRM; unentitled-expiry bypass in `isEntitled()`). |
| **CF-05** | **CRITICAL** | `server` | `ATTACK-CLASSES` (Business Logic) | **Free Paid Add-On Provisioning (`POST /api/portal/purchase-addon`)**: Swallows Stripe update/payment errors and unconditionally grants `battery_care` & `cloud_vault` in SQLite and Central CRM. |
| **CF-06** | **HIGH** | `server` | `ATTACK-CLASSES` (Business Logic) | **Unauthenticated Free Pro Subscription Creation & Chaining via Referrals**: `/api/create-subscription` calls `repo.applyReferral` *before* payment, upgrading an unpaid referrer (`status: "none"`) to `status: "active"` (+30 days per uncompleted checkout). |
| **CF-07** | **HIGH** | `server` | `WEB-PROTOCOL-AND-AUTH` | **Unauthenticated Session Minting, Subscription Hijacking & Login CSRF (`/api/confirm-subscription` & `/checkout/success`)**: Omitting `accountId` mints a 30-day `sweepr_session` for `sub.metadata.account_id`; subscriptions lacking `metadata.account_id` are bound to caller's `accountId`. |
| **CF-08** | **HIGH** | `sweepr_crm` | `WEB-PROTOCOL-AND-AUTH` | **Global 6-Digit `activation_code` Enumeration & Birthday Collision**: `/v1/license/verify-key` and `/v1/license/activate` allow email-less global lookup across all accounts by 6-digit code (`900,000` keyspace, non-unique across >1,000 accounts) and return full `license_key` + signed JWS. |
| **CF-09** | **HIGH** | `sweepr_crm` | `CLIENT-SIDE` | **Overly Broad Credentialed CORS & Cleartext HTTP Origin Trust on `/api/crm/*`**: Allows any `http://` or `https://` marketing site in `allowedProductHosts` to read/mutate `/api/crm/*` with ambient Basic Auth credentials. |
| **CF-10** | **HIGH** | `sweepr_crm` & `server` | `PROTOCOLS-RPC-AND-MESSAGING` | **Missing Refund/Dispute Entitlement Revocation & Premature Webhook Idempotency Commit**: `charge.refunded` leaves entitlements `active` in both repos; `charge.dispute.created` is unhandled in `sweepr_crm`; `claimWebhookEvent` commits before async Stripe calls, permanently dropping failed events on retry. |
| **CF-11** | **HIGH** | Android & iOS | `DESKTOP-MOBILE-AND-LOCAL-IPC` | **Unverified Ed25519 JWS Signatures & Plaintext Boolean Fallback on Mobile**: Android (`Prefs.kt`) and iOS (`AccountService.swift`) decode JWS payload claims without verifying the Ed25519 signature (`parts[2]`) and accept `{"active": true}` when `token` is omitted. |
| **CF-12** | **HIGH** | iOS (`mobile/ios`) | `DESKTOP-MOBILE-AND-LOCAL-IPC` | **iOS Encrypted Photo Vault Uses Single-Round `HKDF<SHA256>` Instead of PBKDF2/Argon2id**: Derives AES-256-GCM key with 1 round of SHA-256 (vulnerable to GPU brute-force) and omits `FileProtectionType.complete` / `isExcludedFromBackup`. |
| **CF-13** | **HIGH** | Desktop (`app/src-tauri`) | `DESKTOP-MOBILE-AND-LOCAL-IPC` | **Protected-Path & Symlink Validation Bypass in Vault `remove_plaintext` & Unrestricted Decrypt Output**: When `shredder::validate_target` rejects a symlink or protected path, `remove_plaintext` falls back to `std::fs::remove_file(src)` anyway; `vault_decrypt` does not block protected/Startup paths. |
| **CF-14** | **HIGH** | `server` & `sweepr_crm` | `SUPPLY-CHAIN-AND-RELEASE` | **Missing `.dockerignore` Bakes `.env` Secrets and Live SQLite Databases into Docker Images**: `COPY . .` / `COPY server/ ./` copies `.env` and `data/*.db` into image layers, which `config.ts` auto-loads at runtime. |
| **CF-15** | **HIGH** | `server` & `sweepr_crm` | `ATTACK-CLASSES` (Business Logic) | **Geo-Pricing Currency Arbitrage & Client-Controlled `amount_cents` Floor (`>= 100`)**: Checkout endpoints trust client-supplied `body.country`/`body.currency`, and `sweepr_crm`'s `/api/payment-intent` trusts `body.amount_cents` down to `$1.00`. |
| **CF-16** | **MEDIUM** | `sweepr_crm` & `server` | `WEB-PROTOCOL-AND-AUTH` | **Session & Device Revocation Bypasses**: In `sweepr_crm`, empty `session.ver` (`""`) skips logout invalidation; in `server`, admin device revoke (`/api/crm/.../revoke`) does not rotate the root account token hash. |
| **CF-17** | **MEDIUM** | `sweepr_crm` & `server` | `ATTACK-CLASSES` (SSRF) | **SSRF Protection Bypass in SEO Backlink Verifier & Auditor**: `isPublicHttpUrl` in `sweepr_crm` only checks syntactic IP literals (bypassed by DNS names resolving to `127.0.0.1` / `169.254.169.254`); `server` follows HTTP 302 redirects to internal IPs and misses IPv4-mapped IPv6 `[::ffff:7f00:1]`. |
| **CF-18** | **MEDIUM** | `server` & `sweepr_crm` | `RESOURCE-EXHAUSTION` | **OTP Rate-Limiter FIFO Eviction, Activation Key Overwrite DoS & Pre-Auth DB/Stripe Amplification**: Requesting a 15m login OTP overwrites the customer's 7-day emailed Activation Key in `otps`; flooding 10,000 dummy emails evicts rate-limiter state; `send-otp` creates DB accounts & queries Stripe pre-auth. |
| **CF-19** | **MEDIUM** | `server` | `ATTACK-CLASSES` (Business Logic) | **Unpaid `past_due` & `trialing` Win-Back (+30 Days) and Retention Discount Abuse**: `/api/portal/claim-winback` adds +30 days locally without Stripe sync and flips `past_due` accounts back to `active`. |
| **CF-20** | **MEDIUM** | Desktop (`app/src-tauri`) | `SUPPLY-CHAIN-AND-RELEASE` | **Desktop Auto-Updater Manifest/Source Split, Unbound Version Replay & Write-to-Spawn TOCTOU**: `check_app_update` reads GitHub Releases while `install_app_update` downloads from `{api_url}/download`; Ed25519 signature covers raw bytes without binding `version`, and file handle is closed before `spawn()`. |
| **CF-21** | **MEDIUM** | Desktop (`app/src-tauri`) | `DESKTOP-MOBILE-AND-LOCAL-IPC` | **NSIS Installer Unverified Registry `UninstallString` Execution & `$TEMP` WebView2 Bootstrapper**: `installer.nsi` passes `HKCU` `UninstallString` directly to `ExecWait` and downloads `MicrosoftEdgeWebview2Setup.exe` into `$TEMP` without signature verification. |
| **CF-22** | **MEDIUM** | Desktop (`app/src-tauri`) | `MEMORY-SAFETY-AND-BINARY` | **Unqualified System Binary Execution (Windows CWD / `PATH` Hijacking) & Keyless XOR Token Storage**: `Command::new("powershell" / "cmd" / "schtasks" / "powercfg" / "wevtutil" / "winget")` resolves bare names; `account.json` encrypts `refresh_token` with a SHA-256 XOR stream keyed by cleartext `device_id`. |
| **CF-23** | **MEDIUM** | Android & iOS | `DESKTOP-MOBILE-AND-LOCAL-IPC` | **Mobile Cloud Backup & Plaintext Restored Vault Exposure**: Android `backup_rules.xml` omits `<include>` (causing Google Drive Auto Backup to upload `files/cloud_vault/`, `external/Restored/`, and `sweepr_prefs.xml`), and `secureAuthPrefs` falls back to plaintext `sweepr_prefs.xml` on Keystore error. |
| **CF-24** | **LOW** | `sweepr_crm` | `CLIENT-SIDE` | **HTML Attribute & CSS Injection in Transactional Emails & `/dashboard`**: Project `color`/`badgeBg`/`badgeText` are interpolated unescaped into HTML/CSS in `email.ts` and `app.ts`. |
| **CF-25** | **LOW** | `server` | `CLIENT-SIDE` | **Unchecked `javascript:` / `data:` URL Scheme in CRM SEO Backlinks Table**: `public/crm/index.html:2555` renders `<a href="${esc(b.source_url)}">` without verifying an `https?://` scheme. |
| **CF-26** | **LOW** | `sweepr_crm` & `server` | `DATA-ISOLATION-AND-LIFECYCLE` | **Incomplete Account Deletion Lifecycle**: Deleting an account leaves orphaned Stripe subscriptions (on CRM admin delete), residual `otps`/`referrals`/`support_tickets` rows, and allows deleted Cleaner accounts to be resurrected from Central CRM. |
| **CF-27** | **LOW** | Desktop & Docker | `DESKTOP-MOBILE-AND-LOCAL-IPC` / `CLOUD` | **Headless `--scheduled-clean --data-dir` Arbitrary Directory Override, Shredder/Cleaner TOCTOU & Root Container Runtime**: `--data-dir` accepts arbitrary paths; `Dockerfile`s run `npm install` (without `--ignore-scripts` or lockfile in CRM) and execute as `UID 0`. |

---

## 3. Detailed Source Traces & Recommended Fixes

### Phase 1 Findings: Critical Auth, Secrets & Entitlement Bypasses

#### [CF-01] Unauthenticated Account Takeover & Refresh Token Overwrite via `POST /v1/accounts` (`critical`)
- **Skill & Class:** `WEB-PROTOCOL-AND-AUTH.md` (Account linking and identity collision)
- **Source Trace:**
  1. **Entrypoint:** [`sweepr_crm/src/app.ts:1062-1123`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1062-L1123) (`POST /v1/accounts`) accepts `body.email` without authentication and generates `refreshToken = randomToken(32)`.
  2. **Propagation:** Calls `db.createAnonymousAccount(deviceId, { email, refreshTokenHash, ... })` ([`sweepr_crm/src/app.ts:1095-1101`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1095-L1101)).
  3. **Sink:** [`sweepr_crm/src/db.ts:901-908`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/db.ts#L901-L908) looks up `const existing = this.findAccountByEmail(opts.email)`, overwrites `existing.refresh_token_hash` via `this.setAccountRefreshTokenHash(existing.id, opts.refreshTokenHash)`, and returns the victim's `account_id` and the attacker's new `refresh_token`.
- **Recommended Fix:**
  - In [`sweepr_crm/src/db.ts:901-908`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/db.ts#L901-L908), remove the email match inside `createAnonymousAccount` so unauthenticated `/v1/accounts` always creates a fresh anonymous account (`anon_<id>@anon.sweepr.app`) and never overwrites an existing customer's `refresh_token_hash`.

#### [CF-02] Hardcoded Production CRM Admin Password & Service API Key in Tracked Source (`critical`)
- **Skill & Class:** `CLOUD-AND-DEPLOYMENT.md` & `SUPPLY-CHAIN-AND-RELEASE.md` (Secret exposure across boundaries)
- **Source Trace:**
  1. [`desktop_cleaner/server/scripts/daily-seo-drip.mjs:21`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/scripts/daily-seo-drip.mjs#L21) & [`daily-50-seo-pages.mjs:40`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/scripts/daily-50-seo-pages.mjs#L40): `const CRM_PASS = process.env.CRM_ADMIN_PASSWORD || "B3njamin123!";`
  2. [`desktop_cleaner/server/src/crm-sync.ts:17`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm-sync.ts#L17): `return (process.env.SWEEPR_CRM_API_KEY || "sweepr_crm_shared_secret_v1").trim();`
  3. [`sweepr_crm/src/app.ts:1029-1057`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1029-L1057): `getBearerAccount` and `adminBasicAuth` accept `X-Sweepr-Api-Key` matching either value.
- **Recommended Fix:**
  - Remove the hardcoded fallback strings from `daily-seo-drip.mjs`, `daily-50-seo-pages.mjs`, `crm-sync.ts`, and `.env.example`, and rotate `CRM_ADMIN_PASSWORD` and `SWEEPR_CRM_API_KEY` in `.env` and production environment variables.
  - Also remove the `fallbackAccountId` fallback from `getBearerAccount` in [`sweepr_crm/src/app.ts:1039-1057`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1039-L1057) and require `getBearerAccount(c)` on `POST /v1/license/refresh` ([`sweepr_crm/src/app.ts:1622`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1622)).

#### [CF-03] Central CRM OTP Verification Truthiness Bypass (`critical`)
- **Skill & Class:** `WEB-PROTOCOL-AND-AUTH.md` (Authentication / OTP verification)
- **Source Trace:**
  1. **Entrypoint:** `POST /api/portal-verify` ([`server/src/app.ts:1430-1445`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1430-L1445)) and `POST /v1/account/verify-otp` ([`server/src/app.ts:2428-2441`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2428-L2441)).
  2. **Propagation:** [`server/src/crm-sync.ts:143-156`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm-sync.ts#L143-L156) (`verifyCentralOtp`) returns an object `{ valid: Boolean(data.active ?? data.ok), ... }` whenever `res.ok` is true.
  3. **Sink:** Both callers in `app.ts` check `if (centralOtp) { localOtpValid = true; }` instead of checking whether the OTP verification succeeded.
- **Recommended Fix:**
  - In [`server/src/crm-sync.ts:145`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm-sync.ts#L145), verify `if (data.error || data.ok === false) return null;` and set `valid: Boolean(data.account_id && !data.error)`, and in [`server/src/app.ts:1441`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1441) and [`2438`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2438) check `if (centralOtp?.valid)`.

#### [CF-04] Unconditional Self-Provisioning of Active Pro Entitlement via Reactivate Endpoints (`critical`)
- **Skill & Class:** `ATTACK-CLASSES.md` (Business logic / State machine violation)
- **Source Trace:**
  1. **Central CRM:** [`sweepr_crm/src/app.ts:477-506`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L477-L506) (`POST /api/account/reactivate`) ignores Stripe errors in `try/catch` and sets `status: "active"` with `nextEnd = ent.current_period_end > nowSec() ? ent.current_period_end : nowSec() + 365 * 86400`.
  2. **Cleaner Server:** [`server/src/app.ts:1971-2025`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1971-L2025) (`POST /api/portal/reactivate-subscription`) ignores Stripe errors and flips `ent.status === "canceled"` to `"active"`, while [`isEntitled()`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L176-L183) returns `true` for `status === "active"` even when `current_period_end < now`.
- **Recommended Fix:**
  - In both `sweepr_crm/src/app.ts:477-506` and `server/src/app.ts:1971-2025`, allow reactivation **only** when `(ent.status === "active" || ent.status === "trialing") && ent.cancel_at_period_end === 1 && ent.current_period_end > now`, and do not swallow Stripe errors when `stripe_subscription_id` is present.
  - In [`server/src/app.ts:176-183`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L176-L183) (`isEntitled`), enforce `!e.current_period_end || now < e.current_period_end + (e.status === "past_due" ? graceDays * 86400 : 0)`.

#### [CF-05] Free Paid Add-On Provisioning on Stripe Failure (`POST /api/portal/purchase-addon`) (`critical`)
- **Skill & Class:** `ATTACK-CLASSES.md` (Business logic)
- **Source Trace:** [`server/src/app.ts:1664-1724`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1664-L1724) wraps `stripe.subscriptions.update` in `try/catch` (logging a warning on failure), uses `proration_behavior: "create_prorations"` without requiring payment settlement, and unconditionally calls `repo.grantAddon(accountId, addon)` and `syncSubscriptionToCentralCrm`.
- **Recommended Fix:**
  - Require a valid live Stripe subscription (`ent.stripe_subscription_id?.startsWith("sub_")`), pass `proration_behavior: "always_invoice"` and `payment_behavior: "error_if_incomplete"` to `stripe.subscriptions.update`, and return HTTP `402 Payment Required` inside the `catch` block before calling `repo.grantAddon`.

---

### Phase 2 Findings: High-Severity Billing, Webhooks, CORS, Licensing & Mobile Crypto

#### [CF-06] Unauthenticated Free Pro Subscription Creation & Chaining via Referrals (`high`)
- **Source Trace:** [`server/src/app.ts:911-918`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L911-L918) calls `repo.applyReferral` during `POST /api/create-subscription` *before* payment is completed, and [`server/src/db.ts:1151-1158`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1151-L1158) upgrades an unpaid `referrer` (`status: "none"`) to `status: "active"` for 30 days per referral.
- **Recommended Fix:** Remove any pre-payment `applyReferral` call; require both `referred` and `referrer` to have `status === "active"` in `repo.applyReferral` ([`server/src/db.ts:1127-1169`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1127-L1169) and [`sweepr_crm/src/db.ts:880-910`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/db.ts#L880-L910)); and cap total referral bonuses per account (e.g., max 12 referrals).

#### [CF-07] Unauthenticated Session Minting & Unbound Subscription Hijacking (`/api/confirm-subscription` & `/checkout/success`) (`high`)
- **Source Trace:** [`server/src/app.ts:1341-1371`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1341-L1371) and [`3096-3113`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L3096-L3113) only check `if (metaAccountId && accountId && metaAccountId !== accountId)`. Omitting `accountId` mints a `sweepr_session` cookie for `metaAccountId`; if `metaAccountId` is empty on a Stripe subscription, passing an attacker's `accountId` binds that subscription to the attacker.
- **Recommended Fix:** Require `Boolean(metaAccountId && accountId && metaAccountId === accountId)` and verify the subscription was created within the last 2 hours (or matches an existing session cookie) before minting `sweepr_session`.

#### [CF-08] Global 6-Digit `activation_code` Enumeration & Birthday Collision (`high`)
- **Source Trace:** [`sweepr_crm/src/app.ts:1545`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1545) (`/v1/license/activate`) and [`1772`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1772) (`/v1/license/verify-key`) call `db.findAccountByActivationKey(k)` ([`sweepr_crm/src/db.ts:1005-1033`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/db.ts#L1005-L1033)) without requiring `email` unless using `/api/auth/verify-key`.
- **Recommended Fix:** Require `email` whenever `key` is a 6-digit code (only allow email-less lookup when `HIGH_ENTROPY_LICENSE_KEY_RE` matches `SWEEPR-XXXX-XXXX-XXXX-XXXX` or when authenticated via `hasValidServiceApiKey(c)`), and ensure `generateSixDigitKey()` checks for uniqueness in `db.ts`.

#### [CF-09] Overly Broad Credentialed CORS & Cleartext HTTP Origin Trust on `/api/crm/*` (`high`)
- **Source Trace:** [`sweepr_crm/src/app.ts:158-186`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L158-L186) and [`279`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L279) enable `cors({ credentials: true })` on `/api/crm/*` for any `http://` or `https://` hostname in `allowedProductHosts`.
- **Recommended Fix:** Remove `app.use("/api/crm/*", cors(...))`, restrict `adminBasicAuth` `allowedOrigins` to `[config.publicUrl]`, and require `u.protocol === "https:" && !u.port` in `allowedCorsOrigin`.

#### [CF-10] Missing Refund/Dispute Entitlement Revocation & Premature Webhook Idempotency Commit (`high`)
- **Source Trace:**
  1. [`sweepr_crm/src/stripe.ts:163`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/stripe.ts#L163) and [`sweepr_crm/src/revenuecat.ts:47`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/revenuecat.ts#L47) commit `claimWebhookEvent` before async processing and never unclaim on error.
  2. [`sweepr_crm/src/stripe.ts:239-260`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/stripe.ts#L239-L260) does not revoke entitlements on `charge.refunded` and does not handle `charge.dispute.created`.
  3. [`server/src/stripe.ts:138-287`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L138-L287) does not handle `charge.refunded`.
- **Recommended Fix:** Add `unclaimWebhookEvent(event.id)` on webhook handler error in `sweepr_crm`; revoke entitlements on full `charge.refunded` in both `sweepr_crm/src/stripe.ts` and `server/src/stripe.ts`; and handle `charge.dispute.created` in `sweepr_crm/src/stripe.ts`.

#### [CF-11] Unverified Ed25519 License Token Signatures on Android & iOS (`high`)
- **Source Trace:**
  - Android: [`Prefs.kt:305-330`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L305-L330), [`348-350`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L348-L350), [`378-380`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L378-L380).
  - iOS: [`AccountService.swift:233-261`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountService.swift#L233-L261), [`294-296`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountService.swift#L294-L296), [`335-336`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountService.swift#L335-L336).
- **Recommended Fix:** Require a non-empty `token` whenever `active == true`, verify the Ed25519 signature over `"${parts[0]}.${parts[1]}"` against `SWEEPR_LICENSE_PUBKEY` (`t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8`), verify `claims.device_id == deviceId` and `claims.exp > now`, and persist the verified token in encrypted storage so local plaintext flags cannot unlock Pro.

#### [CF-12] iOS Encrypted Photo Vault Uses Single-Round `HKDF<SHA256>` (`high`)
- **Source Trace:** [`mobile/ios/Sources/App/CloudSavingsView.swift:99-108`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/CloudSavingsView.swift#L99-L108) derives the vault key using `HKDF<SHA256>.deriveKey` (1 iteration) instead of PBKDF2/Argon2id, and creates `Documents/CloudVault` (`:90-97`) without `FileProtectionType.complete` or `isExcludedFromBackup = true`.
- **Recommended Fix:** Use `CCKeyDerivationPBKDF` (`kCCPBKDF2`, `kCCPRFHmacAlgSHA256`, `120_000` rounds, matching Android's `PBKDF2WithHmacSHA256`) with backward-compatible decrypt fallback for existing v1 files, normalize password trimming across `list`/`encryptFile`/`decryptToRestoredFolder`, and set `FileProtectionType.complete` + `isExcludedFromBackup = true` on `Documents/CloudVault`.

#### [CF-13] Desktop Vault `remove_plaintext` Protected-Path Bypass & Unrestricted Decrypt Destination (`high`)
- **Source Trace:** [`app/src-tauri/src/cloud_commands.rs:85-94`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cloud_commands.rs#L85-L94) (`remove_plaintext` calls `std::fs::remove_file(src)` even when `shredder::validate_target(src, data_dir)` returns `Err`), and `vault_encrypt` / `vault_decrypt` (`:96-179`) do not check `duplicates::is_protected_system_path`.
- **Recommended Fix:** Return `false` immediately in `remove_plaintext` if `shredder::validate_target(src, data_dir).is_err()`, and enforce `!crate::duplicates::is_protected_system_path(...)` on `src`, `dest_dir`, and the output path in `vault_encrypt` and `vault_decrypt`.

#### [CF-14] Missing `.dockerignore` in Both Repositories (`high`)
- **Source Trace:** [`desktop_cleaner/Dockerfile:8`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/Dockerfile#L8) and [`sweepr_crm/Dockerfile:8`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/Dockerfile#L8).
- **Recommended Fix:** Create `.dockerignore` in both repository roots excluding `.git`, `**/.env`, `**/.env.*`, `**/data`, `**/*.db`, `**/*.db-*`, `**/node_modules`, `app`, and `mobile`, and guard `process.loadEnvFile(".env")` in `config.ts` so production containers rely on injected environment variables.

#### [CF-15] Geo-Pricing Currency Spoofing & Client-Controlled `amount_cents` (`high`)
- **Source Trace:** [`server/src/app.ts:680-684`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L680-L684), [`1067-1071`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1067-L1071), [`2621-2625`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2621-L2625), and [`sweepr_crm/src/app.ts:636-641`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L636-L641), [`841-855`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L841-L855).
- **Recommended Fix:** Ignore client-supplied `body.country`, `body.currency`, `?country=`, `x-country`, and `body.amount_cents` on payment/subscription creation endpoints; derive pricing strictly from server-side Geo-IP headers and catalog plan amounts.

---

### Phase 3 & Phase 4 Findings: Medium & Low Severity Hardening

- **[CF-16] Session & Device Revocation Completeness:**
  - In [`sweepr_crm/src/db.ts:823`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/db.ts#L823), always initialize `refresh_token_hash` on account creation, and in [`sweepr_crm/src/app.ts:245`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L245) enforce strict `(session.ver || "") === (acc.refresh_token_hash || "").slice(0, 12)`.
  - In [`server/src/crm.ts:788-793`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm.ts#L788-L793), rotate the account's fallback token hash when an admin revokes a device.
- **[CF-17] SSRF DNS & Redirect Hardening in SEO Backlink Verifiers:**
  - In [`server/src/seo/backlinks.ts:26-44, 73-84`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/backlinks.ts#L26-L84) and [`sweepr_crm/src/seo/backlinks.ts:39-122`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/seo/backlinks.ts#L39-L122), block IPv4-mapped IPv6 (`::ffff:*`, `::`), use `redirect: "manual"` with per-hop validation in `server`, and perform a DNS lookup (`dns.promises.lookup`) to reject hostnames resolving to loopback/private/link-local IPs.
- **[CF-18] OTP Rate-Limiter Eviction, Activation Key Separation & Pre-Auth Sync:**
  - Do not overwrite a valid 7-day activation code when sending a 15-minute login OTP (or keep activation keys distinct from ephemeral OTPs), burn login OTPs on use, and defer `findOrSyncEntitledAccountByEmail` / `db.upsertAccount` until `verify-otp` succeeds.
- **[CF-19] Win-Back & Retention Discount Enforcement:**
  - In [`server/src/db.ts:1191-1223`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1191-L1223) and [`server/src/app.ts:2028-2088`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2028-L2088), restrict `claimWinback` and `claim-retention-discount` strictly to `ent.status === "active"` and require Stripe update success when `stripe_subscription_id` is set.
- **[CF-20 / CF-21 / CF-22 / CF-27] Desktop App Native Hardening (`app/src-tauri`):**
  - In [`licensing.rs:713-776`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs#L713-L776), require `code.len() == 6` in `verify_email_otp` and remove the unauthenticated `checkout_url` fallback.
  - In [`commands.rs:2124, 2182, 1447`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L2124), [`scheduler.rs:148, 167, 182, 331`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/scheduler.rs#L148), [`battery.rs:424`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/battery.rs#L424), [`memory.rs:953`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/memory.rs#L953), and [`uninstaller.rs:525`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/uninstaller.rs#L525), resolve full `%SystemRoot%\System32\...` paths instead of bare executable names, and remove the `--data-dir` CLI override in `scheduler.rs`.
  - In [`tauri.conf.json:37`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/tauri.conf.json#L37), use `embedBootstrapper` (or verify `UninstallString` path in `installer.nsi:359`), and include `sha256` in `buildUpdateManifest()` ([`server/src/app.ts:2873`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2873)) and require it in `commands.rs:1166`.
- **[CF-23] Mobile Backup Rules & Keystore Fallback:**
  - In [`backup_rules.xml`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/res/xml/backup_rules.xml) and [`data_extraction_rules.xml`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/res/xml/data_extraction_rules.xml), explicitly `<exclude>` `file/cloud_vault`, `external/Restored`, and `sharedpref/sweepr_prefs.xml`; in [`Prefs.kt:69-88`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L69-L88), do not fall back to writing `refresh_token` into unencrypted `sweepr_prefs.xml`.
- **[CF-24 / CF-25 / CF-26] Email/CSS Escaping, CRM `safeHttpUrl`, and Account Deletion Cleanup:**
  - Validate hex colors in [`sweepr_crm/src/crm.ts:131`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/crm.ts#L131) & [`email.ts:77`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/email.ts#L77); enforce `safeHttpUrl` in [`server/public/crm/index.html:2555`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L2555); and clean up Stripe subscriptions, Central CRM state, `support_tickets`, `analytics_events`, `otps`, `referrals`, and `verification_sessions` on account deletion.
