# Page Audit: `/vs/glary-utilities` (`vs-glary-utilities`)

- **Slug:** `vs-glary-utilities`
- **URL:** `https://sweeprcleaner.com/vs/glary-utilities`
- **Source File & Line Range:** `server/public/vs/glary-utilities.html:1-299` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **D** | Pillar C: **C** | Pillar D: **D** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_glary_utilities` & `/order?plan=annual&utm_source=vs_glary_utilities`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD), `SEO-09` (`#switcher-interactive-audit-cta`), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 125, 207`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=660..706`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=823..869` partial) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`27` (`5` `<24px`)** | `0` | **No** (`y=1507..1553`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 71-74` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Line 111 pill `"2026 Comparison · Focused Engine vs Toolbox"` is 43 chars and did not overflow.)
- **Mobile & Tablet Fold:** At `213` words (`line 120`), Quick Verdict pushes `Download Free Cleaner` (`line 122`) to **`y=1507`** on mobile (`663px` below fold) and partially clips the bottom edge on `768×1024` tablet (`y=823..869`).
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Accurately details Glarysoft Glary Utilities 6 (`~27–28 MB` suite, 20+ utilities, independent of Gen Digital/Avast, `$39.95/yr` 3-PC Pro / `~$19.97/yr` promo, Registry Repair inside 1-Click Maintenance, `Automated Maintenance` Pro background agent, Registry Defrag/Driver Manager/File Encryption tabs). Smartly highlights SWEEPR's parity on genuinely helpful tools (`Context Menu Manager`, `Broken Shortcut Fixer`, `Empty Folder Finder`) without 20-tab bloat (`lines 120, 133, 177, 218`).
  - **Fail:** Hero lead (`line 116`) and `#switcher-interactive-audit-cta` (`lines 226-241`) remain boilerplate templates.
- **AI Tells & Stylistic Friction:**
  - Heavy em-dash usage: `line 116` (`"makes sense—and"`), `line 120` (`"sweeps—while...tabs—protects"`), `line 187` (`"wiping — Microsoft"`), `line 218` (`"utilities—Context...Finder—without"`), `line 222` (`"wiping — Microsoft"`).
  - Run-on 213-word single-paragraph Quick Verdict (`line 120`).
- **Proof of Work Assessment:**
  - **Strong:** Connects aggressive registry cleaning directly to MSI/COM breakage risk in `C:\ProgramData\Package Cache` (`line 222`), cites `< 5 MB` negligible registry savings, and lists exact module parity (`Context Menu Manager`, `Broken Shortcut Fixer`, `Empty Folder Finder`).
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) contrasting SWEEPR's clean navigation against Glary's crowded 20-tab dashboard.
- **Anti-Scareware POV:** Very strong (`lines 133, 187, 221-222`), explicitly explaining why Glary's 1-Click Registry Repair creates risk for `< 5 MB` gain.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Fail:** `line 120` places a 213-word paragraph ahead of `Download Free Cleaner`, pushing the mobile CTA to `y=1507` and clipping tablet (`y=823..869`).
2. **Write for Scannability — Fail:** `line 120` (`213` words) and `line 197` (`121`-word `Privacy, CLI & Verification Trust` cell) are unreadable text bricks on mobile.
3. **Use Plain, Everyday Language — Fail:** `lines 167, 172` expose Rust internals (`for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`, `access_mode(0).share_mode(0)`) instead of user benefits.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 125`) is passive and outdated (`DISC-01`).
5. **Focus on User Outcomes, Not Features — Needs Work:** `line 167` leads with `Rayon parallel rule walker` rather than faster scan and calmer UI.
6. **Practice Progressive Disclosure — Fail:** Repeats `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` verbatim 4 times (`lines 120, 134, 192, 222`) and repeats `"Context Menu Manager, Broken Shortcut Fixer, and Empty Folder Finder"` 4 times (`lines 120, 133, 177, 218`).
7. **Provide Helpful Microcopy at Friction Points — Needs Work:** Glary Pro is `$39.95/yr` for 3 PCs (often `$19.97/yr` promo, `line 208`), yet SWEEPR fails to mention **Solo Annual (`£29.99/yr`)** or **£1.99 first-month intro** near `Get 5-Device Pro` (`line 123`).
8. **Eliminate Redundancy — Fail:** Four verbatim repetitions of the 3 utility module names (`Context Menu Manager`, `Broken Shortcut Fixer`, `Empty Folder Finder`), four repetitions of quarantine budget strings, and three repetitions of `"Microsoft advises against Win11 registry cleaners"`.

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Fail** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Fail** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Needs Work** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast errors (`0`), zero emoji clutter (`SEO-07`).
- `line 197` table cell overflows visually with 11 inline `<code>` tags; `97ch` desktop prose (`sweepr-editorial.css:329`); `2` sub-12px labels (`11.5px`, `11.8px`); `0` `<img>` screenshots.

### What to Delete / Cut (`vs-glary-utilities`)
1. **Cut the `14-Day Refund Policy` button (`server/public/vs/glary-utilities.html:125`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut 3 of the 4 repeated `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 120, 134, 222`)** — Keep full spec once in `line 192`.
3. **Cut duplicate `"Context Menu Manager, Broken Shortcut Fixer, and Empty Folder Finder"` list from `line 120` & `line 133`** — Keep clearly in `Interface & Tool Scope` (`line 177`) and body card (`line 218`).
4. **Cut Rust internals (`for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`) from `lines 167, 172`** and inline SHA-256 hex from `line 197` (move to `<details>` block).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 121-126`):** 4 hero buttons compete above the fold.
2. **Chunking, Cognitive Load & Working Memory (`lines 120, 172, 197`):** 213-word Quick Verdict + 121-word verification cell exceed scannable limits.
3. **Fitts's Law (`viewport-data.json` mobile):** `27` mobile targets `<44×44px` (`5` `<24×24px`); primary CTA pushed to `y=1507` (mobile) and clipped at `y=823..869` (tablet).
4. **Von Restorff Effect (`lines 122-125`):** Three secondary buttons weaken primary CTA emphasis.
5. **Pareto Principle (`lines 120-223`):** Boilerplate caveats outweigh concise proof of SWEEPR's calmer UI and safe cache depth.
6. **Information Scent (`lines 101-252`):** No FAQ answering `"Is Glary Utilities safe on Windows 11?"` or `"Does SWEEPR clean Windows registry entries?"`.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=vs_glary_utilities` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 122-123`). Price comparison against Glary Pro (`$39.95/yr`, `line 208`) looks weaker without showing SWEEPR's **Solo Annual (`£29.99/yr` / `$39.99/yr`)** and **Free tier** parity!
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 35`) pre-consent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 125` (`14-Day Refund Policy`) and `line 207` (`14-day refund`) are stale (`DISC-01`).
  - `line 207` and inline JS (`lines 287-289`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema (`SEO-08`):** `line 30` `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/glary-utilities.html:116` | `Glary Utilities packs 20+ classic Windows tweaking modules into a single suite. Here is when Glarysoft’s Swiss-Army toolbox makes sense—and where SWEEPR Cleaner is safer, faster, and cleaner in 2026.` | `Glary Utilities packs 20+ tweaking tabs and 1-Click Registry Repair into one legacy suite. Compare when Glarysoft's toolbox fits, and why SWEEPR's 6.76 MB cleaner is safer and cleaner on Windows 11.` | Removed em-dash and reinforced 6.76 MB proof in hero lead. | None |
| `server/public/vs/glary-utilities.html:120` | `Glary Utilities (built independently by Glarysoft, not owned by Gen Digital or Avast) is an active ~27–28 MB Windows suite offering 20+ utilities with a free personal tier and a 3-PC Pro plan ($39.95/yr). However, its legacy UI bundles automated registry cleaning into 1-Click Maintenance, enables scheduled Automated Maintenance background agents and context-menu shell extensions in Pro, and deletes disk caches permanently with no 7-day rollback. SWEEPR Cleaner (6.76 MB / 7,085,912 B native Rust) is a focused high-GB storage specialist that skips risky 1-click registry sweeps—while also including a built-in Context Menu Manager, Broken Shortcut Fixer, and Empty Folder Finder without 20+ bloated tabs—protects eligible cache/temp deletions with 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits) and access_mode(0) process-lock checks, runs in Zero-Telemetry / Offline Mode (telemetry_enabled: false default) with docs/public-rules-catalog.json, includes SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) while Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine, installs via winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, or brew install --cask sweepr-cleaner, and covers 5 devices across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> for a focused <strong>6.76 MB</strong> storage cleaner (plus Context Menu Manager, Broken Shortcut Fixer &amp; Empty Folder Finder) without 20-tab clutter, 1-click registry risk, or background agents, backed by <strong>Zero-Telemetry / Offline Mode</strong>, <strong>SWEEPR Free</strong> unlimited Temp &amp; Browser cleaning, and <strong>7-Day Undo Quarantine</strong> across 5 devices.</li><li><strong>Keep Glary Utilities</strong> only if you already hold a 3-PC Glary Pro license ($39.95/yr) for niche legacy tabs like Registry Defrag or Driver Manager and manually uncheck Registry Repair.</li></ul>` | Replaced em-dash with comma clause and tightened 213-word wall into two scannable bullets. | Preserves `SEO-07` &amp; `SEO-09` conventions |
| `server/public/vs/glary-utilities.html:125` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; Solo 1-device &amp; 5-device plans &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` &amp; `DISC-02` |
| `server/public/vs/glary-utilities.html:207` | `<a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine (<a href="/refund" ...>14-day refund</a>)` | `<a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Corrected Solo label from (1 PC) to (1 device) and added Lifetime v1.x and 30-day guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1065` update |
| `server/public/vs/glary-utilities.html:226` (Missing PAA FAQ block) | `(Missing: no Glary Utilities-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Is Glary Utilities safe on Windows 11?</summary><p>Glary Utilities is independent of Gen Digital, though its 1-Click Maintenance includes automated Registry Repair that Microsoft advises against on Windows 11 due to COM and MSI breakage risk.</p></details><details><summary>Does SWEEPR clean Windows registry entries?</summary><p>No. SWEEPR targets real multi-gigabyte disk bloat in app, shader, and update caches while keeping the Windows Registry untouched and providing Context Menu Manager, Broken Shortcut Fixer, and Empty Folder Finder.</p></details></section>` | Added Glary-specific PAA FAQ covering registry safety and utility module parity. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/glary-utilities.html:125, 207, 287-289` & `server/src/app.ts:1065` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund copy and add **Solo Annual (`£29.99/yr` / `$39.99/yr`)** and **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/vs/glary-utilities.html:118-127` — **Pillars B & D / Mobile & Tablet Fold (`y=1507` / `y=823`)** (`Effort: Medium`, `Impact: High`): Condense the 213-word Quick Verdict `<p>` into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` clears both mobile and tablet folds.
- **[P1]** `server/public/vs/glary-utilities.html:167, 172, 197, 218, 222` — **Pillar B / Redundancy & Jargon** (`Effort: Medium`, `Impact: Medium`): Deduplicate 4× repeated quarantine/utility lists and move Rust symbols + SHA-256 hex into a `<details>` block.
- **[P2]** `server/public/vs/glary-utilities.html:30, 215-225` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Embed `/screenshot.png`, add a Glary-switching FAQ (`FAQPage` schema), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
