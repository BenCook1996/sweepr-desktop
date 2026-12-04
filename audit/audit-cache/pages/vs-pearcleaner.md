# Page Audit: `/vs/pearcleaner` (`vs-pearcleaner`)

- **Slug:** `vs-pearcleaner`
- **URL:** `https://sweeprcleaner.com/vs/pearcleaner`
- **Source File & Line Range:** `server/public/vs/pearcleaner.html:1-292` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B** | Pillar B: **C** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_pearcleaner` & `/order?plan=annual&utm_source=vs_pearcleaner`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD), `SEO-09` (**Mac Comparison Locks** — `editorial-redesign-audit.test.ts:404-502`: must retain `"Benjamin Cook t/a SWEEPR Cleaner"`, `"When to keep"`, `#switcher-interactive-audit-cta` with `~/Library/Caches` + `/clean/mac/system-data-huge`, `"Safari web companion / TestFlight beta"`, `"Unlimited Temp & Browser Cache Clean"`, `"2–10 GB"`, `"5 GB default"`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, `certutil`/`Get-AuthenticodeSignature`, `shasum`, `codesign`, `spctl`, `/release-manifest.json`, `brew install --cask sweepr-cleaner`, `mdutil`, `lsregister`, `dscacheutil`/`mDNSResponder`, AND **`docs/public-rules-catalog.json`** specifically asserted at `line 474`!), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 124, 203`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=593..639`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=753..799`) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`25` (`4` `<24px`)** | `0` | **No** (`y=1241..1287`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 70-73` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Line 110 pill `"2026 Comparison · Mac App Uninstaller vs Cache Suite"` is 52 raw chars and did not overflow.)
- **Mobile CTA Below Fold:** `Download Free Cleaner` (`line 121`) starts at **`y=1241`** (`397px` below the `844px` mobile fold).
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Smartly positions Pearcleaner (`~6 MB` open-source Swift app uninstaller, `brew install --cask pearcleaner`, `.app` + orphaned `.plist` removal to macOS Trash) as complementary/narrow rather than inferior (`"solves the other 85% of disk bloat—reclaiming 10–65+ GB inside apps you keep installed"`, `lines 115, 119, 132, 215`).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 219-234`) is identical boilerplate shared across Mac pages, and `line 115` (`"here is how the two compare"`) is generic.
- **AI Tells & Stylistic Friction:**
  - High em-dash density (`&mdash;`): `line 115` (`"installed&mdash;backed...support&mdash;here"`), `line 119` (`"bloat&mdash;reclaiming"`), `line 132` (`"System Data)&mdash;not"`), `line 215` (`"helpers&mdash;Spotlight...mDNSResponder)&mdash;while"`).
- **Proof of Work Assessment:**
  - **Strong:** Cites `docs/public-rules-catalog.json` (`SEO-09` required) to prove transparency parity with open-source Pearcleaner (`lines 119, 133, 178, 215`), active cache targets (`ComfyUI`, `Xcode DerivedData`, `Docker`, `Discord`, `Spotify`), and macOS verification commands.
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) showing active cache scanning vs app uninstallation, and no linkable preview of `docs/public-rules-catalog.json` (only plain `<code>` text).
- **Anti-Scareware POV:** Respectful, collaborative tone (`"Pair or upgrade from open-source Mac app removal"`, `line 8`); zero scareware tactics.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Needs Work:** `line 119` (`152` words) pushes `Download Free Cleaner` to `y=1241` on mobile.
2. **Write for Scannability — Fail:** `line 119` (`152` words) and `line 168` (`Binary Architecture & Verification` packing two 64-char SHA-256 digests inline) form dense text bricks.
3. **Use Plain, Everyday Language — Fail:** `line 173` exposes Windows-specific Rust internals (`access_mode(0).share_mode(0)`, `Recent\*.lnk`, `FILE_ATTRIBUTE_REPARSE_POINT`) inside a Mac Pearcleaner comparison.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and outdated (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Repeats `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` verbatim 3 times (`lines 119, 134, 188`) and repeats `(27 Windows / 225, 24 macOS / 114, 20 Linux / 116)` twice (`lines 133, 183`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Pearcleaner is `$0` open-source (`line 204`); hero CTAs (`lines 121-124`) lack microcopy clarifying that SWEEPR's Temp/Browser cache scan & clean is free (`$0`) too.
7. **Eliminate Redundancy — Fail:** `docs/public-rules-catalog.json` repeated 4 times (`lines 119, 133, 178, 215`); `7-Day Undo Quarantine` budget details repeated 3 times; `10–65+ GB` repeated 5 times.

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
- `97ch` desktop prose (`sweepr-editorial.css:329`), `2` sub-12px labels (`11.5px`, `11.8px`), `0` `<img>` tags, and dense inline `<code class="ed-code">` strings in `lines 168, 173`.

### What to Delete / Cut (`vs-pearcleaner`)
1. **Cut the `14-Day Refund Policy` button (`server/public/vs/pearcleaner.html:124`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut 2 of the 3 repeated `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 119, 134`)** — Keep full `"2–10 GB"` / `"5 GB default"` string in `line 188` (`SEO-09` compliant).
3. **Cut Windows-only internals (`Recent\*.lnk`, `FILE_ATTRIBUTE_REPARSE_POINT`, `access_mode(0).share_mode(0)`) from `line 173`** — Summarize Mac safety checks instead.
4. **Cut inline 64-char SHA-256 digests from `line 168`** — Move into a collapsible `<details>` block keeping `shasum`, `codesign`, `spctl`, `certutil`/`Get-AuthenticodeSignature`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, `/release-manifest.json`, and `docs/public-rules-catalog.json` (`SEO-09` compliant).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 hero buttons compete above the table.
2. **Chunking & Cognitive Load (`lines 119, 168, 173`):** 152-word Quick Verdict + dense inline SHA-256 digests slow scanning.
3. **Fitts's Law (`viewport-data.json` mobile):** `25` mobile targets `<44×44px` (`4` `<24×24px`); primary CTA pushed to `y=1241` (`397px` below mobile fold).
4. **Von Restorff Effect (`lines 121-124`):** Equal-height secondary buttons weaken `Download Free Cleaner`.
5. **Information Scent (`lines 101-245`):** Missing Pearcleaner-specific FAQ (`"Can I run SWEEPR alongside Pearcleaner?"`, `"How is SWEEPR's uninstaller different from Pearcleaner?"`).

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=vs_pearcleaner` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`), weakened by mobile CTA below fold (`y=1241`) and missing Solo/Lifetime pricing against `$0` Pearcleaner.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` + open rule catalog claims vs `attribution.js` (`line 34`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 124` (`14-Day Refund Policy`) and `line 203` (`14-day refund`) are stale (`DISC-01`).
  - `line 203` and inline JS (`lines 280-282`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema (`SEO-08`):** `line 29` `SoftwareApplication` omits `"offers"` and `iOS`. Passes all `SEO-09` Mac locks (`editorial-redesign-audit.test.ts:404-502`, including `docs/public-rules-catalog.json`).

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/pearcleaner.html:115` | `Pearcleaner is a fast, open-source Swift app uninstaller for Mac. When you need to reclaim 10–65+ GB of active caches inside apps you actually keep installed—backed by process-lock guardrails, open rule definitions, and Windows PC support—here is how the two compare.` | `Pearcleaner excels at uninstalling Mac apps you want gone. Compare how SWEEPR (7.08 MB Mac DMG, 6.76 MB Windows EXE) reclaims 10 to 65 GB inside active apps you keep, backed by open rules and cross-OS coverage.` | Eliminated double em-dash AI tell and embedded 7.08 MB Mac and 6.76 MB Windows binary proof. | None |
| `server/public/vs/pearcleaner.html:119` | `Pearcleaner is a great free macOS utility (~6 MB) for cleanly deleting an .app bundle along with orphaned .plist preferences. Rather than competing on binary megabytes alone, SWEEPR Cleaner (6.76 MB Windows / 7.08 MB Mac DMG) solves the other 85% of disk bloat—reclaiming 10–65+ GB inside apps you keep installed with active process-lock safety guardrails, finding byte-identical SHA-256 duplicates, running in Zero-Telemetry / Offline Mode (telemetry_enabled: false default) with an open rule catalog in docs/public-rules-catalog.json, protecting Pro cleanups inside 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), offering SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin / Trash), installing via brew install --cask sweepr-cleaner / winget install Sweepr.SweeprCleaner, and supporting 5 devices across macOS, Windows 11/10, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> to clean <strong>10 to 65 GB</strong> inside apps you <em>keep</em> installed (Discord, Chrome, Xcode, ComfyUI) with an auditable rule catalog (<code class="ed-code">docs/public-rules-catalog.json</code>), <strong>Zero-Telemetry / Offline Mode</strong>, <strong>SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean</strong>, SHA-256 duplicates, and <strong>7-Day Undo Quarantine</strong> across 5 devices (macOS, Windows, Android &amp; iOS Safari web companion / TestFlight beta).</li><li><strong>Keep Pearcleaner</strong> if you only use macOS and solely want a $0 open-source drag-and-drop <code class="ed-code">.app</code> uninstaller.</li></ul>` | Condensed 152-word verdict into two scannable bullets preserving docs/public-rules-catalog.json and SEO-09 locks. | Preserves `SEO-09` strings (`docs/public-rules-catalog.json`, `Safari web companion / TestFlight beta`, `Unlimited Temp & Browser Cache Clean`) |
| `server/public/vs/pearcleaner.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; Open rule catalog &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/vs/pearcleaner.html:203` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">14-day refund</a>` | `SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean; Pro adds Deep Caches, Duplicates &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">30-day guarantee (14-day Monthly)</a>` | Added Solo (1 device), Lifetime v1.x, and 30-day guarantee parity while keeping SEO-09 text intact. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1065` update |
| `server/public/vs/pearcleaner.html:219` (Missing PAA FAQ block) | `(Missing: no Pearcleaner-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Can I run SWEEPR Cleaner alongside Pearcleaner?</summary><p>Yes. Pearcleaner removes unwanted apps and leftover .plist files, while SWEEPR cleans 10 to 65 GB of active caches inside apps you keep installed without conflicting background daemons.</p></details><details><summary>How is SWEEPR's uninstaller different from Pearcleaner?</summary><p>Pearcleaner focuses on macOS .app bundles, whereas SWEEPR includes both Mac and Windows batch uninstallation (with UWP/Appx removal), 7-Day Undo Quarantine, and SHA-256 duplicate detection across 5 devices.</p></details></section>` | Added Pearcleaner-specific PAA FAQ clarifying complementary workflow and cross-OS uninstaller scope. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/pearcleaner.html:124, 203, 280-282` & `server/src/app.ts:1065` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and add **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/vs/pearcleaner.html:117-126` — **Pillars B & D / Mobile Fold (`y=1241`)** (`Effort: Medium`, `Impact: High`): Condense the 152-word Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` renders above `y=844` on mobile.
- **[P1]** `server/public/vs/pearcleaner.html:168, 173` — **Pillar B / Jargon & Scannability** (`Effort: Medium`, `Impact: Medium`): Remove Windows-only Rust symbols from the Mac table and move SHA-256 hex into a `<details>` block while keeping all `SEO-09` strings intact.
- **[P2]** `server/public/vs/pearcleaner.html:29, 211-217` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Add `/img/desktop-path-inspection.webp`, add a Pearcleaner FAQ (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
