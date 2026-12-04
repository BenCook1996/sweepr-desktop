# Page Audit: `tools-hub` (`/tools`)

## Header Metadata
- **Slug**: `tools-hub`
- **URL / Trigger**: `GET /tools`
- **Source File & Line Range**: `server/src/transactional-tools.ts:750-964` (mounted at `server/src/app.ts:1101`)
- **Layout System**: Editorial Shell (`ui-shell.ts` + `sweepr-editorial.css`)
- **Strict Page Grade**: **C+** (Clean Editorial Shell layout, clear 3-tool hierarchy, zero contrast issues, above-fold primary CTAs on all 3 viewports, but contains **stale `14-day refund policy` copy**, systemic `+18px` mobile header overflow, `22` mobile tap targets `<44px`, and missing `i18n.js` script compared to `/clean`.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B**
  - **Pillar B (Content & UX Writing)**: **C**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **B-**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C+**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C**
- **Protected Registry IDs**: `SEO-04` (`rel="nofollow"` on `/download?utm_source=tools_hub`), `SEO-07` (Editorial Shell), `SEO-08` (`CollectionPage` + `BreadcrumbList` + `Organization` + `Person`), `SEO-10` (`/tools` hub contract), `CRM-01`, `CRM-02`.

---

## Viewport & Technical Audit
Measured in Headless Chrome (`.audit-cache/viewport-data.json`):
- **HTTP & Metadata**: `200 OK`, single `<h1>` (`"Free Storage Diagnostic Tools & Cleanup Utilities"`), canonical `https://sweeprcleaner.com/tools`, `robots`: `index, follow, max-image-preview:large, max-snippet:-1`, `og:image`: `https://sweeprcleaner.com/og-image.png`.
- **Horizontal Overflow**: Desktop `0px`, Tablet `0px`, Mobile (`390px`) **`+18px`** (`div.header-controls` / `button#siteMobileMenuBtn` `r=408px`).
- **Tap Targets (`390px`)**: **`22` targets `<44×44px`** (`2` `<24×24px`, e.g., `Home` `38×20px`, `14-day refund policy` `147×19px`, footer links `40px` high).
- **Typography**: Max prose `66ch` (`811px`) on desktop — passes `55–75ch` rule! Min font `11.5px` (`3` `.ed-kpi-label` badges `<12px`).
- **Contrast & Fold**: `0` WCAG AA contrast failures; primary CTAs (`Open Path Checker →`) visible above fold on Desktop (`y=555`), Tablet (`y=486`), and Mobile (`y=549`).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Passes** — specifically names Windows `%LocalAppData%`, PowerShell CSV exports, WinSxS, Steam depotcache, NVIDIA shaders, `safety.rs` / `telemetry_enabled = false`, and 7-Day Undo Quarantine.
- **AI Tells**: Dense 99-word technical-legal block at `transactional-tools.ts:949` (`"configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits"`).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | 3 core tools immediately above the fold |
| 2 | Write for Scannability | **Needs Work** | `transactional-tools.ts:949` is a dense 99-word paragraph mixing installer specs, telemetry flags, quarantine disk budgets, and pricing |
| 3 | Plain, Everyday Language | **Needs Work** | `949` exposes raw code identifier `telemetry_enabled = false` and `same-volume O(1) move` |
| 4 | Action-Oriented Labels | **Pass** | `"Open Path Checker →"`, `"Launch Calculator →"`, `"Read Storage Report →"` |
| 5 | Focus on User Outcomes | **Pass** | Focuses on checking paths before deleting and estimating GB savings |
| 6 | Progressive Disclosure | **Needs Work** | `949` puts full Quarantine fallback rules inline instead of linking `/trust` |
| 7 | Helpful Microcopy at Friction | **Pass** | Explicitly reassures `"zero account sign-up and zero telemetry collection of personal paths"` (`897`) |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | `transactional-tools.ts:949, 954` states `"14-day refund policy"` / `"14-Day Refund Policy"`, contradicting `refund.html` (30-day Annual/Solo/6-Mo/Lifetime/Team) |
| 9 | Write Conversationally | **Pass** | Clear direct address |
| 10 | Eliminate Redundancy | **Needs Work** | `949` and `953-954` repeat `"Pro pricing"` + `"14-day refund policy"` in both prose and button row |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: Balanced 3-column `.ed-grid-3` tool cards, clean ledger of 9 featured guides (properly balanced across Windows, Mac, iOS, and Android), zero decorative orbs or fake pulse dots.
- **Defects**: Bottom CTA card (`951-957`) stacks 5 buttons (`Free Download`, `Pricing & Free Tier`, `14-Day Refund Policy`, `Compare vs CCleaner`, `Compare vs CleanMyMac`), diluting visual hierarchy; `.ed-kpi-label` renders at `11.5px` (`<12px`).

### What to Delete / Cut
1. **Stale `14-day` copy (`transactional-tools.ts:949, 954`)**: Cut `"14-day refund policy"` in prose and delete the standalone `"14-Day Refund Policy"` button (`954`), replacing with an inline link to `/refund` (`30-day money-back guarantee, 14-day Monthly`).
2. **Redundant button clutter (`transactional-tools.ts:951-957`)**: Cut `"14-Day Refund Policy"` and `"Compare vs CleanMyMac"` from the bottom button bar (already in footer & `/clean`), keeping 1 primary (`Free Download`) and 2 secondary (`Compare Pricing`, `SWEEPR vs CCleaner`).
3. **Raw implementation jargon (`transactional-tools.ts:949`)**: Cut `same-volume O(1) move` and raw `telemetry_enabled = false` code block in marketing summary; use plain English `"Zero-Telemetry Offline Mode by default"` + link to `/trust`.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Hick's Law (`Needs Work`)**: 5 CTA buttons in `.ed-actions` (`951-957`) compete for attention at the bottom of the funnel.
- **Fitts's Law (`Fail`)**: `22` mobile targets `<44×44px` + `+18px` Editorial header overflow at `390px`.
- **Law of Similarity (`Needs Work`)**: In the featured guides ledger (`930-940`), Windows guides (`"8.6–18.0 GB Typical"`) and Mac/iOS/Android guides (`"12–90 GB Reclaimable"`) both render with `.ed-status-safe` green dot badges, even though they show GB ranges rather than safety verdicts (inconsistent with `/clean` where `.ed-status-safe` means `"Safe"`).

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DISC-01**: `transactional-tools.ts:949, 954` still advertise `14-day` refund policy.
- **i18n Parity**: Missing `<script src="/i18n.js" defer></script>` (unlike `/clean`), though that prevents sticky `/de` leakage onto `/tools` — should be consistent across all Editorial pages once sticky i18n is scoped to localized URLs.
- **Privacy**: Pre-consent `attribution.js` cookie issue (`CRM-01`).

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Bottom CTA paragraph (`server/src/transactional-tools.ts:949`) | `SWEEPR Cleaner is a lightweight Authenticode Individual Validation (IV) signed 6.76 MB Rust utility for Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta). It checks locked files safely, scans on demand with an optional lightweight system tray and scheduled cleaning in Zero-Telemetry / Offline Mode (telemetry_enabled = false default), and backs Pro cleanups with 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits). SWEEPR Free provides Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin) &mdash; or review Pro pricing (14-day refund policy).` | `Prefer automated scanning? SWEEPR Cleaner is an SSL.com-signed 6.76 MB native Rust utility for Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta). It runs on demand in Zero-Telemetry Offline Mode by default, skips active locked files safely, and protects Pro cleanups with 7-Day Undo Quarantine (5 GB default budget). Free users get unlimited temp &amp; browser cache cleaning. Review <a href="/pricing">Pro pricing</a> (<a href="/refund">30-day guarantee, 14-day Monthly</a>).` | Removed em-dash, specified SSL.com Authenticode signer, and fixed stale 14-day refund text. | Preserves `SEO-09` `"Safari web companion / TestFlight beta"` |
| Bottom CTA buttons (`server/src/transactional-tools.ts:951-957`) | `Free Download` / `Pricing & Free Tier` / `14-Day Refund Policy` / `Compare vs CCleaner` / `Compare vs CleanMyMac` | `Download Free Scanner` / `Compare Free vs. Pro` / `SWEEPR vs CCleaner` | Trimmed five-button clutter to three focused actions preserving rel="nofollow" on parameterized download links. | Preserves `SEO-04` (`rel="nofollow"` on `/download?...`) |

---

## Concrete Remediation Items
1. **`[P0]` Fix stale `14-day` refund copy & button (`server/src/transactional-tools.ts:949, 954`)** — *Principle: DISC-01 Consistency* — Effort: `5 min` | Impact: `High`.
2. **`[P1]` Fix `+18px` mobile header overflow & `<44px` tap targets (`server/public/sweepr-editorial.css`)** — *Principle: Fitts's Law / Responsiveness* — Effort: `30 min` | Impact: `High`.
3. **`[P1]` Trim 5-button `.ed-actions` stack to 3 and simplify 99-word jargon paragraph (`server/src/transactional-tools.ts:949-957`)** — *Principle: Hick's Law / Scannability* — Effort: `15 min` | Impact: `Medium`.
4. **`[P2]` Increase `.ed-kpi-label` font size from `0.72rem` (`11.5px`) to `0.75rem` (`12px`) (`server/public/sweepr-editorial.css:795`)** — *Principle: Typography Legibility* — Effort: `5 min` | Impact: `Low`.
