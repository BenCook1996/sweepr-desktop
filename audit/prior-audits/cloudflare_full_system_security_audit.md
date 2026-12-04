# SWEEPR Cleaner — Full-System Deep Security Audit (Cloudflare Methodology)

> [!IMPORTANT]
> **Audit Scope & Methodology**
> Performed using the **Cloudflare `security-audit` skill** (`SKILL.md` + all 10 domain hunting modules: `ATTACK-CLASSES`, `WEB-PROTOCOL-AND-AUTH`, `CLIENT-SIDE`, `CLOUD-AND-DEPLOYMENT`, `DATA-ISOLATION-AND-LIFECYCLE`, `DESKTOP-MOBILE-AND-LOCAL-IPC`, `MEMORY-SAFETY-AND-BINARY`, `PROTOCOLS-RPC-AND-MESSAGING`, `RESOURCE-EXHAUSTION-AND-AVAILABILITY`, and `SUPPLY-CHAIN-AND-RELEASE`).
> Every finding below has been verified line-by-line against current source code and includes the **exact `file:line` location**, **attack class**, **crossed trust boundary**, **root cause**, and **concrete code solution**.

---

## Executive Summary (62 Total Findings)

| Severity | Count | Key Concentration Areas |
| :--- | :---: | :--- |
| **CRITICAL** | **8** | Unpaid `/checkout/success` activation (`redirect_status=succeeded`), zero-click paid account takeover in `/v1/checkout`, hardcoded Softpedia production backdoor token & OTP (`749204`), unauthenticated Google Play receipt bypass & account takeover, unrevoked 1-year free SEPA `"processing"` override, Android deep-link CSRF auto-approving desktop QR challenges, macOS DMG unauthenticated localhost `/__tauri_ipc__` HTTP bridge |
| **HIGH** | **18** | Desktop auto-updater GitHub fallback skipping Ed25519 signature check, `is_trusted_update_url` prefix bypass, `safety::is_within` lexical `..` traversal, quarantine restore arbitrary home-directory overwrite, Android Ed25519 `return !providerFound` fail-open on Android 8–12, iOS Face ID vault `completion(true)` fail-open, CSRF bypasses on device-link & admin empty-body POSTs, Railway CGNAT shared rate-limit bucket, `order.html` raw PAN fallback & redirect sink |
| **MEDIUM** | **25** | Symlink/NTFS junction traversal in cloud sync, `winsqlite3.dll` DLL search-order hijacking, `{@html qrSvg}` & `dashboard.html` DOM XSS sinks, plaintext vault password caching, `cdn.tailwindcss.com` without SRI, `sweepr_order_draft` `localStorage` PII & `/privacy`/`/terms` redirect trap, SEO backlink verifier DNS rebinding TOCTOU, unauthenticated crash email flood |
| **LOW / HARDENING** | **11** | DIY PRNG & modulo bias in password/nonce generation, `machine-uid` key derivation, `Dockerfile` running as `root` (omitted `USER node`), ephemeral fallback keys on startup, diagnostic log redaction & rotation gaps, exposed prototype HTML files |

```mermaid
flowchart TD
  subgraph WebAndServer["Website, Payments & Railway Server (server/)"]
    S1["Payments & Webhooks (CRIT-01..04, HIGH-01..05, MED-01..04)"]
    S2["Auth, Login, OTP & QR Pairing (CRIT-05, HIGH-06..09, MED-05..07)"]
    S3["Railway, Proxy & SEO Infra (HIGH-10, MED-08..10, LOW-01..04)"]
    S4["Client-Side Web & CRM DOM (HIGH-11, MED-11..15, LOW-05..06)"]
  end
  subgraph Desktop["Desktop App: Rust, Tauri, Svelte & NSIS (app/)"]
    D1["Updater & Path Safety (HIGH-12..15)"]
    D2["WebView, Vault & OS Boundaries (MED-16..23, LOW-07..10)"]
  end
  subgraph MobileAndCI["Mobile Apps (Android/iOS) & Supply Chain (mobile/, scripts/, .github/)"]
    M1["Android Kotlin & Play Billing (CRIT-06, HIGH-16..19, MED-24..26, LOW-11..12)"]
    M2["iOS Swift & Biometric Vault (HIGH-20..21, MED-27..28)"]
    M3["macOS Runtime & CI/CD Pipeline (CRIT-07..08, HIGH-22..23, MED-29)"]
  end
```

---

## Domain 1: Payments, Checkout, Subscriptions & Webhooks (`server/src/`)

### [CRIT-01] Unauthenticated Free Pro Subscription Bypass via `?redirect_status=succeeded` on `GET /checkout/success`
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5456-L5544)
- **Attack Class:** Business Logic / State Machine Violation & Session Fixation
- **Trust Boundary:** Untrusted query parameters (`redirect_status`, `payment_intent`, `subscription_id`, `account_id`) on `GET /checkout/success` $\rightarrow$ Active Pro Entitlement & Signed `sweepr_session` Cookie
- **Issue:**
  1. `POST /api/create-subscription` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2350)) creates a Stripe subscription with `payment_behavior: "default_incomplete"` (`status: "incomplete"`) and returns `subscriptionId` and `accountId` before any payment occurs.
  2. In `GET /checkout/success` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5490-L5517)):
     ```ts
     let piSucceeded = redirectStatus === "succeeded";
     if (!piSucceeded && paymentIntentId) {
       try {
         const piObj = await stripe.paymentIntents.retrieve(paymentIntentId);
         if (piObj.status === "succeeded" || piObj.status === "processing") piSucceeded = true;
       } catch {}
     }
     ...
     const effectiveSub = (sub.status === "incomplete" && piSucceeded)
       ? { ...sub, status: "active" as Stripe.Subscription.Status }
       : sub;
     syncSubscription(repo, effectiveSub, metaAccountId);
     ```
  3. Because `piSucceeded` is initialized to `redirectStatus === "succeeded"` directly from the URL query string (and `paymentIntentId` is never checked to belong to `sub.latest_invoice`), visiting `/checkout/success?web=1&subscription_id=sub_...&account_id=acc_...&redirect_status=succeeded` activates any unpaid `incomplete` subscription in SQLite and Central CRM, sets a 30-day `sweepr_session` portal cookie, and emails a 7-day Subscription Activation Key without paying.
- **Solution:**
  Never trust `redirect_status` or an unlinked `payment_intent` query parameter. Expand `latest_invoice.payment_intent` directly from the retrieved Stripe `Subscription` object:
  ```ts
  const sub = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ["latest_invoice.payment_intent"],
  });
  const metaAccountId = sub.metadata?.sweepr_account_id;
  if (!metaAccountId || (accountId && metaAccountId !== accountId)) {
    return c.redirect("/order?error=payment_incomplete", 302);
  }
  const latestInv = typeof sub.latest_invoice === "object" && sub.latest_invoice ? (sub.latest_invoice as any) : null;
  const subPi = latestInv && typeof latestInv.payment_intent === "object" ? (latestInv.payment_intent as Stripe.PaymentIntent) : null;
  const piSucceeded = subPi?.status === "succeeded";
  ```

---

### [CRIT-02] Zero-Click Paid Account Takeover, Victim Device Eviction & Subscription Theft in `POST /v1/checkout`
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4838-L4909), [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L545-L554)
- **Attack Class:** Access Control / Account Linking & Identity Collision
- **Trust Boundary:** Anonymous device (`POST /v1/accounts` at [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4231)) $\rightarrow$ Entitled Customer Account (`entitledAcc`)
- **Issue:**
  - Any anonymous client can call `POST /v1/accounts` to get a free Bearer token and then call `POST /v1/checkout` passing a paying customer's `email` and the attacker's `device_id`.
  - Without verifying that the caller owns `body.email` via OTP, lines `4861-4906` call `findOrSyncEntitledAccountByEmail(email)`:
    1. If the victim already has 5 linked devices, lines `4871-4876` **delete the victim's oldest active device** (`DELETE FROM devices WHERE id = ?`).
    2. Lines `4880-4906` mint a new `refreshToken`, attach `sha256(refreshToken)` to `entitledAcc.id`, sign an Ed25519 entitlement JWS (`token`), and return `{ already_active: true, token, refresh_token, account_id: entitledAcc.id }` to the attacker.
    3. Because `repo.accountByTokenHash` ([db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L545-L554)) resolves any device's `token_hash` to its parent `Account`, the attacker now has full control over the victim's account (including `DELETE /v1/account`, which cancels the victim's Stripe subscription).
- **Solution:**
  In `POST /v1/checkout`, only auto-link if `entitledAcc.id === account.id` (meaning the caller already authenticated as that account). If `entitledAcc.id !== account.id`, never link the device or return `token`/`refresh_token`; return `{ already_active: false, requires_otp: true, email }` and require `/v1/account/send-otp` + `/v1/account/verify-otp`.

---

### [CRIT-03] Unauthenticated Google Play Receipt Forgery & Victim Account Takeover in `POST /v1/billing/google-play/verify`
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4665-L4836)
- **Attack Class:** Business Logic / Authentication Bypass / Receipt Verification Fail-Open
- **Trust Boundary:** Unauthenticated HTTP POST $\rightarrow$ Entitlement Authority & Victim Account (`accountByEmail` / `accountById`)
- **Issue:**
  1. **Receipt Verification Fails Open ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4703-L4716)):**
     - Verification is skipped completely if `process.env.GOOGLE_PLAY_ACCESS_TOKEN` is unset.
     - `GOOGLE_PLAY_ACCESS_TOKEN` is a static environment variable, whereas Google OAuth2 access tokens expire after 3600 seconds (1 hour).
     - Even when set, line `4710` only rejects HTTP `404` or `410` (`if (gpRes.status === 404 || gpRes.status === 410)`). Statuses `400`, `401` (expired token), `403`, `500`, or network errors (`catch`) **fail open** and grant a 365-day Pro subscription!
     - Even on HTTP `200`, the response JSON is never inspected to verify `subscriptionState === "SUBSCRIPTION_STATE_ACTIVE"` or `lineItems[0].productId === productId`, and `pkg` is read from untrusted `body.package_name`.
  2. **Unauthenticated Account Takeover ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4682-L4734)):**
     - If the caller omits `Authorization` and passes `email: "victim@example.com"` or `account_id: "acc_..."`, lines `4684-4689` look up the victim's account, line `4731` mints a new `refresh_token` attached to the victim's account, line `4780` overwrites `entitlements.stripe_subscription_id` with `gp_...`, and lines `4824-4835` return `refresh_token`, `token`, and `email: account.email` to the attacker.
- **Solution:**
  1. Require authenticated account ownership (`resolvePortalOrBearerOrOtpAccount`) before binding to any existing account; never look up unauthenticated `body.email` or `body.account_id`.
  2. Hardcode `const pkg = "com.sweepr.app";`.
  3. Mint short-lived Google OAuth2 tokens dynamically from a service account (`GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` via `googleAccessToken()`), fail closed (`503`/`402`) when unconfigured or `!gpRes.ok`, and verify `gpData.subscriptionState === "SUBSCRIPTION_STATE_ACTIVE"` and `lineItems[0].productId === productId`.

---

### [CRIT-04] Unrevoked 1-Year Free Pro Access via SEPA Direct Debit `"processing"` Override + `syncSubscription` Incomplete Guard
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2123-L2187), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2250-L2267), [stripe.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L86-L95), [stripe.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L319-L349)
- **Attack Class:** Chained Business Logic / State Machine Violation
- **Trust Boundary:** Unsettled SEPA IBAN (`confirmedPi.status === "processing"`) $\rightarrow$ Permanent Active Entitlement across Failed Webhook
- **Issue:**
  - Submitting any syntactically valid mod-97 IBAN with `paymentMethod: "sepa_debit"` causes `stripe.paymentIntents.confirm` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2143)) to return `confirmedPi.status === "processing"`, while the Stripe subscription remains `status: "incomplete"` for several business days.
  - Lines `2160-2164` and `2250-2252` force `effectiveSub` to `status: "active"` and call `syncSubscription(repo, effectiveSub, accountId)`, granting a 1-year `"active"` entitlement in SQLite.
  - Days later, when the unfunded/fake IBAN debit fails settlement, Stripe fires `invoice.payment_failed` and `customer.subscription.updated` where `sub.status` is still `"incomplete"` (and then `"incomplete_expired"`).
  - In `syncSubscription` ([stripe.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L88-L95)):
    ```ts
    const shouldUpdateEntitlement =
      !isExistingActive ||
      isNewStatusActive ||
      (existingEnt?.stripe_subscription_id === sub.id && sub.status !== "incomplete" && sub.status !== "incomplete_expired");
    ```
    Because `isExistingActive` is `true` and `sub.status` is `"incomplete"` / `"incomplete_expired"`, `shouldUpdateEntitlement` evaluates to **`false`**, ignoring the bank rejection and leaving the 1-year Pro subscription active forever.
- **Solution:**
  In [stripe.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L88-L95) and the `invoice.payment_failed` handler ([stripe.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L324-L330)), if `existingEnt?.stripe_subscription_id === sub.id` and `invoice.payment_failed` fires (or `sub.status === "incomplete_expired"`), downgrade the provisional `"active"` status to `"canceled"` / `"past_due"`.

---

### [HIGH-01] Infinite Free 30-Day Pro Trial Minting & Chained Self-Referral Extension (Up to 390 Days Free) in `POST /v1/referral/apply`
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4646-L4662), [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L191-L194), [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1389-L1449)
- **Attack Class:** Business Logic / Feature Abuse
- **Trust Boundary:** Anonymous free account (`POST /v1/accounts`) $\rightarrow$ Active/Trialing Entitlement for self and referrer
- **Issue:**
  1. `POST /v1/referral/apply` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4646)) has no rate limiter and allows any anonymous account created via `POST /v1/accounts` to redeem a referral code without making a purchase.
  2. `generateReferralCode(accountId)` ([db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L191-L194)) is deterministically derived from `sha256("sweepr-ref:" + accountId)`, and `"SOFTPEDIA"` is hardcoded in [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1701).
  3. `repo.applyReferral` ([db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1398)) accepts `refEnt.status === "trialing"` as a valid referrer and immediately adds +30 days to the referrer's `current_period_end` (up to 12 times = +360 days). An attacker who redeems one code becomes `"trialing"` and can then loop 12 anonymous `POST /v1/accounts` + `POST /v1/referral/apply` calls against their own referral code to get **390 days of free Pro**.
- **Solution:**
  Add rate limiting to `/v1/referral/apply`, generate referral codes from CSPRNG (`randomToken`), and in `repo.applyReferral` ([db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1398)) require the referrer to have a paid active subscription (`refEnt.status === "active" && (refEnt.stripe_subscription_id || (referrer.total_spend_cents ?? 0) > 0)`).

---

### [HIGH-02] Stripe Webhook Signature Failure Fallback (`stripe.events.retrieve`) Enables Replay & Stripe API Rate-Limit DoS
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5349-L5364)
- **Attack Class:** Protocols, RPC, and Messaging — Untrusted Producer / Replay / Resource Exhaustion
- **Trust Boundary:** Unauthenticated `POST /webhooks/stripe` $\rightarrow$ Outbound Stripe API & `handleStripeEvent`
- **Issue:**
  When `stripe.webhooks.constructEventAsync` fails (`event === null`), lines `5351-5364` parse the unverified JSON body and call `await stripe.events.retrieve(evtId)` whenever any non-empty `stripe-signature` header is present. This bypasses the 300-second HMAC replay window, allows cross-project event replay if a Stripe account is shared, and lets an unauthenticated attacker flood `/webhooks/stripe` with fake `evt_...` IDs to exhaust the server's Stripe API rate limits.
- **Solution:**
  Remove the `stripe.events.retrieve(evtId)` fallback in [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5351-L5364) and reject invalid webhook signatures immediately with HTTP `400`.

---

### [HIGH-03] Pre-Payment Account Profile/Stripe Customer Overwrite & Post-Checkout Session Hijacking on Existing Accounts
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1326-L1380), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1863-L1937), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2166-L2178), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2416-L2434)
- **Attack Class:** Access Control / Pre-Auth State Mutation / Account Takeover
- **Trust Boundary:** Unauthenticated checkout caller supplying an existing user's `email` $\rightarrow$ Victim `accounts` row, Stripe `Customer` object & `sweepr_session` cookie
- **Issue:**
  1. When an unauthenticated caller submits an existing user's email (whose subscription is `paused`, `canceled`, or `past_due`) to `POST /api/create-subscription` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1863)) or `POST /api/web-checkout`, lines `1901` and `1910-1917` overwrite the victim's `name`, `country`, and Stripe Customer `name`/`address` **before any payment is verified**.
  2. If checkout completes for a pre-existing account (`existing !== undefined`) when the caller was not logged in as that account, setting `sweepr_session` for `existing.id` grants immediate access to the victim's historical invoices (`/api/portal/invoices`), linked devices, and account deletion (`/api/portal/delete-account`).
- **Solution:**
  Do not mutate an existing account's profile or Stripe Customer record before payment succeeds unless already authenticated as `existing.id`, and if `wasExistingAccount && !alreadyAuthenticatedAsAccount`, require verifying the 6-digit Activation Key sent to `email` before issuing `sweepr_session`.

---

### [HIGH-04] Geo-Pricing / Currency Spoofing via `X-Timezone` Header Priority & Add-on Minor-Unit Currency Mismatch
- **Location:** [pricing.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pricing.ts#L904-L947), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2784-L2835), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4847-L4852)
- **Attack Class:** Business Logic — Price & Currency Manipulation
- **Trust Boundary:** Client-controlled `X-Timezone` header / body fields $\rightarrow$ Subscription & Add-on Pricing Tier
- **Issue:**
  1. In `resolvePricingForRequest` ([pricing.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pricing.ts#L918-L922)), the client-supplied `x-timezone` header is evaluated **before** trusted GeoIP headers (`cf-ipcountry`) or socket IP lookup (`getCountryFromIp`), allowing any caller to spoof `X-Timezone` to obtain lower regional pricing.
  2. In `POST /v1/checkout` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4847-L4852)), `allowQueryOverride: true` lets clients pass arbitrary `country`/`currency`.
  3. In `POST /api/portal/purchase-addon` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2784-L2835)), `currency` is read from `firstPrice?.currency` on the Stripe subscription (which `/api/create-subscription` at line `1975` can set to `huf`, `ron`, `czk`, `dkk`, `nok`), while `tierPricing = getPricingForCountryOrCurrency(account.country, currency)` falls back to `gbp` (`999` pence) if `currency` is not in `PRICING_BY_CURRENCY`, resulting in `amountCents: 999` billed in `huf` (9.99 HUF $\approx$ $0.03 USD).
- **Solution:**
  1. In `resolvePricingForRequest` ([pricing.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pricing.ts#L904-L947)), evaluate trusted proxy GeoIP (`cf-ipcountry` when `TRUST_CLOUDFLARE=1`) and socket IP lookup **before** falling back to `x-timezone`.
  2. In `POST /api/portal/purchase-addon` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2786-L2797)), always set `const currency = tierPricing.currency;` so the currency code and minor-unit amount always come from the same `RawCurrencyTier`.

---

### [HIGH-05] Server-Side Raw Card PAN Fallback (`confirmOnServer` + `cardNumber`) Violates PCI-DSS SAQ-A
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2076-L2122), [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L1267-L1291), [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2716-L2760)
- **Attack Class:** Business Logic / PCI-DSS Cardholder Data Exposure
- **Trust Boundary:** Client Browser (`order.html`) $\rightarrow$ Application Server (`POST /api/create-subscription`)
- **Issue:**
  If `/api/checkout-config` or `js.stripe.com` fails to load in a user's browser, `enableFallbackCardInputs()` in `order.html` exposes plain HTML `<input>` fields (`#fallbackCardNumber`, `#fallbackCardExpiry`, `#fallbackCardCvc`) and `triggerCheckout` ([order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2758)) transmits `cardNumber: rawNum` (the raw 16-digit credit card PAN) in the JSON body to `POST /api/create-subscription`. Receiving raw PANs on the server violates PCI-DSS SAQ-A and always fails in live Stripe mode (`sk_live_`) where `confirmOnServer` maps numbers to test tokens (`tok_visa`).
- **Solution:**
  Remove `cardNumber` transmission from `order.html` in production (only allow test-token simulation when `checkoutConfig.devMode === true` / `pk_test_`), and in [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2076) reject `confirmOnServer` / `cardNumber` whenever `isLiveStripe` is `true`.

---

### [MED-01] RevenueCat Webhook Add-on Expiration Cancels Base Pro, Standalone Add-on Grants Full Pro & Cross-Platform Overwrite
- **Location:** [revenuecat.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/revenuecat.ts#L52-L113), [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L762-L776)
- **Attack Class:** Protocols, RPC, and Messaging — Identity & Entitlement State Desync
- **Trust Boundary:** RevenueCat Webhook (`/webhooks/revenuecat`) $\rightarrow$ SQLite `entitlements`
- **Issue:**
  1. When `event.type === "EXPIRATION"` fires for an add-on (`isAddon === true`), `newStatus` becomes `"canceled"` ([revenuecat.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/revenuecat.ts#L13)) and `repo.upsertEntitlement` overwrites the user's base Pro subscription status to `"canceled"`.
  2. Conversely, if a free user purchases only a `$9.99/yr` add-on (`resolvedPlan = "addon_only"`), `newStatus` is set to `"active"`, which grants full 5-device SWEEPR Pro access across all `/v1/entitlement` and `/api/me` checks.
  3. If an account already has an active Stripe subscription (`sub_...`), a RevenueCat webhook for the same `app_user_id` overwrites `stripe_subscription_id` with `event.original_transaction_id`.
- **Solution:**
  In [revenuecat.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/revenuecat.ts#L94-L113):
  - When `isAddon` is `true`, only add/remove the add-on in `addons_list` without changing `existing.status` (unless `existing` has no active base plan) or overwriting a `sub_...` `stripe_subscription_id`.
  - Do not grant base Pro (`status: "active"`) when `resolvedPlan === "addon_only"`.

---

### [MED-02] Portal Win-Back (+30 Free Days) Local/Stripe Desync & Free Trial Abuse
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5073-L5084), [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1471-L1503)
- **Attack Class:** Business Logic — State Desynchronization
- **Trust Boundary:** Authenticated portal user (`POST /api/portal/claim-winback`) $\rightarrow$ SQLite `entitlements` vs. Stripe `Subscription`
- **Issue:**
  `repo.claimWinbackOffer` adds `30 * 86400` seconds to `entitlements.current_period_end` in SQLite without updating the Stripe subscription's `trial_end`, and allows free `"trialing"` users (who have never paid) to claim +30 free days. For paying Stripe users, Stripe still bills them on the original renewal date and the next Stripe webhook overwrites `current_period_end`.
- **Solution:**
  In `POST /api/portal/claim-winback` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5073-L5084)), require `ent.status === "active"` with a paid `ent.stripe_subscription_id?.startsWith("sub_")`, and call `await stripe.subscriptions.update(ent.stripe_subscription_id, { trial_end: result.newPeriodEnd, proration_behavior: "none" })`.

---

### [MED-03] `charge.refunded` Webhook Cancels Entire Pro Entitlement on Add-on Refund & Leaves Stripe Subscription Active on Main Refund
- **Location:** [stripe.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L364-L392)
- **Attack Class:** Business Logic — Rollback and Recovery Desync
- **Trust Boundary:** Stripe `charge.refunded` webhook $\rightarrow$ Account Entitlement & Stripe Subscription state
- **Issue:**
  Refunding a `$9.99` add-on invoice triggers `charge.refunded`, which unconditionally calls `repo.setStatus(account.id, "canceled")` ([stripe.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L372)), revoking the customer's main Pro plan. Conversely, refunding a main subscription charge sets SQLite status to `"canceled"` without canceling the Stripe subscription in Stripe (`stripe.subscriptions.cancel`), causing the customer to be billed again next period.
- **Solution:**
  In `charge.refunded` ([stripe.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/stripe.ts#L364-L392)), check if the refunded charge/invoice is for an add-on (`sweepr_addon`) and remove only that add-on; otherwise cancel the underlying Stripe subscription (`stripe.subscriptions.cancel`) in addition to updating SQLite.

---

## Domain 2: Auth, Login, OTP, Session Cookies, QR Pairing & 5-Device Limit (`server/src/`)

### [CRIT-05] Hardcoded Production Backdoor Account, Static Bearer Token (`softpedia-editorial-review-token-2026`) & 10-Year Reusable OTP (`749204`) Seeded on Startup
- **Location:** [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L431), [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1700-L1733)
- **Attack Class:** Cryptography and Secrets — Hardcoded Production Credentials
- **Trust Boundary:** Source code knowledge $\rightarrow$ Authenticated 10-Year Pro Account (`acc_editorial_softpedia`)
- **Issue:**
  `seedEditorialAndEmailAutomationDefaults(db)` runs unconditionally on every server startup and seeds `andrei.verdeanu@softpedia.com` (`acc_editorial_softpedia`) with:
  - A known static Bearer token `"softpedia-editorial-review-token-2026"` (`sha256("softpedia-editorial-review-token-2026")` in `accounts` and `devices`).
  - A 10-year active Pro + `battery_saver,cloud_backup` entitlement.
  - A 10-year 6-digit OTP `"749204"` (`INSERT OR REPLACE INTO otps ... VALUES (?, ?, ?, 0)`), resetting `attempts = 0` on every restart.
- **Solution:**
  Remove the hardcoded account, static token, and static OTP from `seedEditorialAndEmailAutomationDefaults` in [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1700-L1733), and add a one-time cleanup query `DELETE FROM otps WHERE email = 'andrei.verdeanu@softpedia.com'; DELETE FROM accounts WHERE id = 'acc_editorial_softpedia';`.

---

### [HIGH-06] Missing CSRF Protection (`isSameOriginRequest`) on Cookie-Authenticated Device-Link & Checkout Endpoints
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1326), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1382), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L3675), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L3914)
- **Attack Class:** Web Protocol & Auth — Cross-Site Request Forgery (CSRF) & Login CSRF
- **Trust Boundary:** Third-party website in victim's browser $\rightarrow$ Cookie-authenticated endpoints (`sweepr_session`)
- **Issue:**
  - `POST /api/device-link/create-token` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L3675)) and `POST /api/device-link/approve` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L3914)) authenticate via `resolvePortalOrBearerOrOtpAccount`, which accepts the `sweepr_session` cookie (`SameSite=Lax`), **without calling `isSameOriginRequest`**.
  - Because `POST /api/device-link/approve` calls `c.req.json().catch(() => ({}))` without checking `Content-Type`, a cross-origin `<form method="POST">` or `fetch(..., { mode: "no-cors", credentials: "include" })` can trigger actions or approve a desktop QR challenge if top-level navigation / Lax rules are bypassed.
  - Likewise, `POST /api/confirm-subscription` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1382)) and `POST /api/checkout-session` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1326)) set `sweepr_session` without verifying `isSameOriginRequest` (Login CSRF).
- **Solution:**
  Enforce `isSameOriginRequest(c, config.publicUrl, trustProxy)` in `POST /api/device-link/create-token` and `POST /api/device-link/approve` whenever authentication came from the `sweepr_session` cookie (no `Authorization: Bearer` header), and enforce `isSameOriginRequest` on `POST /api/confirm-subscription` and `POST /api/checkout-session`.

---

### [HIGH-07] CSRF Bypass on Empty-Body Admin POSTs (Missing `Origin`/`Sec-Fetch-Site`) & `X-Forwarded-Host` Spoofing in `security.ts`
- **Location:** [security.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/security.ts#L176-L203), [security.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/security.ts#L213-L251)
- **Attack Class:** Web Protocol & Auth — CSRF & Proxy Header Trust
- **Trust Boundary:** Cross-origin attacker page / spoofed `X-Forwarded-Host` $\rightarrow$ Admin CRM (`adminBasicAuth`) & Portal (`isSameOriginRequest`)
- **Issue:**
  1. In `adminBasicAuth` ([security.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/security.ts#L176-L203)), if a mutating `POST` request has no `Origin` header, no `Sec-Fetch-Site` header (e.g., referrer-policy / legacy / non-Fetch contexts), and `Content-Length: 0`, it **allows the request**! Several high-impact admin routes require no request body at all:
     - `POST /api/crm/customers/:id/impersonate`
     - `POST /api/crm/customers/:id/otp`
     - `POST /api/crm/customers/:id/pause` / `resume` / `revoke`
     - `POST /api/crm/seed-demo` & `POST /api/crm/sync-stripe`
  2. Both `adminBasicAuth` ([security.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/security.ts#L186)) and `isSameOriginRequest` ([security.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/security.ts#L230)) trust `c.req.header("x-forwarded-host")` when `trustProxy` is true. If a proxy does not overwrite `X-Forwarded-Host`, an attacker can set `X-Forwarded-Host: evil.com` to match `Origin: https://evil.com`.
- **Solution:**
  1. In `adminBasicAuth`, require either a verified `Origin` in `allowedOrigins` or `Sec-Fetch-Site === "same-origin"` on all state-changing methods (`POST`, `PUT`, `PATCH`, `DELETE`).
  2. Validate `Origin` against `config.publicUrl` / `allowedOrigins` and `c.req.header("host")` rather than `x-forwarded-host`.

---

### [HIGH-08] Non-Consumed Multi-Use OTPs, 7-Day vs. 15-Minute Expiry Mismatch & Unauthenticated Activation Key Overwrite DoS
- **Location:** [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L452-L483), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1796), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2459-L2470), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4410)
- **Attack Class:** Web Protocol & Auth — Authentication & Recovery Lifecycle
- **Trust Boundary:** Unauthenticated OTP endpoints $\rightarrow$ `otps` table
- **Issue:**
  1. **Reusable OTPs ([db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L475-L482)):** `verifyOtp` resets `attempts = 0` and returns `true` **without deleting the OTP**, allowing the same 6-digit code to be used unlimited times across multiple devices until it expires.
  2. **7-Day Expiry on `/v1/account/send-otp` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4410)):** While the email says the code expires in 15 minutes, line `4410` sets `Math.floor(now() / 1000) + 7 * 86400` (7 days!).
  3. **Activation Key Overwrite DoS ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1796) vs. [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2470)):** Both 15-minute login OTPs and 7-day post-purchase Subscription Activation Keys write to `otps` keyed by `email`. Anyone calling `/api/portal-login` with a customer's email overwrites their 7-day welcome Activation Key.
- **Solution:**
  1. Store login OTPs under `email` with a strict 15-minute TTL (`+ 900`) in both `/api/portal-login` and `/v1/account/send-otp`, and **delete** the login OTP row immediately upon successful verification in `verifyOtp`.
  2. Store 7-day post-checkout Activation Keys under `activation:${email}` and check `activation:${email}` as a fallback in `verifyOtp` so login OTP requests never overwrite a customer's welcome Activation Key.

---

### [HIGH-09] Stateless 30-Day `sweepr_session` Cookie Lacks Signed Expiry or Server-Side Revocation Binding
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L220-L224), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2500-L2540)
- **Attack Class:** Web Protocol & Auth — Session Lifecycle & Revocation
- **Trust Boundary:** Signed `sweepr_session` cookie $\rightarrow$ `resolvePortalAccount`
- **Issue:**
  `setSignedCookie(c, "sweepr_session", account.id, sessionSecret, ...)` signs only the static `account.id` string. Because the signed payload contains no expiration timestamp and no binding to `account.refresh_token_hash`:
  1. An extracted `sweepr_session` cookie is valid forever (ignoring `maxAge` once replayed in a `Cookie` header).
  2. Clicking "Log Out" (`POST /api/logout`), changing the account email, or revoking tokens in the Admin CRM (`POST /api/crm/customers/:id/revoke`) does **not** invalidate existing `sweepr_session` cookies.
- **Solution:**
  Create a helper `issuePortalSessionCookie(c, account)` that signs `${account.id}.${exp}.${account.refresh_token_hash.slice(0, 16)}` and verify both `exp > nowSec` and the `refresh_token_hash` prefix inside `resolvePortalAccount` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L220-L224)), while rotating `refresh_token_hash` on `POST /api/logout`.

---

### [MED-04] Device-Scoped Bearer Token (`devices.token_hash`) Can Mint JWS for Other Devices & Delete the Entire Account
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L226-L233), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4522-L4556), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4590-L4643), [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L545-L554)
- **Attack Class:** Access Control — Principal / Scope Confusion
- **Trust Boundary:** Secondary QR-paired device token (`devices.token_hash`) $\rightarrow$ Account-wide destructive operations & cross-device JWS minting
- **Issue:**
  `repo.accountByTokenHash` ([db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L545-L554)) returns the `Account` whether the Bearer token matched `accounts.refresh_token_hash` or a secondary device's `devices.token_hash`, without recording *which* device authenticated. Consequently:
  1. Device B can call `POST /v1/entitlement` passing `device_id: "device_A"` and mint JWS tokens for Device A (or register new devices).
  2. A secondary device token can call `DELETE /v1/account` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L4522)) to cancel the Stripe subscription and permanently delete the entire account without OTP confirmation.
- **Solution:**
  Have `repo.accountByTokenHash` also return `authenticatedDeviceId: string | null` (when matched via `devices.token_hash`). In `POST /v1/entitlement`, if `authenticatedDeviceId` is non-null, require `deviceId === authenticatedDeviceId`.

---

### [MED-05] Incomplete Account Deletion (`repo.deleteAccount`) Leaves Orphaned Rows in `qr_pairing_tokens`, `qr_pairing_challenges`, `email_automation_logs` & `leads`
- **Location:** [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L600-L616)
- **Attack Class:** Data Isolation and Lifecycle — Incomplete Deletion / GDPR Erasure
- **Trust Boundary:** `DELETE /v1/account` & `POST /api/portal/delete-account` $\rightarrow$ SQLite tables
- **Issue:**
  `repo.deleteAccount(id)` deletes from `devices`, `entitlements`, `invoices`, `activities`, `customer_notes`, `referrals`, `otps`, and `accounts`, but omits `qr_pairing_tokens` (`WHERE account_id = ?`), `qr_pairing_challenges` (`WHERE approved_account_id = ?`), `email_automation_logs` (`WHERE sender_email = ?`), and `leads` (`WHERE email = ?`).
- **Solution:**
  Add `DELETE FROM qr_pairing_tokens WHERE account_id = ?`, `DELETE FROM qr_pairing_challenges WHERE approved_account_id = ?`, `DELETE FROM email_automation_logs WHERE sender_email = ?`, and `DELETE FROM leads WHERE email = ?` inside `deleteAccountTx` in [db.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L601-L614).

---

### [MED-06] Account & Subscription Enumeration Across `/api/portal-login`, `/api/web-checkout`, and `/api/create-subscription`
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1424-L1432), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1867-L1875), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2457-L2465)
- **Attack Class:** Feature Abuse & Data Leakage — Account Enumeration
- **Trust Boundary:** Unauthenticated caller $\rightarrow$ Account existence & subscription status oracle
- **Issue:**
  `POST /api/portal-login` returns `404 { error: "No account found with that email..." }` vs. `200 { ok: true }` (while `/v1/account/send-otp` at line `4398` was specifically hardened to always return `{ ok: true }`). Similarly, `/api/web-checkout` and `/api/create-subscription` return `409` when an email has an active subscription.
- **Solution:**
  Return a uniform `200 { ok: true, message: "If an account exists for that email, a 6-digit login code has been sent." }` from `POST /api/portal-login`.

---

## Domain 3: Railway, Docker, Proxy Headers & Server Infrastructure (`server/src/`, `Dockerfile`)

### [HIGH-10] Railway CGNAT IP (`100.64.x.x`) Shared Rate-Limit Bucket in `makeClientIp` & Spoofed `CF-Connecting-IP` / Leftmost `X-Forwarded-For` in `pricing.ts`
- **Location:** [security.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/security.ts#L99-L123), [pricing.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pricing.ts#L951-L965), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L106-L108)
- **Attack Class:** Cloud and Deployment — Reverse Proxy Trust & Shared Rate-Limit Exhaustion
- **Trust Boundary:** Railway Edge Proxy / Cloudflare / Untrusted Client Headers $\rightarrow$ Rate Limiter (`makeClientIp`) & Geo-IP Resolver (`extractClientIp`)
- **Issue:**
  1. **Shared Rate-Limit Bucket on Railway ([security.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/security.ts#L114-L120)):**
     On Railway (`RAILWAY_ENVIRONMENT` set, `TRUST_CLOUDFLARE` unset), `x-forwarded-for` contains `<real-client-ip>, 100.64.x.y` (where `100.64.0.0/10` is Railway's internal CGNAT load balancer hop). Because `makeClientIp` takes `hops.at(-1)` without filtering out private/CGNAT hops, **all users routed through the same Railway edge proxy share a single rate-limit IP `100.64.x.y`**! A single attacker making 10 failed requests to `/crm` (`adminBasicAuth`, 10 req / 15 min) or 5 requests to `/v1/account/send-otp` locks out **every user and admin** on that Railway edge node.
  2. **Spoofed `CF-Connecting-IP` & Leftmost `X-Forwarded-For` in `pricing.ts` ([pricing.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pricing.ts#L951-L965)):**
     `extractClientIp` in `pricing.ts` unconditionally trusts `cf-connecting-ip` (even when `TRUST_CLOUDFLARE` is `false`) and takes `xff.split(",")[0]` (the leftmost, client-spoofable hop), allowing attackers to spoof any IP to poison `ipCountryCache` (50,000 entries) and trigger outbound HTTPS requests to `api.country.is`.
- **Solution:**
  In both `makeClientIp` ([security.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/security.ts#L99-L123)) and `extractClientIp` ([pricing.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pricing.ts#L951-L965)):
  - Only trust `cf-connecting-ip` when `trustCloudflare` (`TRUST_CLOUDFLARE=1`) is enabled.
  - When parsing `x-forwarded-for` with `trustProxy`, select the **rightmost non-private / non-CGNAT IP** (`hops.filter(ip => !isPrivateOrLoopbackIp(ip)).at(-1)`).

---

### [MED-07] DNS Rebinding TOCTOU in SEO Backlink Verifier `fetchPublicUrlSafe`
- **Location:** [backlinks.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/backlinks.ts#L103-L201)
- **Attack Class:** SSRF — Time-of-Check to Time-of-Use (DNS Rebinding)
- **Trust Boundary:** External URLs in `seo_backlinks` (imported from DataForSEO or `/api/crm/seo/backlinks`) $\rightarrow$ Outbound `fetch()`
- **Issue:**
  `isPublicHttpUrl(currentUrl)` ([backlinks.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/backlinks.ts#L103-L148)) resolves `dns.lookup(host, { all: true })` and verifies that all returned IPs are public, and then `fetchPublicUrlSafe` ([backlinks.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/backlinks.ts#L183)) passes the hostname string to `fetch(currentUrl)`. Node's `fetch` (Undici) performs a **second** DNS lookup when opening the socket. With a `TTL=0` DNS record, the second lookup can resolve to `127.0.0.1`, `169.254.169.254`, or Railway internal services (`100.64.x.x`, `fd12::/16`).
- **Solution:**
  Have `isPublicHttpUrl` return the validated IP address and pass a custom Undici `dispatcher` (`new Agent({ connect: { lookup: (_h, _o, cb) => cb(null, [{ address: pinnedIp, family }]) } })`) to `fetch()` so the TCP/TLS connection is pinned to the exact IP address that passed validation.

---

### [MED-08] Host Header Injection & Cache Poisoning Risk in `/download` Picker Page
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L284-L286), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L594-L608), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L922-L954)
- **Attack Class:** Web Protocol & Auth — Host Header Trust & Cache Poisoning
- **Trust Boundary:** Untrusted `Host` HTTP request header $\rightarrow$ Cached HTML response & mobile `intent://` / `x-safari-https://` links
- **Issue:**
  In `GET /download` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L922)), `const host = c.req.header("host") || "sweeprcleaner.com";` is passed into `pickerPage`, which interpolates `cleanHost` unescaped into `x-safari-https://${cleanHost}/...` and `intent://${cleanHost}/...`. Meanwhile, the static cache middleware ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L284-L286)) sets `Cache-Control: public, max-age=0, s-maxage=3600` on HTML responses without an explicit `Cache-Control` header.
- **Solution:**
  Derive `cleanHost` strictly from `new URL(config.publicUrl).host` (never from `c.req.header("host")`) and set `c.header("Cache-Control", "private, no-store")` on `GET /download`.

---

### [MED-09] Unauthenticated `POST /v1/telemetry/crash` Triggers Admin Email Flood & Unescaped HTML Injection
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5225-L5256), [email.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/email.ts#L378-L395)
- **Attack Class:** Resource Exhaustion & Availability / HTML Injection
- **Trust Boundary:** Unauthenticated `POST /v1/telemetry/crash` $\rightarrow$ Resend/SMTP Email Quota & Admin Inbox
- **Issue:**
  `POST /v1/telemetry/crash` is unauthenticated and calls `sendSupportNotificationEmail` on every request (up to 10/min per IP), allowing an attacker to exhaust the server's Resend/Gmail daily email quota so legitimate OTPs cannot be sent. In addition, `sendSupportNotificationEmail` ([email.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/email.ts#L384-L393)) interpolates `opts.subject`, `opts.name`, `opts.fromEmail`, and `opts.bodyText` into the HTML email without `escapeHtml()`.
- **Solution:**
  HTML-escape all fields in `sendSupportNotificationEmail` using `escapeHtml()`, and rate-limit crash notification emails globally (e.g., at most 1 admin crash alert email per 15 minutes across the server, while still recording crashes in SQLite).

---

### [MED-10] Unauthenticated Bot `User-Agent` Logger Writes to SQLite & Fires Outbound Central CRM Requests on Every Hit
- **Location:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L367-L385)
- **Attack Class:** Resource Exhaustion & Amplification
- **Trust Boundary:** Unauthenticated HTTP request with spoofed `User-Agent: Googlebot` $\rightarrow$ SQLite `seo_bot_hits` & Outbound `syncToCentralCrm`
- **Issue:**
  Every request matching `detectBot(user-agent)` on any non-asset path (even `404`s) executes a synchronous SQLite `INSERT INTO seo_bot_hits` AND fires an outbound HTTP POST `syncToCentralCrm("/api/crm/seo/bot-hit?project=cleaner", ...)`.
- **Solution:**
  Only log bot hits when `c.res.status === 200`, cap `path` to 200 chars, and throttle `seo_bot_hits` / `syncToCentralCrm` per `(bot, path)` (e.g., at most once per 60 seconds per bot/path).

---

### [LOW-01] Production `Dockerfile` Runs Node.js Server as `root` (`uid=0`) Despite `chown -R node:node`
- **Location:** [Dockerfile](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/Dockerfile#L12-L18)
- **Attack Class:** Cloud and Deployment — Container Runtime Privilege
- **Trust Boundary:** Node.js server process $\rightarrow$ Container `root` user (`uid=0`)
- **Issue:**
  Line 12 runs `RUN mkdir -p /app/server/data && chown -R node:node /app/server`, but omits `USER node` before `CMD`.
- **Solution:**
  Add `USER node` before `CMD` in [Dockerfile](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/Dockerfile#L16-L18) (or drop privileges after fixing volume permissions if a Railway volume is mounted at `/app/server/data`).

---

### [LOW-02] Ephemeral Signing Key & Session Secret Fallbacks in Production Startup
- **Location:** [index.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/index.ts#L25-L33), [config.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/config.ts#L33-L36)
- **Attack Class:** Cloud and Deployment — Configuration Drift & Fail-Open Defaults
- **Trust Boundary:** Process environment configuration $\rightarrow$ Cryptographic root of trust
- **Issue:**
  If `LICENSE_PRIVATE_KEY_B64` or `SESSION_SECRET` is accidentally omitted in production, the server logs a warning and generates ephemeral in-memory keys rather than failing fast (or persisting the key to the `/data` volume).
- **Solution:**
  Persist auto-generated fallback keys into `/app/server/data/.server-secrets.json` (`0o600`) when not provided via env vars so container restarts never invalidate active sessions or JWS tokens, or fail fast if required production secrets are missing.

---

### [LOW-03] Missing `AbortSignal.timeout()` in `crm-sync.ts` and `stripe.ts` Outbound Calls
- **Location:** [crm-sync.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm-sync.ts#L35-L45)
- **Attack Class:** Resource Exhaustion — Unbounded Outbound Socket Wait
- **Issue:**
  Ensure all outbound `fetch` calls across `server/src/` enforce `AbortSignal.timeout(8000)`.

---

## Domain 4: Client-Side Website & Admin CRM (`server/public/`)

### [HIGH-11] Unvalidated Redirect Sink (`window.location.href = payload.redirectUrl`) via `localStorage`, `BroadcastChannel` & `postMessage` in `order.html`
- **Location:** [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2498), [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2512-L2546), [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2644), [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2712)
- **Attack Class:** Client-Side — PostMessage / Web Storage Open Redirect & `javascript:` URI Execution (DOM XSS)
- **Trust Boundary:** `localStorage` (`sweepr_paypal_event`), `BroadcastChannel('sweepr_paypal_checkout')`, or `window.postMessage` $\rightarrow$ `window.location.href` navigation sink
- **Issue:**
  In `handlePopupEvent(payload)` ([order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2512-L2520)):
  ```js
  window.location.href = payload.redirectUrl || `/checkout/success?web=1&...`;
  ```
  `payload.redirectUrl` is read from `localStorage` (`sweepr_paypal_event`), `BroadcastChannel`, or `postMessage` and assigned to `window.location.href` without validating that it is a same-origin path or `https:` URL (allowing `javascript:` URIs or phishing redirects).
- **Solution:**
  Validate all redirect URLs through a `toSafeSameOriginUrl(rawUrl, fallbackPath)` helper that parses `new URL(rawUrl, window.location.origin)` and requires `parsed.origin === window.location.origin` (or a trusted `https://checkout.stripe.com` / `https://www.paypal.com` origin for `paypalPopup.location.href`).

---

### [MED-11] DOM XSS via HTML-Entity-Decoded Inline `onclick` Handler & Raw `svgBox.innerHTML` in `dashboard.html`
- **Location:** [dashboard.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/dashboard.html#L390), [dashboard.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/dashboard.html#L441)
- **Attack Class:** Client-Side — DOM XSS & Context-Mismatched Escaping
- **Trust Boundary:** Device `id` (`d.id`) & `/api/device-link/create-token` `qr_svg` $\rightarrow$ DOM `innerHTML` / `onclick` attribute
- **Issue:**
  1. At [dashboard.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/dashboard.html#L390):
     ```html
     <button type="button" onclick="removeLinkedDevice('${escapeHtml(String(d.id ?? ''))}')" ...>
     ```
     Because `onclick` is an HTML attribute containing JavaScript, the browser HTML-decodes `&#39;` back into `'` **before** parsing the JavaScript string literal! Any `d.id` containing `'` or `\` breaks out of the JS string and executes arbitrary JS.
  2. At [dashboard.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/dashboard.html#L441): `svgBox.innerHTML = data.qr_svg;` injects raw SVG markup directly into the DOM instead of sandboxing it in an `<img src="data:image/svg+xml;utf8,...">`.
- **Solution:**
  1. Replace `onclick="removeLinkedDevice('${escapeHtml(...)}')"` with `data-remove-device-id="${escapeHtml(String(d.id ?? ''))}"` and a delegated click listener (`document.getElementById('deviceList').addEventListener('click', ...)`).
  2. Render `data.qr_svg` via `const img = document.createElement('img'); img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(data.qr_svg); svgBox.replaceChildren(img);`.

---

### [MED-12] Unvalidated `javascript:` `portal_url` Link & CSV Formula Injection in `crm/index.html`
- **Location:** [crm/index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L1611-L1613), [crm/index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L2608-L2631)
- **Attack Class:** Client-Side — `javascript:` URI Injection & CSV Formula Injection
- **Trust Boundary:** CRM `email_automation_logs.portal_url` & `outreach_logs` $\rightarrow$ Admin DOM `<a href>` & Exported CSV file
- **Issue:**
  1. At [crm/index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L1611-L1612), `r.portal_url` is placed into `<a href="${esc(r.portal_url)}">` without verifying that it starts with `https://` or `http://` (unlike line `2982` which checks `/^https?:\/\//i`).
  2. At [crm/index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L2608-L2631), `exportOutreachCsv()` exports `who`, `website`, `url`, `how`, `category`, and `message_id` into CSV cells without neutralizing leading `=`, `+`, `-`, `@`, `\t`, or `\r` characters, enabling spreadsheet formula injection when opened in Excel or Google Sheets.
- **Solution:**
  1. Require `/^https?:\/\//i.test(String(r.portal_url || '').trim())` at line `1611`.
  2. Prefix any CSV cell value starting with `[=+\-@\t\r]` with a single quote `'` in `exportOutreachCsv()`.

---

### [MED-13] Runtime Tailwind Play CDN (`https://cdn.tailwindcss.com/3.4.5`) Loaded Without Subresource Integrity (`integrity`) on Checkout, Portal & CRM Pages
- **Location:** [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L48), [login.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/login.html#L40), [dashboard.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/dashboard.html#L40), [crm/index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L12)
- **Attack Class:** Client-Side — Third-Party Script Inclusion Without SRI (PCI-DSS v4.0 Req 6.4.3)
- **Trust Boundary:** External CDN (`cdn.tailwindcss.com`) $\rightarrow$ Payment Checkout (`/order`), Portal (`/dashboard`), and Admin CRM (`/crm`) execution context
- **Issue:**
  `<script src="https://cdn.tailwindcss.com/3.4.5"></script>` executes third-party JavaScript on `/order`, `/login`, `/dashboard`, and `/crm` without an `integrity="sha384-..." crossorigin="anonymous"` attribute.
- **Solution:**
  Add `integrity="sha384-..." crossorigin="anonymous"` (or serve the Tailwind script/stylesheet from same-origin `/vendor/tailwind.js` so no third-party CDN script executes on checkout/admin pages).

---

### [MED-14] Plaintext Billing PII in `localStorage` (`sweepr_order_draft`), Unconsented Pre-Submit `/api/lead` Capture & `/privacy`/`/terms`/`/refund` Redirect Trap
- **Location:** [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2787-L2934), [i18n.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/i18n.js#L7-L48), [nav.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/nav.js#L6-L45), [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L447-L465)
- **Attack Class:** Client-Side — Sensitive Data in Web Storage & Legal/Navigation Trap
- **Trust Boundary:** Checkout form inputs $\rightarrow$ `localStorage`, `/api/lead`, and Global Page Navigation
- **Issue:**
  1. `order.html` saves `cardName`, `billingAddress`, `billingPostcode`, and `email` in plaintext in `localStorage` (`sweepr_order_draft`) every 800ms.
  2. When `sweepr_order_draft` is present, [i18n.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/i18n.js#L12-L45), [nav.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/nav.js#L6-L45), and [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L449) redirect `/privacy`, `/terms`, `/refund`, `/support`, and `/login` back to `/order`, **preventing users who have typed anything into the checkout form from reading the Terms of Service, Privacy Policy, Refund Policy, or logging into their existing account**!
- **Solution:**
  1. Never redirect `/privacy`, `/terms`, `/refund`, `/support`, or `/login` back to `/order` in `app.ts:449`, `i18n.js:12-26`, or `nav.js:12-26`.
  2. Use `sessionStorage` instead of `localStorage` for `sweepr_order_draft` so billing PII is automatically wiped when the browser tab closes.

---

### [MED-15] Unescaped `innerHTML` Sinks in `order.html` Discount Banner
- **Location:** [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2281-L2290)
- **Attack Class:** Client-Side — DOM XSS Sink (`innerHTML`)
- **Issue:**
  `activateDiscountOffer()` interpolates `introFmt` and `monthlyFmt` into `bannerTitle.innerHTML` and `monthlyPriceDisplay.innerHTML` without HTML-escaping.
- **Solution:**
  Escape `introFmt` and `monthlyFmt` with an `escapeHtml()` helper before passing to `innerHTML`.

---

### [LOW-04] Exposed Internal Design Prototype HTML Files in `server/public/`
- **Location:** `server/public/order-redesigns.html`, `server/public/taste-desktop-app.html`, `server/public/taste-mobile-app.html`, `server/public/taste-redesigns.html`, `server/public/taste-website.html`
- **Attack Class:** Obvious Things — Leftover Prototype Assets in Public Web Root
- **Solution:**
  Remove or move these 5 internal mockup HTML files out of `server/public/`.

---

### [LOW-05] Client-Side Cookies (`sweepr_first_touch`, `sweepr_last_touch`, `sweepr_order_draft`) Set Without `Secure` Flag on HTTPS
- **Location:** [attribution.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/attribution.js#L20), [order.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html#L2853)
- **Attack Class:** Web Protocol & Auth — Cookie Transport Security
- **Solution:**
  Append `; Secure` when `window.location.protocol === 'https:'`.

---

## Domain 5: Desktop App — Rust Backend, Tauri IPC, Svelte UI & NSIS Installer (`app/`)

### [HIGH-12] Auto-Updater GitHub Release Fallback Skips Ed25519 Signature (and Optional SHA-256) Verification Before Silent Execution (`/S`)
- **Location:** [commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L1311-L1404), [commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L1432-L1539), [commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L1573-L1575)
- **Attack Class:** Supply-Chain & Update Path Trust — Unverified Binary Execution
- **Trust Boundary:** Remote GitHub Releases API (`https://api.github.com/repos/BenCook1996/sweepr-desktop/releases/latest`) $\rightarrow$ Silent local installer execution (`cmd.arg("/S").spawn()`)
- **Issue:**
  1. When `{api_url}/v1/updates/latest.json` fails or times out, `install_app_update` falls back ([commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L1470-L1483)) to `fetch_latest_update_manifest`, which queries GitHub Releases and returns `(gh_info.url, None, gh_info.sha256)` — where `signature_opt` is hardcoded to `None`!
  2. At [commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L1522-L1539):
     ```rust
     if let Some(ref sig) = signature_opt {
         state.licensing.verify_binary_signature(&bytes, sig)?;
     }
     ```
     Because `signature_opt` is `None`, **Ed25519 signature verification is completely skipped** (and if `expected_sha256` is `None`, SHA-256 verification is also skipped). The downloaded `.exe` is only checked for `MZ` magic bytes and executed silently with `/S`.
- **Solution:**
  Require both `signature_opt` (verified via `state.licensing.verify_binary_signature(&bytes, sig)?`) and `expected_sha256` unconditionally before writing or executing any update binary in `install_app_update` ([commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L1521-L1540)).

---

### [HIGH-13] `is_trusted_update_url` Host Prefix Bypass (`starts_with`) & Overly Broad GitHub CDN Allowlist
- **Location:** [commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L1105-L1125)
- **Attack Class:** URL Parser Differential / Untrusted Update Host
- **Trust Boundary:** Update manifest `url` string $\rightarrow$ `is_trusted_update_url`
- **Issue:**
  1. `let clean_api = api_url.trim_end_matches('/').to_ascii_lowercase();` strips the trailing slash (`"https://sweeprcleaner.com"`), so `u.starts_with(&clean_api)` returns `true` for `https://sweeprcleaner.com.attacker.com/evil.exe` and `https://sweeprcleaner.com@attacker.com/evil.exe`.
  2. `u.starts_with("https://objects.githubusercontent.com/")` and `u.starts_with("https://release-assets.githubusercontent.com/")` allow release assets uploaded to **any** GitHub repository or user account.
- **Solution:**
  Parse `url` and `api_url` with `reqwest::Url::parse`, reject non-empty `username()`/`password()`, and validate exact `scheme() == "https"`, `host_str()`, and path prefix `/bencook1996/sweepr-desktop/releases/download/`.

---

### [HIGH-14] Lexical `..` Path Traversal Bypass in `safety::is_within` When Target Path Does Not Exist Yet
- **Location:** [safety.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/safety.rs#L111-L142) (impacting [cloud_commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cloud_commands.rs#L101-L125), [scheduler.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/scheduler.rs#L424-L436), [duplicates.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/duplicates.rs#L635-L650))
- **Attack Class:** Path Traversal & Canonicalization Differential
- **Trust Boundary:** Tauri IPC / CLI path arguments $\rightarrow$ `safety::is_within` boundary check
- **Issue:**
  In `safety::is_within` ([safety.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/safety.rs#L132-L142)):
  ```rust
  let c = std::fs::canonicalize(child).unwrap_or_else(|_| child.to_path_buf());
  let p = std::fs::canonicalize(parent).unwrap_or_else(|_| parent.to_path_buf());
  ```
  When `child` does not exist on disk yet, `std::fs::canonicalize(child)` fails and falls back to `child.to_path_buf()`, preserving literal `..` segments! Because `normalise_for_compare` does not collapse `..` segments, `is_within("C:\\Users\\Me\\Sweepr Vault\\..\\..\\Windows\\System32\\newdir", "C:\\Users\\Me\\Sweepr Vault")` returns **`true`** (allowing `cloud_commands::resolve_vault_dir` and `scheduler::run_headless_if_requested` to `create_dir_all` outside the allowed root), while `is_within("C:\\Users\\Me\\Downloads\\..\\AppData\\Roaming\\com.sweepr.cleaner\\newfile", data_dir)` returns **`false`**!
- **Solution:**
  Collapse `Component::CurDir` and `Component::ParentDir` lexically and canonicalize the deepest existing ancestor on disk before comparing paths in `safety::is_within` ([safety.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/safety.rs#L111-L142)).

---

### [HIGH-15] Quarantine Restore (`restore_quarantine_entry`) Allows Arbitrary File Write/Overwrite Across Entire User Home Directory
- **Location:** [cleaner.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cleaner.rs#L173-L225), [rules.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/rules.rs#L64), [rules.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/rules.rs#L199)
- **Attack Class:** Local File Ownership & Arbitrary File Overwrite
- **Trust Boundary:** `quarantine/manifest.json` / IPC `restore_quarantine_item` $\rightarrow$ `std::fs::copy(&entry.quarantined_path, &dest)`
- **Issue:**
  In `restore_quarantine_entry` ([cleaner.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cleaner.rs#L181-L190)):
  ```rust
  let allowed_root = crate::rules::all_specs()
      .iter()
      .filter_map(|s| s.base.resolve())
      .any(|base| dest.starts_with(&base));
  ```
  Because `rules::all_specs()` includes `Base::UserFolders` (`id: "duplicates"` at `rules.rs:199`) and `Base::Home`, `s.base.resolve()` returns `dirs::home_dir()` (`C:\Users\<user>`) on every platform! Furthermore, `restore_quarantine_entry` does not check `is_protected_system_path(&dest)` or `!safety::is_within(&dest, data_dir)`, and `std::fs::copy` overwrites existing files (including the Windows Startup folder `AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup`, `.ssh/authorized_keys`, or `data_dir/account.json`).
- **Solution:**
  Validate `dest` against expanded rule roots (`crate::rules::all().into_iter().flat_map(|r| r.roots).any(|root| crate::safety::is_within(&dest, &root))`) and explicitly reject `crate::duplicates::is_protected_system_path(&dest)`, `crate::safety::is_within(&dest, data_dir)`, and Startup folders.

---

### [MED-16] Unsanitized `{@html qrSvg}` Renders Unvalidated Remote API String Into Privileged Tauri WebView DOM
- **Location:** [ActivateModal.svelte](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/ActivateModal.svelte#L337), [Account.svelte](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/Account.svelte#L407), [licensing.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs#L971-L984), [licensing.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs#L1032-L1052)
- **Attack Class:** DOM Markup Injection in Privileged Desktop WebView
- **Trust Boundary:** Remote HTTP JSON response (`qr_svg`) $\rightarrow$ Privileged Tauri WebView (`{@html qrSvg}`)
- **Issue:**
  `ActivateModal.svelte` and `Account.svelte` inject the remote `qr_svg` string directly into the Tauri WebView DOM via `{@html qrSvg}` without backend or frontend sanitization.
- **Solution:**
  Render the QR SVG inside an isolated `<img src={`data:image/svg+xml;utf8,${encodeURIComponent(qrSvg)}`} alt="Activation QR Code" />` element in both `ActivateModal.svelte` and `Account.svelte`, and validate in `licensing.rs` that `qr_svg` starts with `<svg` and contains no `<script`, `<foreignobject`, or `on*=` attributes.

---

### [MED-17] Plaintext Vault Password Cached in Module Scope Persists Across Navigation, Auto-Unlocks Vault & Can Be Revealed via "Show"
- **Location:** [CloudProtection.svelte](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte#L1-L3), [CloudProtection.svelte](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte#L62), [CloudProtection.svelte](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte#L124-L125), [CloudProtection.svelte](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src/components/CloudProtection.svelte#L345-L359)
- **Attack Class:** Client-Side Secret Storage & Session Lifetime Exposure
- **Trust Boundary:** User-entered Private Lockbox password $\rightarrow$ Persistent JS module-scoped plaintext variable (`cachedVaultPassword`)
- **Issue:**
  `let cachedVaultPassword = "";` in `<script module>` persists the user's plaintext vault password for the lifetime of the app window, pre-fills `<input bind:value={password}>` when returning to the tab, automatically decrypts and lists all locked files without prompting, and lets anyone at the keyboard click `"Show"` (`line 353`) to view the plaintext password or click `"Unlock"` to decrypt any file.
- **Solution:**
  Remove `cachedVaultPassword` from `<script module>` in `CloudProtection.svelte`, add an explicit "Lock Vault" button, and clear `password` / `confirmPassword` when leaving the component or locking the vault.

---

### [MED-18] Symlink & Windows NTFS Junction Traversal in Cloud Sync, Cloud Scan, and Cloud Offload
- **Location:** [cloud_sync.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cloud_sync.rs#L137-L172), [cloud.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cloud.rs#L366-L389), [cloud.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cloud.rs#L706-L729), [cloud.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cloud.rs#L781-L810)
- **Attack Class:** Symlink / NTFS Junction Traversal & Arbitrary File Overwrite
- **Trust Boundary:** Untrusted files/junctions inside synced folders or `Downloads` $\rightarrow$ File copy/delete/overwrite operations
- **Issue:**
  1. `cloud_sync::run_pair` ([cloud_sync.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cloud_sync.rs#L137-L172)) does not filter `safety::is_link_like` on `WalkDir` and does not verify that `dst` or its parent directories under `dst_root` are free of symlinks/NTFS junctions before calling `remove_file(&dst)` and `rename(&tmp, &dst)`.
  2. `cloud::scan_local_attachment_roots` ([cloud.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cloud.rs#L366-L389)) walks `Downloads` without `.filter_entry(|e| !safety::is_link_like(e))`, and `offload_cloud_files_with_data_dir` does not check destination parent directories for symlinks/junctions.
- **Solution:**
  Filter `WalkDir` entries with `!crate::safety::is_link_like(e)` and verify that no path component between the root and destination is a symlink or reparse point before writing or deleting files in `cloud_sync.rs` and `cloud.rs`.

---

### [MED-19] DLL Search-Order Hijacking in `exec_sqlite_on_file` via `LoadLibraryA(b"winsqlite3.dll\0")` & Handle Leak
- **Location:** [commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L682-L740)
- **Attack Class:** Binary Loading Search-Order Trust & FFI Boundary
- **Trust Boundary:** Rust FFI `LoadLibraryA` $\rightarrow$ Windows dynamic linker search order
- **Issue:**
  `LoadLibraryA(b"winsqlite3.dll\0".as_ptr())` searches the current working directory and `PATH` directories instead of restricting to `C:\Windows\System32`, and never calls `FreeLibrary(h)`.
- **Solution:**
  Load `winsqlite3.dll` once using `LoadLibraryExW` with `LOAD_LIBRARY_SEARCH_SYSTEM32` (`0x00000800`) and cache the resolved function pointers in a `std::sync::OnceLock`.

---

### [MED-20] `send_support_report` Exfiltrates User Email, Message & `crash.log` to Cleartext Localhost Ports in Release Builds
- **Location:** [commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L1591-L1635)
- **Attack Class:** Feature Abuse & Data Leakage — Local Loopback Exposure
- **Trust Boundary:** User support submission (`email`, `message`, `crash.log`) $\rightarrow$ Unencrypted `http://127.0.0.1:8788` & `http://localhost:8787`
- **Issue:**
  Unlike `licensing.rs` (which gates localhost URLs behind `#[cfg(debug_assertions)]`), `send_support_report` includes `"http://127.0.0.1:8788/api/support/contact"` and `"http://localhost:8787/v1/support"` in production release builds. If `sweeprcleaner.com` is unreachable, the app POSTs the user's email, message, and 8 KB of `crash.log` to local ports where any unprivileged local process can capture it.
- **Solution:**
  Gate the localhost fallback endpoints in `send_support_report` ([commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L1610-L1615)) behind `#[cfg(debug_assertions)]`.

---

### [MED-21] `reveal_in_folder` Windows `explorer.exe /select,<path>` Argument Injection
- **Location:** [commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L2811-L2848)
- **Attack Class:** Argument Injection / Command Construction
- **Trust Boundary:** IPC `reveal_in_folder(path)` $\rightarrow$ `explorer.exe /select,<path>`
- **Issue:**
  `Command::new(explorer).arg(format!("/select,{}", p.display()))` passes uncanonicalized paths containing commas `,` directly to `explorer.exe`'s custom comma-delimited parser.
- **Solution:**
  Canonicalize `p`, reject symlinks/reparse points, and use `tauri_plugin_opener::reveal_item_in_dir(&canon)` (which calls Win32 `SHOpenFolderAndSelectItems` directly without spawning `explorer.exe` with command-line arguments).

---

### [MED-22] NSIS Installer Executes Unprivileged `HKCU\...\EdgeUpdate\path` When Elevated & Downloads WebView2 to `$TEMP` Without Signature Check
- **Location:** [installer.nsi](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/installer.nsi#L591-L662)
- **Attack Class:** Install, Update, and Repair Path Trust — Local Privilege Escalation
- **Trust Boundary:** Unprivileged `HKCU` registry key $\rightarrow$ Elevated NSIS installer (`MULTIUSER_EXECUTIONLEVEL Highest`)
- **Issue:**
  At [installer.nsi](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/installer.nsi#L647-L651), if `HKLM\...\EdgeUpdate` is absent, the elevated installer reads `HKCU\SOFTWARE\Microsoft\EdgeUpdate\path` (writable by any unprivileged process) and executes `$R1` with Administrator privileges!
- **Solution:**
  Remove the `HKCU\SOFTWARE\Microsoft\EdgeUpdate` fallback from [installer.nsi](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/installer.nsi#L647-L649) so only `HKLM` is trusted for `needsadmin=true` execution.

---

### [MED-23] App Uninstaller Executes `HKCU` Registry `UninstallString` via `System32` Scripting Hosts & Permanently Deletes Colliding macOS Trash Bundles
- **Location:** [uninstaller.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/uninstaller.rs#L194-L268), [uninstaller.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/uninstaller.rs#L290-L326)
- **Attack Class:** Command Execution & Destructive Filesystem Operation
- **Issue:**
  1. On Windows ([uninstaller.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/uninstaller.rs#L200-L208)), `resolve_program` resolves any bare executable name (`powershell.exe`, `cmd.exe`, `mshta.exe`, `rundll32.exe`) to `C:\Windows\System32\<prog>` and executes it with raw arguments from `HKCU\...\Uninstall`.
  2. On macOS ([uninstaller.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/uninstaller.rs#L315-L322)), if `~/.Trash/<bundle_name>` already exists, `std::fs::remove_dir_all(&dest)` permanently deletes the previously trashed app instead of using `trash::delete(&app_path)`.
- **Solution:**
  1. On Windows, only allow bare `msiexec` / `msiexec.exe` in `System32` and reject scripting hosts (`cmd.exe`, `powershell.exe`, `pwsh.exe`, `mshta.exe`, `wscript.exe`, `cscript.exe`, `rundll32.exe`, `regsvr32.exe`).
  2. On macOS, use `trash::delete(&app_path)` after checking `!safety::metadata_is_link_like(&md)`.

---

### [LOW-06] DIY PRNG (`RandomState` + Timestamp + PID) and Modulo Bias in AES-GCM Nonce, Fallback Device ID & Password Generator
- **Location:** [licensing.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs#L125-L154), [licensing.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs#L353-L372), [commands.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/commands.rs#L2487-L2556)
- **Attack Class:** Cryptography and Secrets — Weak PRNG & Modulo Bias
- **Solution:**
  Use `rand::thread_rng()` (`RngCore::fill_bytes`) and `rand::seq::SliceRandom` (`choose` and `shuffle`) instead of hashing `RandomState` + `SystemTime` + `pid`.

---

### [LOW-07] `account.json` AES-256-GCM Key (`seal_aes_key`) Is Deterministically Derived from World-Readable OS `machine-uid`
- **Location:** [licensing.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs#L156-L165), [licensing.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs#L346-L351)
- **Attack Class:** Credential-Store and Local-Secret Boundary Mismatch
- **Solution:**
  Mix a per-user randomly generated secret key file (`0o600` in `data_dir/.keystore`) with `device_id` in `seal_aes_key` and apply restrictive permissions to `account.json`.

---

### [LOW-08] `poll_qr_challenge` Sends Secret `poll_secret` in GET URL Query String Without Validation
- **Location:** [licensing.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/licensing.rs#L990-L995)
- **Attack Class:** Cryptography and Secrets — Secret Exposure in Query String / Unencoded Parameters
- **Solution:**
  Validate that `challenge_id` and `poll_secret` contain only `[A-Za-z0-9_-]` characters and pass `poll_secret` in the `X-Poll-Secret` header (in addition to supporting the query param on the server for backward compatibility).

---

### [LOW-09] Missing Restrictive File Permissions (`0o600`) on Saved Browser Tab Sessions, Quarantine Manifest & Registry Backups
- **Location:** [memory.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/memory.rs#L629-L650), [cleaner.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/cleaner.rs#L58-L76), [registry_cleaner.rs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/app/src-tauri/src/registry_cleaner.rs#L235-L250)
- **Attack Class:** Local File Ownership & Sensitive Data Exposure
- **Solution:**
  Apply `0o600` permissions on Unix via a shared `safety::restrict_file_permissions` helper when writing `tab_sessions/*.json`, `quarantine/manifest.json`, and `registry_backups/*.reg`.

---

## Domain 6: Mobile Apps — Android (Kotlin) & iOS (Swift) (`mobile/`)

### [CRIT-06] Android Deep-Link CSRF & Unprompted Desktop QR Challenge Approval / Account Session Swap
- **Location:** [MainActivity.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/MainActivity.kt#L88), [MainActivity.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/MainActivity.kt#L121-L127), [MainActivity.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/MainActivity.kt#L152-L168), [DashboardViewModel.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/DashboardViewModel.kt#L411-L465), [AndroidManifest.xml](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/AndroidManifest.xml#L63-L84)
- **Attack Class:** Custom-Scheme and Deep-Link Ambiguity / Cross-App CSRF
- **Trust Boundary:** Untrusted browser page / third-party app `Intent` (`BROWSABLE` `sweeprcleaner://pair` or `https://sweeprcleaner.com/pair`) $\rightarrow$ `MainActivity` $\rightarrow$ `SweeprAccountApi.approveDesktopQrChallenge` / `redeemQrPairToken`
- **Issue:**
  1. `MainActivity.onCreate` ([MainActivity.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/MainActivity.kt#L121-L127)) automatically executes `vm.handleQrPairInput(raw)` whenever an incoming deep link arrives, **without any user confirmation dialog**.
  2. If a logged-in Android Pro user clicks a link or visits any webpage that redirects to `sweeprcleaner://pair?challenge=chk_ATTACKER`, their phone silently calls `approveDesktopQrChallenge` using their `refreshToken`, authorizing the attacker's Desktop PC onto the victim's paid account!
  3. If the link contains `sweeprcleaner://pair?token=ptk_ATTACKER`, the phone silently overwrites `Prefs.setLinkedAccount(linked)`, swapping the victim's phone into the attacker's account.
  4. `extractDeepLinkPair` also accepts plaintext `http://` schemes, and `AndroidManifest.xml:75` is missing `android:autoVerify="true"`.
- **Solution:**
  1. Add `android:autoVerify="true"` to the HTTPS intent filter in `AndroidManifest.xml:75` and reject `http://` in `extractDeepLinkPair`.
  2. Never auto-execute `vm.handleQrPairInput(raw)` from a deep link; store the deep-link payload in state and require an explicit user confirmation `AlertDialog` (*"Approve Desktop Sign-In?"* / *"Link SWEEPR Account?"*) before executing.

---

### [HIGH-16] Android Ed25519 Signature Verification Fails Open (`return !providerFound`) on Android 8.0–12L
- **Location:** [Prefs.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L428-L445)
- **Attack Class:** Cryptography and Secrets — Error Path Fails Open to No-Crypto
- **Trust Boundary:** Network JWS response $\rightarrow$ `SweeprAccountApi.verifyEd25519Signature`
- **Issue:**
  ```kotlin
  for (alg in listOf("Ed25519", "EdDSA", "1.3.101.112")) {
      try {
          val kf = KeyFactory.getInstance(alg)
          ...
      } catch (_: NoSuchAlgorithmException) {
          continue
      }
  }
  return !providerFound
  ```
  Android's default JCA provider (`AndroidOpenSSL` / `Conscrypt`) did not add `Ed25519` `KeyFactory` support until Android 13 (API 33), while `minSdk` is `26`. On Android 8–12 (or any runtime where `NoSuchAlgorithmException` is thrown for all 3 names), `providerFound` remains `false` and `return !providerFound` returns **`true`**, accepting any 64-byte signature without verification!
- **Solution:**
  Always fail closed (`return false`) and include a pure-Java/Kotlin Ed25519 verifier (or BouncyCastle `org.bouncycastle:bcprov-jdk18on` / Tink) so Ed25519 verification succeeds cryptographically on API 26–35 and never fails open.

---

### [HIGH-17] Android JWS Signature Check Bypassed When `token` Is Empty in QR Redeem & Play Purchase Verification + Unverified Referral Activation
- **Location:** [Prefs.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L561-L575), [Prefs.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L630-L632), [Prefs.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L690-L692)
- **Attack Class:** Cryptography and Secrets — Optional Signature Bypass
- **Trust Boundary:** Network JSON response $\rightarrow$ `SweeprAccountApi` entitlement state
- **Issue:**
  1. In `redeemQrPairToken` (`Prefs.kt:632`) and `verifyGooglePlayPurchase` (`Prefs.kt:692`):
     ```kotlin
     val isActive = rawActive && (jwsToken.isEmpty() || verifyTokenClaimsForProject(jwsToken, PROJECT_ID, resolvedDeviceId))
     ```
     Passing `"token": ""` completely skips `verifyTokenClaimsForProject`!
  2. In `redeemReferralCode` (`Prefs.kt:561-575`), `serverActive = true` is persisted from unsigned JSON before `refreshEntitlement` is called, and `.getOrElse { baseUpdated }` keeps it active if `refreshEntitlement` fails.
- **Solution:**
  Require `jwsToken.isNotEmpty() && verifyTokenClaimsForProject(...)` in `redeemQrPairToken` and `verifyGooglePlayPurchase`, and require `refreshEntitlement` to succeed in `redeemReferralCode`.

---

### [HIGH-18] Android Local/Network Failure Fallback in Google Play Purchase Sync Persists Unverified 365-Day Pro Entitlement
- **Location:** [DashboardViewModel.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/DashboardViewModel.kt#L475-L502), [PlayBillingManager.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/PlayBillingManager.kt#L169-L183)
- **Attack Class:** Business Logic — Optimistic Persistence & Fail-Open Fallback
- **Trust Boundary:** Client billing callback $\rightarrow$ Persistent 365-day `serverActive = true` in `Prefs`
- **Issue:**
  `DashboardViewModel.syncGooglePlayPurchase` and `PlayBillingManager.syncPurchaseToAccount` write `serverActive = true` and `expiresAt = now + 365 days` to `Prefs` **before** (or when) `SweeprAccountApi.verifyGooglePlayPurchase` fails!
- **Solution:**
  Do not persist `serverActive = true` to `Prefs` until `SweeprAccountApi.verifyGooglePlayPurchase` returns a verified signed JWS token from the server.

---

### [HIGH-19] Android & iOS Trust Unsigned Outer JSON Fields (`expires_at`, `plan`, `addons`), Allow `expiresAt == 0` Perpetual Access & iOS Grants Free `battery_care` to All Pro Users
- **Location:** [Prefs.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L254-L305), [Prefs.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L447-L525), [DashboardViewModel.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/DashboardViewModel.kt#L108-L123), [AccountService.swift](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountService.swift#L262-L307), [ContentView.swift](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/ContentView.swift#L414-L422)
- **Attack Class:** Cryptography and Secrets — Partial Verification / Unverified Sibling Fields
- **Trust Boundary:** Outer JSON response & local preferences $\rightarrow$ Pro & Add-on entitlement gates
- **Issue:**
  1. Both Android (`Prefs.kt`) and iOS (`AccountService.swift`) verify the JWS signature on `token`, but then populate `expiresAt`, `plan`, and `addons` from the **unsigned outer JSON object** rather than from the signed JWS payload claims!
  2. Both `verifyTokenClaimsForProject` implementations skip `device_id` validation if `claims["device_id"]` is blank and default a missing `project_id` claim to `expectedProject`.
  3. Both `DashboardViewModel.kt:111,118` and `ContentView.swift:417` check `acc.expiresAt == 0 || acc.expiresAt > nowSec`, treating `0` as never-expiring.
  4. In iOS [ContentView.swift](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/ContentView.swift#L420-L422), `isServerBatteryCareEntitled` simply returns `isServerEntitled(acc)` without checking `acc.addons.contains("battery_care")`!
  5. Android `Prefs` does not persist `signedToken` or re-verify it on `Prefs.init()` cold start.
- **Solution:**
  1. Require `alg == "EdDSA"`, non-empty `device_id == expectedDeviceId`, and explicit `project_id` in `verifyTokenClaimsForProject`, and extract `exp`, `plan`, and `addons` from the verified JWS payload.
  2. Persist `signedToken` in Android `Prefs` and re-verify on `Prefs.init()`.
  3. Require `acc.expiresAt > nowSec` (remove `acc.expiresAt == 0`) on both platforms, and check `acc.addons` in iOS `isServerBatteryCareEntitled`.

---

### [HIGH-20] iOS Biometric Vault Authentication Fails Open (`completion(true)`) When `LAContext.canEvaluatePolicy` Returns `false`
- **Location:** [CloudSavingsView.swift](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/CloudSavingsView.swift#L306-L361), [CloudSavingsView.swift](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/CloudSavingsView.swift#L398)
- **Attack Class:** Authentication / Access Control — Unavailable Path Fails Open
- **Trust Boundary:** Unauthenticated user with physical access $\rightarrow$ `MobileCloudVault` encrypted files & master password
- **Issue:**
  In `MobileCloudVault.authenticateBiometrics` ([CloudSavingsView.swift](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/CloudSavingsView.swift#L344-L361)):
  ```swift
  if context.canEvaluatePolicy(.deviceOwnerAuthentication, error: &error) {
      ...
  } else {
      DispatchQueue.main.async {
          completion(true)
      }
  }
  ```
  When `canEvaluatePolicy` returns `false`, the `else` branch calls `completion(true)`, unlocking the Private Vault without any authentication!
- **Solution:**
  Change `completion(true)` to `completion(false)` in the `else` branch of `authenticateBiometrics` so the user must enter their vault password manually when biometrics/passcode evaluation is unavailable.

---

### [MED-24] Android Incomplete Backup Rules Leak Vault Keystore Ciphertext & Sign-Out / Account Deletion Leaves Private Vault Unlocked (Android & iOS)
- **Location:** [backup_rules.xml](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/res/xml/backup_rules.xml#L1-L13), [data_extraction_rules.xml](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/res/xml/data_extraction_rules.xml#L1-L20), [Prefs.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L325-L335), [AccountService.swift](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountService.swift#L226-L236)
- **Attack Class:** Account Switch, Logout, and Device Restore Leakage
- **Issue:**
  1. `backup_rules.xml` and `data_extraction_rules.xml` omit `sweepr_vault_keystore.xml` and `sweepr_battery_care.xml`.
  2. Signing out or deleting an account on Android (`Prefs.clearLinkedAccount`) or iOS (`AccountService.clearAccount`) does not call `MobileCloudVault.clearRememberedPassword`, leaving 1-Tap Quick Unlock active for the next user.
- **Solution:**
  Exclude `sweepr_vault_keystore.xml` and `sweepr_battery_care.xml` in `backup_rules.xml` and `data_extraction_rules.xml`, and call `MobileCloudVault.clearRememberedPassword` inside `Prefs.clearLinkedAccount` (Android) and `AccountService.clearAccount` (iOS).

---

### [MED-25] Android `MobileCloudVault` Unbounded Heap Allocation (OOM DoS), Signed `Short` Filename Overflow & Restore `..` Traversal
- **Location:** [CloudSavings.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/CloudSavings.kt#L201-L322)
- **Attack Class:** Resource Exhaustion (OOM) & Filename Path Traversal
- **Issue:**
  1. `encryptUri` calls `it.readBytes()` with no size limit (unlike iOS which caps at 250 MB), causing `OutOfMemoryError` on large videos.
  2. `val nameLen = buf.short.toInt()` reads a signed 16-bit integer (negative if `> 32767`) without bounds checking against `buf.remaining()`.
  3. `origName.replace(Regex("[\\\\/:*?\"<>|]"), "_")` allows `".."` or `"."` as `safeName`.
- **Solution:**
  Enforce `MAX_VAULT_FILE_BYTES = 100L * 1024L * 1024L`, cap `nameBytes` to 200 bytes (`val nameLen = buf.short.toInt() and 0xFFFF` with `if (nameLen <= 0 || nameLen > 1024 || nameLen > buf.remaining()) error(...)`), and strip leading/trailing dots (`File(origName).name.replace(...).trim('.')`).

---

### [MED-26] Android Release Build Silently Falls Back to Debug Signing Key When Keystore Env Vars Are Missing
- **Location:** [build.gradle.kts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/build.gradle.kts#L66-L107)
- **Attack Class:** Release Authorization and Signing-Policy Gaps
- **Issue:**
  Lines `100-105` fall back to `signingConfigs.getByName("debug")` on the `release` build type if the release keystore is absent, and `escapeBuildConfigString` is not used on lines `66-71`.
- **Solution:**
  Escape quotes/backslashes in `buildConfigField` values and fail fast if a release task is invoked in CI (`System.getenv("CI") == "true"`) without valid release signing credentials.

---

### [MED-27] iOS `deviceId` Stored in Backup-Included `UserDefaults` Causes Cross-Device ID Collision on iCloud Restore
- **Location:** [AccountService.swift](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountService.swift#L147-L224)
- **Attack Class:** Account Switch, Logout, and Device Restore Leakage
- **Issue:**
  `sweepr_device_id_v1` is stored in `UserDefaults.standard` (included in iCloud/Finder backups) instead of the Keychain with `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`, causing a restored second iPhone/iPad to share the same `deviceId`.
- **Solution:**
  Persist `sweepr_device_id_v1` in the Keychain with `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly` and always bind `decoded.deviceId = currentDeviceId()` in `loadAccount()`.

---

### [LOW-10] Android Unvalidated `market_uri` / `managementUrl` Passed to `Intent.ACTION_VIEW` & Redundant `refresh_token` in Body
- **Location:** [Prefs.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/Prefs.kt#L657), [PlayAppUpdateManager.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/PlayAppUpdateManager.kt#L100-L118), [AccountScreen.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/AccountScreen.kt#L88-L92)
- **Attack Class:** Deep-Link & External Navigation Validation
- **Solution:**
  Verify `marketUri` starts with `market://details?id=` or `https://play.google.com/store/apps/details?id=`, require `https://` in `AccountScreen.openExternalUrl`, and remove `.put("refresh_token", current.refreshToken)` from the JSON body in `approveDesktopQrChallenge` (since it is already sent in the `Authorization: Bearer` header).

---

### [LOW-11] Diagnostic Log Redaction Gaps (`ptk_`/`chk_` Tokens on Android; Zero Redaction & Unbounded Log Size on iOS)
- **Location:** [LogFiles.kt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/app/src/main/java/com/sweepr/app/LogFiles.kt#L89-L109), [AccountService.swift](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/ios/Sources/App/AccountService.swift#L45-L91)
- **Attack Class:** Sensitive Token Exposure in Diagnostic Logs
- **Solution:**
  Add `Regex("\\b(ptk|chk)_[A-Za-z0-9_-]+")` to `LogFiles.redact()` on Android, and add token redaction + a 256 KB file size cap to `CrashLogger.appendEntry` on iOS.

---

## Domain 7: Supply Chain, macOS DMG Builder & CI/CD Workflows (`scripts/`, `.github/workflows/`)

### [CRIT-07] Unauthenticated Localhost HTTP IPC Bridge (`/__tauri_ipc__`) in `scripts/build-mac-dmg.mjs` Vulnerable to Cross-Origin Browser CSRF & DNS Rebinding
- **Location:** [build-mac-dmg.mjs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/scripts/build-mac-dmg.mjs#L90-L251)
- **Attack Class:** Localhost Services and Helper Daemons — Cross-Origin Browser CSRF, DNS Rebinding & Unbounded Read
- **Trust Boundary:** Any website visited in Safari/Chrome on macOS $\rightarrow$ `http://127.0.0.1:<port>/__tauri_ipc__` $\rightarrow$ Local filesystem & `subprocess.Popen`
- **Issue:**
  `scripts/build-mac-dmg.mjs` embeds a Python HTTP server (`HTTPServer(("127.0.0.1", 0), Handler)`) inside `SWEEPR Cleaner.app`:
  1. `do_POST` ([build-mac-dmg.mjs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/scripts/build-mac-dmg.mjs#L218-L230)) accepts any `POST /__tauri_ipc__` request without checking a per-launch secret token, `Origin`, `Host`, or `Content-Type`. Any webpage in the user's browser can send a `mode: "no-cors"` POST (or DNS-rebinding fetch) to invoke IPC commands!
  2. `start_checkout` (`lines 207-210`) interpolates `args.get("plan")` without an allowlist.
  3. `length = int(self.headers.get("Content-Length", "0"))` (`line 220`) has no upper bound.
- **Solution:**
  Generate a per-launch CSPRNG `IPC_TOKEN = secrets.token_urlsafe(32)`, inject it into the served `index.html`, require `X-Sweepr-Ipc-Token == IPC_TOKEN`, `Host == f"127.0.0.1:{port}"`, `Origin == f"http://127.0.0.1:{port}"`, cap `Content-Length <= 65536`, and validate `plan in {"monthly", "six_month", "annual"}`.

---

### [HIGH-21] `Install SWEEPR Cleaner.command` in `scripts/build-mac-dmg.mjs` Invokes `sudo` and Strips Gatekeeper Quarantine (`xattr -cr`)
- **Location:** [build-mac-dmg.mjs](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/scripts/build-mac-dmg.mjs#L265-L284)
- **Attack Class:** Release Authorization and Signing-Policy Gaps
- **Issue:**
  `Install SWEEPR Cleaner.command` runs `sudo rm -rf "/Applications/SWEEPR Cleaner.app"`, `sudo cp -R ...`, and `xattr -cr` to bypass macOS Gatekeeper quarantine.
- **Solution:**
  Remove `sudo` and `xattr -cr` from the installer helper script in `scripts/build-mac-dmg.mjs`.

---

### [HIGH-22] CI Workflow Signs Windows Binaries After GitHub Release Upload, Uses Unpinned Action with Signing Secrets & Commits `.dmg` to `main`
- **Location:** [build-apps.yml](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/.github/workflows/build-apps.yml#L15-L20), [build-apps.yml](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/.github/workflows/build-apps.yml#L60-L118)
- **Attack Class:** Supply Chain & Release — Workflow Signing Order & Secret Scoping
- **Issue:**
  1. `tauri-apps/tauri-action` (`line 60`) builds AND uploads the Windows installer to GitHub Releases **before** the `Sign Windows Binaries with Azure Artifact Signing` step (`line 101`) runs, meaning the GitHub Release asset is uploaded unsigned!
  2. `AZURE_CLIENT_ID` is defined at the job level (`line 19`), exposing it to every step across all OS runners.
  3. `azure/artifact-signing-action@v1` (`line 105`) is not pinned to a commit SHA.
- **Solution:**
  Scope `AZURE_CLIENT_ID` only to the Windows signing step, pin actions or re-upload the signed Windows installers to the GitHub Release via `gh release upload --clobber` immediately after `azure/artifact-signing-action` completes, and add `--options runtime` to `codesign` on macOS.

---

### [MED-28] Missing `distributionSha256Sum` in `gradle-wrapper.properties` & `.gitignore` Key Coverage
- **Location:** [gradle-wrapper.properties](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/mobile/android/gradle/wrapper/gradle-wrapper.properties#L1-L6), [.gitignore](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/.gitignore#L1-L20), [.dockerignore](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/.dockerignore#L1-L15)
- **Attack Class:** Supply Chain — Dependency & Build-Context Hygiene
- **Issue:**
  `gradle-wrapper.properties` omits `distributionSha256Sum` for `gradle-8.4-bin.zip`, and `.gitignore` / `.dockerignore` do not ignore `*.p12`, `*.mobileprovision`, `*.pem`, `*.key`, or `*Secrets*.xcconfig`.
- **Solution:**
  Add `distributionSha256Sum=3e1af3ae886920c3ac87f7a91f816c0c7c436f276a6eefdb3da152100fef72ae` to `gradle-wrapper.properties` and add `*.p12`, `*.mobileprovision`, `*.pem`, `*.key`, and `*Secrets*.xcconfig` to `.gitignore` and `.dockerignore`.
