# Principal Technical SEO & Google Search Quality Audit — SWEEPR Cleaner (`sweeprcleaner.com`)

**Audit Scope:** Full 4-template repository & in-process Googlebot HTTP simulation across `https://sweeprcleaner.com/` (Commercial Core, 377 Programmatic Folder Guides, 20 Competitor Comparisons, Interactive Tools & First-Party Storage Studies).  
**Status:** Ready for engineering sign-off — **no repository source files have been modified yet**.

> [!IMPORTANT]
> **Two Existing SEO Tests Must Be Updated With Schema Remediation:**
> [challenger-m2-rendering-stress.test.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/test/challenger-m2-rendering-stress.test.ts#L255-L273) and [e2e-seo-hygiene.test.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/test/e2e-seo-hygiene.test.ts#L731-L744) currently fail if a folder guide removes deprecated `HowTo` or `FAQPage` JSON-LD (`assert.ok(types.includes("HowTo") || types.includes("FAQPage"))`). Please confirm updating those test assertions to `TechArticle` when approving implementation.

---

## Phase 1: Four-Template Discovery & Googlebot Crawl Gates

All live HTML, HTTP response headers, click-depth graphs, and catalog checks were measured in-process against [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts), [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts), [transactional-tools.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/transactional-tools.ts), [safe-to-delete.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/safe-to-delete.ts), and `server/public/**`.

### 1.1 Template Inventory, Rendering Mode, Click Depth & Payload Size

| Template / Route | Rendering Mode | HTTP / Robots Directive | Cache-Control / CDN Header | Uncompressed HTML | % of 2 MB Cutoff | Visible Words | `<title>` Len | `<h1>` Count | `<a href>` Count | Schema `@type`s Observed |
| :--- | :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| `/` (Commercial Home) | Static HTML + Client Geo-Currency JS | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `93,031 B` | `4.44%` | `1,442` | `56` | `1` | `66` | `SoftwareApplication`, `Organization`, `FAQPage` |
| `/pricing` | Static HTML + `/api/pricing` JS | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `51,133 B` | `2.44%` | `727` | `55` | `1` | `12` | `Product` |
| `/download` (Crawler UA) | SSR Bot Gate / OS Picker | `200` / HTTP `noindex, nofollow` | `private, no-store` / `null` | `7,615 B` | `0.36%` | `150` | `53` | `1` | `8` | `WebPage` |
| `/download?platform=windows` | SSR Thank-You + Iframe Stream | `200` / Meta `noindex, nofollow` | `private, no-store` / `null` | `25,222 B` | `1.20%` | `402` | `54` | `1` | `10` | `WebPage` |
| `/clean` (Directory Hub) | SSR (cached by catalog `mtimeMs`) | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `156,871 B` | `7.48%` | `5,045` | `62` | `1` | `160` | `CollectionPage`, `ItemList`, `BreadcrumbList` |
| `/clean/app/steam-depotcache` | SSR (`renderPseoPage`) | `200` / index (`94` indexed) | `public, s-maxage=3600` / `public, max-age=3600` | `55,195 B` | `2.63%` | `1,746` | **`73`** | `1` | `41` | `HowTo`, `FAQPage`, `BreadcrumbList`, `Organization` |
| `/clean/folder/winsxs` | SSR (`renderPseoPage`) | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `46,556 B` | `2.22%` | `1,361` | **`74`** | `1` | `40` | `HowTo`, `FAQPage`, `BreadcrumbList`, `Organization` |
| `/clean/folder/windows-old` | SSR (`renderPseoPage`) | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `46,373 B` | `2.21%` | `1,344` | **`72`** | `1` | `40` | `HowTo`, `FAQPage`, `BreadcrumbList`, `Organization` |
| `/clean/app/comfyui-temp-output-cache` | SSR (`renderPseoPage`) | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `48,425 B` | `2.31%` | `1,454` | **`75`** | `1` | `41` | `HowTo`, `FAQPage`, `BreadcrumbList`, `Organization` |
| `/clean/app/nvidia-nv-cache` | SSR (`renderPseoPage`) | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `48,237 B` | `2.30%` | `1,444` | `57` | `1` | `40` | `HowTo`, `FAQPage`, `BreadcrumbList`, `Organization` |
| `/vs/ccleaner` (Win template) | Static HTML + SSR Price Injection | `200` / index (`10` `/vs/*`) | `public, s-maxage=3600` / `public, max-age=3600` | `28,336 B` | `1.35%` | `652` | `55` | `1` | `18` | `Article`, `FAQPage`, `BreadcrumbList` |
| `/vs/cleanmymac` (Mac template) | Static HTML + SSR Price Injection | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `19,629 B` | `0.94%` | `693` | **`74`** | `1` | `19` | `Article`, `FAQPage`, `BreadcrumbList` |
| `/alternatives/ccleaner` | Static HTML + SSR Price Injection | `200` / index (`10` `/alternatives/*`) | `public, s-maxage=3600` / `public, max-age=3600` | `28,753 B` | `1.37%` | `778` | `54` | `1` | `19` | `Article`, `ItemList`, `BreadcrumbList` |
| `/safe-to-delete` | SSR Default 7 Paths + CSR Fetch | `200` / index | **`private, no-store`** / `null` | `41,398 B` | `1.97%` | `1,001` | `60` | `1` | `31` | `WebApplication`, `BreadcrumbList` |
| `/tools` (Tools Hub) | SSR | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `13,316 B` | `0.63%` | `488` | `61` | `1` | `16` | `CollectionPage`, `BreadcrumbList` |
| `/tools/pc-cache-calculator` | SSR Checkboxes + **CSR Path List** | `200` / index | **`private, no-store`** / `null` | `17,789 B` | `0.85%` | `393` | `55` | `1` | `23` | `TechArticle`, `BreadcrumbList` |
| `/tools/discord-cache-cleaner` | SSR Pre-Analyzed + CSR Batch | `200` / index (`10` tools) | **`private, no-store`** / `null` | `24,917 B` | `1.19%` | `610` | `54` | `1` | `21` | `SoftwareApplication`, `FAQPage` |
| `/bloat-watch` | SSR Pillar Hub | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `14,614 B` | `0.70%` | `542` | `63` | `1` | `25` | `CollectionPage` |
| `/state-of-windows-storage` | SSR Data Study | `200` / index | `public, s-maxage=3600` / `public, max-age=3600` | `51,935 B` | `2.48%` | `1,504` | `55` | `1` | `63` | `Report`, `Dataset`, `BreadcrumbList` |

### 1.2 Crawl Graph & Googlebot 2 MB Cutoff Verification
- **Click Depth & Sitemap Coverage:** `/sitemap.xml` dynamically strips `noindex` guides (`app.ts:982-995`) and exposes **`135` Tier-1 URLs** across `377` total rules (`94` indexed, `283` `noindex, follow`). BFS over rendered `<a href>` links reaches:
  - **Depth 0:** `1` URL (`/`)
  - **Depth 1:** `42` URLs
  - **Depth 2:** `92` URLs
  - **Orphans / Depth >= 3:** **`0`** (`orphanOrDeeper: []`)
- **Googlebot Uncompressed File-Size Cutoff (Feb 2026 Docs):** **PASS.** Every template renders full primary content in SSR/static HTML well under Googlebot's `2 MB` (`2,097,152 B`) cutoff: largest page is `/clean` at **`156,871 B` (`7.48%`)**, Homepage is **`93,031 B` (`4.44%`)**, and Folder Guides range **`46,373–55,195 B` (`2.21–2.63%`)**. All 15-currency tables on `/` and `/pricing` are compact JS objects (`~1.6 KB`).
- **Live Indexation Status:** Live GSC coverage counts, Core Web Vitals field CrUX distributions, and live edge response headers on `https://sweeprcleaner.com/` are `[UNVERIFIED — CHECK IN CODEBASE/GSC]` (audited in-process against the exact server code & static HTML shipped in `HEAD`).

---

## Phase 2 & Deliverable 1: Systematic Audit Scorecard (`P0 → P3`)

| Priority | Google Search Central Pillar | Grade | Verified Finding & Exact Evidence |
| :--- | :--- | :--- | :--- |
| **P0** | **Page Experience, CWV & Asset Rendering** | **Fail** | **All 8 Mac comparison pages 404 `/styles.css`** (`cleanmymac`, `daisydisk`, `onyx`, `pearcleaner` in both `vs/` and `alternatives/`) with **no** `/vendor/tailwind.min.css` loaded (`Test-Path server/public/styles.css` -> `False`). Meanwhile **all 12 Windows comparison pages** (`avast-cleanup`, `bleachbit`, `ccleaner`, `cleanmypc`, `glary-utilities`, `wise-disk-cleaner` in `vs/` & `alternatives/`) still load render-blocking `<script src="/vendor/tailwindcss-3.4.5.js">` + `cdn.tailwindcss.com` preconnect + `translate.google*.com` dns-prefetch (`staticTwCssCount: 0` across all `20` comparison files). |
| **P0** | **Crawling, Cacheability & Server Headers** | **Fail** | [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L426-L430) places `p === "/safe-to-delete"` and `p.startsWith("/tools/")` inside the `private, no-store, no-cache, must-revalidate` block alongside `/checkout` and `/dashboard`, setting `CDN-Cache-Control: null` across `/safe-to-delete`, `/tools/pc-cache-calculator`, and all `10` `/tools/:slug` routes. |
| **P1** | **Search Appearance & Structured Data (2026 Docs)** | **Fail** | Deprecated `FAQPage` is still emitted on [index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L258-L287) (also containing stale `~14 MB download`), all `10` `/vs/*.html` pages ([vs/ccleaner.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/vs/ccleaner.html#L60-L79), [vs/cleanmymac.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/vs/cleanmymac.html#L46-L73)), all `377` folder guides ([pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L1870-L1879)), and all `10` `/tools/:slug` pages ([transactional-tools.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/transactional-tools.ts#L479-L488)). Deprecated `HowTo` is emitted on all `377` folder guides ([pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L1860-L1868)). |
| **P1** | **Sale Price Schema Accuracy (Jul 2026 Docs)** | **Fail** | Discounted annual and 6-month `Offer` nodes in [index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L49-L168) (`£49.99/yr` vs `£119.88` strikethrough; USD `$64.99/yr` vs `$143.88` in `FALLBACK_PRICING` at lines `1665-1666`) and [pricing.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html#L40-L159) lack `UnitPriceSpecification` (`priceType: "https://schema.org/StrikethroughPrice"`). |
| **P1** | **Multi-Currency URL & Canonical Hygiene** | **Needs Work** | `/?currency=usd`, `/?currency=jpy`, and `/pricing?currency=usd` serve `200 OK` with `Cache-Control: public, s-maxage=3600` + `CDN-Cache-Control: public, max-age=3600` and **`X-Robots-Tag: null`** while client JS (`index.html:1750,1980`, `pricing.html:912,960`) dynamically overrides pricing from `?currency=`. On `/vs/*` and `/alternatives/*` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L917-L944)), `?currency=`/`?country=` mutates SSR HTML via `resolvePricingForRequest(c, { allowQueryOverride: true })` and sets `private, no-store`, but **also omits `X-Robots-Tag: noindex, follow`** while leaving `<link rel="canonical">` unchanged. |
| **P1** | **2026 Spam Policies: Scaled Content & Row Uniqueness** | **Needs Work** | Stripped 5-gram shingle overlap shows moderate-to-high template sharing among folder guides: `winsxs` vs `windows-old` = **`43.8%` Jaccard / `62.5%` containment** (`686/1566` shingles); `steam-depotcache` vs `winsxs` = `22.3%` / `40.5%`; `steam-depotcache` vs `windows-old` = `24.1%` / `44.3%` (vs comparisons `vs/ccleaner` vs `vs/cleanmymac` = only **`4.3%` Jaccard / `8.4%` containment**). Out of `94` indexed guides, **`11` have `< 3` `manualSteps`** and **`22` lack `customFaqs.length >= 2`** (see exact lists in §2.1). |
| **P1** | **AI Overviews Architecture, E-E-A-T & Claim Consistency** | **Needs Work** | Folder guides lack a dedicated `40–60` word self-contained Direct Verdict block immediately beneath `<h1>`, lack `datePublished` / `dateModified` / `Person` author links in `TechArticle`, and exhibit **cross-template claim drift**: installer size is cited as **`6.52 MB`** (`index.html:47`), **`~14 MB`** (`index.html:267`), **`5.8 MB`** ([pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L2263), [vs/ccleaner.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/vs/ccleaner.html#L31)), and **`5 MB`** ([transactional-tools.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/transactional-tools.ts#L584), [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L2068)); rule count is cited as **`377`** ([pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L1274)), **`367`** ([safe-to-delete.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/safe-to-delete.ts#L260), [transactional-tools.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/transactional-tools.ts#L574)), and **`365+`** (all `20` comparison HTML files). |
| **P2** | **Topical Authority, XML Sitemaps & Title Links** | **Needs Work** | [index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L1625-L1627) footer cross-promo links to `sweeprdeepblock.com` and `sweeprvpn.com` lack `rel="nofollow"`, leaking equity out of the cleaner topic graph. [sitemap.xml](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/sitemap.xml#L3-L90) hardcodes static `2026-11-03`/`2026-11-04` `<lastmod>` dates, and [sitemap-cleanup.xml](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/sitemap-cleanup.xml#L3) still lists `noindex` `/download`. Four sampled guide `<title>` tags (`72–75` chars) and `vs/cleanmymac.html` (`74` chars) exceed typical `~60`-char SERP width. |
| **P2** | **JS Rendering & AI Search / `#:~:text=` Attribution** | **Needs Work** | [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L1167) renders `<div id="bloatCalcPathsList"></div>` **empty in initial SSR HTML** (populated client-side only). [attribution.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/attribution.js#L68-L89) and [analytics.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L353-L390) do not inspect `performance.getEntriesByType('navigation')[0]?.name` for `#:~:text=` text fragments or classify AI search referrers (`chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`). |
| **P3** | **Brand Entity & Preferred Sources Readiness (May–Sept 2026 Docs)** | **Needs Work** | Strong `Organization.sameAs` (GitHub, WinGet PR, Chocolatey, SourceForge, Softpedia, AlternativeTo, SaaSHub, Product Hunt) and `/llms.txt`, `/bloat-watch`, `/state-of-windows-storage` exist, **but** publisher guides lack an RSS/Atom feed for Google Preferred Sources discovery and lack explicit author/reviewer entity pages (`[UNVERIFIED — CHECK IN CODEBASE/GSC]` for live Search Console brand/Preferred Sources verification). |
| **Pass** | **Download Trust, Unwanted Software & Back-Button Policy (Apr 2026 Docs)** | **Pass** | `/download` ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L1135-L1825)) renders a transparent SSR thank-you page (`X-Robots-Tag: noindex, nofollow`), SSL.com publisher details (`Benjamin Cook`), `Get-FileHash` / `shasum -a 256` commands, and delayed iframe download (`300ms`) with **zero** `history.pushState` / back-button hijacking or misleading interstitials. |
| **Pass** | **Core Crawl Controls & Audience Positioning Split** | **Pass** | [robots.txt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/robots.txt#L1-L29) cleanly permits `/` and AI search bots (`OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Applebot-Extended`). Homepage ([index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L1157-L1204)) cleanly separates non-technical consumer framing ("Swipe-to-Clean Photo Cards", "Verified Safe — Never Deletes Personal Files") from technical proof on `/clean/*` and `/tools/*` (pending size/count normalization). |

### 2.1 Detailed Audit Notes & Quality Floor (`clean-items.json`)

1. **Proposed Minimum Quality Floor (Keep Indexed vs. Consolidate/`noindex`):**
   Every guide permitted to remain `index, follow` (`94` currently) **must** pass all 5 gates:
   - `subLocations.length >= 3` (`0` of `94` indexed fail this today)
   - `manualSteps.length >= 3` (**`11` currently fail:** `npm-cache`, `pip-http-wheels-cache`, `nuget-packages-http-cache`, `localappdata-crashdumps`, `directx-d3dscache`, `cryptneturlcache`, `clipchamp-uwp-cache`, `nvidia-driver-extraction-c-nvidia`, `windows-logs-etw-sleepstudy`, `ryujinx-switch-vulkan-shader-cache`, `other-storage-full-windows-11-cleanup`)
   - `customFaqs.length >= 2` (**`22` currently fail:** `discord-cache`, `spotify-cache`, `chrome-service-worker-cache`, `nvidia-dxcache`, `genshin-impact-update-cache`, `adobe-premiere-media-cache`, `davinci-resolve-cacheclip`, `capcut-desktop-cache`, `obs-studio-logs-crashes`, `microsoft-teams-cache`, `npm-cache`, `pip-http-wheels-cache`, `gradle-wrapper-caches`, `logitech-ghub-installer-cache`, `elgato-streamdeck-cache`, `delivery-optimization-cache`, `hiberfil-sys`, `localappdata-crashdumps`, `lm-studio-models-cache`, `comfyui-temp-output-cache`, `jetbrains-intellij-cache`, `logitech-options-plus-cache`)
   - Unique, path-specific `whatIsIt` + `whatHappens` (`>= 120` words combined) **not** duplicated from cluster templates (`CLUSTER_PROFILES.leadParagraph`/`mechanicsParagraph` in `pseo.ts:495-520` drive the `62.5%` containment overlap between `winsxs` and `windows-old`)
   - Either expand the `11` thin-step guides & `22` missing-`customFaqs` guides (note overlap: `npm-cache` and `localappdata-crashdumps` fail both), or consolidate sub-variant Windows diagnostic items (`cryptneturlcache`, `windows-logs-etw-sleepstudy`) into parent cluster hubs via `noindex, follow` + `mergedIntoSlug`.
2. **Mobile Tap-Target Spacing Note:** In [index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L455-L494) and [pricing.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html#L460-L556), `.nav-link` and `.region-select` specify `min-height: 40px` (`< 48px` Google mobile recommendation), while `.footer-links a` (`index.html:1053-1057, 1614-1633` and `pseo.ts:1596-1602`) have no explicit block/inline-flex `min-height` or vertical padding (`gap: 16px` only). Adding `display: inline-flex; align-items: center; min-height: 44px;` on mobile footer links eliminates tap-target proximity risks.
3. **`/download?` Crawl & Header Nuance:** [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L2339-L2341) emits `X-Robots-Tag: noindex, nofollow` only when `isCrawler || requested === "picker"`. Ensure all `/download` responses (`/` or `?platform=...`) include `X-Robots-Tag: noindex, nofollow` HTTP headers consistently so third-party links cannot cause "Indexed, though blocked by robots.txt" warnings in GSC.

---

## Deliverable 2: Template-by-Template Before / After Code Diffs

### (a) Commercial Core (`/`, `/pricing`, Currency Params & Global Cache Middleware)

#### A1. Restore CDN Caching on Tools & Enforce `X-Robots-Tag: noindex, follow` on `?currency=` / `?country=` Queries
**File:** [server/src/app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L405-L433)

**Before (Current):**
```ts
    if (/^\/+(api|crm|admin|v1|webhooks|dev)(\/|$)/.test(p)) return;
    if (p === "/pad.xml") {
      c.res.headers.set("X-Robots-Tag", "noindex, follow");
    }
    if (/^\/(?:de|fr|es)(?:\/|$)/.test(p) && !p.includes("/order") && !c.res.headers.has("X-Robots-Tag")) {
      c.res.headers.set("X-Robots-Tag", "noindex, follow");
    }
    if (c.res.headers.has("Cache-Control")) return;

    if (
      c.res.headers.has("Set-Cookie") ||
      c.res.headers.has("set-cookie") ||
      p === "/dashboard" ||
      p === "/login" ||
      p === "/order" ||
      p === "/checkout" ||
      p.startsWith("/checkout/") ||
      p === "/pair" ||
      p === "/safe-to-delete" ||
      p === "/delete-account" ||
      p.startsWith("/tools/")
    ) {
      c.res.headers.set("Cache-Control", "private, no-store, no-cache, must-revalidate");
      return;
    }
```

**After (Production Fix):**
```ts
    if (/^\/+(api|crm|admin|v1|webhooks|dev)(\/|$)/.test(p)) return;
    if (p === "/pad.xml") {
      c.res.headers.set("X-Robots-Tag", "noindex, follow");
    }
    if ((c.req.query("currency") || c.req.query("country")) && !c.res.headers.has("X-Robots-Tag")) {
      c.res.headers.set("X-Robots-Tag", "noindex, follow");
      c.res.headers.set("Cache-Control", "private, no-store");
    }
    if (/^\/(?:de|fr|es)(?:\/|$)/.test(p) && !p.includes("/order") && !c.res.headers.has("X-Robots-Tag")) {
      c.res.headers.set("X-Robots-Tag", "noindex, follow");
    }
    if (c.res.headers.has("Cache-Control")) return;

    if (
      c.res.headers.has("Set-Cookie") ||
      c.res.headers.has("set-cookie") ||
      p === "/dashboard" ||
      p === "/login" ||
      p === "/order" ||
      p === "/checkout" ||
      p.startsWith("/checkout/") ||
      p === "/pair" ||
      p === "/delete-account"
    ) {
      c.res.headers.set("Cache-Control", "private, no-store, no-cache, must-revalidate");
      return;
    }
```

#### A2. Remove Deprecated `FAQPage` (with stale `~14 MB`), Add `UnitPriceSpecification` Strikethrough Price & Nofollow Cross-Product Footer Links
**Files:** [server/public/index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L49-L109) & [pricing.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html#L40-L159)

**Before (Current — `index.html:49-56`, `257-288`, `1625-1627`):**
```html
    {
      "@type": "Offer",
      "name": "SWEEPR Cleaner Pro — Annual Plan (Save 58%)",
      "price": "49.99",
      "priceCurrency": "GBP",
      "priceValidUntil": "2027-12-31",
      "availability": "https://schema.org/InStock",
      "url": "https://sweeprcleaner.com/order?plan=annual",
...
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [ ... "~14 MB download" ... ]
  }
  </script>
...
        <a href="https://sweeprdeepblock.com/order?plan=suite_annual&amp;utm_source=sweeprcleaner&amp;utm_medium=footer_suite_bundle" target="_blank" rel="noopener">Complete Security Suite (£89.99/yr — Save 45%)</a>
        <a href="https://sweeprdeepblock.com/?utm_source=sweeprcleaner&amp;utm_medium=cross_promo&amp;utm_campaign=footer_ecosystem" target="_blank" rel="noopener">SWEEPR DeepBlock (Ad &amp; Cookie Blocker)</a>
        <a href="https://sweeprvpn.com/?utm_source=sweeprcleaner&amp;utm_medium=cross_promo&amp;utm_campaign=footer_ecosystem" target="_blank" rel="noopener">SWEEPR VPN &amp; Wi-Fi Scanner</a>
```

**After (Production Fix — `index.html` & `pricing.html` `Offer` + Footer):**
```html
    {
      "@type": "Offer",
      "name": "SWEEPR Cleaner Pro — Annual Plan (Save 58%)",
      "price": "49.99",
      "priceCurrency": "GBP",
      "priceValidUntil": "2027-12-31",
      "availability": "https://schema.org/InStock",
      "url": "https://sweeprcleaner.com/order?plan=annual",
      "priceSpecification": [
        {
          "@type": "UnitPriceSpecification",
          "price": "49.99",
          "priceCurrency": "GBP",
          "priceType": "https://schema.org/SalePrice"
        },
        {
          "@type": "UnitPriceSpecification",
          "price": "119.88",
          "priceCurrency": "GBP",
          "priceType": "https://schema.org/StrikethroughPrice"
        }
      ],
...
<!-- Remove entire <script type="application/ld+json"> @type: "FAQPage" block (lines 257-288) -->
...
        <a href="https://sweeprdeepblock.com/order?plan=suite_annual&amp;utm_source=sweeprcleaner&amp;utm_medium=footer_suite_bundle" target="_blank" rel="noopener nofollow">Complete Security Suite (£89.99/yr — Save 45%)</a>
        <a href="https://sweeprdeepblock.com/?utm_source=sweeprcleaner&amp;utm_medium=cross_promo&amp;utm_campaign=footer_ecosystem" target="_blank" rel="noopener nofollow">SWEEPR DeepBlock (Ad &amp; Cookie Blocker)</a>
        <a href="https://sweeprvpn.com/?utm_source=sweeprcleaner&amp;utm_medium=cross_promo&amp;utm_campaign=footer_ecosystem" target="_blank" rel="noopener nofollow">SWEEPR VPN &amp; Wi-Fi Scanner</a>
```
*(Apply the same `priceSpecification` `StrikethroughPrice` pattern to `Annual Pro Plan` [`119.88` GBP] and `6-Month Pro Plan` [`59.94` GBP = `6 × £9.99`] inside [pricing.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html#L40-L159); for US USD geo-rendering in `$64.99/yr` vs `$143.88/yr`, use `"price": "64.99"` + `"StrikethroughPrice": "143.88"` `"USD"`.)*

---

### (b) 377 Programmatic Folder Guides (`server/src/pseo.ts` & Test Alignment)

#### B1. Replace Deprecated `HowTo` + `FAQPage` With `TechArticle` (`dateModified`, `Person` Author) + Trim Overlong Titles + Normalize `6.52 MB`
**Files:** [server/src/pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L1856-L1922), [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L161-L207), [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L1978-L2027), [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L2068-L2270)

**Before (Current — `pseo.ts:1856-1922`):**
```ts
  <script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        name: `How to Clean ${item.name} Safely`,
        description: `Step-by-step instructions to reclaim ${item.avgSpace} by cleaning ${item.name}.`,
        step: item.manualSteps.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          text: s,
        })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqItems.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
      { "@type": "BreadcrumbList", ... },
      { "@type": "Organization", ... }
    ]
  })}</script>
```

**After (Production Fix — `pseo.ts:1856-1922`):**
```ts
  <script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${canonicalUrl}#article`,
        headline: pageTitle,
        description: pageDesc,
        proficiencyLevel: "Beginner",
        datePublished: "2026-11-01",
        dateModified: "2026-11-18",
        author: {
          "@type": "Person",
          name: "Benjamin Cook",
          jobTitle: "Founder & Systems Engineer",
          url: "https://github.com/BenCook1996",
        },
        publisher: { "@id": "https://sweeprcleaner.com/#organization" },
        mainEntityOfPage: canonicalUrl,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://sweeprcleaner.com/" },
          { "@type": "ListItem", position: 2, name: "Storage & Cache Directory", item: "https://sweeprcleaner.com/clean" },
          { "@type": "ListItem", position: 3, name: item.name, item: canonicalUrl },
        ],
      },
      {
        "@type": "Organization",
        "@id": "https://sweeprcleaner.com/#organization",
        name: "SWEEPR Cleaner",
        url: "https://sweeprcleaner.com",
        logo: "https://sweeprcleaner.com/logo-mint-glass.svg",
        sameAs: [
          "https://github.com/BenCook1996/sweepr-desktop",
          "https://github.com/BenCook1996/scoop-sweepr",
          "https://github.com/microsoft/winget-pkgs/pull/480164",
          "https://alternativeto.net/software/sweeprcleaner/",
          "https://www.saashub.com/sweepr-cleaner",
          "https://sourceforge.net/software/product/SWEEPR-Cleaner/",
          "https://www.softpedia.com/get/Tweak/System-Tweak/SWEEPR-Cleaner.shtml",
          "https://community.chocolatey.org/packages/sweepr-cleaner/0.1.0",
          "https://www.producthunt.com/products/sweepr-cleaner",
        ],
      },
    ],
  })}</script>
```

#### B2. Add Self-Contained `40–60` Word AI Overview Direct Verdict Block Under `<h1>` + Unify Binary Size Strings
**Before (Current — `pseo.ts:1978-2006` & `2068, 2263, 2270`):**
```html
      <h1 class="text-3xl md:text-4xl font-black text-gray-900 mt-2 mb-3">${
        isStreamDeck
          ? "Elgato Stream Deck App Cache Folder (%APPDATA%\\Elgato\\StreamDeck) — Safe to Delete? (Reclaim 1–4 GB on Windows 11)"
          : `How to Clean ${item.name}`
      }</h1>
      <div class="flex flex-wrap gap-3 items-center text-sm"> ... </div>
      <div class="mt-3 ...">
        <span>Tested on Windows 11 24H2 · Verified Microsoft Authenticode Publisher: Benjamin Cook</span>
      </div>
...
<span class="text-[11px] text-gray-300">5 MB Native Rust Engine · 7-Day Undo Quarantine</span>
...
<p class="text-xs text-gray-600 mt-0.5">Paste your PowerShell folder scan output or download the 5.8 MB signed Rust cleaner for ${esc(item.name)}.</p>
<span class="font-semibold text-gray-800">Why Windows &amp; Mac users switch to SWEEPR (5.8 MB Rust, Zero Telemetry Bloat):</span>
```

**After (Production Fix):**
```html
      <h1 class="text-3xl md:text-4xl font-black text-gray-900 mt-2 mb-3">${
        isStreamDeck
          ? "Elgato Stream Deck App Cache (%APPDATA%\\Elgato\\StreamDeck) — Safe to Delete?"
          : `Can You Safely Delete ${esc(item.name)} on Windows 11?`
      }</h1>
      <p id="ai-direct-verdict" class="text-base text-gray-800 font-medium leading-relaxed bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 mb-3">
        ${item.safeToDelete ? "Yes." : "Use caution."} Deleting <strong>${esc(item.name)}</strong> at <code>${esc(item.path)}</code> safely reclaims <strong>${esc(item.avgSpace)}</strong> without touching personal files, saved passwords, or game saves. ${esc(item.whatHappens)} <a href="#sweepr-inline-checker-widget" class="text-emerald-800 underline font-bold">Verify your folder path below</a> or inspect with the 6.52 MB SWEEPR scanner.
      </p>
      <div class="flex flex-wrap gap-3 items-center text-sm"> ... </div>
      <div class="mt-3 ...">
        <span>Updated <time datetime="2026-11-18">18 Nov 2026</time> · Audited on Windows 11 24H2 by <a href="https://github.com/BenCook1996" rel="author" class="underline font-bold">Benjamin Cook</a></span>
      </div>
...
<!-- Update `5 MB` and `5.8 MB` across lines 1550, 2068, 2263, 2270 to `6.52 MB` -->
```
Also trim overlong titles in [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts#L161-L195) (`steam-depotcache` `73` -> `"Can I Delete Steam depotcache? Yes (Save 2–25 GB) | SWEEPR"` [`58` chars]; `winsxs` `74` -> `"Clean C:\\Windows\\WinSxS Safely (Save 6–20 GB) | SWEEPR"` [`56` chars]; `windows-old` `72` -> `"Delete C:\\Windows.old Safely (Save 15–35 GB) | SWEEPR"` [`54` chars]; `comfyui-temp-output-cache` `75` -> `"Delete ComfyUI Temp Cache? Yes (Save 2–18 GB) | SWEEPR"` [`56` chars]) and align test assertions in [challenger-m2-rendering-stress.test.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/test/challenger-m2-rendering-stress.test.ts#L255-L273) & [e2e-seo-hygiene.test.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/test/e2e-seo-hygiene.test.ts#L731-L744) from `HowTo || FAQPage` to `TechArticle`.

---

### (c) Competitor Comparisons (`server/public/vs/*.html` & `server/public/alternatives/*.html`)

#### C1. Fix 404 `/styles.css` on All 8 Mac Pages + Replace Blocking Tailwind JS (`12` Win Pages) + Remove `FAQPage` (`10` `/vs/*` Pages) + Fix Stale Counts
**Files:** All `8` Mac pages (`cleanmymac`, `daisydisk`, `onyx`, `pearcleaner` in `vs/` & `alternatives/`) and all `12` Windows pages (`avast-cleanup`, `bleachbit`, `ccleaner`, `cleanmypc`, `glary-utilities`, `wise-disk-cleaner` in `vs/` & `alternatives/`).

**Before (Current — Mac pattern `vs/cleanmymac.html:46-88, 100-102` & Win pattern `vs/ccleaner.html:11-13, 60-79, 105-106`):**
```html
<!-- Mac files (all 8) -->
      {
        "@type": "FAQPage",
        "mainEntity": [ ... "5.8 MB installer" ... ]
      },
...
  <link rel="stylesheet" href="/styles.css">
...
  <a href="/clean" class="btn btn-ghost text-sm">365+ Cache Guides</a>

<!-- Windows files (all 12) -->
  <link rel="preconnect" href="https://cdn.tailwindcss.com">
  <link rel="dns-prefetch" href="https://translate.google.com">
  <link rel="dns-prefetch" href="https://translate.googleapis.com">
...
  <script src="/vendor/tailwindcss-3.4.5.js"></script>
  <link rel="stylesheet" href="/style.css">
```

**After (Production Fix — All 20 Comparison Files):**
```html
<!-- Remove @type: "FAQPage" node from @graph on all 10 /vs/*.html files -->
<!-- Remove cdn.tailwindcss.com preconnect, translate.google* dns-prefetch, and /vendor/tailwindcss-3.4.5.js -->
  <link rel="stylesheet" href="/vendor/tailwind.min.css">
  <link rel="stylesheet" href="/style.css">
...
  <a href="/clean" class="btn btn-ghost text-sm">377 Cache Guides</a>
<!-- Update "5.8 MB" to "6.52 MB" across comparison descriptions/headers and keep vs/cleanmymac.html <title> <= 60 chars -->
```

---

### (d) Interactive Utility Tools & AI Attribution (`transactional-tools.ts`, `safe-to-delete.ts`, `pseo.ts`, `attribution.js`, `analytics.js`)

#### D1. Remove Deprecated `FAQPage` + Add `BreadcrumbList` & Fix Stale `367` / `5 MB` Claims on Tools
**Files:** [server/src/transactional-tools.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/transactional-tools.ts#L478-L585) & [server/src/safe-to-delete.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/safe-to-delete.ts#L260-L456)

**Before (Current — `transactional-tools.ts:478-488, 574, 584, 801`):**
```ts
      {
        "@type": "FAQPage",
        mainEntity: tool.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
...
        <a href="/clean">367 Folder Guides</a>
...
        ${escapeHtml(tool.heroBadge)} &bull; SSL.COM AUTHENTICODE SIGNED (5 MB)
```

**After (Production Fix):**
```ts
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://sweeprcleaner.com/" },
          { "@type": "ListItem", position: 2, name: "Tools", item: "https://sweeprcleaner.com/tools" },
          { "@type": "ListItem", position: 3, name: tool.shortName, item: canonicalUrl },
        ],
      },
...
        <a href="/clean">377 Folder Guides</a>
...
        ${escapeHtml(tool.heroBadge)} &bull; SSL.COM AUTHENTICODE SIGNED (6.52 MB)
```
*(In [safe-to-delete.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/safe-to-delete.ts#L260-L456), replace literal `367` at lines `260, 422, 425, 456` with dynamic `${totalRules}`.)*

#### D2. Pre-Render Default SSR Paths in PC Cache Calculator (`pseo.ts:1167`)
**Before (Current — `pseo.ts:1167`):**
```html
          <div id="bloatCalcPathsList" class="space-y-1.5 font-mono text-xs text-emerald-100 bg-black/40 p-3.5 rounded-lg border border-emerald-500/20 max-h-48 overflow-y-auto"></div>
```

**After (Production Fix — exposes default 4 checked gaming/AI workloads in initial Googlebot HTML):**
```html
          <div id="bloatCalcPathsList" class="space-y-1.5 font-mono text-xs text-emerald-100 bg-black/40 p-3.5 rounded-lg border border-emerald-500/20 max-h-48 overflow-y-auto">
            <div class="flex items-center justify-between gap-2 py-0.5 border-b border-emerald-500/10"><span>%LocalAppData%\NVIDIA\DXCache</span><span class="text-emerald-400 font-bold">NVIDIA &amp; GPU Shaders</span></div>
            <div class="flex items-center justify-between gap-2 py-0.5 border-b border-emerald-500/10"><span>%UserProfile%\.cache\huggingface\hub</span><span class="text-emerald-400 font-bold">ComfyUI &amp; HuggingFace</span></div>
            <div class="flex items-center justify-between gap-2 py-0.5 border-b border-emerald-500/10"><span>%UserProfile%\.ollama\models\blobs</span><span class="text-emerald-400 font-bold">Ollama &amp; LM Studio</span></div>
            <div class="flex items-center justify-between gap-2 py-0.5 border-b border-emerald-500/10"><span>%LocalAppData%\JetBrains</span><span class="text-emerald-400 font-bold">JetBrains &amp; Cursor</span></div>
          </div>
```

#### D3. Capture `#:~:text=` Text Fragments & Stripped AI Search Referrers
**Files:** [server/public/attribution.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/attribution.js#L68-L89) & [server/public/analytics.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L353-L390)

**Before (Current — `attribution.js:85-88`):**
```js
      referrer: document.referrer || '',
      landing_page: window.location.pathname,
      timestamp: new Date().toISOString()
    };
```

**After (Production Fix — reads `PerformanceNavigationTiming.name` before Chromium strips `#:~:text=` from `location.hash`):**
```js
      referrer: document.referrer || '',
      ai_source: (function (ref) {
        const r = String(ref || '').toLowerCase();
        if (!r) return '';
        if (r.includes('chatgpt.com') || r.includes('chat.openai.com')) return 'chatgpt';
        if (r.includes('perplexity.ai')) return 'perplexity';
        if (r.includes('claude.ai')) return 'claude';
        if (r.includes('gemini.google.com')) return 'gemini';
        if (r.includes('copilot.microsoft.com')) return 'copilot';
        return '';
      })(document.referrer),
      text_fragment: (function () {
        try {
          const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
          const rawUrl = (nav && nav.name) || window.location.href || '';
          const m = rawUrl.match(/#:~:text=([^&]+)/i);
          return m ? decodeURIComponent(m[1]).slice(0, 140) : '';
        } catch { return ''; }
      })(),
      landing_page: window.location.pathname,
      timestamp: new Date().toISOString()
    };
```
*(In [analytics.js](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/analytics.js#L384-L390), forward `text_fragment` and `ai_source` via `window.sweeprTrack('ai_overview_fragment', ...)` / `utm_source` enrichment when non-empty.)*

---

## Deliverable 3: Google Search Console Verification Checklist & Regex Filters

Run these exact checks in **Google Search Console** (`https://sweeprcleaner.com/`) after deploying fixes `[UNVERIFIED — CHECK IN CODEBASE/GSC]`:

1. **Page Indexing Report (`Indexing -> Pages`):**
   - Validate **`0` Submitted URLs marked 'noindex'**: confirm `sitemap.xml` returns `135` URLs (`94` guides + hubs + `20` comparisons + `10` tools) and `/download` is absent from `sitemap-cleanup.xml`.
   - Validate **`Duplicate without user-selected canonical` & `Alternate page with proper canonical tag`**: inspect URL parameter filters below to verify `?currency=` / `?country=` URLs drop out via `X-Robots-Tag: noindex, follow`.
   - Validate **`Indexed, though blocked by robots.txt`**: monitor `/download?platform=*` (keep `Disallow: /download?` paired with `X-Robots-Tag: noindex, nofollow` + `rel="nofollow"`).
2. **Enhancements & Rich Results (`Shopping -> Product snippets` / `Software`):**
   - Inspect `/` and `/pricing` in **URL Inspection -> Live Test** to confirm zero JSON-LD parse errors, `Offer` + `UnitPriceSpecification` (`StrikethroughPrice`) detection, and **0** `FAQPage` / `HowTo` items emitted.
3. **Performance Report Custom RE2 Regex Filters:**
   - **Programmatic Folder Guides (`/clean/*`):** `^https://sweeprcleaner\.com/clean/(app|folder)/`
   - **Competitor Comparisons & Alternatives:** `^https://sweeprcleaner\.com/(vs|alternatives)/`
   - **Interactive Utility Tools & Studies:** `^https://sweeprcleaner\.com/(safe-to-delete|tools(/.*)?|bloat-watch(/.*)?|state-of-windows-storage)$`
   - **Parameter & Currency Leak Watch:** `\?(.*&)?(currency|country|plan|stream|platform)=`
   - **AI Overview / Question Query Slice (Queries filter):** `^(can i delete|is it safe to delete|how to clean|what is|does deleting) `

---

## Deliverable 4: Production-Ready Code Artifacts

### Artifact 1: Hardened `server/public/robots.txt`
```txt
User-agent: *
Allow: /
Disallow: /dashboard
Disallow: /admin
Disallow: /crm
Disallow: /checkout/
Disallow: /order
Disallow: /login
Disallow: /download?
Disallow: /download/
Disallow: /*?*currency=
Disallow: /*?*country=
Disallow: /share/
Disallow: /ios-app
Disallow: /r/
Disallow: /api/
Disallow: /dev/

# Explicitly permit AI Search and Answer Engines for citations (AI Overviews / GEO)
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: Applebot-Extended
Allow: /

Sitemap: https://sweeprcleaner.com/sitemap.xml
```

### Artifact 2: Dynamic `/sitemap.xml` & `/sitemap-cleanup.xml` Route Logic (`server/src/app.ts`)
```ts
  app.get("/sitemap.xml", (c) => {
    const file = "./public/sitemap.xml";
    if (!existsSync(file)) return c.notFound();
    const cleanDataMtime = (() => {
      try {
        return new Date(statSync("./src/data/clean-items.json").mtimeMs).toISOString().slice(0, 10);
      } catch {
        return "2026-11-18";
      }
    })();
    let xml = readFileSync(file, "utf-8");
    xml = xml.replace(/<url>[\s\S]*?<loc>([^<]+)<\/loc>[\s\S]*?<\/url>\s*/gi, (block, loc) => {
      const m = String(loc || "").match(/\/clean\/[^/]+\/([a-z0-9-]+)$/i);
      if (m && isPseoSlugNoindexed(m[1])) {
        return "";
      }
      if (m) {
        return block.replace(/<lastmod>[^<]+<\/lastmod>/i, `<lastmod>${cleanDataMtime}</lastmod>`);
      }
      return block;
    });
    c.header("Content-Type", "application/xml; charset=utf-8");
    c.header("Cache-Control", "public, max-age=3600, stale-while-revalidate=86400");
    return c.body(xml);
  });

  app.get("/sitemap-cleanup.xml", (c) => {
    const file = "./public/sitemap-cleanup.xml";
    if (!existsSync(file)) return c.notFound();
    const cleanedXml = readFileSync(file, "utf-8").replace(
      /<url>\s*<loc>https:\/\/sweeprcleaner\.com\/download<\/loc>[\s\S]*?<\/url>\s*/gi,
      ""
    );
    c.header("Content-Type", "application/xml; charset=utf-8");
    c.header("X-Robots-Tag", "noindex");
    return c.body(cleanedXml);
  });
```

### Artifact 3: Validated, Zero-Deprecated JSON-LD Templates (Self-Linted)

#### 3A. Commercial Core (`/` `SoftwareApplication` with `UnitPriceSpecification` `StrikethroughPrice` — GBP Default)
```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "SWEEPR Cleaner",
  "operatingSystem": "Windows 10, Windows 11, macOS, Android, iOS",
  "applicationCategory": "UtilitiesApplication",
  "url": "https://sweeprcleaner.com/",
  "downloadUrl": "https://sweeprcleaner.com/download",
  "softwareVersion": "0.1.0",
  "fileSize": "6.52MB",
  "offers": [
    {
      "@type": "Offer",
      "name": "SWEEPR Cleaner Pro — Annual Plan (Save 58%)",
      "price": "49.99",
      "priceCurrency": "GBP",
      "priceValidUntil": "2027-12-31",
      "availability": "https://schema.org/InStock",
      "url": "https://sweeprcleaner.com/order?plan=annual",
      "priceSpecification": [
        {
          "@type": "UnitPriceSpecification",
          "price": "49.99",
          "priceCurrency": "GBP",
          "priceType": "https://schema.org/SalePrice"
        },
        {
          "@type": "UnitPriceSpecification",
          "price": "119.88",
          "priceCurrency": "GBP",
          "priceType": "https://schema.org/StrikethroughPrice"
        }
      ]
    },
    {
      "@type": "Offer",
      "name": "SWEEPR Cleaner Pro — 6-Month Plan (Save 35%)",
      "price": "38.99",
      "priceCurrency": "GBP",
      "priceValidUntil": "2027-12-31",
      "availability": "https://schema.org/InStock",
      "url": "https://sweeprcleaner.com/order?plan=six_month",
      "priceSpecification": [
        {
          "@type": "UnitPriceSpecification",
          "price": "38.99",
          "priceCurrency": "GBP",
          "priceType": "https://schema.org/SalePrice"
        },
        {
          "@type": "UnitPriceSpecification",
          "price": "59.94",
          "priceCurrency": "GBP",
          "priceType": "https://schema.org/StrikethroughPrice"
        }
      ]
    },
    {
      "@type": "Offer",
      "name": "SWEEPR Cleaner Pro — Monthly Plan",
      "price": "9.99",
      "priceCurrency": "GBP",
      "priceValidUntil": "2027-12-31",
      "availability": "https://schema.org/InStock",
      "url": "https://sweeprcleaner.com/order?plan=monthly"
    }
  ]
}
```
*(USD variant matching `$64.99/yr` vs `$143.88/yr` list price from `FALLBACK_PRICING.usd` in [index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L1666): replace GBP amounts with `"price": "64.99"`, `"priceCurrency": "USD"`, `"StrikethroughPrice": "143.88"`.)*

#### 3B. Folder Guide (`TechArticle` + `BreadcrumbList` + `Organization` — Zero `HowTo` / `FAQPage`)
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TechArticle",
      "@id": "https://sweeprcleaner.com/clean/app/steam-depotcache#article",
      "headline": "Can I Delete Steam depotcache? Yes (Save 2–25 GB) | SWEEPR",
      "description": "Can I delete C:\\Program Files (x86)\\Steam\\depotcache? YES (2–25 GB). Zero save files or active logins lost. Manual steps + 1-click free 6.52 MB Sweepr scan.",
      "proficiencyLevel": "Beginner",
      "datePublished": "2026-11-01",
      "dateModified": "2026-11-18",
      "author": {
        "@type": "Person",
        "name": "Benjamin Cook",
        "jobTitle": "Founder & Systems Engineer",
        "url": "https://github.com/BenCook1996"
      },
      "publisher": {
        "@id": "https://sweeprcleaner.com/#organization"
      },
      "mainEntityOfPage": "https://sweeprcleaner.com/clean/app/steam-depotcache"
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://sweeprcleaner.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Storage & Cache Directory",
          "item": "https://sweeprcleaner.com/clean"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Steam Download & Depot Cache (depotcache)",
          "item": "https://sweeprcleaner.com/clean/app/steam-depotcache"
        }
      ]
    },
    {
      "@type": "Organization",
      "@id": "https://sweeprcleaner.com/#organization",
      "name": "SWEEPR Cleaner",
      "url": "https://sweeprcleaner.com",
      "logo": "https://sweeprcleaner.com/logo-mint-glass.svg",
      "sameAs": [
        "https://github.com/BenCook1996/sweepr-desktop",
        "https://alternativeto.net/software/sweeprcleaner/",
        "https://www.softpedia.com/get/Tweak/System-Tweak/SWEEPR-Cleaner.shtml",
        "https://community.chocolatey.org/packages/sweepr-cleaner/0.1.0"
      ]
    }
  ]
}
```

#### 3C. Interactive Utility Tool (`WebApplication` + `BreadcrumbList` — Zero `FAQPage`)
```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://sweeprcleaner.com/tools/discord-cache-cleaner#webapp",
      "name": "SWEEPR Free Discord Cache Cleaner & Safety Checker",
      "url": "https://sweeprcleaner.com/tools/discord-cache-cleaner",
      "applicationCategory": "UtilitiesApplication",
      "operatingSystem": "Windows 11, Windows 10",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "GBP",
        "availability": "https://schema.org/InStock"
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://sweeprcleaner.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Tools",
          "item": "https://sweeprcleaner.com/tools"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Discord Cache Cleaner",
          "item": "https://sweeprcleaner.com/tools/discord-cache-cleaner"
        }
      ]
    }
  ]
}
```

### Artifact 4: AI-Overview-Ready Content Template (`renderPseoPage`)
```html
<header class="mb-8">
  <div class="flex flex-wrap items-center gap-2 text-xs font-bold text-emerald-600 uppercase tracking-wider">
    <a href="/clean" class="hover:underline">&larr; Clean Directory</a>
    <span class="text-gray-300">/</span>
    <a href="/clean#silo-{{clusterId}}" class="hover:underline">{{clusterBadge}}</a>
  </div>

  <h1 class="text-3xl md:text-4xl font-black text-gray-900 mt-2 mb-3">
    Can You Safely Delete {{itemName}} on Windows 11?
  </h1>

  <!-- 40–60 Word Self-Contained Direct Verdict Block + Click-Through Interactive Hook -->
  <p id="ai-direct-verdict" class="text-base text-gray-800 font-medium leading-relaxed bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 mb-4">
    {{verdictPrefix}} Deleting <strong>{{itemName}}</strong> at <code>{{itemPath}}</code> safely clears <strong>{{avgSpace}}</strong> of temporary files without affecting personal documents, saved logins, or game progress. {{whatHappensOneSentence}} Check your exact path live in our <a href="#sweepr-inline-checker-widget" class="text-emerald-800 underline font-bold">Instant Folder Path Verifier</a> below before deleting.
  </p>

  <div class="flex flex-wrap items-center gap-3 text-xs text-gray-600">
    <span class="px-3 py-1 rounded-full font-bold bg-emerald-100 text-emerald-800">{{safetyBadge}}</span>
    <span>Typical Space Reclaimed: <strong>{{avgSpace}}</strong></span>
    <span>Updated <time datetime="{{dateModifiedIso}}">{{dateModifiedHuman}}</time> · Audited on Windows 11 24H2 by <a href="https://github.com/BenCook1996" rel="author" class="underline font-semibold text-gray-800">Benjamin Cook</a></span>
  </div>
</header>
```

---

## Verification Plan (Upon Approval to Execute Edits)

1. Run JSON-LD lint script across all rendered routes (`/` , `/pricing`, `/vs/*`, `/alternatives/*`, `/clean/*`, `/tools/*`, `/safe-to-delete`) verifying `JSON.parse()` passes `100%` and **zero** `FAQPage` / `HowTo` nodes exist in production HTML.
2. Run comparison link & asset check confirming `0` occurrences of `/styles.css`, `/vendor/tailwindcss-3.4.5.js`, `cdn.tailwindcss.com`, `translate.google`, `365+`, `~14 MB`, `5.8 MB`, or `5 MB`.
3. Verify HTTP headers in-process: `X-Robots-Tag: noindex, follow` on `/?currency=usd`, `/pricing?currency=usd`, and `/vs/ccleaner?currency=usd`; public `CDN-Cache-Control` restored on `/safe-to-delete`, `/tools/pc-cache-calculator`, and `/tools/discord-cache-cleaner`.
4. Run the full server test suite (`npm test` inside `server/`) including updated `challenger-m2-rendering-stress.test.ts` and `e2e-seo-hygiene.test.ts`.
