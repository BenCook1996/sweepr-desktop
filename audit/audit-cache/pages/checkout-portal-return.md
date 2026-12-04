# Page Audit: `/checkout/portal-return` (`checkout-portal-return`)

## Header Metadata
- **Slug:** `checkout-portal-return`
- **URL:** `/checkout/portal-return`
- **Source File & Line Range:** `server/src/app.ts:9890` (renders via `page()` helper at `server/src/app.ts:1259-1277`)
- **Layout System:** Standalone Inline SSR (`page()` helper — bare centered white card on `#f4f5f3`)
- **Strict Page Grade:** **D**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **D** (Generic `"All Set"` dead-end with zero SWEEPR branding or confirmation of what was updated).
  - **Pillar B (Content Quality & UX Writing):** **D** (Zero navigation, zero next step beyond `"You can close this tab"`).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C** (`0px` overflow, `0` contrast fails, `15px` font, but unbranded bare box with zero CTAs).
  - **Pillar D (34 UX Laws):** **F** (Violates Peak-End Rule, Visibility of System Status, and Information Scent: `0` CTAs (`ctaFold: false (0)`), no link back to `/dashboard` or `/support`).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **D** (Customer Portal billing return dead-end; note `app.ts:5814` now sets Stripe Billing Portal `return_url` to `/dashboard`, leaving `/checkout/portal-return` as a stranded legacy route with wrong `/download` canonical & JSON-LD in `page()`).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `CRM-05`, `CRM-07`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / *(missing header)* | `200` / *(missing header)* | `200` / *(missing header)* |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1440`) | `0px` (`scrollWidth: 768`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) *(no interactive controls)* | `0` (`0`) | `0` (`0`) |
| **Max Prose Line Length (`ch`)** | `46ch` (`p`) | `46ch` (`p`) | `39ch` (`p`) |
| **Min Font Size / `<12px` Count** | `15px` / `0` | `15px` / `0` | `15px` / `0` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Primary CTA Above Fold** | **No (`0` CTAs)** | **No (`0` CTAs)** | **No (`0` CTAs)** |

### Verified Technical & SEO Bugs
1. **Wrong Canonical, Description & JSON-LD (`app.ts:1267-1276`):** Emits `<link rel="canonical" href="https://sweeprcleaner.com/download">`, `/download` meta description, and `"Download SWEEPR Cleaner"` JSON-LD on a billing portal return route.
2. **Missing `X-Robots-Tag: noindex, nofollow` HTTP Header** and missing `og:image`.
3. **Browser Security Warning:** Unrecognized `Permissions-Policy: shared-autofill`.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test:** `"All Set"` / `"You can close this tab and return to SWEEPR Cleaner."` — Generic SaaS template phrase. Does not confirm whether billing changes sync immediately or link to `/dashboard` to verify active status and linked devices.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Needs Work** | `"All Set"` is vague—doesn't say `"Billing settings updated"`. |
| 2 | Write for Scannability | **Pass** | Short sentence. |
| 3 | Plain, Everyday Language | **Pass** | Clear words. |
| 4 | Action-Oriented Labels | **Fail** | Zero action buttons or links (`Return to Customer Portal` missing). |
| 5 | Focus on User Outcomes | **Needs Work** | Doesn't reassure user that their license/payment method is synced. |
| 6 | Progressive Disclosure | **Pass** | Concise. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | No help link (`/support`) if a billing update failed or didn't reflect. |
| 8 | Voice Consistent, Tone to Context | **Pass** | Calm neutral tone. |
| 9 | Write Conversationally | **Pass** | Direct second-person (`You`). |
| 10 | Eliminate Redundancy | **Pass** | No fluff. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Bare `420px` card with zero brand logo (`/logo-emerald.svg`) and zero interactive navigation.

### What to Delete / Cut
- **Delete** the hardcoded `/download` canonical, meta description, and JSON-LD emitted by `page()` (`app.ts:1267-1276`).
- **Cut** the passive `"You can close this tab..."` dead-end copy in favor of a direct `/dashboard` return CTA.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Visibility of System Status (Needs Work):** `"All Set"` is ambiguous; doesn't confirm billing preferences synced or invite the user to verify status in `/dashboard`.
2. **Information Scent (Fail):** Zero links to `/dashboard`, `/login`, or `/support`.
3. **Peak-End Rule (Fail):** Leaves billing portal users on a blank dead-end tab.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Lifecycle Stage 5 (Retention & Renewal) & Involuntary Churn Prevention:**
  - Customers returning from Stripe Billing Portal (e.g., after updating an expired card during `past_due` dunning or checking invoices) need a direct one-click path back to `/dashboard` (to check subscription status / devices) or `/support` if something went wrong.
  - Since `app.ts:5814` already routes live portal sessions to `/dashboard`, `/checkout/portal-return` should either redirect to `/dashboard` (or render a clear `"Billing settings updated"` card with `<a href="/dashboard">Return to Customer Portal</a>`).

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:9890` (`<h1>`) | `All Set` | `Billing settings updated` | R1 Critic approved: replaced vague "All Set" with specific confirmation. | None |
| `app.ts:9890` (body + CTA) | `You can close this tab and return to SWEEPR Cleaner.` | `<p>Your payment and billing changes have been saved. Open your Customer Portal to check your subscription or manage linked devices, or return to the SWEEPR Cleaner app.</p><div class="actions"><a href="/dashboard">Open Customer Portal</a><a href="/support">Contact Support</a></div>` | R1 Critic approved (formatted as clean drop-in HTML): added clear next steps and verb-first Open Customer Portal / Contact Support actions. | None |

---

## Concrete Remediation Items

- **[P1] Add `/dashboard` & `/support` CTAs (or redirect to `/dashboard`) on `/checkout/portal-return` (`server/src/app.ts:9890`):**
  - *Principle:* Pillar D Information Scent & Pillar E Retention/Dunning Recovery.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Replace the bare `page("All Set", ...)` call with `"Billing settings updated"` + primary `Open Customer Portal` (`/dashboard`) button and secondary `Contact Support` (`/support`) link (`>=44px` height, `>=4.5:1` contrast).
- **[P0] Fix `page()` helper `/download` canonical/JSON-LD leak & add `X-Robots-Tag: noindex, nofollow` (`server/src/app.ts:1259-1277`):**
  - *Principle:* Pillar E SEO Hygiene.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Shared fix in `page()` helper.
