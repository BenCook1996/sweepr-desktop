# End-to-End Fraud & Security Audit Report

> [!CAUTION]
> **Adversarial Scope & Methodology:** We audited the entire SWEEPR ecosystem from the perspective of a financially motivated attacker attempting to **(1) unlock Pro & paid add-ons without paying**, **(2) hijack existing paid subscriptions**, **(3) pay less via currency/promo manipulation**, **(4) farm free subscription time**, or **(5) retain lifetime/annual access after a refund or chargeback**.
>
> **Systems Audited:**
> 1. **Central Multi-Project CRM & Licensing Hub** ([`sweepr_crm`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts))
> 2. **SWEEPR Cleaner Web Checkout, Portal & License Server** ([`desktop_cleaner/server`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts))
> 3. **Desktop App (Rust / Tauri)** ([`licensing.rs`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs))
> 4. **Android App (Kotlin)** ([`Prefs.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt), [`DashboardViewModel.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/DashboardViewModel.kt))
> 5. **iOS App (Swift)** ([`AccountService.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountService.swift))

---

## Executive Vulnerability Matrix

| ID | Severity | Attack Surface | Vulnerability | Fraud Impact |
| :--- | :--- | :--- | :--- | :--- |
| **F-01** | **CRITICAL** | Central CRM (`sweepr_crm`) | Unauthenticated `fallbackAccountId` bypass in `getBearerAccount` (`POST /v1/entitlement`, `/v1/referral/apply`) | Mint valid Ed25519-signed `entitlement.jws` tokens for any known `account_id` without a `Bearer` token |
| **F-02** | **CRITICAL** | Central CRM (`sweepr_crm`) | Unauthenticated `POST /v1/license/refresh` | Indefinitely mint fresh 72h Ed25519 tokens using only `account_id` + `device_id` |
| **F-03** | **CRITICAL** | Cleaner Web Portal (`server`) | `POST /api/portal/purchase-addon` swallows Stripe errors & ignores unpaid prorations | Unlock `battery_care` & `cloud_vault` for £0 using a frozen/declined card |
| **F-04** | **CRITICAL** | Cleaner Checkout (`server`) | Unauthenticated session minting & subscription binding in `/checkout/success` and `/api/confirm-subscription` | Hijack portal sessions via `subscription_id` or attach a Stripe subscription missing `metadata.account_id` to an attacker's account |
| **F-05** | **HIGH** | Stripe Webhooks (`sweepr_crm` & `server`) | Missing entitlement revocation on `charge.refunded` and missing `charge.dispute.created` in `sweepr_crm` | Buy Annual Pro / Bundle, request refund or chargeback, and keep full-year Pro access |
| **F-06** | **HIGH** | Cleaner Web Portal (`server`) | Unsynced +30-day free extension (`/api/portal/claim-winback`) & £1.99 intro retention double-dipping | Extend `past_due` or £1.99 intro subscriptions by +30 free days or 50% off without Stripe sync |
| **F-07** | **HIGH** | Checkout Pricing (`sweepr_crm` & `server`) | Client-supplied `body.country` & `body.currency` trusted during Stripe checkout creation | Spoof `country`/`currency` in POST body to buy in the cheapest regional currency tier |
| **F-08** | **HIGH** | Mobile Apps (Android & iOS) | Missing Ed25519 JWS signature verification & plaintext `serverActive` flag in local storage | Bypass Pro & Battery Care via MITM proxy (`{"active": true}`) or editing `SharedPreferences` / `UserDefaults` |
| **F-09** | **MEDIUM-HIGH** | Referral System (`server` & `sweepr_crm`) | Unpaid referrer auto-upgrade to `active` + uncapped referral farming via £1.99 intro accounts | Use one £1.99 intro/trial account to grant a free 30-day active subscription to an unpaid account, or stack unlimited months |
| **F-10** | **MEDIUM** | OTP Device Linking (`server`) | Pre-authentication CRM entitlement sync in `POST /v1/account/send-otp` | Mutates local DB entitlement state for any arbitrary email before OTP verification |
| **F-11** | **MEDIUM** | Central CRM (`sweepr_crm`) | `POST /api/payment-intent` allows client-controlled `amount_cents` minimum floor (`>= 100`) | Create valid Stripe PaymentIntents for `$1.00` (`100` cents) with arbitrary plan metadata |

---

## Detailed Exploit Chains & Fixes

```mermaid
flowchart TD
    subgraph Attacker["Attacker Fraud Vectors"]
        A1["1. API Token Bypass (F-01 / F-02)"]
        A2["2. Portal & Add-On Billing Bypass (F-03 / F-06)"]
        A3["3. Checkout & Refund Abuse (F-04 / F-05 / F-07 / F-11)"]
        A4["4. Mobile Client Tampering (F-08)"]
    end

    A1 -->|"POST /v1/entitlement without Bearer token"| CRM["sweepr_crm signs genuine Ed25519 JWS"]
    A2 -->|"Click 'Add Battery Care' with frozen card"| PORTAL["try/catch swallows Stripe error -> repo.grantAddon()"]
    A3 -->|"Spoof currency or refund Annual plan"| STRIPE["Keep active Pro entitlement for 365 days"]
    A4 -->|"MITM or edit sweepr_prefs.xml / UserDefaults"| MOBILE["Android & iOS trust unsigned payload / serverActive=true"]
```

---

### F-01 [CRITICAL]: Unauthenticated `fallbackAccountId` Bypass in `sweepr_crm`
- **Vulnerable Code:** [`c:\Users\Benjamin\Downloads\sweepr_crm\src\app.ts`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1006-L1019), called at [`L1207`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1207) (`POST /v1/entitlement`) and [`L1326`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1326) (`POST /v1/referral/apply`).
- **How a Hacker Exploits It:**
  `getBearerAccount(c, body.account_id)` checks the `Authorization: Bearer <refresh_token>` header, but if no header is provided (or the token is invalid), it executes:
  ```ts
  if (fallbackAccountId) {
    return db.findAccountById(fallbackAccountId);
  }
  ```
  An attacker who learns or guesses any paid `account_id` (e.g. from referral metadata, support logs, or checkout URLs) can send `POST /v1/entitlement` with `{"account_id": "acc_...", "device_id": "<64-hex>"}` and **zero credentials** to receive a cryptographically signed Ed25519 `entitlement.jws` token.
- **Recommended Fix:**
  Remove the `fallbackAccountId` parameter from `getBearerAccount` so that a valid `Authorization: Bearer <refresh_token>` is strictly required on `/v1/entitlement`, `/v1/referral/apply`, `/v1/checkout`, `/v1/portal`, and `DELETE /v1/account`.

---

### F-02 [CRITICAL]: Unauthenticated License Refresh (`POST /v1/license/refresh`) in `sweepr_crm`
- **Vulnerable Code:** [`c:\Users\Benjamin\Downloads\sweepr_crm\src\app.ts`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L1518-L1541).
- **How a Hacker Exploits It:**
  `POST /v1/license/refresh` accepts `{ "account_id": "...", "device_id": "...", "project": "cleaner" }` without checking `Authorization: Bearer <refresh_token>`, an activation key, or a previously signed JWS token.
- **Recommended Fix:**
  Require a valid `Authorization: Bearer <refresh_token>` (via `getBearerAccount(c)`) or a valid `license_key` / `activation_code` on `/v1/license/refresh`, and verify that `account.id === body.account_id`.

---

### F-03 [CRITICAL]: Free Paid Add-On Unlock on Declined Card (`POST /api/portal/purchase-addon`)
- **Vulnerable Code:** [`c:\Users\Benjamin\Downloads\desktop_cleaner\server\src\app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src\app.ts#L1664-L1724).
- **How a Hacker Exploits It:**
  1. The user buys a cheap £1.99 monthly intro plan (or uses a virtual card and immediately freezes it / sets its spend limit to £0).
  2. In the customer portal (`/dashboard`), they click **Add Battery Care** and **Add Cloud Vault** (`POST /api/portal/purchase-addon`).
  3. In `app.ts`:
     ```ts
     if (stripe && ent.stripe_subscription_id && !ent.stripe_subscription_id.startsWith("sub_owner")) {
       try {
         // ...
         await stripe.subscriptions.update(ent.stripe_subscription_id, {
           items: [...],
           proration_behavior: "create_prorations",
         });
       } catch (err) {
         console.warn("[portal/purchase-addon] Stripe subscription item update skipped:", (err as Error).message);
       }
     }
     const updatedAddons = repo.grantAddon(accountId, addon);
     ```
     Because `proration_behavior: "create_prorations"` only queues a proration item for next month's invoice (or, if Stripe throws an error, the `catch` block swallows it!), `repo.grantAddon(accountId, addon)` and `syncSubscriptionToCentralCrm(...)` **always run unconditionally**. The attacker gets both paid add-ons unlocked immediately across Desktop, Mobile, and Central CRM without paying.
- **Recommended Fix:**
  1. When a live Stripe subscription is attached (`stripe && ent.stripe_subscription_id && !ent.stripe_subscription_id.startsWith("sub_owner")`), call `stripe.subscriptions.update` with `proration_behavior: "always_invoice"` and `payment_behavior: "error_if_incomplete"`.
  2. Do **not** swallow errors in `try / catch` — if Stripe throws or the card declines, return HTTP `402 Payment Required` and do **not** call `repo.grantAddon`.

---

### F-04 [CRITICAL]: Portal Session Hijacking & Unbound Subscription Takeover (`/checkout/success` & `/api/confirm-subscription`)
- **Vulnerable Code:** [`c:\Users\Benjamin\Downloads\desktop_cleaner\server\src\app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1327-L1386) and [`L3071-L3126`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L3071-L3126).
- **How a Hacker Exploits It:**
  1. **Session Minting Without Proof of Ownership:** If an attacker learns a `subscription_id` (`sub_...`) and calls `GET /checkout/success?subscription_id=sub_...` or `POST /api/confirm-subscription` with `{"subscriptionId": "sub_..."}` (omitting `accountId`), the check `if (metaAccountId && accountId && metaAccountId !== accountId)` is bypassed because `accountId` is empty! The server then resolves `resolvedAccount` from `metaAccountId` and issues a signed `sweepr_session` cookie for the victim's account.
  2. **Unbound Subscription Takeover:** If a Stripe subscription was created without `metadata.account_id` (`metaAccountId === ""`), passing `account_id=acc_attacker` binds that Stripe subscription to `acc_attacker`.
- **Recommended Fix:**
  1. Require `metaAccountId` to be non-empty **and** require `accountId === metaAccountId` before setting `sweepr_session` on `/checkout/success` or `/api/confirm-subscription`.
  2. Only auto-mint a `sweepr_session` cookie on `/checkout/success` or `/api/confirm-subscription` if the subscription was created recently (e.g. within the last 2 hours, `now() - sub.created < 7200`), or the user is already authenticated with that `sweepr_session`.

---

### F-05 [HIGH]: Keep Full-Year Pro Access After Refund or Chargeback (`charge.refunded` & `charge.dispute.created`)
- **Vulnerable Code:**
  - [`c:\Users\Benjamin\Downloads\desktop_cleaner\server\src\stripe.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L138-L287)
  - [`c:\Users\Benjamin\Downloads\sweepr_crm\src\stripe.ts`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/stripe.ts#L239-L260)
- **How a Hacker Exploits It:**
  1. In `desktop_cleaner/server/src/stripe.ts`, `charge.refunded` is not handled at all. If a user purchases an Annual plan and gets a refund on the charge (without the subscription object being deleted in Stripe), their local entitlement remains `active` for 365 days.
  2. In `sweepr_crm/src/stripe.ts`, `charge.refunded` records a refunded invoice in SQLite, **but never updates the account's entitlement status to `canceled`**, and `charge.dispute.created` is not handled at all!
- **Recommended Fix:**
  - In `desktop_cleaner/server/src/stripe.ts`: Add a `charge.refunded` handler that revokes the account's entitlement (`repo.setStatus(account.id, "canceled")`) and syncs the revocation to Central CRM when a charge is fully refunded (`charge.refunded && charge.amount_refunded >= charge.amount`). Also sync `charge.dispute.created` to Central CRM.
  - In `sweepr_crm/src/stripe.ts`: Update `charge.refunded` to revoke the account's active entitlements (`status: "canceled"`) on full refund, and add a `charge.dispute.created` handler that suspends/cancels all entitlements for the disputed customer.

---

### F-06 [HIGH]: Free +30-Day Extension Without Stripe Sync & £1.99 Intro Retention Abuse
- **Vulnerable Code:**
  - [`c:\Users\Benjamin\Downloads\desktop_cleaner\server\src\app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2028-L2088) (`/api/portal/claim-retention-discount`)
  - [`c:\Users\Benjamin\Downloads\desktop_cleaner\server\src\app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2829-L2840) (`/api/portal/claim-winback`)
  - [`c:\Users\Benjamin\Downloads\desktop_cleaner\server\src\db.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1191-L1223) (`claimWinback`)
- **How a Hacker Exploits It:**
  1. `repo.claimWinback` allows accounts in `past_due` status (failed payment!) to extend `current_period_end` by `+30 days` and flips their status back to `active` (`const nextStatus = ent.status === "trialing" ? "trialing" : "active"`).
  2. Neither `/api/portal/claim-winback` nor `claimWinback` updates Stripe's billing cycle, and `/api/portal/claim-retention-discount` swallows Stripe errors.
  3. A user on a `trialing` subscription can claim winback or retention discounts before paying anything.
- **Recommended Fix:**
  - Restrict `claimWinback` and `claim-retention-discount` strictly to `ent.status === "active"` (reject `past_due`, `trialing`, `canceled`, `disputed`).
  - In `/api/portal/claim-retention-discount`, if `stripe && ent.stripe_subscription_id` is present and `stripe.subscriptions.update` fails, return HTTP `502`/`400` rather than marking the discount claimed locally.

---

### F-07 [HIGH]: Geo-Pricing / Currency Spoofing on Checkout
- **Vulnerable Code:**
  - [`c:\Users\Benjamin\Downloads\desktop_cleaner\server\src\app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L680-L684), [`L1067-L1071`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1067-L1071), [`L2621-L2625`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2621-L2625)
  - [`c:\Users\Benjamin\Downloads\sweepr_crm\src\app.ts`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L636-L641), [`L841-L846`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L841-L846)
- **How a Hacker Exploits It:**
  Checkout endpoints pass `body.country` and `body.currency` from the client's JSON payload directly into `resolvePricingForRequest(...)`. An attacker in a higher-priced region can send `{"country": "IN", "currency": "inr"}` (or any lower-priced currency) to pay less.
- **Recommended Fix:**
  On payment creation endpoints (`/api/web-checkout`, `/api/create-subscription`, `/v1/checkout`, `/api/checkout`, `/api/payment-intent`), resolve pricing strictly from server-detected Geo-IP headers (`resolvePricingForRequest(c, { trustProxy })`) instead of accepting client-supplied `body.country` / `body.currency` overrides.

---

### F-08 [HIGH]: Mobile Client JWS Signature Verification & Local Storage Tampering (Android & iOS)
- **Vulnerable Code:**
  - Android: [`Prefs.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L304-L329), [`DashboardViewModel.kt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/DashboardViewModel.kt#L298-L327)
  - iOS: [`AccountService.swift`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountService.swift#L233-L261)
- **How a Hacker Exploits It:**
  1. **Unsigned JWS / Plain JSON Fallback:** Unlike the Desktop Rust app ([`licensing.rs`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs#L172-L202)) which verifies the Ed25519 signature against `SWEEPR_LICENSE_PUBKEY`, Android and iOS only base64url-decode the JWS payload (`parts[1]`) without verifying `parts[2]` (the Ed25519 signature), and if `token` is absent in the HTTP response, they trust `"active": true` from raw JSON.
  2. **Plaintext `serverActive` Persistence:** On Android (`SharedPreferences` key `server_active`) and iOS (`UserDefaults` key `sweepr_linked_account_v1`), `serverActive` is stored as a plaintext boolean outside Keystore/Keychain.
- **Recommended Fix:**
  1. Cryptographically verify the Ed25519 signature (`parts[2]`) of the JWS token against `SWEEPR_LICENSE_PUBKEY` (`t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8`) on both iOS (`CryptoKit.Curve25519.Signing.PublicKey`) and Android (Ed25519 public key verification + HMAC integrity binding in Android Keystore).
  2. Require a valid signed JWS token whenever `active == true` from `/v1/entitlement` and `/v1/account/verify-otp`, and persist the signed JWS token (or Keystore/Keychain-protected state) so flipping `server_active` in `SharedPreferences` / `UserDefaults` cannot unlock Pro.

---

### F-09 [MEDIUM-HIGH]: Unpaid Referrer Auto-Upgrade & Referral Farming (`POST /v1/referral/apply`)
- **Vulnerable Code:**
  - [`c:\Users\Benjamin\Downloads\desktop_cleaner\server\src\db.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1127-L1169) (`applyReferral`)
  - [`c:\Users\Benjamin\Downloads\sweepr_crm\src\db.ts`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/db.ts#L880-L910) (`applyReferral`)
- **How a Hacker Exploits It:**
  1. In `desktop_cleaner/server/src/db.ts` (lines 1151–1158), if Account A (`referrer`) has `status === "none"` (unpaid free account), and Account B (`referred`) applies Account A's referral code, `applyReferral` **upgrades Account A from `none` to `status: "active", plan: "monthly"` for 30 days for free**!
  2. A `trialing` account can apply a referral code in `/v1/referral/apply` (because `isEntitled` returns `true` for `trialing`), meaning an attacker can spin up free trials and grant infinite +30-day extensions to their main account without ever paying a cent!
- **Recommended Fix:**
  1. In `/v1/referral/apply`, require the referred account (`caller`) to have `ent.status === "active"` (reject `trialing` and `past_due`).
  2. In `applyReferral`, require the referrer to also have an existing paid entitlement (`status === "active"` or `"trialing"` or `"past_due"`, not `"none"`), and cap total referral bonus extensions (e.g. max 12 referrals per account).

---

### F-10 [MEDIUM]: Pre-Authentication CRM Sync in `POST /v1/account/send-otp`
- **Vulnerable Code:** [`c:\Users\Benjamin\Downloads\desktop_cleaner\server\src\app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2384-L2412).
- **How a Hacker Exploits It:**
  `POST /v1/account/send-otp` calls `findOrSyncEntitledAccountByEmail(email)` *before* the user has verified the 6-digit OTP code. Any unauthenticated request can trigger Stripe/CRM API lookups and write account/entitlement records into local SQLite for arbitrary emails.
- **Recommended Fix:**
  In `/v1/account/send-otp`, check local `repo.accountByEmail(email)` first, and if not found locally, only perform a read-only check (or send the OTP code to the email and defer `findOrSyncEntitledAccountByEmail(email)` until `/v1/account/verify-otp` has verified the 6-digit code).

---

### F-11 [MEDIUM]: Client-Controlled `amount_cents` in `sweepr_crm` (`POST /api/payment-intent`)
- **Vulnerable Code:** [`c:\Users\Benjamin\Downloads\sweepr_crm\src\app.ts`](file:///c:/Users/Benjamin/Downloads/sweepr_crm/src/app.ts#L848-L855).
- **How a Hacker Exploits It:**
  In `sweepr_crm/src/app.ts`, `POST /api/payment-intent` contains:
  ```ts
  const amountCents = Math.max(100, Number(body.amount_cents || planObj?.amountCents || pricing.annualAmount));
  ```
  Because `body.amount_cents` takes precedence over `planObj?.amountCents`, a caller can pass `{"plan": "annual", "amount_cents": 100}` to create a Stripe PaymentIntent for `$1.00` (`100` cents) tagged with `plan: "annual"` metadata.
- **Recommended Fix:**
  Compute `amountCents` strictly from server-side `planObj.amountCents` (plus verified server-side add-on prices), ignoring client-supplied `body.amount_cents`.
