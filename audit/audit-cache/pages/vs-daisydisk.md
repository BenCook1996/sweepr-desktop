# Page Audit: `/vs/daisydisk` (`vs-daisydisk`)

- **Slug:** `vs-daisydisk`
- **URL:** `https://sweeprcleaner.com/vs/daisydisk`
- **Source File & Line Range:** `server/public/vs/daisydisk.html:1-286` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **C** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_daisydisk` & `/order?plan=annual&utm_source=vs_daisydisk`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD), `SEO-09` (**Mac Comparison Locks** — `editorial-redesign-audit.test.ts:404-502`: must retain `"Benjamin Cook t/a SWEEPR Cleaner"`, `"When to keep"`, `#switcher-interactive-audit-cta` with `~/Library/Caches` + `/clean/mac/system-data-huge`, `"Safari web companion / TestFlight beta"`, `"Unlimited Temp & Browser Cache Clean"`, `"2–10 GB"`, `"5 GB default"`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, `certutil`/`Get-AuthenticodeSignature`, `shasum`, `codesign`, `spctl`, `/release-manifest.json`, `brew install --cask sweepr-cleaner`, `mdutil`, `lsregister`, `dscacheutil`/`mDNSResponder`; forbid `"DaisyDisk & OnyX"`, `"500 MB"`, `"6.52 MB"`, etc.), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 124, 197`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=569..615`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=722..768`) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`25` (`4` `<24px`)** | `0` | **No** (`y=1058..1104`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 70-73` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Line 110 pill `"2026 Comparison · Visualizer vs Automated Cleaner"` is 49 raw chars and did not overflow.)
- **Mobile CTA Below Fold:** Even though `vs/daisydisk` has one of the shortest Quick Verdicts (`131` words, `line 119`), `Download Free Cleaner` (`line 121`) starts at **`y=1058`** (`214px` below the `844px` mobile fold).
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Accurately frames Software Ambience's DaisyDisk (`~$9.99` one-time macOS purchase, interactive sunburst visualizer, Collector drag-and-drop permanent delete, hidden purgeable space inspection, zero automated cache safety rules or duplicate finder).
  - **Fail:** Hero `<title>`/`og:title`/`twitter:title` (`lines 7, 20, 25`) use an AI-styled em-dash (`SWEEPR vs DaisyDisk (2026) — Safe 1-Click Cache Cleanup`), and `#switcher-interactive-audit-cta` (`lines 213-228`) uses identical cross-page Mac boilerplate.
- **AI Tells & Stylistic Friction:**
  - Em-dashes in `<title>` (`line 7`), `og:title` (`line 20`), `twitter:title` (`line 25`), `line 115` (`"space—but"`), `line 119` (`"SweeprCleaner&mdash;for"`), and `line 209` (`"screen—such as"`).
- **Proof of Work Assessment:**
  - **Strong:** Contrasts DaisyDisk's passive visualization with SWEEPR's `Large File Radar + Treemap/Sunburst` (`line 119`), `71 rule groups (455 patterns; 27 Windows / 225, 24 macOS / 114, 20 Linux / 116)`, SHA-256 duplicate finder, and `mdutil`/`lsregister`/`dscacheutil` helpers.
  - **Missing:** Huge visual irony! A comparison against **DaisyDisk**—famous specifically for its interactive sunburst UI—contains **zero visual screenshots (`0` `<img>` tags)** of SWEEPR's Large File Radar / Treemap / Path Inspection views!
- **Anti-Scareware POV:** Respectful and fair to DaisyDisk (`"DaisyDisk's sunburst chart is unmatched for visually spotting a 35 GB folder"`, `line 115`), keeping focus on safety verdicts and rollback.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Needs Work:** `line 119` (`131` words) sits ahead of `Download Free Cleaner`, pushing the primary CTA below the `844px` mobile fold (`y=1058`).
2. **Write for Scannability — Fail:** `line 119` is a single 131-word sentence/paragraph; `line 187` (`Privacy, CLI & Verification`) packs two 64-char SHA-256 digests and 5 CLI tools into one dense `<td>`.
3. **Use Plain, Everyday Language — Fail:** `line 167` (`Rust Safety & Lockbox Engine`) dumps Windows-only symbols (`FILE_ATTRIBUTE_REPARSE_POINT`, `Recent\*.lnk`, `access_mode(0).share_mode(0)`) into a Mac DaisyDisk comparison.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and factually wrong (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Repeats `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` verbatim 3 times (`lines 119, 133, 182`) and repeats the `(27 Windows / 225, 24 macOS / 114, 20 Linux / 116)` breakdown 3 times (`lines 132, 172, 209`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** DaisyDisk users pay `~$9.99` one-time (`lines 119, 140, 198`); the hero offers zero one-time Lifetime v1.x or Free-tier microcopy to ease subscription resistance.
7. **Eliminate Redundancy — Fail:** `lines 132 & 172` duplicate exact rule counts; `lines 119, 133, 182` duplicate full quarantine caveats; `lines 134, 187, 209` duplicate Authenticode + macOS verification strings.

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Needs Work** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Fail** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Pass** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast errors (`0`), zero emoji clutter (`SEO-07`).
- Missing visual proof (`0` `<img>` tags on a disk-visualizer comparison!), `97ch` desktop prose (`sweepr-editorial.css:329`), `2` labels `<12px` (`11.5px`, `11.8px`), cluttered inline SHA-256 hex in `line 187`.

### What to Delete / Cut (`vs-daisydisk`)
1. **Cut the `14-Day Refund Policy` button (`server/public/vs/daisydisk.html:124`)** from hero `.ed-actions` (stale `DISC-01` & redundant exit).
2. **Cut 2 of the 3 repeated `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 119, 133`)** — Retain full `"2–10 GB"` / `"5 GB default"` copy in `line 182` (`SEO-09` safe).
3. **Cut Windows-only internals (`access_mode(0).share_mode(0)`, `Recent\*.lnk`, `FILE_ATTRIBUTE_REPARSE_POINT`) from `line 167`** — Keep focus on Mac safety boundaries and `~/Library/Caches` guardrails.
4. **Cut inline 64-char SHA-256 strings from `line 187`** — Move into a collapsible `<details>` block keeping `shasum`, `codesign`, `spctl`, `certutil`/`Get-AuthenticodeSignature`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, and `/release-manifest.json` (`SEO-09` compliant).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 equal-row hero buttons slow decision flow.
2. **Chunking & Cognitive Load (`lines 119, 167, 187`):** Dense 131-word Quick Verdict and long SHA-256 table cell hurt scannability.
3. **Fitts's Law (`viewport-data.json` mobile):** `25` mobile targets `<44×44px` (`4` `<24×24px`) and primary CTA starts at `y=1058` (`214px` below mobile fold).
4. **Aesthetic-Usability Effect (Missing UI Proof):** Comparing against DaisyDisk (the benchmark for Mac disk-map UI craft) with zero screenshots (`0` `<img>` tags) weakens SWEEPR's visual credibility.
5. **Mental Model (`lines 140, 197-198`):** DaisyDisk buyers prefer one-time pricing (`~$9.99`), yet SWEEPR's Pricing cell (`line 197`) omits SWEEPR's **Lifetime v1.x (`£79.99`)** and **Solo Annual (`£29.99/yr`)** (`DISC-02`).
6. **Information Scent (`lines 101-240`):** Missing FAQ answering `"Can I use SWEEPR alongside DaisyDisk?"` or `"Does SWEEPR clean hidden APFS local snapshots?"`.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Preserves `?utm_source=vs_daisydisk` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`), but omits Lifetime v1.x (`DISC-02`) for one-time-license-minded DaisyDisk users.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` copy conflicts with `attribution.js` (`line 34`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 124` (`14-Day Refund Policy`) and `line 197` (`14-day refund`) are stale (`DISC-01`).
  - `line 197` (`£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo`) and inline JS (`lines 274-276`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **SEO & Protected Locks (`SEO-08`, `SEO-09`):** `line 29` `SoftwareApplication` omits `"offers"` and `iOS`. Passes all `SEO-09` Mac locks (`editorial-redesign-audit.test.ts:404-502`).

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/daisydisk.html:7, 20, 25` | `SWEEPR vs DaisyDisk (2026) — Safe 1-Click Cache Cleanup` | `SWEEPR vs DaisyDisk (2026): Safe Automated Cache Cleanup` | Replaced title em-dash with colon cleanly across `<title>` and OG tags. | None |
| `server/public/vs/daisydisk.html:115` | `DaisyDisk’s sunburst chart is unmatched for visually spotting a 35 GB folder—but once you find it inside ~/Library or AppData, it still leaves you wondering whether deleting it will break your apps.` | `DaisyDisk's sunburst chart excels at spotting a 35 GB folder, yet leaves you guessing whether deleting inside ~/Library is safe. Compare automated safety rules and 7-Day Undo Quarantine.` | Replaced em-dash and highlighted automated safety verdicts + 7-Day Undo Quarantine. | None |
| `server/public/vs/daisydisk.html:119` | `DaisyDisk is a ~$9.99 one-time macOS disk visualizer: it renders an interactive wheel showing what takes up space and lets you manually drag folders to a collector for permanent deletion. SWEEPR Cleaner pairs Large File Radar + Treemap/Sunburst visibility with automated safety verdicts across Windows & Mac, a SHA-256 Duplicate File Finder, Zero-Telemetry / Offline Mode (telemetry_enabled: false default), 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin / Trash), CLI install via brew install --cask sweepr-cleaner / winget install Sweepr.SweeprCleaner—for up to 5 devices across macOS, Windows 11/10, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> for Large File Radar + Treemap/Sunburst visibility paired with <strong>automated safety verdicts</strong>, <strong>SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean</strong>, SHA-256 duplicates, <strong>Zero-Telemetry / Offline Mode</strong>, and <strong>7-Day Undo Quarantine</strong> across 5 devices (macOS, Windows 11/10, Android &amp; iOS Safari web companion / TestFlight beta).</li><li><strong>Keep DaisyDisk</strong> if you strictly want a ~$9.99 one-time macOS-only sunburst map and prefer judging folder safety manually.</li></ul>` | Condensed 131-word verdict into two scannable bullets preserving all SEO-09 Mac strings. | Preserves `SEO-09` strings (`Safari web companion / TestFlight beta`, `Unlimited Temp & Browser Cache Clean`, `brew install --cask sweepr-cleaner`) |
| `server/public/vs/daisydisk.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; One-time Lifetime v1.x available &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` &amp; `DISC-02` |
| `server/public/vs/daisydisk.html:197` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">14-day refund</a>` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean; Pro adds Deep Caches, Duplicates &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">30-day guarantee (14-day Monthly)</a>` | Added Solo (1 device), Lifetime v1.x, and 30-day guarantee parity while keeping SEO-09 text intact. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1065` update |
| `server/public/vs/daisydisk.html:213` (Missing PAA FAQ block) | `(Missing: no DaisyDisk-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Can I use SWEEPR Cleaner alongside DaisyDisk?</summary><p>Yes. Many Mac users keep DaisyDisk for manual folder exploration while running SWEEPR (7.08 MB DMG) for automated ~/Library/Caches cleanup, SHA-256 duplicate finding, and 7-Day Undo Quarantine.</p></details><details><summary>How does SWEEPR handle macOS System Data safely?</summary><p>SWEEPR checks 24 macOS rule groups (114 path patterns) in Zero-Telemetry / Offline Mode before touching any file, and moves Pro deletions into 7-Day Undo Quarantine rather than permanent deletion.</p></details></section>` | Added DaisyDisk-specific PAA FAQ block addressing coexistence and macOS System Data safety. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/daisydisk.html:124, 197, 274-276` & `server/src/app.ts:1065` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund copy and add **Lifetime v1.x (`£79.99`)** and **Solo Annual (`£29.99/yr`)** to pricing cells and JS.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/vs/daisydisk.html:117-126` — **Pillars B & D / Mobile Fold (`y=1058`)** (`Effort: Medium`, `Impact: High`): Convert Quick Verdict into 2 short bullets and reduce hero buttons to 2 so `Download Free Cleaner` renders above `y=844` on mobile.
- **[P1]** `server/public/vs/daisydisk.html:167, 187` — **Pillars B & C / Jargon & Scannability** (`Effort: Medium`, `Impact: Medium`): Trim Windows-specific symbols from the Mac table and move SHA-256 hex + CLI verification into a `<details>` block (`SEO-09` compliant).
- **[P2]** `server/public/vs/daisydisk.html:29, 147-212` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Embed `/img/desktop-path-inspection.webp` (with explicit width/height and lazy-load) to match DaisyDisk's visual expectation, add a DaisyDisk FAQ block (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
