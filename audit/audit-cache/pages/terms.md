# Page Audit: `terms` (`/terms`)

## Header Metadata
- **Slug**: `terms`
- **URL**: `/terms` (`https://sweeprcleaner.com/terms`)
- **Source File & Line Range**: `server/public/terms.html:1-205` (served at `server/src/app.ts:989-993`; `/terms.html` 301-redirects to `/terms`)
- **Layout System**: Editorial Shell (`sweepr-editorial.css`)
- **Strict Page Grade**: **C**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **B** (accurate UK sole-trader terms, 30/14-day refund parity, honest SSD TRIM caveat on 3-pass shredder)
  - Pillar B (Content & UX Writing): **C** (ALL-CAPS legal walls in Sections 5.1 & 6.1–6.2 harm scannability)
  - Pillar C (Visual Design & Signal-to-Noise): **C**
  - Pillar D (34 UX Laws): **C**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **C**
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (in `sitemap.xml`), `SEO-06` (`/terms.html` 301->`/terms`), `SEO-07`, `SEO-08`, `CRM-01`, `CRM-02`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/terms` | `200` / `/terms` | `200` / `/terms` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | **`+18px`** (`docScrollWidth: 390`, `bodyScrollWidth: 408`) |
| **Offending Overflow Elements** | None | None | `div.header-controls` (`l=208, r=408, +18px`), `button#siteMobileMenuBtn` (`l=349, r=408, +18px`) |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`25 (6)`** — `a.brand-link` (`176×34`), `Home` (`38×20`), `billing plans` (`87×19`), `/login` (`44×19`), `About` (`46×19`), `Support Center` (`115×19`), `support@sweeprcleaner.com` (`222×19`) |
| **Max Prose Line Length** | `62ch` (`698px`) | `59ch` (`668px`) | `28ch` (`319px`) |
| **Min Font Size / `<12px` Count** | `13.1px` / `0` | `13.1px` / `0` | `13.1px` / `0` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | **No** (`0`; `a.ed-btn-primary` `y=2682..2728`) | **No** (`0`; `a.ed-btn-primary` `y=2649..2695`) | **No** (`0`; `a.ed-btn-primary` `y=4911..4957`) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`terms.html:129`), `<title>` (`terms.html:7`), canonical `https://sweeprcleaner.com/terms`, `og:image` `https://sweeprcleaner.com/og-image.png`, JSON-LD `WebPage` + `BreadcrumbList` (`terms.html:29-49`).
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`); real UK/EEA visitor triggers GA4 `region1.google-analytics.com` CSP block (`security.ts:374`).

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Strengths**: Accurately reflects `Benjamin Cook (trading as SWEEPR Cleaner)`, 5-device vs 1-device Solo vs Lifetime v1.x licensing (`terms.html:143, 148`), 30-day / 14-day refund parity, England & Wales governing law, and candid technical honesty on SSD TRIM/wear-leveling caveats for the 3-pass file shredder (`terms.html:159`).
2. **Boilerplate Legalise**: Sections 5.1, 6.1, and 6.2 (`terms.html:158, 165-166`) rely on dense ALL-CAPS US-style warranty/liability disclaimers (`"THE SOFTWARE AND ALL ASSOCIATED SERVICES ARE PROVIDED STRICTLY 'AS IS'..."`) despite governing law being England and Wales (`terms.html:167`), which clashes with SWEEPR's plain-English brand positioning.

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | No plain-English `"Key Terms Summary"` box at the top before legalese (`terms.html:135`). |
| 2 | Write for Scannability | **Fail** | Three full-paragraph ALL-CAPS blocks (`terms.html:158, 165, 166`) severely degrade reading speed and eye tracking; `terms.html:148, 159` are 150–175 word walls of text. |
| 3 | Use Plain, Everyday Language | **Needs Work** | Mixes consumer plain-English explanations (`terms.html:148`) with archaic ALL-CAPS (`"QUIET ENJOYMENT"`, `"EXEMPLARY, OR PUNITIVE DAMAGES"`). |
| 4 | Prioritize Action-Oriented Labels | **Pass** | Bottom action links (`Compare Free & Pro Plans`, `Free Download`) are clear. |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | Section 3 (`terms.html:148`) buries 1-click cancellation and refund rules inside a 158-word paragraph. |
| 6 | Practice Progressive Disclosure | **Needs Work** | No anchor TOC or plain-English summary callout at top (`refund.html` has `.ed-verdict`, `terms.html` lacks one). |
| 7 | Provide Helpful Microcopy at Friction Points | **Pass** | Clearly states auto-renewal vs Lifetime non-renewal and links `/login` + `/refund`. |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Needs Work** | Shifts abruptly from calm, plain prose (Sections 1–4) to shouting ALL-CAPS (Sections 5.1, 6.1, 6.2). |
| 9 | Write Conversationally | **Pass** | Sections 1–4 & 6.3 are clear and direct. |
| 10 | Eliminate Redundancy | **Needs Work** | Repeats the full quarantine scope (`2–10 GB`, `O(1) move`, `FIFO eviction`) twice in adjacent sections (`terms.html:153, 159`). |

**Failed / Needs Work Details**:
- `terms.html:158, 165, 166`: Three multi-line ALL-CAPS blocks (`140+` words each) reduce legibility and create visual fatigue. **Fix**: Render in sentence case (or bold lead-in sentence + normal sentence case body, keeping statutory emphasis without ALL-CAPS).
- `terms.html:148, 159`: `158`-word and `172`-word single `<p>` blocks should be split into bullet lists by plan tier / deletion tool.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **Systemic `+18px` Mobile Header Overflow** (`sweepr-editorial.css` `.header-controls` at `r=408px`).
- **Typography & Tap Targets**: Clean `62ch` desktop prose and `0` `<12px` text nodes, but `25` mobile tap targets `<44px` (`6` `<24px`) and SVG sparkle (`terms.html:78-79`).
- **Missing `.ed-verdict` TL;DR Box**: Unlike `refund.html:136-141`, `terms.html` drops straight into `1. Acceptance of Terms` without a plain-English summary box.

## What to Delete / Cut
- `terms.html:78-79`: Remove 4-point sparkle from header SVG.
- `terms.html:153`: Cut the duplicate parenthetical quarantine specification in Section 4 (`configurable 2–10 GB...`), since Section 5.2 (`terms.html:159`) already specifies it canonically.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Fitts's Law*, *Chunking*, *Cognitive Load*, *Aesthetic-Usability Effect*.

- **Fitts's Law** (*System & Design Principles*, `terms.html` / `sweepr-editorial.css`): `25` mobile tap targets `<44×44px` (`6` `<24px`), including `19px`-tall inline links (`billing plans`, `/login`, `About`, `Support Center`, `support@sweeprcleaner.com`).
- **Chunking & Cognitive Load** (*Memory, Attention & Decisions*, `terms.html:148, 158, 159, 165, 166`): `150+` word paragraphs and 3 ALL-CAPS blocks overload working memory; lacks a top `"In Plain English"` `.ed-verdict` summary.
- **Aesthetic-Usability Effect** (*Perception & Grouping*, `terms.html:158, 165-166`): Shouting ALL-CAPS walls degrade the refined editorial typography (`Plus Jakarta Sans` + `Instrument Serif`).

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Cross-Page Pricing/Refund Parity**: Correctly matches `pricing.html` and `refund.html` (5-device Pro/Lifetime vs 1-device Solo, 30-day vs 14-day refund, UK sole trader `Benjamin Cook`, England & Wales law, and `Team` plans are the only SKU omitted in Section 2 `terms.html:143`).
2. **Pre-Consent Cookies & GA4 CSP Block (`DISC-05`)**: `terms.html:55-56` loads `attribution.js` (setting 3 persistent cookies pre-consent) and `analytics.js` (triggering GA4 `region1.google-analytics.com` CSP block).
3. **Enterprise / Team License Gap**: `terms.html:143` lists `5 devices` and `1 device (Solo)`, omitting `10 / 25 / 100` seat Team/Enterprise licenses (`pricing.ts`, `/enterprise`).

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Top summary (before `terms.html:135`) | *(None)* | `Key Terms at a Glance: You own your personal files. SWEEPR Pro covers up to 5 devices (1 on Solo; 10 to 100 seats on Team) with flat renewals, 1-click cancellation, and a 30-day guarantee on Annual, Solo, 6-Month, Lifetime v1.x, and Team plans (14 days on Monthly). Permanent tools (3-Pass Shredder, Empty Recycle Bin) bypass Undo Quarantine.` | R1 Critic approved (en-dash replaced with "to"): front-loads ownership, device limits, flat renewals, and 30/14 refund split. | None |
| Section 2 license (`terms.html:143`) | `Benjamin Cook (trading as SWEEPR Cleaner) grants you a revocable, non-exclusive, non-transferable, limited license to install and execute the Software on up to 5 devices (for Monthly, 6-Month, Annual Pro, and Lifetime v1.x licenses) or 1 device (for Solo 1-Device Annual licenses) across Windows, macOS, Android, and iOS (Safari web companion / TestFlight beta) per active license.` | `Benjamin Cook (trading as SWEEPR Cleaner) grants you a revocable, non-exclusive, non-transferable, limited license to install and execute the Software on up to 5 devices (for Monthly, 6-Month, Annual Pro, and Lifetime v1.x licenses), 1 device (for Solo 1-Device Annual licenses), or your purchased seat count (for Team 10, Team 25, and Team 100 licenses) across Windows, macOS, Android, and iOS (Safari web companion / TestFlight beta) per active license.` | R2 Refined: expanded truncated ellipsis into complete Section 2 license grant with Team 10/25/100 seat parity. | `CRM-05` |
| Sections 5.1, 6.1 & 6.2 ALL-CAPS cleanup (`terms.html:158, 165-166`) | `5.1: TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE SOFTWARE AND ALL ASSOCIATED SERVICES ARE PROVIDED STRICTLY “AS IS” AND “AS AVAILABLE”...` / `6.1: TO THE MAXIMUM EXTENT PERMITTED...` / `6.2: TO THE MAXIMUM EXTENT PERMITTED...` | `5.1 Explicit "AS IS" and "AS AVAILABLE" Warranty Disclaimer: To the maximum extent permitted by applicable law, the Software and all associated services are provided strictly <strong>"as is"</strong> and <strong>"as available"</strong>, with all faults and without warranty of any kind. Benjamin Cook (trading as SWEEPR Cleaner) and his licensors expressly disclaim all warranties and conditions, whether express, implied, or statutory, including any implied warranties of merchantability, fitness for a particular purpose, title, quiet enjoyment, system stability, and non-infringement.` / `6.1 Exclusion of Consequential Damages & Data Loss: To the maximum extent permitted by applicable law, in no event shall Benjamin Cook (trading as SWEEPR Cleaner) or his suppliers be liable for any indirect, incidental, special, consequential, exemplary, or punitive damages, including damages for loss of data, corruption of files or operating system registries, loss of profits, business interruption, or cost of procurement of substitute goods or services, arising out of or in connection with the use of or inability to use the Software, even if advised of the possibility of such damages.` / `6.2 Aggregate Liability Cap: To the maximum extent permitted by applicable law, Benjamin Cook's (trading as SWEEPR Cleaner) total cumulative and aggregate liability for all claims arising out of or relating to this Agreement or the Software, whether in contract, tort (including negligence), strict liability, or otherwise, shall be strictly limited to the <strong>total license or subscription fees actually paid by you for the Software in the twelve (12) months immediately preceding the event giving rise to the claim</strong>.` | R2 Refined: replaced truncated ellipsis and meta-instructions with complete sentence-case drop-in copy for Sections 5.1, 6.1, and 6.2. | None |

---

## Concrete Remediation Items
- **[P0]** `server/public/sweepr-editorial.css` & `security.ts:374` & `attribution.js` — **Fix `+18px` Mobile Header Overflow, GA4 CSP `connect-src`, & Pre-Consent Cookies**.
- **[P1]** `server/public/terms.html:135, 148, 158-166` — **Add `.ed-verdict` TL;DR Box, Convert ALL-CAPS Blocks to Sentence Case, & Split 150-Word Paragraphs into Bullets**.
- **[P1]** `server/public/terms.html:143` — **Add Team 10/25/100 Seat Coverage Parity**.
- **[P1]** `server/public/terms.html` / `sweepr-editorial.css` — **Fix `25` Mobile Tap Targets `<44px`**.
