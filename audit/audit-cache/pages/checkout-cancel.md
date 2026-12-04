# Page Audit: `/checkout/cancel` (`checkout-cancel`)

## Header Metadata
- **Slug:** `checkout-cancel`
- **URL:** `/checkout/cancel`
- **Source File & Line Range:** `server/src/app.ts:9889` (renders via `page()` helper at `server/src/app.ts:1259-1277`)
- **Layout System:** Standalone Inline SSR (`page()` helper — bare centered white card on `#f4f5f3`)
- **Strict Page Grade:** **D**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **D** (Dead-end boilerplate with zero SWEEPR branding, zero Free-tier fallback, zero proof).
  - **Pillar B (Content Quality & UX Writing):** **D** (Tells user `"You can safely close this tab"` with zero next-step action, zero error-recovery path, and zero support link).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C** (Zero layout overflow or contrast fails, `15px` legible text, but completely unbranded—no logo, no buttons, no navigation).
  - **Pillar D (34 UX Laws):** **F** (Violates Peak-End Rule, Information Scent, Fogg Behavior Model, and Error Prevention: `0` CTAs on the entire page (`ctaFold: false (0)`)).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **D** (Dead-end funnel leak at Signup/Checkout abandonment: misses opportunity to recover via `/order?offer=intro` (£1.99 1st month), Free `/download`, `/pricing`, or `/support`; `page()` emits wrong `/download` canonical & JSON-LD).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `CRM-02`, `CRM-05`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / *(missing header)* | `200` / *(missing header)* | `200` / *(missing header)* |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1440`) | `0px` (`scrollWidth: 768`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) *(no buttons/links)* | `0` (`0`) | `0` (`0`) |
| **Max Prose Line Length (`ch`)** | `46ch` (`p`) | `46ch` (`p`) | `39ch` (`p`) |
| **Min Font Size / `<12px` Count** | `15px` / `0` | `15px` / `0` | `15px` / `0` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Primary CTA Above Fold** | **No (`0` CTAs)** | **No (`0` CTAs)** | **No (`0` CTAs)** |

### Verified Technical & SEO Bugs
1. **Wrong Canonical, Description & JSON-LD (`app.ts:1267-1276`):** Because `app.ts:9889` passes `"Checkout Cancelled"` into `page()`, the `<head>` outputs:
   - `<meta name="description" content="Download or activate SWEEPR Cleaner across Windows 11/10...">`
   - `<link rel="canonical" href="https://sweeprcleaner.com/download">`
   - `WebPage` JSON-LD with `"name": "Download SWEEPR Cleaner"`, `"url": "https://sweeprcleaner.com/download"`.
2. **Missing `og:image` & Missing `X-Robots-Tag` Header:** Relies only on `<meta name="robots" content="noindex, nofollow">` without HTTP `X-Robots-Tag`.
3. **Browser Security Warning:** Unrecognized `Permissions-Policy: shared-autofill` header logged across all routes.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test:** `"Checkout Cancelled"` / `"No charge was made. You can safely close this tab."` — Could belong to any SaaS or utility on the internet; zero SWEEPR context or reassurance.
- **Missing Proof of Work:** Fails to remind hesitant buyers that SWEEPR Free includes unlimited temp & browser cache cleaning with safety previews (no card required), or that Pro plans include a 30-day money-back guarantee (14-day monthly).

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Pass** | Immediately states `"Checkout Cancelled"` and `"No charge was made"`. |
| 2 | Write for Scannability | **Pass** | Single short sentence. |
| 3 | Plain, Everyday Language | **Pass** | Plain wording. |
| 4 | Action-Oriented Labels | **Fail** | **Zero action buttons or links** anywhere on the page. |
| 5 | Focus on User Outcomes | **Fail** | Tells user to close the tab instead of offering a way to clean their PC for free or retry checkout. |
| 6 | Progressive Disclosure | **Pass** | Minimal. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | No help if payment failed or if user had a billing question (`/support`). |
| 8 | Voice Consistent, Tone to Context | **Needs Work** | Abrupt and passive (`You can safely close this tab`). |
| 9 | Write Conversationally | **Pass** | Direct second-person (`You`). |
| 10 | Eliminate Redundancy | **Pass** | No fluff. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Visually bare `420px` white card with no SWEEPR brand mark, no icons, and no action hierarchy. High signal-to-noise ratio in isolation, but zero utility because all navigation was stripped.

### What to Delete / Cut
- **Delete** the passive dead-end instruction `"You can safely close this tab."` (`app.ts:9889`) and replace with actionable recovery options.
- **Delete** the hardcoded `/download` canonical, meta description, and JSON-LD injected by `page()` (`app.ts:1267-1276`).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Peak-End Rule (Fail):** Ending an aborted checkout with a dead-end `"close this tab"` leaves a cold, unfinished impression.
2. **Information Scent (Fail):** Zero links back to `/order`, `/pricing`, `/download`, or `/support`.
3. **Fogg Behavior Model (Fail):** Zero prompt/trigger to convert into the Free desktop scan or the `£1.99` 1st-month intro trial.
4. **Error Prevention / Recovery (Fail):** Users who hit Cancel accidentally (e.g., inside Stripe Hosted Checkout or PayPal popup fallback) have to hit the browser Back button or re-type the URL.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Funnel Leak (Stage 2 Checkout Abandonment):**
  - Users landing on `/checkout/cancel` are high-intent visitors who already initiated checkout. Offering zero links back to `/order` (with `rel="nofollow"` per `SEO-04`), zero `/download` (Free scan-first funnel), and zero `/support` link discards recoverable revenue.
  - Note: `order.html` (`line 2337`) already handles `/order?error=payment_cancelled` cleanly; `/checkout/cancel` should point right back to `/order` or `/download`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:9889` (`<h1>`) | `Checkout Cancelled` | `Order canceled: no charge was made` | R2 Refined: removed em-dash and standardized US spelling (`canceled`) to match `email.ts` and `dashboard.html`. | None |
| `app.ts:9889` (body + CTAs) | `No charge was made. You can safely close this tab.` | `<p>Your card or wallet was not charged. Return to checkout, try the 6.76 MB free scanner first, or contact support if anything looked off.</p><div class="actions"><a href="/order" rel="nofollow">Return to Checkout</a><a href="/download">Download Free Scanner</a><a href="/support">Contact Support</a></div>` | R1 Critic approved (formatted as clean drop-in HTML): embeds 6.76 MB free scanner alternative, verb-first CTAs, and `SEO-04` `rel="nofollow"` discipline. | `SEO-04` (`rel="nofollow"` on `/order` link; no `nofollow` on `/download`) |

---

## Concrete Remediation Items

- **[P0] Add recovery CTAs (`Return to Checkout`, `Download Free Scanner`, `Support`) to `/checkout/cancel` (`server/src/app.ts:9889`):**
  - *Principle:* Pillar D Peak-End Rule / Information Scent & Pillar E Checkout Recovery (`SEO-04`).
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Replace the bare string at `app.ts:9889` with recovery action buttons: `<a href="/order" rel="nofollow">Return to Checkout</a>`, `<a href="/download">Try Free 6.76 MB Scanner</a>`, and `<a href="/support">Need help?</a>`. Ensure `44px+` button height and `>=4.5:1` contrast.
- **[P0] Fix `page()` hardcoded `/download` canonical, description & JSON-LD (`server/src/app.ts:1259-1277`):**
  - *Principle:* Pillar E SEO / Metadata Hygiene.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Update `page()` to accept `canonicalPath` / `description` / `includeDownloadSchema` options and emit `X-Robots-Tag: noindex, nofollow`.
