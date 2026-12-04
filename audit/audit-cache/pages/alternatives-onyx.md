# Page Audit: `/alternatives/onyx` (`alternatives-onyx`)

- **Slug:** `alternatives-onyx`
- **URL:** `https://sweeprcleaner.com/alternatives/onyx`
- **Source File & Line Range:** `server/public/alternatives/onyx.html:1-314` (served via `server/src/app.ts:1068-1088` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B** | Pillar B: **C** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=alt_onyx` & `/order?plan=annual&utm_source=alt_onyx`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD `ItemList` matching 5 `<h3 class="ed-h3">` titles at `lines 29, 152, 160, 168, 176, 184`), `SEO-09` (**Mac Comparison Locks** — `editorial-redesign-audit.test.ts:404-502`: 5-item `ItemList` parity + all required Mac strings/CLI commands/thumbprint + forbidden string blocklist), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 124, 226`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Note on Rendered Telemetry:* `/alternatives/onyx` was **not included** in the 13-route competitor sample of `.audit-cache/viewport-data.json`. Source-verified checks against shared Editorial Shell CSS (`sweepr-editorial.css`):

- **Shared Editorial Header Overflow (Source-Verified Systemic Pattern):** Inherits `div.header-controls` + `#siteMobileMenuBtn` (`lines 70-73`) and `sweepr-editorial.css:174-255`, which caused **`+18px`** mobile overflow (`r=408` on `390px`) across all 25 measured Editorial Shell routes.
- **High-Risk `ed-status-safe` Pill Overflow (`lines 110, 153, 185` + `sweepr-editorial.css:383`):**
  - `line 110`: `"2026 Buyer Guide · Mac & Cross-OS Maintenance"` (`44` rendered chars; `56` raw chars with `&middot;` & `&amp;`) with `white-space: nowrap` — approaches the `390px` width ceiling and risks horizontal overflow on narrow mobile viewports (`not verified at runtime` in `viewport-data.json`).
  - `line 153` (`"Best Visual & Cross-OS · 7-Day Undo"`, `36` rendered chars) and `line 185` (`"Open Source GPLv3 · Windows & Linux"`, `35` rendered chars) sit beside `<h3>` titles inside flex headers.
- **Mobile Primary CTA Below Fold (Source-Verified Structural Match):** `line 119` Quick Verdict `<p>` is **`98` words** (shortest Quick Verdict in Batch 3, slightly shorter than `alternatives/cleanmymac`'s `108` words where CTA measured `y=1076`), still placing `line 121` below the `844px` mobile fold (`not verified at runtime`).
- **Desktop Line Length (Source-Verified):** Unconstrained `.ed-prose p` inside `.ed-container` (`1120px`, `sweepr-editorial.css:329`), matching `97ch` measured across all 13 sampled competitor routes.

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Curates 5 alternatives matching `SEO-08`/`SEO-09` (`SWEEPR Cleaner`, `CleanMyMac`, `Pearcleaner`, `DaisyDisk`, `BleachBit`), accurately qualifying BleachBit (`"for Windows and Linux power users... Mac users should pick SWEEPR, Pearcleaner, or OnyX"`, `line 187`) and contrasting OnyX's OS-version-locked DMGs and forced restarts (`lines 115, 141-142, 212`).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 241-256`) uses identical cross-page Mac boilerplate, and Card #1 (`line 155`, `96` words) repeats `line 119` verbatim.
- **AI Tells & Stylistic Friction:**
  - Em-dashes in `<title>`, `og:title`, `twitter:title` (`lines 7, 20, 25`: `"5 Best OnyX Alternatives (2026) — Safe Visual Mac & PC Clean"`) and `line 155` (`"helpers&mdash;without"`).
- **Proof of Work Assessment:**
  - **Strong:** Cites `mdutil`/`lsregister`/`dscacheutil` without forced reboots (`lines 119, 155, 211`), exact `7,420,734` B Mac DMG / `7,085,912` B EXE byte sizes, and `Get-AuthenticodeSignature`/`certutil`/`shasum`/`codesign`/`spctl` commands (`lines 221, 237`).
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) proving "visual GB previews" (`lines 115, 119, 132`); `Side-by-Side Comparison` (`lines 195-230`) compares only SWEEPR vs OnyX rather than all 5 listed alternatives.
- **Anti-Scareware POV:** Fair and technical (`"If you run macOS exclusively and are comfortable downloading Titanium Software's OS-version-specific freeware build..."`, `line 141`).

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Needs Work:** Even at `98` words (`line 119`), the Quick Verdict `<p>` pushes `Download Free Cleaner` (`line 121`) below the `844px` mobile fold.
2. **Write for Scannability — Fail:** `line 221` (`Verification & CLI`) packs two 64-char SHA-256 digests and 6 CLI commands into one `<td>`.
3. **Use Plain, Everyday Language — Needs Work:** Inline 64-char SHA-256 hex strings in `line 221` clutter the main comparison table.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and stale (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Repeats `mdutil`/`lsregister`/`dscacheutil` 3 times (`lines 119, 155, 211`) and `7-Day Undo Quarantine` budget details 4 times (`lines 119, 133, 155, 216`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Card #1 (`lines 150-156`) lacks a direct download CTA; hero lacks `$0 Free Tier` microcopy against `$0` OnyX.
7. **Eliminate Redundancy — Fail:** `lines 119 & 155` are near-identical paragraphs; `lines 132 & 206` duplicate `(27 Windows / 225, 24 macOS / 114, 20 Linux / 116)`.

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
- `line 110` status pill (`44` rendered chars, `white-space: nowrap`) risks mobile overflow; `0` `<img>` screenshots on a "Visual Mac & PC Clean" page; `97ch` unconstrained desktop prose (`sweepr-editorial.css:329`).

### What to Delete / Cut (`alternatives-onyx`)
1. **Cut the `14-Day Refund Policy` button (`server/public/alternatives/onyx.html:124`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut `"& Cross-OS Maintenance"` from `line 110` `.ed-status-safe` pill** — Shorten to `"2026 Buyer Guide · Mac & PC"` (`27` chars) to eliminate mobile overflow risk.
3. **Cut 2 of the 3 repeated `mdutil`/`lsregister`/`dscacheutil` parentheticals (`lines 119, 155`)** — Keep once in `macOS Maintenance Helpers` (`line 211`, preserving `SEO-09`).
4. **Cut inline 64-char SHA-256 hex strings from `line 221`** — Move into a `<details>` drawer keeping `shasum`, `codesign`, `spctl`, `certutil`/`Get-AuthenticodeSignature`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, and `/release-manifest.json` (`SEO-09` compliant).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 hero buttons compete above the table.
2. **Chunking & Cognitive Load (`lines 119, 155, 221`):** Duplicated Quick Verdict / Card #1 + dense SHA-256 verification cell slow scanning.
3. **Fitts's Law (`lines 102-108, 121, 155`):** Shared Editorial Shell small breadcrumb/inline links (`<44px`), no inline CTA inside Card #1, and mobile CTA pushed below `y=844`.
4. **Information Scent (`lines 195-230`):** Table compares only SWEEPR vs OnyX rather than all 5 listed alternatives.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=alt_onyx` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`); missing Solo Annual (`£29.99/yr`) and Lifetime v1.x (`£79.99`) against `$0` OnyX (`DISC-02`).
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 34`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 124` (`14-Day Refund Policy`) and `line 226` (`14-day refund`) are stale (`DISC-01`).
  - `line 226` and inline JS (`lines 302-304`) + `app.ts:1086` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema & Protected Locks (`SEO-08`, `SEO-09`):** `line 29` `ItemList` matches the 5 `<h3 class="ed-h3">` titles (`editorial-redesign-audit.test.ts:495-500`) and all Mac assertions pass; `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/alternatives/onyx.html:7, 20, 25` | `5 Best OnyX Alternatives (2026) — Safe Visual Mac &amp; PC Clean` | `5 Best OnyX Alternatives (2026): Visual Mac &amp; PC Cleanup` | Replaced title em-dash with colon cleanly across `<title>` and OG tags. | None |
| `server/public/alternatives/onyx.html:110` | `2026 Buyer Guide &middot; Mac &amp; Cross-OS Maintenance` | `2026 Buyer Guide &middot; Mac &amp; PC` | Shortened top status pill to 27 characters to prevent mobile overflow. | Prevents mobile `ed-status` pill overflow |
| `server/public/alternatives/onyx.html:119` | `SWEEPR Cleaner is the top OnyX alternative if you want to reclaim 10–65 GB visually with pre-scan GB totals, local macOS Spotlight (mdutil), LaunchServices (lsregister), and DNS flush (dscacheutil/mDNSResponder) helpers, Zero-Telemetry / Offline Mode (telemetry_enabled: false default), SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin / Trash), and Pro 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits) across 5 devices including Windows 11/10, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Best Visual Upgrade:</strong> <strong>SWEEPR Cleaner</strong> replaces OnyX's blind scripts with pre-scan GB previews, Spotlight/LaunchServices/DNS helpers without reboots, <strong>Zero-Telemetry / Offline Mode</strong>, <strong>SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean</strong>, and <strong>7-Day Undo Quarantine</strong> across 5 devices (macOS, Windows 11/10, Android &amp; iOS Safari web companion / TestFlight beta).</li><li><strong>Best $0 Mac Tools:</strong> Use <strong>Pearcleaner</strong> (app removal) or <strong>DaisyDisk</strong> (sunburst map).</li></ul>` | Condensed verdict into two scannable bullets highlighting pre-scan GB previews and preserving SEO-09 locks. | Preserves `SEO-09` strings (`Safari web companion / TestFlight beta`, `Unlimited Temp & Browser Cache Clean`) |
| `server/public/alternatives/onyx.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; No forced reboots &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/alternatives/onyx.html:226` | `macOS, Windows 11/10, Android &amp; iOS (Safari web companion / TestFlight beta) (5 devices) &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin / Trash) + <a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> (<a href="/refund" ...>14-day refund</a>)` | `macOS, Windows 11/10, Android &amp; iOS (Safari web companion / TestFlight beta) (5 devices) &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean + <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 Mac/PC), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Added Solo (1 Mac/PC), Lifetime v1.x, and 30-day / 14-day Monthly guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1086` update |
| `server/public/alternatives/onyx.html:195` (5-Alternative Matrix header) | `(Missing: Side-by-Side table compares only SWEEPR vs OnyX, omitting alternatives #2-#5)` | `<thead><tr><th>Tool</th><th>Free Tier</th><th>Key Strength</th><th>Undo Rollback</th><th>Platforms</th><th>Starting Price</th></tr></thead>` | Added 5-alternative quick matrix header covering SWEEPR, CleanMyMac, Pearcleaner, DaisyDisk, and BleachBit. | None (`SEO-08` `ItemList` aligned) |
| `server/public/alternatives/onyx.html:238` (Missing PAA FAQ block) | `(Missing: no OnyX alternatives PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Which OnyX alternative shows GB totals before deleting files?</summary><p>SWEEPR Cleaner and DaisyDisk both show exact folder and cache sizes before deletion, with SWEEPR adding automated safety verdicts, Spotlight/LaunchServices/DNS helpers without reboots, and 7-Day Undo Quarantine.</p></details><details><summary>Are any OnyX alternatives cross-platform for Mac and Windows?</summary><p>Yes. SWEEPR Cleaner and BleachBit cover both macOS and Windows, with SWEEPR supporting up to 5 devices across macOS, Windows, Android, and iOS (Safari web companion / TestFlight beta).</p></details></section>` | Added OnyX alternatives PAA FAQ covering pre-scan previews and cross-platform coverage. | Preserves `SEO-09` strings |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/alternatives/onyx.html:110` & `server/public/sweepr-editorial.css:174-255, 383` — **Pillar E / Responsiveness** (`Effort: Low`, `Impact: High`): Shorten `line 110` `.ed-status` pill, enable mobile pill wrapping, and fix systemic `+18px` header overflow on `390px`.
- **[P0]** `server/public/alternatives/onyx.html:124, 226, 302-304` & `server/src/app.ts:1086` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and add **Solo Annual (`£29.99/yr`)** + **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P1]** `server/public/alternatives/onyx.html:117-126` — **Pillars B & D / Mobile Fold** (`Effort: Medium`, `Impact: High`): Condense Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` clears `y=844` on mobile.
- **[P1]** `server/public/alternatives/onyx.html:155, 221` — **Pillars B & C / Verification Drawer** (`Effort: Medium`, `Impact: Medium`): Differentiate Card #1 from Quick Verdict with an inline CTA, and move SHA-256 hex into a `<details>` block (`SEO-09` compliant).
- **[P2]** `server/public/alternatives/onyx.html:29, 195-230` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Embed `/img/desktop-smart-scan.webp`, expand table to 5 alternatives, add FAQ (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
