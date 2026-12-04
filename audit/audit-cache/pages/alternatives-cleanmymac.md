# Page Audit: `/alternatives/cleanmymac` (`alternatives-cleanmymac`)

- **Slug:** `alternatives-cleanmymac`
- **URL:** `https://sweeprcleaner.com/alternatives/cleanmymac`
- **Source File & Line Range:** `server/public/alternatives/cleanmymac.html:1-303` (served via `server/src/app.ts:1068-1088` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **C** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=alt_cleanmymac` & `/order?plan=annual&utm_source=alt_cleanmymac`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD `ItemList` matching 5 `<h3 class="ed-h3">` titles at `lines 29, 149, 156, 163, 170, 177`), `SEO-09` (**Mac Comparison Locks** — `editorial-redesign-audit.test.ts:404-502`: 5-item `ItemList` parity + all required Mac strings/CLI commands/thumbprint + forbidden string blocklist), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 124, 214`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=569..615`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=722..768`) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`24` (`4` `<24px`)** | `0` | **No** (`y=1076..1122`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 70-73` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Status pills at `lines 110, 150, 157, 164, 171, 178` are 24–36 chars and did not overflow.)
- **Mobile CTA Below Fold:** `Download Free Cleaner` (`line 121`) sits at **`y=1076`** (`232px` below the `844px` mobile fold).
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Compares 5 Mac-specific alternatives matching `SEO-08`/`SEO-09` (`SWEEPR Cleaner`, `Pearcleaner`, `OnyX (Titanium Software)`, `DaisyDisk`, `GrandPerspective + Built-In macOS Storage`), crediting each tool accurately (`GrandPerspective` GPLv2 treemap, `OnyX` Spotlight/LaunchServices rebuilds, `DaisyDisk` `~/Library` sunburst, `Pearcleaner` `.app`/`.plist` removal).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 230-245`) is identical boilerplate shared across Mac pages, and Card #1 (`line 152`, 170 words) duplicates the Quick Verdict (`line 119`).
- **AI Tells & Stylistic Friction:**
  - Em-dashes in `meta description` / `og:description` / `twitter:description` / JSON-LD (`lines 8, 21, 26, 29`: `"GrandPerspective — plus honest pros and cons"`).
- **Proof of Work Assessment:**
  - **Strong:** Cites `tmutil listlocalsnapshots /` (`line 226`), `24 macOS rules (114 patterns)`, `mdutil`/`lsregister`/`dscacheutil` (`line 152`), exact Mac DMG byte size (`7,420,734` B / `7.08 MiB`), and DMG SHA-256 (`88F3DF54147B629AFBC636274B215871871C8BB510BFFCC7095956E790EBE952`).
  - **Missing:** Zero screenshots (`0` `<img>` tags) of SWEEPR on macOS or the Mac System Data inspection view; `Side-by-Side Comparison` (`lines 184-220`) has only 4 rows and compares only SWEEPR vs CleanMyMac (omitting alternatives #2–#5).
- **Anti-Scareware POV:** Calm, practical Mac buyer guidance (`"Before buying any utility, run through our Mac System Data cleanup checklist"`, `line 226`), avoiding scareware claims.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Needs Work:** `line 119` (`108` words) sits ahead of `Download Free Cleaner`, pushing the mobile CTA to `y=1076`.
2. **Write for Scannability — Fail:** Card #1 (`line 152`) is a 170-word unbroken paragraph containing both 64-char SHA-256 digests (`FEAE464...` and `88F3DF5...`), whereas Cards #2–#5 (`lines 159, 166, 173, 180`) are 30-word blurbs!
3. **Use Plain, Everyday Language — Needs Work:** Raw 64-character SHA-256 hex strings and Windows `certutil` commands inside Card #1 (`line 152`) clutter a Mac buyer guide card.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and stale (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Full `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` legal disclaimer is duplicated 3 times (`lines 119, 152, 209`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Card #1 (`lines 147-153`) lacks an inline CTA (`Download Free for Mac` or `/vs/cleanmymac`), forcing buyers to scroll back up to act.
7. **Eliminate Redundancy — Fail:** Repeats `24 macOS rules (114 patterns)` / `71 cross-OS rules (455 patterns)` and full quarantine budget parentheticals across verdict, Card #1, and table (`lines 119, 132, 152, 204, 209`).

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

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast fails (`0`), zero emoji clutter (`SEO-07`).
- Card #1 (`line 152`) is severely imbalanced visually vs Cards #2–#5 (`170` words + 12 `<code>` tags vs `30` words); `97ch` desktop prose (`sweepr-editorial.css:329`); `2` sub-12px labels (`11.5px`, `11.8px`); `0` `<img>` tags.

### What to Delete / Cut (`alternatives-cleanmymac`)
1. **Cut the `14-Day Refund Policy` button (`server/public/alternatives/cleanmymac.html:124`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut 2 of the 3 repeated `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 119, 152`)** — Retain full `"2–10 GB"` / `"5 GB default"` copy in `line 132` & `line 209` (`SEO-09` compliant).
3. **Cut inline 64-char SHA-256 hex strings from Card #1 (`line 152`)** — Move `certutil`/`Get-AuthenticodeSignature`, `shasum`, `codesign`, `spctl`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, and `/release-manifest.json` into a clean `<details>` verification block (`SEO-09` safe!).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 hero buttons compete above the table.
2. **Chunking & Cognitive Load (`lines 119, 152`):** 170-word Card #1 with raw SHA-256 hashes breaks scannability.
3. **Fitts's Law (`viewport-data.json` mobile):** `24` mobile targets `<44×44px` (`4` `<24×24px`); primary CTA starts at `y=1076` (`232px` below mobile fold).
4. **Law of Similarity (`lines 147-182`):** Card #1's massive spec wall breaks card rhythm with Cards #2–#5.
5. **Information Scent (`lines 184-220`):** The 4-row table only compares SWEEPR vs CleanMyMac instead of summarizing all 5 alternatives (`Free vs Paid`, `Windows Support`, `Undo Vault`, `CLI`).

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=alt_cleanmymac` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`); lacks Solo Annual (`£29.99/yr`) undercut comparison vs CleanMyMac's 1-Mac `~$39.95/yr` tier (`DISC-02`).
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 34`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 124` (`14-Day Refund Policy`) and `line 214` (`14-day refund`) are stale (`DISC-01`).
  - `line 214` and inline JS (`lines 291-293`) + `app.ts:1086` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema & Protected Locks (`SEO-08`, `SEO-09`):** `ItemList` matches the 5 `<h3 class="ed-h3">` card titles (`editorial-redesign-audit.test.ts:495-500`) and all Mac assertions pass; `SoftwareApplication` (`line 29`) omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/alternatives/cleanmymac.html:115` | `You do not have to pay MacPaw’s per-Mac subscription to tame macOS System Data. Depending on whether you want 1-click automation, an open-source app uninstaller, or a sunburst disk map, these five Mac utilities cover every workflow.` | `You do not need CleanMyMac's per-Mac subscription to tame macOS System Data. Compare five Mac utilities across 1-click automation, app uninstallers, and sunburst disk maps.` | Tightened lead around Mac System Data workflows without em-dashes. | None |
| `server/public/alternatives/cleanmymac.html:119` | `If you want to reclaim 10–65+ GB across active apps with automated process-lock safety guardrails, 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), SHA-256 Duplicate Finder, Zero-Telemetry / Offline Mode (telemetry_enabled: false default) + docs/public-rules-catalog.json, SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin / Trash), and cross-platform licensing for Windows/Android (plus iOS Safari web companion / TestFlight beta) too, SWEEPR Cleaner is the strongest commercial upgrade. For zero-cost macOS-only workflows, pair Pearcleaner (app removal) with OnyX (maintenance scripts) or DaisyDisk (visual inspection).` | `<ul><li><strong>Best All-Round Upgrade:</strong> <strong>SWEEPR Cleaner</strong> reclaims 10 to 65 GB with <strong>SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean</strong>, SHA-256 duplicates, <strong>Zero-Telemetry / Offline Mode</strong>, <strong>7-Day Undo Quarantine</strong>, and 5-device Mac + Windows + Android + iOS (Safari web companion / TestFlight beta) coverage.</li><li><strong>Best Free Mac-Only Stack:</strong> Pair <strong>Pearcleaner</strong> (app removal) with <strong>OnyX</strong> (maintenance scripts) or <strong>DaisyDisk</strong> (disk map).</li></ul>` | Condensed verdict into two scannable bullets preserving SEO-09 strings. | Preserves `SEO-09` strings (`Safari web companion / TestFlight beta`, `Unlimited Temp & Browser Cache Clean`) |
| `server/public/alternatives/cleanmymac.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; <code class="ed-code">brew install --cask sweepr-cleaner</code> &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/alternatives/cleanmymac.html:152` | `Reclaims 10–65+ GB with process-lock safety guardrails in a lean 6.76 MB (7,085,912 B / 6.76 MiB) Windows / 7.08 MB (7,420,734 B / 7.08 MiB) Mac DMG native utility covering macOS, Windows, Android & iOS (Safari web companion / TestFlight beta) (5 devices)... [170 words with inline SHA-256 digests]` | `A <strong>7.08 MB</strong> Mac DMG (<code class="ed-code">brew install --cask sweepr-cleaner</code>) &amp; 6.76 MB Windows utility covering <strong>5 devices</strong>. Reclaims 10 to 65 GB across <strong>24 macOS rules (114 patterns)</strong> with <strong>Zero-Telemetry / Offline Mode</strong>, Spotlight (<code class="ed-code">mdutil</code>), LaunchServices (<code class="ed-code">lsregister</code>), and DNS (<code class="ed-code">dscacheutil</code>) helpers, SHA-256 duplicates, and <strong>7-Day Undo Quarantine</strong>. <a href="/vs/cleanmymac">Compare SWEEPR vs CleanMyMac &rarr;</a>` | Trimmed Card #1 from 170 words to ~65 words while preserving mdutil, lsregister, dscacheutil, and Homebrew cask command. | Preserves `SEO-09` strings (`mdutil`, `lsregister`, `dscacheutil`, `brew install --cask sweepr-cleaner`); move SHA-256 + `certutil`/`shasum`/`codesign`/`spctl` to `<details>` block |
| `server/public/alternatives/cleanmymac.html:214` | `<a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine (<a href="/refund" ...>14-day refund</a>)` | `<a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 Mac/PC), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Added Solo (1 Mac/PC), Lifetime v1.x, and 30-day / 14-day Monthly guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1086` update |
| `server/public/alternatives/cleanmymac.html:184` (5-Alternative Matrix header) | `(Missing: Side-by-Side table compares only SWEEPR vs CleanMyMac, omitting alternatives #2-#5)` | `<thead><tr><th>Tool</th><th>Free Tier</th><th>Key Strength</th><th>Undo Rollback</th><th>Platforms</th><th>Starting Price</th></tr></thead>` | Added 5-alternative quick matrix header covering SWEEPR, Pearcleaner, OnyX, DaisyDisk, and GrandPerspective. | None (`SEO-08` `ItemList` aligned) |
| `server/public/alternatives/cleanmymac.html:228` (Missing PAA FAQ block) | `(Missing: no CleanMyMac alternatives PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>What is the best free CleanMyMac alternative for macOS?</summary><p>SWEEPR Free ($0) handles unlimited Temp and Browser Cache cleaning on macOS and Windows, while Pearcleaner handles open-source .app removal and OnyX runs built-in maintenance scripts.</p></details><details><summary>Which CleanMyMac alternative works on both Mac and Windows PCs?</summary><p>SWEEPR Cleaner covers up to 5 devices across macOS (7.08 MB DMG), Windows 11/10 (6.76 MB EXE), Android, and iOS (Safari web companion / TestFlight beta) under one Solo, Annual, or Lifetime license.</p></details></section>` | Added CleanMyMac alternatives PAA FAQ covering free Mac tools and cross-OS licensing. | Preserves `SEO-09` strings |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/alternatives/cleanmymac.html:124, 214, 291-293` & `server/src/app.ts:1086` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and add **Solo Annual (`£29.99/yr`)** + **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/alternatives/cleanmymac.html:117-126` — **Pillars B & D / Mobile Fold (`y=1076`)** (`Effort: Medium`, `Impact: High`): Condense Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` appears above `y=844` on mobile.
- **[P1]** `server/public/alternatives/cleanmymac.html:152` — **Pillars B & C / Card Balance** (`Effort: Medium`, `Impact: Medium`): Trim Card #1 from 170 words to ~65 words and move SHA-256 hex + CLI verification commands into a `<details>` drawer (`SEO-09` safe).
- **[P2]** `server/public/alternatives/cleanmymac.html:29, 184-220` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Expand the 4-row table to summarize all 5 Mac alternatives, add a Mac screenshot, and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
