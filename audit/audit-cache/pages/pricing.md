# Page Audit: `pricing` (`/pricing`)

## Header Metadata
- **Slug**: `pricing`
- **URL**: `/pricing` (`https://sweeprcleaner.com/pricing`)
- **Source File & Line Range**: `server/public/pricing.html:1-1414` (served at `server/src/app.ts:979-983`; `/pricing.html`, `/month`, `/mo`, `/year`, `/yr` 301-redirect to `/pricing`)
- **Layout System**: Legacy Glass-Nav + Inline CSS (`#f7f5f0` cream, `#0d6847` emerald, plus dark-slate `#0f172a` cross-sell card at `pricing.html:773`)
- **Strict Page Grade**: **C**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **B** (strong TCO math & flat renewal POV, minor generic pill copy)
  - Pillar B (Content & UX Writing): **C**
  - Pillar C (Visual Design & Signal-to-Noise): **C**
  - Pillar D (34 UX Laws): **D**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **C**
- **Protected Registry IDs Touched / Applicable**: `SEO-01`, `SEO-04`, `SEO-06`, `SEO-08` (`/pricing` `og:image` uses `og-image.png`), `CRM-01`, `CRM-02`, `CRM-03`, `CRM-05`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/pricing` | `200` / `/pricing` | `200` / `/pricing` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | `0px` (`docScrollWidth: 390`) |
| **Offending Overflow Elements** | None | None | None |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`25 (15)`** — e.g. `a.brand-link` (`181×34`), `select#pricingCurrencySelect` (`110×40`), `a.nav-link` Free Download (`125×40`), `button#pWelcomeToggleBtn` (`137×30`), `input#pAddonBattery` (`13×20`), `input#pAddonCloud` (`13×20`), `a#pRefundBadge` (`189×18`), `a#suiteCta` (`231×41`) |
| **Max Prose Line Length** | **`110ch`** (`1160px`, `p` capture subhead at `pricing.html:914`) | `69ch` (`634px`) | `34ch` (`358px`) |
| **Min Font Size / `<12px` Count** | `10.6px` / `28` | `10.6px` / `28` | `10.6px` / `28` (`#pricingDeviceBadge` `11.8px`, trust pills `11.7px`, `.feature-tag` `11.5px`, `.plan-tab-sub` `0.66rem = 10.6px`) |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | Yes (`6`; `button#pTabAnnual` `y=183..253`) | **No** (`0`; first CTA `button#pTabAnnual` pushed to **`y=1058..1110`**) | **No** (`0`; first CTA `button#pTabAnnual` pushed to **`y=1653..1705`**) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`pricing.html:623-625`), `<title>` (`pricing.html:6`), meta description (`pricing.html:7`), canonical `https://sweeprcleaner.com/pricing`, `og:image` `https://sweeprcleaner.com/og-image.png` (`SEO-08`).
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`); real UK/EEA visitor triggers GA4 `region1.google-analytics.com` CSP `connect-src` block (`security.ts:374`). All `4` below-fold screenshots (`pricing.html:918-930`) use `loading="lazy"` and report `naturalWidth === 0` at `y=0`.

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Strengths (Verified)**: Strong anti-scareware/anti-pricing-trap POV (`"Flat renewal — no 5× price spike"`, `"Why Flat Renewal?"`, 2-Year & 3-Year TCO comparison table vs Total Cleaner / TotalAV `$19 -> $99/yr` at `pricing.html:835-899`), exact 5 consumer SKUs (`Annual`, `Solo Annual`, `6-Month`, `Monthly`, `Lifetime v1.x`), and `6.76 MB / 7,085,912 B` + `telemetry_enabled = false` citations (`pricing.html:820`).
2. **Swap Test Failures (`pricing.html:631-634, 802`)**:
   - Trust badges `"✓ Lightweight & Fast — Never Slows Your Device"`, `"✓ Verified Safe — Never Deletes Personal Files"`, `"✓ 100% Private — Your Files Never Leave Your Device"` (`pricing.html:631-633`) are generic PC-cleaner boilerplate identical to `index.html`.
   - `"Simple, honest pricing. No surprise pop-ups."` (`pricing.html:624`) is decent anti-adware POV, though `"Simple, honest pricing"` is an overused SaaS cliché.
3. **Inline Caveat Bloat (`pricing.html:627, 649, 725, 804`)**: Repeats the exact 31-word quarantine parenthetical `(configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits)` **four times** on the same page.

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | On mobile (`390px`) and tablet (`768px`), the left-column prose + 4 trust pills + 4 feature cards push the pricing configurator below the fold (`y=1058` tablet, `y=1653` mobile). |
| 2 | Write for Scannability | **Needs Work** | `pricing.html:627, 649, 725, 804` pack long parenthetical caveats; desktop section subhead reaches `110ch` (`1160px`) at `pricing.html:914`. |
| 3 | Use Plain, Everyday Language | **Needs Work** | Mixes consumer pricing copy with `O(1) move`, `telemetry_enabled = false`, `.swvault`, `Argon2id + AES-256-GCM` (`pricing.html:627, 663, 820`). |
| 4 | Prioritize Action-Oriented Labels | **Pass** | Primary CTA `"Continue to Secure Checkout"` (`pricing.html:761`) and `"Apply WELCOME20"` (`pricing.html:703`) are clear and action-oriented. |
| 5 | Focus on User Outcomes, Not Features | **Pass** | TCO table and `"Flat Renewal — No 5× Price Spike"` center on buyer financial outcomes. |
| 6 | Practice Progressive Disclosure | **Fail** | All 5 SKUs, `WELCOME20` banner, `"Why Flat Renewal?"` box, 2 add-ons, Security Suite bundle, 4 feature cards, TCO table, 4 screenshots, and Free vs Pro matrix are expanded simultaneously. |
| 7 | Provide Helpful Microcopy at Friction Points | **Needs Work** | `pricing.html:766-767` places `30-Day Money-Back Guarantee` and `Cancel Anytime in 1 Click` neatly under the CTA, but Monthly plan selection switches it to `14-Day` only after clicking tab, and `WELCOME20` banner shows hardcoded USD `$51.99` beside GBP `£39.99` (`pricing.html:701`) that isn't hidden when switching to EUR/JPY/CAD! |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Pass** | Consistent candid UK-developer tone throughout. |
| 9 | Write Conversationally | **Needs Work** | Repeated `"iOS (Safari web companion / TestFlight beta — no App Store app yet)"` (`pricing.html:627, 656, 726, 812`) reads robotically. |
| 10 | Eliminate Redundancy | **Fail** | Repeats the full quarantine caveat 4×, the iOS companion caveat 4×, and `"Flat Renewal — No 5× Price Spike"` 4× in close proximity (`pricing.html:713, 716, 719, 828`). |

**Failed / Needs Work Details**:
- `pricing.html:701`: `WELCOME20` banner displays `(<span id="pWelcomeAnnualPreview">£39.99</span> / <span id="pWelcomeUsdPreview">$51.99</span>)` even when the user switches currency to `EUR`, `CAD`, or `JPY` (`render()` at `pricing.html:1190` only updates `#pWelcomeAnnualPreview`, leaving `/ $51.99` hardcoded in the DOM!).
- `pricing.html:627, 649, 725, 804`: 4 verbatim copies of the quarantine specification block clutter the value column. **Fix**: Summarize cleanly (`"7-Day Undo Quarantine (5 GB default)"`) and link one footnote to `/terms#disclaimer-permanent-deletion`.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
1. **Aesthetic Clash (`pricing.html:773-787`)**: The `#0f172a` dark-slate `"ALL-IN-ONE SWEEPR SECURITY SUITE"` banner with glowing neon emerald/cyan/violet/amber text (`#34d399`, `#38bdf8`, `#a78bfa`, `#fbbf24`) and `#020617` inner card looks like a generic dark-mode AI SaaS template bolted onto a refined `#f7f5f0` warm-paper editorial page.
2. **Mobile & Tablet Fold Failure**: On `768px` and `390px`, the 2-column `.w3-pricing-hero` stacks the left explainer column *above* `.w3-card`, burying the actual pricing configurator (`#pTabAnnual`) at `y=1058px` (tablet) and `y=1653px` (mobile).
3. **Typography & Tap Targets**: Desktop prose exceeds `75ch` (`110ch` at `pricing.html:914` because `p` lacks `max-width: 68ch`); `28` font nodes are `<12px` (`10.6px` min on `.plan-tab-sub`); `25` mobile tap targets `<44px` (`15` `<24px`, including `13×20px` checkboxes and `18px`-tall `#pRefundBadge`).
4. **Inconsistent Header CTA**: Header `Free Download` link (`pricing.html:589`) uses `.nav-link` with inline background (`min-height: 40px`) instead of `.header-cta` (`min-height: 42px`) used on `index.html` and Editorial Shell pages, and omits the `<a href="#main-content" class="skip-link">` present on `index.html` and `ui-shell.ts`.

## What to Delete / Cut
- `pricing.html:630-635` (4 generic checkmark pills): Cut redundant `"Lightweight & Fast"`, `"Verified Safe"`, `"100% Private"` pills; keep only 2 differentiated Proof-of-Work chips (`6.76 MB Native Rust`, `Flat Renewal · 0 Price Spikes`).
- `pricing.html:718-728` (`#whySubscriptionBlock` inside the checkout card): Cut or collapse behind a `<details>` summary inside `.w3-card` so the checkout button stays compact and visible higher on mobile.
- `pricing.html:773-787` (Dark-navy `#0f172a` Security Suite card): Restyle to warm `#efece4` surface or cut from the primary `/pricing` hero flow so it doesn't visually hijack the primary SWEEPR Cleaner conversion path.
- `pricing.html:909-934` (4-figure capture strip): Cut or condense — duplicates `/` screenshots without aiding plan selection.
- `pricing.html:701` (`<span id="pWelcomeUsdPreview">$51.99</span>`): Cut hardcoded dual-currency USD span when non-GBP/USD currency is active.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Choice Overload*, *Hick's Law*, *Fitts's Law*, *Serial Position Effect*, *Visual Hierarchy / Fold*, *Cognitive Load*, *Aesthetic-Usability Effect*, *Law of Prägnanz*, *Information Scent*.

- **Choice Overload & Hick's Law** (*Memory, Attention & Decisions*, `pricing.html:676-787`): Presenting **5 billing tabs** (`Annual`, `Solo`, `6-Mo`, `Monthly`, `Lifetime`) + **`WELCOME20` toggle** + **2 add-on checkboxes** + **30-currency dropdown** + **4-app Security Suite cross-sell** simultaneously creates high decision paralysis (`5 × 2 × 2 = 20+` permutations). **Fix**: Default to 3 clean tiers (`Annual 5-Device`, `Solo 1-Device`, `Monthly`) with `6-Month` & `Lifetime v1.x` as secondary toggle/text links.
- **Visual Hierarchy / Serial Position Effect** (*Memory, Attention & Decisions*, `pricing.html:512, 620-770`): On mobile (`390px`) and tablet (`768px`), `.w3-pricing-hero` places the 4-card feature checklist *before* the pricing card, pushing the primary pricing CTA to `y=1653px` (mobile) / `y=1058px` (tablet). **Fix**: Add `order: -1` to `.w3-card` under `@media (max-width: 980px)` so prices appear first above the fold.
- **Fitts's Law** (*System & Design Principles*, `pricing.html:557-589, 703, 735, 766`): `25` mobile tap targets `<44×44px` (`15` `<24px`), including `13×20px` checkboxes, `30px`-tall `Apply WELCOME20` button (`137×30`), `40px` header controls, and `18px`-tall `#pRefundBadge`. **Fix**: Set `min-height: 44px` on `#pWelcomeToggleBtn`, header buttons, `#suiteCta`, and add vertical padding to `#pRefundBadge`.
- **Aesthetic-Usability Effect & Law of Prägnanz** (*Perception & Grouping*, `pricing.html:773-787`): Dark `#0f172a` neon-accented Security Suite card jars against the warm editorial `#f7f5f0` surface and competes visually with the primary `Continue to Secure Checkout` CTA. **Fix**: Align card surface to `--surface` (`#efece4`) with `--border` and muted typography.
- **Cognitive Load** (*Memory, Attention & Decisions*, `pricing.html:627, 649, 725, 804`): Repeating 31-word quarantine technical caveats 4 times adds noise. **Fix**: Deduplicate into one concise explanation.
- **Information Scent** (*Interaction Mechanics*, `pricing.html:523-592`): Missing `<a href="#main-content" class="skip-link">` and missing `<main id="main-content">` (`pricing.html:619` uses `<main class="container">` without `id="main-content"`).

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Cross-Page Plan & Refund Alignment**: Unlike `index.html` and `support.html`, `/pricing` accurately reflects all 5 consumer SKUs (`Annual`, `Solo Annual`, `6-Month`, `Monthly`, `Lifetime v1.x`) and the 30-day / 14-day refund split (`pricing.html:7, 828, 1204`). However, `pricingProductJsonLd` (`pricing.html:85`) links 6-Month Offer URL to `?plan=6month` whereas `pricing.ts` / `pricing.html:1277` normalizes `6month` -> `six_month` (consistency works, but canonical param is `six_month`). Also, Team plans (`team_10`, `team_25`, `team_100` in `pricing.ts`) are absent from `/pricing` without a link to `/enterprise`.
2. **Pre-Consent Cookies & GA4 CSP Block (`DISC-05`)**: `attribution.js` (`pricing.html:205`) writes 3 persistent 90-day cookies + `localStorage` before consent; `analytics.js` (`pricing.html:206`) triggers GA4 `region1.google-analytics.com` CSP `connect-src` violation.
3. **Accessibility Gap**: Missing `.skip-link` and `id="main-content"` on `<main>`.
4. **Desktop Utility Trust**: Displays `6.76 MB / 7,085,912 B` and `telemetry_enabled = false`, but omits direct link to `/trust` (SHA-256 & Authenticode verification).

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Page `<h1>` (`pricing.html:623-625`) | `Simple, honest pricing. No surprise pop-ups.` | `Flat-rate pricing for 6.76 MB PC & Mac cleanup. Zero renewal spikes.` | R2 Refined: anchored H1 in SWEEPR's 6.76 MB PC/Mac architecture so it passes the Competitor Swap Test. | None (H1 on `/pricing` not locked) |
| Lead copy (`pricing.html:626-628`) | `SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits) across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta — no App Store app yet).` | `Clean temp files and browser caches free with no account required (sent safely to your Recycle Bin or Trash). Upgrade to Pro for deep GPU/Docker caches, exact SHA-256 duplicate verification, and 7-Day Undo Quarantine across 5 devices (or choose 1-Device Solo Annual or one-time Lifetime v1.x).` | R2 Refined: added no-account scan clarity, Mac Trash parity, 7-Day Undo Quarantine casing, and Solo/Lifetime parity. | None |
| Trust pills (`pricing.html:631-634`) | `✓ Lightweight & Fast — Never Slows Your Device` / `✓ Verified Safe — Never Deletes Personal Files` / `✓ 100% Private — Your Files Never Leave Your Device` | `6.76 MB Native Rust` / `Zero-Telemetry by Default` / `Flat Renewal (No 5× Spike)` | R1 Critic approved: replaced generic cleaner boilerplate with specific SWEEPR proof chips. | None |
| `WELCOME20` preview (`pricing.html:701`) | `Use WELCOME20 for 20% off Year 1 (£39.99 / $51.99)` | `Use WELCOME20 for 20% off Year 1 (<span id="pWelcomeAnnualPreview">£39.99</span>)` | R1 Critic approved: removed hardcoded `/ $51.99` USD conflict while keeping `CRM-05` dynamic `#pWelcomeAnnualPreview` span intact. | `CRM-05` (`WELCOME20` preserved) |

---

## Concrete Remediation Items
- **[P0]** `server/public/pricing.html:511-513` — **Push Pricing Configurator Above Fold on Tablet/Mobile**: Add `.w3-card { order: -1; }` inside `@media (max-width: 980px)` so `#pTabAnnual` and `#pCheckoutBtn` render above the fold instead of `y=1653px`.
- **[P0]** `server/public/pricing.html:701, 1190` — **Fix Hardcoded `$51.99` in `WELCOME20` Banner**: Remove `/ <span id="pWelcomeUsdPreview">$51.99</span>` so non-GBP/USD currencies don't display mixed USD.
- **[P0]** `server/src/security.ts:374` & `attribution.js` — **Fix GA4 CSP `connect-src` & Pre-Consent Cookies** (same root fix as `home.md`).
- **[P1]** `server/public/pricing.html:557-589, 703, 735, 766` — **Fix `25` Mobile Tap Targets `<44px` & `28` Text Nodes `<12px` + Add Skip Link**: Add `<a href="#main-content" class="skip-link">`, raise `.plan-tab-sub` / `.feature-tag` / pills to `>= 12px`, and enforce `min-height: 44px` on `#pWelcomeToggleBtn`, header controls, and `#pRefundBadge`.
- **[P1]** `server/public/pricing.html:914` — **Fix `110ch` Desktop Prose Measure**: Constrain section intro `<p>` tags to `max-width: 68ch`.
- **[P2]** `server/public/pricing.html:773-787` — **Restyle Dark-Navy Security Suite Banner**: Align to `#efece4` editorial tokens and add subtle link to `/enterprise` for 10–100 seat Team plans.
