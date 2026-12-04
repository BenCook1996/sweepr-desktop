# Page Audit: `bloat-watch-retired` (`/bloat-watch` & `/bloat-watch/:slug` Redirects)

## Header Metadata
- **Slug**: `bloat-watch-retired`
- **URL / Trigger**: `GET /bloat-watch` (`301 -> /state-of-windows-storage`), `GET /bloat-watch/:slug` (`BLOAT_WATCH_SLUG_REDIRECTS` `301 -> /clean/...` or `/state-of-windows-storage`)
- **Source File & Line Range**: `server/src/seo/bloat-watch.ts:1-1037`; redirect logic in `server/src/app.ts:1037-1045, 1141, 1174-1188`
- **Layout System**: HTTP `301` Redirect (live); Unreachable Legacy Inline SSR (`renderBloatWatchIndexHtml` at `836-925` and `renderBloatWatchPostHtml` at `927-1037`)
- **Strict Page Grade**: **C+** (Live 301 redirect architecture cleanly consolidates Bloat Watch backlinks into `/state-of-windows-storage` and indexed `/clean/...` guides per `SEO-06`, but `bloat-watch.ts` contains **700+ lines of unreachable legacy SSR HTML**, `14-day` / legacy `#111613` dark header / `📊` emoji (`913`) / `2026-10`–`2026-11` seed templates, and `buildDraftTemplates` still generates `/bloat-watch/<slug>` self-links (`157, 169`) pointing at a retired route!)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B** (VM benchmark methodology is strong, though dead templates carry minor polish flaws)
  - **Pillar B (Content & UX Writing)**: **B-**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C** (unreachable legacy `#111613` dark navbar + `#f4f5f3` inline CSS)
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B-**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C** (live 301s pass; dead code & hardcoded `£49.99/yr` currency in `1030` + missing `attribution.js` in `892, 978`)
- **Protected Registry IDs**: `SEO-06` (`/bloat-watch -> /state-of-windows-storage` 301), `SEO-07` (no emojis on Editorial pages), `SEO-10` (`/bloat-watch/:slug` contract).

---

## Viewport & Technical Audit (Code-Level Verification)
- **Live Redirect Verification (`server/src/app.ts:1037-1045, 1141, 1174-1188`)**:
  - `GET /bloat-watch` -> `301` to `/state-of-windows-storage` (`1141`).
  - `GET /bloat-watch/:slug`: `BLOAT_WATCH_SLUG_REDIRECTS` (`1037-1045`) maps 7 canonical slugs to indexed `/clean/folder/...` and `/clean/app/...` targets (`301`). Dynamic DB fallback (`1182-1187`) checks `!isPseoSlugNoindexed(post.clean_item_slug)` before redirecting (`SEO-01` compliant — avoids 301 -> noindex chains).
  - Unmatched `/bloat-watch/unknown` -> `404` plain text (`app.ts:1183`).
- **Dead SSR Code Defects (`server/src/seo/bloat-watch.ts:836-1037`)**:
  - **Unreachable HTML Renderers**: `renderBloatWatchIndexHtml()` (`836-925`) and `renderBloatWatchPostHtml()` (`927-1037`) are never mounted in `app.ts`.
  - **Emoji & Legacy UI**: Line `913` renders `📊 Looking for the aggregate 2026 dataset...`; uses `#111613` dark `<header>` and `#f4f5f3` background instead of Editorial Shell.
  - **Hardcoded Currency (`1030`)**: `"Get SWEEPR Pro (£49.99/yr)"` hardcodes GBP without geo-pricing.
  - **Raw `article_markdown` Dump (`1017`)**: Renders raw Markdown syntax (`##`, `**`, backticks) inside a `white-space:pre-wrap` `<div>` instead of parsed HTML!
  - **Broken Canonical Links in Draft Generator (`157, 169`)**: `buildDraftTemplates()` still emits `https://sweeprcleaner.com/bloat-watch/${opts.slug}` in Reddit/Press outreach drafts (which now 301-redirects or 404s if unseeded in `BLOAT_WATCH_SLUG_REDIRECTS`)!
  - **Missing `attribution.js`**: Lines `892` and `978` load `analytics.js` without `attribution.js`.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Strengths**: Concrete before/after GB benchmarks, Windows 11 Build 26100/26200 citations, PowerShell verification one-liners (`154`), and honest caveats.
- **Weaknesses**: `ensureBloatWatchSeeded` (`386-525`) still references `windows-11-24h2-8gb-update-cache-bug` and `logitech-ghub-2026-media-blob-leak` (two overlapping Logitech seeds in the same table).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Redirects immediately to canonical guide or benchmark report |
| 2 | Write for Scannability | **Fail** | Dead renderer `1017` prints raw unparsed Markdown (`##`, `**`) inside a `pre-wrap` box |
| 3 | Plain, Everyday Language | **Pass** | Clear engineering language |
| 4 | Action-Oriented Labels | **Pass** | `"View 2026 State of Windows Storage Report →"` |
| 5 | Focus on User Outcomes | **Pass** | Focuses on GB reclaimed and preserved profiles |
| 6 | Progressive Disclosure | **Pass** | Live 301 targets handle disclosure well |
| 7 | Helpful Microcopy at Friction | **Needs Work** | Unmatched `/bloat-watch/:slug` falls through to bare plain-text `404 Not Found` (`app.ts:1183`) instead of redirecting to `/state-of-windows-storage` |
| 8 | Voice Consistent, Tone Fits Context | **Pass** | Calm, empirical tone |
| 9 | Write Conversationally | **Pass** | Direct and practical |
| 10 | Eliminate Redundancy | **Needs Work** | `200` lines of dead HTML renderers (`836-1037`) + duplicate Logitech seed (`446` vs `506`) |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Dead Code Drift**: Legacy `#111613` dark header + raw Markdown `pre-wrap` dump (`1017`) + `📊` emoji (`913`) in unreachable renderers.

### What to Delete / Cut
1. **Unreachable HTML renderers (`bloat-watch.ts:836-1037`)**: Delete or mark `@deprecated` if unused by tests (`renderBloatWatchIndexHtml`, `renderBloatWatchPostHtml`).
2. **Stale `/bloat-watch/${opts.slug}` URLs in `buildDraftTemplates` (`bloat-watch.ts:157, 169`)**: Cut `/bloat-watch/...` and point outreach/Reddit drafts directly to the canonical `/clean/${opts.cleanItem.category}/${opts.cleanItem.slug}` and `/state-of-windows-storage` URLs!
3. **Emoji `📊` (`bloat-watch.ts:913`)**: Cut if renderer is retained.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Error Prevention (`Needs Work`)**: Any unmatched `/bloat-watch/anything` returns plain-text `404` (`app.ts:1183`) with `+590px` mobile overflow instead of `301` to `/state-of-windows-storage` or custom HTML 404.
- **Consistency (`Needs Work`)**: Outreach draft generator (`157, 169`) generates retired `/bloat-watch/` URLs instead of canonical `/clean/*` URLs.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **SEO Redirect Integrity (`SEO-06` / `SEO-10`)**: All 7 `BLOAT_WATCH_SLUG_REDIRECTS` (`app.ts:1038-1044`) point to **indexed** `/clean/*` pages (verified against `clean-items.json`: `windows-11-24h2-update-cache-8gb-bug`, `nvidia-dxcache`, `steam-depotcache`, `logitech-ghub-installer-cache`, `elgato-streamdeck-cache`, `comfyui-temp-output-cache`).
- **IndexNow Guard**: `publishBloatWatchPost()` (`808-820`) would still ping IndexNow with retired `/bloat-watch/...` URLs if triggered from CRM! Should ping canonical `/clean/...` or `/state-of-windows-storage` instead.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Reddit draft CTA (`server/src/seo/bloat-watch.ts:157`) | `Full folder breakdown & safe cleanup steps: https://sweeprcleaner.com/bloat-watch/${opts.slug} (and canonical path reference: https://sweeprcleaner.com/clean/${opts.cleanItem.category}/${opts.cleanItem.slug})` | `Full folder breakdown & safe cleanup steps: https://sweeprcleaner.com/clean/${opts.cleanItem.category}/${opts.cleanItem.slug} (see aggregate benchmark: https://sweeprcleaner.com/state-of-windows-storage)` | Replaced retired /bloat-watch/ Reddit URL with canonical /clean/ and /state-of-windows-storage links. | None (`SEO-06` preserved) |
| Press pitch URL (`server/src/seo/bloat-watch.ts:169`) | `- Full methodology & PowerShell reproduction script: https://sweeprcleaner.com/bloat-watch/${opts.slug}` | `- Full methodology & PowerShell reproduction script: https://sweeprcleaner.com/state-of-windows-storage` | Replaced retired /bloat-watch/ press pitch URL with canonical /state-of-windows-storage. | None |

---

## Concrete Remediation Items
1. **`[P1]` Update `buildDraftTemplates()` (`bloat-watch.ts:157, 169`) and `publishBloatWatchPost()` (`808, 819`) to emit canonical `/clean/...` and `/state-of-windows-storage` URLs instead of retired `/bloat-watch/...`** — *Principle: Redirect Hygiene / Information Scent* — Effort: `10 min` | Impact: `Medium`.
2. **`[P2]` Redirect unmatched `/bloat-watch/:slug` or serve custom HTML 404 (`app.ts:1183`)** — *Principle: Error Prevention* — Effort: `5 min` | Impact: `Low`.
3. **`[P2]` Audit tests for `renderBloatWatchIndexHtml` / `renderBloatWatchPostHtml` (`bloat-watch.ts:836-1037`) and prune dead HTML if unreferenced** — *Principle: Code Hygiene* — Effort: `15 min` | Impact: `Low`.
