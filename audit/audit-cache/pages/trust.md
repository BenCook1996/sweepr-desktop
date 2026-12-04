# Page Audit: `trust` (`/trust`)

## Header Metadata
- **Slug**: `trust`
- **URL**: `/trust` (`https://sweeprcleaner.com/trust`)
- **Source File & Line Range**: `server/public/trust.html:1-264` (served at `server/src/app.ts:1019-1023`; `/trust.html` 301-redirects to `/trust`; shares Editorial Shell CSS)
- **Layout System**: Editorial Shell (`sweepr-editorial.css`)
- **Strict Page Grade**: **D** (Exceptional verification data, severely damaged by **both Tablet `+48px` and Mobile `+60px` horizontal overflow** AND **missing from `sitemap.xml`**)
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **A** (category-defining cryptographic & VirusTotal transparency)
  - Pillar B (Content & UX Writing): **C**
  - Pillar C (Visual Design & Signal-to-Noise): **D** (fails both 768px and 390px responsiveness)
  - Pillar D (34 UX Laws): **D**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **D** (`sitemap.xml` omission + DMG hash split + CSP/cookie defects)
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (currently **violated** — `/trust` missing from `sitemap.xml`!), `SEO-05` (`/trust` MUST remain indexable), `SEO-06` (`/trust.html` 301->`/trust`), `SEO-07`, `SEO-08`, `SEO-09` (thumbprint `1800DBEA6FE847D384E549D02CA372C3D45D8B81`), `CRM-01`, `CRM-02`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/trust` | `200` / `/trust` | `200` / `/trust` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | **`+48px`** (`docScrollWidth: 753`, `bodyScrollWidth: 816`) | **`+60px`** (`docScrollWidth: 390`, `bodyScrollWidth: 450`) |
| **Offending Overflow Elements** | None | `div.header-controls` (`l=682, r=816, +48px`), `a.header-cta` (`l=682, r=816, +48px`) — extra `Trust` nav link pushes header wider than `768px`! | `span.ed-status.ed-status-safe` (`l=16, r=450, +60px` due to `white-space: nowrap` at `sweepr-editorial.css:383`), `div.header-controls` (`r=408, +18px`), `button#siteMobileMenuBtn` (`r=408, +18px`) |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`36 (14)`** — `a.brand-link` (`176×34`), `Home` (`38×20`), `release-manifest.json` (`164×19`), `BenCook1996/sweepr-public-rules` (`262×19`), `Softpedia` (`74×19`), `SourceForge` (`96×19`), `SaaSHub` (`67×19`) |
| **Max Prose Line Length** | `66ch` (`698px`) | `63ch` (`668px`) | `30ch` (`319px`) |
| **Min Font Size / `<12px` Count** | `12.5px` / `0` | `12.5px` / `0` | `12.5px` / `0` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | **No** (`0`; `a.ed-btn-primary` `y=2450..2496`) | **No** (`0`; `a.ed-btn-primary` `y=2254..2300`) | **No** (`0`; first link `y=1301..1404`) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`trust.html:143`), `<title>` (`trust.html:7`), `metaRobots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"` (`SEO-05`), canonical `https://sweeprcleaner.com/trust`, `og:image` `https://sweeprcleaner.com/og-image.png`.
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`); real UK/EEA visitor triggers GA4 `region1.google-analytics.com` CSP block (`security.ts:374`).

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Gold-Standard Proof of Work (A-Grade Content)**: Unreplicable, verifiable engineering proof (`SWEEPRCleaner.exe`, `Sweepr_Setup.msi`, `SWEEPRCleaner.dmg` exact bytes + SHA-256 hashes, SSL.com IV cert thumbprint `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, RFC 3161 timestamp, PowerShell `Get-AuthenticodeSignature` + `Get-FileHash` copy-paste commands, Ed25519 update public key, candid `5/68` VirusTotal explanation + `0/61` MSI + Microsoft WDSI appeals). Zero AI clichés or Swap Test failures.
2. **Minor Trust Loose Ends**: `SWEEPRCleaner.dmg` VirusTotal link still reads `(DMG — pending interactive upload)` (`trust.html:188`), and `trust.html:195` acknowledges GitHub Release `v0.1.0` hosts an older DMG hash (`e2e9a57e...`, `7,784,064 B`) vs `release-manifest.json` (`88F3DF54...`, `7,420,734 B`, `DISC-03`).

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Pass** | Immediately states verification methods and puts checksum + VirusTotal table first (`trust.html:144-192`). |
| 2 | Write for Scannability | **Needs Work** | `trust.html:195, 203, 214` are dense 55–85 word technical paragraphs/bullets without bold sub-labels or line breaks. |
| 3 | Use Plain, Everyday Language | **Needs Work** | Technical security audience justifies SHA-256/Ed25519 terms, but non-technical Windows buyers arriving from SmartScreen warnings need a 2-sentence `"What this means for Windows SmartScreen"` summary at top. |
| 4 | Prioritize Action-Oriented Labels | **Needs Work** | Bottom `.ed-actions` uses noun labels (`Path Safety Checker`, `About SWEEPR`) and has no `"Copy PowerShell Command"` button on `<pre>` (`trust.html:206`). |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | Missing a 1-line summary telling anxious users why MSI is `0/61 clean` (if they want zero SmartScreen flags today). |
| 6 | Practice Progressive Disclosure | **Pass** | Well-organized 4-section verification hierarchy (`Checksums`, `Signing`, `Open Rules & Appeals`, `Accountability`). |
| 7 | Provide Helpful Microcopy at Friction Points | **Needs Work** | PowerShell `<pre>` (`trust.html:206`) lacks a 1-click Copy button or brief `"Paste into PowerShell to verify your download"` label. |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Pass** | Serious, explicit, transparent security tone appropriate for verification docs. |
| 9 | Write Conversationally | **Pass** | Clear, non-defensive explanations of SmartScreen and IV cert reputation. |
| 10 | Eliminate Redundancy | **Pass** | Minimal repetition across sections. |

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
1. **Tablet `+48px` Header Overflow (`trust.html:91-102` + `sweepr-editorial.css:120-255`)**: Unlike `/about`/`/support`/`/privacy`, `/trust` adds a 6th `.nav-link` (`Trust`, `trust.html:95`) inside `.header-nav`, which stays visible down to `741px` (`@media (max-width: 740px)`). At `768px`, 6 nav links + brand + `Free Download` exceed `768px` by **`+48px`** (`r=816px`)!
2. **Mobile `+60px` Status Pill Overflow (`trust.html:139` + `sweepr-editorial.css:383`)**: `.ed-status { white-space: nowrap; }` forces `"SSL.com Authenticode · Ed25519 Signed Updates · Zero Telemetry"` to `434px` wide (`r=450px`, `+60px` overflow on `390px`), alongside the systemic `+18px` `.header-controls` overflow (`r=408px`).
3. **SVG Sparkle (`trust.html:85-86`)**: Decorative 4-point sparkle in header brand icon.

## What to Delete / Cut
- `sweepr-editorial.css:383` (`white-space: nowrap` on `.ed-status`): Remove or allow `white-space: normal; flex-wrap: wrap;` on mobile so long status pills wrap cleanly instead of overflowing `+60px`.
- `trust.html:85-86`: Remove 4-point sparkle from brand icon SVG.
- `trust.html:139`: Shorten top status pill to `"SSL.com Signed · Ed25519 Updates · Zero Telemetry"` for cleaner scannability.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Fitts's Law*, *Jakob's Law*, *Mental Model*, *Cognitive Load*, *Visibility of System Status*, *Error Prevention*.

- **Fitts's Law** (*System & Design Principles*, `sweepr-editorial.css` + `trust.html`): `36` mobile tap targets `<44×44px` (`14` `<24×24px`), including `19px`-tall directory links (`Softpedia`, `SourceForge`, `SaaSHub`, `Winget`, `Scoop`, `Chocolatey`, `PAD XML`), `20px` `Home` breadcrumb, and `34px` `.brand-link`. **Fix**: Add tap padding (`padding: 8px 4px; display: inline-block;`) or chip buttons for directory links.
- **Jakob's Law** (*System & Design Principles*, `trust.html:91-98` vs `ui-shell.ts:108-114`): Adding `Trust` only on `/trust` breaks cross-page header navigation consistency AND causes the `+48px` tablet overflow at `768px`. **Fix**: Raise mobile-drawer breakpoint from `740px` to `900px` in `sweepr-editorial.css:248` and keep nav consistent across Editorial Shell.
- **Mental Model & Error Prevention** (*Memory, Attention & Decisions / Interaction Mechanics*, `trust.html:188, 195`): Two different DMG SHA-256 hashes (`88F3DF54...` vs `e2e9a57e...`) and `"pending interactive upload"` on VirusTotal can confuse users verifying macOS downloads; PowerShell verify block (`trust.html:206`) lacks a `"Copy command"` button.
- **Cognitive Load** (*Memory, Attention & Decisions*, `trust.html:195, 203, 214`): Dense walls of inline code hashes without a `"Quick Verdict for SmartScreen Users"` callout at top.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **`SEO-01` Sitemap Gap (Critical)**: `/trust` is marked `index, follow` (`SEO-05`) and is required by `SEO-01` (`"must include /about & /trust"`), **yet `https://sweeprcleaner.com/trust` is completely absent from `server/public/sitemap.xml`** (verified `has /trust: false` across all 101 URLs). Note: Adding `/trust` to `sitemap.xml` impacts the strict `101`-URL cap in `SEO-01` (requires Phase 4B Tribunal decision).
2. **DMG Hash Split (`DISC-03`)**: `trust.html:187, 195` documents the split between `server/public/SWEEPRCleaner.dmg` (`88F3DF54...`) and GitHub Release `v0.1.0` (`e2e9a57e...`), and VirusTotal DMG upload is still pending.
3. **Pre-Consent Cookies & GA4 CSP Block (`DISC-05`)**: `attribution.js` sets 3 persistent cookies pre-consent (`trust.html:62`); `analytics.js` triggers GA4 `region1.google-analytics.com` CSP block (`trust.html:63`).

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Top status pill (`trust.html:139`) | `SSL.com Authenticode · Ed25519 Signed Updates · Zero Telemetry` | `SSL.com Signed · Ed25519 Verified · Zero Telemetry` | R1 Critic approved: shortened pill eliminates +60px mobile overflow while keeping SSL.com, Ed25519, and Zero-Telemetry proof. | None (`SEO-07` preserved, zero emojis) |
| Section 1 intro (`trust.html:150-152`) | `All desktop release checksums below match our canonical release-manifest.json. VirusTotal file reports are linked directly by SHA-256 for the three desktop installers:` | `Verify every installer before running it using the SHA-256 checksums from release-manifest.json. Note: Sweepr_Setup.msi is 0/61 clean on VirusTotal if you prefer an MSI installer while new-cert EXE heuristics clear.` | R1 Critic approved: direct verification summary highlighting `release-manifest.json` and the 0/61 clean MSI option. | None |
| PowerShell snippet intro & button (before `trust.html:206`) | *(No label or copy button above `<pre>`)* | `Label: Run in PowerShell to verify your downloaded .exe signature and SHA-256 hash:` / `Button default: Copy PowerShell Command` / `Button active: Copied` | R2 Refined: removed parenthetical meta-note and provided exact accessible button copy alongside the PowerShell prompt. | `SEO-09` (preserve PowerShell commands & thumbprint `1800DBEA6FE847D384E549D02CA372C3D45D8B81`) |

---

## Concrete Remediation Items
- **[P0]** `server/public/sweepr-editorial.css:248, 383` — **Fix Tablet `+48px` & Mobile `+60px` Overflows**: Change `.ed-status` `white-space: nowrap` to `white-space: normal` (or `max-width: 100%`), fix `.header-controls` mobile overflow, and raise the `.header-nav` collapse breakpoint from `@media (max-width: 740px)` to `@media (max-width: 900px)` so 6 nav links don't overflow `768px` tablet.
- **[P0]** `server/public/sitemap.xml` & `server/src/app.ts:1143` — **Resolve `/trust` Omission (`SEO-01` Conflict)**: Add `https://sweeprcleaner.com/trust` to `sitemap.xml` per `SEO-01` / `SEO-05` (coordinate with Phase 4B Tribunal on the `101`-URL cap).
- **[P0]** `server/src/security.ts:374` & `attribution.js` — **Fix GA4 CSP `connect-src` & Pre-Consent Cookies**.
- **[P1]** `server/public/trust.html:188, 195` — **Resolve DMG VirusTotal & GitHub Release Hash Sync (`DISC-03`)**: Re-upload current DMG to GitHub Release `v0.1.0` + VirusTotal and update permalink.
- **[P1]** `server/public/sweepr-editorial.css` & `trust.html:206-215` — **Fix `36` Mobile Tap Targets `<44px` & Add Copy Button to PowerShell Commands**.
