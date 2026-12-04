# Page Audit: `clean-item-guide` (`/clean/:category/:slug`)

## Header Metadata
- **Slug**: `clean-item-guide`
- **URL / Trigger**: `GET /clean/:category/:slug` (380 guides total: **69 indexable**, **311 `noindex, follow`**; 1,064 redirects in `pseo-redirects.json`)
- **Source File & Line Range**: `server/src/pseo.ts:1559-2108` + full dataset `server/src/data/clean-items.json` (mounted at `server/src/app.ts:1189-1257`)
- **Layout System**: Editorial Shell (`ui-shell.ts` + `sweepr-editorial.css`)
- **Strict Page Grade**: **C** (Strong template architecture with Quick Verdict Box, `safety.rs` inline checker, and real `labMeasurement`/proof images on flagship guides—but dragged down by stale `14-day` refund links in the template, `82.6%` of indexed guides missing visual proof, `47.8%` of indexed guides under 75 words, 4 orphaned `CUSTOM_GSC_TITLES` keys, `+18px` mobile header overflow, and no above-the-fold CTA on `390px` mobile.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **C**
  - **Pillar B (Content & UX Writing)**: **C**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C**
- **Protected Registry IDs**: `SEO-01`, `SEO-02` (69 curated indexable guides, >=4 inbound links), `SEO-03` (14 locked CTR `<title>` + meta descriptions), `SEO-04` (`rel="nofollow"` on `/download?...` and `/order`), `SEO-05` (`noindex, follow` on 311 pruned items), `SEO-07` (Editorial Shell, k-anonymity `n>=30`), `SEO-08` (**NO `HowTo` or `FAQPage` JSON-LD** — uses `TechArticle` + `BreadcrumbList`), `SEO-10` (`#subfolders-breakdown-table`, never claim Windows captures/24H2 on Mac/iOS/Android guides).

---

## Full 380-Item `clean-items.json` Programmatic Audit (Zero Sampling)
Executed directly via Node.js against all **380** entries in `server/src/data/clean-items.json` and `server/public/img/proof/`:
- **Catalog Split**: **380** total (`app`: 286, `folder`: 91, `mac`: 1, `ios`: 1, `android`: 1; `platform`: `windows` 377, `mac` 1, `ios` 1, `android` 1). **69** indexed (`!noindex && !mergedIntoSlug`), **311** noindexed (`X-Robots-Tag: noindex, follow` + `<meta name="robots" content="noindex, follow">`). `safeToDelete: true` = 368; `false` = 12. `mergedItems` = 0; `pseo-redirects.json` = 1,064 entries.
- **14-Day Staleness**:
  - In `clean-items.json`: **0** hits (`0 / 380`).
  - **CRITICAL IN TEMPLATE**: `server/src/pseo.ts:1912` (`"14-day money-back guarantee"`) and `server/src/pseo.ts:2088` (`"14-day refund guarantee"`) inject stale 14-day copy onto **ALL 380 rendered pages**!
- **AI Clichés & Em-Dashes (`clean-items.json`)**:
  - Cliché regex hits: **1** item — `unity-editor-package-manager-cache` (**indexed**) uses `"seamlessly"` in `customFaqs[0].a` (`"re-downloaded seamlessly when opened"`). Zero hits for `delve`, `elevate`, `game-changer`, `unleash`, `supercharge`, `cutting-edge`, `revolutionize`, `say goodbye to`, `Not just X, it's Y`.
  - Em-dashes (`—`): Present in **380 / 380** items (**534** total occurrences across `clean-items.json`, plus template `pseo.ts:1602, 1625, 1970, 2088`).
- **Windows-Only Claims on Mac / iOS / Android Items**:
  - `system-data-huge` (`mac`): **Clean** (0 Windows claims).
  - `other-storage-full` (`android`): **Clean** (0 Windows claims).
  - `iphone-system-data-full` (`ios`): Contains 1 valid contextual mention (`"Plug your iPhone into a Mac (Finder) or Windows PC (Apple Devices / iTunes)"` in `manualSteps[3]`), NOT a false Windows 24H2/disk-capture claim; `renderPseoPage` properly branches `isWindows` (`1611, 1703, 1774, 1873, 1968, 2094`) so Mac/iOS/Android guides omit the Windows PowerShell snippet, Windows inline checker, and Windows 11 Snapshot header.
- **Missing Proof Assets (`server/public/img/proof/` & `labMeasurement`)**:
  - Proof images on disk: **13** total (`12` on indexed guides + `1` orphaned on a **noindexed** guide: `cargo-registry-cache-proof.webp`).
  - **57 / 69 (82.6%) indexed guides have ZERO `proofImage`** (including high-value targets like `discord-cache`, `spotify-cache`, `steam-depotcache`, `nvidia-dxcache`, `windows-old`, `docker-desktop-ext4-disk`, `adobe-premiere-media-cache`, `system-data-huge`, `iphone-system-data-full`, `other-storage-full`).
  - `labMeasurement`: Only **5 / 380** items (`chrome-service-worker-cache`, `appdata-temp`, `edge-browser-cache`, `vscode-cacheddata`, `npm-cache`).
  - `shellCommand`: **26 / 380** custom (`354` fall back to generic `buildPowerShellInspectionSnippet()` on Windows).
  - `subLocations`: Missing on **281 / 380** items (fall back to generic 2-row `buildSubLocationsForItem` at `pseo.ts:688-702`).
  - `warning` & `whenNotToDelete`: **346 / 380** items lack BOTH `warning` and `whenNotToDelete` (including **42 / 69** indexed guides such as `discord-cache`, `spotify-cache`, `steam-shader-cache`, `adobe-premiere-media-cache`, `comfyui-temp-output-cache`, `software-distribution-download`), causing the `"When not to delete:"` callout in the Direct Answer box (`1884-1888`) to vanish silently!
- **Thin & Duplicate Content Audit**:
  - Exact duplicate `whatIsIt` / `whatHappens` / `manualSteps`: **0** (zero verbatim duplicates across all 380 items).
  - Thin content (`<75` combined prose+steps words): **203 / 380 (53.4%)** items are under 75 words (median = `66` words; minimum = `30` words on `qbittorrent-itunes-logs`; **33 / 69 (47.8%)** of **indexed** guides are under 75 words, e.g. `brave-browser-cache` 48w, `creative-cloud-installer-cache` 49w, `vortex-mod-downloads` 49w, `vscode-cacheddata` 53w, `nvidia-glcache` 54w, `zoom-data-cache` 54w).
  - `<3` `manualSteps`: **63** noindexed items have only `2` manual steps (violating the `programmatic-seo` skill's 3–5 step rule; 0 indexed items have `<3`).
- **Orphaned `CUSTOM_GSC_TITLES` Keys (`pseo.ts:235-284`)**:
  - **4 keys** in `CUSTOM_GSC_TITLES` do not match any slug in `clean-items.json`: `'adobe-media-cache'` (actual: `adobe-premiere-media-cache`), `'pip-cache'` (actual: `pip-http-wheels-cache`), `'delivery-optimization'` (actual: `delivery-optimization-cache`), `'chrome-gpu-shader-cache'` (actual: `chrome-service-worker-cache`). Those 4 indexed guides silently fall back to generic `buildPseoTitle()` instead of their intended CTR titles!

---

## Viewport & Technical Audit
Measured across 5 rendered guides (`/clean/app/discord-cache`, `/clean/folder/winsxs`, `/clean/mac/system-data-huge`, `/clean/ios/iphone-system-data-full`, `/clean/android/other-storage-full`):
- **Horizontal Overflow**: Desktop `0px`, Tablet `0px`, Mobile (`390px`) **`+18px`** (`div.header-controls` / `button#siteMobileMenuBtn` `r=408px`).
- **Tap Targets (`390px`)**: **`29–30` targets `<44×44px`** (`7–9` `<24×24px`), including breadcrumb links (`20px` tall), `GitHub` author link (`17px` tall), `"14-day money-back guarantee"` (`17px` tall), `"Compare Free vs. Pro pricing"` (`38px`), and `"Open full batch checker →"` (`21px`).
- **Above-the-Fold CTA**: Desktop & Tablet `Y`, Mobile (`390px`) **`N` on 4 of 5 tested guides** (`winsxs` `y=943`, `system-data-huge` `y=1054`, `iphone-system-data-full` `y=996`, `other-storage-full` `y=1024`) because the breadcrumb + `<h1>` + metadata + Direct Answer + Path + Caution box push `.ed-actions` below `844px`.
- **Typography**: Max prose `71ch` (`703px`) desktop — good! Min font size `11.5px` (`7–12` nodes `<12px`: `div#quick-verdict-heading` `11.8px`, `.ed-table` extension tags `11.5px`, related card status pills `11.5px`).
- **Contrast**: `0` WCAG AA failures.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**:
  - *Direct Answer Box (`pseo.ts:1878-1914`)*: **Passes** on items with `directAnswer` and `whenNotToDelete`, **Fails/Generic** on the 346 items missing `whenNotToDelete`/`warning` where `directAnswerHtml` falls back to `"Yes—it is safe to delete ${item.name} at ${item.path} to reclaim ${item.avgSpace}. ${item.whatHappens}"` (`1602-1603`).
  - *Bottom CTA (`pseo.ts:2085-2099`)*: **Passes** on Proof of Work (7-Day Undo Quarantine 2–10 GB budget, 5 GB default, O(1) move, Recycle Bin fallback), though the paragraph is 108 words of dense legal-style caveats.
- **Missing Proof of Work**: 57/69 indexed guides lack a `proofImage` snapshot, 64/69 lack `labMeasurement`, and `cargo-registry-cache-proof.webp` sits unused on a noindexed page.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Direct Answer box sits immediately under `<h1>` (`1878`) |
| 2 | Write for Scannability | **Needs Work** | `pseo.ts:2088` is a 108-word wall of text; 33/69 indexed guides have `<75` words total |
| 3 | Plain, Everyday Language | **Needs Work** | `unity-editor-package-manager-cache` uses `"seamlessly"` (`clean-items.json`); `"Same-volume O(1) move"` (`2088`) is CS jargon for non-dev users |
| 4 | Action-Oriented Labels | **Pass** | `"Download Free Scan"`, `"Verify Path Safety"`, `"Unlock 5-Device Pro"` |
| 5 | Focus on User Outcomes | **Pass** | Leads with safe space reclaimed and preserved data |
| 6 | Progressive Disclosure | **Needs Work** | `2088` puts full Quarantine technical spec inline instead of linking `/trust` |
| 7 | Helpful Microcopy at Friction | **Needs Work** | Inline path widget (`1795-1832`) silently swallows fetch errors (`.catch()` resets button with zero error message!) |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | `pseo.ts:1912` & `2088` state `"14-day money-back guarantee"` / `"14-day refund guarantee"` vs `refund.html` 30-day policy |
| 9 | Write Conversationally | **Pass** | Direct second-person troubleshooting steps |
| 10 | Eliminate Redundancy | **Needs Work** | Both top Verdict Box (`1904-1913`) and bottom CTA (`2085-2099`) repeat Free vs Pro + refund links nearly verbatim |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: High signal-to-noise Editorial Shell, semantic `.ed-status-safe` / `.ed-status-caution` pills without emojis, monospace paths, clean ordered step circles.
- **Defects**: `+18px` mobile header overflow, `11.5px` mono extension/badge text, missing `"When not to delete"` caution boxes on 42 indexed items, and missing visual proof on 57/69 indexed guides.

### What to Delete / Cut
1. **Stale `14-day` refund strings (`pseo.ts:1912`, `2088`)**: Cut `"14-day money-back guarantee"` and `"14-day refund guarantee"`; replace with `"30-day guarantee (14-day Monthly)"`.
2. **4 Dead/Mismatched `CUSTOM_GSC_TITLES` keys (`pseo.ts:254, 262, 263, 272`)**: Cut or remap `'adobe-media-cache'`, `'pip-cache'`, `'delivery-optimization'`, `'chrome-gpu-shader-cache'` to their real slugs (`adobe-premiere-media-cache`, `pip-http-wheels-cache`, `delivery-optimization-cache`, `chrome-service-worker-cache`) — *check `SEO-03` before altering any title values*.
3. **AI cliché in `clean-items.json`**: Cut `"seamlessly"` in `unity-editor-package-manager-cache` (`customFaqs[0].a`).
4. **CS jargon in user-facing bottom CTA (`pseo.ts:2088`)**: Cut `"same-volume O(1) move"` -> replace with `"instant local move (no file copying)"`.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Fitts's Law (`Fail`)**: `29–30` mobile tap targets `<44px` (`GitHub` `17px`, `14-day money-back guarantee` `17px`, breadcrumb links `20px`) + `+18px` header overflow.
- **Hick's Law / Mobile Fold (`Needs Work`)**: On `390px` mobile, long `whenNotToDelete` + `ed-path-box` pushes `.ed-actions` below the fold (`y=943..1054`).
- **Visibility of System Status & Error Prevention (`Fail`)**: Inline path checker (`pseo.ts:1826-1829`) silently ignores network/API errors (`catch` resets button without showing an error in `#inlineSafeCheckResult`).
- **Peak-End Rule / Trust (`Needs Work`)**: 42 indexed guides omit `"When not to delete"`, reducing perceived safety differentiation vs generic cleaners.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DISC-01**: Template lines `1912` and `2088` contradict `refund.html` across all 380 guides.
- **Note on `SEO-08`**: `pseo.ts:1654-1698` correctly emits `TechArticle` + `BreadcrumbList` + `Person` + `Organization` and **omits** `HowTo` and `FAQPage` JSON-LD (compliant with `SEO-08`).
- **Note on `SEO-07`**: `renderPseoPage` renders zero emojis on editorial guides and keeps k-anonymity `n>=30` via `getActiveTelemetryTruthForSlug()`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Quick Verdict footer (`server/src/pseo.ts:1912`) | `SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin). Compare Free vs. Pro pricing · 14-day money-back guarantee.` | `SWEEPR Free cleans temp and browser caches to your Recycle Bin/Trash at no cost. Compare Free vs. Pro &middot; 30-day guarantee (14-day Monthly).` | Replaced stale 14-day refund link with 30-day guarantee (14-day Monthly) in plain language. | None (`SEO-04` preserved) |
| Bottom CTA (`server/src/pseo.ts:2088`) | `SWEEPR Cleaner checks ${esc(item.name)} alongside your other hidden system and app folders, backs Pro cleanups with 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), and covers up to 5 devices across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta). SWEEPR Free includes Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin) — review Pro pricing (14-day refund guarantee), or see how it compares in SWEEPR vs CCleaner and our 2026 Storage Study.` | `SWEEPR Cleaner scans ${esc(item.name)} alongside 71 audited rule groups, moves Pro cleanups into a 7-Day Undo Quarantine (5 GB default budget, instant local rollback), and covers 5 devices across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta). Free users get unlimited temp &amp; browser cache cleaning. Review <a href="/pricing">Pro pricing</a> (<a href="/refund">30-day guarantee, 14-day Monthly</a>), <a href="/vs/ccleaner">SWEEPR vs CCleaner</a>, or our <a href="/state-of-windows-storage">2026 Storage Study</a>.` | Removed em-dash, replaced 70+ with exact 71 audited rule groups, and fixed stale 14-day refund text. | Preserves `SEO-09` `"Safari web companion / TestFlight beta"` &amp; `SEO-04` |
| `unity-editor-package-manager-cache` FAQ (`server/src/data/clean-items.json`) | `Active project dependencies are re-downloaded seamlessly when opened.` | `Unity re-downloads active project packages automatically the next time you open the project.` | Eliminated seamlessly AI cliché with plain, deterministic outcome. | None |
| Direct Answer fallback (`server/src/pseo.ts:1602`) | `const prefix = item.safeToDelete ? "Yes—it is safe to delete" : "Use caution before cleaning";` | `const prefix = item.safeToDelete ? "Yes, it is safe to delete" : "Use caution before cleaning";` | Removed em-dash from direct-answer fallback across all 346 guides lacking whenNotToDelete. | None |

---

## Concrete Remediation Items
1. **`[P0]` Fix stale `14-day` refund links in `renderPseoPage` (`server/src/pseo.ts:1912, 2088`)** — *Principle: DISC-01 Consistency* — Effort: `5 min` | Impact: `Critical (fixes 380 URLs)`.
2. **`[P0]` Remap 4 orphaned `CUSTOM_GSC_TITLES` keys (`server/src/pseo.ts:254, 262, 263, 272`)** — *Principle: SEO-03 CTR Titles* — Effort: `10 min` | Impact: `High`. Verify against `e2e-seo-hygiene.test.ts` before changing key names (keep aliases if tests assert keys, and add the actual `clean-items.json` slugs).
3. **`[P1]` Add error feedback to inline path checker (`server/src/pseo.ts:1816-1829`)** — *Principle: Visibility of System Status / Error Prevention* — Effort: `10 min` | Impact: `Medium`. Render an explicit error message in `#inlineSafeCheckResult` on non-2xx or network failure.
4. **`[P1]` Populate `whenNotToDelete` / `warning` on the 42 indexed guides missing them and enrich the 33 indexed `<75`-word guides (`server/src/data/clean-items.json`)** — *Principle: Pillar A Proof & Pillar B Scannability* — Effort: `4 hrs` | Impact: `High`.
5. **`[P1]` Fix mobile tap targets `<44px` on `.ed-crumb a`, `.ed-meta-row a`, and Verdict Box `.ed-btn-primary` fold position (`server/public/sweepr-editorial.css`)** — *Principle: Fitts's Law / Mobile Fold* — Effort: `30 min` | Impact: `High`.
6. **`[P2]` Replace `"seamlessly"` in `unity-editor-package-manager-cache` (`server/src/data/clean-items.json`) and attach or archive unused `cargo-registry-cache-proof.webp`** — *Principle: Pillar A Anti-AI / Asset Hygiene* — Effort: `10 min` | Impact: `Low`.
