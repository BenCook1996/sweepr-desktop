# SWEEPR Cleaner — Google Analytics 4 (GA4) Performance Audit & CRO Action Plan

**Property Audited:** `Sweepr Cleaner` (Property ID: `559447184` • Stream ID: `16149293759` • Measurement ID: `G-CM9FPJV4C2`)  
**Audit Date:** November 3, 2026  
**Audited Windows:** Last 28 Days (`Oct 6 – Nov 2, 2026`) & Last 7 Days (`Oct 27 – Nov 2, 2026` vs. `Oct 20 – Oct 26, 2026`)  
**Correlated Codebase Files:** [`server/public/analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js), [`server/public/index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html), [`server/public/order.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html), [`server/src/pseo.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts), [`server/src/app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts)

---

## 1. Executive Summary & Headline Telemetry

| Metric | Last 28 Days (`Oct 6 – Nov 2`) | Last 7 Days (`Oct 27 – Nov 2`) | 7d vs. Prev 7d Trend | Audit Verdict |
| :--- | :---: | :---: | :---: | :--- |
| **Active Users** | **200** | **95** | **+21.8%** (~78 prev 7d) | Growing steadily alongside organic impressions |
| **New Users** | **203** | **92** | **+19.5%** | 97.5% of traffic is first-time visitors |
| **Total Sessions** | **230** | **102** | **+14.6%** | 1.15 sessions per active user |
| **Organic Search Sessions** | **24** (`10.4%`) | **15** (`14.7%`) | **+66.7%** | Accelerating (`google / organic` +55.6% WoW, `bing / organic` new) |
| **Referral Sessions** | **11** (`4.8%`) | **8** (`7.8%`) | **+166.7%** | Directory syndication working (`softpedia.com`, `drwindows.de`, `trishtech.com`, `kagi.com`, `producthunt.com`) |
| **Reported Engagement Rate** | **87.83%** | — | — | **Artificially inflated** by a double `page_view` bug in [`analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L151-L186) |
| **Reported Page Views (`page_view`)** | **634** (`3.17`/user) | **204** | `-36.4%` | **Inflated ~2×** (`analytics.js` fires 2 `page_view` events per load) |
| **Download Clicks (`download_click`)** | **24** (`13` users / `6.5%`) | — | — | **Severely undercounted** — main hero button (`#primaryDownloadCta`) is missed by [`analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L252) |
| **Key Events (Conversions)** | **0.00** (`0%`) | **0** | `0.0%` | **Broken** — `0` events marked as Key Events in GA4 Admin; `begin_checkout` & `purchase` at `0` |

> [!CAUTION]
> **The 3 Biggest Findings from Your Live GA4 Data:**
> 1. **Your #1 Homepage Hero Download Button (`#primaryDownloadCta`) Is Not Tracked in GA4:** In [`server/public/index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L1007), the primary hero button links to `href="/download?platform=windows"` (or `mac`/`android`/`ios`). However, [`server/public/analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L252) checks `if (href === '/download' || ...)` using **strict equality (`===`)**. Every click on the main hero download button is silently dropped!
> 2. **`analytics.js` Fires `page_view` Twice on Every Page Load (Corrupting Bounce & Engagement Rate):** In [`server/public/analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L150-L186), `gtag('config', 'G-CM9FPJV4C2', { send_page_view: true })` fires `page_view` #1, and 35 lines later `window.sweeprTrack('page_view')` fires `page_view` #2. Because GA4 classifies any session with `>= 2` pageviews as an **Engaged Session**, single-page `0-second` bounces on `/clean/*` are falsely recorded as `2.00` views/user and `100%` Engaged!
> 3. **Zero Key Events & Missing Checkout/Purchase Tracking:** `initiate_checkout` on `/order` is called inside `setupInteractionListeners()` *before* `loadConfigAndStart()` finishes `await fetch('/api/analytics-config')` and initializes `gtag`, and `/checkout/success` ([`server/src/app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5820-L5831)) does not load `analytics.js` at all—resulting in **`0` `begin_checkout` events, `0` `purchase` events, and `0.00` Key Events**.

---

## 2. Deep-Dive Telemetry Breakdown

### 2.1 Acquisition Channels & Referral Sources (Last 28 Days & 7-Day Trend)

| Channel / Source / Medium | Sessions (28d) | % of Sessions | Engaged Sessions | Avg. Engagement Time / Session | Events / Session | Last 7d Sessions & WoW Trend |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`(direct) / (none)`** | **191** | 83.04% | 170 (89.0%) | 1m 27s | 8.28 | **79** (`0.0%`) |
| **`google / organic`** | **23** | 10.00% | 21 (91.3%) | **19s** | 7.48 | **14** (**+55.6%**) |
| **`(not set)`** | **10** | 4.35% | 0 (0.0%) | 1m 42s | 4.10 | **6** (`-100.0%`) |
| **`softpedia.com / referral`** | **5** | 2.17% | 4 (80.0%) | **33s** | 8.40 | **5** (**New**) |
| **`drwindows.de / referral`** | **2** | 0.87% | 2 (100%) | **29s** | 10.50 | **0** |
| **`trishtech.com / referral`** | **2** | 0.87% | 2 (100%) | **0s** | 7.00 | **2** (**New**) |
| **`bing / organic`** | **1** | 0.43% | 1 (100%) | **0s** | 4.00 | **1** (**New**) |
| **`kagi.com / referral`** | **1** | 0.43% | 1 (100%) | **30s** | 7.00 | **1** (**New**) |
| **`producthunt.com / referral`** | **1** | 0.43% | 1 (100%) | **2s** | 9.00 | **0** |

#### Key Acquisition Insights:
1. **Organic Search & Software Directories Are Accelerating:**
   - **Organic Search** jumped **+66.7% WoW** (`15` sessions in the last 7 days vs. `9` in the prior 7 days, meaning **62.5% of your entire 28-day organic traffic arrived in the last 7 days**).
   - **Referral traffic** jumped **+166.7% WoW**, proving that the PAD XML / software directory syndication (`softpedia.com`, `drwindows.de`, `trishtech.com`, `producthunt.com`, `kagi.com`) is generating real third-party referral visits with high engagement (`33s` on Softpedia, `29s` on DrWindows.de, `30s` on Kagi).
2. **Why `Direct` (`83%`) Is Inflated — Data Center Bots & Unfiltered Internal Testing:**
   - In the City & Country breakdown:
     - **United States (`122` users, `61%` of total) averages only `8 seconds` engagement time.** The #1 city in the last 7 days is **`Council Bluffs, Iowa` (`27` users, +107.7% — Google Cloud `us-central1` data center)**, followed by **`Ashburn / Reston, Virginia` (~`20` users — AWS `us-east-1` data center)** and **`Linux` (`24` users, `4s` avg engagement)**. These are headless cloud preview bots (Telegram/Rentry/Dpaste link previewers, uptime monitors, and SEO crawlers) executing `analytics.js` as `(direct) / (none)`.
     - **United Kingdom (`11` users, `5.5%` of users) generates `27.6%` of all events (`522` events) and `24m 37s` avg engagement time per user** (including `109` views and `12m 15s` avg time on `/order`), coming from developer/owner testing and browser automation runs.

---

### 2.2 Engagement by Page Group (`Oct 6 – Nov 2, 2026`)

| Page / Route Group | Views | Active Users | Views / User | Avg. Engagement Time / User | Key Observation |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`/` (Homepage)** | **381** | **144** | 2.64 | **54s** | Primary landing page (72% of users), but hero CTA clicks aren't tracked |
| **`/order` & `/order.html`** | **109** | **12** | 9.08 | **12m 15s** | Skewed by internal testing; `begin_checkout` event = `0`, `lead` = `1` |
| **`/clean` & `/clean/*` (37 distinct URLs)** | **98** | **~39** | **2.05** | **11s** *(median ~4s)* | 7 of top 15 `/clean/app/*` URLs were old 5× thin variants (now 301-consolidated); low CTA click-through |
| **`/pricing`** | **24** | **8** | 3.00 | **3m 57s** | Strong engagement when reached, but only **3.5% of users (`7` users)** click into `/pricing` |
| **`/vs/ccleaner` & `/alternatives/ccleaner`** | **21** | **10** | 2.10 | **3s – 14s** | Receiving early traffic, but the 10 new competitor pages (`/vs/bleachbit`, etc.) were only just added to `sitemap.xml` |
| **`/download`, `/login`, `/checkout/success`** | **0** | **0** | 0.00 | **0s** | Complete tracking blindspot (`pickerPage` and `page()` in `app.ts` do not include `analytics.js`) |

#### Top `/clean/*` Pages Visited in GA4 (Showing Why Today's Consolidation & Content Upgrades Were Essential):
- `/clean/app/edge-code-bytecode-cache` (`9` views, `3` users, **`0s` engagement**) — *Retired 5× variant (now 301 -> `microsoft-edge-cache`)*
- `/clean/app/onedrive-logs-setup-cache` (`6` views, `3` users, **`0s` engagement**)
- `/clean/app/teams-work-code-bytecode-cache` (`5` views, `2` users, **`0s` engagement**) — *Retired 5× variant (now 301 -> `microsoft-teams-cache`)*
- `/clean/app/vscode-cacheddata` (`4` views, `2` users, **`1s` engagement**)
- `/clean/folder/windows-bt-upgrade-folder` (`4` views, `2` users, **`1s` engagement**)
- `/clean/folder/winsxs` (`4` views, `1` user, **`26s` engagement**) — *Comprehensive folder guide held user for 26s*
- `/clean/folder/windows-logs-etw-sleepstudy` (`2` views, `1` user, **`1m 57s` engagement**)
- `/clean/app/dolphin-emulator-media-blob-storage` (`2` views, `1` user, **`1m 24s` engagement**)
- `/clean/app/cursor-ai-editor-cache` (`2` views, `1` user, **`50s` engagement**)
- `/clean/app/logitech-ghub-media-blob-storage` (`2` views, `1` user, **`36s` engagement**)
- `/clean/app/spotify-cache` (`2` views, `1` user, **`31s` engagement**)
- `/clean/app/figma-desktop-code-bytecode-cache` (`2` views, `1` user, **`30s` engagement**)

---

### 2.3 Operating System & Device Mismatch (`43%` Non-Windows Traffic Bouncing)

| Operating System | Active Users | % of Users | Avg. Engagement Time / User | Event Share | Diagnosis |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`Windows`** | **114** | **57.0%** | **2m 32s** | **70.54%** | Core ICP — high engagement when landing on `/` or deep guides |
| **`Macintosh` (macOS)** | **28** | **14.0%** | **12s** | 13.48% | Bounces rapidly on `/clean/*` & `/vs/*` because pages only mention Windows `.exe` |
| **`Linux`** | **24** | **12.0%** | **4s** | 5.82% | Mostly US cloud data-center bots (`Council Bluffs` / `Ashburn`) + Linux users |
| **`iOS` (iPhone/iPad)** | **17** | **8.5%** | **15s** | 4.44% | Mobile searchers bouncing on desktop-focused `/clean/*` pages |
| **`Android`** | **13** | **6.5%** | **13s** | 4.02% | Mobile searchers not seeing a prominent Google Play / Android CTA on `/clean/*` |

---

### 2.4 Event & Conversion Funnel Audit

```mermaid
flowchart LR
    A["200 Active Users\n(230 Sessions)"] --> B["144 Homepage Users\n+ 39 /clean/* Sessions"]
    B --> C["13 Users (6.5%)\ndownload_click (24)\n(Hero CTA Untracked!)"]
    B --> D["7 Users (3.5%)\nview_pricing_click (10)"]
    D --> E["2 Users (1.0%)\ncheckout_cta_click (7)"]
    E --> F["1 User (0.5%)\nlead (Email Entered)"]
    F --> G["0 Recorded\npurchase Events\n(Untracked on /checkout/success)"]
```

| Event Name | Event Count | Total Users | Status & Root Cause in [`server/public/analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js) |
| :--- | :---: | :---: | :--- |
| `page_view` | 634 | 200 | **Bug:** Fired twice per page load (`send_page_view: true` at L151 + `sweeprTrack('page_view')` at L186) |
| `dwell_time` | 295 | 62 | Custom timer (`30s`, `60s`, `120s`) — inflates event count per session |
| `scroll_depth` + `scroll` | 269 + 65 | 45 | **Duplicate:** Custom `scroll_depth` (`25%..90%`) duplicates Enhanced Measurement `scroll` |
| `download_click` | 24 | 13 | **Bug:** L252 checks `href === '/download'` instead of `href.startsWith('/download')`, missing `#primaryDownloadCta` (`href="/download?platform=windows"`)! Also not marked as a Key Event. |
| `view_pricing_click` | 10 | 7 | Only 3.5% of users click through to `/pricing` |
| `checkout_cta_click` | 7 | 2 | Only 1.0% of users click `/order` CTAs |
| `initiate_checkout` / `begin_checkout` | **0** | **0** | **Race Condition Bug:** L288 fires `initiate_checkout` inside `setupInteractionListeners()` *before* `loadConfigAndStart()` finishes `await fetch('/api/analytics-config')` and loads `gtag.js` (`window.SWEEPR_ANALYTICS_CONFIG` was only added later, or `path` is `/de/order` / `/order.html`), AND uses non-standard name `initiate_checkout` instead of GA4 standard `begin_checkout`! |
| `lead` / `generate_lead` | 1 | 1 | Uses custom `lead` instead of GA4 standard `generate_lead`; not marked as Key Event |
| `purchase` | **0** | **0** | **Missing:** `/checkout/success` in [`server/src/app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5820-L5831) does not load `/analytics.js` or fire `gtag('event', 'purchase', ...)`! |

---

## 3. Step-by-Step Implementation Plan (Priority 1, Priority 3 & Track 4 SEO Refinements)

```mermaid
flowchart LR
    P1["Phase A (Priority 1)\nFix 5 GA4 Code Bugs in\nanalytics.js & app.ts"] --> P3["Phase B (Priority 3)\nGA4 Admin: Link GSC &\nMark 7 Key Events"]
    P3 --> T4["Phase C (Track 4)\nLocalized Canonicals, Audit\nGuardrails & 30 Strike-Zone"]
    T4 --> V["Phase D\nRun Test Suite, Commit\n& Deploy to Railway"]
```

---

### Phase A (Priority 1) — Step-by-Step Code Implementation for GA4 Telemetry & Funnel Tracking

#### Step A.1 — Fix the Double `page_view` Bug in [`server/public/analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L142-L187)
- **What's happening now:** `gtag('config', cfg.gaMeasurementId, { send_page_view: true })` at line 151 automatically sends a `page_view` event, and line 186 (`window.sweeprTrack('page_view')`) sends a second `page_view` event milliseconds later—doubling pageview counts and tricking GA4 into classifying 0-second single-page bounces as Engaged Sessions.
- **Exact Code Change:**
  - Keep `send_page_view: true` inside `window.gtag('config', cfg.gaMeasurementId, ...)` and `window.fbq('track', 'PageView')` inside `initProviders(cfg)`, and **remove** the redundant `window.sweeprTrack('page_view')` call at the end of `initProviders(cfg)`.

#### Step A.2 — Filter Out Headless Cloud Bots & Automated Test Browsers in [`server/public/analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js)
- **What's happening now:** Headless link-previewers and cloud bots in `Council Bluffs` (`us-central1`) and `Ashburn` (`us-east-1`), plus automated Playwright/Puppeteer test runs, execute `analytics.js` and inflate `Direct` traffic (`83%` of sessions).
- **Exact Code Change:**
  - Add `isBotOrAutomatedVisitor()` in `analytics.js` that returns `true` when:
    - `navigator.webdriver === true`,
    - `/(HeadlessChrome|PhantomJS|Playwright|Puppeteer|Slurp|bingbot|Googlebot|AhrefsBot|SemrushBot|PTST|Lighthouse|Chrome-Lighthouse|PageSpeed|GTmetrix|Pingdom|UptimeRobot|SweeprSEOAudit)/i.test(navigator.userAgent)`, or
    - `window.location.search.includes('no_track=1')` or `localStorage.getItem('sweepr_ignore_analytics') === '1'`.
  - When `isBotOrAutomatedVisitor()` is `true`, skip initializing GA4 / Meta Pixel / Clarity so bot sessions never pollute GA4 reports.

#### Step A.3 — Fix `#primaryDownloadCta` & Platform Download Click Tracking with `transport_type: 'beacon'` in [`server/public/analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L251-L257)
- **What's happening now:** Line 252 checks `if (href === '/download' || ...)`, which misses `href="/download?platform=windows"`, `href="/download?platform=mac"`, `href="/download?platform=android"`, and `href="/download?platform=ios"` on the homepage hero button (`#primaryDownloadCta`). Additionally, navigating to `/download` can cancel in-flight XHR hits unless `transport_type: 'beacon'` is passed.
- **Exact Code Change:**
  - Match any link where `href === '/download' || href.startsWith('/download?') || href.includes('SWEEPRCleaner.') || href.includes('Sweepr_Setup.') || href.includes('play.google.com/apps/testing/com.sweepr.app')`.
  - Extract the target `platform` parameter (`windows`, `mac`, `android`, `ios`, `linux`, or `auto`) and fire **both**:
    1. `window.sweeprTrack('download_click', { button_text: text, button_id: target.id || '', href, platform, transport_type: 'beacon' })`
    2. `window.sweeprTrack('file_download', { file_name: href, file_extension: platform, link_text: text, link_url: href, transport_type: 'beacon' })`

#### Step A.4 — Fix the `/order` Race Condition & Standardize Funnel Events (`view_pricing`, `begin_checkout`, `generate_lead`) in [`server/public/analytics.js`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L278-L308)
- **What's happening now:** `setupInteractionListeners()` fires `view_pricing` and `initiate_checkout` synchronously on `DOMContentLoaded` *before* `loadConfigAndStart()` finishes `await fetch('/api/analytics-config')` and loads `gtag.js`, and only matches exact `/pricing` and `/order` (ignoring `/de/pricing`, `/fr/order`, `/order.html`, etc.).
- **Exact Code Change:**
  - Trigger page-entry funnel events inside `initProviders(cfg)` **after** `gtag('config', ...)` is initialized.
  - Normalize `window.location.pathname` (`/^\/(?:de\/|fr\/|es\/)?pricing(?:\.html)?$/i` and `/^\/(?:de\/|fr\/|es\/)?(?:order|checkout)(?:\.html)?$/i`):
    - On Pricing pages: fire `view_pricing`.
    - On Order/Checkout pages: fire **both** standard GA4 `begin_checkout` (`{ currency: 'GBP', value: 49.99, items: [{ item_id: 'sweepr_pro', item_name: 'SWEEPR Cleaner Pro' }] }`) and `initiate_checkout`.
    - On `#email` blur with a valid `@`: fire **both** standard GA4 `generate_lead` and `lead` (`{ form: 'checkout_email', transport_type: 'beacon' }`).

#### Step A.5 — Add `/analytics.js` & Automatic GA4 `purchase` Conversion Tracking to `/checkout/success`, `/download`, `/login.html` & `/support.html` ([`server/src/app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L642-L645))
- **What's happening now:** `page()` in [`server/src/app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L642-L645) (which renders both `/download` platform picker and `/checkout/success`) does not load `/analytics.js`, and `/checkout/success` never dispatches a GA4 `purchase` event.
- **Exact Code Change:**
  - Include `<script src="/analytics.js" defer></script>` in `page()` ([`server/src/app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L642-L645)), [`server/public/login.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/login.html), and [`server/public/support.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/support.html).
  - On `/checkout/success` ([`server/src/app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L5820-L5831)), inject a `window.SWEEPR_PURCHASE_EVENT` payload (`transaction_id`, `value`, `currency`, `plan`) that `analytics.js` automatically dispatches once `initProviders()` completes (deduplicated per `transaction_id` in `sessionStorage` so page refreshes never double-count revenue).

---

### Phase B (Priority 3) — Step-by-Step Live GA4 Admin Setup in Browser (`Property 559447184`)

#### Step B.1 — Mark Funnel & Revenue Events as Key Events (`Admin -> Data display -> Events / Key events`)
1. Open `https://analytics.google.com/analytics/web/#/a412392928p559447184/admin/events` (and `/admin/conversions` / `Key events`).
2. Toggle **Mark as key event** ON for existing events in the table:
   - `download_click`
   - `checkout_cta_click`
   - `lead`
3. In **Key events** (`New key event`), register the standard GA4 funnel event names so they are immediately tracked as Key Events the moment they fire:
   - `purchase` (already a default Key Event in GA4 — verify active)
   - `begin_checkout`
   - `generate_lead`
   - `file_download`

#### Step B.2 — Link Google Search Console (`sc-domain:sweeprcleaner.com`) to GA4 (`Admin -> Product links -> Search Console links`)
1. Navigate to `Admin -> Product links -> Search Console links` (`https://analytics.google.com/analytics/web/#/a412392928p559447184/admin/searchconsolelinks`) or click the **Link** button on the GA4 Home Search Console recommendation card.
2. Select the Search Console property **`sc-domain:sweeprcleaner.com`** -> click **Confirm** -> select web stream **`Sweepr Cleaner Web` (`G-CM9FPJV4C2` / `16149293759`)** -> click **Next** -> click **Submit** to establish the live Search Console link.
3. Publish the **Search Console** collection in **Library** (if unpublished) so `Queries` and `Google Organic Search Traffic` appear directly in the left-hand Reports navigation.

---

### Phase C (Track 4) — Step-by-Step Implementation of the 4 SEO & Automation Refinements

#### Step C.1 — Self-Referencing Canonicals & Native DE/FR/ES Metadata in [`server/src/app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L524-L547)
- Update `renderHtmlFileWithLocale()` so `/de`, `/fr`, `/es` and `/de/pricing`, `/fr/pricing`, `/es/pricing` rewrite `<link rel="canonical">`, `<meta property="og:url">`, `<title>` (`50–60` chars), and `<meta name="description">` (`120–158` chars) to their localized URLs and native German, French, and Spanish copy.

#### Step C.2 — `/download` Canonical + `noindex` Meta & `INTENTIONAL_NOINDEX_PATHS` in [`server/src/seo/audit.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/audit.ts)
- Add `<link rel="canonical" href="https://sweeprcleaner.com/download">` and `<meta name="robots" content="noindex, nofollow">` when `page()` renders `/download` in [`server/src/app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts).
- Add `INTENTIONAL_NOINDEX_PATHS` (`/order`, `/de/order`, `/fr/order`, `/es/order`, `/checkout`, `/login`, `/download`, `/ios-app`) in [`server/src/seo/audit.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/audit.ts) so `runSiteAudit()` does not warn on intentional `noindex` pages and instead flags an `error` (`transactional_indexable`) if `noindex` is ever removed from them.

#### Step C.3 — Built-In Anti-Cannibalization & `301` Consolidation Verification in [`server/src/seo/audit.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/audit.ts)
- Inside `runSiteAudit()`, automatically inspect `clean-items.json` and `pseo-redirects.json` and emit site-level `error` issues if any retired 5× variant suffix (`-service-worker-cachestorage`, `-media-blob-storage`, `-code-bytecode-cache`, `-gpu-shader-cache`, `-crashpad-dump-logs`), duplicate Windows `path`, or broken/chained `301` redirect target ever appears.

#### Step C.4 — Populate All 18 Remaining Bespoke Strike-Zone CTR & FAQ Payloads in [`server/scripts/daily-50-seo-pages.mjs`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/scripts/daily-50-seo-pages.mjs)
- Add handcrafted query-matched `metaTitle` (`50–60` chars), `metaDescription` (`135–158` chars), and 4 domain-specific `customFaqs` for all 18 remaining Strike-Zone slugs (`elgato-streamdeck-cache`, `localappdata-crashdumps`, `nvidia-dxcache`, `hiberfil-sys`, `windows-old`, `pip-cache`, `delivery-optimization`, `logitech-options-plus-cache`, `discord-cache`, `spotify-storage-cache`, `google-chrome-cache`, `microsoft-teams-cache`, `adobe-media-cache`, `battlenet-cache`, `epic-games-webcache`, `valorant-shader-cache`, `docker-desktop-vhdx-wsl-disk`, `vscode-cachedextensions`).
