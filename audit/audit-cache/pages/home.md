# Page Audit: `home` (`/`)

## Header Metadata
- **Slug**: `home`
- **URL**: `/` (`https://sweeprcleaner.com/`)
- **Source File & Line Range**: `server/public/index.html:1-2307` (served at `server/src/app.ts:955-957`; `/index.html` 301-redirects to `/`)
- **Layout System**: Legacy Glass-Nav + Inline CSS (`#f7f5f0` cream, `#0d6847` emerald, `Plus Jakarta Sans` / `Instrument Serif` / `JetBrains Mono`)
- **Strict Page Grade**: **D**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **C**
  - Pillar B (Content & UX Writing): **C**
  - Pillar C (Visual Design & Signal-to-Noise): **D**
  - Pillar D (34 UX Laws): **D**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **D**
- **Protected Registry IDs Touched / Applicable**: `SEO-01`, `SEO-04`, `SEO-06`, `SEO-08`, `CRM-01`, `CRM-02`, `CRM-03`, `CRM-05`, `CRM-06`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/` | `200` / `/` | `200` / `/` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | **`+102px`** (`innerWidth: 492`, `docScrollWidth: 492`, `bodyScrollWidth: 492`) |
| **Offending Overflow Elements** | None | None | `h1#hero-heading.w3-headline` (`r=492`), `p#heroLeadText.w3-lead` (`r=492`), `div.w3-cta-row` (`r=492`), `a#primaryDownloadCta` (`r=492`), `a#secondaryOrderCta` (`r=492`), `div.trust-strip` (`r=492`) — root cause: `html` lacks `overflow-x: hidden` (`index.html:206-218`) |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`73 (53)`** — e.g. `a.brand-link` (`176×34`), `select#globalCurrencySelect` (`147×40`), `a#headerDownloadBtn` (`132×42`), `button#siteMobileMenuBtn` (`58×42`), `input#addonBatteryCheckbox` (`20×20`), `input#addonCloudCheckbox` (`20×20`), `Compare Free vs. Pro →` (`156×17`), `14-Day Refund Policy` (`140×18`) |
| **Max Prose Line Length** | `68ch` (`796px`) | `72ch` (`707px`) | `48ch` (`476px`) |
| **Min Font Size / `<12px` Count** | `10.9px` / `28` | `10.9px` / `28` | `10.9px` / `28` (`.trust-point` `11.8px`, scrubber labels `11.5px`) |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | Yes (`5` CTAs; `#primaryDownloadCta` `y=577..631`) | Yes (`5` CTAs; `#primaryDownloadCta` `y=421..475`) | Yes (`2` CTAs; `#primaryDownloadCta` `y=498..552`) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`index.html:1128-1130`), `<title>` (`index.html:6`), meta description (`index.html:7`), `metaRobots: "index, follow, max-image-preview:large, max-snippet:-1"`, canonical `https://sweeprcleaner.com/`, `og:image` `https://sweeprcleaner.com/og-image.png`.
- **Console / Security / Network Errors**:
  1. Every load logs `[security/warning] Error with Permissions-Policy header: Unrecognized feature: 'shared-autofill'.` (`server/src/security.ts:371`).
  2. Under real-visitor UK/EEA load (`Europe/London`, non-headless Chrome), `analytics.js:362` loads `gtag/js` which immediately fires a `page_view` hit to `https://region1.google-analytics.com/g/collect?...` that is **blocked by CSP `connect-src`** (`server/src/security.ts:374` omits `https://*.google-analytics.com` / `https://region1.google-analytics.com`).
  3. **Images at `y=0`**: All 10 images (`/screenshot.png` + 9 `/img/*.webp` at `index.html:1429-1470`) carry `loading="lazy"`, reporting `naturalWidth === 0` at initial load (assets exist on disk and return HTTP `200`, not 404).
  4. **External Assets**: Loads Google Fonts stylesheet from `fonts.googleapis.com` (`index.html:167`).

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Hero `<h1>` Fails Competitor Swap Test (`index.html:1128-1130`)**: `"One simple cleaner for your PC, Mac, and Android (+ iOS Safari Web Companion / TestFlight Beta)."` — Replace "SWEEPR" with "CCleaner" or "CleanMyPC" and the sentence remains generic except for the clunky engineering-disclaimer parenthetical `(+ iOS Safari Web Companion / TestFlight Beta)`.
2. **Trust Strip & Card Headlines Fail Swap Test (`index.html:1155, 1162, 1169, 1561, 1583`)**:
   - `"Lightweight & Fast — Never Slows Your Device"` (`index.html:1155`)
   - `"Verified Safe — Never Deletes Personal Files"` (`index.html:1162`)
   - `"100% Private — Your Files Never Leave Your Device"` (`index.html:1169`)
   - `"Safe to Use — Keeps Logins, Passwords & Photos Safe"` (`index.html:1561`)
   - `"No Annoying Pop-Ups or Background Slowdowns"` (`index.html:1583`)
   Every one of these slogans could sit on CCleaner, Glary Utilities, or Wise Disk Cleaner. The actual unreplicable Proof of Work (`6.76 MB` / `7,085,912 B` native Rust binary, `<40 MB` active RAM, `N5095` SATA 98,247-file scan benchmark, `safety.rs` compile-time guards, SSL.com IV Authenticode thumbprint) is **buried below the fold** at `index.html:1477-1630` instead of anchoring the hero.
3. **Raw Code-Symbol Leakage in Consumer Copy (`index.html:1234, 1247, 1397, 1430-1450, 1498, 1586`)**: Exposes internal Rust filenames, line numbers, and Win32 flags (`scanner.rs:539-842`, `duplicates.rs`, `vault.rs:4-219`, `for_each_target_with_exclusions`, `access_mode(0).share_mode(0)`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`) directly in the homepage feature scrubber and semantic grid, mixing developer internal source-map jargon with consumer marketing.
4. **AI / Template Cliché Patterns**: Overuse of em-dash clauses and boilerplate defensive disclaimers repeated verbatim across 5 sections (`configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits` appears verbatim at `index.html:45, 1176, 1564, 1624, 1651`).

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | Hero buries concrete `6.76 MB` / `Zero-Telemetry` differentiation behind generic `"One simple cleaner"` (`index.html:1128-1133`). |
| 2 | Write for Scannability | **Fail** | `index.html:1133, 1397, 1564, 1645` pack dense 60–90-word parenthetical clauses and semicolon-chained specs into narrow cards. |
| 3 | Use Plain, Everyday Language | **Fail** | Consumer tiles expose `ext4.vhdx`, `Recent\*.lnk`, `access_mode(0).share_mode(0)` (`index.html:1247-1248, 1397`). |
| 4 | Prioritize Action-Oriented Labels | **Needs Work** | `"Continue to Checkout"` (`index.html:1343`) and `"Clean up to 5 devices"` (`index.html:1141`) lack explicit Free vs Pro distinction. |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | Scrubber tabs lead with implementation mechanics (`2-Stage SHA-256`, `Argon2id + AES-256-GCM`) instead of user outcomes (`index.html:1192-1269`). |
| 6 | Practice Progressive Disclosure | **Fail** | Full legal/technical quarantine caveats (`2–10 GB disk budget, 5 GB default... excludes shredded files, browser DBs, and registry edits`) are repeated in full inline everywhere instead of disclosed progressively (`index.html:1176, 1564, 1651`). |
| 7 | Provide Helpful Microcopy at Friction Points | **Needs Work** | `#primaryDownloadCta` (`index.html:1137`) shows no installer size (`6.76 MB`), OS checksum, or SmartScreen expectation before click; `#w3CheckoutBtn` (`index.html:1351`) links to stale `"14-Day Refund Policy"`. |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Needs Work** | Alternates between casual (`"See what's taking up space"`, `index.html:1361`) and compiler-log tone (`"scanner.rs:539-842"`, `index.html:1247`). |
| 9 | Write Conversationally | **Needs Work** | Repetitive legalistic phrasing (`"plus iOS Safari web companion / TestFlight beta"`) repeated 8+ times verbatim. |
| 10 | Eliminate Redundancy | **Fail** | Same `7-Day Undo Quarantine` and `iOS Safari web companion / TestFlight beta` parentheticals repeated 6–8 times; same 4-pillar comparison section appears both in `#preview-stage` and `.semantic-grid` and `"Why Choose SWEEPR"` (`index.html:1181, 1368, 1557, 1607`). |

**Failed / Needs Work Details**:
- `index.html:1128-1134`: Hero `<h1>` and lead paragraph try to cram 4 OSes, Free tier scope, 5 Pro features, and Zero-Telemetry into 2 sentences while omitting the `6.76 MB` native Rust proof. **Fix**: Lead `<h1>` with outcome + anti-bloatware POV; move iOS companion footnote to platform badge strip.
- `index.html:1397, 1430-1450`: Consumer cards cite Rust source line numbers (`scanner.rs:539-842`, `vault.rs:4-219`, `for_each_target_with_exclusions`). **Fix**: Translate to plain-English mechanisms (`"Skips files currently open in another app"`), keeping source links on `/about` and `/trust`.
- `index.html:1351, 1594, 1597, 1645`: All four locations state `"14-Day"` refund and `"All three plans"` (`Monthly, 6-Month, Yearly`), directly contradicting `pricing.html` and `refund.html` (`30-day` on Annual/Solo/6-Month/Lifetime, 5 consumer plans). **Fix**: Sync copy to `30-Day Money-Back Guarantee (14-Day Monthly)` and surface Solo Annual & Lifetime v1.x.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
1. **Mobile Horizontal Viewport Blowout (`+102px`, `index.html:206-218`)**: `html` does not set `overflow-x: hidden` (only `body` does), and `.trust-point { white-space: nowrap; }` (`index.html:553`) with the 66-character `"7-Day Undo Quarantine — 2–10 GB Budget (5 GB Default, O(1) Move)"` chip forces mobile `innerWidth` to `492px`.
2. **Duplicate Comparison Grids**: Page renders two separate 4-tile `.semantic-grid` sections (`index.html:1368-1412` and `1557-1600`) plus a 10-screenshot capture wall (`index.html:1427-1474`) plus a 23-link guide grid (`index.html:1682-1706`) — excessive vertical bloat (`~6,500px`+ scroll) and repetitive card-grid template rhythm.
3. **Dead CSS & SVG Sparkle**: `.header-controls-inner-unused` (`index.html:352-357`) is dead CSS; brand mark SVG includes a 4-point AI-style sparkle (`index.html:1045`).
4. **Below-Fold `loading="lazy"` Telemetry Noise**: `10/10` images carry `loading="lazy"` (`index.html:1429-1470`), delaying decode on scroll; hero itself has zero rendered screenshot above the fold (replaced by a text-only 3-tab scrubber).
5. **Sub-`12px` Text & Undersized Touch Targets**: `28` elements `<12px` (`.trust-point` `11.8px`, scrubber micro-labels `11.5px`, `.plan-switch-sub` `0.68rem = 10.88px`); `73` mobile tap targets `<44px` (`53` `<24px`, e.g., `20×20px` `.addon-checkbox`, `17px`-tall inline links).

## What to Delete / Cut
- `index.html:352-357` (`.header-controls-inner-unused`): Delete dead CSS rule block.
- `index.html:1045-1046` (`<path d="M 74 56 ...">`, `<circle cx="62" cy="79">`): Remove decorative 4-point sparkle from brand icon SVG.
- `index.html:1150-1178` (4-item `.trust-strip` with `white-space: nowrap` generic slogans): Cut generic claims (`"Lightweight & Fast — Never Slows Your Device"`, etc.) and replace with 3 compact scannable Proof-of-Work chips (`6.76 MB Rust`, `SSL.com Signed`, `Zero Telemetry`).
- `index.html:1427-1474` (10-figure screenshot grid): Cut redundant 6 desktop + 4 Android figure wall down to 3 annotated hero/tab captures (`Smart Scan`, `7-Day Undo`, `Android Swipe`), eliminating 7 repetitive cards and saving ~1,800px of scroll.
- `index.html:1557-1600` (second `.semantic-grid` `"Why Choose SWEEPR"`): Delete duplicate 4-tile grid; merge unique comparison points into the `#faq-heading` comparison card (`index.html:1607-1637`).
- `index.html:1234, 1247, 1397, 1430-1450, 1586`: Cut inline Rust source file/line citations (`scanner.rs:539-842`, `vault.rs:4-219`, `for_each_target_with_exclusions`) from consumer cards.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Fitts's Law*, *Hick's Law*, *Cognitive Load*, *Chunking*, *Law of Prägnanz*, *Miller's Law*, *Information Scent*, *Visibility of System Status*, *Peak-End Rule*, *Tesler's Law*, *Serial Position Effect*, *Paradox of the Active User*.

- **Fitts's Law** (*System & Design Principles*, `index.html:337, 359, 798, 1738` / mobile telemetry): `73` interactive targets `<44×44px` (`53` `<24×24px`), including `20×20px` add-on checkboxes, `34px` header brand link, `40px` currency selector, and `17–18px` checkout meta links. **Fix**: Enforce `min-height: 44px; min-width: 44px` on all controls/links and wrap inline meta links with `padding: 10px 6px`.
- **Hick's Law** (*Memory, Attention & Decisions*, `index.html:1061-1091, 1682-1726`): Currency `<select>` dumps 30 options, popular guides block dumps 23 text links + 16 comparison links (`39` links in one card), and footer has `19` links including 3 cross-brand `sweeprdeepblock.com` / `sweeprvpn.com` promos (`index.html:1750-1752`). **Fix**: Group top 6 currencies first, collapse guides to 8 top links + `"Browse all 69 guides →"`.
- **Cognitive Load** (*Memory, Attention & Decisions*, `index.html:1133, 1397, 1564, 1645`): Dense technical jargon (`O(1) move`, `access_mode(0).share_mode(0)`, `Argon2id + AES-256-GCM STREAM`, parenthetical fallback clauses) spikes extraneous cognitive load. **Fix**: Move technical specs to an expandable `"Technical Specs"` disclosure or `/trust`.
- **Law of Prägnanz** (*Perception & Grouping*, `index.html:1129, 1181-1281, 1368-1600`): Parenthetical H1 and multiple stacked 4-tile grids + 10-card screenshot grid violate visual simplicity. **Fix**: Consolidate into 1 visual proof showcase and 1 concise feature comparison.
- **Chunking & Miller's Law** (*Memory, Attention & Decisions*, `index.html:1483-1539, 1682-1706`): 23-item flat link grid and 5-row monospace code table lack clear 3–5 item visual chunks. **Fix**: Chunk into 3 OS/intent groups (`Windows Bloat`, `GPU & Gaming`, `Mac & Mobile`).
- **Information Scent** (*Interaction Mechanics*, `index.html:1140-1143`): Secondary hero button `"Clean up to 5 devices £49.99/yr"` doesn't say `"Buy Pro"` or `"View Plans"`, blurring whether it downloads or opens checkout (`/order?plan=annual`). **Fix**: Label `"Get Pro (5 Devices) · £49.99/yr"`.
- **Visibility of System Status** (*Interaction Mechanics*, `index.html:1763-1783`): Clicking `/download` navigates away OR triggers `#postDownloadRecoveryModal` (`"Installer Downloading..."`) even though `/download` is an HTML walkthrough page, not a direct `.exe` download! **Fix**: Only show `"Installer Downloading..."` when an actual binary download starts, or title the modal `"Need the setup link emailed?"`.
- **Paradox of the Active User** (*System & Design Principles*, `index.html:1133, 1181`): Users scan first and skip multi-line prose; 40-word lead paragraph goes unread while no live desktop UI screenshot appears above the fold. **Fix**: Place a crisp cropped Smart Scan preview beside/inside `#preview-stage`.
- **Tesler's Law** (*System & Design Principles*, `index.html:1285-1353`): Exposing 2 billing periods × 2 add-ons × 30 currencies on the homepage hero shifts checkout complexity onto first-time download visitors. **Fix**: Keep homepage hero focused on Free Download + simple Pro toggle, deferring add-on upsells to `/pricing` and `/order`.
- **Peak-End Rule** (*Memory, Attention & Decisions*, `index.html:1750-1758`): Footer ends with 3 external cross-sell links (`sweeprdeepblock.com`, `sweeprvpn.com`) diluting trust at the bottom of the page. **Fix**: Move ecosystem links to a discreet `"More by Benjamin Cook"` line or `/about`.
- **Serial Position Effect** (*Memory, Attention & Decisions*, `index.html:1052-1058`): Primary header nav puts `Guides` first and `Download` separate, omitting `Trust` (`/trust`) from top nav. **Fix**: Add `Trust` to nav or swap `Tools`/`Trust` cleanly.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Stale 14-Day Refund Discrepancy (`DISC-01`)**: `index.html:1351` (`"14-Day Refund Policy"`), `index.html:1594, 1597` (`"14-Day Money-Back Guarantee"`), `index.html:1645` (`"14-day refund policy"`) contradict canonical `refund.html` and `pricing.html` (`30-day` on Annual/Solo/6-Month/Lifetime, `14-day` on Monthly).
2. **Plan-Count Discrepancy (`DISC-02`)**: `index.html:1593` (`"Monthly, 6-Month & Yearly Plans"`) and `index.html:1645` (`"All three plans (Monthly, 6-Month, and Yearly)"`) omit **Solo 1-Device Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** present in `pricing.ts`, `pricing.html`, and `order.html`.
3. **Privacy / PECR Irony (`DISC-05`)**: Cold load on `/` immediately writes 3 persistent 90-day cookies (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch` expiring 2027) and 3 `localStorage` keys via `attribution.js:64, 148, 156` **before** any consent interaction, directly contradicting `#sweeprCookieConsentPill` (`analytics.js:293`: *"We use cookieless privacy defaults in the UK/EEA"*). Additionally, `analytics.js:362` fails with a CSP `connect-src` violation on `https://region1.google-analytics.com/g/collect`.
4. **Desktop Utility Trust Gaps**: Hero lacks a visible link to `/trust` (SHA-256 checksums, SSL.com Authenticode certificate, VirusTotal status) and `winget install Sweepr.SweeprCleaner` command near `#primaryDownloadCta`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Hero `<h1>` (`index.html:1128-1130`) | `One simple cleaner for your PC, Mac, and Android (+ iOS Safari Web Companion / TestFlight Beta).` | `Reclaim gigabytes of hidden cache in a 6.76 MB native Rust cleaner.` | R2 Refined: stripped decorative em-dash from R1 draft while front-loading 6.76 MB native Rust proof. | None (H1 on `/` not locked in `SEO-03`; sync `i18n-dict.js`) |
| Hero lead (`index.html:1132-1134`) | `SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) on Windows & Mac—plus Android app and iOS (Safari web companion / TestFlight beta). Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine. Zero-Telemetry / Offline Mode is enabled by default and never touches your personal files or saved passwords.` | `Clean temp and browser caches free on Windows, Mac, and Android with safety previews and no account required (sent to your Recycle Bin or Trash). Upgrade to Pro for deep GPU/Docker caches, SHA-256 duplicate verification, and 7-Day Undo Quarantine. Zero-Telemetry / Offline Mode is on by default (with iOS Safari web companion / TestFlight beta).` | R2 Refined: replaced "free forever" fluff, added safety previews, Mac Trash parity, and iOS Safari companion / TestFlight beta accuracy. | None |
| Trust strip (`index.html:1155-1176`) | `Lightweight & Fast — Never Slows Your Device` / `Verified Safe — Never Deletes Personal Files` / `100% Private — Your Files Never Leave Your Device` / `7-Day Undo Quarantine — 2–10 GB Budget (5 GB Default, O(1) Move)` | `6.76 MB Native Rust Binary` / `SSL.com Signed · Zero Adware` / `Offline by Default (Zero Telemetry)` / `7-Day Undo Quarantine in Pro` | R1 Critic approved: replaced generic cleaner slogans with 4 scannable, unreplicable SWEEPR proof chips. | None |
| Secondary CTA (`index.html:1141-1142`) | `Clean up to 5 devices £49.99/yr` | `Get Pro (5 Devices) · {annualPrice}/yr` | R1 Critic approved (with dynamic `{annualPrice}` token): verb-first CTA clarifies purchase intent and device count. | `SEO-04` (`rel="nofollow"` preserved on `/order` link), `CRM-01` |
| Checkout refund link (`index.html:1351`) | `14-Day Refund Policy` | `30-Day Money-Back Guarantee (14-Day Monthly)` | R1 Critic approved: reconciled stale 14-day link to accurate 30-day / 14-day Monthly refund policy (`DISC-01`). | None (`DISC-01` fix) |
| Tile 4 & FAQ plan copy (`index.html:1593-1597, 1645`) | `Monthly, 6-Month & Yearly Plans` / `Always Up to Date & 14-Day Money-Back Guarantee` / `All three plans (Monthly, 6-Month, and Yearly)... 14-day refund policy` | `Tile 4 heading: 5 Flexible Plans (Solo, 5-Device & Lifetime)` / `Tile 4 title: Flat Renewals & 30-Day Money-Back Guarantee` / `Tile 4 body: Rules stay current as Windows, Mac, browsers, and apps update, backed by 1-click cancellation and a 30-day guarantee on Annual, Solo, 6-Month, and Lifetime v1.x (14-day Monthly).` / `FAQ answer: SWEEPR Free includes unlimited scans and Temp & Browser Cache Clean to your Recycle Bin or Trash. Paid plans renew flat with zero price spikes: Solo Annual covers 1 device ({soloPrice}/yr), while Monthly ({monthlyPrice}/mo), 6-Month ({sixMonthPrice}/6mo), Annual Pro ({annualPrice}/yr), and one-time Lifetime v1.x ({lifetimePrice}) cover up to 5 devices across Windows, Mac, Android, and iOS Safari web companion / TestFlight beta. Need 10, 25, or 100 seats? Visit /enterprise for Team plans. Backed by a 30-day money-back guarantee on Annual, Solo, 6-Month, Lifetime v1.x, and Team plans (14-day guarantee on Monthly).` | R2 Refined: replaced truncated ellipsis with complete drop-in copy covering all 5 consumer SKUs, Team `/enterprise` link, flat renewal, and 30/14-day refund parity. | None (`DISC-01`, `DISC-02` fix) |
| Scrubber Dev row (`index.html:1247-1248`) | `Stale Dev & Docker Artifacts (scanner.rs:539-842)` | `Stale Dev, Docker & Build Caches` | R1 Critic approved: stripped internal `scanner.rs:539-842` source reference for plain-English user outcome. | None |

---

## Concrete Remediation Items
- **[P0]** `server/public/index.html:206` — **Mobile Horizontal Overflow (`+102px`)** (Pillar C/E; Effort: 5m; Impact: High): Add `overflow-x: hidden;` to `html` alongside `body`, and change `.trust-point` (`index.html:553`) from `white-space: nowrap` to `white-space: normal` so long chips wrap inside `390px`.
- **[P0]** `server/src/security.ts:374` — **GA4 Regional Endpoint CSP Block** (Pillar E / `CRM-02`; Effort: 5m; Impact: High): Add `https://*.google-analytics.com` (covering `region1.google-analytics.com`) to `connect-src` in `securityHeaders()`.
- **[P0]** `server/public/attribution.js:64, 148, 156` — **Pre-Consent Cookies in UK/EEA** (Pillar E / `CRM-01`, `DISC-05`; Effort: 2h; Impact: Critical Legal): Hold persistent cookie writes (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`) in memory/`sessionStorage` for UK/EEA visitors until `sweepr_cookie_consent === 'granted'`.
- **[P0]** `server/public/index.html:1351, 1593-1597, 1645` — **Stale 14-Day Refund & 3-Plan Copy** (Pillar B/E / `DISC-01`, `DISC-02`; Effort: 15m; Impact: High Trust): Update to 30-day (14-day Monthly) guarantee and include Solo Annual & Lifetime v1.x.
- **[P1]** `server/public/index.html:337, 359, 798, 986` — **Mobile Tap Targets `<44px` (`73` instances) & `<12px` Text (`28` instances)** (Pillar C/D Fitts's Law; Effort: 1h; Impact: High): Raise `.nav-link`, `.region-select`, `.trust-point`, `.plan-switch-sub`, and inline checkout meta/footer links to `>= 12px` font and `min-height: 44px` hit areas; add visible `44×44px` tap padding around `.addon-checkbox`.
- **[P1]** `server/public/index.html:1128-1178, 1427-1600` — **Hero Swap-Test Rewrite & Cut Duplicate Grids** (Pillar A/B/C; Effort: 2h; Impact: High): Rewrite `<h1>` + trust strip around `6.76 MB` / `SSL.com Signed` / `Zero Telemetry`, strip Rust `scanner.rs` line numbers from consumer UI, and consolidate the duplicate `.semantic-grid` and 10-card screenshot wall.
- **[P2]** `server/src/security.ts:371` — **Unrecognized `Permissions-Policy` Feature** (Pillar E; Effort: 5m; Impact: Low): Remove deprecated `shared-autofill=(self "https://js.stripe.com")` or feature-gate it so Chrome stops logging security warnings on 100% of routes.
