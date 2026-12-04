# Page Audit: `privacy` (`/privacy`)

## Header Metadata
- **Slug**: `privacy`
- **URL**: `/privacy` (`https://sweeprcleaner.com/privacy`)
- **Source File & Line Range**: `server/public/privacy.html:1-228` (served at `server/src/app.ts:994-998`; `/privacy.html` 301-redirects to `/privacy`)
- **Layout System**: Editorial Shell (`sweepr-editorial.css`)
- **Strict Page Grade**: **F** (Actively contradicts live website code & UK PECR/GDPR defaults — **names phantom ad trackers (`Bing`, `Reddit`, `OpenAI`) absent from code/CSP while omitting active `Microsoft Clarity`**, and claims local/privacy defaults while `attribution.js` drops 3 persistent 90-day cookies on `/privacy` itself prior to consent)
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **C**
  - Pillar B (Content & UX Writing): **C**
  - Pillar C (Visual Design & Signal-to-Noise): **C**
  - Pillar D (34 UX Laws): **C**
  - Pillar E (SaaS Lifecycle, Privacy/Legal Irony & Technical UX): **F**
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (in `sitemap.xml`), `SEO-06` (`/privacy.html` 301->`/privacy`), `SEO-07`, `SEO-08`, `CRM-01` (`attribution.js` pre-consent cookies), `CRM-02` (`analytics.js` Clarity + GA4 + Meta + Consent Mode v2)

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/privacy` | `200` / `/privacy` | `200` / `/privacy` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | **`+18px`** (`docScrollWidth: 390`, `bodyScrollWidth: 408`) |
| **Offending Overflow Elements** | None | None | `div.header-controls` (`l=208, r=408, +18px`), `button#siteMobileMenuBtn` (`l=349, r=408, +18px`) |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`28 (9)`** — `a.brand-link` (`176×34`), `Home` (`38×20`), `Safe-to-Delete Path Checker` (`219×19`), `/login` (`44×19`), `Cookie Preferences` (`147×19`), `/delete-account` (`126×19`), `About` (`46×19`) |
| **Max Prose Line Length** | `62ch` (`698px`) | `59ch` (`668px`) | `28ch` (`319px`) |
| **Min Font Size / `<12px` Count** | `13.1px` / `0` | `13.1px` / `0` | `13.1px` / `0` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | **No** (`0`; `a.ed-btn-primary` `y=3417..3463`) | **No** (`0`; `a.ed-btn-primary` `y=3399..3445`) | **No** (`0`; `a.ed-btn-primary` `y=6521..6567`) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`privacy.html:129`), `<title>` (`privacy.html:7`), canonical `https://sweeprcleaner.com/privacy`, `og:image` `https://sweeprcleaner.com/og-image.png`, JSON-LD `WebPage` + `BreadcrumbList` (`privacy.html:29-49`).
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`); real UK/EEA visitor triggers GA4 `region1.google-analytics.com` CSP block (`security.ts:374`).

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Strengths**: Concrete local-first telemetry facts (`telemetry_enabled = false`, `<redacted_path>`, `<redacted_email>`, `api.pwnedpasswords.com` 5-char SHA-1 prefix, UK sole trader `Benjamin Cook`).
2. **Boilerplate / AI-isms & Unverified Claims**:
   - `"engineered with an uncompromising local-first privacy architecture"` (`privacy.html:138`) — cliché marketing modifier inside a legal policy.
   - `"Yes, we use Artificial Intelligence (AI) and machine-assisted heuristic classification systems"` (`privacy.html:155`) & `"AI-trained heuristic rules"` (`privacy.html:157`) — reads like a templated App Store / Google Play AI disclosure, contradicting the homepage/technical reality that SWEEPR uses deterministic `71` path rules (`rules.rs`) and `2-stage SHA-256` hashing rather than ML/AI models!

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | No 3-line `"At a Glance"` summary table before 2,000+ words of legal prose (`privacy.html:135-192`). |
| 2 | Write for Scannability | **Needs Work** | `privacy.html:138, 147` are 140–170-word dense paragraphs with no subheadings or table of cookies/sub-processors. |
| 3 | Use Plain, Everyday Language | **Needs Work** | Mixes legal jargon with internal endpoint names (`POST /v1/telemetry/event`, `POST /v1/telemetry/crash`, `k-anonymity`). |
| 4 | Prioritize Action-Oriented Labels | **Pass** | Links to `/delete-account`, `Cookie Preferences`, and `/support` are clear. |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | Doesn't tell visitors clearly what cookies are actually set right now on `sweeprcleaner.com`. |
| 6 | Practice Progressive Disclosure | **Fail** | Dumps 7 long dense text blocks instead of a scannable sub-processor/cookie table + expandable details. |
| 7 | Provide Helpful Microcopy at Friction Points | **Fail** | Section 4 (`privacy.html:170`) gives **factually false tracker disclosures**, omitting Microsoft Clarity and claiming inactive Bing/Reddit/OpenAI tags. |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Needs Work** | Marketing boast (`"uncompromising local-first privacy architecture"`) clashes with legal policy tone. |
| 9 | Write Conversationally | **Pass** | Clear `"Yes, we collect..."` structure in Sections 2–4. |
| 10 | Eliminate Redundancy | **Needs Work** | Repeats `"Zero-Telemetry / Offline Mode"` and `"5 devices across Windows, macOS, Android, and iOS..."` verbatim from marketing pages. |

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **Systemic `+18px` Mobile Header Overflow** (`sweepr-editorial.css` `.header-controls` at `r=408px`).
- **Missing Table / Summary Card**: Section 4 sub-processors (`privacy.html:166-175`) and cookie inventory would be far cleaner in a `.ed-table` (like `/about` and `/trust`) instead of dense 5-line bullets.
- **SVG Sparkle** (`privacy.html:78-79`).

## What to Delete / Cut
- `privacy.html:170`: Delete phantom **Microsoft Bing Ads (`bat.bing.com`)**, **Reddit, Inc.**, and **OpenAI, L.L.C.** website attribution tag claims (absent from `analytics.js` and blocked by `security.ts:374` CSP).
- `privacy.html:153-162`: Cut or rewrite overstated `"AI-trained heuristic rules"` claims (`#ai-disclosure`) so they accurately reflect deterministic rule-matching (`71` curated path rules) + optional internal support triage.
- `privacy.html:78-79`: Remove 4-point sparkle from header SVG.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Fitts's Law*, *Chunking*, *Cognitive Load*, *Visibility of System Status*, *Error Prevention*, *Mental Model*.

- **Mental Model & Visibility of System Status** (*Memory, Attention & Decisions / Interaction Mechanics*, `privacy.html:148, 170` + `attribution.js` + `analytics.js`): Users opening `/privacy` to verify SWEEPR's privacy posture read about cookieless defaults and Bing/Reddit/OpenAI tags, while Chrome DevTools shows **3 persistent 90-day cookies already written pre-consent** (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`) and `analytics.js` supports **Microsoft Clarity** (undisclosed in `privacy.html`!).
- **Fitts's Law** (*System & Design Principles*, `privacy.html` / `sweepr-editorial.css`): `28` mobile tap targets `<44×44px` (`9` `<24px`), including `19px`-tall inline links for `Cookie Preferences`, `/delete-account`, and `/login`.
- **Chunking & Cognitive Load** (*Memory, Attention & Decisions*, `privacy.html:138, 144-150, 166-175`): 170-word paragraphs (`#local-first-architecture`, `#user-data-collection`) without summary tables or quick anchor links.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Critical Tracker & Sub-Processor Discrepancy (`DISC-05`)**:
   - `privacy.html:170` discloses **Microsoft Bing Ads (`bat.bing.com`)**, **Reddit, Inc.**, and **OpenAI, L.L.C.** tags on public pages — **none exist** in `analytics.js` or `security.ts:374` CSP!
   - `privacy.html:165-176` **completely omits Microsoft Clarity (`www.clarity.ms`)**, even though `analytics.js:3, 227-238`, `server/src/app.ts:4258`, and `server/src/security.ts:374` explicitly support and inject Clarity session replays/heatmaps when `CLARITY_PROJECT_ID` is configured!
   - `privacy.html:172` lists `Country.is (api.country.is)` and `GeoJS (get.geojs.io)` on the pricing page, whereas `index.html:2141` and `pricing.html:1396` now fetch first-party `/api/pricing` (though `security.ts:374` still whitelists `api.country.is`, `get.geojs.io`, `ipapi.co` in `connect-src`).
2. **Pre-Consent Cookies on `/privacy` Itself (`DISC-05`)**: `privacy.html:55` loads `attribution.js`, which immediately writes `sweepr_attr_id`, `sweepr_first_touch`, and `sweepr_last_touch` cookies (90-day expiry) and 3 `localStorage` keys before the UK/EEA user clicks `Accept` on `#sweeprCookieConsentPill`, directly contradicting UK PECR/GDPR and `analytics.js:293` (*"We use cookieless privacy defaults in the UK/EEA"*).
3. **Pre-Submit Email Lead Capture Undisclosed (`CRM-04`)**: `order.html:3588` sends `POST /api/lead` on `#email` `blur`/`change` before checkout consent checkboxes (`#termsConsent`/`#legalConsent`) are checked; `privacy.html:146` only mentions data collected *"When you check out"*, omitting abandoned-form email capture on blur.
4. **Desktop vs Mobile Asymmetry**: `privacy.html:147` accurately describes desktop `telemetry_enabled = false`, while `mobile/android/store_listing/DATA_SAFETY.md:62` automatically sends crash logs — Android automatic crash logging should be explicitly distinguished from desktop opt-in.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Section 1 opener (`privacy.html:138`) | `SWEEPR Cleaner is engineered with an uncompromising local-first privacy architecture.` | `SWEEPR Cleaner scans and cleans files locally on your device using native Rust. No user files, photos, or folder trees are ever uploaded.` | R2 Refined: split em-dash clause into two clean sentences while keeping local-first Rust proof. | None |
| Section 2 checkout/lead disclosure (`privacy.html:146`) | `When you check out, we collect your billing country, currency preference, and transaction status.` | `When you enter your email on /order or complete checkout, we collect your email (for license delivery and checkout recovery), billing country, currency preference, and transaction status.` | R1 Critic approved: transparently discloses `#email` blur lead capture (`CRM-04`) alongside checkout collection. | `CRM-04` |
| Section 2 Desktop vs Android telemetry (`privacy.html:147`) | `Zero-Telemetry / Offline Mode is enabled by default (telemetry_enabled = false), meaning the desktop application makes zero background telemetry or crash uploads unless you explicitly turn telemetry on in Settings.` | `Desktop Zero-Telemetry / Offline Mode is enabled by default (telemetry_enabled = false), so Windows and macOS apps send zero background telemetry or crash reports unless you opt in under Settings. By contrast, our Android app (com.sweepr.app, as declared in Google Play Data Safety) automatically sends redacted crash diagnostics to POST /v1/telemetry/crash so startup failures can be resolved; personal file paths and emails are stripped before upload.` | R2 Refined (Completeness): explicitly distinguished Android automatic redacted crash telemetry from desktop opt-in default. | `CRM-06` |
| Section 3 AI disclosure (`privacy.html:155-157`) | `Yes, we use Artificial Intelligence (AI) and machine-assisted heuristic classification systems... SWEEPR Cleaner uses AI-trained heuristic rules and signature databases...` | `Deterministic Local Rules & Support Triage: SWEEPR Cleaner scans your disk using 71 deterministic, human-audited path rules (published in docs/public-rules-catalog.json) rather than cloud AI models. Internally, we may use automated tools to categorize support tickets. Your local files are never uploaded or used for AI training.` | R2 Refined: replaced em-dash with period, kept 71 audited rules front-loaded, and removed hedging. | None |
| Section 4 trackers (`privacy.html:170`) | `Advertising & Conversion Attribution Providers (Website Only): On our public marketing and checkout pages, we may load conversion attribution tags operated by Microsoft Corporation (Microsoft Bing Ads — bat.bing.com), Reddit, Inc., Meta Platforms, Inc., and OpenAI, L.L.C. solely to measure the effectiveness of our paid marketing campaigns.` | `Website Analytics, Session Replay & Ad Attribution (Consent-Gated in UK/EEA): When you grant analytics consent, sweeprcleaner.com may load Google Analytics 4 (G-CM9FPJV4C2 via googletagmanager.com) for aggregate traffic metrics, Microsoft Clarity (www.clarity.ms) for UX heatmaps and session replays, and Meta Platforms, Inc. (connect.facebook.net) for conversion measurement. First-party attribution storage (sweepr_attr_id) operates strictly under your consent preferences.` | R2 Refined: removed phantom Bing/Reddit/OpenAI tags and disclosed GA4 (`G-CM9FPJV4C2`), Microsoft Clarity, Meta Pixel, and UK/EEA consent gating. | `CRM-02` (aligned with `analytics.js` & `security.ts:374`) |

---

## Concrete Remediation Items
- **[P0]** `server/public/privacy.html:170` — **Fix False Sub-Processor Disclosures (`DISC-05`)**: Remove phantom Bing Ads (`bat.bing.com`), Reddit, and OpenAI tags; add **Microsoft Clarity (`www.clarity.ms`)**; disclose `/order` `#email` blur lead capture (`CRM-04`) and Android automatic crash telemetry (`DATA_SAFETY.md`).
- **[P0]** `server/public/attribution.js:64, 148, 156` — **Gate Persistent Cookies Behind Consent in UK/EEA (`CRM-01` / `DISC-05`)**: Stop writing 90-day cookies pre-consent so `/privacy` and `#sweeprCookieConsentPill` are truthful under UK PECR/GDPR.
- **[P0]** `server/src/security.ts:374` & `sweepr-editorial.css` — **Fix GA4 CSP `connect-src` & `+18px` Mobile Header Overflow**.
- **[P1]** `server/public/privacy.html:135-192` — **Add Scannable Cookie/Sub-Processor Table & Fix AI Claims**: Add a 4-row `"Privacy at a Glance"` table at top and rewrite Section 3 (`#ai-disclosure`) to reflect deterministic rules accurately.
- **[P1]** `server/public/privacy.html` / `sweepr-editorial.css` — **Fix `28` Mobile Tap Targets `<44px`**.
