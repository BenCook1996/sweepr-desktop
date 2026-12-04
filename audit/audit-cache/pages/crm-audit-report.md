# Page Audit: `crm-audit-report` (`/crm/sweepr-audit-report.html`)

## Header Metadata
- **Slug**: `crm-audit-report`
- **URL / Trigger**: `GET /crm/sweepr-audit-report.html` (HTTP Basic Auth gated via `server/src/app.ts:606-619`)
- **Source File & Line Range**: `server/public/crm/sweepr-audit-report.html:1-882`
- **Layout System**: External Tailwind Play CDN (`https://cdn.tailwindcss.com`) + External Google Fonts (`Inter`, `JetBrains Mono`)
- **Strict Page Grade**: **D+** (Interactive 20-pillar score tracker works via `localStorage`, but this is a **frozen 2026-11-10 historical snapshot** hosted inside `/crm/` containing dozens of **superseded/false baseline claims**—`0 External Subscribers`, `6.52 MB Native Rust Binary`, `416 Sitemap URLs`, `377 web guides`, `Monthly/6-Mo/Annual` omitting Solo & Lifetime, `CleanMyMac X`—**lacks `<meta name="robots" content="noindex, nofollow">`**, loads `https://cdn.tailwindcss.com` externally, and will be superseded by the new `sweepr-cleaner-audit-report.html`.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B-** (deep historical code citations, though now stale)
  - **Pillar B (Content & UX Writing)**: **C-**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **D**
- **Protected Registry IDs**: `CRM-07` (`adminBasicAuth` gate on `/crm/*`).

---

## Viewport & Technical Audit
- **Auth & Robots**: Gated behind `adminBasicAuth` (`app.ts:606-619`), returning `503` when `CRM_ADMIN_PASSWORD` is unset in production. **Missing `<meta name="robots" content="noindex, nofollow">` inside `<head>` (`lines 3-41`)**.
- **External Dependencies (`lines 7, 22`)**: Loads unpinned JIT `https://cdn.tailwindcss.com` and Google Fonts via `@import url(...)` inside `<style>`, violating zero-dependency resilience if CDN/network is restricted.
- **Line 42 CSS Bug**: Uses non-standard `light:bg-slate-50 light:text-slate-900` class (Tailwind has no `light:` variant by default) alongside `html:not(.dark)` manual CSS overrides (`29-33`).
- **Performance / Payload**: `217 KB` single HTML file with inline JSON (`line 316`).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Staleness / Contradictions vs Current Live Codebase (`2026-12-03`)**:
  - `line 316`: `"generatedAt": "2026-11-10T22:10:00Z"` — 3+ weeks stale.
  - `line 103-105`: Claims `"External Subscribers: 0"` and `"Win Downloads -> Installs: 35 -> 0"`.
  - `line 110`: Claims `"416 Sitemap URLs"` (live `sitemap.xml` is capped at exact **101 URLs** per `SEO-01`).
  - `line 163, 180`: Claims `"Locked Tiers: Monthly (£9.99/$11.99) • 6-Month (£38.99/$47.99) • Annual (£49.99/$64.99)"` — omits `Solo Annual (£29.99/$39.99)`, `Lifetime (£79.99/$99.99)`, and `Team` tiers (`DISC-02`).
  - `line 316` (`p1-2`, `p1-4`): Claims `"6.52 MB Native Rust Binary"` (live shipped EXE is `6.76 MB` / `7,085,912 B`), `"377 web cleanup guides"` (live is `380`), and `"CleanMyMac X"` (forbidden stale name per `SEO-09`!).
  - `line 316` (`p1-1`): References old `download-recovery.ts:923-927 & 1167-1170` `1.2 GB / 14.8 GB` fabricated fallbacks (which have since been removed/fixed in `download-recovery.ts:1073, 1316`!).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Executive snapshot + Top 5 actions at top |
| 2 | Write for Scannability | **Needs Work** | `line 316` fixPrompts and evidence bullets are dense monospace walls |
| 3 | Plain, Everyday Language | **Needs Work** | Heavy internal jargon (`TOFU`, `GSC`, `Play Billing 8.0.0`, `P0`) — acceptable for internal eng report, dated now |
| 4 | Action-Oriented Labels | **Pass** | `Jump to 20 Pillars`, `Export JSON`, `Reset Baseline` |
| 5 | Focus on User Outcomes | **Pass** | Focuses on Subscriber #1 blockers |
| 6 | Progressive Disclosure | **Pass** | Collapsible pillar cards |
| 7 | Helpful Microcopy at Friction | **Needs Work** | `resetAllProgress()` (`827`) still hardcodes `'55.2% F'` and `confirm()` |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | Contains stale/superseded facts (`6.52 MB`, `416 Sitemap URLs`, `CleanMyMac X`, `1.2 GB / 14.8 GB` already-fixed bugs) presented as `"Live Evidence Verified"` (`54`) |
| 9 | Write Conversationally | **Pass** | Crisp engineering critique |
| 10 | Eliminate Redundancy | **Needs Work** | Duplicates/contradicts current audit artifact |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: Clean dark slate palette, radial SVG gauge (`64-69`), 20-pillar mini-heatmap (`253`), light/dark toggle.
- **Defects**:
  - `line 54`: `"Live Evidence Verified"` green pill is misleading on a frozen `2026-11-10` file.
  - `line 7`: External `https://cdn.tailwindcss.com` JIT compiler causes FOUC and breaks offline.
  - `line 253`: `lg:grid-cols-20` is not a standard Tailwind v3 utility class (`grid-cols-12` max in default Tailwind without `gridTemplateColumns` config extension!), meaning the 20-pillar mini heatmap falls back to `sm:grid-cols-10` or breaks columns on desktop!

### What to Delete / Cut
1. **Misleading `"Live Evidence Verified"` badge (`line 54`)**: Cut or replace with `"Archived Snapshot — 2026-11-10"` (or replace the file entirely with the updated audit report).
2. **External `https://cdn.tailwindcss.com` + Google Fonts `@import` (`lines 7, 22`)**: Cut external CDN dependencies or serve `/vendor/tailwind.min.css`.
3. **Broken `lg:grid-cols-20` class (`line 253`)**: Cut or define `20: 'repeat(20, minmax(0, 1fr))'` in `tailwind.config`.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Visibility of System Status (`Fail`)**: Badge (`54`) claims `"Live Evidence Verified"` when the data was frozen `2026-11-10` and multiple listed bugs (`1.2 GB / 14.8 GB` email fallbacks, `416` sitemap URLs) are already resolved.
- **Consistency (`Fail`)**: `lg:grid-cols-20` (`253`) and `light:` (`42`) are invalid default Tailwind classes that silently no-op.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Missing `noindex` Meta (`line 3-41`)**: Relies solely on HTTP Basic Auth + `robots.txt` disallow; should include `<meta name="robots" content="noindex, nofollow">` like `crm/index.html:7`.
- **Superseded Artifact**: Should be explicitly marked archived or replaced once Phase 5 produces the updated `sweepr-cleaner-audit-report.html`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Header badge (`server/public/crm/sweepr-audit-report.html:54`) | `Live Evidence Verified` | `Historical Snapshot (2026-11-10)` | Relabeled frozen report badge from Live Evidence Verified to Historical Snapshot (2026-11-10). | None |
| Pricing lock note (`server/public/crm/sweepr-audit-report.html:163`) | `Locked Tiers: Monthly (£9.99/$11.99) • 6-Month (£38.99/$47.99) • Annual (£49.99/$64.99)` | `Tiers: Solo (£29.99/yr) &bull; Monthly (£9.99) &bull; 6-Month (£38.99) &bull; Annual (£49.99/yr) &bull; Lifetime (£79.99)` | Added Solo and Lifetime SKUs to archived pricing lock note per DISC-02. | None (`DISC-02`) |

---

## Concrete Remediation Items
1. **`[P1]` Add `<meta name="robots" content="noindex, nofollow">` and relabel badge `"Live Evidence Verified"` -> `"Archived Snapshot (2026-11-10)"` (`server/public/crm/sweepr-audit-report.html:6, 54`)** — *Principle: Visibility of System Status / SEO Hygiene* — Effort: `5 min` | Impact: `Medium`.
2. **`[P2]` Fix invalid Tailwind classes `lg:grid-cols-20` (`253`) & `light:` (`42`), and replace `cdn.tailwindcss.com` (`7`) with local `/vendor/tailwindcss-3.4.5.js` or static CSS** — *Principle: Visual Design / Offline Resilience* — Effort: `20 min` | Impact: `Low`.
