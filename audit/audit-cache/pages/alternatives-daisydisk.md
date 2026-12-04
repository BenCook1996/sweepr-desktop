# Page Audit: `/alternatives/daisydisk` (`alternatives-daisydisk`)

- **Slug:** `alternatives-daisydisk`
- **URL:** `https://sweeprcleaner.com/alternatives/daisydisk`
- **Source File & Line Range:** `server/public/alternatives/daisydisk.html:1-314` (served via `server/src/app.ts:1068-1088` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **C** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=alt_daisydisk` & `/order?plan=annual&utm_source=alt_daisydisk`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD `ItemList` matching 5 `<h3 class="ed-h3">` titles at `lines 29, 152, 160, 168, 176, 184`), `SEO-09` (**Mac Comparison Locks** — `editorial-redesign-audit.test.ts:404-502`: 5-item `ItemList` parity + all required Mac strings/CLI commands/thumbprint + forbidden string blocklist), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 124, 226`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Note on Rendered Telemetry:* `/alternatives/daisydisk` was **not included** in the 13-route competitor sample of `.audit-cache/viewport-data.json`. Source-verified checks against shared Editorial Shell CSS (`sweepr-editorial.css`):

- **Shared Editorial Header Overflow (Source-Verified Systemic Pattern):** Inherits `div.header-controls` + `#siteMobileMenuBtn` (`lines 70-73`) and `sweepr-editorial.css:174-255`, which caused **`+18px`** mobile overflow (`r=408` on `390px`) across all 25 measured Editorial Shell routes.
- **High-Risk `ed-status-safe` Pill Overflow (`lines 110, 153, 185` + `sweepr-editorial.css:383`):**
  - `line 110`: `"2026 Buyer Guide · Disk Maps vs Automated Cleaners"` (`51` rendered chars; `57` raw chars) with `white-space: nowrap` — nearly identical in length to `vs/wise-disk-cleaner:111` (`57` rendered chars), which overflowed `390px` mobile by **`+27px`** (`r=417`)!
  - `line 153`: `"Best Automated Cleaner + Treemap · 7-Day Undo"` (`45` rendered chars; `52` raw chars) inside a flex row (`line 151`) alongside `<h3 class="ed-h3">1. SWEEPR Cleaner</h3>`.
  - `line 185`: `"Lightweight Windows Disk Sweeper · ~8.5 MB"` (`42` rendered chars; `49` raw chars) alongside `5. Wise Disk Cleaner`.
  - Exact pixel overflow on `390px` is `not verified at runtime` in `viewport-data.json`, but `sweepr-editorial.css:383` (`white-space: nowrap`) creates high mobile overflow risk.
- **Mobile Primary CTA Below Fold (Source-Verified Structural Match):** `line 119` Quick Verdict `<p>` is **`121` words** (longer than `alternatives/cleanmymac`'s `108`-word verdict where CTA hit `y=1076`), placing `line 121` below the `844px` mobile fold (`not verified at runtime`).
- **Desktop Line Length (Source-Verified):** Unconstrained `.ed-prose p` inside `.ed-container` (`1120px`, `sweepr-editorial.css:329`), matching `97ch` measured across all 13 sampled competitor routes.

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Curates 5 alternatives matching `SEO-08`/`SEO-09` (`SWEEPR Cleaner`, `CleanMyMac`, `Pearcleaner`, `OnyX`, `Wise Disk Cleaner`) and clearly frames the DaisyDisk gap (`"DaisyDisk's sunburst chart shows you which 30 GB directory filled your Mac SSD, but leaves you guessing whether deleting it breaks an app"`, `line 115`).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 241-256`) uses identical cross-page Mac boilerplate, and Card #1 (`line 155`, `86` words) duplicates Quick Verdict (`line 119`).
- **AI Tells & Stylistic Friction:**
  - Em-dashes in `<title>`, `meta description`, `og:title`, `og:description`, `twitter:title`, `twitter:description`, and `line 211` (`"Yes &mdash; 71 rules"`).
- **Proof of Work Assessment:**
  - **Strong:** Cites `Large File Radar + Treemap & Sunburst disk mapping` (`lines 119, 155`), `24 macOS rules (114 Mac patterns)`, `mdutil`/`lsregister`/`dscacheutil` (`line 237`), and exact EXE/DMG SHA-256 + Authenticode verification (`line 221`).
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) showing SWEEPR's Treemap/Sunburst or Large File Radar (a glaring omission on a **DaisyDisk** alternatives page!), and `Side-by-Side Comparison` (`lines 195-230`) has only 5 rows comparing SWEEPR vs DaisyDisk rather than all 5 listed alternatives.
- **Anti-Scareware POV:** Respectful comparison against DaisyDisk (`lines 140-143`), emphasizing safety verdicts and rollback rather than fear tactics.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Needs Work:** `line 119` (`121` words) pushes `Download Free Cleaner` (`line 121`) below the `844px` mobile fold.
2. **Write for Scannability — Fail:** `line 221` (`Verification & CLI`) packs two 64-char SHA-256 hex digests, `Get-AuthenticodeSignature`, `certutil`, `shasum`, `codesign`, `spctl`, `brew`, and `winget` into a 78-word `<td>`.
3. **Use Plain, Everyday Language — Needs Work:** Inline SHA-256 hex strings in `line 221` clutter the main comparison table.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and stale (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Repeats `(27 Windows / 225, 24 macOS / 114, 20 Linux / 116)` 3 times (`lines 119, 211`) and `7-Day Undo Quarantine` budget details 4 times (`lines 119, 133, 155, 216`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Card #1 (`lines 150-156`) lacks a direct download CTA; hero lacks `$0 Free Tier` + **Lifetime v1.x (`£79.99`)** microcopy against `$9.99` one-time DaisyDisk (`line 141, 227`).
7. **Eliminate Redundancy — Fail:** Four repetitions of `7-Day Undo Quarantine` budget rules and three repetitions of `24 macOS rules (114 Mac patterns)`.

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Needs Work** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Needs Work** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Pass** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero legacy `glass-nav` or forbidden emojis (`SEO-07`).
- Long `.ed-status` pills at `lines 110, 153, 185` (`42–51` rendered chars, `white-space: nowrap`) risk mobile horizontal overflow; `0` `<img>` tags on a disk-visualizer guide; `97ch` unconstrained desktop prose (`sweepr-editorial.css:329`).

### What to Delete / Cut (`alternatives-daisydisk`)
1. **Cut the `14-Day Refund Policy` button (`server/public/alternatives/daisydisk.html:124`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut `"Disk Maps vs Automated Cleaners"` bloat from `line 110` `.ed-status-safe` pill** — Shorten to `"2026 Buyer Guide · Mac & PC"` (`27` chars) to eliminate mobile overflow risk.
3. **Cut 2 of the 3 repeated `7-Day Undo Quarantine` budget parentheticals (`lines 119, 133, 155`)** — Retain full `"2–10 GB"` / `"5 GB default"` copy in `line 216` (`SEO-09` safe).
4. **Cut inline 64-char SHA-256 hex strings from `line 221`** — Move into a `<details>` drawer keeping `shasum`, `codesign`, `spctl`, `certutil`/`Get-AuthenticodeSignature`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, and `/release-manifest.json` (`SEO-09` compliant).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 hero buttons compete above the table.
2. **Chunking & Cognitive Load (`lines 119, 221`):** 121-word Quick Verdict + 78-word SHA-256 verification cell slow scanning.
3. **Fitts's Law (`lines 102-108, 121, 155`):** Shared Editorial Shell small breadcrumb/inline links (`<44px`), no inline CTA inside Card #1, and mobile CTA pushed below `y=844`.
4. **Mental Model (`lines 141, 226-227`):** Comparing against one-time `~$9.99` DaisyDisk without listing SWEEPR's **Lifetime v1.x (`£79.99`)** or **Solo Annual (`£29.99/yr`)** triggers subscription friction (`DISC-02`).
5. **Information Scent (`lines 195-230`):** Table only compares SWEEPR vs DaisyDisk rather than all 5 listed alternatives.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=alt_daisydisk` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`); missing Lifetime v1.x (`DISC-02`) hurts conversion for DaisyDisk switchers.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 34`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 124` (`14-Day Refund Policy`) and `line 226` (`14-day refund`) are stale (`DISC-01`).
  - `line 226` and inline JS (`lines 302-304`) + `app.ts:1086` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema & Protected Locks (`SEO-08`, `SEO-09`):** `line 29` `ItemList` matches the 5 `<h3 class="ed-h3">` titles (`editorial-redesign-audit.test.ts:495-500`) and all Mac assertions pass; `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/alternatives/daisydisk.html:7, 20, 25` | `5 Best DaisyDisk Alternatives (2026) — Safe Automated Cleanup` | `5 Best DaisyDisk Alternatives (2026): Safe Automated Cleanup` | Replaced title em-dash with colon cleanly across `<title>` and OG tags. | None |
| `server/public/alternatives/daisydisk.html:110` | `2026 Buyer Guide &middot; Disk Maps vs Automated Cleaners` | `2026 Buyer Guide &middot; Mac &amp; PC` | Shortened top status pill to 27 characters to prevent mobile overflow. | Prevents mobile `ed-status` pill overflow |
| `server/public/alternatives/daisydisk.html:119` | `SWEEPR Cleaner pairs Large File Radar + Treemap & Sunburst disk mapping with 71 cross-platform cache rules (455 path patterns, including 27 Windows / 225, 24 macOS / 114 Mac patterns, 20 Linux / 116), SHA-256 duplicate finding, SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin / Trash), and Pro 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits). It runs in Zero-Telemetry / Offline Mode (telemetry_enabled: false default), installs via brew install --cask sweepr-cleaner or winget install Sweepr.SweeprCleaner, and covers 5 devices across macOS, Windows 11/10, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Best Automated Upgrade:</strong> <strong>SWEEPR Cleaner</strong> pairs Treemap &amp; Sunburst mapping with <strong>71 automated safety rules</strong>, SHA-256 duplicates, <strong>Zero-Telemetry / Offline Mode</strong>, <strong>SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean</strong>, and <strong>7-Day Undo Quarantine</strong> across 5 devices (macOS, Windows 11/10, Android &amp; iOS Safari web companion / TestFlight beta).</li><li><strong>Best Mac-Only Alternatives:</strong> Pick <strong>CleanMyMac</strong> (suite), <strong>Pearcleaner</strong> (app removal), or <strong>OnyX</strong> (maintenance scripts).</li></ul>` | Condensed 121-word verdict into two scannable bullets preserving Treemap/Sunburst + 71-rule proof and SEO-09 locks. | Preserves `SEO-09` strings (`Safari web companion / TestFlight beta`, `Unlimited Temp & Browser Cache Clean`) |
| `server/public/alternatives/daisydisk.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; One-time Lifetime v1.x available &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` &amp; `DISC-02` |
| `server/public/alternatives/daisydisk.html:226` | `macOS, Windows 11/10, Android &amp; iOS (Safari web companion / TestFlight beta) (5 devices) &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin / Trash) + <a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> (<a href="/refund" ...>14-day refund</a>)` | `macOS, Windows 11/10, Android &amp; iOS (Safari web companion / TestFlight beta) (5 devices) &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean + <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Added Solo (1 device), Lifetime v1.x, and 30-day / 14-day Monthly guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1086` update |
| `server/public/alternatives/daisydisk.html:195` (5-Alternative Matrix header) | `(Missing: Side-by-Side table compares only SWEEPR vs DaisyDisk, omitting alternatives #2-#5)` | `<thead><tr><th>Tool</th><th>Free Tier</th><th>Key Strength</th><th>Undo Rollback</th><th>Platforms</th><th>Starting Price</th></tr></thead>` | Added 5-alternative quick matrix header covering SWEEPR, CleanMyMac, Pearcleaner, OnyX, and Wise Disk Cleaner. | None (`SEO-08` `ItemList` aligned) |
| `server/public/alternatives/daisydisk.html:238` (Missing PAA FAQ block) | `(Missing: no DaisyDisk alternatives PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Which DaisyDisk alternative pairs disk mapping with automated safety rules?</summary><p>SWEEPR Cleaner pairs Treemap and Sunburst visualization with 71 cross-OS cache rules (24 macOS rule groups, 114 Mac patterns) and 7-Day Undo Quarantine so you know what is safe before cleaning.</p></details><details><summary>Are there free or one-time alternatives to DaisyDisk?</summary><p>Yes. SWEEPR Free ($0), Pearcleaner ($0), and OnyX ($0) cover cleanup at no cost, and SWEEPR Lifetime v1.x (£79.99 / $99.99) offers one-time cross-OS licensing across 5 devices.</p></details></section>` | Added DaisyDisk alternatives PAA FAQ covering automated safety verdicts and one-time pricing. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/alternatives/daisydisk.html:110, 153, 185` & `server/public/sweepr-editorial.css:174-255, 383` — **Pillar E / Responsiveness** (`Effort: Low`, `Impact: High`): Shorten `.ed-status` pills (`51`/`45`/`42` rendered chars), enable mobile pill wrapping, and fix the systemic `+18px` header overflow on `390px`.
- **[P0]** `server/public/alternatives/daisydisk.html:124, 226, 302-304` & `server/src/app.ts:1086` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and surface **Lifetime v1.x (`£79.99`)** + **Solo Annual (`£29.99/yr`)**.
- **[P1]** `server/public/alternatives/daisydisk.html:117-126` — **Pillars B & D / Mobile Fold** (`Effort: Medium`, `Impact: High`): Condense Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` clears `y=844` on mobile.
- **[P1]** `server/public/alternatives/daisydisk.html:155, 221` — **Pillars B & C / Verification Drawer** (`Effort: Medium`, `Impact: Medium`): Add inline download CTA to Card #1 and move inline SHA-256 hex into a `<details>` block (`SEO-09` compliant).
- **[P2]** `server/public/alternatives/daisydisk.html:29, 195-230` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Embed `/img/desktop-path-inspection.webp`, expand table to 5 alternatives, add FAQ (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
