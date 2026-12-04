# Page Audit: `/vs/wise-disk-cleaner` (`vs-wise-disk-cleaner`)

- **Slug:** `vs-wise-disk-cleaner`
- **URL:** `https://sweeprcleaner.com/vs/wise-disk-cleaner`
- **Source File & Line Range:** `server/public/vs/wise-disk-cleaner.html:1-304` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **D**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **D** | Pillar C: **C-** | Pillar D: **D** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_wise_disk_cleaner` & `/order?plan=annual&utm_source=vs_wise_disk_cleaner`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD), `SEO-09` (`#switcher-interactive-audit-cta`), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 125, 212`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=692..738`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=820..866` partial) |
| **Mobile (`390×844`)** | **`+27px`** (`bodyScrollWidth: 417`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`29` (`9` `<24px`)** | `0` | **No** (`y=1708..1754`) |

- **`+27px` Mobile Status-Pill Overflow (`server/public/vs/wise-disk-cleaner.html:111` + `sweepr-editorial.css:383`):** `<span class="ed-status ed-status-safe">` holds `"2026 Comparison · 10–65 GB Depth & Guardrails vs Freeware"` (57 rendered chars) with `white-space: nowrap`, expanding to `right: 417px` (`+27px` beyond `390px` mobile)!
- **Systemic `+18px` Mobile Header Overflow (`lines 71-74` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px`.
- **Worst Mobile Fold Push Across All 20 Pages:** At **`227` words** (`line 120`), Quick Verdict is the longest of all 20 competitor pages, pushing `Download Free Cleaner` (`line 122`) to **`y=1708`** (`864px`—more than an entire extra screen height below the `844px` mobile fold!) and clipping the bottom of the tablet fold (`y=820..866`).
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Very fair, accurate analysis of Lespeed Technology / WiseCleaner's Wise Disk Cleaner (`~8.5–8.6 MB` installer, zero Gen Digital ties, runs on-demand, excludes registry cleaning because Wise Registry Cleaner is a separate app, includes `System Slimmer`, HDD Defrag & SSD Trim, promotes `Wise Care 365`, lacks duplicates/uninstaller/shredder/rollback).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 231-246`) is verbatim boilerplate, and `line 116` (`"Here is where SWEEPR Cleaner goes further"`) is standard template phrasing.
- **AI Tells & Stylistic Friction:**
  - Heavy em-dash usage (`line 116` `"bloat—making"`, `line 120` `"daemon, and—unlike many rivals—excluding"`, `line 222` `"Guardrails—What"`, `line 227` `"Cache—while"`).
  - Massive 227-word single-sentence/paragraph Quick Verdict (`line 120`).
- **Proof of Work Assessment:**
  - **Strong:** Cites specific GB footprints (`NVIDIA DXCache 2–14 GB`, `Windows LiveKernelReports 1.5–10 GB`, `Logitech G HUB`, `Adobe Premiere Media Cache`, `line 227`), portable `--portable` / `portable.flag` (`portable_data\`), `aarch64-pc-windows-msvc` ARM64 target, `Optimize-Volume -ReTrim`, and `powercfg /hibernate on|off` with Fast Startup caveat.
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) showing `NVIDIA DXCache` or `LiveKernelReports` reclamation.
- **Anti-Scareware POV:** Gives Wise Disk Cleaner fair credit for excluding registry cleaning (`lines 116, 120, 183, 223`) while calling out sibling upsell prompts (`Wise Care 365`, `line 120, 178`).

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Fail:** `line 116` (`39` words) + `line 120` (`227` words) push `Download Free Cleaner` to `y=1708` on mobile (worst in batch) and clip tablet (`y=820..866`).
2. **Write for Scannability — Fail:** `line 120` (`227` words) and `line 197` (`121`-word `Privacy, CLI & Verification Trust` cell) are unbreakable text blocks.
3. **Use Plain, Everyday Language — Fail:** `lines 167, 172` dump `for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`, `access_mode(0).share_mode(0)`, and `5-signal Recent\*.lnk scoring` on mainstream freeware users.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 125`) is passive and stale (`DISC-01`).
5. **Focus on User Outcomes, Not Features — Needs Work:** `line 167` leads with `Rayon parallel rule walker` and `aarch64-pc-windows-msvc` instead of "Catches 10–65 GB of GPU, crash-dump, and AI caches that %TEMP% cleaners miss".
6. **Practice Progressive Disclosure — Fail:** Repeats `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` verbatim 4 times (`lines 120, 133, 187, 223`), repeats `powercfg /hibernate on|off` + Fast Startup caveat 3 times (`lines 120, 192, 227`), and repeats `Optimize-Volume -ReTrim` 3 times (`lines 120, 192, 227`).
7. **Provide Helpful Microcopy at Friction Points — Needs Work:** Wise Disk Cleaner is `$0` freeware (`line 213`); hero CTAs (`lines 122-125`) lack microcopy clarifying SWEEPR's Free tier (`$0` unlimited Temp & Browser Cache clean) and Lifetime/Solo affordability.
8. **Eliminate Redundancy — Fail:** Four verbatim repetitions of quarantine budget strings; three repetitions each of `powercfg /hibernate`, `Optimize-Volume -ReTrim`, and `--portable / portable.flag`.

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

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast fails (`0`), zero emoji clutter (`SEO-07`).
- Mobile status pill overflows by `+27px` (`line 111`); `97ch` desktop prose (`sweepr-editorial.css:329`); `2` sub-12px labels (`11.5px`, `11.8px`); `0` `<img>` tags; heavy `<code>` chip density (`lines 120, 167, 172, 197`).

### What to Delete / Cut (`vs-wise-disk-cleaner`)
1. **Cut the `14-Day Refund Policy` button (`server/public/vs/wise-disk-cleaner.html:125`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut `"10–65 GB Depth & Guardrails"` from the top `.ed-status-safe` pill (`line 111`)** — Shorten to `"2026 Comparison · Windows"` to eliminate the `+27px` mobile overflow.
3. **Cut 3 of the 4 repeated `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 120, 133, 223`)** — Keep full spec once in `line 187`.
4. **Cut duplicate `Optimize-Volume -ReTrim` and `powercfg /hibernate on|off` details from `line 120`** — Keep once in `line 192` and `line 227`.
5. **Cut Rust internals (`for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`) from `lines 167, 172`** and inline SHA-256 hex from `line 197` (move to `<details>` block).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 121-126`):** 4 equal-row hero buttons compete above the table.
2. **Chunking, Cognitive Load & Working Memory (`lines 120, 167, 172, 197`):** 227-word Quick Verdict + 121-word verification cell create the highest reading load in the entire batch.
3. **Fitts's Law (`viewport-data.json` mobile):** `29` mobile targets `<44×44px` (`9` `<24×24px`); primary CTA pushed to `y=1708` (`864px` below mobile fold) and clipped at `y=820..866` (tablet).
4. **Von Restorff Effect (`lines 122-125`):** Three secondary buttons flatten visual priority of `Download Free Cleaner`.
5. **Pareto Principle (`lines 120-228`):** ~75% repeated command flags/disclaimers vs 25% actionable storage comparison.
6. **Information Scent (`lines 101-257`):** Missing FAQ answering `"Is Wise Disk Cleaner safe on Windows 11?"` and `"What does SWEEPR Free clean compared to Wise Disk Cleaner?"`.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Preserves `?utm_source=vs_wise_disk_cleaner` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 122-123`). Worst mobile TTV friction in Batch 3 (`y=1708` primary CTA) and `+27px` horizontal scroll breakage.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 35`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 125` (`14-Day Refund Policy`) and `line 212` (`14-day refund`) are stale (`DISC-01`).
  - `line 212` and inline JS (`lines 292-294`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema (`SEO-08`):** `line 30` `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/wise-disk-cleaner.html:111` | `2026 Comparison · 10–65 GB Depth &amp; Guardrails vs Freeware` | `2026 Comparison &middot; Windows Freeware` | Shortened status pill to eliminate +27px mobile overflow. | Eliminates `+27px` mobile overflow |
| `server/public/vs/wise-disk-cleaner.html:116` | `Wise Disk Cleaner is genuinely lightweight (~8.5 MB) and avoids registry bloat—making it one of the better legacy freeware cleaners. Here is where SWEEPR Cleaner goes further on 10–65 GB cache depth, process-lock guardrails, rollback safety, and 5-device support.` | `Wise Disk Cleaner (~8.5 MB) stays light and skips registry bloat, making it one of the safer legacy freeware tools. Compare where SWEEPR (6.76 MB) adds 10 to 65 GB shader and AI cache depth, process locks, and 7-Day Undo.` | Removed em-dash and added 6.76 MB native binary parity in hero lead. | None |
| `server/public/vs/wise-disk-cleaner.html:120` | `Wise Disk Cleaner (by WiseCleaner / Lespeed Technology, independent of Gen Digital and Avast) earns credit for staying genuinely tiny (~8.5–8.6 MB installer), running on-demand without a heavy resident daemon, and—unlike many rivals—excluding risky registry cleaning. Its trade-offs are narrow scope and one-way deletion: there is no 7-day Undo Quarantine, no active process-lock detection, no duplicate finder, no app uninstaller, no file shredder, and Windows-only coverage with sibling prompts for Wise Care 365. SWEEPR Cleaner focuses on 10–65 GB real SSD reclamation with non-touching access_mode(0) process-lock guardrails from a 6.76 MB (7,085,912 B) native Rust binary in Zero-Telemetry / Offline Mode (telemetry_enabled: false default) with docs/public-rules-catalog.json, adding 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), portable --portable / portable.flag ZIP execution (portable_data\ beside exe), Win11 auto-TRIM / manual Optimize-Volume -ReTrim & HDD defrag support, 1-click Hibernation toggle (hiberfil.sys + powercfg /hibernate on|off with Fast Startup caveat), 2-stage SHA-256 duplicates, SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) while Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine, CLI installs (winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, brew install --cask sweepr-cleaner), and 5 devices across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> to match Wise's tiny footprint (<strong>6.76 MB</strong> + portable ZIP) while reclaiming <strong>10 to 65 GB</strong> of GPU shaders, LiveKernelReports dumps, and AI caches, backed by process-lock safety, <strong>7-Day Undo Quarantine</strong>, SHA-256 duplicates, app uninstaller, <strong>Zero-Telemetry / Offline Mode</strong>, and 5-device Windows/Mac/mobile coverage.</li><li><strong>Keep Wise Disk Cleaner</strong> if you strictly want a $0 Windows-only temp sweeper or <em>System Slimmer</em> and accept permanent deletion with no rollback vault.</li></ul>` | Condensed 227-word wall into two scannable bullets and removed stray em-dash. | Preserves `SEO-07` &amp; `SEO-09` conventions |
| `server/public/vs/wise-disk-cleaner.html:125` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; Portable ZIP option &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/vs/wise-disk-cleaner.html:212` | `<a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine (<a href="/refund" ...>14-day refund</a>)` | `<a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Corrected Solo label from (1 PC) to (1 device) and added Lifetime v1.x and 30-day guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1065` update |
| `server/public/vs/wise-disk-cleaner.html:231` (Missing PAA FAQ block) | `(Missing: no Wise Disk Cleaner-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Is Wise Disk Cleaner safe on Windows 11?</summary><p>Yes. Wise Disk Cleaner (~8.5 MB) is independent of Gen Digital and skips aggressive registry sweeping, though its deletions are permanent without an undo quarantine and it shows prompts for Wise Care 365.</p></details><details><summary>What does SWEEPR Free clean compared to Wise Disk Cleaner?</summary><p>SWEEPR Free ($0) provides unlimited Temp and Browser Cache cleaning to your OS Recycle Bin or Trash with zero account required, while Pro adds GPU/AI caches, SHA-256 duplicates, app uninstaller, and 7-Day Undo Quarantine.</p></details></section>` | Added Wise Disk Cleaner PAA FAQ contrasting safety, rollback, and Free tier parity. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/wise-disk-cleaner.html:111` & `server/public/sweepr-editorial.css:383` — **Pillar E / Responsiveness** (`Effort: Low`, `Impact: High`): Shorten `.ed-status-safe` label to `"2026 Comparison · Windows Freeware"` and allow mobile pill wrapping to eliminate `+27px` overflow (`r=417`).
- **[P0]** `server/public/vs/wise-disk-cleaner.html:125, 212, 292-294` & `server/src/app.ts:1065` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and add **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/vs/wise-disk-cleaner.html:118-127` — **Pillars B & D / Mobile Fold (`y=1708`)** (`Effort: Medium`, `Impact: High`): Replace the 227-word Quick Verdict `<p>` with 2 short bullets and reduce `.ed-actions` to 2 buttons, pulling the primary CTA ~900px higher above the `844px` mobile fold and clearing the `768×1024` tablet fold (`y=820..866`).
- **[P1]** `server/public/vs/wise-disk-cleaner.html:167, 172, 197` — **Pillar B / Redundancy & Jargon** (`Effort: Medium`, `Impact: Medium`): Deduplicate 4× repeated quarantine disclaimers and 3× repeated CLI/TRIM/Hibernation strings; move Rust internals & SHA-256 hex into `<details>`.
- **[P2]** `server/public/vs/wise-disk-cleaner.html:30, 220-230` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Embed `/img/desktop-smart-scan.webp`, add a Wise Disk Cleaner FAQ (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
