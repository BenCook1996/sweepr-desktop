# Page Audit: `/dashboard` (`dashboard`)

## Header Metadata
- **Slug:** `dashboard`
- **URL:** `/dashboard`
- **Source File & Line Range:** `server/public/dashboard.html:1-610` (served at `server/src/app.ts:5475-5479`; APIs at `app.ts:5480-6360, 8623`)
- **Layout System:** Legacy Tailwind (`/vendor/tailwind.min.css`) + `server/public/style.css`
- **Strict Page Grade:** **D+**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **C** (Includes authentic Windows SmartScreen walkthrough, `CN=Benjamin Cook`, `6.76 MB` proof, and Argon2id/AES-256-GCM add-on specs, but leaks internal/marketing jargon and cross-sells VPN inside the Cleaner portal).
  - **Pillar B (Content Quality & UX Writing):** **D** (Uses native browser `confirm()`/`alert()` dialogs for destructive cancel/account deletion and add-on errors; hardcodes `5 devices` even for Solo 1-device or Team plans; mixes marketing pitch copy into portal cards).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C-** (Unauthenticated visitors hit a blank loading flash + `401` console error before redirecting to `/login`; `.logo-box` contrast fail; noisy gradient add-on and VPN promo cards above core device/billing controls).
  - **Pillar D (34 UX Laws):** **D** (Fails Error Prevention & Undo on `Remove` device, `Cancel Auto-Renewal`, and `Delete Account`; fails Visibility of System Status by hiding `current_period_end`, `payment_method`, `invoices`, and `past_due` status).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **F** (**Severe SaaS Lifecycle Disconnect**: backend `app.ts` implements and `/api/dashboard-data` returns `invoices`, `payment_method`, `billing_address`, `current_period_end`, `referral_code`, `referrals_count`, `winback_claimed`, `/api/portal/claim-retention-discount` (50% off 3 mo), `/api/portal/switch-to-monthly`, `/api/portal/claim-winback` (+30 days), and `/api/portal/profile`—**and `dashboard.html` renders ZERO of them!**).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `SEO-05`, `CRM-06`, `CRM-07`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Note on Rendered Telemetry:* Unauthenticated headless inspection (`viewport-data.json`) shows `/dashboard` returning `200`, logging a `401 Unauthorized` network error on `GET /api/dashboard-data`, and client-redirecting to `/login` (rendering `/login`'s `7` contrast fails and `7` mobile tap targets `<44px`). All authenticated portal findings below are verified directly from `server/public/dashboard.html:1-610` and `server/src/app.ts:5475-6360, 8623`.

### Verified Technical, Auth & Responsive Findings
1. **Unauthenticated `401` Flash & Missing `X-Robots-Tag` Header (`app.ts:5475-5479`):**
   - `app.get("/dashboard")` serves `dashboard.html` with HTTP `200` and NO `X-Robots-Tag: noindex, nofollow` header (`SEO-05` relies only on `<meta name="robots">` at `dashboard.html:9`) and no `Cache-Control: private, no-store`.
   - Unauthenticated browsers render `"Loading your account..."`, fire `GET /api/dashboard-data` -> `401` (logged as network error), then client-redirect to `/login`.
2. **`.logo-box` Contrast Fail (`dashboard.html:44` + `style.css:356-357`):** `<div class="logo-box text-sm w-8 h-8">S</div>` sets `font-size:0; color:transparent`, triggering `1:1` automated contrast fail and screen-reader noise.
3. **Small Interactive Targets in Authenticated View (`dashboard.html`):**
   - `logoutBtn` (`line 81`), `Remove` device button (`line 425`: `px-2.5 py-1`), `Copy Pairing Code` (`line 186`: `px-2.5 py-1`), `Refresh QR` (`line 190`), `Cancel Auto-Renewal` / `Delete Account & Data` (`lines 264-272`: `px-4 py-2`), and footer links (`lines 283-288`) all render `<44px` tall on mobile (`~26–34px`).
4. **Missing `i18n` Coverage (`dashboard.html:604`):** Loads `i18n.js`, omits `analytics.js` & `attribution.js` (fine for authenticated portal, though no `portal_viewed` or cancel/winback event tracking). Also `dashboard.html` `load()` (`lines 435-440`) runs `applyDictionary` after dynamic DOM updates, which fails on interpolated `"0 / 5 Devices"` and `"Expires in 120s"`.
5. **Unverified / Broken `Manage Billing & Payments` for Non-Stripe Users (`dashboard.html:325-342`):** When `has_stripe` is false (e.g., PayPal/Giveaway/RevenueCat/Google Play users), clicking `Manage Billing & Payments` silently scrolls to `#billing` with zero explanation of where to manage Google Play / Apple / Giveaway licenses!

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test:**
  - *Strengths:* Windows SmartScreen walkthrough (`lines 213-231`) cites real binary facts (`6.76 MB`, `7,085,912 B`, `SSL.com IV Authenticode`, `CN=Benjamin Cook`), and QR device pairing (`lines 172-193`) + add-on technical specs (`ASUS WMI, Dell CCTK, Linux sysfs`, `Argon2id + AES-256-GCM`) are concrete and unreplicable.
  - *Weaknesses:* Subscription hero (`lines 93-98`: `"Your Subscription"` / `"PRO PLAN"`) and `"Need the app?"` (`lines 197-198`) are generic; `"Total Battery & Mac/Phone Care — Device Lifespan Extender"` (`line 114`) & `"SWEEPR Cloud Protection"` (`line 142`) use different names than `/order` (`"Battery Health Saver"` and `"Private File Lockbox & Local Sync Mirror"`)! **Cross-Page Naming Inconsistency!**

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Fail** | Puts two paid add-on upsell cards (`lines 107-160`) **above** Linked Devices, Download links, and Billing status—burying the actual account/license overview! |
| 2 | Write for Scannability | **Needs Work** | Add-on descriptions (`lines 115-117, 143-145`) are dense 35-word paragraphs; device list uses raw truncated IDs (`d.id.substring(0, 12)...` at `line 420`). |
| 3 | Plain, Everyday Language | **Needs Work** | Technical jargon in upsell cards (`Linux sysfs`, `Argon2id`, `additive sync`, `10Gbps WireGuard`, `Smart-TV ACR tracking`). |
| 4 | Action-Oriented Labels | **Needs Work** | `"Need the app?"` is a question instead of `"Download SWEEPR Cleaner"`; native `confirm()` asks `"Are you sure you want to..."` (`lines 548, 585`). |
| 5 | Focus on User Outcomes | **Needs Work** | Doesn't show user's renewal date, active billing rate, or how to recover if payment is `past_due`. |
| 6 | Progressive Disclosure | **Fail** | Shows paid add-ons even for Lifetime users (who cannot buy them, `app.ts:5702`); hides all invoice/payment/referral data. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | Clicking `Remove` (`line 425`) removes a device immediately with zero confirmation or recovery hint; `Delete Account & Data` uses a terse `window.confirm()` (`line 585`). |
| 8 | Voice Consistent, Tone to Context | **Fail** | **Cross-page naming mismatch:** `"Total Battery & Mac/Phone Care"` / `"SWEEPR Cloud Protection"` (`dashboard.html:114, 142`) vs `"Battery Health Saver"` / `"Private File Lockbox & Local Sync Mirror"` (`order.html:493, 515`)! |
| 9 | Write Conversationally | **Pass** | Mostly clear second-person phrasing. |
| 10 | Eliminate Redundancy | **Needs Work** | QR instructions repeat `"activate your account on your separate device"` twice in 3 lines (`lines 168, 182`). |

---

## Pillar C — Visual Design & Signal-to-Noise

- **Layout & Hierarchy Defects:**
  - Two full-width pastel gradient upsell cards (`batteryCarePortalCard`, `cloudVaultPortalCard`, `lines 107-160`) + an ecosystem VPN cross-promo card (`lines 236-254`) dominate the portal over the customer's actual subscription details, device slots, and installers!
  - `emoji` clutter in badges and buttons (`⚡`, `🔒`, `📱`, `🛡️`).
  - `dashboard.html:200-211` styles all 4 OS download buttons with `.btn-go` (normally reserved for primary high-conversion CTAs) with inline `style="background:#0f172a;"` overrides.

### What to Delete / Cut
- **Delete** the native `window.confirm()` (`lines 548, 585`) and `window.alert()` (`line 531`) calls; replace with accessible inline modals/banners.
- **Delete** the oversized `SWEEPR Ecosystem Protection` VPN/Wi-Fi Scanner cross-promo banner (`lines 235-254`) from the core dashboard (or demote to a subtle footer link—currently `line 283` already links it in the footer).
- **Delete** the literal `"S"` text inside `<div class="logo-box ...">S</div>` (`line 44`) and replace with `/logo-emerald.svg`.
- **Cut** the 2 add-on upsell cards from top-of-page hero position (move below Devices & Downloads, and **hide completely** when `data.plan === 'lifetime'` or `data.status !== 'active'`).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Serial Position Effect & Visual Hierarchy (Fail):** Top slots after subscription summary are consumed by two paid add-on upsells instead of Downloads, Linked Devices, Renewal Date, and Invoices.
2. **Error Prevention (Fail):**
   - `removeLinkedDevice` (`line 450`) revokes a device on a single click with zero confirmation or undo.
   - `deleteAccountPortal` (`line 584`) uses a generic browser `confirm()` for irreversible permanent data + Stripe subscription deletion (violates `better-writing` destructive-confirmation rule: require typed email/`DELETE` confirmation and state exact consequences).
   - Add-on cards remain clickable for `lifetime` / `canceled` / `past_due` accounts, triggering an ugly `alert()` error (`line 531`) from `app.ts:5700-5703`.
3. **Visibility of System Status (Fail):** Hides `data.current_period_end` (next renewal/expiry date), `data.payment_method` (card brand/last4/expiry), `data.invoices`, `data.cancel_at_period_end` warning banner, and `data.status === 'past_due'` grace-period alert!
4. **Fitts's Law (Needs Work):** `Remove`, `Copy Pairing Code`, `Cancel Auto-Renewal`, `Delete Account & Data`, and footer links fall under `44px` height on mobile.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

**CRITICAL SAAS LIFECYCLE GAP (Stages 4, 5, 6 & Involuntary Churn):**
Although `server/src/app.ts` builds and exposes full lifecycle infrastructure, **`server/public/dashboard.html` fails to wire up 6 critical portal capabilities:**
1. **Cancel-Save / Retention Flow (`app.ts:6094, 6251, 6318`):**
   - Backend has `POST /api/portal/claim-retention-discount` (50% off for 3 billing cycles, `app.ts:6251`) and `POST /api/portal/switch-to-monthly` (`app.ts:6318`), plus `reason` + `feedback` exit survey telemetry on `/api/portal/cancel-subscription` (`app.ts:6104-6105`).
   - `dashboard.html:547-554` bypasses all of them with a raw `confirm()` and hardcoded `reason: 'portal_self_service'`!
2. **Win-Back Offer (`app.ts:8623`):**
   - Backend returns `winback_claimed` (`app.ts:5674`) and implements `POST /api/portal/claim-winback` (+30 days free), but `dashboard.html` has zero UI for `canceled` / `trialing` / expiring users to claim it.
3. **Involuntary Churn / `past_due` Dunning Recovery (`app.ts:367, 5648, 5669`):**
   - Backend grants a 3-day `past_due` grace period (`pastDueGraceDays: 3`) and returns `status: "past_due"` + `payment_method`.
   - `dashboard.html:355-357` merely turns `#statusBadge` gray (`bg-gray-100 text-gray-800`) with zero warning banner, zero grace countdown, and zero `"Update Payment Method"` CTA!
4. **Invoices & Payment Method Visibility (`app.ts:5489, 5534-5678`):**
   - `/api/dashboard-data` queries Stripe for `payment_method`, `billing_address`, `subscription_details`, and `invoices` on every portal load—and `dashboard.html` throws all of it away!
5. **Solo / Team / Lifetime Plan Accuracy (`dashboard.html:166-168`):**
   - Static HTML says `0 / 5 Devices` and `"clean up to 5 devices"`, even for `solo_annual` (1 device) or `team_10`/`team_25`/`team_100` (should link to `/enterprise` for Team admins!).
6. **Referral / Advocacy (`app.ts:5672-5673`):**
   - Returns `referral_code` and `referrals_count`, but `dashboard.html` never displays the user's `/r/:code` share link!
7. **Linux & SHA-256 Parity (`dashboard.html:199-212`):** Download grid includes Windows, Mac, Android, iOS, but **omits Linux** (`.deb`/`.rpm`/`.AppImage`) and SHA-256 verification link (`/trust`).

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `dashboard.html:114` | `Total Battery & Mac/Phone Care — Device Lifespan Extender` | `Battery Health Saver (80% Charge Cap)` | R1 Critic approved: unified add-on name matching `order.html:493`. | None |
| `dashboard.html:142` | `SWEEPR Cloud Protection — Encrypted File Vault & Local Sync Mirror` | `Private File Lockbox & Local Sync Mirror` | R1 Critic approved: unified add-on name matching `order.html:515`. | None |
| `dashboard.html:168` | `Purchased on desktop and downloaded the app separately on another device? Generate a one-time QR code below to activate your account on your separate device (clean up to 5 devices — any combination of desktop or mobile).` | `Link another PC, Mac, or phone using a one-time QR code or pairing token (up to <span id="maxDevicesCopy">5</span> devices total).` | R1 Critic approved: concise pairing prompt with dynamic `#maxDevicesCopy` supporting Solo (1), Pro (5), and Team seats. | None |
| `dashboard.html:548` | `Are you sure you want to cancel auto-renewal at the end of your current billing period?` | `Heading: Cancel auto-renewal?` / `Body: Your Pro access stays active until {periodEnd}. Before you go, you can switch to Monthly or claim 50% off your next 3 billing cycles.` / `Buttons: Claim 50% Off · Switch to Monthly · Confirm Cancellation · Keep Plan` | R2 Refined: stripped inline meta-tag from R1 draft while preserving retention modal copy and verb-first actions. | `CRM-06`, `CRM-07` (wires existing endpoints) |
| `dashboard.html:585` | `Are you sure you want to permanently delete your SWEEPR Cleaner account and all associated data? This action cannot be undone.` | `Heading: Delete SWEEPR Cleaner account?` / `Body: This immediately cancels any active Stripe subscription, revokes all linked device tokens, and erases your account records. Local files and 7-Day Undo Quarantine items on your PC remain untouched.` / `Input label: Type DELETE to confirm` / `Buttons: Delete Account Permanently · Cancel` | R2 Refined: replaced meta-shorthand with exact `"Type DELETE to confirm"` input label and reassured user that local PC files remain untouched. | `CRM-07` |
| Lifecycle banners (`app.ts:5648, 5672-5674, 6251, 8623` unwired in `dashboard.html`) | *(Backend exposes `past_due`, `winback_claimed`, `referral_code`, but `dashboard.html` renders no UI copy)* | `Dunning banner (status === 'past_due'): Payment overdue: update your card within 3 days to keep Pro active. [Update Payment Method]` / `Win-back banner (canceled && !winback_claimed): Reactivate with 30 free days of SWEEPR Pro on your account. [Claim 30 Free Days]` / `Referral box (referral_code): Share sweeprcleaner.com/r/{code} to give a friend 30 bonus Pro days after signup and earn 30 days too. [Copy Referral Link]` | R2 Refined (Completeness): drafted drop-in UI copy for `past_due` dunning, +30-day win-back, and `/r/:code` referral share box. | `CRM-06`, `CRM-07` |

---

## Concrete Remediation Items

- **[P0] Wire up Retention, Win-Back, Dunning (`past_due`), Renewal Date, Payment Method & Invoices UI (`dashboard.html`, leveraging existing `app.ts` APIs):**
  - *Principle:* Pillar E SaaS Lifecycle (Stages 4–6, Involuntary Churn) & Pillar D Visibility of System Status.
  - *Effort / Impact:* Medium / Critical.
  - *Exact Fix:* Display `current_period_end`, `payment_method` (`brand •••• last4`), and `invoices` table; render a high-contrast amber/red dunning banner when `data.status === 'past_due'` pointing to `/api/billing-portal`; replace `cancelSubscriptionPortal()` `confirm()` with an interactive modal offering exit reason checkboxes + `/api/portal/claim-retention-discount` (when `!data.winback_claimed`) + `/api/portal/switch-to-monthly` + `/api/portal/cancel-subscription`; show `/api/portal/claim-winback` banner for `canceled` / expiring accounts; show `referral_code` (`/r/${code}`).
- **[P0] Replace `alert()`/`confirm()` with accessible inline modals & hide Add-Ons on Lifetime/Inactive plans (`dashboard.html:107-160, 425, 531, 584`):**
  - *Principle:* Pillar D Error Prevention & `better-writing` Destructive Confirmations.
  - *Effort / Impact:* Medium / High.
  - *Exact Fix:* Hide `#batteryCarePortalCard` and `#cloudVaultPortalCard` when `data.plan === 'lifetime'` or `data.status !== 'active'`; require confirmation before `removeLinkedDevice` and typed confirmation for `deleteAccountPortal`; move add-on cards below Devices & Downloads.
- **[P1] Fix server-side auth redirect / `X-Robots-Tag`, `.logo-box` contrast, Team `/enterprise` link & Linux download parity (`app.ts:5475-5479`, `dashboard.html:44, 199-212`):**
  - *Principle:* `SEO-05`, Pillar C Contrast, Pillar E Cross-OS Parity.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Emit `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store` on `/dashboard` (and 302 redirect to `/login` server-side if session cookie absent, eliminating the `401` console error); add Linux download link + `/trust` SHA-256 link; show `"Open Enterprise Seat Console →"` (`/enterprise`) when `isTeamPlanId(data.plan)`.
