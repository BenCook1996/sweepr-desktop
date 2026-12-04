# Page Audit: `/download` (`download` — All 4 SSR Templates)

## Header Metadata
- **Slug:** `download`
- **URL:** `/download` (query variants: `?platform=windows|mac|android|ios|linux|picker`, `?stream=1`, `?direct=1`)
- **Source File & Line Range:** `server/src/app.ts:1259-1277` (`page`), `1414-2155` (`renderPostDownloadThankYouPage`), `2168-2225` (`mobileDownloadLandingPage`), `2227-2286` (`linuxDownloadLandingPage`), `2288-2351` (`pickerPage`), `2656-2887` (`app.get("/download")`)
- **Layout System:** 4 Standalone Inline SSR Templates (1 custom full-width editorial/emerald card for Win/Mac + 3 wrapped in legacy `page()` 420px shell)
- **Strict Page Grade:** **B-** *(Win/Mac 3-step template is **B+**, held back to **B-** overall by bot-fallback quirk, invalid HTML `<p>`-nesting in `page()`, missing Microsoft Store/Homebrew parity, and unverified fetch error handling)*
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **A-** (Exemplary unreplicable Proof of Work: live SSL.com IV `CN=Benjamin Cook` SmartScreen walkthrough, live SHA-256 checksums + `Get-FileHash`/`shasum`/`sha256sum` commands, `winget install Sweepr.SweeprCleaner`, APK SHA-256, SteamOS `.AppImage`).
  - **Pillar B (Content Quality & UX Writing):** **B** (Strong 3-step onboarding walkthrough on Win/Mac, honest iOS Web Companion disclosure; minor friction in `TestFlight` generic link, missing `WELCOME20` on mobile email capture, and dense `pickerPage` text).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C+** (`0px` overflow across all 4 templates, clean visual SmartScreen/Gatekeeper mocks on Win/Mac, but `Recommended` badge fails WCAG AA (`4.35:1`), decorative `pulse-dot` on Win/Mac, cramped `420px` `page()` container on Linux/Mobile/Picker, and `10.5px–11px` fonts).
  - **Pillar D (34 UX Laws):** **B-** (Strong Goal-Gradient / Zeigarnik 3-step checklist on Win/Mac; fails Error Prevention on `__bindDlEmail` which marks `"✓ Sent!"` even if `/api/download-recovery/bind-email` fails, and `5`–`15` mobile tap targets `<44px`).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **B-** (Strong SmartScreen/Gatekeeper, SHA-256, `winget`, and cross-device email recovery; weakened by crawler/prefetch UA fallback forcing all platforms to `pickerPage`, missing `og:image`, missing Microsoft Store / `brew install --cask` parity, and `https://testflight.apple.com` non-invite root link).
- **Protected Registry IDs Touched / Applicable:** `SEO-01` (`/sitemap-cleanup.xml`), `SEO-04` (`clean /download` must NOT have `rel="nofollow"`, parameterized `/download?...` MUST have `rel="nofollow"`), `SEO-05` (`/download?platform=picker` `noindex, nofollow`), `CRM-02`, `CRM-06`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

### 1. Crawler / Prefetch Bot Fallback (`app.ts:2675, 2697-2704, 2726-2729`)
- Under `HeadlessChrome`, `detectBot(rawUa)` (and `isPrefetch` / `isScraperBurst`) forces **all** `/download?platform=*` URLs (`windows`, `mac`, `android`, `ios`, `linux`, `picker`) to emit `X-Robots-Tag: noindex, nofollow` and render **`pickerPage`**.
- **Consequence:** Social link scrapers, preview crawlers, and browser prefetches on `/download?platform=mac` or `/download?platform=linux` never see the Mac/Linux copy—and even real users hitting `>3` requests or `>=2` platforms in 60s from a shared NAT IP get throttled to `pickerPage` (`app.ts:2723`).

### 2. Measured Telemetry Across All 4 Templates (`viewport-inspection.md` & `viewport-data.json`)
| Template / Route | Ovf (D/T/M) | Mobile Tap `<44px` (`<24px`) | Min Font / `<12px` | Contrast Fails | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Win/Mac 3-Step (`renderPostDownloadThankYouPage`, real UA)** | `0 / 0 / 0` | **`15`** | `11px` | `0` | Auto-streams via hidden `<iframe>` (`#dlAutoStreamFrame`); missing `og:image` |
| **2. Android/iOS (`mobileDownloadLandingPage`, real UA)** | `0 / 0 / 0` | **`7`** | `10.5px` | `1` (`Recommended` `4.35:1`) | Wrapped in `page()` with `<p style="display:none">` hack |
| **3. Linux (`linuxDownloadLandingPage`, real UA)** | `0 / 0 / 0` | **`6`** | `10.5px` | `0` | Wrapped in `page()` (`420px` cramped width); missing `og:image` |
| **4. Picker Fallback (`pickerPage`, bot/picker UA)** | `0 / 0 / 0` | **`5` (`2`)** | `10.5px` / `2` | **`1`** (`Recommended` `4.35:1`) | `dlRecoveryEmail` `37px`, `dlRecoverySubmit` `38px`, `Unlock Pro` `40px`, footer `16px` |

### 3. Verified HTML, Contrast & Functional Bugs
1. **WCAG AA Contrast Failure (`app.ts:2182, 2290`):** The `"Recommended"` / `"Google Play"` / `"Web Companion"` pill inside primary `btn()` uses `background:rgba(255,255,255,0.2)` on `#0d6847` (= `rgb(61, 134, 108)`) with `#ffffff` text = **`4.35:1`** (fails `4.5:1` AA for `10.5px` text!).
2. **Invalid `<p>` Tag Nesting Hack (`app.ts:1276, 2206, 2223, 2284, 2350`):** `page()` wraps `${msg}` in `<p>...</p>`. Templates 2, 3, and 4 append `</p>...<div>...<p style="display:none">` to escape the `<p>` tag—fragile HTML that breaks DOM structure if modified.
3. **Silent Failure in Email Recovery (`app.ts:2138-2142` & `2178`):** `fetch("/api/download-recovery/bind-email", ...).then(function () { if (st) st.style.display = "block"; ... })` NEVER checks `if (!res.ok) throw ...`, so a `400`/`429`/`500` server error still tells the user `"✓ Sent!"`!
4. **Generic TestFlight Root URL (`app.ts:2218`):** `btn("https://testflight.apple.com", "🧪 Join iOS TestFlight Beta (No App Store App Yet)", false)` links to Apple's generic `testflight.apple.com` homepage rather than an actual SWEEPR TestFlight public invite URL!

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Template 1 (Win/Mac 3-Step):** Passes Swap Test decisively—custom browser Downloads-bar mock, authentic Windows SmartScreen dark-dialog preview naming `SWEEPRCleaner.exe` and `Verified SSL.com Publisher: Benjamin Cook`, macOS Gatekeeper `Control-click -> Open` card, live SHA-256 + `Get-FileHash`/`shasum`, and `winget install Sweepr.SweeprCleaner`.
- **Template 2 (Mobile):** Honest iOS limitation copy (`"No App Store release yet — no configuration profiles required"`), genuine Android APK SHA-256 disclosure, and Android In-App WebView Chrome Intent escape (`app.ts:2189`).
- **Template 3 (Linux):** Strong `.deb` / `.rpm` / `.AppImage` (SteamOS / Steam Deck immutable rootfs explanation) with exact byte sizes, `sha256sum`, and `apt`/`dnf` commands.
- **Template 4 (Picker):** Clear platform routing, though lacks `winget` / `brew` CLI mentions.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Pass** | Immediately shows download status, SmartScreen step 2, or platform picker above the fold. |
| 2 | Write for Scannability | **Pass** | Clear 3-step grid on Win/Mac; clean cards on Linux/Mobile. |
| 3 | Plain, Everyday Language | **Pass** | Clear, non-jargon walkthroughs (`Click More info -> Run anyway`). |
| 4 | Action-Oriented Labels | **Pass** | Strong verb-first CTAs (`Copy SHA-256`, `Send Backup Link + 20% Off`, `Email Me PC & Mac Link`). |
| 5 | Focus on User Outcomes | **Pass** | Ties launch steps directly to `"Free Storage Scan starts automatically"`. |
| 6 | Progressive Disclosure | **Pass** | Direct APK + SHA-256 tucked in `<details>` on Android; Mac/Win switch cleanly via tabs. |
| 7 | Helpful Microcopy at Friction Points | **Needs Work** | Win/Mac footer (`line 2024`) mentions `winget` even when Mac tab is active (omits `brew install --cask sweepr-cleaner` locked in `SEO-09`!); iOS TestFlight button (`line 2218`) goes to generic `testflight.apple.com` with no explanation. |
| 8 | Voice Consistent, Tone to Context | **Pass** | Calm, trustworthy engineering voice. |
| 9 | Write Conversationally | **Pass** | Direct second-person phrasing. |
| 10 | Eliminate Redundancy | **Needs Work** | Mobile `pickerPage` (`line 2340`) & `mobileDownloadLandingPage` (`lines 2204, 2221`) use heavy parentheses `"All Platforms (Windows / Mac / Linux / Android)"` (omitting iOS in the label!). |

---

## Pillar C — Visual Design & Signal-to-Noise

- **Template 1 (Win/Mac):** Best-crafted SSR page in Batch 2—crisp emerald-tinted cards, clear SmartScreen visual mock, responsive 3-col -> 1-col grid.
- **Defects across Templates 1–4:**
  - `.pulse-dot` (`app.ts:1540`) is decorative status-dot fluff on Win/Mac.
  - Templates 2, 3, and 4 are constrained inside `page()`'s narrow `max-width:420px` card (`app.ts:1276`), squeezing Linux SHA-256 hashes and Android/iOS cards tightly on desktop (`1440px`).
  - `Recommended` badge (`4.35:1`) fails contrast; `10.5px–11px` labels appear across all 4 templates.

### What to Delete / Cut
- **Delete** the `<p style="display:none">` closing-tag hack (`app.ts:2206, 2223, 2284, 2350`) by fixing `page()` (`line 1276`) to use `<div class="page-body">` instead of `<p>`.
- **Delete** the decorative `.pulse-dot` (`app.ts:1540, 1888`) on Win/Mac thank-you pill (or disable animation cleanly).
- **Cut** the placeholder `https://testflight.apple.com` link (`app.ts:2218`) unless replaced with a real `https://testflight.apple.com/join/...` beta URL (otherwise label it `"TestFlight Beta — Request Invite via Support"` or link `/ios-app`).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Error Prevention (Fail):** `__bindDlEmail` (`app.ts:2138, 2178`) displays `"✓ Sent!"` regardless of HTTP status (`!res.ok` ignored). Also when `currentOs === 'mac'`, footer still displays `winget install Sweepr.SweeprCleaner` without `brew install --cask sweepr-cleaner`.
2. **Fitts's Law (Needs Work on Mobile):** `5`–`15` mobile targets `<44×44px` across templates (`os-tabs` `~33px`, `copy-btn` `~32px`, `#dlRecoveryEmail` `37px`, `#dlRecoverySubmit` `38px`, `Unlock 5-Device Pro License` `40px`, footer links `16px`).
3. **Consistency / Law of Similarity (Needs Work):** Template 1 (`960px` container, topbar header, light card) looks completely different from Templates 2/3/4 (`420px` container, no header, `page()` card).

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Onboarding & TTV (Stage 3):** Template 1 (`renderPostDownloadThankYouPage`) directly tackles SWEEPR's #1 TTV bottleneck (Windows SmartScreen / macOS Gatekeeper drop-off) with concrete visual instructions and fallback email binding (`CRM-06`).
- **Store + Package Manager Parity:**
  - `winget install Sweepr.SweeprCleaner` is present (`line 2024`), Google Play & Play Beta are present (`lines 2194-2195`), APK SHA-256 is present (`line 2201`).
  - **Missing:** `brew install --cask sweepr-cleaner` on the Mac tab (`line 2024`), Microsoft Store status/badge (once MSIX Publisher GUID `DISC-04` is live), and `WELCOME20` parity in `renderDesktopEmailCaptureCard` (`line 2178` omits `include_welcome_coupon: true` unlike `line 2136`!).
- **Privacy Note:** `app.ts:2743, 2772, 2816` sets `sweepr_attr_id` cookie (`90 days`) server-side on `/download` navigation if missing (pre-consent attribution cookie).

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:2024` (Win/Mac footer) | `Need help launching SWEEPR? Contact 1-on-1 Support or install via Winget: winget install Sweepr.SweeprCleaner` | `Windows tab active: Need help launching? <a href="/support">Contact Support</a> · Or install via Winget: <code>winget install Sweepr.SweeprCleaner</code>` / `Mac tab active: Need help launching? <a href="/support">Contact Support</a> · Or install via Homebrew: <code>brew install --cask sweepr-cleaner</code>` | R2 Refined: added `Contact Support` parity to the macOS Homebrew branch alongside `SEO-09` `brew install --cask sweepr-cleaner`. | Aligns with `SEO-09` Homebrew command |
| `app.ts:2218` | `🧪 Join iOS TestFlight Beta (No App Store App Yet)` (`https://testflight.apple.com`) | `Request iOS TestFlight Beta Invite` | R2 Refined: stripped `🧪` emoji (`SEO-07`) and bracketed meta-note for clean editorial button copy linking `/support?topic=ios-testflight`. | None (`SEO-07` emoji hygiene) |
| `app.ts:2204, 2221, 2281` | `All Platforms (Windows / Mac / Linux / Android)` | `All Platforms (Win / Mac / Linux / Android / iOS)` | R1 Critic approved: included iOS in platform picker label while preserving `SEO-04` `rel="nofollow"` on parameterized URLs. | `SEO-04` (`rel="nofollow"` on `/download?platform=picker` preserved) |

---

## Concrete Remediation Items

- **[P0] Fix `Recommended` badge contrast (`4.35:1` -> `>=4.5:1`), `page()` `<p>` nesting hack, and `__bindDlEmail` `!res.ok` bug (`server/src/app.ts:1276, 2138, 2178, 2182, 2290`):**
  - *Principle:* WCAG 2.2 AA 1.4.3 Contrast, Valid HTML, & Pillar D Error Prevention.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Darken primary button background from `#0d6847` to `#095237` (or change badge background from `rgba(255,255,255,0.2)` to `#073825` solid pill = `13.4:1` with white text); replace `<p>...</p>` around `${msg}` in `page()` with `<div class="page-body">`; check `if (!res.ok) throw new Error()` in both `__bindDlEmail` functions and display inline error message on failure.
- **[P1] Replace generic `https://testflight.apple.com` link, add `brew install --cask` on Mac tab, and unify `WELCOME20` on mobile recovery (`server/src/app.ts:2024, 2095, 2178, 2218`):**
  - *Principle:* Pillar E Cross-OS Parity & Trust.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Swap footer CLI command dynamically in `window.__switchDlOs` (`winget install Sweepr.SweeprCleaner` vs `brew install --cask sweepr-cleaner`); include `include_welcome_coupon: true` in `renderDesktopEmailCaptureCard`; replace `https://testflight.apple.com` with actual TestFlight invite URL or TestFlight request route.
- **[P1] Widen `page()` container for Linux/Mobile/Picker (`540px`) & enlarge mobile tap targets (`>=44px`) (`server/src/app.ts:1276, 1592, 1791, 1816, 1826, 2345-2348`):**
  - *Principle:* Pillar C Layout & Pillar D Fitts's Law.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Increase `max-width` to `540px` for `pickerPage`/`linuxDownloadLandingPage`/`mobileDownloadLandingPage`, add `og:image`, and set `min-height: 44px` on `.os-tab`, `.copy-btn`, `.email-input`, `.email-submit`, and footer action links.
