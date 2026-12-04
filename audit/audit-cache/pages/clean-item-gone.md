# Page Audit: `clean-item-gone` (`410 Gone` / Retired pSEO Sub-Cache)

## Header Metadata
- **Slug**: `clean-item-gone`
- **URL / Trigger**: `GET /clean/:category/:slug` when `getPseoRouteDisposition()` returns `{ action: "gone", parentTarget }` (`RETIRED_VARIANT_SUFFIX_RE` matching a noindexed parent, e.g., `/clean/app/zen-browser-gpu-shader-cache`) -> HTTP `410 Gone`, `X-Robots-Tag: noindex, nofollow`
- **Source File & Line Range**: `server/src/pseo.ts:185-215` (mounted at `server/src/app.ts:1239-1243`)
- **Layout System**: Editorial Shell (`ui-shell.ts` + `sweepr-editorial.css`)
- **Strict Page Grade**: **B-** (Clean HTTP `410 Gone` semantics, Editorial Shell parity, clear recovery CTAs to `/clean` and `/safe-to-delete`, and proper `noindex, nofollow` — held back by `X-Robots-Tag` + `meta robots` mismatch risk, missing `parentTarget` link when available, and systemic `+18px` Editorial header mobile overflow.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B**
  - **Pillar B (Content & UX Writing)**: **B**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **B**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **B-**
- **Protected Registry IDs**: `SEO-01` (excluded from `sitemap.xml`), `SEO-05` (`noindex, nofollow`), `SEO-07` (Editorial Shell `.site-header` + `/sweepr-editorial.css`).

---

## Viewport & Technical Audit
- **HTTP Status & Headers**: Returns `410` with `X-Robots-Tag: noindex, nofollow` (`app.ts:1241-1242`) and `<meta name="robots" content="noindex, nofollow">` (`pseo.ts:194`).
- **Metadata**: Title `"410 Gone — Retired Sub-Cache Guide | SWEEPR Cleaner"` (`50` chars); single `<h1>` (`"This sub-cache guide has been permanently retired"`).
- **Inherited Editorial Shell Telemetry (`390px`)**: Inherits systemic **`+18px` mobile header overflow** (`div.header-controls` / `#siteMobileMenuBtn` at `r=408px`) and `Permissions-Policy` `'shared-autofill'` warning. Zero contrast errors (`#ffffff` on `#0d6847` = `6.80:1`).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Passes** — candidly explains why the URL returns 410 (`"retired synthetic sub-cache page"`) instead of a generic error. However, `"synthetic sub-cache page"` is internal SEO terminology that confuses end users arriving from old bookmarks or AI links.
- **AI Tells**: Em-dash in `<title>` (`"410 Gone — Retired Sub-Cache Guide"`).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Status label + H1 immediately explain retirement |
| 2 | Write for Scannability | **Pass** | 1 short paragraph + 2 CTAs |
| 3 | Plain, Everyday Language | **Needs Work** | `pseo.ts:204` says `"retired synthetic sub-cache page"`, which is internal SEO jargon |
| 4 | Action-Oriented Labels | **Pass** | `"Browse Active Storage Guides"`, `"Open Path Safety Checker"` |
| 5 | Focus on User Outcomes | **Pass** | Routes user to active guides or path checker |
| 6 | Progressive Disclosure | **Pass** | Minimal recovery surface |
| 7 | Helpful Microcopy at Friction | **Needs Work** | `getPseoRouteDisposition()` passes `parentTarget` (`app.ts:1240`), yet `renderPseoGonePage(category, slug)` drops `parentTarget` instead of offering a link to the parent guide when present |
| 8 | Voice Consistent, Tone Fits Context | **Pass** | Calm, direct tone |
| 9 | Write Conversationally | **Pass** | Clear and non-robotic |
| 10 | Eliminate Redundancy | **Pass** | Concise |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: Uses clean `.ed-article` card (`820px` max-width) and `.ed-actions` stack; zero clutter.
- **Defects**: Systemic `+18px` Editorial header overflow at `390px` (`sweepr-editorial.css`); `div.ed-verdict-label` renders at `0.74rem` (`11.8px`).

### What to Delete / Cut
1. **Internal SEO jargon (`pseo.ts:204`)**: Cut `"retired synthetic sub-cache page"` -> replace with `"retired cache reference page"`.
2. **Self-referential canonical on `410` (`pseo.ts:186, 193`)**: While harmless with `noindex, nofollow`, keeping `canonical` pointing to a 410 URL is unnecessary; keep or omit cleanly.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Information Scent / Error Prevention (`Needs Work`)**: Users landing on a 410 for e.g. `/clean/app/slack-desktop-service-worker-cachestorage` aren't given a direct link to the parent item (`/clean/app/slack-desktop-cache`) even though `disposition.parentTarget` was already computed at `app.ts:1240`.
- **Fitts's Law (`Needs Work`)**: Inherits mobile header `+18px` overflow and `<44px` footer links (`40px` min-height in `sweepr-editorial.css:840`).

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Recovery Funnel**: Good fallback into `/clean` and `/safe-to-delete`, keeping cold organic visitors in the discovery loop.
- **Privacy**: Loads `attribution.js` + `analytics.js` via `renderEditorialHead`, inheriting the pre-consent `attribution.js` cookie issue (`CRM-01`).

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| 410 Body Copy (`server/src/pseo.ts:202-204`) | `<h1 class="ed-h1">This sub-cache guide has been permanently retired</h1><p>The URL <code class="ed-code">/clean/${esc(category)}/${esc(slug)}</code> is a retired synthetic sub-cache page that has been permanently removed.</p>` | `<h1 class="ed-h1">This cleanup guide is no longer active</h1><p>The path <code class="ed-code">/clean/${esc(category)}/${esc(slug)}</code> has been retired. Browse all 69 active guides or check a folder path below.</p>` | Replaced /clean/... ellipsis placeholder and consolidated overclaim with exact TS template interpolation and accurate retirement copy. | None (`SEO-05` `410` + `noindex, nofollow` preserved) |

---

## Concrete Remediation Items
1. **`[P1]` Replace internal `"synthetic sub-cache page"` jargon with user-friendly explanation (`server/src/pseo.ts:202-204`)** — *Principle: Plain Language* — Effort: `5 min` | Impact: `Low`.
2. **`[P2]` Pass `disposition.parentTarget` into `renderPseoGonePage` as an optional secondary link (`server/src/pseo.ts:185`, `server/src/app.ts:1242`)** — *Principle: Information Scent / Error Recovery* — Effort: `15 min` | Impact: `Medium`.
3. **`[P1]` Fix systemic `+18px` Editorial Header mobile overflow (`server/public/sweepr-editorial.css:119-213`)** — *Principle: Responsiveness* — Effort: `30 min` | Impact: `High`.
