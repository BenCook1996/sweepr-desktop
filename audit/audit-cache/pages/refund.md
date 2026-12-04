# Page Audit: `refund` (`/refund`)

## Header Metadata
- **Slug**: `refund`
- **URL**: `/refund` (`https://sweeprcleaner.com/refund`)
- **Source File & Line Range**: `server/public/refund.html:1-228` (served at `server/src/app.ts:1009-1013`; `/refund.html` 301-redirects to `/refund`)
- **Layout System**: Editorial Shell (`sweepr-editorial.css`)
- **Strict Page Grade**: **C** (Content & clarity are strong, docked to `C` due to systemic `+18px` mobile header overflow, `31` mobile tap targets `<44px`, and pre-consent `attribution.js` cookies on a legal page)
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **A** (clear, unhedged, payment-rail-specific refund timelines across Stripe, PayPal, and Google Play `com.sweepr.app`)
  - Pillar B (Content & UX Writing): **B**
  - Pillar C (Visual Design & Signal-to-Noise): **C**
  - Pillar D (34 UX Laws): **C**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **C**
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (in `sitemap.xml`), `SEO-06` (`/refund.html` 301->`/refund`), `SEO-07`, `SEO-08`, `CRM-01`, `CRM-02`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/refund` | `200` / `/refund` | `200` / `/refund` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | **`+18px`** (`docScrollWidth: 390`, `bodyScrollWidth: 408`) |
| **Offending Overflow Elements** | None | None | `div.header-controls` (`l=208, r=408, +18px`), `button#siteMobileMenuBtn` (`l=349, r=408, +18px`) |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`31 (11)`** — `a.brand-link` (`176×34`), `Home` (`38×20`), `SWEEPR Cleaner Customer Portal` (`245×19`), `Support Page` (`101×19`), `support@sweeprcleaner.com` (`220×19`), `Google Play Order History` (`277×43`) |
| **Max Prose Line Length** | `63ch` (`703px`) | `60ch` (`668px`) | `29ch` (`321px`) |
| **Min Font Size / `<12px` Count** | `11.8px` / `1` | `11.8px` / `1` | `11.8px` / `1` (`div.ed-verdict-label` `"OUR GUARANTEE"` `11.8px`) |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | **No** (`0`; `a.ed-btn-primary` `y=2311..2357`) | **No** (`0`; `a.ed-btn-primary` `y=2275..2321`) | **No** (`0`; `a.ed-btn-primary` `y=3927..3973`) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`refund.html:134`), `<title>` (`refund.html:7`), canonical `https://sweeprcleaner.com/refund`, `og:image` `https://sweeprcleaner.com/og-image.png`, JSON-LD `WebPage` + `BreadcrumbList` (`refund.html:29-49`).
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`); real UK/EEA visitor triggers GA4 `region1.google-analytics.com` CSP block (`security.ts:374`).

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Strengths**: Canonical ground truth for SWEEPR's refund policy (`30 days` on Annual Pro, Solo 1-Device Annual, 6-Month Pro, Lifetime v1.x; `14 days` on Monthly & 1st-month intro), step-by-step cancellation instructions for Stripe/PayPal vs Google Play (`com.sweepr.app`), exact processing SLAs (`3–5 business days` cards, `1–3` Apple/Google Pay, `24h` PayPal balance), and sole-trader accountability (`Benjamin Cook`, `Worthing, West Sussex`). Zero AI template fluff.
2. **Minor Gap**: Does not mention **Team 10/25/100** plan refund eligibility (`pricing.ts` Team plans are included in 30-day window per `DISC-01` baseline) or direct `"Cancel in Customer Portal"` button inside the top `.ed-verdict` card.

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Pass** | `.ed-verdict` box (`refund.html:136-141`) immediately summarizes the 30-day / 14-day guarantee right under the H1. |
| 2 | Write for Scannability | **Pass** | Clean numbered sections, bold labels, and `63ch` desktop prose. |
| 3 | Use Plain, Everyday Language | **Needs Work** | Uses UK idiom `"no-quibble"` twice (`refund.html:139, 146`) and `"payment rail"` (`refund.html:174`) which may confuse non-UK/non-fintech readers. |
| 4 | Prioritize Action-Oriented Labels | **Needs Work** | Bottom `.ed-actions` links to `/pricing` (`Compare Free & Pro Plans`), `/download`, `/safe-to-delete`, omitting direct action buttons to **`/login` (Cancel Subscription)** and **`/support` (Request a Refund)**! |
| 5 | Focus on User Outcomes, Not Features | **Pass** | Clearly tells buyers how to cancel or get their money back with zero dark patterns. |
| 6 | Practice Progressive Disclosure | **Pass** | Top `.ed-verdict` summary -> eligibility -> cancel -> request -> timelines. |
| 7 | Provide Helpful Microcopy at Friction Points | **Pass** | Explicitly warns Android users that uninstalling the app does not cancel auto-renewal (`refund.html:158`). |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Pass** | Calm, transparent, zero-friction tone. |
| 9 | Write Conversationally | **Pass** | Direct and reassuring without robotic legalese. |
| 10 | Eliminate Redundancy | **Needs Work** | `refund.html:166-168` repeats `Submit a ticket on our Support Page or email support@sweeprcleaner.com` 3 times across adjacent bullets. |

**Failed / Needs Work Details**:
- `refund.html:194-198`: Bottom CTA bar sends visitors on the Refund page to `Compare Free & Pro Plans`, `Free Download`, and `Safe-to-Delete Checker` — **neither `/login` (Cancel Subscription) nor `/support` (Request a Refund) is a primary action button**!
- `refund.html:139, 146, 174`: `"no-quibble"` and `"payment rail"` are minor plain-language friction for international visitors.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **Systemic `+18px` Mobile Header Overflow** (`sweepr-editorial.css` `.header-controls` at `r=408px`).
- **Sub-`12px` Label & Tap Targets**: `1` node `<12px` (`div.ed-verdict-label` `11.8px`), `31` mobile tap targets `<44px` (`11` `<24px`), SVG sparkle (`refund.html:78-79`).

## What to Delete / Cut
- `refund.html:78-79`: Remove 4-point sparkle from header SVG.
- `refund.html:166-167`: Merge identical Stripe Web Checkout and PayPal Web Checkout refund bullets into one clean bullet to cut duplicate `support@sweeprcleaner.com` / `Support Page` copy.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Fitts's Law*, *Goal-Gradient Effect / Information Scent*, *Peak-End Rule*.

- **Fitts's Law** (*System & Design Principles*, `refund.html` / `sweepr-editorial.css`): `31` mobile tap targets `<44×44px` (`11` `<24px`), including `19px`-tall inline links (`SWEEPR Cleaner Customer Portal`, `Support Page`, `support@sweeprcleaner.com`).
- **Information Scent & Peak-End Rule** (*Interaction Mechanics / Memory, Attention & Decisions*, `refund.html:194-198`): A user visiting `/refund` wants to either **Cancel Subscription** (`/login`) or **Request a Refund** (`/support`). Ending the page with sales CTAs (`Compare Free & Pro Plans`, `Free Download`) instead of self-serve refund/cancel buttons hurts task completion.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Cross-Page Discrepancy Hub (`DISC-01`)**: `refund.html` is the canonical source of truth (`30-day` Annual/Solo/6-Month/Lifetime, `14-day` Monthly), while `index.html`, `support.html`, 9 `/vs/*` & `/alternatives/*` pages, `llms.txt`, and `ts` helpers still advertise stale `14-day` windows. Also add explicit mention of **Team (10/25/100 seats)** under the 30-day window.
2. **Pre-Consent Cookies & GA4 CSP Block (`DISC-05`)**: `refund.html:55-56` loads `attribution.js` (3 persistent cookies pre-consent) and `analytics.js` (GA4 CSP block).

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Verdict box (`refund.html:139`) | `100% no-quibble refund within 30 days on Annual Pro, Solo 1-Device Annual, 6-Month Pro, and Lifetime v1.x plans (14 days on Monthly & 1st-month introductory plans) if you are not completely satisfied with SWEEPR Cleaner Pro—no retention hurdles, no phone calls required.` | `<strong>100% full refund within 30 days</strong> on Annual Pro, Solo 1-Device Annual, 6-Month Pro, Team (10/25/100 seats), and Lifetime v1.x plans (<strong>14 days</strong> on Monthly and 1st-month introductory plans) if you are not satisfied with SWEEPR Cleaner Pro. No retention hurdles and no phone calls required.` | R2 Refined: removed em-dash, ellipsis truncation, and UK "no-quibble" idiom while adding Team plan coverage. | None |
| Bottom `.ed-actions` (`refund.html:194-198`) | `Compare Free & Pro Plans` / `Free Download` / `Safe-to-Delete Checker` | `<a href="/support" class="ed-btn-primary btn-press">Request a Refund</a> <a href="/login" rel="nofollow" class="ed-btn-secondary btn-press">Manage or Cancel Subscription</a> <a href="/pricing" class="ed-btn-secondary btn-press">Compare Plans</a>` | R1 Critic approved (formatted as clean drop-in HTML): replaced sales CTAs with task-aligned self-serve refund/cancel actions. | `SEO-04` (`rel="nofollow"` on `/login`; clean `/support` & `/pricing` links) |
| Timeline intro (`refund.html:174`) | `Once approved, refunds are submitted immediately to the original payment rail.` | `Once approved, refunds are submitted immediately to your original payment method.` | R1 Critic approved: replaced fintech jargon "payment rail" with plain "original payment method". | None |

---

## Concrete Remediation Items
- **[P0]** `server/public/sweepr-editorial.css` & `security.ts:374` & `attribution.js` — **Fix `+18px` Mobile Header Overflow, GA4 CSP `connect-src`, & Pre-Consent Cookies**.
- **[P1]** `server/public/refund.html:194-198` — **Replace Sales Footer CTAs with Refund/Cancel Self-Serve CTAs** (`/support` and `/login`), and add `Team` plans to the 30-day guarantee list (`refund.html:139, 148`).
- **[P1]** `server/public/refund.html` / `sweepr-editorial.css:443` — **Fix `31` Mobile Tap Targets `<44px` & Raise `.ed-verdict-label` from `11.8px` (`0.74rem`) to `12px`**.
- **[P2]** `server/public/refund.html:139, 146, 166-167, 174` — **Replace `"no-quibble"` / `"payment rail"` with plain global English and merge duplicate Stripe/PayPal bullets**.
