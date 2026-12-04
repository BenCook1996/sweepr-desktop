# Page Audit: `404-not-found` (`/*` unmatched routes)

## Header Metadata
- **Slug**: `404-not-found`
- **URL**: `/*` (verified via `/nonexistent-test-404`)
- **Source File & Line Range**: `server/src/app.ts:1-9925` (**no `app.notFound(...)` handler defined**; Hono falls back to default `c.text("404 Not Found", 404)`)
- **Layout System**: Hono Default Plain-Text 404 (Zero HTML, zero CSS, zero Editorial Shell)
- **Strict Page Grade**: **F** (Actively broken UX & technical failure: plain-text `"404 Not Found"`, `+590px` mobile overflow, zero navigation, zero recovery links)
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **F** (zero brand identity)
  - Pillar B (Content & UX Writing): **F** (`"404 Not Found"` fails recovery-error principles completely)
  - Pillar C (Visual Design & Signal-to-Noise): **F** (unstyled browser `<pre>` text, `+590px` mobile overflow)
  - Pillar D (34 UX Laws): **F** (zero Information Scent, zero Error Prevention/Recovery, breaks Jakob's Law)
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **F** (dead-ends organic/referral traffic)
- **Protected Registry IDs Touched / Applicable**: `SEO-06` (ensure legacy `.html` / `/bloat-watch/*` / `/vs/*` 301 redirects execute *before* `app.notFound`), `SEO-07` (custom 404 should use Editorial Shell `.site-header` & `/sweepr-editorial.css` and `noindex, follow`)

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `404` / `/nonexistent-test-404` | `404` / `/nonexistent-test-404` | `404` / `/nonexistent-test-404` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1440`) | `0px` (`docScrollWidth: 768`) | **`+590px`** (`innerWidth: 980`, `docScrollWidth: 980`, `bodyScrollWidth: 964`) |
| **Offending Overflow Elements** | None | None | `<pre>` wrapping `"404 Not Found"` (`l=8, r=972, w=964, overflowRight: 582`) — missing `<meta name="viewport">` forces `980px` desktop fallback viewport on mobile! |
| **Tap Targets `<44px` (`<24px`)** | `0` (zero links on page) | `0` (zero links on page) | `0` (zero links on page) |
| **Max Prose Line Length** | `0ch` | `0ch` | `0ch` |
| **Min Font Size / `<12px` Count** | `null` / `0` | `null` / `0` | `null` / `0` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | **No** (`0` links/CTAs) | **No** (`0` links/CTAs) | **No** (`0` links/CTAs) |

- **Single `<h1>` & Meta/OG/Canonical**: **`h1Count: 0`**, empty `<title>`, empty `metaRobots`, empty `htmlLang`, no `<meta name="viewport">`, body is raw `text/plain` `"404 Not Found"` (`viewport-data.json`).
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`); `[network/error] Failed to load resource: 404 (Not Found)`.

---

## Pillar A — De-AI, Swap Test & Proof of Work
- Completely fails brand presence: displays Hono's bare default `"404 Not Found"` string with zero SWEEPR Cleaner branding, zero reassurance, and zero Proof of Work.

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Fail** | Bare `"404 Not Found"` provides zero context on what broke or where to go. |
| 2 | Write for Scannability | **Fail** | Unstyled browser `<pre>` text with no visual hierarchy. |
| 3 | Use Plain, Everyday Language | **Fail** | Raw HTTP status code `"404 Not Found"` with no human-friendly explanation. |
| 4 | Prioritize Action-Oriented Labels | **Fail** | Zero action buttons or links on the page. |
| 5 | Focus on User Outcomes, Not Features | **Fail** | Gives visitors zero path to download, search guides, or contact support. |
| 6 | Practice Progressive Disclosure | **Fail** | No structured recovery options. |
| 7 | Provide Helpful Microcopy at Friction Points | **Fail** | **Critical `better-writing` HIGH trigger**: *"An error that names no way to recover from it"* — dead-ends the user completely. |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Fail** | Abrupt plain-text response breaks SWEEPR's Editorial Shell voice. |
| 9 | Write Conversationally | **Fail** | Non-conversational raw server string. |
| 10 | Eliminate Redundancy | **Pass** | N/A (only 3 words exist). |

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **Unstyled Plain Text & `+590px` Mobile Viewport Failure**: Without an HTML document and `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`, mobile Chrome zooms out to a `980px` layout width (`+590px` overflow), rendering tiny unreadable `"404 Not Found"` text in the top-left corner.

## What to Delete / Cut
- `server/src/app.ts` default Hono fallback behavior (`404 Not Found` plain text): Replace with a branded `app.notFound(...)` handler returning HTTP `404` HTML using `ui-shell.ts` (`renderEditorialHead`, `renderSiteHeader`, `renderSiteFooter`) for HTML `Accept` requests (while returning JSON `{ error: "not_found" }` for `/api/*`, `/v1/*`, and `/webhooks/*` paths).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Error Prevention*, *Visibility of System Status*, *Information Scent*, *Jakob's Law*, *Aesthetic-Usability Effect*, *Peak-End Rule*, *Fitts's Law* (zero clickable targets).

- **Error Prevention & Visibility of System Status** (*Interaction Mechanics*, `server/src/app.ts:9924`): An unmatched URL drops visitors into a blank dead-end with no search, no popular recovery destinations (`/`, `/clean`, `/safe-to-delete`, `/download`, `/support`), and no `404` explanation.
- **Jakob's Law & Aesthetic-Usability Effect** (*System & Design Principles / Perception & Grouping*): Users expect a branded 404 page matching the site header/footer so they know they are still on `sweeprcleaner.com` and didn't hit a broken/shut-down server (critical trust signal for downloadable Windows software!).
- **Information Scent** (*Interaction Mechanics*): Zero links or breadcrumbs to re-orient the user.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **SaaS Discovery & Trust Dead-End**: Any typoed URL (`/downloads`, `/prices`, `/ccleaner`, retired guide URLs) returns a bare `"404 Not Found"` string that looks like an abandoned or misconfigured server — catastrophic for desktop-utility trust when users are evaluating whether to install an `.exe`!
2. **SEO / Crawler Hygiene**: Custom HTML 404 MUST return HTTP status `404` with `<meta name="robots" content="noindex, follow" />` and `X-Robots-Tag: noindex, follow` (`SEO-05`), and MUST preserve all `301` redirects in `app.ts` (`SEO-06`) and JSON `404` responses on API routes.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Unmatched route body (`server/src/app.ts` fallback) | `404 Not Found` | `<h1>Page not found (404)</h1><p>This SWEEPR Cleaner URL does not exist or has moved. Download our 6.76 MB native Rust cleaner, verify a folder path, or browse our storage guides below.</p><div class="ed-actions"><a href="/download" class="ed-btn-primary btn-press">Download Free Cleaner (6.76 MB)</a><a href="/safe-to-delete" class="ed-btn-secondary btn-press">Check Folder Safety</a><a href="/clean" class="ed-btn-secondary btn-press">Browse 69 Cleanup Guides</a><a href="/" class="ed-btn-secondary btn-press">Go to Homepage</a><a href="/support" class="ed-btn-secondary btn-press">Contact Support</a></div>` | R2 Refined: anchored 404 recovery copy in SWEEPR's 6.76 MB cleaner and converted noun-only buttons to verb-first labels. | `SEO-06`, `SEO-07` (uses `ui-shell.ts` `.site-header` & `/sweepr-editorial.css`, `noindex, follow`) |

---

## Concrete Remediation Items
- **[P0]** `server/src/app.ts:9923` — **Implement Custom Editorial Shell `app.notFound` Handler**: Return JSON `{ ok: false, error: "not_found" }` (404) for `/api/*`, `/v1/*`, `/webhooks/*`, and return a full `ui-shell.ts` Editorial HTML 404 page (`status: 404`, `noindex, follow`, `<meta name="viewport">`, single `<h1>`, recovery CTAs to `/`, `/download`, `/clean`, `/safe-to-delete`, `/support`) for browser HTML requests. Fixes `+590px` mobile overflow and dead-end UX immediately.
