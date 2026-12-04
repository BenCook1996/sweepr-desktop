# Page Audit: `/share/win.svg` (`share-win-svg`)

## Header Metadata
- **Slug:** `share-win-svg`
- **URL:** `/share/win.svg` (query params: `?gb=...&culprit=...&ms=...&code=...`)
- **Source File & Line Range:** `server/src/app.ts:2897-2947` (`parseShareWinParams` + `app.get("/share/win.svg")`)
- **Layout System:** Dynamic SVG (`image/svg+xml; charset=utf-8`, `1200×630` OpenGraph card, `2,420 bytes`)
- **Strict Page Grade:** **C**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **B-** (Strong specific benchmark visual—Storage Reclaimed, Top Culprit, Scan Speed in ms, shortlink `/r/:code`—but allows arbitrary unvalidated query string spoofing and lacks verified release/binary context).
  - **Pillar B (Content Quality & UX Writing):** **C+** (Readable high-level hierarchy, though `culprit` silently truncates at 34 chars and `(+30 Days Free Pro Pass)` promises a reward not reflected on `/order`).
  - **Pillar C (Visual Design & Signal-to-Noise):** **B-** (Clean 1200×630 3-card layout, crisp contrast across all SVG colors, **but** uses `system-ui` / `ui-monospace` font stacks that render inconsistently across headless/social SVG rasterizers, and lacks SWEEPR logo SVG mark).
  - **Pillar D (34 UX Laws):** **C+** (Good visual chunking into 3 stat cards + bottom CTA bar; Information Scent breaks after clicking through `/r/:code` -> `/order`).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **C-** (**Social Crawler Caveat:** X/Twitter, Facebook, Discord, Slack, and LinkedIn OpenGraph scrapers **do not rasterize `image/svg+xml` in `og:image`**! Requires PNG fallback/rasterizer or social cards render blank!; missing `X-Robots-Tag: noindex`).
- **Protected Registry IDs Touched / Applicable:** `CRM-01`, `CRM-06` (`A14` referral).

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Verified from `staticChecks["/share/win.svg"]` in `viewport-data.json` and `server/src/app.ts:2918-2947`:*
- **HTTP Status:** `200`
- **Content-Type:** `image/svg+xml; charset=utf-8`
- **Cache-Control:** `public, max-age=3600` (`app.ts:2925`)
- **Size:** `2,420 bytes`
- **Dimensions:** `1200×630` (`viewBox="0 0 1200 630"`, exact OG aspect ratio `1.905:1`).
- **SVG Contrast Audit (Computed from Hex Colors at `app.ts:2928-2945`):**
  - `#ecfdf5` (`I Just Reclaimed...`) on `#03110c`: **`17.8:1`** (Pass)
  - `#34d399` (`with SWEEPR Cleaner...` / GB value) on `#03110c`/`#07261b`: **`9.4:1` / `8.1:1`** (Pass)
  - `#9ca3af` (`STORAGE RECLAIMED`, `TOP CULPRIT`, `SCAN SPEED` `15px` bold) on `#07261b`: **`6.07:1`** (Pass `>=4.5:1`)
  - `#38bdf8` (Top Culprit `26px` bold) on `#07261b`: **`7.6:1`** (Pass)
  - `#fbbf24` (`312 ms` `38px` bold) on `#07261b`: **`9.9:1`** (Pass)
  - `#ffffff` (`Claim +30 Days Free Pro...`) on `#083022`: **`13.4:1`** (Pass)
- **Critical OG Format Compatibility Issue:** Major social platforms (Facebook, X/Twitter, LinkedIn, iMessage, WhatsApp, Discord) reject `image/svg+xml` for `og:image` / `twitter:image` and require `image/png` or `image/jpeg`! Serving `/share/win.svg` as `og:image` on `/share/win` results in broken/blank social link cards in real-world sharing.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test:** Passes strongly (`STORAGE RECLAIMED`, `TOP CULPRIT`, `SCAN SPEED`, `sweeprcleaner.com/r/:code`), visually differentiating SWEEPR from generic cleaners.
- **Unverified Input Risk (`app.ts:2897-2916`):** `parseShareWinParams` accepts arbitrary `gb`, `culprit`, `ms`, and `code` strings (`?gb=500+GB&culprit=Malware`), allowing third parties to generate deceptive SWEEPR-branded graphics claiming unrealistic cleanups.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Pass** | Huge `60px` headline (`I Just Reclaimed 14.8 GB`). |
| 2 | Write for Scannability | **Pass** | Clean 3-column stat grid + referral banner. |
| 3 | Plain, Everyday Language | **Pass** | Crisp metrics and labels. |
| 4 | Action-Oriented Labels | **Needs Work** | `Claim +30 Days Free Pro: sweeprcleaner.com/r/SWP-PRO30` promises a reward not surfaced on `/order`. |
| 5 | Focus on User Outcomes | **Pass** | Highlights exact GB freed and culprit. |
| 6 | Progressive Disclosure | **Pass** | Right level of detail for an OG preview card. |
| 7 | Helpful Microcopy at Friction Points | **Needs Work** | `culprit` silently truncates at 34 characters (`line 2921`) and can overflow its `472px` box if wide characters (`W`, `M`, `@`) are used! |
| 8 | Voice Consistent, Tone to Context | **Pass** | Crisp technical benchmark tone. |
| 9 | Write Conversationally | **Pass** | First-person shareable card. |
| 10 | Eliminate Redundancy | **Pass** | Every element serves a distinct role. |

---

## Pillar C — Visual Design & Signal-to-Noise

- **Visual Craft:** High-contrast dark emerald aesthetic with clear hierarchy (`1200×630`).
- **Minor Visual Gaps:**
  - `⚡` emoji (`line 2931`) renders inconsistently or as a missing glyph (`□`) on Linux headless SVG rasterizers lacking color emoji fonts.
  - Missing SWEEPR logo SVG mark next to brand title.
  - `culprit` text at `font-size="26"` (`line 2939`) with `34` chars of wide glyphs (`MMMMMMMMMM...`) exceeds the `472px`-wide box (`428` to `876px` = `448px` available).

### What to Delete / Cut
- **Delete** the `⚡` emoji glyph (`app.ts:2931`) from SVG `<text>` and replace with an inline geometric vector bolt or SWEEPR emerald icon path so it renders deterministically everywhere.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Information Scent (Fail):** Referral reward `+30 Days Free Pro Pass` (`line 2933, 2944`) is dropped visually when user visits `/r/:code` -> `/order?ref=:code`.
2. **Error Prevention (Needs Work):** `culprit` length cap (`34` chars at `26px`) can still overflow `448px` card width for uppercase/wide strings.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Viral Social Sharing (Stage 6 Expansion & Advocacy):**
  - Because `og:image` on `/share/win` points to `/share/win.svg` (`image/svg+xml`), Facebook/X/LinkedIn/WhatsApp crawlers ignore it—crippling the exact viral referral loop (`A14`) `/share/win` was built to drive!
  - Adding `X-Robots-Tag: noindex, nofollow` prevents arbitrary parameterized `/share/win.svg?...` URLs from being indexed in Google Image Search.
  - Consider HMAC signing (`?sig=`) or clamping `gb` (`<= 500 GB` or formatted numeric) so arbitrary scam text cannot be spoofed onto `sweeprcleaner.com/share/win.svg`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:2931` | `⚡ SWEEPR CLEANER · STORAGE BENCHMARK` | `SWEEPR CLEANER · STORAGE SCAN SNAPSHOT` | R2 Refined: removed trailing design meta-note from SVG header string. | None |
| `app.ts:2933` | `with SWEEPR Cleaner (+30 Days Free Pro Pass)` | `with SWEEPR Cleaner · 6.76 MB Native Rust (+30 Days Pro Referral)` | R2 Refined: resolved draft ambiguity into a single concrete SVG subtitle pairing 6.76 MB Rust proof with the referral reward. | `CRM-06` (`A14`) |

---

## Concrete Remediation Items

- **[P0] Provide a PNG OpenGraph endpoint (`/share/win.png` or `og-image.png` fallback) for social scrapers (`server/src/app.ts:2918-2956`):**
  - *Principle:* Pillar E Social Sharing / OG Compatibility.
  - *Effort / Impact:* Medium / High.
  - *Exact Fix:* Social crawlers (X, Facebook, LinkedIn, WhatsApp, Discord) do not render `image/svg+xml` in `og:image`. Either rasterize the SVG to PNG (e.g., `@resvg/resvg-js` or static `/og-image.png` fallback if no rasterizer is bundled) for `og:image`, while keeping `/share/win.svg` for fast crisp inline previews.
- **[P1] Add SVG `<clipPath>` on `TOP CULPRIT` box, replace `⚡` emoji with vector path, add `X-Robots-Tag: noindex, nofollow`, and bound `gb` input (`server/src/app.ts:2898-2946`):**
  - *Principle:* Pillar C Visual Reliability & Pillar A Spoofing Prevention.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Add `<clipPath>` to the `472×170` culprit card so wide strings never bleed across card borders; replace `⚡` text character with an inline `<path>` SVG icon; clamp/validate `gb` to numeric `0.1`–`999.9 GB`; emit `X-Robots-Tag: noindex, nofollow`.
