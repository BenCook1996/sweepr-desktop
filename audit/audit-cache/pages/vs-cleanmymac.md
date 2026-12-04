# Page Audit: `/vs/cleanmymac` (`vs-cleanmymac`)

- **Slug:** `vs-cleanmymac`
- **URL:** `https://sweeprcleaner.com/vs/cleanmymac`
- **Source File & Line Range:** `server/public/vs/cleanmymac.html:1-287` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **C** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_cleanmymac` & `/order?plan=annual&utm_source=vs_cleanmymac`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD), `SEO-09` (**Mac Comparison Locks** — `editorial-redesign-audit.test.ts:404-502`: must retain `"Benjamin Cook t/a SWEEPR Cleaner"`, `"When to keep"`, `#switcher-interactive-audit-cta` with `~/Library/Caches` + `/clean/mac/system-data-huge`, `"Safari web companion / TestFlight beta"`, `"Unlimited Temp & Browser Cache Clean"`, `"2–10 GB"`, `"5 GB default"`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, `certutil`/`Get-AuthenticodeSignature`, `shasum`, `codesign`, `spctl`, `/release-manifest.json`, `brew install --cask sweepr-cleaner`, `mdutil`, `lsregister`, `dscacheutil`/`mDNSResponder`; must NOT contain `"CleanMyMac X"`, `"500 MB"`, `"6.52 MB"`, `"~190 MB"`, `"DaisyDisk & OnyX"`, etc.), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01`, `DISC-02`.

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=569..615`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=722..768`) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`24` (`3` `<24px`)** | `0` | **No** (`y=1171..1217`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 70-73` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Note: `line 110` status pill `"2026 macOS & Cross-Platform Comparison"` is `42` raw chars and did NOT overflow on mobile.)
- **Mobile CTA Below Fold:** `Download Free Cleaner` (`line 121`) starts at `y=1171` (`327px` below the `844px` mobile fold) because the 140-word Quick Verdict `<p>` pushes `.ed-actions` down.
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Accurately contrasts MacPaw CleanMyMac (~150+ MB Swift/Obj-C suite, Moonlock malware monitor, Menu daemon, Setapp inclusion, Space Lens/Gemini 2 separation, macOS-only pricing `~$39.95–$89.95/yr`) against SWEEPR (`7.08 MB` DMG, cross-platform Windows + Mac + Android, Homebrew Cask).
  - **Fail:** Hero `<p class="ed-lead">` (`line 115`, `"leave mixed households and power users looking for leaner options. Here is how they compare."`) and CTA labels (`lines 121-122`) remain generic comparison boilerplate.
- **AI Tells & Stylistic Friction:**
  - Double em-dash in body paragraph (`line 210`: `"maintenance helpers&mdash;Spotlight reindex...&mdash;all verifiable"`).
  - Jargon-heavy Rust engine row (`line 173`) repeats Windows-only internals (`access_mode(0).share_mode(0)`, `Recent\*.lnk`, `ext4.vhdx`) inside a Mac-first comparison cell where macOS users are evaluating CleanMyMac.
- **Proof of Work Assessment:**
  - **Strong:** Cites exact Mac DMG byte count (`7,420,734` B / `7.08 MiB`), Mac DMG SHA-256 (`88F3DF54147B629AFBC636274B215871871C8BB510BFFCC7095956E790EBE952`), `24 macOS rule groups (114 Mac patterns)`, `mdutil`/`lsregister`/`dscacheutil`, and `codesign`/`spctl`/`shasum`.
  - **Missing:** Zero visual screenshots (`0` `<img>` tags) of SWEEPR's Mac System Data / `~/Library/Caches` view vs CleanMyMac's bloated dashboard, and no real-world reclaimed GB breakdown (e.g., Xcode `DerivedData`, CoreSimulator, APFS snapshots).
- **Anti-Scareware POV:** Appropriately concedes CleanMyMac is polished and notarized (`lines 115, 140-141, 189`) while contrasting SWEEPR's lighter footprint and zero persistent Menu monitor.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Needs Work:** `line 119` puts a 140-word wall of specs ahead of `Download Free Cleaner`, pushing the mobile CTA to `y=1171`.
2. **Write for Scannability — Fail:** `line 119` (140 words) and `line 188` (92-word `Privacy & Verification` table cell with two 64-character SHA-256 hashes inline) hurt scanning.
3. **Use Plain, Everyday Language — Fail:** `line 173` exposes `for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT`, `Argon2id + AES-256-GCM STREAM`, and `access_mode(0).share_mode(0)` in the main comparison table without plain-English lead-ins.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and factually stale (`DISC-01`); `Download Free Cleaner` (`line 121`) could be Mac-contextual (`Download Free for Mac & PC`).
5. **Focus on User Outcomes, Not Features — Needs Work:** `line 168` leads with `Rayon parallel rule walker` rather than faster scan speed and lower battery/RAM impact on MacBooks.
6. **Practice Progressive Disclosure — Fail:** Full `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` legal disclaimer is duplicated verbatim 3 times (`lines 119, 134, 178`).
7. **Provide Helpful Microcopy at Friction Points — Needs Work:** Lacks macOS Gatekeeper / notarization & `brew install --cask sweepr-cleaner` quick-install reassurance directly beside the download CTA (only buried in `line 133` & `line 188`).
8. **Eliminate Redundancy — Fail:** `7-Day Undo Quarantine` budget explainer repeated 3 times; `7.08 MB` DMG + `6.76 MB` EXE byte sizes repeated across meta (`line 111`), verdict (`line 119`), choose card (`line 133`), and table (`lines 168, 188`).

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Needs Work** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Fail** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Needs Work** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast failures (`0`), zero broken images (`0`), zero emoji clutter (`SEO-07`).
- Cluttered inline `<code class="ed-code">` tags inside table rows `lines 168, 173, 188` create visual noise; `97ch` desktop prose (`sweepr-editorial.css:329`); `2` labels `<12px` (`11.5px`, `11.8px`); zero visual UI screenshots (`0` `<img>` tags).

### What to Delete / Cut (`vs-cleanmymac`)
1. **Cut the `14-Day Refund Policy` button (`server/public/vs/cleanmymac.html:124`)** from hero `.ed-actions` (stale `DISC-01` & converts negative anxiety into a primary-row exit).
2. **Cut 2 of the 3 identical `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` parentheticals (`lines 119, 134`)** — Retain full spec once in `line 178` (keeping `"2–10 GB"` and `"5 GB default"` intact for `SEO-09` test assertions!).
3. **Cut raw Windows-centric Rust tokens (`access_mode(0).share_mode(0)`, `FILE_ATTRIBUTE_REPARSE_POINT`, `Recent\*.lnk`) from the primary Mac table row (`line 173`)** — Summarize plain-English safety checks and link `/trust`.
4. **Cut inline 64-character SHA-256 strings from `line 188`** — Link `/release-manifest.json` and put `shasum`/`codesign`/`spctl`/`certutil` commands in a compact verification disclosure block (note: keep `shasum`, `codesign`, `spctl`, `certutil`/`Get-AuthenticodeSignature`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, and `/release-manifest.json` present on the page per `SEO-09`!).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload (`lines 120-125`):** 4 hero buttons (`Download Free Cleaner`, `Get 5-Device Pro`, `Pricing & Unlimited Free Clean`, `14-Day Refund Policy`) compete at equal height.
2. **Hick's Law (`lines 120-125`):** Secondary pricing and refund exits slow conversion to the free scan.
3. **Chunking & Cognitive Load (`lines 119, 173, 188`):** 140-word Quick Verdict paragraph and dense inline SHA-256 hashes overload scanning.
4. **Fitts's Law (`viewport-data.json` mobile):** `24` tap targets `<44×44px` (`3` `<24×24px`) and primary CTA pushed to `y=1171` (below `844px` fold).
5. **Von Restorff Effect (`lines 121-124`):** Three secondary buttons flatten visual dominance of `Download Free Cleaner`.
6. **Information Scent (`lines 101-240`):** Missing CleanMyMac-specific FAQ (`"Is SWEEPR notarized for macOS Sequoia?"`, `"Does SWEEPR include Moonlock antivirus?"`).

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=vs_cleanmymac` and `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`); missing mobile above-fold CTA and Mac-specific Homebrew install copy near the hero button.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** Claims `Zero-Telemetry / Offline Mode` (`lines 119, 133, 188`) while `attribution.js` (`line 34`) sets 3 pre-consent persistent cookies/localStorage keys on load.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 124` (`14-Day Refund Policy`) and `line 198` (`14-day refund`) are stale (`DISC-01` — should be `30-day Annual/Solo/6-Mo/Lifetime, 14-day Monthly`).
  - `line 198` (`£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo`) and inline JS (`lines 275-277`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02` — critical against CleanMyMac's `~$39.95/yr` 1-Mac plan!).
- **SEO & Protected Locks (`SEO-08`, `SEO-09`):** `line 29` `SoftwareApplication` omits `"offers"` and `iOS`. Passes all `SEO-09` checks (`editorial-redesign-audit.test.ts:404-502`), including `Safari web companion / TestFlight beta` (`lines 119, 132, 163`), `mdutil`/`lsregister`/`dscacheutil` (`line 210`), and `#switcher-interactive-audit-cta` (`line 214`).

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/cleanmymac.html:115` | `CleanMyMac is polished on macOS, but its higher per-Mac pricing and macOS-only lock-in leave mixed households and power users looking for leaner options. Here is how they compare.` | `CleanMyMac is polished, but locks you into Mac-only billing and a persistent Menu daemon. Compare a 7.08 MB Mac and 6.76 MB Windows cleaner covering 5 devices at half the multi-device cost.` | Replaced generic comparison lead with Mac DMG size, Windows coverage, and multi-device price anchor. | None |
| `server/public/vs/cleanmymac.html:119` | `CleanMyMac (by MacPaw) offers a polished native macOS interface plus built-in Moonlock malware scanning, but weighs over 150 MB, runs a Menu monitor daemon, costs roughly 2× as much per multi-device household, and does not work on Windows PCs. SWEEPR Cleaner delivers 6.76 MB (7,085,912 B Windows / 7,420,734 B Mac DMG) native speed, Zero-Telemetry / Offline Mode (telemetry_enabled: false default) with open rules in docs/public-rules-catalog.json, 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), SHA-256 duplicate finding, SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin / Trash), CLI installs via brew install --cask sweepr-cleaner / winget install Sweepr.SweeprCleaner, and 5-device coverage across macOS, Windows 11/10, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> for a <strong>7.08 MB</strong> Mac DMG (<code class="ed-code">brew install --cask sweepr-cleaner</code>), <strong>Zero-Telemetry / Offline Mode</strong>, <strong>SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean</strong>, <strong>7-Day Undo Quarantine</strong>, and <strong>5-device coverage</strong> across macOS, Windows 11/10, Android, and iOS (Safari web companion / TestFlight beta).</li><li><strong>Keep CleanMyMac</strong> if you run Macs exclusively, already pay for Setapp, or specifically want MacPaw's Moonlock real-time malware monitor.</li></ul>` | Condensed 140-word verdict into two scannable bullets preserving all SEO-09 Mac strings. | Preserves `SEO-09` strings (`Safari web companion / TestFlight beta`, `brew install --cask sweepr-cleaner`, `Unlimited Temp & Browser Cache Clean`) |
| `server/public/vs/cleanmymac.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free scan &middot; <code class="ed-code">brew install --cask sweepr-cleaner</code> &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` (moves `/refund` link into pricing row) |
| `server/public/vs/cleanmymac.html:198` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">14-day refund</a>` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin / Trash); Pro adds Deep Caches, Duplicates &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">30-day guarantee (14-day Monthly)</a>` | Added Solo (1 device), Lifetime v1.x, and 30-day / 14-day Monthly guarantee while keeping SEO-09 text intact. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1065` update |
| `server/public/vs/cleanmymac.html:214` (Missing PAA FAQ block) | `(Missing: no CleanMyMac-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Is SWEEPR Cleaner notarized and verifiable for macOS?</summary><p>SWEEPR Cleaner ships as a 7.08 MB macOS DMG (7,420,734 bytes) verifiable locally with shasum, codesign, and spctl against our public release manifest before you run a single cleanup.</p></details><details><summary>Does SWEEPR include Moonlock antivirus like CleanMyMac?</summary><p>No. SWEEPR is a focused storage and cache cleaner in Zero-Telemetry / Offline Mode rather than a background antivirus suite, so it pairs cleanly alongside built-in macOS XProtect without a persistent Menu monitor.</p></details></section>` | Added Mac-specific PAA FAQ block without claiming live MAS or Setapp distribution. | Preserves `SEO-09` constraints |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/cleanmymac.html:124, 198, 275-277` & `server/src/app.ts:1065` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Replace `14-Day Refund Policy` / `14-day refund` with `30-day guarantee (14-day Monthly)` and expose **Solo Annual (`£29.99/yr`)** (a direct 1-device price undercut vs CleanMyMac's `~$39.95/yr`) and **Lifetime v1.x (`£79.99`)** in the pricing cell and dynamic pricing JS.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix the `+18px` `div.header-controls` mobile overflow on `390px` viewports.
- **[P1]** `server/public/vs/cleanmymac.html:117-126` — **Pillars B & D / Mobile Fold & Choice Overload** (`Effort: Medium`, `Impact: High`): Condense the 140-word Quick Verdict into 2 concise comparison bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` renders above `y=844` on mobile.
- **[P1]** `server/public/vs/cleanmymac.html:168-188` — **Pillars B & C / Jargon & Scannability** (`Effort: Medium`, `Impact: Medium`): Keep `shasum`, `codesign`, `spctl`, `certutil`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, and `2–10 GB` / `5 GB default` in a clean `<details>` Verification & Safety Specs drawer (`SEO-09` compliant) while simplifying main table cells to user outcomes.
- **[P2]** `server/public/vs/cleanmymac.html:29, 206-212` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Add macOS System Data / Quarantine screenshot (`<img>`), add a CleanMyMac FAQ block (`FAQPage` schema), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
