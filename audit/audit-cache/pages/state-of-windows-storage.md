# Page Audit: `state-of-windows-storage` (`/state-of-windows-storage`)

## Header Metadata
- **Slug**: `state-of-windows-storage`
- **URL / Trigger**: `GET /state-of-windows-storage` (`/bloat-watch` 301-redirects here)
- **Source File & Line Range**: `server/src/seo/telemetry-truth.ts:703-1042` (mounted at `server/src/app.ts:1142`)
- **Layout System**: Editorial Shell (`ui-shell.ts` + `sweepr-editorial.css`)
- **Strict Page Grade**: **C+** (Best-in-class empirical Proof of Work—CC-BY 4.0 `Dataset` + `Report` JSON-LD, k-anonymity `n>=30` floor, reproducible Celeron N5095 SATA benchmark, and exact `safety.rs` table—marred by **`+22px` mobile overflow** on `article.ed-card` `r=412px`, **`60` mobile tap targets `<44px`**, **zero CTAs above the fold on Desktop `1440px` (`y=2359`), Tablet (`y=3075`), and Mobile (`y=5907`)**, `95ch` desktop prose width, and stale `14-day refund policy` copy at `telemetry-truth.ts:1029`.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **A**
  - **Pillar B (Content & UX Writing)**: **B-**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C-**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **B-**
- **Protected Registry IDs**: `SEO-06` (`/bloat-watch -> /state-of-windows-storage`), `SEO-07` (k-anonymity `n>=30` guard + Editorial Shell), `SEO-08` (Top-10 GB list sorted monotonically descending `46 GB Docker > 4.6 GB Elgato`), `SEO-10` (`/state-of-windows-storage`), `CRM-01`, `CRM-02`.

---

## Viewport & Technical Audit
Measured in Headless Chrome (`.audit-cache/viewport-data.json`):
- **HTTP & Metadata**: `200 OK`, single `<h1>` (`"State of Windows 10 & 11 Storage (2026 Benchmark)"`), canonical `https://sweeprcleaner.com/state-of-windows-storage`, `og:image`: `https://sweeprcleaner.com/og-image.png`.
- **Horizontal Overflow**:
  - Desktop (`1440px`): `0px`
  - Tablet (`768px`): `0px`
  - Mobile (`390px`): **`+22px` overflow** (`bodyScrollWidth: 412`: `article.ed-card` in Silos breakdown `l=16..r=412, w=396px` because `<li style="display:flex;justify-content:space-between">` contains non-wrapping `span.mono` + long unbreakable folder names, plus `+18px` Editorial header overflow).
- **Above-the-Fold CTA**: **`N / N / N` across ALL 3 viewports**! First in-body CTA (`Copy Markdown Table for Reddit / Press`) is at **`y=2359`** (Desktop), **`y=3075`** (Tablet), and **`y=5907`** (Mobile). Only the sticky header `Free Download` is visible above fold.
- **Tap Targets (`390px`)**: **`60` targets `<44×44px`** (`5` `<24×24px`), highest on any Editorial page, driven by 40 silo folder `<a>` rows (`38px` tall, `1012`) and breadcrumb/header links.
- **Typography & Measure**: Desktop max prose **`95ch`** (`998px` on `<p>` at `840`); min font `11.5px` (`8` `.ed-kpi-label` boxes).
- **Contrast**: `0` WCAG AA contrast failures.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Category-Defining (A)** — zero AI fluff; publishes reproducible N5095 SATA SSD `scanner::scan_all_with_exclusions (--release)` timings (`98,247 files`, `544,007 ms`, `180.6 files/sec`, `14.97 GB`), exact rule IDs, `safety.rs` guardrails, and `n>=30` k-anonymous telemetry.
- **Minor Blemish**: `telemetry-truth.ts:1029` packs dense quarantine wording + stale `14-day refund policy`.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Needs Work** | 4 KPI cards lead cleanly (`811-832`), but there is zero action button (`Audit Your PC` / `Copy Citation`) until `y=2359` desktop / `y=5907` mobile |
| 2 | Write for Scannability | **Needs Work** | `telemetry-truth.ts:840` (`95ch`) and `1029` (dense 92-word paragraph) exceed ideal reading width |
| 3 | Plain, Everyday Language | **Needs Work** | `1029` exposes `same-volume O(1) move` & `telemetry_enabled = false` |
| 4 | Action-Oriented Labels | **Needs Work** | `Copy Markdown Table for Reddit / Press` (`946`) fails silent `.catch()` on clipboard denial and doesn't reset `"Copied Markdown Table"` label back after 3s |
| 5 | Focus on User Outcomes | **Pass** | Clear breakdown of median/P90 reclaimable GB by ecosystem |
| 6 | Progressive Disclosure | **Needs Work** | All 14 benchmark rows + 7 `safety.rs` rows + 15 top-folder rows + 8 silo cards stack vertically (`>6000px` mobile scroll) without jump links |
| 7 | Helpful Microcopy at Friction | **Pass** | Clearly distinguishes `Live Telemetry (n=...)`, `Win11 Build 26200 Lab`, and `Audit Baseline` |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | `telemetry-truth.ts:1029` states `"14-day refund policy"` vs `refund.html` 30-day policy |
| 9 | Write Conversationally | **Pass** | Credible research voice |
| 10 | Eliminate Redundancy | **Pass** | Distinct datasets per section (though `What SWEEPR Never Touches` duplicates `/safe-to-delete`) |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: High-trust research layout, tabular monospace figures, zero decorative bloat.
- **Defects**:
  - Silo `article.ed-card` (`1001-1020`) causes **`+22px` mobile overflow** (`r=412px`) because `li` flex items lack `min-width: 0` / wrapping on `span.mono` (`"10.0 GB – 30.0 GB"` + long folder title).
  - Silo list `<a>` links (`1012`) are `38px` tall (`60` tap targets `<44px` on mobile).
  - Desktop `<p>` at `840` stretches to `95ch`.

### What to Delete / Cut
1. **Stale `14-day refund policy` (`telemetry-truth.ts:1029`)**: Cut `"14-day refund policy"` -> replace with `"30-day money-back guarantee (14-day Monthly)"`.
2. **Dense CS jargon (`telemetry-truth.ts:1029`)**: Cut `same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget` inline prose -> link `/trust` or summarize as `"instant local rollback (5 GB default)"`.
3. **Unnecessary button in bottom CTA (`telemetry-truth.ts:1032-1035`)**: Keep 1 primary (`Download Free Windows Analyzer (.exe)`) + 2 secondary (`Open Path Safety Checker`, `PC Cache Calculator`), trimming redundant `Pricing & Free Tier` (already linked inline at `1029`).

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Fitts's Law (`Fail`)**: `60` mobile tap targets `<44×44px` + `+22px` Silo card overflow + `+18px` header overflow.
- **Serial Position / Above-the-Fold (`Needs Work`)**: Zero action CTAs or jump-navigation links above `y=2359` (Desktop) / `y=5907` (Mobile).
- **Visibility of System Status (`Needs Work`)**: `copyCitationMarkdownBtn` (`943`) changes text permanently to `'Copied Markdown Table'` with no timeout reset and no fallback on clipboard error.
- **Prägnanz (`Needs Work`)**: `95ch` desktop prose measure (`840`).

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DISC-01**: `telemetry-truth.ts:1029` uses stale `14-day refund policy`.
- **SEO-08 Compliance**: `Top 15` table & `citation_markdown` (`662-690`) preserve monotonic descending GB order; JSON-LD `Report` + `Dataset` + `SoftwareApplication` + `BreadcrumbList` valid.
- **Privacy**: Pre-consent `attribution.js` cookie issue (`CRM-01`).

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Bottom CTA paragraph (`server/src/seo/telemetry-truth.ts:1029`) | `Paste your Windows folders into our browser Path Checker, estimate your savings with the PC Cache Calculator, or download the lightweight 6.76 MB native Rust SWEEPR Cleaner for a fast, read-only local scan in Zero-Telemetry / Offline Mode (telemetry_enabled = false default). SWEEPR Free includes Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin), and Pro adds 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget) (see Pro pricing · 14-day refund policy · SWEEPR vs CCleaner).` | `Paste your Windows folders into our browser Path Checker, estimate savings with the PC Cache Calculator, or download the 6.76 MB native Rust SWEEPR Cleaner for a read-only local scan in Zero-Telemetry / Offline Mode. SWEEPR Free cleans temp and browser caches to your Recycle Bin, and Pro adds Deep GPU, AI, and Dev caches plus 7-Day Undo Quarantine (5 GB default budget, instant local rollback). Review <a href="/pricing">Pro pricing</a> (<a href="/refund">30-day guarantee, 14-day Monthly</a>) or <a href="/vs/ccleaner">SWEEPR vs CCleaner</a>.` | Replaced leading ellipsis and em-dash with full bottom CTA prose and fixed stale 14-day refund copy. | None (`SEO-08` &amp; `SEO-10` untouched) |

---

## Concrete Remediation Items
1. **`[P0]` Fix `+22px` mobile Silo card overflow (`server/src/seo/telemetry-truth.ts:1001-1020`)** — *Principle: Responsiveness* — Effort: `15 min` | Impact: `High`. Add `min-width: 0; overflow-wrap: anywhere;` on silo `<a>` and allow `flex-wrap: wrap` on `<li style="display:flex;...">` at `<=480px`.
2. **`[P0]` Fix stale `14-day refund policy` (`server/src/seo/telemetry-truth.ts:1029`)** — *Principle: DISC-01 Consistency* — Effort: `5 min` | Impact: `High`.
3. **`[P1]` Add compact table-of-contents / `"Jump to Top 15"` + `"Run Path Checker"` CTA strip below the 4 KPI cards (`telemetry-truth.ts:832`)** — *Principle: Above-the-Fold CTA / Progressive Disclosure* — Effort: `15 min` | Impact: `Medium` (resolves `N/N/N` fold status).
4. **`[P1]` Increase silo row link tap height to `>=44px` (`telemetry-truth.ts:1011`) and fix `max-width: 68ch` on prose (`840`)** — *Principle: Fitts's Law / Typography* — Effort: `15 min` | Impact: `High`.
