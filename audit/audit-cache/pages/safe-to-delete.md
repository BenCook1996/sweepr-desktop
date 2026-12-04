# Page Audit: `safe-to-delete` (`/safe-to-delete`)

## Header Metadata
- **Slug**: `safe-to-delete`
- **URL / Trigger**: `GET /safe-to-delete` (`?q=` / `?path=`, backed by `POST /api/safe-to-delete/check`)
- **Source File & Line Range**: `server/src/safe-to-delete.ts:1617-2055` (mounted at `server/src/app.ts:1092-1100, 1125-1140`)
- **Layout System**: Editorial Shell (`ui-shell.ts` + `sweepr-editorial.css`)
- **Strict Page Grade**: **C** (Exceptional functional utility with genuine Rust `safety.rs (:8-134)` guardrails, Celeron N5095 SATA benchmark citation, and instant batch CSV parsing—but penalized by **`+57px` mobile horizontal overflow** (`div.ed-actions` / `#checkerMainProCta` `r=447px`), **stale `14-day` refund copy** in both `safe-to-delete.ts:1835` and `experiments.ts:25,33`, **`101ch` desktop prose width**, `41` tap targets `<44px`, and silent `catch (e) {}` error swallowing in `runAudit()`.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **A-**
  - **Pillar B (Content & UX Writing)**: **C**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C**
- **Protected Registry IDs**: `SEO-04` (`rel="nofollow"` on `/order` and `/download?platform=windows`), `SEO-08` (`WebApplication`, `BreadcrumbList` matching HTML, `Person`, `Organization`), `SEO-10` (`/safe-to-delete`, `POST /api/safe-to-delete/check`), `CRM-06` (`checker_cta_copy_v1` A/B experiment).

---

## Viewport & Technical Audit
Measured in Headless Chrome (`.audit-cache/viewport-data.json`):
- **HTTP & Metadata**: `200 OK`, single `<h1>` (`"Is This Windows Folder Safe to Delete?"`), canonical `https://sweeprcleaner.com/safe-to-delete`, `og:image`: `https://sweeprcleaner.com/og-image.png`.
- **Horizontal Overflow**:
  - Desktop (`1440px`): `0px`
  - Tablet (`768px`): `0px`
  - Mobile (`390px`): **`+57px` overflow** (`bodyScrollWidth: 447`! Offending elements: `div.ed-actions` `l=35..r=447, w=412px`, `a#checkerMainProCta` `"Get the 5-Device Pro Licence (14-Day Guarantee) →"` forced onto a single line via `white-space: nowrap` in `sweepr-editorial.css:525`, plus `+18px` header overflow `div.header-controls` `r=408px`).
- **Tap Targets (`390px`)**: **`41` targets `<44×44px`** (`19` `<24×24px`, e.g., preset `.ed-filter-pill` buttons `38px` high, `Pro pricing` `18px`, `14-day refund policy` `18px`, breadcrumb links `20px`).
- **Typography & Measure**: Desktop max prose reaches **`101ch`** (`998px` on `Reproducible Scan Benchmark` `<p>` at `1900`); min font `11.5px` (`6` `.ed-kpi-label` / `#kpiGbSub` nodes `<12px`).
- **Contrast & Fold**: `0` WCAG AA contrast failures; above-fold CTAs visible on `D/T/M`.
- **JSON-LD Breadcrumb Subtle Mismatch (`SEO-08`)**: HTML breadcrumb (`1769-1773`) renders `Home / Tools / Safe-to-Delete Checker`, whereas JSON-LD `BreadcrumbList` (`1697-1703`) renders `SWEEPR Cleaner / Tools / Safe to Delete Checker` (minor label mismatch).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Strongly Passes** — cites exact Rust guardrails (`app/src-tauri/src/safety.rs:8-134`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`, `is_safe_root`, `has_symlink_component`) and reproducible hardware scan telemetry (`Intel(R) Celeron(R) N5095 @ 2.00GHz`, `XINCUU-512GB SATA SSD`, `98,247 files`, `544,007 ms`, `14.97 GB`), zero generic AI hype.
- **Weakness**: Inline CTA paragraph (`1835`) packs dense legal caveats (`same-volume O(1) move; OS Recycle Bin fallback...`) and stale `14-day refund policy`.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Input box, presets, and `Audit Paths Now` sit directly under H1 |
| 2 | Write for Scannability | **Needs Work** | `1835` and `1900` span `101ch` (`998px`) on desktop |
| 3 | Plain, Everyday Language | **Needs Work** | `1835` uses `telemetry_enabled = false` & `same-volume O(1) move` |
| 4 | Action-Oriented Labels | **Pass** | `"Audit Paths Now"`, `"Copy 1-Line PowerShell Exporter"`, `"Upload .CSV / .TXT"` |
| 5 | Focus on User Outcomes | **Pass** | Stripped-username privacy promise (`1805`) + protected OS directories |
| 6 | Progressive Disclosure | **Needs Work** | `What SWEEPR Never Touches` (`1846-1902`) sits between KPI summary (`1809`) and `#resultsContainer` (`1904`), pushing actual path verdicts far down below the CTA & 7-row Rust table! |
| 7 | Helpful Microcopy at Friction | **Fail** | `runAudit()` (`2049`) has `catch (e) {}` — completely silent failure if `/api/safe-to-delete/check` errors or times out! |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | `safe-to-delete.ts:1835` (`14-day refund policy`) & `experiments.ts:25,33` (`14-Day Guarantee` in Variant B CTA `#checkerMainProCta`) contradict `refund.html` 30-day policy |
| 9 | Write Conversationally | **Pass** | Clear, practical instructions |
| 10 | Eliminate Redundancy | **Needs Work** | `1841` (`Compare Free vs. Pro`) duplicates `Pro pricing` link right beside it at `1835` |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Critical Layout Bug**: `.ed-btn-primary` has `white-space: nowrap` (`sweepr-editorial.css:525`). When `checker_cta_copy_v1` Variant B (`"Get the 5-Device Pro Licence (14-Day Guarantee) →"`, 51 chars!) renders inside `.ed-actions` on `390px` mobile, it stretches to **`412px` wide** (`+57px` horizontal overflow!).
- **Section Ordering Friction**: The `AUTOMATED SAFE CLEANUP` CTA box (`1829`) and 7-row `What SWEEPR Never Touches` table (`1846`) sit **above** `#resultsContainer` (`1904`), forcing users who click `"Audit Paths Now"` to scroll past ~700px of marketing & tables to see their results!

### What to Delete / Cut
1. **Stale `14-day` copy (`safe-to-delete.ts:1835` and `experiments.ts:25, 33`)**: Cut `"14-day refund policy"` and `"14-Day Guarantee"` in Variant B; update Variant B to `"Get 5-Device Pro (30-Day Guarantee) →"` (shorter AND accurate!).
2. **`white-space: nowrap` on `.ed-btn-primary` / `.ed-btn-secondary` (`sweepr-editorial.css:525, 547`)**: Cut `white-space: nowrap` on mobile (`@media (max-width: 640px)`) or replace with `white-space: normal; text-align: center;` so long CTA labels never blow past `390px`.
3. **Redundant `"Compare Free vs. Pro"` button (`1841`)**: Cut the 3rd button in `.ed-actions` (`1838-1842`) since `/pricing` is already linked in `1835`.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Visibility of System Status / Doherty Threshold (`Fail`)**: `runAudit()` (`2049`) swallows errors (`catch (e) {}`), and `#resultsContainer` sits below two static cards (`1829-1902`), so clicking `"Audit Paths Now"` gives no visible feedback above the fold on mobile/desktop without scrolling!
- **Fitts's Law (`Fail`)**: `41` mobile tap targets `<44px` + `+57px` overflow on `#checkerMainProCta`.
- **Mental Model / Flow (`Needs Work`)**: Users expect tool results (`#resultsContainer`) directly beneath the input & KPI cards (`1809-1827`), before the `Automated Safe Cleanup` pitch and `safety.rs` proof table.
- **Prägnanz (`Needs Work`)**: `101ch` desktop paragraph measure (`1900`).

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DISC-01**: `safe-to-delete.ts:1835` and `experiments.ts:25, 33` both advertise `14-day`.
- **Privacy**: Explicitly strips usernames client/server side (`1805`), though `attribution.js` still sets 3 pre-consent cookies (`CRM-01`).
- **A/B Experiment (`CRM-06`)**: `checker_cta_copy_v1` Variant B is both stale (`14-Day Guarantee`) and the direct cause of the `+57px` mobile overflow!

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Experiment Variant B CTA (`server/src/experiments.ts:25, 33`) | `Get the 5-Device Pro Licence (14-Day Guarantee) →` | `Get 5-Device Pro (30-Day Guarantee) &rarr;` | Shortened Variant B CTA to fix +57px mobile overflow and corrected 14-Day to 30-Day Guarantee. | `CRM-06` (updates active `checker_cta_copy_v1` Variant B string; verify test assertions) |
| Automated Cleanup prose (`server/src/safe-to-delete.ts:1835`) | `SWEEPR Cleaner runs in Zero-Telemetry / Offline Mode (telemetry_enabled = false by default), skips files locked by active games or Windows services, keeps logins and save files intact, and backs Pro cleanups with 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits). SWEEPR Free provides Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin) &mdash; see Pro pricing (14-day refund policy), SWEEPR vs CCleaner, or the 2026 Storage Study.` | `SWEEPR Cleaner runs in Zero-Telemetry / Offline Mode by default, skips files locked by active games or Windows services, keeps logins and save files intact, and backs Pro cleanups with 7-Day Undo Quarantine (5 GB default budget, instant local rollback). SWEEPR Free provides unlimited Temp &amp; Browser Cache cleaning to your Recycle Bin. Review <a href="/pricing">Pro pricing</a> (<a href="/refund">30-day guarantee, 14-day Monthly</a>), <a href="/vs/ccleaner">SWEEPR vs CCleaner</a>, or the <a href="/state-of-windows-storage">2026 Storage Study</a>.` | Replaced ellipsis fragment with full drop-in paragraph, stripped O(1) move jargon and em-dash, and fixed 14-day refund. | None |
| Silent JS error catch (`server/src/safe-to-delete.ts:2049`) | `} catch (e) {}` | `} catch (e) { document.getElementById('resultsContainer').innerHTML = '<div class="ed-caution-box">Unable to check paths right now. Check your connection and try again.</div>'; }` | Replaced silent catch with calm, actionable inline error recovery message. | None |

---

## Concrete Remediation Items
1. **`[P0]` Fix `+57px` mobile overflow (`server/public/sweepr-editorial.css:525, 547` + shorten `checker_cta_copy_v1` Variant B in `experiments.ts:33`)** — *Principle: Responsiveness / Fitts's Law* — Effort: `15 min` | Impact: `Critical`. Change `.ed-btn-primary, .ed-btn-secondary` to `white-space: normal; text-align: center; max-width: 100%;` on mobile and update Variant B copy to `"Get 5-Device Pro (30-Day Guarantee) →"`.
2. **`[P0]` Fix stale `14-day` refund copy (`server/src/safe-to-delete.ts:1835`, `server/src/experiments.ts:25, 33`)** — *Principle: DISC-01 Consistency* — Effort: `5 min` | Impact: `High`.
3. **`[P1]` Move `#resultsContainer` (`1904-1906`) directly below `#kpiSummary` (`1827`) and add visible error handling in `runAudit()` (`2049`)** — *Principle: Visibility of System Status / Flow* — Effort: `15 min` | Impact: `High`.
4. **`[P1]` Align JSON-LD `BreadcrumbList` item 1 name (`"Home"`, `1697`) with HTML breadcrumb (`1769`) and constrain desktop prose to `68ch`** — *Principle: SEO-08 / Typography* — Effort: `10 min` | Impact: `Medium`.
