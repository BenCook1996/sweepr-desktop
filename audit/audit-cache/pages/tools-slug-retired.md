# Page Audit: `tools-slug-retired` (`/tools/:slug` Redirects & Dead SSR Renderer)

## Header Metadata
- **Slug**: `tools-slug-retired`
- **URL / Trigger**: `GET /tools/:slug` (`RETIRED_TOOL_REDIRECTS` 10 slugs -> `301` redirect to `/clean/...`; `pc-cache-calculator` -> `301` self/canonical; unmatched -> `404`)
- **Source File & Line Range**: `server/src/transactional-tools.ts:1-749` (mounted at `server/src/app.ts:1102-1124`)
- **Layout System**: HTTP `301` Redirect (live); Unreachable Legacy Inline SSR (`renderTransactionalToolPage` at `414-748`, distinct from Editorial Shell!)
- **Strict Page Grade**: **D+** (Live 301 redirects to canonical `/clean/...` guides work cleanly per `SEO-10`/`SEO-02`, EXCEPT **the dead `renderTransactionalToolPage()` function (`414-748`) and `TRANSACTIONAL_TOOLS` array (`25-394`) remain exported and unremoved**, containing **stale `14-day` strings (`422`, `636`)**, **broken/non-existent `targetCleanSlugs`** (`adobe-media-cache`, `pip-cache`, `delivery-optimization`), **legacy pre-Editorial CSS**, **emoji badges (`⚡`, `🎮`, `🖱️`, `🔒`, `📋`, `🔍`) forbidden by `SEO-07`**, and **unrecognized `allow` / missing `og:image`**; plus `app.ts:1107-1109` has an unreachable/dead `if (slug === "pc-cache-calculator")` inside `/tools/:slug` after line 1091 already registered `/tools/pc-cache-calculator`!)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **C** (dead SSR template uses emoji hero badges & 14-day copy)
  - **Pillar B (Content & UX Writing)**: **C**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **D** (dead SSR template uses legacy `#f4f5f3` non-Editorial CSS + emoji buttons)
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **D+** (dead code drift + 301 redirect map OK)
- **Protected Registry IDs**: `SEO-06` (301 canonical redirects), `SEO-07` (forbidden emojis on editorial pages), `SEO-10` (`/tools/:slug` contract), `CRM-06` (`checker_cta_copy_v1` Variant B referenced at `422`).

---

## Viewport & Technical Audit (Code-Level Verification)
- **Live Routing (`server/src/app.ts:1102-1124`)**:
  - `GET /tools/pc-cache-calculator` is matched at `app.ts:1091`. Line `1107-1109` inside `/tools/:slug` checks `if (slug === "pc-cache-calculator") return c.redirect("/tools/pc-cache-calculator", 301)` — which only triggers for `/tools/pc-cache-calculator.html` or uppercase variants.
  - All `10` slugs in `TRANSACTIONAL_TOOLS` (`discord-cache-cleaner`, `steam-cache-cleaner`, `logitech-ghub-cleaner`, `elgato-streamdeck-cleaner`, `valorant-logs-cleaner`, `nvidia-shader-cleaner`, `adobe-media-cache-cleaner`, `jetbrains-gradle-cleaner`, `windows-24h2-update-cleaner`, `ai-model-cache-cleaner`) are **100% shadowed by `RETIRED_TOOL_REDIRECTS` (`396-407`)**, returning `301` to `/clean/...` (`app.ts:1110-1112`).
  - Therefore, `renderTransactionalToolPage()` (`414-748`, **335 lines**) is **unreachable dead code** in production (unless a test calls it directly).
- **Dead Template Defects (`transactional-tools.ts:414-748`)**:
  - **Stale `14-day` copy**: Line `422` (`"Get the 5-Device Pro Licence (14-Day Guarantee) →"`) and line `636` (`"14-Day Guarantee"`).
  - **Emoji Bloat**: Lines `33, 70, 106, 142, 178, 214, 250, 286, 322, 365, 618, 636, 645, 653, 704, 705, 743` inject 16+ raw emojis (`⚡`, `🎮`, `🖱️`, `🎛️`, `🎯`, `🟢`, `🎬`, `💻`, `🪟`, `🤖`, `⬇`, `🔒`, `📋`, `🔍`), violating `SEO-07` Editorial hygiene.
  - **Broken `targetCleanSlugs` in `TRANSACTIONAL_TOOLS`**: `255` (`adobe-media-cache`), `291, 370` (`pip-cache`), `331` (`delivery-optimization`) do NOT exist in `clean-items.json`.
  - **UI Shell Drift**: Uses custom inline `<style>` with `#f4f5f3` legacy background and lacks `/sweepr-editorial.css`, `ui-shell.ts`, `og:image`, and mobile hamburger drawer.
  - **Silent Error Catch**: `runToolAudit()` (`742`) has `} catch (e) {}`.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: Live 301 targets (`/clean/...`) pass; dead template `TRANSACTIONAL_TOOLS` contains solid app-specific PowerShell commands & path lists, tarnished by emoji badges (`⚡ 1-CLICK DISCORD CACHE`) that read like generic commodity cleaner banners.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Live 301 lands directly on `/clean/:cat/:slug` Direct Answer |
| 2 | Write for Scannability | **Needs Work** | Dead template `598-639` stacks badge + H1 + callout + subtitle + 2 CTAs + 3 KPIs inside one giant white `<header>` |
| 3 | Plain, Everyday Language | **Pass** | Clear folder paths |
| 4 | Action-Oriented Labels | **Needs Work** | Dead template `618` includes `⬇` and `.exe`; `653` includes `🔍` |
| 5 | Focus on User Outcomes | **Pass** | Preserves saves/settings |
| 6 | Progressive Disclosure | **Pass** | Live 301 target handles disclosure cleanly |
| 7 | Helpful Microcopy at Friction | **Fail** | Dead template `runToolAudit()` (`742`) silently catches errors (`catch (e) {}`) |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | Dead template `422` & `636` hardcode stale `14-Day Guarantee` |
| 9 | Write Conversationally | **Pass** | Good technical clarity |
| 10 | Eliminate Redundancy | **Fail** | `370` lines of unreachable `TRANSACTIONAL_TOOLS` + `renderTransactionalToolPage` duplicate `/safe-to-delete` and `/clean/*` |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Dead Code / Visual Drift**: `renderTransactionalToolPage` uses legacy `#f4f5f3` styling, `#111613` dark secondary buttons, and emoji prefixes instead of the Editorial Shell.

### What to Delete / Cut
1. **Unreachable `renderTransactionalToolPage()` & `TRANSACTIONAL_TOOLS` (`transactional-tools.ts:25-394, 409-748`)**: Deprecate or remove dead SSR renderer (or check if any unit test imports `renderTransactionalToolPage` / `TRANSACTIONAL_TOOLS` first!). If tests require keeping it exported, update `422` and `636` from `14-Day` to `30-Day`, strip emojis, and fix `targetCleanSlugs`.
2. **Stale `14-Day` copy (`transactional-tools.ts:422, 636`)**: Must be eliminated even if kept for tests so global repo grep stays clean (`DISC-01`).

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Jakob's Law / Consistency (`Fail`)**: If `renderTransactionalToolPage` were ever hit (e.g., if a slug were removed from `RETIRED_TOOL_REDIRECTS`), users would hit a jarring legacy `#f4f5f3` UI instead of the Editorial Shell.
- **Visibility of System Status (`Fail`)**: `runToolAudit()` (`742`) has silent `catch (e) {}`.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DISC-01**: `transactional-tools.ts:422, 636` contain stale `14-Day` copy.
- **Redirect Hygiene (`SEO-06` / `SEO-10`)**: All 10 entries in `RETIRED_TOOL_REDIRECTS` (`396-407`) point cleanly to valid **indexed** `/clean/*` targets (`301`), zero redirect-to-noindex chains (`SEO-01`).

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Dead CTA Variant B (`server/src/transactional-tools.ts:422`) | `Get the 5-Device Pro Licence (14-Day Guarantee) →` | `Get 5-Device Pro (30-Day Guarantee) &rarr;` | Synced dead Variant B reference to 30-Day Guarantee matching experiments.ts. | `CRM-06` / `SEO-10` (check tests before editing) |
| Dead KPI Safety Box (`server/src/transactional-tools.ts:636`) | `🔒 Zero-Telemetry Offline Mode • 7-Day Undo Quarantine (2–10 GB budget, 5 GB default) • 14-Day Guarantee` | `Zero-Telemetry Offline Mode &bull; 7-Day Undo Quarantine (5 GB default) &bull; 30-Day Guarantee (14-Day Monthly)` | Stripped lock emoji and updated 14-Day to 30-Day Guarantee (14-Day Monthly). | `SEO-07` (removes emoji) |

---

## Concrete Remediation Items
1. **`[P0]` Replace stale `14-Day` strings in `server/src/transactional-tools.ts:422, 636` with `30-Day Guarantee (14-Day Monthly)`** — *Principle: DISC-01* — Effort: `5 min` | Impact: `Medium`.
2. **`[P2]` Check test suite dependencies (`server/test/`) for `renderTransactionalToolPage` & `TRANSACTIONAL_TOOLS`; remove dead SSR code or align its shell to `ui-shell.ts` and strip emojis (`SEO-07`)** — *Principle: Code & Design System Hygiene* — Effort: `30 min` | Impact: `Low`.
3. **`[P2]` Fix broken `targetCleanSlugs` (`255, 291, 331, 370`) to match `clean-items.json` slugs** — *Principle: Data Integrity* — Effort: `5 min` | Impact: `Low`.
