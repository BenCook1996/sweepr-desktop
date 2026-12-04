# Phase 4B — Tribunal Challenger Dossier (`CONF-01` through `CONF-14` + Verified Registry Additions `CONF-15`–`CONF-16`)

- **Role:** Tribunal Challenger (Advocating for Audit Pillars A–E, User Trust, UK GDPR/PECR Compliance, Conversion Rate Optimization, and WCAG 2.2 AA Accessibility)
- **Generated:** 2026-12-03T07:12:00Z
- **Calibration Standard:** `ORIGINAL_REQUEST.md` Strict A–F Grading Rubric (`A >= 3.70` vs current site `C- / 1.73 GPA`, Pillar E `D+ / 1.44 GPA`)
- **Non-Destructive Verification:** All `file:line` citations, viewport telemetry, and test assertions were empirically verified against the codebase and `.audit-cache/` without modifying any existing website source file or `.audit-cache/pages/*.md`.

---

## Executive Challenger Thesis

The Protected Changes Registry (`.audit-cache/protected-registry.json`: `SEO-01`–`SEO-10`, `CRM-01`–`CRM-07`) contains legitimate safeguards for crawl budget, canonical equity, multi-currency billing, and attribution plumbing. However, enforcing those rules **literally and inflexibly** today preserves:
1. **Active UK PECR/GDPR violations & privacy hypocrisy** (`CONF-11`, `CONF-12`, `CONF-13`), dragging `/privacy` to an **F**.
2. **Direct factual & legal contradictions** across 35+ routes (`14-day` vs `30-day` refunds, missing Solo/Lifetime SKUs, broken/stale pSEO title mappings) (`CONF-02`, `CONF-07`, `CONF-10`, `CONF-14`, `CONF-15`).
3. **Severe mobile layout breakage and WCAG 2.2 AA accessibility failures** (`+207px` and `+57px` overflows, hidden `<h1>`, `1.14:1`–`4.10:1` contrast fails, `user-scalable=no`, plain-text `+590px` 404s) (`CONF-04`, `CONF-05`, `CONF-09`, `CONF-13`, `CONF-14`).
4. **Conversion-hostile UX loops and unmaintainable dead code** (`CONF-01`, `CONF-03`, `CONF-06`, `CONF-08`, `CONF-10`, `CONF-16`).

In every conflict below, the Challenger demonstrates why keeping the status quo blocks an A-grade product and supplies a **dual-satisfying engineering path** (or explicit test-contract reconciliation where M1/M3 product updates superseded frozen test constants).

---

## Conflict-by-Conflict Challenger Briefs (`CONF-01`–`CONF-14`)

### `CONF-01` — `SEO-01`: `/trust` Missing from `sitemap.xml` vs. Exact `101`-URL Cap

- **Protected Rule & Conflict Scope:** `SEO-01` (`server/public/sitemap.xml`, `server/src/app.ts:1143-1173`).
  - Empirical check of `server/public/sitemap.xml` confirms **101** `<loc>` entries (`has /trust: false`).
  - Five test suites hardcode `101`: `server/test/e2e-seo-hygiene.test.ts:80-81`, `server/test/editorial-redesign-audit.test.ts:151-152`, `server/test/challenger-m1-empirical-stress.test.ts:231, 279`, `server/test/challenger-m6-1-empirical-stress.test.ts:69, 73, 159`, and `server/test/challenger-m6-3-empirical-gate.test.ts:76, 94, 133, 183`.
- **Challenger Argument (Pillars A, D, E & SEO):**
  - `SEO-01` in `.audit-cache/protected-registry.json:96` is **internally self-contradictory**: it requires `must include /about & /trust` **while** pinning the total URL count to `101` (`6 hubs + 1 about + 4 policy + 1 tool + 20 switchers + 69 guides = 101`, `challenger-m6-3-empirical-gate.test.ts:133`). When `/trust` was shipped and made indexable in M3 (`e2e-competitive-remediation.test.ts:1447`, `TC-M3-T2-01`), the static `sitemap.xml` and the `101` test arithmetic were never incremented to `102`.
  - **Pillar A & E / Information Scent (`Law #31`):** `/trust` is SWEEPR's #1 unreplicable Proof-of-Work page (hosting SSL.com Authenticode IV thumbprints, VirusTotal permalinks, `safety.rs` boundaries, and Zero-Telemetry verification). Leaving `/trust` out of `sitemap.xml` starves search engines and AI crawlers of SWEEPR's primary trust anchor, creating an orphan/discovery gap between `SEO-01`'s own specification and production XML.
- **Why Change is Required for Grade A:** An indexable flagship trust verification hub omitted from `sitemap.xml` directly violates `SEO-01`'s own `/trust` requirement and degrades organic E-E-A-T discovery (`Pillar E`).
- **Concrete Engineering Path / Safe Compromise:**
  1. Add `<url><loc>https://sweeprcleaner.com/trust</loc>...</url>` to `server/public/sitemap.xml` (bringing the Tier-1 curated total to **102** URLs — zero overlap with `sitemap-cleanup.xml`, zero noindexed/localized URLs).
  2. Update the exact `101` assertion in the 5 test files (`e2e-seo-hygiene.test.ts:80-81`, `editorial-redesign-audit.test.ts:151-152`, `challenger-m1-empirical-stress.test.ts:231, 279`, `challenger-m6-1-empirical-stress.test.ts:69, 73, 159`, `challenger-m6-3-empirical-gate.test.ts:76, 94, 133, 183`) to `102` and add `https://sweeprcleaner.com/trust` to their `requiredHubs` arrays (keeping the `69` guide count unchanged).

---

### `CONF-02` — `SEO-03`: 4 Orphaned `CUSTOM_GSC_TITLES` Keys in `server/src/pseo.ts`

- **Protected Rule & Conflict Scope:** `SEO-03` (`server/src/pseo.ts:254, 262, 263, 272` vs `server/src/data/clean-items.json` and `server/test/e2e-seo-hygiene.test.ts:378, 403-521`).
  - Empirical check against `server/src/data/clean-items.json`:
    - `'adobe-media-cache'` (`exists: false`) -> actual indexable slug: `'adobe-premiere-media-cache'` (`exists: true, noindex=false, merged=''`)
    - `'pip-cache'` (`exists: false`) -> actual indexable slug: `'pip-http-wheels-cache'` (`exists: true, noindex=false, merged=''`)
    - `'delivery-optimization'` (`exists: false`) -> actual indexable slug: `'delivery-optimization-cache'` (`exists: true, noindex=false, merged=''`)
    - `'chrome-gpu-shader-cache'` (`exists: false`) -> actual indexable slug: `'chrome-service-worker-cache'` (`exists: true, noindex=false, merged=''`)
  - Empirical check of `server/test/*.test.ts` confirms zero tests assert those 4 orphaned key strings.
- **Challenger Argument (Pillars B, D & E / Information Scent):**
  - Because `CUSTOM_GSC_TITLES` (`pseo.ts:235-284`) is keyed by `item.slug`, those 4 entries are **dead keys that never execute** for any real route. Meanwhile, the 4 live, indexable guides (`adobe-premiere-media-cache`, `pip-http-wheels-cache`, `delivery-optimization-cache`, `chrome-service-worker-cache`) silently fall back to generic `buildPseoTitle()` templates instead of receiving their hand-tuned GSC striking-distance `<title>` copy.
  - Worse, `pseo.ts:286` exports `CUSTOM_GSC_TITLE_SLUGS = Object.keys(CUSTOM_GSC_TITLES)`, polluting internal priority/reporting lists with 4 non-existent slugs.
- **Why Change is Required for Grade A:** Dead SEO overrides defeat the exact CTR optimization `SEO-03` was built to protect and leak unoptimized titles on 4 high-volume indexable guides.
- **Concrete Engineering Path / Safe Compromise:**
  1. Remap the 4 keys in `CUSTOM_GSC_TITLES` (`pseo.ts:254, 262, 263, 272`) — and verify matching keys in `CUSTOM_GSC_DESCRIPTIONS` (`pseo.ts:288+`) — to the canonical live slugs (`adobe-premiere-media-cache`, `pip-http-wheels-cache`, `delivery-optimization-cache`, `chrome-service-worker-cache`), keeping all 14 CTR titles tested in `e2e-seo-hygiene.test.ts:403-474` verbatim.
  2. Add a unit assertion verifying every key in `CUSTOM_GSC_TITLE_SLUGS` matches a live item in `getCleanItems()`.

---

### `CONF-03` — `SEO-04`: `rel="nofollow"` Discipline Across `/giveaway`, `/refund`, `/`, `/vs/*`, `/clean`, `/tools`

- **Protected Rule & Conflict Scope:** `SEO-04` (`server/src/giveaway.ts:858`, `server/public/refund.html:194-198`, `server/public/index.html:1342`, `server/public/vs/*.html`, `server/src/pseo.ts`, `server/test/editorial-redesign-audit.test.ts:218-320`).
- **Challenger Argument (Pillars C, D & E):**
  - On `/giveaway`, `#gotdUpgradeLink` (`server/src/giveaway.ts:858`) renders `<a href="/order?plan=annual&amp;coupon=${safeCoupon}" class="upgrade-btn" id="gotdUpgradeLink">` **without `rel="nofollow"`**, leaking crawl/link signals into a `noindex, nofollow` checkout endpoint.
  - Conversely, across all 20 `/vs/*` and `/alternatives/*` pages (`vs/ccleaner.html:120-125`), `/tools`, and `/clean`, **4 competing equal-weight hero buttons** (`Download Free Cleaner`, `Get 5-Device Pro`, `Pricing & Unlimited Free Clean`, `14-Day Refund Policy`) violate **Von Restorff Effect (`Law #7`)**, **Hick's Law (`Law #14`)**, and **Choice Overload (`Law #8`)** — pushing mobile CTAs below the fold (`y=1058..1708`, `viewport-inspection.md:152-164`).
  - Meanwhile, on `/refund` (`refund.html:194-198`) and `/clean` (`pseo.ts`), adding a Customer Portal `/login` self-serve link or pruning duplicate `/order` & `/download?...` links risks breaking `editorial-redesign-audit.test.ts:266-270` (`SEO-04`) or `guideInboundSources` (`SEO-02`, `>=4` inbound links) if `rel="nofollow"` rules are accidentally inverted.
- **Why Change is Required for Grade A:** Missing `rel="nofollow"` on `/giveaway` violates `SEO-04` directly, while bloated 4-button `.ed-actions` clusters harm conversion (`CRO`) and mobile Fitts's Law / above-the-fold CTA visibility.
- **Concrete Engineering Path / Safe Compromise:**
  1. Add `rel="nofollow"` to `#gotdUpgradeLink` (`giveaway.ts:858`) and to any `/login` CTA added on `/refund` (`refund.html:194-198`, alongside `/pricing` and `/download` which already follows `SEO-04`).
  2. Trim redundant secondary `/order` and `14-Day Refund Policy` buttons in `.ed-actions` on `/vs/*` and `/alternatives/*` (retaining clean `<a href="/download">` **without** `rel="nofollow"` or parameterized `<a href="/download?utm_source=...">` **with** `rel="nofollow"`, plus one secondary `/pricing` or `/order?...` link **with** `rel="nofollow"`), and verify `editorial-redesign-audit.test.ts:266-320` + `tier5-p0-adversarial.test.ts:1748-1758` pass 100%.

---

### `CONF-04` — `SEO-05`: Robots Headers & Meta Alignment (`/dashboard`, `/checkout/*`, `/delete-account`, `/ios-app`, `/order`, `/trust`)

- **Protected Rule & Conflict Scope:** `SEO-05` (`server/src/app.ts:965, 972, 1276, 2371, 5475, 5870-5878`, `server/public/order.html:9`, `server/public/dashboard.html:9`, `server/test/seo.test.ts:639-641, 714-728`, `server/test/e2e-competitive-remediation.test.ts:1447`).
- **Challenger Argument (Pillar E — Technical SEO, Privacy & Lifecycle):**
  - Look at the exact contradictions verified in source:
    1. `server/public/order.html:9` declares `<meta name="robots" content="noindex, follow">`, directly contradicting the HTTP response header `X-Robots-Tag: noindex, nofollow` sent by `handleOrderRoute` (`app.ts:972`) and `/:loc/order` (`app.ts:965`). Mixed directives (`follow` vs `nofollow`) on a transactional checkout page create an ambiguous crawler signal.
    2. `app.ts:5475` (`GET /dashboard`) serves `dashboard.html` (which has `<meta name="robots" content="noindex, nofollow">` at `dashboard.html:9`) **without** an HTTP `X-Robots-Tag: noindex, nofollow` header.
    3. `app.ts:5868+` (`GET /delete-account`) has **neither** `<meta name="robots" content="noindex, nofollow">` in its HTML (`app.ts:5870-5878`) **nor** an HTTP `X-Robots-Tag` header! (Note: `e2e-seo-hygiene.test.ts:1251` disallows `/delete-account` in `robots.txt`, which prevents crawlers from seeing a meta tag, making an HTTP `X-Robots-Tag` or explicit noindex directive vital if linked externally or from `/privacy`). Wait: `e2e-p0-verification.test.ts:2274, 2957` explicitly tests that `/privacy` links to `/delete-account` (`<main>`) and `GET /delete-account` returns HTTP `200`. Adding `noindex, nofollow` does not break `status === 200` and prevents accidental SERP indexing of the account-deletion form.
    4. `app.ts:1259-1277` (`page()` helper used by `/checkout/success`, `/checkout/cancel`, `/checkout/portal-return`) emits `noindex, nofollow` meta robots, **but** omits `X-Robots-Tag: noindex, nofollow` HTTP headers AND hardcodes `<link rel="canonical" href="https://sweeprcleaner.com/download">` (`app.ts:1274`) and `WebPage` JSON-LD `url: "https://sweeprcleaner.com/download"` onto `/checkout/success`, `/checkout/cancel`, and `/checkout/portal-return`!
- **Why Change is Required for Grade A:** Conflicting `follow`/`nofollow` directives (`order.html:9` vs `app.ts:972`), missing `noindex, nofollow` on `/delete-account`, and `/checkout/*` routes falsely claiming `/download` as their canonical URL violate Pillar E technical SEO hygiene.
- **Concrete Engineering Path / Safe Compromise:**
  1. Update `server/public/order.html:9` to `<meta name="robots" content="noindex, nofollow">` (matching `app.ts:965, 972` and `/:loc/order` `app.ts:915`).
  2. Add `c.header("X-Robots-Tag", "noindex, nofollow")` to `GET /dashboard` (`app.ts:5475`), `GET /delete-account`, and `/checkout/{success,cancel,portal-return}` (`app.ts:9878-9890`), plus `<meta name="robots" content="noindex, nofollow">` inside `/delete-account` (`app.ts:5873`).
  3. Parameterize `page(rawTitle, msg, opts)` (`app.ts:1259-1277`) so `/download` keeps `canonical: https://sweeprcleaner.com/download` (required by `seo.test.ts:719`) while `/checkout/*` routes emit their own route canonical (or omit misleading `/download` canonical/JSON-LD).
  4. Keep `/trust` strictly `index, follow` with zero `noindex` headers/meta (`e2e-competitive-remediation.test.ts:1447`).

---

### `CONF-05` — `SEO-06`: Bare Plain-Text `404 Not Found` (`+590px` Mobile Overflow) & Unmatched `/bloat-watch/:slug`

- **Protected Rule & Conflict Scope:** `SEO-06` (`server/src/app.ts:9923` — missing `app.notFound` handler — and `app.ts:1174-1188` `/bloat-watch/:slug`, `server/test/seo.test.ts:593-728`).
- **Challenger Argument (Pillars C, D, E & Accessibility):**
  - Empirical browser telemetry (`viewport-inspection.md:18, 180`) proves `/nonexistent-test-404` returns raw Hono plain text `"404 Not Found"` (`<pre>` with no HTML, no `<meta name="viewport">`, no `<title>`, no `<h1>`, `0` CTAs, and **`980px` mobile layout width = `+590px` horizontal overflow**).
  - Under `Pillar D` (**Peak-End Rule #17**, **Jakob's Law #24**, **Fogg Behavior Model #34**) and `Pillar E` (**Self-Serve Handoff**, **Utility Trust**), a plain-text 404 looks like a broken or abandoned server — eroding trust for a security-sensitive `.exe` utility and trapping users with zero recovery navigation to `/`, `/clean`, `/tools`, or `/support`.
  - Similarly, hitting an unknown `/bloat-watch/:slug` (`app.ts:1183`) falls into that plain-text 404.
- **Why Change is Required for Grade A:** A raw plain-text `404 Not Found` earns an automatic **F** (`404-not-found` batch score in `systemic-summary.md:30`) and fails mobile responsiveness (`+590px` overflow) and accessibility (`0` landmarks/`<h1>`).
- **Concrete Engineering Path / Safe Compromise:**
  1. Register `app.notFound((c) => ...)` at the bottom of `createApp()` (`app.ts:9923`):
     - If `c.req.path.startsWith("/api/") || c.req.path.startsWith("/v1/") || c.req.path.startsWith("/webhooks/")`, return `c.json({ error: "not_found" }, 404)` (preserving API contract).
     - Otherwise, set `X-Robots-Tag: noindex, nofollow` and return HTTP `404` rendered in the **Editorial Shell** (`renderEditorialHead` + `renderSiteHeader` + `renderSiteFooter` + `/sweepr-editorial.css`) with a helpful `<h1>` and 3 recovery links (`/clean`, `/safe-to-delete`, `/support`).
  2. Ensure all `.html` 301s, `/month|/mo|/year|/yr` 301s, `RETIRED_TOOL_REDIRECTS`, `BLOAT_WATCH_SLUG_REDIRECTS`, and `/cdn-cgi/l/email-protection` 301s execute **before** `app.notFound`, so `SEO-06` (`seo.test.ts:593-728`) and `editorial-redesign-audit.test.ts:322-353` remain 100% intact.

---

### `CONF-06` — `SEO-07`: `/support` `<!--email_off-->` Guard, Forbidden Emojis & Editorial Shell Hygiene

- **Protected Rule & Conflict Scope:** `SEO-07` (`server/public/support.html:185, 254`, `server/src/transactional-tools.ts:636`, `server/src/seo/bloat-watch.ts:913`, `server/src/app.ts:9881, 9887`, `server/test/editorial-redesign-audit.test.ts:166-216`).
- **Challenger Argument (Pillars A, B, C & E):**
  - `support.html:174, 220, 252, 254` states a stale **`14-day` refund** instead of `30-day` (`Annual`/`Solo`/`6-Month`/`Lifetime`) / `14-day` (`Monthly`), causing direct billing disputes right on the Support page. Rewriting `support.html:254` carelessly could strip `<!--email_off-->support@sweeprcleaner.com<!--/email_off-->` (which `editorial-redesign-audit.test.ts:209-213` explicitly asserts to prevent Cloudflare email-obfuscation scraping!).
  - Meanwhile, `app.ts:9881, 9887` (`/checkout/success`), `transactional-tools.ts:250, 286, 322, 365`, and `bloat-watch.ts:913` contain raw emojis (`🎉`, `🛡️`, `📊`, `🎬`, `💻`, `🪟`, `🤖`) and legacy inline shells (`bloat-watch.ts:895-925`), failing Pillar C's anti-slop signal-to-noise bar and `SEO-07`'s forbidden-emoji hygiene check (`editorial-redesign-audit.test.ts:185, 201-203`).
- **Why Change is Required for Grade A:** Stale `14-day` refund copy on `/support` actively creates customer disputes, while emoji badges and disconnected inline HTML shells fail Pillar C craft (`linear.app` / `zed.dev` benchmark).
- **Concrete Engineering Path / Safe Compromise:**
  1. Rewrite `support.html:174, 220, 252, 254` to state `"30-day money-back guarantee (14-day on Monthly)"` while **strictly preserving** `<!--email_off--><a href="mailto:support@sweeprcleaner.com"...>support@sweeprcleaner.com</a><!--/email_off-->` at both `support.html:185` and `support.html:254`.
  2. Strip emojis from `/checkout/success` (`app.ts:9881-9887`), `download-backup-welcome` (`app.ts:9146-9157`), `bloat-watch.ts:913`, and `transactional-tools.ts` (see `CONF-10`).
  3. Ensure the new Editorial `404` (`CONF-05`) uses `renderSiteHeader` (`.site-header`) and `/sweepr-editorial.css` with zero emojis or legacy `glass-nav` tokens.

---

### `CONF-07` — `SEO-08`: `/llms.txt` & `/llms-full.txt` Stale `14-Day Refund`, Missing SKUs & Missing `/trust`

- **Protected Rule & Conflict Scope:** `SEO-08` (`server/src/seo/llms-index.ts:224, 271`, `server/public/llms.txt:43`, `server/test/e2e-p2-p3-acceptance.test.ts:1431-1440`).
- **Challenger Argument (Pillars A, B & E — GEO / AI Search Accuracy):**
  - Both `llms-index.ts:224, 271` and static `server/public/llms.txt:43` broadcast **materially false pricing & refund facts** to AI search engines (Perplexity, ChatGPT, Claude, Google AI Overviews):
    1. They advertise **only** a blanket `"14-day money-back guarantee"` (`14-Day Refund`), contradicting `pricing.ts`, `pricing.html`, `order.html`, and `refund.html` (`30-day` on Annual/Solo/6-Month/Lifetime).
    2. They completely omit **Solo Annual (`£29.99/yr`, 1 device)**, **Lifetime v1.x (`£79.99` once, 5 devices)**, and **Team plans (`10/25/100` seats, `/enterprise`)**, plus omit **`https://sweeprcleaner.com/trust`**!
  - `e2e-p2-p3-acceptance.test.ts:1439` uses regex `/14[- ]day[\s\S]*\/refund|\/refund[\s\S]*14[- ]day/i` — meaning simply deleting `"14-day"` breaks the test, whereas qualifying it preserves the test **and** fixes the factual falsehood!
- **Why Change is Required for Grade A:** Feeding wrong refund windows and hiding Solo/Lifetime/Team SKUs in `/llms.txt` guarantees AI search engines cite wrong prices and refund terms to high-intent buyers.
- **Concrete Engineering Path / Safe Compromise:**
  1. Update `llms-index.ts:224, 271` and regenerate `server/public/llms.txt` (`syncStaticLlmsTxtFile`) to list all 5 consumer SKUs (`Solo Annual £29.99/yr` 1-device, `Monthly £9.99/mo`, `6-Month £38.99/6mo`, `Annual £49.99/yr`, `Lifetime v1.x £79.99` once) + `Team (10/25/100 seats)` at `/enterprise`, plus `https://sweeprcleaner.com/trust`.
  2. Phrase the refund clause to explicitly satisfy both M1 truth and `T1.8.5` regex `/14[- ]day[\s\S]*\/refund/i`: e.g., **`30-day money-back guarantee on Annual, Solo, 6-Month & Lifetime (14-day on Monthly): https://sweeprcleaner.com/refund`**.

---

### `CONF-08` — `SEO-08`: `/alternatives/*` `ItemList` Parity, `/safe-to-delete` `BreadcrumbList`, `/vs/*` `SoftwareApplication` Offers & `410` Canonical

- **Protected Rule & Conflict Scope:** `SEO-08` (`server/public/alternatives/*.html:29, 147-182`, `server/src/safe-to-delete.ts:1695-1706, 1768-1774`, `server/public/vs/*.html:29`, `server/src/pseo.ts:185-196`, `server/test/e2e-p2-p3-acceptance.test.ts:1251-1338`, `server/test/editorial-redesign-audit.test.ts:487-500`).
- **Challenger Argument (Pillars B, C, D & E — Schema Accuracy & Visual Parity):**
  - Four distinct defects verified in source:
    1. **`/alternatives/*` Card #1 Bloat (`alternatives/cleanmymac.html:149-153`):** Card #1 (`1. SWEEPR Cleaner`) packs **155–236 words** of dense telemetry/hashes/SHA-256 CLI strings into a single `<p>`, breaking **Law of Similarity (`Law #5`)** and **Chunking (`Law #9`)** against Cards #2–#5 (~35 words). However, `editorial-redesign-audit.test.ts:495-500` strictly asserts `ItemList` `itemListElement` names (`numberOfItems: 5`) match the 5 `<h3 class="ed-h3">1..5. ...</h3>` headings!
    2. **`/safe-to-delete` `BreadcrumbList` Mismatch (`safe-to-delete.ts:1697` vs `1769`):** JSON-LD position 1 emits `name: "SWEEPR Cleaner"` while visible HTML breadcrumb `<nav class="ed-crumb">` renders `Home` (`1769`).
    3. **`/vs/*` & `/alternatives/*` `SoftwareApplication` JSON-LD (`vs/ccleaner.html:29`, `alternatives/ccleaner.html:29`):** Unlike `/` (`T1.7.3`), competitor pages' `SoftwareApplication` node omits `"offers"` (missing Free `$0/£0` & Pro offer) and omits `iOS` (or qualified note) despite claiming 5-device cross-platform coverage on-page.
    4. **`410 Gone` Self-Canonical (`pseo.ts:186-196`):** `renderPseoGonePage` emits `<link rel="canonical" href="https://sweeprcleaner.com/clean/...">` pointing to the dead `410` URL itself alongside `noindex, nofollow`.
- **Why Change is Required for Grade A:** Schema/HTML mismatches degrade rich-snippet trust, while 236-word Card #1 walls ruin scannability (`Pillar B` Principle 2).
- **Concrete Engineering Path / Safe Compromise:**
  1. Trim/chunk Card #1 `<p>` prose on all 10 `/alternatives/*` pages to ~45–60 words + `<details>` verification drawer while keeping `<h3 class="ed-h3">1. SWEEPR Cleaner</h3>` and the 5-item `ItemList` JSON-LD untouched (`editorial-redesign-audit.test.ts:495-500`).
  2. Change `safe-to-delete.ts:1697` `BreadcrumbList` position 1 `name` from `"SWEEPR Cleaner"` to `"Home"` (leaving position 2 `"Tools"` intact per `e2e-p2-p3-acceptance.test.ts:1325`).
  3. Add `"offers": {"@type":"Offer","price":"0","priceCurrency":"GBP"}` (or AggregateOffer) to `SoftwareApplication` on `/vs/*` and `/alternatives/*` (zero `ReturnByMail`/`OfferShippingDetails` per `T1.7.2`), and omit `<link rel="canonical">` on `410 Gone` pages (`pseo.ts:193`).

---

### `CONF-09` — `SEO-09`: Mobile `+207px`/`+60px` `.ed-status-safe` Overflows & 160–227 Word Walls on Locked Switchers

- **Protected Rule & Conflict Scope:** `SEO-09` (`server/public/sweepr-editorial.css:375-384`, `server/public/vs/*.html:110, 119, 150+`, `server/public/alternatives/*.html:110, 119, 152`, `server/public/trust.html`, `server/src/giveaway.ts:502`, `server/test/editorial-redesign-audit.test.ts:404-502`, `server/test/tier5-p0-adversarial.test.ts:1148`).
- **Challenger Argument (Pillars B, C, D & Responsive UX):**
  - **Empirical Mobile Breakage (`viewport-inspection.md:20, 114, 152, 161`):** Because `sweepr-editorial.css:383` sets `.ed-status { white-space: nowrap; }`, long status pills such as `vs/ccleaner.html:110` (`"2026 Comparison · Windows, Mac, Android & iOS (Safari web companion / TestFlight beta)"`) blow out the `390px` mobile viewport to `r=597px` (**`+207px` horizontal overflow**!), `/trust` overflows **`+60px`** (`r=450px`) and **`+48px` on Tablet**, and `/vs/wise-disk-cleaner` overflows **`+27px`** (`r=417px`).
  - **Prose Bloat (`Pillar B` Principles 2, 6, 10):** `vs/ccleaner.html:119` packs **~190 words** into a single Quick Verdict `<p>`, `vs/cleanmymac.html:119` packs **~160 words**, and `vs/*.html:190` packs **~110 words + 64-char SHA-256 hashes + CLI paths** into one table cell — while repeating the **31-word Quarantine parenthetical** (`configurable 2–10 GB disk budget, 5 GB default...`) **3–5 times verbatim** per page!
  - **Test Lock Hazard:** `editorial-redesign-audit.test.ts:441-475` and `tier5-p0-adversarial.test.ts:1148` run strict regex/substring checks across the 8 Mac pages and giveaway emails (`Safari web companion / TestFlight beta`, `When to keep`, `#switcher-interactive-audit-cta`, `~/Library/Caches`, `/clean/mac/system-data-huge`, `Unlimited Temp & Browser Cache Clean`, `2–10 GB`, `5 GB default`, `1800DBEA...`, `certutil`/`Get-AuthenticodeSignature`, `shasum`, `codesign`, `spctl`, `/release-manifest.json`, `brew install --cask sweepr-cleaner`, `mdutil`, `lsregister`, `dscacheutil`).
- **Why Change is Required for Grade A:** `+207px` mobile overflow on `/vs/ccleaner` (SWEEPR's highest-intent paid-search/SEO switcher landing page!) and `190`-word prose walls drive bounce rates and earn Pillar C/D **D** grades.
- **Concrete Engineering Path / Safe Compromise:**
  1. In `sweepr-editorial.css:383`, allow `.ed-status` to wrap cleanly on mobile (`@media (max-width: 640px) { .ed-status { white-space: normal; line-height: 1.35; } }`) **and** shorten the top `.ed-status-safe` pill text to concise metadata (`"2026 Comparison · Windows, Mac & Mobile"`), keeping the full required string `iOS (Safari web companion / TestFlight beta)` inside the comparison body/devices row so `SEO-09` & `tier5-p0-adversarial.test.ts:1148` regexes remain 100% satisfied.
  2. Restructure Quick Verdicts into **2–3 scannable bullets** (`<=70` words total), state the Quarantine budget (`2–10 GB budget, 5 GB default...`) **once** cleanly in the Safety row/callout instead of 4× verbatim, and wrap 64-char SHA-256 hashes + `certutil`/`shasum`/`codesign`/`spctl` CLI commands inside a **default-open or clean `<details>` verification block** inside the Privacy/Verification row (HTML `<details>` still renders all required substrings in DOM for `editorial-redesign-audit.test.ts:441-475` while slashing visual density by >60%!).

---

### `CONF-10` — `SEO-10`: Dead Unreachable `transactional-tools.ts` Code Locked by `e2e-p2-p3-acceptance.test.ts`

- **Protected Rule & Conflict Scope:** `SEO-10` (`server/src/transactional-tools.ts:25-394, 414-748`, `server/src/app.ts:1102-1124`, `server/test/e2e-p2-p3-acceptance.test.ts:1211-1215, 1245-1248, 1340-1347`).
- **Challenger Argument (Pillars B, C, D & Maintainability):**
  - All 10 `TRANSACTIONAL_TOOLS` slugs are 301-redirected by `RETIRED_TOOL_REDIRECTS` (`app.ts:1110-1112`, `transactional-tools.ts:396-407`), making `renderTransactionalToolPage()` (`414-748`) **100% unreachable in HTTP production**.
  - Yet that dead SSR template harbors **4 broken `targetCleanSlugs`** (`adobe-media-cache`, `pip-cache`, `delivery-optimization`, `chrome-gpu-shader-cache` at `255, 291, 331, 370`), **stale `14-Day Guarantee` copy** (`422, 636`), **16+ forbidden emojis** (`250, 286, 322, 365`, etc.), and old inline styles (`SEO-07` non-compliant).
  - Crucially, `server/test/e2e-p2-p3-acceptance.test.ts:1211, 1245, 1340` directly imports and executes `renderTransactionalToolPage(TRANSACTIONAL_TOOLS[0], ...)`! Deleting it unilaterally breaks the CI gate.
- **Why Change is Required for Grade A:** Leaving broken slugs, stale `14-day` claims, and emoji clutter inside repository SSR templates violates `Occam's Razor` (`Law #25`) and risks future regressions if any route or developer re-exposes a tool slug.
- **Concrete Engineering Path / Safe Compromise:**
  - **Option A (Clean Retirement — Recommended):** Delete `TRANSACTIONAL_TOOLS` (`25-394`) and `renderTransactionalToolPage()` (`414-748`) together with the 3 dead-unit imports in `e2e-p2-p3-acceptance.test.ts:1211-1215, 1245-1248, 1340-1347` (preserving `/tools` `renderTransactionalToolsHub`, `/tools/pc-cache-calculator`, and all 10 `RETIRED_TOOL_REDIRECTS` 301s tested in `editorial-redesign-audit.test.ts:322-353`).
  - **Option B (Zero Test Churn Compromise):** If `e2e-p2-p3-acceptance.test.ts` is treated as frozen, update `transactional-tools.ts` in-place: fix the 4 `targetCleanSlugs` (`adobe-premiere-media-cache`, `pip-http-wheels-cache`, `delivery-optimization-cache`, `chrome-service-worker-cache`), replace `14-Day` (`422, 636`) with `30-Day`, and strip all emojis.

---

### `CONF-11` — `CRM-01` / `DISC-05`: UK PECR/GDPR Violation — Pre-Consent 90-Day Persistent Cookies in `attribution.js` & `app.ts`

- **Protected Rule & Conflict Scope:** `CRM-01` (`server/public/attribution.js:8-66, 135-158`, `server/src/app.ts:2743, 2772, 2816`) vs `server/public/analytics.js:293` & `server/public/privacy.html:148, 185`.
- **Challenger Argument (Pillar E — UK GDPR / PECR Compliance & Anti-Hypocrisy Trust):**
  - **Empirical Proof (`viewport-inspection.md:17, 36-50`):** On cold page load from a UK IP/timezone (`Europe/London`) with **zero interaction** on `#sweeprCookieConsentPill` — whose exact copy (`analytics.js:293`) promises *"We use cookieless privacy defaults in the UK/EEA and optional analytics cookies to improve SWEEPR"* — `attribution.js:45-66, 135-158` **immediately writes 3 persistent 90-day non-HttpOnly cookies** (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`) **and 3 `localStorage` entries** across 29+ pages!
  - Furthermore, `app.ts:2743, 2772, 2816` (`GET /download`) sets a 90-day `sweepr_attr_id` `Set-Cookie` header server-side before consent.
  - Under **UK PECR Regulation 6** and **UK GDPR** (enforced by the ICO for a UK sole trader at `87 Upper Brighton Road, Worthing`), storing persistent 90-day marketing attribution identifiers (`utm_*`, `gclid`, `fbclid`, `msclkid`, `ttclid`) in `document.cookie` or `localStorage` is **not strictly necessary** to view a marketing/legal/guide page and **requires prior opt-in consent**.
  - **Pillar A & E "Irony" Penalty:** A security/privacy-first Rust cleaner claiming *"Zero-Telemetry"* and *"cookieless privacy defaults in the UK/EEA"* while silently dropping 90-day ad-tracking cookies before the user clicks "Accept" is a textbook credibility-destroying contradiction (contributing directly to `/privacy`'s **F** grade).
- **Why Change is Required for Grade A:** Active unlawful pre-consent tracking cookies + direct contradiction with `#sweeprCookieConsentPill` copy makes an A-grade impossible and exposes the UK operator to ICO/PECR non-compliance.
- **Concrete Engineering Path / Safe Compromise (Preserving `CRM-01` Attribution!):**
  1. **UK/EEA Consent Gate in `attribution.js`:** Use the exact same `isUkOrEeaTimezone()` / `sweepr_cookie_consent` helper (`analytics.js:27-56`) inside `attribution.js`:
     - When effective consent is `'denied'` (default in UK/EEA before clicking **Accept**): **do NOT write `document.cookie` or `localStorage`** (`setCookie` / `localStorage.setItem` skipped). Hold attribution parameters strictly in **in-memory JS** + **ephemeral URL `?ref=` / `?attribution_id=` propagation** (`attribution.js:205-218` + `sessionStorage` optional or URL query forwarding to `/download` & `/order`).
     - When the user clicks **Accept** (`sweepr_cookie_consent = 'granted'`): immediately flush the in-memory `firstTouch` / `lastTouch` / `attrId` to the 90-day cookies & `localStorage`.
  2. **Server `/download` (`app.ts:2743, 2772, 2816`):** Only emit `Set-Cookie: sweepr_attr_id=...` if `sweepr_cookie_consent` (or explicit download/checkout session) permits, or pass `attribution_id` via URL/memory for A3 modal binding when opted in.
  3. **Fallback for Non-UK/EEA:** Non-UK/EEA visitors keep immediate persistence, and `?ref=` propagation (`attribution.js:205-218` & `/r/:code`) works **100% cookieless** via URL params even when UK users choose `"Essential Only"`.

---

### `CONF-12` — `CRM-02` / `DISC-05`: GA4 `region1` CSP Block, Phantom vs Active Trackers in `privacy.html` & Premature Recovery Modal

- **Protected Rule & Conflict Scope:** `CRM-02` (`server/src/security.ts:374`, `server/public/privacy.html:170`, `server/public/analytics.js:227-238, 565-855`, `server/public/index.html:1763`).
- **Challenger Argument (Pillars A, D, E & Legal Accuracy):**
  - Three verified production failures:
    1. **Broken GA4 Reporting (`security.ts:374`):** Real-visitor UK/EEA Chrome testing (`viewport-inspection.md:16, 50-51`) proved `https://region1.google-analytics.com/g/collect?...` is **blocked by CSP `connect-src`**, which only whitelists `https://www.google-analytics.com`! Even consented EU/UK analytics hits fail silently in Chrome!
    2. **False Privacy Policy Disclosures (`privacy.html:170`):** `privacy.html:170` explicitly tells users we load tags from **Microsoft Bing Ads (`bat.bing.com`)**, **Reddit, Inc.**, and **OpenAI, L.L.C.** — **none of which exist** in `analytics.js` or `security.ts:374` CSP — while **completely omitting Microsoft Clarity (`www.clarity.ms`)**, which *is* actively wired in `analytics.js:3, 227-238`, `app.ts:4258`, and `security.ts:374`! Omitting an active session-replay sub-processor (`Clarity`) while naming 3 phantom ad pixels violates UK GDPR Art. 13 transparency (`privacy` **F**).
    3. **Premature SmartScreen Modal & Telemetry (`analytics.js:565-595`, `index.html:1763`):** Clicking a link to `/download` (an HTML walkthrough page!) sets `sweepr_dl_pending`, fires `installer_downloaded` telemetry, and triggers `#postDownloadRecoveryModal` / 12-second SmartScreen banner even when the user hasn't streamed the `.exe` binary yet (or is on Mac/iOS).
- **Why Change is Required for Grade A:** `privacy.html` must truthfully match live code (`Pillar E`), GA4 `region1` must not throw CSP security errors on every EU/UK load, and SmartScreen recovery must not misfire on Mac/HTML navigation (`Mental Model #15`).
- **Concrete Engineering Path / Safe Compromise:**
  1. Add `https://*.google-analytics.com https://*.analytics.google.com` to `connect-src` in `server/src/security.ts:374` (preserving `CRM-02` GA4 Consent Mode v2 reporting without CSP errors).
  2. Update `server/public/privacy.html:170` to remove phantom `bat.bing.com`, Reddit, and OpenAI tags and accurately list **Microsoft Clarity (`www.clarity.ms`, consent-gated heatmaps & session replays)** alongside GA4 and Meta Pixel (with note that tags are only activated per consent settings).
  3. Restrict `sweepr_dl_pending`, `installer_downloaded` beacon, and `#postDownloadRecoveryModal` / SmartScreen banner triggers (`analytics.js:565-595`, `index.html:1763`) to Windows binary stream links (`?stream=1` or `.exe`/`.msi` download triggers, or `#dlAutoStreamFrame` fire on `/download?platform=windows`), keeping `smartscreen_recovery_*` analytics intact for actual `.exe` downloaders.

---

### `CONF-13` — `CRM-04` & `CRM-05`: Pre-Consent `#email` Blur `/api/lead` Capture & `/order` / `/pricing` Accessibility & Overload

- **Protected Rule & Conflict Scope:** `CRM-04` (`server/public/order.html:3588-3589`, `server/public/analytics.js:630-669`, `server/public/privacy.html:146`, `server/test/crm.test.ts:303`, `server/test/seo.test.ts:1081`) and `CRM-05` (`server/public/order.html:352-1060`, `server/public/pricing.html:670-787`, `server/test/m1-pricing-skus.test.ts:212-928`, `server/test/e2e-p0-verification.test.ts:2930-2952`).
- **Challenger Argument (Pillars B, C, D, E, WCAG 2.2 AA & UK GDPR):**
  - **Surreptitious Pre-Consent PII Capture (`CRM-04`):** Both `order.html:3588-3589` and `analytics.js:633-668` attach `blur`/`change` listeners to `#email` that immediately `POST /api/lead` (creating an `acc_lead_*` database record, syncing to central CRM `/v1/leads/capture`, and linking `sweepr_attr_id`) **the instant the user tabs out of the email field** — *before* clicking submit, *before* checking `#termsConsent`/`#legalConsent`, and with **zero microcopy or privacy disclosure** (`privacy.html:146` fails to disclose blur-based lead capture!). Under UK GDPR Art. 13 and `Law #3` (**Proximity**) / `Law #33` (**Error Prevention**), silently exfiltrating an email on `blur` without notice erodes user trust on a privacy-first product.
  - **11 WCAG 2.2 AA Contrast Fails, Hidden `<h1>` & Tiny Checkboxes on `/order` (`CRM-05`):** Empirical measurement (`viewport-inspection.md:24-25, 124`) confirms:
    - `order.html:357-360` hides `<h1 id="bannerTitle">` inside `<div class="hidden">`, leaving **no visible `<h1>`** on checkout.
    - **11 WCAG AA contrast failures** (including `#submitBtnText` `1.14:1` fallback, PayPal `2.93:1`, Google Pay `4.10:1`, `span.text-gray-300` `1.47:1`).
    - **23 mobile tap targets `<44×44px`** (including `16×16px` consent checkboxes at `804, 812, 966, 973`).
    - **`171ch` desktop prose (`109ch` tablet)**, infinite `@keyframes greenPulse` (`196`), dark neon `#discountModal` (`1039`) with stale `14-Day` copy (`1060`), and 3-competitor essays (`471-476`) inside checkout (`Choice Overload #8`).
  - **Mobile Fold & Currency Bug on `/pricing` (`CRM-05`):** `#pTabAnnual` sits at **`y=1653px` on mobile** (`y=1912` on `/de/pricing`), `#pWelcomeUsdPreview` hardcodes **`$51.99`** (`pricing.html:701`) even when EUR/JPY is selected, and the dark `#0f172a` Security Suite cross-sell (`pricing.html:773`) creates visual dissonance (`Law #1` & `Law #7`).
- **Why Change is Required for Grade A:** `11` WCAG AA contrast failures, hidden `<h1>`, `16×16px` checkboxes, `y=1653px` mobile pricing CTA, and undisclosed PII capture on `#email` blur are severe conversion, accessibility, and legal blockers.
- **Concrete Engineering Path / Safe Compromise (Preserving `CRM-04` & `CRM-05` Contracts):**
  1. **Checkout Lead Capture (`CRM-04`):** Either (a) add an explicit, plain-English **1-line recovery notice directly beneath `#email`** (*"We'll send your license key here—and a one-time backup link if checkout is interrupted. Privacy Policy."*) + disclose checkout-abandonment recovery in `privacy.html:146`, **or** gate `captureOrderLead()` behind an explicit inline opt-in / submit while preserving `POST /api/lead` endpoint semantics for `crm.test.ts:303` and `seo.test.ts:1081`. (Also fix `analytics.js:633` vs `order.html:3588` duplicate `POST /api/lead` firing twice on the same `#email` blur!).
  2. **`/order` Accessibility & Clutter (`CRM-05`):** Preserve every required DOM ID & attribute (`#email`, `#cardName`, `#termsConsent`, `#legalConsent`, `#orderForm`, `#expressGPayBtn`, `#checkoutError`, `#totalTodayText`, `?plan=`, `?offer=intro`, `?coupon=`, `allow="payment *; shared-autofill *"`) while promoting `#orderPlanDeviceHeading` (`order.html:432`) to the single visible `<h1>`, fixing all 11 contrast ratios (`>=4.5:1`), wrapping checkboxes in `44×44px` hit areas, moving the 3-competitor essay (`471-476`) into a collapsed `<details>`, fixing `#discountModal` to light Editorial tokens + `30-Day` copy (`1060`), and stopping `greenPulse`.
  3. **`/pricing` Mobile & Currency (`CRM-05`):** Add `.w3-card { order: -1; }` below `980px`, replace hardcoded `$51.99` (`pricing.html:701`) with dynamic currency formatting from `PRICING_BY_CURRENCY`, and restyle the Security Suite card (`773`) into light surface tokens (`#efece4`).

---

### `CONF-14` — `CRM-06`: `checker_cta_copy_v1` Variant B `+57px` Mobile Overflow & Stale `14-Day Guarantee`

- **Protected Rule & Conflict Scope:** `CRM-06` (`server/src/experiments.ts:25, 33`, `server/src/safe-to-delete.ts:1835, 1839`, `server/src/transactional-tools.ts:422`, `server/test/seo.test.ts:1675-1701`, `server/test/e2e-p0-verification.test.ts`).
- **Challenger Argument (Pillars C, D, E & Factual Consistency):**
  - **Empirical Viewport Failure (`viewport-inspection.md:20, 178`):** `checker_cta_copy_v1` Variant B (`"Get the 5-Device Pro Licence (14-Day Guarantee) →"`, 49 chars) inside `.ed-btn-primary` causes `div.ed-actions` on `/safe-to-delete` to extend to `r=447px` on `390px` mobile (**`+57px` horizontal overflow**!).
  - **Factual Contradiction (`DISC-01`):** Variant B promotes `"14-Day Guarantee"` on a CTA linking to `/order?plan=annual` (`safe-to-delete.ts:1839`), which actually carries a **30-day** guarantee (`pricing.ts`).
  - **Empirical Test Verification:** Grep across all `server/test/*.ts` files confirms **zero tests** assert the `"14-Day Guarantee"` substring in `experiments.ts`; tests (`seo.test.ts:1675-1701`, `e2e-p0-verification.test.ts`) only verify experiment assignment (`"A"`/`"B"`) and `experiment_exposure` / `experiment_conversion` telemetry!
- **Why Change is Required for Grade A:** A live A/B test variant that breaks mobile layout by `+57px` AND misstates the Annual refund window (`14-Day` vs `30-Day`) invalidates both UX polish and test integrity.
- **Concrete Engineering Path / Safe Compromise:**
  1. Update `ACTIVE_EXPERIMENTS.checker_cta_copy_v1.variants.B.copy` (`experiments.ts:33`, plus `description` at `25`) to `"Get 5-Device Pro (30-Day Guarantee) →"` (and update `safe-to-delete.ts:1835` `"14-day refund policy"` -> `"30-day refund policy"`).
  2. Ensure `.ed-actions a` / `.ed-btn-primary` wraps cleanly on `<=420px` (`white-space: normal; text-align: center; max-width: 100%;`) in `sweepr-editorial.css` so Variant A and Variant B both render with `0px` mobile overflow.

---

## Additional Verified Protected Registry Conflicts (`CONF-15`–`CONF-16`)

During empirical verification of `.audit-cache/systemic-summary.md`, `.audit-cache/journeys.md`, and `server/test/*.test.ts`, two additional conflicts against `.audit-cache/protected-registry.json` were verified:

### `CONF-15` (Verified Addition) — `SEO-09` & `CRM-05` vs `C-02`: Switcher `data-sweepr-pricing-cell` Omitting Solo Annual & Lifetime SKUs

- **Protected Rule & Conflict Scope:** `SEO-09` + `CRM-05` (`server/src/app.ts:1065, 1086`, `server/src/seo/llms-index.ts:344-346`, `server/public/vs/*.html`, `server/public/alternatives/*.html`, `server/test/tier5-p0-adversarial.test.ts:1742-1746`).
- **Challenger Argument (Pillars A, B & CRO — `C-02` / `DISC-02`):**
  - On all 20 `/vs/*` and `/alternatives/*` comparison tables (`vs/ccleaner.html:220`, `vs/cleanmymac.html:198`), `<a href="/pricing"><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a>` omits **Solo Annual (`£29.99/yr`, 1 device)** and **Lifetime v1.x (`£79.99` once)** — the two exact plans that beat CleanMyMac (`$39.95` 1-Mac) and BleachBit/DaisyDisk on price!
  - `app.ts:1065, 1086` dynamically constructs `pricingSummary` with the same 3-plan omission, and `llms-index.ts:345` uses a rigid regex (`/£49\.99\/yr\s*\(Save\s*58%\),\s*£38\.99\/6mo,\s*or\s*£9\.99\/mo/g`) to swap currencies. Meanwhile, `tier5-p0-adversarial.test.ts:1742-1746` enforces `<a href="/pricing"><span data-sweepr-pricing-cell>` presence across all 20 switchers.
- **Concrete Engineering Path / Safe Compromise:**
  1. Preserve `<a href="/pricing"><span data-sweepr-pricing-cell>...</span></a>` on all 20 files (`tier5-p0-adversarial.test.ts:1744`).
  2. Update `app.ts:1065, 1086` (`pricingSummary`) to include `cur.soloAnnualFormatted` (`Solo 1-Dev`) and `cur.lifetimeFormatted` (`Lifetime`) alongside `cur.annualFormatted`/`cur.sixMonthFormatted`/`cur.monthlyFormatted`, and update the matching static copy + `llms-index.ts:345` regex together so localized currency substitution never silently stops working.

---

### `CONF-16` (Verified Addition) — `CRM-03` (`ORDER_DRAFT_REDIRECT_PATHS` + `i18n.js:2`) vs. Pillar D Mental Model & User Control

- **Protected Rule & Conflict Scope:** `CRM-03` (`server/src/app.ts:850-858`, `server/public/i18n.js:2`, `server/public/order.html:3543-3566`, `server/test/tier5-p0-adversarial.test.ts:1613`).
- **Challenger Argument (Pillar D — Mental Model #15, Flow #12, Information Scent #31 & User Trust):**
  - On `/order`, typing *or even browser-autofilling* `#email` or `#cardName` triggers the `800ms` interval poller (`order.html:3553-3566`) to write `sweepr_order_draft=1` (cookie + `sessionStorage`) for **30 minutes**.
  - Once set, `ORDER_DRAFT_REDIRECT_PATHS` (`app.ts:850-858`) and `i18n.js:2` **forcibly 302/JS-redirect** the user back to `/order` if they click any link to `/`, `/pricing`, `/vs/*`, `/alternatives/*`, or `/clean/*`!
  - A buyer on `/order` who clicks `"Pricing"` (`pricing.html`) or `"vs CCleaner"` to verify 1-device Solo pricing or 7-Day Quarantine specs before entering a credit card is **trapped in an involuntary redirect loop** back to `/order` — feeling like a dark-pattern checkout lock-in that destroys trust for an anti-scareware utility.
- **Concrete Engineering Path / Safe Compromise (Preserving `CRM-03` Cart Recovery):**
  1. Replace the forced 302/JS redirect on deliberate navigation (`app.ts:850-858`, `i18n.js:2`) with a **non-blocking `"Resume Your Checkout → /order"` floating pill** when `sweepr_order_draft=1` is present (and restrict forced resume only to explicit checkout-return or session-restore flows, or honor an explicit `"Continue browsing"` dismissal flag).
  2. Remove the silent `800ms` autofill polling trap (`order.html:3553-3566`) so passive autofill on `/order` never hijacks site-wide navigation, while preserving `sweepr_order_draft` form-field prefill on `/order` (`tier5-p0-adversarial.test.ts:1613`) and deletion on `/checkout/success` (`CRM-03`).

---

## Challenger Sign-Off Summary

| Conflict ID | Registry Rule | Primary Pillar / Legal Risk | Recommended Tribunal Disposition |
| :--- | :--- | :--- | :--- |
| **CONF-01** | `SEO-01` | Internal spec contradiction (`/trust` missing from sitemap) | **Approve with Guardrails** (Add `/trust`, update 5 test counts `101 -> 102`) |
| **CONF-02** | `SEO-03` | 4 dead `CUSTOM_GSC_TITLES` keys never execute | **Approve** (Remap 4 orphaned keys to live `clean-items.json` slugs) |
| **CONF-03** | `SEO-04` | Missing `nofollow` on `/giveaway` + 4-button `.ed-actions` bloat | **Approve with Guardrails** (Fix `/giveaway`, trim redundant CTAs while keeping `SEO-04` & `SEO-02` intact) |
| **CONF-04** | `SEO-05` | `order.html:9` `follow` vs `nofollow` clash; `/delete-account` & `/checkout/*` headers/canonical | **Approve with Guardrails** (Align `noindex, nofollow` + fix `page()` canonicals, keep `/trust` indexable) |
| **CONF-05** | `SEO-06` | Plain-text `404` (`+590px` mobile overflow, `0` nav) | **Approve with Guardrails** (Add Editorial `app.notFound` after all 301s; keep `/api/*` JSON 404) |
| **CONF-06** | `SEO-07` | Stale `14-day` on `/support` + raw emojis in SSR/success templates | **Approve with Guardrails** (Update `/support` refund copy preserving `<!--email_off-->`, strip emojis) |
| **CONF-07** | `SEO-08` | `/llms.txt` wrong `14-day` refund + missing Solo/Lifetime/Team/Trust | **Approve with Guardrails** (Include `"14-day"` + `/refund` substring for `T1.8.5` alongside 30-day & all SKUs) |
| **CONF-08** | `SEO-08` | Card #1 bloat (`alternatives/*`), `BreadcrumbList` mismatch, `SoftwareApplication` offers, `410` canonical | **Approve with Guardrails** (Trim Card #1 prose keeping `<h3>` & `ItemList` exact parity; align JSON-LD) |
| **CONF-09** | `SEO-09` | `+207px`/`+60px` mobile overflows + 190-word Quick Verdicts | **Approve with Guardrails** (Wrap `.ed-status`, move long strings to body/`<details>` keeping all `SEO-09` tokens) |
| **CONF-10** | `SEO-10` | Dead `transactional-tools.ts` renderer with stale `14-day`, emojis, broken slugs | **Approve** (Retire dead code + 3 unit checks, or patch in-place if tests remain frozen) |
| **CONF-11** | `CRM-01` / `DISC-05` | **UK PECR/GDPR violation:** 3 pre-consent 90-day cookies (`attribution.js`, `app.ts`) | **Approve with Guardrails** (Consent-gate cookies/storage in UK/EEA; use cookieless `?ref=`/memory until Accept) |
| **CONF-12** | `CRM-02` / `DISC-05` | GA4 `region1` CSP block, phantom pixels + omitted Clarity (`privacy.html:170`), premature modal | **Approve with Guardrails** (Add `*.google-analytics.com` CSP, fix `privacy.html:170`, gate recovery on binary download) |
| **CONF-13** | `CRM-04` & `CRM-05` | Undisclosed `#email` blur `/api/lead`, 11 contrast fails, hidden `<h1>`, mobile pricing `y=1653` | **Approve with Guardrails** (Disclose/gate `#email` lead capture, fix a11y/fold/currency keeping checkout IDs & PlanIds) |
| **CONF-14** | `CRM-06` | `checker_cta_copy_v1` Variant B `+57px` mobile overflow & stale `14-Day` | **Approve with Guardrails** (Shorten to `30-Day Guarantee` + CSS wrap, zero experiment test breakage) |
| **CONF-15** | `SEO-09` & `CRM-05` | Switcher `data-sweepr-pricing-cell` omits Solo & Lifetime SKUs (`C-02`) | **Approve with Guardrails** (Update `app.ts:1065,1086`, 20 HTML cells, & `llms-index.ts:345` regex atomically) |
| **CONF-16** | `CRM-03` | `ORDER_DRAFT_REDIRECT_PATHS` + `800ms` poller traps users in `/order` redirect loop | **Approve with Guardrails** (Replace forced 302 trap with dismissible `"Resume Checkout"` banner; keep `/order` form restore) |
