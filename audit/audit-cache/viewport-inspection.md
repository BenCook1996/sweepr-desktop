# Phase 2A — Real-Browser Rendered Viewport Inspection Report

- **Generated:** 2026-12-02T22:14:00Z
- **Server Target:** `http://127.0.0.1:8799` (`NODE_ENV=production PORT=8799 SESSION_SECRET=audit-probe-secret DATABASE_PATH=:memory:`) — cleanly terminated after audit; port `8799` verified closed. Port `8787` was untouched.
- **Browser Engine:** Headless Chrome (`C:\Program Files\Google\Chrome\Application\chrome.exe --headless=new`) controlled via Chrome DevTools Protocol (CDP) with Node `v24.22.1`, `Page.setDownloadBehavior: "deny"`, cache disabled, and clean per-route storage resets.
- **Viewports Tested:** Desktop (`1440x900`), Tablet (`768x1024`), Mobile (`390x844`, `mobile: true`, `deviceScaleFactor: 2`).
- **Raw Telemetry JSON:** `.audit-cache/viewport-data.json` (`56` routes × `3` viewports, cold pre-consent checks, sticky i18n test, static feed checks).

---

## 1. Executive Summary of Critical & Systemic Findings

| Severity | Finding | Scope / Affected Routes | Measured Evidence |
| :--- | :--- | :--- | :--- |
| **Critical** | **Mobile Horizontal Overflow (`102px`–`251px`) on Legacy Home** | `/`, `/de`, `/fr`, `/es` | `html` lacks `overflow-x: hidden` (only `body` has it), causing Chrome `mobile: true` to expand layout viewport `innerWidth` to `492px` (`/` +102px), `605px` (`/de` +215px), `641px` (`/fr` +251px), `591px` (`/es` +201px). |
| **Critical** | **GA4 Regional Endpoint Blocked by CSP (`connect-src`)** | All routes using `analytics.js` under real-visitor UK/EEA load | Real-visitor probe (`Europe/London`, non-headless UA, `webdriver=false`) on `/` logged CSP error blocking `https://region1.google-analytics.com/g/collect?v=2&tid=G-CM9FPJV4C2...` because `connect-src` only lists `https://www.google-analytics.com`. |
| **Critical** | **Pre-Consent Cookies & `localStorage` Contradict UK/EEA Privacy Claim** | Cold `/` and `/order` (and all pages loading `attribution.js`) | Before interacting with `#sweeprCookieConsentPill` (*"We use cookieless privacy defaults in the UK/EEA"*), `attribution.js` sets 3 persistent cookies (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`, expiring ~2027) and 3 `localStorage` keys; `/order` also sets `sessionStorage.sweepr_selected_plan`. |
| **Critical** | **Plain-Text 404 Without Viewport Meta (`+590px` Mobile Overflow)** | `/nonexistent-test-404` (all unmatched URLs) | Returns HTTP `404` plain text `"404 Not Found"` with no HTML, `<title>`, `<h1>`, navigation, or `<meta name="viewport">`, causing mobile `980px` layout width (`+590px` overflow). |
| **High** | **Systemic `+18px` Editorial Header Overflow on Mobile (`390px`)** | All 25 Editorial Shell routes (`/about`, `/support`, `/privacy`, `/terms`, `/refund`, `/vs/*`, `/alternatives/*`, `/clean*`, `/tools*`) | `div.header-controls` and `button#siteMobileMenuBtn.mobile-nav-toggle` consistently extend to `r=408px` (`+18px` overflow). |
| **High** | **Severe Content Overflows on `/trust`, `/vs/ccleaner`, `/safe-to-delete`** | `/trust`, `/vs/ccleaner`, `/safe-to-delete`, `/vs/wise-disk-cleaner`, `/state-of-windows-storage` | `/trust` overflows **both Tablet (`+48px`, `div.header-controls` `r=816`) and Mobile (`+60px`, `span.ed-status.ed-status-safe` `r=450`)**; `/vs/ccleaner` overflows **`+207px`** (`span.ed-status.ed-status-safe` `r=597`); `/safe-to-delete` **`+57px`** (`div.ed-actions` `r=447`); `/vs/wise-disk-cleaner` **`+27px`**; `/state-of-windows-storage` **`+22px`**. |
| **High** | **Sticky i18n Leakage & Partial Localization** | `/de` -> `/pricing`; `/de/*`, `/fr/*`, `/es/*` | Visiting `/de` persists `localStorage.sweepr_lang = "de"`. Navigating to English `/pricing` then forces `<html lang="de">` and German H1 (`"Einfache, faire Preise..."`) on the English URL, while untranslated English UI strings leak on `/de/pricing`, `/fr/pricing`, `/es/pricing`, and `/de/order` (`"Apply WELCOME20"`, `"Annual · Save 58%"`, English H1 on `/de/order`). |
| **High** | **Mobile Above-the-Fold CTA Missing on Pricing, Comparison & Guide Pages** | `/pricing` (+ `/de`, `/fr`, `/es`), `/support`, all 10 `/vs/*`, all 3 `/alternatives/*`, 4 `/clean/*` guides, `/tools/pc-cache-calculator` | Primary CTA is visible above `y < 900` on desktop (`1440px`), but pushed below `y > 844` on mobile (`390px`) — e.g., `/pricing` primary CTA starts at `y=1653`, `/vs/ccleaner` at `y=1325`, `/vs/wise-disk-cleaner` at `y=1708`, `/tools/pc-cache-calculator` at `y=1563`. |
| **Medium** | **Excessive Prose Line Lengths (`89ch`–`171ch`)** | `/order` (`171ch`), `/pricing` (`110ch`), `/safe-to-delete` (`101ch`), `/giveaway` (`100ch`), `/vs/*` & `/alternatives/*` & `/clean` (`97ch`), `/support` & `/state-of-windows-storage` (`95ch`), `/share/win` (`91ch`), `/tools/pc-cache-calculator` (`89ch`) | Exceeds optimal `55–75ch` reading measure on desktop (and `109ch` on tablet for `/order`). |
| **Medium** | **WCAG 2.2 AA Contrast Failures** | `/order`, `/de/order`, `/login`, `/dashboard`, `/giveaway`, `/download`, `/delete-account`, `/ios-app` | `/order` (`11` failures: `span.text-gray-300` `1.47:1`, PayPal `2.93:1`, Google Pay `o` `4.10:1`); `/login` & `/dashboard` (`7` failures: `button#haveCodeBtn.text-green-600` `3.26:1`, footer links `4.42:1`); `/giveaway` (`button#gotdBtn.primary` white on `#059669` = `3.77:1`); `/download` (`Recommended` badge `4.35:1`); `/delete-account` (`2.36:1`). |
| **Medium** | **Tap Targets `< 44×44px` & Sub-`12px` Text** | `/`, `/de`, `/fr`, `/es` (`71–73` targets <44px), Editorial Shell (`22–60`), `/order` (`23`), `/pricing` (`24–25`) | Legacy Home has `73` mobile interactive targets `<44×44px` (`53` `<24×24px`) and `28` text nodes `<12px` (min `10.9px`). `/order` has `23` targets `<44×44px` (including `16×16px` checkbox `#o2MobileBatCheckbox`) and `36–37` text nodes `<12px` (min `10px`). |
| **Medium** | **Runtime External Tailwind CDN & Missing SEO/OG Tags** | `/pair`, `/delete-account`, `/ios-app`, `/share/win` | `/pair` & `/delete-account` load JIT `https://cdn.tailwindcss.com`. `/ios-app` has **`0` `<h1>` tags**, no meta description, no canonical, no `og:image`. `/share/win` leaks `http://localhost:8787/share/win.svg` in `og:image`. |
| **Low** | **Unrecognized `Permissions-Policy` Feature Warning** | 100% of HTML routes (`56/56`) | Browser security log warns on every request: `Error with Permissions-Policy header: Unrecognized feature: 'shared-autofill'.` |

---

## 2. Cold Pre-Consent Privacy, Cookies, `localStorage` & CSP Audit

### 2.1 Cold Load Storage & Cookies (`/` and `/order`, zero banner interaction)
Captured immediately on cold load in fresh cleared storage:

- **`/` (Cold Headless Load):**
  - `document.cookie` & CDP `Network.getAllCookies`: **3 persistent non-essential attribution cookies set immediately** (all `httpOnly: false`, expiring `2027-03-04` / epoch `1804024737`):
    1. `sweepr_attr_id` (e.g. `attr_mx6o4bzy_i3zo357o72srcz`)
    2. `sweepr_first_touch` (JSON with `attribution_id`, `landing_page: "/"`, `timestamp`, UTM/click-id keys)
    3. `sweepr_last_touch` (JSON mirror)
  - `localStorage`: **3 keys written immediately** (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`).
  - `sessionStorage`: `{}` (empty).
- **`/order` (Cold Headless Load):**
  - Same **3 persistent cookies** + **3 `localStorage` keys** (`landing_page: "/order"`), PLUS `sessionStorage.sweepr_selected_plan = "annual"`.

### 2.2 Real-Visitor UK/EEA (`Europe/London`) Consent Pill & GA4 CSP Failure
In default `HeadlessChrome` mode, `analytics.js` (`isBotOrAutomatedVisitor()`) suppresses GA4 and the cookie consent pill. Re-testing `/` with a standard desktop Chrome UA, `navigator.webdriver = false`, and `Europe/London` timezone revealed:
1. **`#sweeprCookieConsentPill` renders** with text: *"🍪 Cookie Preferences — We use cookieless privacy defaults in the UK/EEA and optional analytics cookies to improve SWEEPR."*
   - **Privacy Contradiction:** Even before the user clicks **Accept** or **Essential Only**, `attribution.js` has already written the 3 persistent cookies (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`) and 3 `localStorage` items.
2. **CSP Violation Blocks GA4 Collect:** `analytics.js` loads `https://www.googletagmanager.com/gtag/js?id=G-CM9FPJV4C2`, which immediately attempts to send a `page_view` hit to `https://region1.google-analytics.com/g/collect?...&gcs=G100&pscdl=denied...`. Chrome blocks it with a security error:
   > `Connecting to 'https://region1.google-analytics.com/g/collect?...' violates the following Content Security Policy directive: "connect-src 'self' https://api.stripe.com ... https://www.google-analytics.com ...". The action has been blocked.`

---

## 3. Sticky i18n & Localization Leakage Verification

1. **Cross-Route Sticky Leak (`/de` -> `/pricing`):**
   - Navigating to `/de` sets `localStorage.sweepr_lang = "de"`.
   - Subsequently navigating to canonical English `/pricing` (without clearing storage) causes `i18n.js` to rewrite `<html lang="de">` and replace the English H1 (`"Simple, honest pricing. No surprise pop-ups."`) with German (`"Einfache, faire Preise. Keine überraschenden Pop-ups."`), leaving the browser URL at `/pricing` while mixing German nav (`"Anleitungen Tools Preise Über uns Mein Konto"`) with untranslated English plan/promo buttons (`"Apply WELCOME20"`, `"Annual · Save 58%"`).
2. **Untranslated Leakage on Localized URLs:**
   - `/de/pricing`, `/fr/pricing`, `/es/pricing` render `"Apply WELCOME20"` and `"Annual · Save 58%"` in English.
   - `/de/order` renders English `<title>`, English `<h1>Clean up to 5 devices</h1>`, English `"FIRST-TIME TRIAL"`, `"Save 58% vs monthly billing"`, `"Covers 5 PCs, Macs & Phones — just £0.83"`, and `"Apply WELCOME20"` alongside partial German copy (`"Am beliebtesten — 58 % sparen"`, `"1. Monat für 1,99 £ testen →"`).

---

## 4. Asset, `/download` Bot-Fallback & Unauthenticated Portal Observations

- **Lazy-Loaded Images on `/` and `/pricing`:** At initial scroll `y = 0`, 10 `<img>` tags on `/` (`/screenshot.png` + 9 `/img/*.webp` at `y = 2301..2969`) and 4 on `/pricing` report `naturalWidth === 0` (`complete: false`) because all carry `loading="lazy"`. Direct `HEAD /screenshot.png` returns `200`, and all 10 image assets exist on disk in `server/public/` (`37 KB`–`223 KB`) — i.e., **not 404 broken**, but deferred below the fold.
- **`/download?platform=*` Crawler Fallback vs. Real Browser:**
  - Under `HeadlessChrome` UA, `server/src/app.ts:2675` (`detectBot()`) treats the browser as a crawler and forces all 6 URLs (`windows`, `mac`, `android`, `ios`, `linux`, `picker`) to render `pickerPage` (`0/0/0` overflow, `5` tap targets `<44px`, min font `10.5px`, `1` contrast failure `4.35:1` on `Recommended` badge).
  - Re-tested with a standard desktop Chrome UA (`task-87`):
    - `/download?platform=windows` & `mac`: `<h1>Thank you! Launch SWEEPR Cleaner in 3 quick steps</h1>` (`0/0/0` overflow, `15` mobile tap targets `<44px`, min font `11px`).
    - `/download?platform=android`: `<h1>SWEEPR Cleaner for Android & PC</h1>` (`0/0/0` overflow, `7` mobile tap targets `<44px`, min font `10.5px`).
    - `/download?platform=ios`: `<h1>SWEEPR Cleaner for iPhone, PC & Mac</h1>` (`0/0/0` overflow, `7` mobile tap targets `<44px`, min font `10.5px`).
    - `/download?platform=linux`: `<h1>SWEEPR Cleaner for Linux</h1>` (`0/0/0` overflow, `6` mobile tap targets `<44px`, min font `10.5px`).
- **Unauthenticated Portals (`/dashboard`, `/enterprise`):**
  - `/dashboard` returns `200` and renders the `/login` shell (`<h1>Login</h1>`) while `GET /api/dashboard-data` returns `401 Unauthorized` (logged as network error).
  - `/enterprise` returns `200` with Org Admin Key login screen while `GET /v1/org/summary` returns `401 Unauthorized`.

---

## 5. Static Endpoints & `/crm` Verification

| Endpoint | HTTP Status | Content-Type | Size (bytes) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| `/sitemap.xml` | `200` | `application/xml; charset=utf-8` | `18,911` | Valid XML urlset |
| `/robots.txt` | `200` | `text/plain; charset=utf-8` | `2,425` | Disallows `/dashboard`, `/admin`, `/crm`, `/checkout/`, `/order`, `/login`, `/download?` |
| `/llms.txt` | `200` | `text/plain; charset=utf-8` | `20,078` | Official AI/LLM knowledge index (`v0.1.0`) |
| `/release-manifest.json` | `200` | `application/json` | `1,524` | `v0.1.0`, `7,085,912` bytes, SHA-256 verified |
| `/share/win.svg` | `200` | `image/svg+xml; charset=utf-8` | `2,420` | Dynamic 1200×630 OG SVG |
| `/giveaway/readme.txt` | `200` | `text/plain; charset=utf-8` | `2,006` | Plain-text GOTD activation readme |
| `/crm` | `503` | `text/plain; charset=UTF-8` | `36` | Returns `"CRM disabled: set CRM_ADMIN_PASSWORD"` when `CRM_ADMIN_PASSWORD` is unset in `NODE_ENV=production`; gated by `adminBasicAuth` (`server/src/app.ts:593-619`) when configured. |
| `/admin` | `503` | `text/plain; charset=UTF-8` | `36` | Same Basic Auth / disabled guard as `/crm`. |

---

## 6. Complete 56-Route × 3-Viewport Telemetry Matrix

Legend: **Ovf (D/T/M)** = horizontal overflow px at `1440` / `768` / `390`; **Tap<44 (24)** = mobile `390px` interactive targets `<44×44px` (and `<24×24px`); **MaxCh (D/M)** = max prose line length in `ch`; **MinFs / <12** = minimum font size (px) / count `<12px`; **CFail** = WCAG AA contrast fail count (desktop); **Fold (D/T/M)** = primary CTA fully visible above fold.

### 6.1 Core & Localized Marketing / Legal (14 Routes)

| Route | Status | Ovf (D/T/M) | Tap<44 (24) | MaxCh (D/M) | MinFs / <12 | CFail | Fold (D/T/M) | H1 / Key Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | `200` | `0 / 0 / 102` | `73 (53)` | `68 / 48` | `10.9 / 28` | `0` | `Y / Y / Y` | 1 H1; `10` lazy imgs below fold; Google Fonts CDN; `innerWidth` blown out to `492px` on mobile |
| `/de` | `200` | `0 / 0 / 215` | `72 (50)` | `71 / 60` | `10.9 / 28` | `0` | `Y / Y / Y` | 1 H1; `noindex, follow`; `innerWidth` blown out to `605px` on mobile |
| `/fr` | `200` | `0 / 0 / 251` | `72 (48)` | `68 / 64` | `10.9 / 28` | `0` | `Y / Y / Y` | 1 H1; `noindex, follow`; `innerWidth` blown out to `641px` on mobile |
| `/es` | `200` | `0 / 0 / 201` | `71 (46)` | `68 / 58` | `10.9 / 28` | `0` | `Y / Y / Y` | 1 H1; `noindex, follow`; `innerWidth` blown out to `591px` on mobile |
| `/pricing` | `200` | `0 / 0 / 0` | `25 (15)` | `110 / 34` | `10.6 / 28` | `0` | `Y / N / N` | 1 H1; `4` lazy imgs; `110ch` desktop prose (`1160px`); mobile CTA at `y=1653` |
| `/de/pricing` | `200` | `0 / 0 / 0` | `24 (15)` | `110 / 34` | `10.6 / 28` | `0` | `Y / N / N` | 1 H1; English leak (`Apply WELCOME20`, `Annual · Save 58%`); mobile CTA `y=1912` |
| `/fr/pricing` | `200` | `0 / 0 / 0` | `24 (16)` | `110 / 34` | `10.6 / 28` | `0` | `Y / N / N` | 1 H1; English leak (`Apply WELCOME20`, `Annual · Save 58%`); mobile CTA `y=1763` |
| `/es/pricing` | `200` | `0 / 0 / 0` | `25 (18)` | `110 / 34` | `10.6 / 28` | `0` | `Y / N / N` | 1 H1; English leak (`Apply WELCOME20`, `Annual · Save 58%`); mobile CTA `y=1767` |
| `/about` | `200` | `0 / 0 / 18` | `39 (8)` | `66 / 30` | `12.5 / 0` | `0` | `N / N / N` | 1 H1; Editorial header `+18px` mobile overflow; first CTA at `y=2622` |
| `/trust` | `200` | `0 / 48 / 60` | `36 (14)` | `66 / 30` | `12.5 / 0` | `0` | `N / N / N` | 1 H1; Tablet `+48px` (`header-controls`), Mobile `+60px` (`span.ed-status-safe` `r=450`) |
| `/support` | `200` | `0 / 0 / 18` | `26 (7)` | `95 / 32` | `11.5 / 2` | `0` | `Y / Y / N` | 1 H1; `95ch` desktop FAQ prose; mobile `Send Message` at `y=881` |
| `/privacy` | `200` | `0 / 0 / 18` | `28 (9)` | `62 / 28` | `13.1 / 0` | `0` | `N / N / N` | 1 H1; Editorial header `+18px` mobile overflow |
| `/terms` | `200` | `0 / 0 / 18` | `25 (6)` | `62 / 28` | `13.1 / 0` | `0` | `N / N / N` | 1 H1; Editorial header `+18px` mobile overflow |
| `/refund` | `200` | `0 / 0 / 18` | `31 (11)` | `63 / 29` | `11.8 / 1` | `0` | `N / N / N` | 1 H1; Editorial header `+18px` mobile overflow |

### 6.2 Checkout, Auth & Onboarding (9 Routes)

| Route | Status | Ovf (D/T/M) | Tap<44 (24) | MaxCh (D/M) | MinFs / <12 | CFail | Fold (D/T/M) | H1 / Key Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/order` | `200` | `0 / 0 / 0` | `23 (14)` | `171 / 53` | `10 / 28 (37T/36M)` | `11` | `Y / Y / Y` | Stripe/GPay scripts; `171ch` desktop (`109ch` tablet); `16×16` checkbox; `11` contrast fails |
| `/de/order` | `200` | `0 / 0 / 0` | `23 (14)` | `171 / 53` | `10 / 28 (37T/36M)` | `11` | `Y / Y / Y` | English `<title>` & `<h1>Clean up to 5 devices</h1>`; mixed DE/EN copy; `11` contrast fails |
| `/login` | `200` | `0 / 0 / 0` | `7 (6)` | `48 / 41` | `11 / 1` | `7` | `Y / Y / Y` | 1 H1 (`Login`); `3.26:1` `#haveCodeBtn` contrast fail; `28×28` `#backBtn` |
| `/dashboard` | `200` | `0 / 0 / 0` | `7 (6)` | `48 / 41` | `11 / 1` | `7` | `Y / Y / Y` | Renders `/login` when unauthenticated; `GET /api/dashboard-data` returns `401` |
| `/enterprise` | `200` | `0 / 0 / 0` | `5 (1)` | `68 / 41` | `12 / 0` | `1` | `Y / Y / Y` | 1 H1; no `og:image`; `GET /v1/org/summary` returns `401` when unauthenticated |
| `/pair` | `200` | `0 / 0 / 0` | `1 (0)` | `53 / 41` | `12 / 0` | `0` | `Y / Y / Y` | Loads external `https://cdn.tailwindcss.com`; empty meta description, canonical, `og:image` |
| `/delete-account` | `200` | `0 / 0 / 0` | `4 (3)` | `62 / 48` | `12 / 0` | `1` | `Y / Y / Y` | Loads `https://cdn.tailwindcss.com`; missing robots/desc/canonical/`og:image`; `2.36:1` divider fail |
| `/checkout/cancel` | `200` | `0 / 0 / 0` | `0 (0)` | `46 / 39` | `15 / 0` | `0` | `N / N / N` | 1 H1; zero CTAs / retry buttons on page; missing `og:image` |
| `/checkout/portal-return` | `200` | `0 / 0 / 0` | `0 (0)` | `46 / 39` | `15 / 0` | `0` | `N / N / N` | 1 H1 (`All Set`); zero CTAs / return buttons on page; missing `og:image` |

### 6.3 Download & Viral / Companion (9 Routes)

| Route | Status | Ovf (D/T/M) | Tap<44 (24) | MaxCh (D/M) | MinFs / <12 | CFail | Fold (D/T/M) | H1 / Key Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/download?platform=windows` | `200` | `0 / 0 / 0` | `5 (2)` [bot] / `15` [real] | `0` | `10.5 / 2` | `1` | `Y / Y / Y` | Crawler UA falls back to picker; Real UA renders 3-step launch guide (`minFs 11px`) |
| `/download?platform=mac` | `200` | `0 / 0 / 0` | `5 (2)` [bot] / `15` [real] | `0` | `10.5 / 2` | `1` | `Y / Y / Y` | Same as above; real UA renders 3-step launch guide |
| `/download?platform=android` | `200` | `0 / 0 / 0` | `5 (2)` [bot] / `7` [real] | `0` | `10.5 / 2` | `1` | `Y / Y / Y` | Real UA renders Android & PC landing (`minFs 10.5px`) |
| `/download?platform=ios` | `200` | `0 / 0 / 0` | `5 (2)` [bot] / `7` [real] | `0` | `10.5 / 2` | `1` | `Y / Y / Y` | Real UA renders iPhone, PC & Mac landing (`minFs 10.5px`) |
| `/download?platform=linux` | `200` | `0 / 0 / 0` | `5 (2)` [bot] / `6` [real] | `0` | `10.5 / 2` | `1` | `Y / Y / Y` | Real UA renders Linux `.deb`/`.rpm`/`.AppImage` landing (`minFs 10.5px`) |
| `/download?platform=picker` | `200` | `0 / 0 / 0` | `5 (2)` | `0` | `10.5 / 2` | `1` | `Y / Y / Y` | `Recommended` badge `4.35:1` contrast fail; missing `og:image` |
| `/ios-app` | `200` | `0 / 0 / 0` | `3 (1)` | `0` | `11 / 7` | `1` | `Y / Y / Y` | **`h1Count: 0`**; empty desc/canonical/`og:image`; `button.icon-btn` `38×38` |
| `/giveaway` | `200` | `0 / 0 / 0` | `5 (3)` | `100 / 42` | `13 / 0` | `3` | `Y / Y / Y` | `100ch` desktop (`78ch` tablet); `#gotdBtn` `#ffffff` on `#059669` = `3.77:1`; missing canonical/`og:image` |
| `/share/win` | `200` | `0 / 0 / 0` | `0 (0)` | `91 / 38` | `12 / 0` | `0` | `Y / Y / Y` | `91ch` desktop (`87ch` tablet); `og:image` leaks `http://localhost:8787/share/win.svg?...` |

### 6.4 Competitor & Alternatives (13 Routes)

| Route | Status | Ovf (D/T/M) | Tap<44 (24) | MaxCh (D/M) | MinFs / <12 | CFail | Fold (D/T/M) | H1 / Key Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/vs/ccleaner` | `200` | `0 / 0 / 207` | `29 (7)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | **`+207px` mobile overflow** (`span.ed-status-safe` `r=597`); `97ch` desktop; mobile CTA `y=1325` |
| `/vs/cleanmymac` | `200` | `0 / 0 / 18` | `24 (3)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1171` |
| `/vs/bleachbit` | `200` | `0 / 0 / 18` | `28 (7)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1578` |
| `/vs/avast-cleanup` | `200` | `0 / 0 / 18` | `24 (3)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1431` |
| `/vs/cleanmypc` | `200` | `0 / 0 / 18` | `29 (6)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1510` |
| `/vs/daisydisk` | `200` | `0 / 0 / 18` | `25 (4)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1058` |
| `/vs/glary-utilities` | `200` | `0 / 0 / 18` | `27 (5)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1507` |
| `/vs/onyx` | `200` | `0 / 0 / 18` | `28 (8)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1159` |
| `/vs/pearcleaner` | `200` | `0 / 0 / 18` | `25 (4)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1241` |
| `/vs/wise-disk-cleaner` | `200` | `0 / 0 / 27` | `29 (9)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | **`+27px` mobile overflow** (`span.ed-status-safe` `r=417`); `97ch` desktop; mobile CTA `y=1708` |
| `/alternatives/ccleaner` | `200` | `0 / 0 / 18` | `27 (6)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1223` |
| `/alternatives/cleanmymac` | `200` | `0 / 0 / 18` | `24 (4)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1076` |
| `/alternatives/bleachbit` | `200` | `0 / 0 / 18` | `32 (11)` | `97 / 31` | `11.5 / 2` | `0` | `Y / Y / N` | `+18px` header overflow; `97ch` desktop; mobile CTA `y=1478` |

### 6.5 Interactive Tools, Research & pSEO (11 Routes)

| Route | Status | Ovf (D/T/M) | Tap<44 (24) | MaxCh (D/M) | MinFs / <12 | CFail | Fold (D/T/M) | H1 / Key Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/clean` | `200` | `0 / 0 / 18` | `48 (22)` | `97 / 33` | `11.8 / 10` | `0` | `Y / Y / Y` | `+18px` header overflow; `97ch` desktop; `48` tap targets `<44px` (pills `38px` high) |
| `/clean/app/discord-cache` | `200` | `0 / 0 / 18` | `30 (8)` | `71 / 33` | `11.5 / 12` | `0` | `Y / Y / Y` | `+18px` header overflow; `12` nodes `<12px` |
| `/clean/folder/winsxs` | `200` | `0 / 0 / 18` | `30 (9)` | `71 / 33` | `11.5 / 10` | `0` | `Y / Y / N` | `+18px` header overflow; mobile CTA `y=943` |
| `/clean/mac/system-data-huge` | `200` | `0 / 0 / 18` | `29 (7)` | `71 / 33` | `11.5 / 7` | `0` | `Y / Y / N` | `+18px` header overflow; mobile CTA `y=1054` |
| `/clean/ios/iphone-system-data-full` | `200` | `0 / 0 / 18` | `29 (9)` | `71 / 33` | `11.5 / 7` | `0` | `Y / Y / N` | `+18px` header overflow; mobile CTA `y=996` |
| `/clean/android/other-storage-full` | `200` | `0 / 0 / 18` | `29 (8)` | `71 / 33` | `11.5 / 7` | `0` | `Y / Y / N` | `+18px` header overflow; mobile CTA `y=1024` |
| `/tools` | `200` | `0 / 0 / 18` | `22 (2)` | `66 / 30` | `11.5 / 3` | `0` | `Y / Y / Y` | `+18px` header overflow |
| `/tools/pc-cache-calculator` | `200` | `0 / 0 / 18` | `33 (14)` | `89 / 29` | `11.5 / 3` | `0` | `N / Y / N` | `+18px` header overflow; `89ch` desktop; `Check Custom Paths` button at `y=994` desktop / `y=1563` mobile |
| `/safe-to-delete` | `200` | `0 / 0 / 57` | `41 (19)` | `101 / 32` | `11.5 / 6` | `0` | `Y / Y / Y` | **`+57px` mobile overflow** (`div.ed-actions` `r=447`); `101ch` desktop |
| `/state-of-windows-storage` | `200` | `0 / 0 / 22` | `60 (5)` | `95 / 35` | `11.5 / 8` | `0` | `N / N / N` | **`+22px` mobile overflow** (`article.ed-card` `r=412`); `95ch` desktop; `60` tap targets `<44px` |
| `/nonexistent-test-404` | `404` | `0 / 0 / 590` | `0 (0)` | `0 / 0` | `— / 0` | `0` | `N / N / N` | Plain-text `"404 Not Found"` (`<pre>` `r=972`), zero HTML/meta/viewport/nav |

---

## 7. Non-Destructive & Cleanup Verification

- **Port `8799` Server:** Process PID `17264` terminated; `Get-NetTCPConnection -LocalPort 8799` returned empty.
- **Headless Chrome & Temp Files:** Terminated and deleted temp profiles + `$env:TEMP` scripts.
- **Git Status Check (`git status -s -- server/public/llms.txt server/src/data/`):**
  - `server/public/llms.txt`: **clean (unmodified)**
  - `server/src/data/`: exact 4 pre-existing modified files (`daily-seo-pages-state.json`, `keyword-research-report.json`, `seo-strategy-ledger.json`, `weekly-product-advisor-report.json`), untouched by this audit.
  - Only `.audit-cache/viewport-data.json` and `.audit-cache/viewport-inspection.md` were written in the workspace.
