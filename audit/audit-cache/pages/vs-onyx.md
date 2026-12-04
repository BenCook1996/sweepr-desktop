# Page Audit: `/vs/onyx` (`vs-onyx`)

- **Slug:** `vs-onyx`
- **URL:** `https://sweeprcleaner.com/vs/onyx`
- **Source File & Line Range:** `server/public/vs/onyx.html:1-286` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B** | Pillar B: **C** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_onyx` & `/order?plan=annual&utm_source=vs_onyx`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD), `SEO-09` (**Mac Comparison Locks** — `editorial-redesign-audit.test.ts:404-502`: must retain `"Benjamin Cook t/a SWEEPR Cleaner"`, `"When to keep"`, `#switcher-interactive-audit-cta` with `~/Library/Caches` + `/clean/mac/system-data-huge`, `"Safari web companion / TestFlight beta"`, `"Unlimited Temp & Browser Cache Clean"`, `"2–10 GB"`, `"5 GB default"`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, `certutil`/`Get-AuthenticodeSignature`, `shasum`, `codesign`, `spctl`, `/release-manifest.json`, `brew install --cask sweepr-cleaner`, `mdutil`, `lsregister`, `dscacheutil`/`mDNSResponder`), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 124, 197`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=569..615`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=722..768`) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`28` (`8` `<24px`)** | `0` | **No** (`y=1159..1205`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 70-73` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Line 110 pill `"2026 macOS & Cross-Platform Comparison"` is 42 raw chars and did not overflow.)
- **Mobile CTA Below Fold:** `Download Free Cleaner` (`line 121`) sits at **`y=1159`** (`315px` below the `844px` mobile fold).
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Very credible comparison against Titanium Software's OnyX: accurately calls out OnyX's OS-version-locked DMG downloads (one build per macOS version), blind maintenance script checkboxes with zero GB previews, app closures + forced system reboots, hidden Finder/Dock/Safari UI defaults, and closed-source freeware status.
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 213-228`) uses the exact generic Mac boilerplate shared with `vs/cleanmymac`, `vs/daisydisk`, and `vs/pearcleaner`, and `<title>`/`og:title`/`twitter:title` (`lines 7, 20, 25`) use an AI em-dash (`SWEEPR vs OnyX (2026) — Visual Mac Cleanup & 7-Day Rollback`).
- **AI Tells & Stylistic Friction:**
  - Em-dashes in `<title>` (`line 7`), `og:title` (`line 20`), `twitter:title` (`line 25`), `line 172` (`"No &mdash; cleans"`), and `line 208` (`"rules&mdash;including"`).
- **Proof of Work Assessment:**
  - **Strong:** Maps SWEEPR's local macOS helpers directly to OnyX's core maintenance jobs (`mdutil` Spotlight reindex, `lsregister` LaunchServices refresh, `dscacheutil`/`mDNSResponder` DNS flush) without forced restarts (`lines 119, 177, 208`), plus exact byte counts (`7,420,734` B DMG / `7,085,912` B EXE) and CLI verification.
  - **Missing:** Zero screenshots (`0` `<img>` tags) showing pre-scan GB totals & safety verdicts (which is the #1 contrast against OnyX's blind checkboxes!).
- **Anti-Scareware POV:** Appropriately positions OnyX as a trusted freeware power tool rather than scareware (`lines 115, 141`), focusing on visual visibility, no-reboot ergonomics, and rollback safety.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Needs Work:** `line 119` (`142` words) sits ahead of `Download Free Cleaner`, pushing the mobile CTA to `y=1159`.
2. **Write for Scannability — Fail:** `line 119` (`142` words), `line 167` (`Rust Safety & Lockbox Engine`), and `line 187` (`Privacy & Trust` with both Windows and macOS 64-char SHA-256 strings inline) form dense text blocks.
3. **Use Plain, Everyday Language — Fail:** `line 167` dumps Windows-specific symbols (`access_mode(0).share_mode(0)`, `Recent\*.lnk`, `FILE_ATTRIBUTE_REPARSE_POINT`, `ext4.vhdx`) inside a macOS OnyX comparison table.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and factually wrong (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** `lines 119, 133, 182` duplicate the full `7-Day Undo Quarantine (2–10 GB disk budget, 5 GB default...)` parenthetical 3 times, and `lines 119, 177, 208` repeat the exact `mdutil`/`lsregister`/`dscacheutil` triad 3 times.
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Lacks `$0 Free Tier` vs `$0 OnyX` clarification directly under `Download Free Cleaner` (`line 121`).
7. **Eliminate Redundancy — Fail:** Three verbatim repetitions of `mdutil`/`lsregister`/`dscacheutil`, three repetitions of `24 macOS rules / 114 patterns` (`lines 132, 162, 208`), and three repetitions of `7-Day Undo Quarantine` budget details.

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

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast fails (`0`), zero emoji clutter (`SEO-07`).
- `97ch` desktop prose (`sweepr-editorial.css:329`), `2` sub-12px labels (`11.5px`, `11.8px`), `0` `<img>` screenshots (missing pre-scan GB UI proof!), cluttered inline `<code>` tags in `lines 167, 187`.

### What to Delete / Cut (`vs-onyx`)
1. **Cut the `14-Day Refund Policy` button (`server/public/vs/onyx.html:124`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut 2 of the 3 repeated `7-Day Undo Quarantine (2–10 GB disk budget...)` parentheticals (`lines 119, 133`)** — Retain full `"2–10 GB"` / `"5 GB default"` copy in `line 182` (`SEO-09` compliant).
3. **Cut Windows-only internals (`Recent\*.lnk`, `FILE_ATTRIBUTE_REPARSE_POINT`, `access_mode(0).share_mode(0)`) from `line 167`** — Keep focus on macOS safety guardrails.
4. **Cut inline 64-char SHA-256 hex strings from `line 187`** — Keep `shasum`, `codesign`, `spctl`, `certutil`/`Get-AuthenticodeSignature`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, and `/release-manifest.json` in a compact `<details>` verification drawer (`SEO-09` safe).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 hero buttons compete above the table.
2. **Chunking & Cognitive Load (`lines 119, 167, 187`):** 142-word Quick Verdict + dense SHA-256/Rust table cells overload working memory.
3. **Fitts's Law (`viewport-data.json` mobile):** `28` mobile targets `<44×44px` (`8` `<24×24px`); primary CTA pushed to `y=1159` (`315px` below mobile fold).
4. **Visibility of System Status (Missing Visual Proof):** Pitching "Pre-Scan Storage Preview" vs "Blind batch checkboxes" with zero screenshot (`0` `<img>` tags) misses visual confirmation.
5. **Information Scent (`lines 101-239`):** Missing OnyX-specific FAQ (`"Does SWEEPR tweak hidden Finder/Dock settings like OnyX?"`, `"Does SWEEPR require disabling SIP or rebooting?"`).

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=vs_onyx` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`). Weakened by mobile CTA below fold (`y=1159`) and missing Solo/Lifetime SKUs against `$0` OnyX.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 34`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 124` (`14-Day Refund Policy`) and `line 197` (`14-day refund`) are stale (`DISC-01`).
  - `line 197` and inline JS (`lines 274-276`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema (`SEO-08`):** `line 29` `SoftwareApplication` omits `"offers"` and `iOS`. Passes all `SEO-09` Mac locks (`editorial-redesign-audit.test.ts:404-502`).

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/onyx.html:7, 20, 25` | `SWEEPR vs OnyX (2026) — Visual Mac Cleanup &amp; 7-Day Rollback` | `SWEEPR vs OnyX (2026): Visual Mac Cleanup &amp; 7-Day Undo` | Replaced title em-dash with colon cleanly across `<title>` and OG tags. | None |
| `server/public/vs/onyx.html:115` | `OnyX by Titanium Software is a trusted macOS maintenance freeware utility, but its blind batch checkboxes, forced restarts, and OS-version-locked binaries leave most users guessing what is eating 50 GB of SSD space.` | `OnyX is a trusted macOS maintenance utility, yet its blind checkboxes, forced restarts, and OS-version-locked builds hide what is eating 50 GB. Compare SWEEPR's pre-scan GB previews and 7-Day Undo.` | Contrasted OnyX blind checkboxes and restarts against pre-scan GB previews and 7-Day Undo. | None |
| `server/public/vs/onyx.html:119` | `OnyX is a $0 macOS-only power tool built around separate OS-version downloads, blind maintenance checkboxes without gigabyte previews, app closures, and forced reboots. SWEEPR Cleaner reclaims 10–65 GB visually with pre-scan GB totals and automated safety guardrails: SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin / Trash); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits). It also runs in Zero-Telemetry / Offline Mode by default (telemetry_enabled: false), provides local macOS Spotlight (mdutil), LaunchServices (lsregister), and DNS flush (dscacheutil/mDNSResponder) helpers, installs via brew install --cask sweepr-cleaner or winget install Sweepr.SweeprCleaner, and covers 5 devices across macOS, Windows 11/10, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> to see exact GB totals before cleaning, run Spotlight (<code class="ed-code">mdutil</code>), LaunchServices (<code class="ed-code">lsregister</code>), and DNS (<code class="ed-code">dscacheutil</code>) helpers without forced reboots, get <strong>SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean</strong>, and protect Pro cleans with <strong>7-Day Undo Quarantine</strong> across 5 devices (macOS, Windows 11/10, Android &amp; iOS Safari web companion / TestFlight beta).</li><li><strong>Keep OnyX</strong> if you want $0 macOS-only scripts to toggle hidden Finder/Dock defaults and accept forced restarts with no undo vault.</li></ul>` | Condensed 142-word verdict into two scannable bullets preserving mdutil, lsregister, dscacheutil, and SEO-09 locks. | Preserves `SEO-09` strings (`mdutil`, `lsregister`, `dscacheutil`, `Safari web companion / TestFlight beta`, `Unlimited Temp & Browser Cache Clean`) |
| `server/public/vs/onyx.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; No forced reboots &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/vs/onyx.html:197` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin / Trash); <a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> for Pro (<a href="/refund" ...>14-day refund</a>)` | `SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin / Trash); <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 Mac/PC), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> for Pro (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Added Solo (1 Mac/PC), Lifetime v1.x, and 30-day guarantee parity while keeping SEO-09 strings intact. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1065` update |
| `server/public/vs/onyx.html:213` (Missing PAA FAQ block) | `(Missing: no OnyX-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Does SWEEPR require disabling SIP or rebooting like OnyX?</summary><p>No. SWEEPR runs standard user-space macOS cleanup and Spotlight (mdutil), LaunchServices (lsregister), and DNS (dscacheutil) maintenance without disabling System Integrity Protection or forcing system reboots.</p></details><details><summary>Does SWEEPR tweak hidden Finder or Dock defaults?</summary><p>No. Unlike OnyX, SWEEPR focuses exclusively on reclaiming 10 to 65 GB of app, shader, and system caches with pre-scan previews and 7-Day Undo Quarantine rather than altering hidden macOS preferences.</p></details></section>` | Added OnyX-specific PAA FAQ covering SIP, reboots, and preference scope. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/onyx.html:124, 197, 274-276` & `server/src/app.ts:1065` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Replace stale `14-day` refund links and add **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/vs/onyx.html:117-126` — **Pillars B & D / Mobile Fold (`y=1159`)** (`Effort: Medium`, `Impact: High`): Condense Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` appears above `y=844` on mobile.
- **[P1]** `server/public/vs/onyx.html:167, 187` — **Pillar B / Jargon & Scannability** (`Effort: Medium`, `Impact: Medium`): Remove Windows-specific Rust symbols from the Mac table and move SHA-256 hex into a `<details>` block (`SEO-09` safe).
- **[P2]** `server/public/vs/onyx.html:29, 147-211` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Embed `/img/desktop-smart-scan.webp` to prove pre-scan GB previews visually, add an OnyX FAQ (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
