# Page Audit: `pc-cache-calculator` (`/tools/pc-cache-calculator`)

## Header Metadata
- **Slug**: `pc-cache-calculator`
- **URL / Trigger**: `GET /tools/pc-cache-calculator` (alias `GET /benchmark`)
- **Source File & Line Range**: `server/src/pseo.ts:961-1199` (mounted at `server/src/app.ts:1090-1091`)
- **Layout System**: Editorial Shell (`ui-shell.ts` + `sweepr-editorial.css`)
- **Strict Page Grade**: **C-** (Useful interactive workload estimator with exact `%LocalAppData%` paths and honest `"example footprint only"` disclaimers, but suffers from **stale `14-day` refund copy at `pseo.ts:1185, 1192`**, **zero CTAs visible above the fold on both Desktop `1440px` (`y=994`) AND Mobile `390px` (`y=1563`)**, `+18px` mobile header overflow, `33` tap targets `<44px` including `18×18px` checkboxes, and `89ch` desktop prose width.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B-**
  - **Pillar B (Content & UX Writing)**: **C**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **D+**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C**
- **Protected Registry IDs**: `SEO-08` (`TechArticle` + `BreadcrumbList` + `Person` + `Organization`), `SEO-10` (`/tools/pc-cache-calculator` + `/benchmark` alias), `CRM-01`, `CRM-02`.

---

## Viewport & Technical Audit
Measured in Headless Chrome (`.audit-cache/viewport-data.json`):
- **HTTP & Metadata**: `200 OK`, single `<h1>` (`"How much space is hiding in PC caches?"`), canonical `https://sweeprcleaner.com/tools/pc-cache-calculator`, `robots`: `index, follow...`, `og:image`: `https://sweeprcleaner.com/og-image.png`.
- **Note on `/benchmark` alias (`app.ts:1090`)**: Renders the exact same HTML with `<link rel="canonical" href="https://sweeprcleaner.com/tools/pc-cache-calculator">`.
- **Horizontal Overflow**: Desktop `0px`, Tablet `0px`, Mobile (`390px`) **`+18px`** (`div.header-controls` / `#siteMobileMenuBtn` `r=408px`).
- **Above-the-Fold CTA**:
  - Desktop (`1440px`): **`N` (`aboveFoldCtaVisible: false` — first CTA `Check Custom Paths` is at `y=994..1040`, pushed below `900px` by the 8-checkbox grid!)**
  - Tablet (`768px`): `Y` (`y=953..999` within `1024px` height)
  - Mobile (`390px`): **`N` (`y=1563..1609`, buried nearly 2 full screens down!)**
- **Tap Targets (`390px`)**: **`33` targets `<44×44px`** (`14` `<24×24px`, specifically all `8` `input.bloat-calc-cb` at `18×18px`, though wrapped in `.ed-check-card` `<label>`).
- **Typography & Measure**: Desktop prose reaches **`89ch`** (`998px` on `<p>` at `pseo.ts:1177-1186`); min font `11.5px` (`3` `.ed-kpi-label` elements).
- **Contrast**: `0` WCAG AA failures.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Passes** — specifically names `%LocalAppData%\NVIDIA\DXCache`, `C:\ComfyUI\temp`, `%UserProfile%\.cache\lm-studio\models`, `Docker\wsl\data\ext4.vhdx`, and maps each to a dedicated `/clean/*` guide.
- **Transparency**: Explicitly labels values as `"Example footprints"` / `"typical estimate"` (`968, 971, 1036`), avoiding fake-precision scareware traps.
- **Missing Proof**: Does not link to `/state-of-windows-storage` inside the widget result box (`1040-1044`), only in the bottom card (`1189`). Also hardcodes static `~69.8 GB` estimate rather than pulling empirical medians from `telemetry-truth.ts`.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Fail** | Estimated total (`~69.8 GB`) and primary CTA (`Download Free Scanner`) sit **below** the 8-card checkbox grid (`y=994` desktop, `y=1563` mobile) |
| 2 | Write for Scannability | **Needs Work** | `1177-1186` desktop `<p>` stretches to `89ch` (`998px`) |
| 3 | Plain, Everyday Language | **Pass** | Clear workload labels & path list |
| 4 | Action-Oriented Labels | **Needs Work** | First button in result header (`1041`) is secondary `"Check Custom Paths"` while primary `"Download Free Scanner"` is third (`1043`) |
| 5 | Focus on User Outcomes | **Pass** | Explicitly states `"saved logins and game saves stay untouched"` (`1087`) |
| 6 | Progressive Disclosure | **Needs Work** | Unchecked/checked paths all dump into `#bloatCalcPathsList` (`17` ledger rows when 4 boxes checked), pushing bottom section far down |
| 7 | Helpful Microcopy at Friction | **Pass** | Clear empty-selection message (`1088`) |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | `pseo.ts:1185` (`"14-day money-back guarantee"`) and `1192` (`"14-Day Refund Policy"`) contradict `refund.html` |
| 9 | Write Conversationally | **Pass** | Clear second-person instructions |
| 10 | Eliminate Redundancy | **Needs Work** | `1041-1043` and `1187-1193` repeat `/safe-to-delete` and `/pricing` button clusters |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: Clean `.ed-check-card:has(input:checked)` emerald state, tabular monospace numbers, high contrast.
- **Defects**:
  - Result summary + CTA (`1033-1045`) sits below the 4-row `ed-grid-2` checkbox grid, failing above-the-fold CTA visibility on Desktop (`y=994`) AND Mobile (`y=1563`).
  - Bottom `.ed-actions` (`1187-1193`) renders **5 secondary buttons** in a row (`Open Path Safety Checker`, `Read 2026 Storage Study`, `SWEEPR vs CCleaner`, `Pricing & Free Tier`, `14-Day Refund Policy`).
  - `89ch` prose measure in bottom `.ed-card`.

### What to Delete / Cut
1. **Stale `14-day` copy & button (`pseo.ts:1185, 1192`)**: Cut `"14-day money-back guarantee"` and delete the `"14-Day Refund Policy"` button (`1192`); replace inline with `"30-day money-back guarantee (14-day Monthly)"`.
2. **Redundant 5-button bottom strip (`pseo.ts:1187-1193`)**: Cut `"Pricing & Free Tier"` and `"14-Day Refund Policy"` buttons (already in result bar & inline link), keeping max 3 links.
3. **Redundant `"Example footprints"` double-disclaimer (`pseo.ts:968, 971, 1036, 1038`)**: Says `"example"` / `"typical estimate"` 4 times in 70 lines; consolidate into 1 clear badge + 1 subcaption.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Serial Position & Visual Hierarchy / Above-the-Fold (`Fail`)**: Placing the summary KPI + primary CTA **below** 8 large check cards hides the value readout and primary action below the fold on both `1440×900` (`y=994`) and `390×844` (`y=1563`).
- **Fitts's Law (`Fail`)**: `33` mobile targets `<44×44px`, including `18×18px` checkboxes (`14` `<24px`), plus `+18px` header overflow.
- **Hick's Law (`Needs Work`)**: 5 undifferentiated `.ed-btn-secondary` buttons at `1187-1193` + 3 buttons at `1041-1043`.
- **Tesler's Law / Direct Manipulation (`Needs Work`)**: Users can only toggle 8 fixed presets; if they want to edit GB or add a custom app, they must click out to `/safe-to-delete`.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DISC-01**: `pseo.ts:1185` and `1192` state `14-day` instead of `30-day (14-day Monthly)`.
- **Attribution / Funnel Leak**: Notice `Download Free Scanner` (`1043`) links to `/download` (good, clean canonical URL per `SEO-04`), while `analytics.js` has no custom event firing on `.bloat-calc-cb` toggles (unlike `/safe-to-delete` which fires `safe_to_delete_audit`).
- **Privacy**: Pre-consent `attribution.js` cookie issue (`CRM-01`).

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Bottom prose (`server/src/pseo.ts:1185`) | `Want to clean automatically? SWEEPR Free gives you unlimited scans + Unlimited Temp & Browser Cache Clean (to OS Recycle Bin); compare SWEEPR Pro pricing (Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine, covered by our 14-day money-back guarantee).` | `Prefer 1-click cleanup? SWEEPR Free runs unlimited scans and cleans temp &amp; browser caches to your Recycle Bin. Pro unlocks Deep GPU, AI, and Dev caches, SHA-256 duplicates, and 7-Day Undo Quarantine. Backed by our <a href="/refund">30-day money-back guarantee</a> (14 days on Monthly).` | Removed em-dash and updated bottom calculator prose to 30-day / 14-day Monthly guarantee. | None |
| Bottom button (`server/src/pseo.ts:1192`) | `<a href="/refund" class="ed-btn-secondary">14-Day Refund Policy</a>` | `<a href="/refund">30-day money-back guarantee</a> (14 days on Monthly)` | Replaced deletion meta-instruction with verbatim inline link copy inside line 1185. | None |
| Result CTA order (`server/src/pseo.ts:1041-1043`) | `Check Custom Paths` / `Compare Free vs. Pro` / `Download Free Scanner` | `<a href="/download" class="ed-btn-primary">Download Free Scanner</a> <a href="/safe-to-delete" class="ed-btn-secondary">Check Custom Paths</a> <a href="/pricing" class="ed-btn-secondary">Compare Free vs. Pro</a>` | Stripped parenthetical annotation and placed primary Download Free Scanner CTA first. | None |

---

## Concrete Remediation Items
1. **`[P0]` Fix stale `14-day` refund copy & button (`server/src/pseo.ts:1185, 1192`)** — *Principle: DISC-01 Consistency* — Effort: `5 min` | Impact: `High`.
2. **`[P0]` Move the Result KPI + Primary CTA summary bar ABOVE the 8-checkbox grid (or into a sticky/side-by-side 2-column layout on desktop) (`server/src/pseo.ts:974-1045`)** — *Principle: Above-the-Fold CTA / Front-Loading* — Effort: `25 min` | Impact: `High (fixes both Desktop y=994 and Mobile y=1563 fold misses)`.
3. **`[P1]` Put `Download Free Scanner` first in the result `.ed-actions` and trim bottom `.ed-actions` from 5 buttons to 3 (`server/src/pseo.ts:1040-1044, 1187-1193`)** — *Principle: Hick's Law / Visual Hierarchy* — Effort: `10 min` | Impact: `Medium`.
4. **`[P1]` Constrain `.ed-prose p` to `max-width: 68ch` (`server/public/sweepr-editorial.css`) and fix `+18px` mobile header overflow** — *Principle: Typography / Responsiveness* — Effort: `30 min` | Impact: `High`.
