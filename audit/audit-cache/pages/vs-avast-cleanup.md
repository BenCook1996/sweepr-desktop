# Page Audit: `/vs/avast-cleanup` (`vs-avast-cleanup`)

- **Slug:** `vs-avast-cleanup`
- **URL:** `https://sweeprcleaner.com/vs/avast-cleanup`
- **Source File & Line Range:** `server/public/vs/avast-cleanup.html:1-291` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **C-** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_avast_cleanup` & `/order?plan=annual&utm_source=vs_avast_cleanup`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD), `SEO-09` (`#switcher-interactive-audit-cta`), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund copy at `lines 124, 203`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=616..662`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=779..825`) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`24` (`3` `<24px`)** | `0` | **No** (`y=1431..1477`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 70-73` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Line 110 pill `"2026 Comparison · Minimal Rust vs Security Suite"` is 48 chars and did not overflow.)
- **Mobile CTA Below Fold:** `Download Free Cleaner` (`line 121`) sits at **`y=1431`** (`587px` below the `844px` mobile fold) because of the 195-word Quick Verdict `<p>`.
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Specifically addresses Avast Cleanup Premium (Gen Digital / AVG TuneUp sibling, `~1.5–5 MB` online stub / `~45–60 MB` offline unpacking to `750 MB–1 GB` installed footprint, persistent `avastUI.exe` / `AvastSvc.exe` services, Sleep Mode app suspender on low-RAM PCs, and sharp year-2 renewal hike `~$32.99` -> `~$65.99–$79.99/yr`).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 219-234`, `"Audit Your Suspicious Windows Folders Online First"`) and hero CTAs (`lines 121-124`) are generic across Windows pages; `line 194` (`"Focuses on basic Windows temp & browser caches"`) could be more specific about Avast's lack of DXCache/ComfyUI detection.
- **AI Tells & Stylistic Friction:**
  - Em-dash in body (`line 215`: `"removes—and Windows 11"`).
  - Run-on single-sentence 195-word Quick Verdict (`line 119`) and 126-word body paragraph (`line 215`).
- **Proof of Work Assessment:**
  - **Strong:** Contrasts `750 MB–1 GB` Avast install vs `6.76 MB` (`7,085,912` B) EXE, explains why Windows 11 native standby/compressed memory makes global RAM boosters placebo (`lines 173, 215`), and includes `live Startup Manager RSS/CPU impact scoring` + `selective idle tab taming` + SHA-256 & Authenticode verification.
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) or Task Manager memory comparison (`<40 MB` active vs `avastUI.exe` + `AvastSvc.exe`).
- **Anti-Scareware POV:** Strong and explicit (`lines 115, 132, 178-179, 215`), calling out fake broken-registry counters, tray renewal banners, and placebo RAM boosters.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Fail:** `line 119` puts a 195-word wall of text before `Download Free Cleaner`, pushing mobile CTA to `y=1431`.
2. **Write for Scannability — Fail:** `line 119` (195 words), `line 188` (115-word `Privacy, CLI & Verification Trust` cell), and `line 215` (126-word body `<p>`) require horizontal/vertical marathon reading.
3. **Use Plain, Everyday Language — Fail:** `lines 163, 168` dump `for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`, `access_mode(0).share_mode(0)`, and `Argon2id + AES-256-GCM STREAM` on Avast switchers seeking a simple nag-free cleaner.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and outdated (`DISC-01`).
5. **Focus on User Outcomes, Not Features — Needs Work:** `line 163` leads with `Rayon parallel rule walker` instead of "Zero background services eating RAM after you close the app".
6. **Practice Progressive Disclosure — Fail:** Repeats the 24-word `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` parenthetical 4 times (`lines 119, 133, 183, 215`).
7. **Provide Helpful Microcopy at Friction Points — Needs Work:** No reassurance beneath `Get 5-Device Pro` (`line 122`) highlighting SWEEPR's flat renewal / zero year-2 price spike (a primary Avast Cleanup pain point!).
8. **Eliminate Redundancy — Fail:** `Win11 standby/compressed memory` vs `placebo RAM boosters` repeated 3 times (`lines 119, 173, 215`); `7-Day Undo Quarantine` budget disclaimer repeated 4 times.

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

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast failures (`0`), zero emoji clutter (`SEO-07`).
- Heavy `<code>` badge overload in `line 188` (`11` inline code chips inside one `<td>`), `97ch` desktop prose (`sweepr-editorial.css:329`), `2` sub-12px labels (`11.5px`, `11.8px`), `0` `<img>` screenshots.

### What to Delete / Cut (`vs-avast-cleanup`)
1. **Cut the `14-Day Refund Policy` button (`server/public/vs/avast-cleanup.html:124`)** from hero `.ed-actions` (stale `DISC-01` & redundant negative exit).
2. **Cut 3 of the 4 repeated `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` parentheticals (`lines 119, 133, 215`)** — Retain full spec once in `line 183`.
3. **Cut raw Rust internals (`for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`, `5-signal Recent\*.lnk`) from `lines 163, 168`** — Replace with plain-English safety descriptions.
4. **Cut inline SHA-256 hex & CLI verification commands from `line 188`** — Move into a collapsible `<details>` verification block linking `/release-manifest.json`.

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 hero buttons slow action on `Download Free Cleaner`.
2. **Chunking, Cognitive Load & Working Memory (`lines 119, 168, 188, 215`):** 195-word Quick Verdict and 115-word verification cell exceed scannable limits.
3. **Fitts's Law (`viewport-data.json` mobile):** `24` mobile targets `<44×44px` (`3` `<24×24px`) and primary CTA pushed to `y=1431` (`587px` below mobile fold).
4. **Von Restorff Effect (`lines 121-124`):** Equal-size secondary buttons dilute primary CTA focus.
5. **Pareto Principle (`lines 119-216`):** ~70% boilerplate disclaimers vs 30% Avast-specific pain points (750 MB–1 GB footprint, renewal doubling, `AvastSvc.exe` overhead).
6. **Information Scent (`lines 101-244`):** Missing FAQ on `"How do I cancel Avast Cleanup auto-renewal and switch safely?"` and `"Does SWEEPR conflict with Windows Defender or Avast Antivirus?"`.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=vs_avast_cleanup` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`). Fails to highlight SWEEPR's predictable flat pricing & 1-click portal cancellation against Avast's `~$32.99` -> `~$65.99` renewal trap.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** Hero promises `Zero-Telemetry / Offline Mode` while `attribution.js` (`line 34`) sets 3 persistent 90-day cookies pre-consent.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - **Stale Refund (`DISC-01`):** `line 124` (`14-Day Refund Policy`) and `line 203` (`14-day refund`) contradict `/refund` (`30-day` Annual/Solo/6-Mo/Lifetime, `14-day` Monthly).
  - **Missing SKUs (`DISC-02`):** `line 203` (`£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo`) and inline JS (`lines 279-281`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`)** (cheaper than Avast's year-1 intro `$32.99`!) and **Lifetime v1.x (`£79.99`)**.
- **Schema (`SEO-08`):** `line 29` `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/avast-cleanup.html:115` | `Tired of background RAM monitors and renewal popups from Avast Cleanup? Compare Avast’s subscription add-on against SWEEPR’s 6.76 MB on-demand Rust engine.` | `Tired of Avast Cleanup's 750 MB to 1 GB footprint, tray renewal popups, and year-two price jumps? Compare SWEEPR's 6.76 MB on-demand cleaner with flat renewal pricing.` | Contrasted 6.76 MB and flat renewals directly against Avast's 750 MB to 1 GB install and year-two hikes. | None |
| `server/public/vs/avast-cleanup.html:119` | `Avast Cleanup Premium (part of Gen Digital alongside AVG TuneUp and CCleaner) delivers via a ~1.5–5 MB online stub (~45–60 MB full offline package) that unpacks into a 750 MB–1 GB installed footprint with persistent background services (avastUI.exe, AvastSvc.exe), promotes Sleep Mode cross-sells and registry counters, and jumps sharply on annual renewal. SWEEPR Cleaner is 6.76 MB (7,085,912 B) on disk, runs on-demand with an optional lightweight tray / scheduled cleaning in Zero-Telemetry / Offline Mode (telemetry_enabled: false default) with docs/public-rules-catalog.json, pairs Windows 11 native standby/compressed memory awareness with live Startup Manager RSS/CPU impact scoring instead of placebo RAM boosters, backs eligible cache/temp cleanups with a 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), includes SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) while Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine, installs via winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, or brew install --cask sweepr-cleaner, and covers 5 devices across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> to replace a 750 MB to 1 GB suite and persistent <code class="ed-code">AvastSvc.exe</code> services with a <strong>6.76 MB</strong> on-demand cleaner with zero tray ads, <strong>Zero-Telemetry / Offline Mode</strong>, real Startup Manager impact scoring, unlimited free Temp &amp; Browser Cache cleaning, and <strong>7-Day Undo Quarantine</strong> across 5 devices.</li><li><strong>Keep Avast Cleanup Premium</strong> only if it is already included in an Avast One/Ultimate bundle you plan to keep or you rely on its Sleep Mode suspender on a 4 GB RAM laptop.</li></ul>` | Removed em-dash in verdict bullet and tightened 195-word wall into two scannable bullets. | Preserves `SEO-07` &amp; `SEO-09` conventions |
| `server/public/vs/avast-cleanup.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Flat renewal pricing &middot; Cancel in 1 click &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/vs/avast-cleanup.html:203` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">14-day refund</a>` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean; Pro adds Deep Caches, Duplicates &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">30-day guarantee (14-day Monthly)</a>` | Corrected Solo label from (1 PC) to (1 device) and added Lifetime v1.x and 30-day guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1065` update |
| `server/public/vs/avast-cleanup.html:219` (Missing PAA FAQ block) | `(Missing: no Avast Cleanup-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>How do I switch from Avast Cleanup without losing my renewal control?</summary><p>Cancel Avast Cleanup auto-renewal in your Avast account first, then install SWEEPR (6.76 MB). SWEEPR keeps flat renewal pricing with zero year-two price jumps and 1-click cancellation in your Customer Portal.</p></details><details><summary>Does SWEEPR conflict with Windows Defender or Avast Antivirus?</summary><p>No. SWEEPR is an on-demand storage cleaner with Zero-Telemetry / Offline Mode enabled by default, so it never installs kernel antivirus drivers or background cleanup services.</p></details></section>` | Added Avast-switching PAA FAQ covering auto-renewal exit and AV coexistence. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/avast-cleanup.html:124, 203, 279-281` & `server/src/app.ts:1065` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and add **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/vs/avast-cleanup.html:117-126` — **Pillars B & D / Mobile Fold (`y=1431`)** (`Effort: Medium`, `Impact: High`): Condense the 195-word Quick Verdict `<p>` into 2 short bullets and cut `.ed-actions` to 2 buttons so `Download Free Cleaner` appears above `y=844` on mobile.
- **[P1]** `server/public/vs/avast-cleanup.html:163, 168, 188, 215` — **Pillar B / Redundancy & Jargon** (`Effort: Medium`, `Impact: Medium`): Deduplicate the 4× repeated quarantine budget strings and 3× repeated RAM-booster notes; move Rust internals and SHA-256 verification commands into a `<details>` block.
- **[P2]** `server/public/vs/avast-cleanup.html:29, 219-234` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Add `/screenshot.png`, add Avast-switching FAQ (`FAQPage` JSON-LD), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
