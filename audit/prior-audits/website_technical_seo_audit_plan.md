# Website Technical SEO Audit & Implementation Plan

> [!IMPORTANT]
> **Zero Visual or Functional Impact Guarantee:** Every recommendation in this plan operates strictly at the `<head>` metadata, JSON-LD structured data, HTTP header/routing, XML sitemap, and invisible semantic HTML layer. The visual design, layout, copy, and interactive functionality of the website will remain **100% unchanged**.

---

## Executive Summary: Current Technical SEO Health

An end-to-end audit of all static pages in `server/public/`, programmatic SEO routes in [`pseo.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts), server routing in [`app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts), and the built-in crawler rules in [`audit.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/audit.ts) uncovered **7 high-impact technical SEO gaps**:

| # | Audit Category | Current Issue Found | SEO Impact |
| :--- | :--- | :--- | :--- |
| **1** | **Missing Meta Descriptions & Canonicals** | **6 pages** ([`support.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/support.html), [`privacy.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/privacy.html), [`terms.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/terms.html), [`refund.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/refund.html), [`order.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html), [`login.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/login.html)) have **no `<meta name="description">`** and **no `<link rel="canonical">`**. | Search engines auto-generate weak snippets and cannot consolidate duplicate URL parameters (e.g., `?plan=annual`, `?ref=...`). |
| **2** | **SERP Truncation (`<title>` & `<meta description>` Lengths)** | Primary landing pages ([`index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html), [`pricing.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html), [`vs/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/vs/ccleaner.html), [`alternatives/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/alternatives/ccleaner.html), and all 8 `/clean/*` guides in [`pseo.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts)) exceed the **60-character title limit** (62–92 chars) and **160-character description limit** (168–215 chars). | Google truncates titles and descriptions mid-sentence in search results, reducing click-through rate (CTR) and triggering warnings in [`audit.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/audit.ts#L258-L270). |
| **3** | **Broken Social Preview Image (`404 Not Found`)** | Every page with Open Graph / Twitter tags points to `https://sweeprcleaner.com/og-image.png`, **which does not exist** in `server/public/`. | Shared links on X/Twitter, Reddit, Discord, Slack, and Facebook display a broken/blank image preview. |
| **4** | **Missing JSON-LD Structured Data (Rich Snippets)** | [`pricing.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html), [`alternatives/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/alternatives/ccleaner.html), `/clean` ([`pseo.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts)), [`support.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/support.html), [`refund.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/refund.html), [`privacy.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/privacy.html), and [`terms.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/terms.html) have **zero JSON-LD schema**; [`index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html) lacks `Organization` and `WebSite` schema; all subpages lack `BreadcrumbList` schema. | Misses Google Rich Results (FAQ dropdowns, Pricing/Offer snippets, Ranked ItemLists, Breadcrumb trails in SERPs, and AI Search entity citations). |
| **5** | **Missing `noindex` on Portal, Admin & Checkout Pages** | [`login.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/login.html), [`dashboard.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/dashboard.html), [`crm/index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html), and [`order.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html) have no `<meta name="robots">` tag. | Utility/checkout/portal pages can be indexed via external links, wasting crawl budget and competing with `/pricing`. |
| **6** | **Sitemap, `.html` Duplicate URLs & Bot Redirects** | [`sitemap.xml`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/sitemap.xml) includes `/download` (which serves a binary `.exe` installer), static `.html` paths (`/pricing.html`, `/vs/ccleaner.html`, etc.) serve duplicate content alongside clean URLs (`/pricing`, `/vs/ccleaner`), and `handleHomeRoute` in [`app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L343-L355) doesn't exempt search bots from the `sweepr_visited_order` 302 redirect. | Binary URLs in sitemaps trigger Google Search Console indexing errors; `.html` URLs split link equity. |
| **7** | **Skipped Heading Levels & Missing Resource Hints** | [`index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html) has **zero `<h2>` tags** (jumps straight from `<h1>` to `<h3>`), [`pricing.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html#L461) jumps from `<h2>` to `<h4>` in FAQs, and `/clean` pages lack favicon and font `<link rel="preconnect">` tags. | Hurts semantic document outline parsing and adds avoidable DNS/TLS latency. |

---

## Detailed 6-Phase Implementation Plan

### Phase 1: Title & Meta Description Optimization (100% SERP-Compliant)
We will optimize `<title>` tags to **50–60 characters** (primary keyword front-loaded) and `<meta name="description">` tags to **145–158 characters** (with a clear value proposition and call-to-action) across every page so zero truncation occurs in Google SERPs and the internal [`audit.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/audit.ts) scorer gives 100/100 on metadata:

| Page / Template | File | Proposed `<title>` (Length) | Proposed `<meta name="description">` (Length) |
| :--- | :--- | :--- | :--- |
| **Homepage (`/`)** | [`index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html) | `SWEEPR Cleaner — Fast, Safe PC Cleaner & Speed Booster` **(54 chars)** | `Free up gigabytes of wasted space, remove stubborn apps, and speed up a slow PC in 60 seconds. Tiny <15MB download, 7-day undo, and zero popups. Try it free.` **(158 chars)** |
| **Pricing (`/pricing`)** | [`pricing.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html) | `SWEEPR Cleaner Pro Pricing & Plans — All-in-One PC Care` **(55 chars)** | `Compare SWEEPR Cleaner Pro plans. Save 58% on the Annual Plan (£4.16/mo billed £49.99/yr). Covers up to 3 PCs with a 14-day money-back guarantee.` **(146 chars)** |
| **VS CCleaner (`/vs/ccleaner`)** | [`vs/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/vs/ccleaner.html) | `SWEEPR Cleaner vs CCleaner (2026): Honest PC Comparison` **(55 chars)** | `SWEEPR Cleaner vs CCleaner compared side-by-side on scan speed, background slowdowns, privacy, and price. See why Windows users are switching in 2026.` **(151 chars)** |
| **Alternatives (`/alternatives/ccleaner`)** | [`alternatives/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/alternatives/ccleaner.html) | `5 Best CCleaner Alternatives in 2026 (No Ads or Bloat)` **(54 chars)** | `Tired of CCleaner popups and background slowdowns? Compare the 5 best lightweight PC cleaners for Windows 10 & 11 in 2026, ranked by speed and safety.` **(151 chars)** |
| **Clean Directory (`/clean`)** | [`pseo.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts) | `Windows Cache & Storage Cleanup Directory | SWEEPR Cleaner` **(58 chars)** | `Wondering what is filling up your hard drive? Browse verified guides to safely cleaning hidden Windows folders, app caches, and temp files in minutes.` **(151 chars)** |
| **Clean Guides (`/clean/:cat/:slug`)** | [`pseo.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts) | Dynamic length-aware template (<= 60 chars): `Clean ${shortName} Safely — Guide | SWEEPR Cleaner` **(50–59 chars)** | Dynamic length-aware template (<= 158 chars): `How to clean ${item.name} (${item.path}) and reclaim ${item.avgSpace}. Check safety details and step-by-step instructions.` **(125–156 chars)** |
| **Support (`/support`)** | [`support.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/support.html) | `Support, Help Center & Contact | SWEEPR Cleaner` **(47 chars)** | `Need help with SWEEPR Cleaner? Find quick answers for installing, activating your Pro license, undoing a cleanup, or contacting our 24/7 support team.` **(151 chars)** |
| **Refund Policy (`/refund`)** | [`refund.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/refund.html) | `14-Day Refund & Cancellation Policy | SWEEPR Cleaner` **(52 chars)** | `Read SWEEPR Cleaner's 14-day no-quibble money-back guarantee and 1-click subscription cancellation policy. Simple, transparent billing with zero hassle.` **(153 chars)** |
| **Privacy Policy (`/privacy`)** | [`privacy.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/privacy.html) | `Privacy Policy & Data Protection | SWEEPR Cleaner` **(49 chars)** | `Learn how SWEEPR Cleaner protects your privacy. All file scans happen locally on your device—we never upload, inspect, or sell your personal files.` **(148 chars)** |
| **Terms of Service (`/terms`)** | [`terms.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/terms.html) | `Terms of Service & License Agreement | SWEEPR Cleaner` **(53 chars)** | `Read the Terms of Service and End-User License Agreement (EULA) for SWEEPR Cleaner desktop and mobile software, subscriptions, and 3-PC licensing.` **(147 chars)** |
| **Order / Checkout (`/order`)** | [`order.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html) | `Complete Your SWEEPR Cleaner Pro Order — Official Checkout` **(58 chars)** | `Activate SWEEPR Cleaner Pro across up to 3 PCs. Instant license activation, 256-bit encrypted Stripe checkout, and a 14-day money-back guarantee.` **(146 chars)** |
| **Customer Login (`/login`)** | [`login.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/login.html) | `Customer Portal Sign In | SWEEPR Cleaner` **(40 chars)** | `Sign in to your SWEEPR Cleaner Customer Portal with a one-time email code to manage your subscription, download installers, or update billing.` **(143 chars)** |

---

### Phase 2: Canonical URLs, Robots Directives & Social Graph (`og:*` / `twitter:*`)
1. **Fix Broken Social Image (`og-image.png`)**:
   - Create `server/public/og-image.png` (copied from `server/public/screenshot.png`) so that every existing and new `https://sweeprcleaner.com/og-image.png` reference resolves with `HTTP 200 OK`.
2. **Add Missing `<link rel="canonical">` Tags**:
   - Add self-referencing canonical URLs to [`support.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/support.html) (`/support`), [`refund.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/refund.html) (`/refund`), [`privacy.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/privacy.html) (`/privacy`), [`terms.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/terms.html) (`/terms`), [`order.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html) (`/order`), and [`login.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/login.html) (`/login`).
3. **Add `<meta name="robots">` Directives**:
   - **Indexable Public Pages** (`/`, `/pricing`, `/vs/ccleaner`, `/alternatives/ccleaner`, `/clean`, `/clean/:category/:slug`, `/support`, `/refund`, `/privacy`, `/terms`):
     `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">`
   - **Checkout Page** ([`order.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/order.html)):
     `<meta name="robots" content="noindex, follow">` (prevents `/order`, `/order?plan=...`, and `/checkout` from competing with `/pricing` in organic search while allowing link discovery).
   - **Private / Auth / Admin Portals** ([`login.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/login.html), [`dashboard.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/dashboard.html), [`crm/index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html)):
     `<meta name="robots" content="noindex, nofollow">`
4. **Complete Open Graph & Twitter Card Metadata Across All Public Pages**:
   - Standardize `og:type`, `og:site_name` (`SWEEPR Cleaner`), `og:locale` (`en_GB`), `og:url`, `og:title`, `og:description`, `og:image`, `og:image:alt`, `twitter:card` (`summary_large_image`), `twitter:url`, `twitter:title`, `twitter:description`, and `twitter:image` across [`index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html), [`pricing.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html), [`vs/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/vs/ccleaner.html), [`alternatives/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/alternatives/ccleaner.html), [`pseo.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts) (both `/clean` and `/clean/:category/:slug`), [`support.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/support.html), [`refund.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/refund.html), [`privacy.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/privacy.html), and [`terms.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/terms.html).
5. **Add Missing Favicon Links on Comparison & pSEO Pages**:
   - Add the standard `<link rel="icon" ...>` set to [`vs/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/vs/ccleaner.html), [`alternatives/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/alternatives/ccleaner.html), and [`pseo.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts).

---

### Phase 3: JSON-LD Structured Data (Rich Snippets & Entity Graph)
We will add valid, schema.org-compliant `<script type="application/ld+json">` blocks to every indexable page:

```mermaid
flowchart LR
  subgraph Sitewide["Core Entity Graph (index.html)"]
    Org["Organization (SWEEPR Cleaner Inc.)"]
    Web["WebSite (sweeprcleaner.com)"]
    App["SoftwareApplication (SWEEPR Cleaner)"]
    HomeFAQ["FAQPage"]
  end
  subgraph Subpages["Page-Specific Rich Schemas"]
    Pricing["/pricing: SoftwareApplication + AggregateOffer + FAQPage + BreadcrumbList"]
    VS["/vs/ccleaner: Article + FAQPage + BreadcrumbList"]
    Alt["/alternatives/ccleaner: Article + ItemList (5 Apps) + BreadcrumbList"]
    CleanDir["/clean: CollectionPage + ItemList (8 Guides) + BreadcrumbList"]
    CleanItem["/clean/:cat/:slug: HowTo + FAQPage + BreadcrumbList"]
    Support["/support: ContactPage + FAQPage + BreadcrumbList"]
    Legal["/refund, /privacy, /terms: WebPage + BreadcrumbList"]
  end
  Org --> Web
  Org --> App
  Web --> Subpages
```

- **[`index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html)**: Expand `@graph` with `Organization` (name, url, logo `https://sweeprcleaner.com/logo-emerald.svg`, support email `support@sweeprcleaner.com`) and `WebSite` alongside the existing `SoftwareApplication` and `FAQPage`.
- **[`pricing.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html)**: Add `@graph` with `SoftwareApplication` (including `AggregateOffer` covering Annual £49.99, 6-Month £38.99, and Monthly £9.99 plans), `FAQPage` (matching the 4 visible FAQ cards on the page), and `BreadcrumbList` (`Home` → `Pricing`).
- **[`vs/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/vs/ccleaner.html)**: Add `BreadcrumbList` (`Home` → `SWEEPR Cleaner vs CCleaner`) to the existing `Article` + `FAQPage` `@graph`.
- **[`alternatives/ccleaner.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/alternatives/ccleaner.html)**: Add `@graph` with `Article`, `ItemList` (the 5 ranked PC cleaners on the page), and `BreadcrumbList` (`Home` → `CCleaner Alternatives`).
- **[`pseo.ts` (`/clean`)](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts)**: Add `@graph` with `CollectionPage`, `ItemList` (dynamically generated from `cleanItems`), and `BreadcrumbList` (`Home` → `Storage & Cache Directory`).
- **[`pseo.ts` (`/clean/:category/:slug`)](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts)**: Add `BreadcrumbList` (`Home` → `Storage & Cache Directory` → `${item.name}`) to the existing `HowTo` + `FAQPage` `@graph`.
- **[`support.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/support.html)**: Add `@graph` with `ContactPage`, `FAQPage` (matching the 3 visible troubleshooting guides), and `BreadcrumbList`.
- **[`refund.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/refund.html), [`privacy.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/privacy.html), [`terms.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/terms.html)**: Add `@graph` with `WebPage` and `BreadcrumbList`.

---

### Phase 4: Crawlability, `sitemap.xml`, `robots.txt` & Server Routing ([`app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts))
1. **Clean up [`sitemap.xml`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/sitemap.xml)**:
   - Remove `<loc>https://sweeprcleaner.com/download</loc>` from `sitemap.xml` (since `/download` streams the binary `SWEEPRCleaner.exe` file rather than an indexable HTML landing page) and update `<lastmod>` dates to `2026-10-20`.
   - Add `X-Robots-Tag: noindex` header on the `/download` route in [`app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L464) so binary downloads or OS-picker fallbacks are never indexed as thin HTML pages.
2. **Update [`robots.txt`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/robots.txt)**:
   - Add `Disallow: /login` and `Disallow: /r/` alongside existing `/dashboard`, `/admin`, `/crm`, `/checkout/`, `/api/`, `/dev/` rules so crawlers don't waste budget on OTP login or referral redirect endpoints.
3. **Protect Search & AI Bots from Homepage Cookie Redirect in [`app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L343-L355)**:
   - Ensure `handleHomeRoute` checks `!detectBot(c.req.header("user-agent"))` before performing the `sweepr_visited_order` 302 redirect to `/order`, guaranteeing crawlers always receive `200 OK` on `/`.
4. **301 Redirect `.html` Suffixes on Public Marketing Pages**:
   - In [`app.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts), redirect `/index.html` → `/`, `/pricing.html` → `/pricing`, `/support.html` → `/support`, `/privacy.html` → `/privacy`, `/terms.html` → `/terms`, `/refund.html` → `/refund`, `/vs/:competitor.html` → `/vs/:competitor`, and `/alternatives/:competitor.html` → `/alternatives/:competitor` with `301 Moved Permanently` so `.html` URLs cannot create duplicate pages in search indexes.

---

### Phase 5: Invisible Semantic HTML & Resource Hints
1. **Fix Heading Hierarchy (`H1 → H2 → H3`) Without Visual Change**:
   - **[`index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L293)**: Add `<h2 class="sr-only">Everything You Need to Clean, Speed Up, and Protect Your PC</h2>` inside `<section id="purchase">` right above the five `<h3>` feature cards so the homepage has a valid `H1 → H2 → H3` hierarchy while looking 100% identical on screen.
   - **[`pricing.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html#L461-L482)**: Change the four FAQ question tags from `<h4 class="font-bold text-gray-900 mb-2">` to `<h3 class="font-bold text-gray-900 mb-2">` under `<h2>Frequently Asked Questions</h2>`. Because Tailwind resets heading sizes and applies `font-bold text-gray-900 mb-2`, the visual appearance is **pixel-for-pixel identical**, while fixing the skipped heading level (`H2 → H3`).
2. **Add `<link rel="preconnect">` Resource Hints**:
   - Add `<link rel="preconnect" href="https://fonts.googleapis.com">`, `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`, and `<link rel="preconnect" href="https://cdn.tailwindcss.com">` to `<head>` across public pages to speed up font and CSS connection times (Core Web Vitals FCP/LCP).

---

### Phase 6: Automated Verification
After applying these changes, we will run the server test suite and execute the in-process [`runSiteAudit`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/audit.ts) crawler against all routes to verify **0 errors, 0 metadata warnings, and a 95–100/100 Technical SEO health score**.
