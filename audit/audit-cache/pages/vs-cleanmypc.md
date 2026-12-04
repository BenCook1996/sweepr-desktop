# Page Audit: `/vs/cleanmypc` (`vs-cleanmypc`)

- **Slug:** `vs-cleanmypc`
- **URL:** `https://sweeprcleaner.com/vs/cleanmypc`
- **Source File & Line Range:** `server/public/vs/cleanmypc.html:1-304` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B** | Pillar B: **C-** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_cleanmypc` & `/order?plan=annual&utm_source=vs_cleanmypc`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD), `SEO-09` (`#switcher-interactive-audit-cta`), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund copy at `lines 125, 212`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=660..706`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=823..869` partial) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`29` (`6` `<24px`)** | `0` | **No** (`y=1510..1556`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 71-74` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Line 111 pill `"2026 Comparison · Active vs Discontinued"` is 40 chars and did not overflow.)
- **Mobile CTA Below Fold:** `Download Free Cleaner` (`line 122`) sits at **`y=1510`** (`666px` below the `844px` mobile fold) and is slightly clipped at tablet (`y=823..869`).
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Very accurate and respectful treatment of MacPaw CleanMyPC: correctly notes MacPaw has zero Gen Digital/Avast affiliation (`line 120`), paused feature work in late 2021, officially sunsetted CleanMyPC on **April 22, 2025** (`lines 8, 116, 120, 163, 223`), converted existing subscriptions to legacy lifetime access (`lines 120, 141, 213`), and shared CleanMyPC's signature features (`Complete Uninstaller`, `Hibernation` toggle, `Autorun`, `Secure Erase`, `~22–23 MB` legacy `.exe`).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 232-247`) is verbatim boilerplate; hero CTAs (`lines 122-123`) lack CleanMyPC-specific migration scent.
- **AI Tells & Stylistic Friction:**
  - Heavy em-dash clusters: `line 197` (`"wiping — Microsoft"`), `line 223` (`"CleanMyMac—which...macOS—CleanMyPC"`), `line 224` (`"paths—including...unexpectedly—plus"`).
  - `line 116` (`45`-word lead) and `line 120` (`192`-word Quick Verdict `<p>`) read like concatenated release notes.
- **Proof of Work Assessment:**
  - **Strong:** Highlights SWEEPR's parity with CleanMyPC's beloved Hibernation toggle (`hiberfil.sys` size + `powercfg /hibernate on|off` **with explicit Fast Startup caveat**, `lines 120, 133, 192, 224`), Windows 11 Build 26200 / 25H2 verification (`lines 8, 116, 120, 182`), Edge WebView2 runtimes, and `7-Day Undo Quarantine`.
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) showing SWEEPR's clean editorial desktop interface (which is the #1 visual reason CleanMyPC users liked MacPaw over CCleaner!).
- **Anti-Scareware POV:** Appropriately differentiates CleanMyPC (`"no Gen Digital or browser-bar bundling"`, `line 178`) from scareware suites while criticizing frozen legacy registry cleaners (`line 197`).

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Fail:** `line 116` (`45` words) + `line 120` (`192` words) push `Download Free Cleaner` to `y=1510` on mobile and clip its bottom edge on tablet (`y=823..869`).
2. **Write for Scannability — Fail:** `line 120` (192 words) and `line 202` (118-word `Privacy, CLI & Verification Trust` cell) are dense text blocks.
3. **Use Plain, Everyday Language — Fail:** `lines 167, 172` expose Rust symbols (`for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`, `access_mode(0).share_mode(0)`) ahead of plain user benefits.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 125`) is passive and stale (`DISC-01`).
5. **Focus on User Outcomes, Not Features — Needs Work:** `line 167` leads with `Rayon parallel rule walker` instead of "Actively patched for Windows 11 25H2 & WebView2 bloat".
6. **Practice Progressive Disclosure — Fail:** Full `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` parenthetical is duplicated 4 times (`lines 120, 134, 187, 224`).
7. **Provide Helpful Microcopy at Friction Points — Needs Work:** Existing CleanMyPC users received *legacy lifetime* conversions in 2025 (`line 120`), yet `lines 122-125` give zero microcopy noting SWEEPR also offers a **Lifetime v1.x (`£79.99`)** option (`DISC-02`)!
8. **Eliminate Redundancy — Fail:** `hiberfil.sys` + `powercfg /hibernate on|off` + Fast Startup caveat repeated 3 times (`lines 120, 133, 192, 224` — 4 times!); `April 22, 2025` sunset repeated 4 times (`lines 116, 120, 163, 223`).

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
- `line 202` table cell packs 11 `<code class="ed-code">` pills; `97ch` desktop prose (`sweepr-editorial.css:329`); `2` sub-12px labels (`11.5px`, `11.8px`); `0` `<img>` screenshots (missing a huge opportunity to prove visual polish to aesthetic-minded MacPaw switchers).

### What to Delete / Cut (`vs-cleanmypc`)
1. **Cut the `14-Day Refund Policy` button (`server/public/vs/cleanmypc.html:125`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut 3 of the 4 repeated `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 120, 134, 224`)** — Keep full spec once in `line 187`.
3. **Cut duplicate `powercfg /hibernate on|off` + Fast Startup caveat from `line 120` & `line 133`** — Keep full command + caveat in `line 192` and `line 224`.
4. **Cut Rust internals (`for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`) from `lines 167, 172`** and inline SHA-256 hex from `line 202` (move to `<details>` verification block).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 121-126`):** 4 hero buttons compete above the table.
2. **Chunking, Cognitive Load & Working Memory (`lines 120, 167, 172, 202`):** 192-word Quick Verdict + 118-word verification cell overwhelm scanning.
3. **Fitts's Law (`viewport-data.json` mobile):** `29` mobile targets `<44×44px` (`6` `<24×24px`); primary CTA pushed to `y=1510` (mobile) and partially clipped at `y=823..869` (tablet).
4. **Von Restorff Effect (`lines 122-125`):** Equal-height secondary buttons dilute `Download Free Cleaner`.
5. **Mental Model (`lines 211-213`):** CleanMyPC converted users to lifetime licenses in 2025, yet SWEEPR's Pricing row (`line 212`) hides SWEEPR's **Lifetime v1.x (`£79.99`)** SKU (`DISC-02`)!
6. **Information Scent (`lines 101-257`):** Missing FAQ answering `"Should I uninstall CleanMyPC before installing SWEEPR?"` and `"Can I get a one-time Lifetime license like CleanMyPC?"`.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=vs_cleanmypc` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 122-123`). Strong Mac+Windows household angle (`line 228`), undermined by hidden Lifetime/Solo pricing (`DISC-02`) and `y=1510` mobile CTA.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 35`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - **Stale Refund (`DISC-01`):** `line 125` (`14-Day Refund Policy`) and `line 212` (`14-day refund`) contradict `/refund` (`30-day` Annual/Solo/6-Mo/Lifetime, `14-day` Monthly).
  - **Missing SKUs (`DISC-02`):** `line 212` and inline JS (`lines 292-294`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)**—the single best conversion hook for CleanMyPC legacy lifetime users!
- **Schema (`SEO-08`):** `line 30` `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/cleanmypc.html:116` | `MacPaw officially sunsetted CleanMyPC on April 22, 2025. Here is how its legacy Windows build compares against SWEEPR Cleaner on Windows 11 (verified on Build 26200 / 25H2) support, 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default), and multi-device value in 2026.` | `MacPaw sunsetted CleanMyPC in April 2025. Compare SWEEPR's actively updated Windows 11 cleaner (6.76 MB, 7-Day Undo Quarantine, one-time Lifetime option) against your frozen CleanMyPC install.` | Tied April 2025 CleanMyPC sunset to SWEEPR's 6.76 MB Windows 11 build and Lifetime option. | None |
| `server/public/vs/cleanmypc.html:120` | `CleanMyPC was developed by MacPaw (an independent macOS/Windows software maker with zero Gen Digital or Avast affiliation) as a ~22–23 MB Windows utility, but MacPaw officially discontinued CleanMyPC on April 22, 2025, converting existing subscriptions to legacy lifetime access with no ongoing Windows 11 compatibility updates. SWEEPR Cleaner is an actively maintained 6.76 MB (7,085,912 B) native Rust utility built for Windows 11 (verified on Build 26200 / 25H2) in Zero-Telemetry / Offline Mode (telemetry_enabled: false default) with open rules in docs/public-rules-catalog.json, adds a 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), 1-click Windows Hibernation toggle (hiberfil.sys size + powercfg /hibernate on|off with Fast Startup caveat), and modern GPU/gaming/AI cache rules, includes SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) while Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine, installs via winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, or brew install --cask sweepr-cleaner, and covers 5 devices across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> for active Windows 11 (Build 26200 / 25H2) maintenance in a <strong>6.76 MB</strong> native Rust build, keeping CleanMyPC's calm design and Hibernation toggle while adding <strong>7-Day Undo Quarantine</strong>, <strong>Zero-Telemetry / Offline Mode</strong>, unlimited free Temp &amp; Browser cleaning, and 5-device Mac + Windows + mobile licensing (plus a one-time Lifetime v1.x option).</li><li><strong>Keep CleanMyPC</strong> only on an older Windows 10 PC where your converted lifetime build still runs basic temp sweeps and you accept zero future OS updates.</li></ul>` | Replaced em-dash with comma clause and tightened 192-word wall into two scannable bullets. | Preserves `SEO-07` &amp; `SEO-09` conventions |
| `server/public/vs/cleanmypc.html:125` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; One-time Lifetime v1.x available &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` &amp; `DISC-02` |
| `server/public/vs/cleanmypc.html:212` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">14-day refund</a>` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean; Pro unlocks Deep Caches, Duplicates &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">30-day guarantee (14-day Monthly)</a>` | Corrected Solo label from (1 PC) to (1 device) and surfaced Lifetime v1.x and 30-day guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1065` update |
| `server/public/vs/cleanmypc.html:232` (Missing PAA FAQ block) | `(Missing: no CleanMyPC-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Should I uninstall CleanMyPC before installing SWEEPR?</summary><p>Yes. Since CleanMyPC was sunsetted in April 2025, removing it first avoids duplicate scheduled tasks while SWEEPR (6.76 MB) handles Windows 11 Build 26200 caches, Hibernation toggle, and batch app uninstallation.</p></details><details><summary>Can I get a one-time Lifetime license like CleanMyPC?</summary><p>Yes. SWEEPR offers a one-time Lifetime v1.x license (£79.99 / $99.99 for 5 devices) alongside Solo (1 device), Annual, 6-Month, and Monthly plans, backed by our 30-day guarantee (14-day Monthly).</p></details></section>` | Added CleanMyPC migration PAA FAQ addressing sunsetted lifetime users. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/cleanmypc.html:125, 212, 292-294` & `server/src/app.ts:1065` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and surface **Lifetime v1.x (`£79.99`)** + **Solo Annual (`£29.99/yr`)** in pricing cell, JS, and `app.ts:1065`.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/vs/cleanmypc.html:116, 118-127` — **Pillars B & D / Mobile & Tablet Fold** (`Effort: Medium`, `Impact: High`): Trim the 45-word lead + 192-word Quick Verdict `<p>` to 2 crisp bullets and 2 hero buttons so `Download Free Cleaner` clears both the `768×1024` tablet fold (`y < 844`) and `390×844` mobile fold (`y=1510` currently).
- **[P1]** `server/public/vs/cleanmypc.html:167, 172, 202, 224` — **Pillar B / Redundancy & Jargon** (`Effort: Medium`, `Impact: Medium`): Deduplicate the 4× repeated quarantine & hibernation command caveats and move Rust internals + SHA-256 hex into a `<details>` verification block.
- **[P2]** `server/public/vs/cleanmypc.html:30, 220-231` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Add `/screenshot.png` to appeal to MacPaw's design-focused audience, add CleanMyPC migration FAQ (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
