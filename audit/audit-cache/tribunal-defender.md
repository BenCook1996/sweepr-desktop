# Phase 4B — Tribunal Defender Dossier (`CONF-01` through `CONF-14`)

- **Role:** Tribunal Defender (SEO Ranking Protection, GSC Striking-Distance CTR Tests, PageRank Conservation, CRM Revenue/Attribution Integrity & Automated CI Regression Gates)
- **Generated:** 2026-12-03T07:05:00Z
- **Authoritative Sources Verified (Read-Only):**
  - `.audit-cache/systemic-summary.md` (`CONF-01`–`CONF-14`)
  - `.audit-cache/protected-registry.json` (`SEO-01`–`SEO-10`, `CRM-01`–`CRM-07`)
  - `SEO_CHANGELOG.md`, `TECHNICAL_SEO_AUDIT_LOG.md`, `SECURITY_AUDIT_LOG.md`, commit `9ce200b`
  - Locked CI Test Suites: `server/test/seo.test.ts`, `server/test/e2e-seo-hygiene.test.ts`, `server/test/editorial-redesign-audit.test.ts`, `server/test/m1-pricing-skus.test.ts`, `server/test/e2e-competitive-remediation.test.ts`, `server/test/e2e-p2-p3-acceptance.test.ts`, `server/test/e2e-crm-changelog.test.ts`, `server/test/adversarial-crm-changelog.test.ts`, `server/test/crm.test.ts`, `server/test/e2e-p0-verification.test.ts`, `server/test/challenger-m1-empirical-stress.test.ts`, `server/test/challenger-m6-1-empirical-stress.test.ts`, `server/test/challenger-m6-3-empirical-gate.test.ts`, `server/test/tier5-p0-adversarial.test.ts`.
- **Non-Destructive Status:** Zero existing website source files, tests, or `.audit-cache/pages/*.md` files modified.

---

## Executive Summary Table (Defender Stance Across `CONF-01`–`CONF-14`)

| Conflict | Protected ID | Defender Stance | Primary CI Suites & Changelogs at Risk | Core Non-Negotiable Invariant |
| :--- | :--- | :--- | :--- | :--- |
| **CONF-01** | `SEO-01` | **Reject Naive Edit / Approve Only with Coordinated Test Update** | `e2e-seo-hygiene.test.ts:76-82`, `editorial-redesign-audit.test.ts:143-164`, `challenger-m1-empirical-stress.test.ts:231,279`, `challenger-m6-1-empirical-stress.test.ts:69,73,159`, `challenger-m6-3-empirical-gate.test.ts:76-82,94,133,183` | Adding `/trust` changes `101` -> `102` URLs; must update static+dynamic sitemaps 1:1 AND all 5 `101`-URL test suites together (never drop a curated guide to keep `101`). |
| **CONF-02** | `SEO-03` | **Approve with Dual-Key Alias Guardrail** | `e2e-seo-hygiene.test.ts:378,403-521`, `seo.test.ts:645-675`, `TECHNICAL_SEO_AUDIT_LOG.md:1293-1307,1659-1676` | Never delete old keys if referenced by cooldown/test helpers; alias or map target slugs while guaranteeing `seo.test.ts:653-674` 100% title/description uniqueness & length bounds `[30..115]` / `[70..160]`. |
| **CONF-03** | `SEO-04` | **Approve with `>= 4` Inbound Link & `nofollow` Parity Guardrail** | `editorial-redesign-audit.test.ts:218-320` (`L266-270`, `L309-319`), `SEO_CHANGELOG.md:91` | Every `/order` and `/download?...` link MUST keep `rel="nofollow"`; clean `/download` MUST omit `rel="nofollow"`; trimming links MUST keep all 69 curated guides at `>= 4` inbound links. |
| **CONF-04** | `SEO-05` | **Approve with `/trust` Indexability & `/download` Canonical Guardrail** | `seo.test.ts:638-643,714-720`, `e2e-seo-hygiene.test.ts:255-292,535-545`, `challenger-m1-empirical-stress.test.ts:289-320`, `e2e-competitive-remediation.test.ts:1447-1456` | `/trust` and EN core routes MUST remain indexable; `/download?platform=picker` MUST keep canonical `/download` & `noindex, nofollow`; `/checkout/*`, `/dashboard`, `/delete-account`, `/ios-app`, `/order` MUST align HTTP+meta `noindex, nofollow`. |
| **CONF-05** | `SEO-06` | **Approve with Middleware Ordering & Zero `301->noindex` Guardrail** | `seo.test.ts:593-612,641-643`, `e2e-seo-hygiene.test.ts:294-301,523-533,580-666`, `editorial-redesign-audit.test.ts:322-353`, `e2e-p2-p3-acceptance.test.ts:1560-1623` | `app.notFound` MUST run strictly after all 301 routes (`.html`, `/month|/mo|/year|/yr`, `/tools/:slug`, `/bloat-watch/*`, `/cdn-cgi/l/email-protection`), keep `/api/*` JSON 404, and never create `301 -> noindex`. |
| **CONF-06** | `SEO-07` | **Approve with `<!--email_off-->` & Shell Token Guardrail** | `editorial-redesign-audit.test.ts:166-216` (`L193-214`), `e2e-p2-p3-acceptance.test.ts:1037-1054` | Preserve `.site-header`, `/sweepr-editorial.css`, `<!--email_off-->support@sweeprcleaner.com<!--/email_off-->`, `/support` form IDs, UK address, `/about` link, and zero forbidden emojis/legacy tokens. |
| **CONF-07** | `SEO-08` | **Approve with `"14-day /refund"` Regex & M1 Scope Guardrail** | `e2e-p2-p3-acceptance.test.ts:1352-1440,1765-1775`, `e2e-competitive-remediation.test.ts:261-315,788-810,1283-1303` | Phrasing in `llms.txt` / `llms-full.txt` MUST satisfy `/14[- ]day[\s\S]*\/refund/i` (`L1439`) while strictly scoping `14-day` to Monthly (`30-day` on Annual/Solo/6-Mo/Lifetime). |
| **CONF-08** | `SEO-08` | **Approve with Exact Schema & `ItemList` Parity Guardrail** | `editorial-redesign-audit.test.ts:369-371,477-500`, `e2e-p2-p3-acceptance.test.ts:1222-1348,1635-1680` | `/alternatives/*` `ItemList` names MUST `deepEqual` the 5 `<h3 class="ed-h3">` titles; `/safe-to-delete` `BreadcrumbList` pos 2 = `"Tools"`; `SoftwareApplication` keeps `$0/£0` Free offer & zero `ReturnByMail`/`OfferShippingDetails`; 410 keeps `noindex, nofollow`. |
| **CONF-09** | `SEO-09` | **Approve with Full Token-Preservation Guardrail** | `editorial-redesign-audit.test.ts:404-502`, `e2e-p2-p3-acceptance.test.ts:954-960,1000-1007,1154-1171`, `tier5-p0-adversarial.test.ts:1147-1155` | Moving `Safari web companion / TestFlight beta` out of `.ed-status-safe` pill MUST retain exact qualified string in body/table (zero unqualified `iOS`); trimming walls MUST preserve all locked Mac/Windows differentiator strings in body/drawers. |
| **CONF-10** | `SEO-10` | **Reject Naive Deletion / Approve In-Place Fix or Co-Retire Tests** | `e2e-p2-p3-acceptance.test.ts:14,1211-1214,1245-1248,1340-1347,1610-1623`, `server/src/seo/keywords.ts:12`, `e2e-seo-hygiene.test.ts:15,117-123` | Deleting `TRANSACTIONAL_TOOLS` / `renderTransactionalToolPage` breaks TypeScript build (`keywords.ts:12`) and 3+ test suites. Must keep `RETIRED_TOOL_REDIRECTS` + update dead renderer in-place OR co-update tests & `keywords.ts`. |
| **CONF-11** | `CRM-01` | **Approve Consent Gate Only with Session-Memory + URL + IP-Fallback Continuity** | `attribution.js:8-66,135-158,205-218`, `app.ts:2743,2772,2816,2890`, `analytics.js:117,568,824`, `seo.test.ts:1064-1191` | Blocking 90-day cookies pre-consent in UK/EEA MUST NOT break `window.sweeprAttribution.getPayload()`, `?ref=` link rewriting, `POST /api/affiliate/click`, or `A3` download-to-install recovery (`allowRecentWindowsFallback`). |
| **CONF-12** | `CRM-02` | **Approve with CSP Strictness & Binary-Download `A3` Trigger Parity** | `security.ts:374`, `privacy.html:147,170`, `analytics.js:565-596,679-839`, `app.ts:2808-2869`, `seo.test.ts:1064-1191` | Widening `connect-src` for `https://*.google-analytics.com` MUST keep `default-src 'self'` / `object-src 'none'`; scoping `A3` recovery to binary downloads MUST still fire `installer_downloaded` on `.exe`/`.msi`/`?stream=1`. |
| **CONF-13** | `CRM-04`, `CRM-05` | **Approve UI Simplification & Blur Notice Only with Locked SKU/Form/API Parity** | `m1-pricing-skus.test.ts:212-928`, `e2e-competitive-remediation.test.ts:689-810,1283-1348,1765-1779`, `crm.test.ts:303-365`, `seo.test.ts:1081` | Preserve `#email`, `#cardName`, `#termsConsent`, `#legalConsent`, `?plan=`, `?offer=intro`, `?coupon=`, `WELCOME20`, `Flat Renewal`, all 8 PlanIds across 30 currencies, `#discountModal` `14-Day` Monthly guarantee, `CATALOG` JS object, and `POST /api/lead` API. |
| **CONF-14** | `CRM-06` | **Approve Copy Fix with Experiment ID & Telemetry Continuity Guardrail** | `experiments.ts:4,20-36`, `safe-to-delete.ts:1838-1840`, `seo.test.ts:1675-1701`, `e2e-p0-verification.test.ts:2417-2425,3052-3056`, `e2e-competitive-remediation.test.ts:1283-1303` | Fix `"14-Day Guarantee"` -> `"30-Day Guarantee"` on Annual CTA (`safe-to-delete.ts:1839`) for M1 parity, while keeping `checker_cta_copy_v1` ID and `data-experiment-*` + `sweeprTrack` hooks intact and annotating CRM rollout epoch. |

---

## Detailed Defender Arguments (`CONF-01` through `CONF-14`)

### `CONF-01` — Adding `/trust` to Sitemap vs. Locked `101`-URL Sitemap Cap (`SEO-01`)
- **Protected Registry ID:** `SEO-01` (*Sitemap Split & 101-URL Cap*, `protected-registry.json:94-110`)
- **Affected Files & Routes:** `server/public/sitemap.xml`, `server/src/app.ts:1143-1173`, `/trust` (`server/public/trust.html`)
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `SEO_CHANGELOG.md:84-104` (2026-11-16): Enforces strict Tier-1 vs. `/sitemap-cleanup.xml` split with zero overlap (`tier1_sitemap_urls` vs. `1,366` cleanup URLs) to prevent crawl budget dilution and re-indexing of pruned noindexed pages.
  - `SEO_CHANGELOG.md:255-274` (2026-11-12): Pruned `sitemap.xml` down to curated Tier-1 URLs to eliminate *"Crawled - currently not indexed"* GSC status.
  - Commit `9ce200b`: Introduced `/trust` (`server/public/trust.html`, `app.ts:1019`) and updated `protected-registry.json:96` to state `/sitemap.xml` *"must include /about & /trust"*, yet left `server/public/sitemap.xml` at `101` URLs without `/trust`.
  - **Exact Test Assertions That Fail on Naive Edit:**
    1. `server/test/e2e-seo-hygiene.test.ts:80-81` (`TC-T1-SM-01`): `assert.equal(staticUrls.length, 101)` and `assert.equal(dynamicUrls.length, 101)`.
    2. `server/test/e2e-seo-hygiene.test.ts:717-753` (`TC-T3-SYNC-01`): Requires exact 1:1 parity between static `server/public/sitemap.xml` and dynamic `GET /sitemap.xml`, AND requires all `69` active `!i.noindex` guides to remain present.
    3. `server/test/editorial-redesign-audit.test.ts:151-153` (`test 1`): Hardcodes `101` on both static and dynamic sitemaps + `deepEqual(dynamicUrls, staticUrls)`.
    4. `server/test/challenger-m1-empirical-stress.test.ts:231, 279` (`CH-XML-01`, `CH-XML-02`): Hardcodes `openUrls === 101` and `urls.length === 101`.
    5. `server/test/challenger-m6-1-empirical-stress.test.ts:69, 73, 159` (`1.2`, `1.5`): Hardcodes `101` `<loc>` tags and `101` URLs.
    6. `server/test/challenger-m6-3-empirical-gate.test.ts:76-82, 94, 98, 133-135, 183-185` (`1.2`, `1.3`, `1.6`): Hardcodes `101` `<url>`/`<loc>` tags and explicitly asserts the arithmetic breakdown `101 - 6 hubs - 1 about - 4 policy - 1 tool - 20 switchers = 69`.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **Naive Addition of `/trust` without test updates:** Immediately breaks all 5 CI sitemap gate suites (`e2e-seo-hygiene`, `editorial-redesign-audit`, `challenger-m1`, `challenger-m6-1`, `challenger-m6-3`).
  - **Naive Swap (removing 1 guide to keep `101`):** Directly breaks `e2e-seo-hygiene.test.ts:744-753` (`TC-T3-SYNC-01`) and `editorial-redesign-audit.test.ts:168` (69 curated guides) and drops a high-intent organic guide from Google's Tier-1 index!
  - **Leaving `/trust` out of `sitemap.xml`:** Violates `SEO-01`'s own `protected-registry.json:96` rule (`must include /about & /trust`) and slows Googlebot discovery of the Authenticode/VirusTotal/SHA-256 trust anchor page.
- **Non-Negotiable Invariants / Guardrails:**
  1. **Co-Update Rule (`101 -> 102`):** Adding `https://sweeprcleaner.com/trust` MUST update static `server/public/sitemap.xml` (resulting in `102` URLs, preserving UTF-8 no-BOM header bytes `60, 63, 120, 109` per `challenger-m6-3-empirical-gate.test.ts:47-65`) AND simultaneously update the hardcoded `101` assertions in all 5 test files (`e2e-seo-hygiene.test.ts:80-81`, `editorial-redesign-audit.test.ts:151-152`, `challenger-m1-empirical-stress.test.ts:231,279`, `challenger-m6-1-empirical-stress.test.ts:69,73,159`, `challenger-m6-3-empirical-gate.test.ts:76-82,94,98,133,183-184`) to `102` (counting `/about` + `/trust`).
  2. **Zero Guide Sacrifice & Zero Overlap:** All `69` curated guides, `6` hubs, `4` policy pages, `1` tool (`/tools/pc-cache-calculator`), `20` switchers, and `/about` MUST remain in `sitemap.xml`; `/download`, `/bloat-watch`, `/de|fr|es`, and `311` noindexed guides MUST remain excluded with `0` overlap against `/sitemap-cleanup.xml`.

---

### `CONF-02` — Remapping 4 Orphaned `CUSTOM_GSC_TITLES` Keys (`SEO-03`)
- **Protected Registry ID:** `SEO-03` (*Locked CTR `<title>` & Meta Substrings*, `protected-registry.json:127-141`)
- **Affected Files & Routes:** `server/src/pseo.ts:254, 262, 263, 272, 286`, `server/src/seo/keywords.ts:64-86`, `/clean/*`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `TECHNICAL_SEO_AUDIT_LOG.md:1293-1307, 1575-1577, 1659-1676` (2026-11-04 to 2026-11-08): Documents the Striking-Distance CTR Rewrite Queue and **14-day GSC CTR cooldown guard** protecting slugs `pip-cache`, `delivery-optimization`, `adobe-premiere-media-cache` from premature title churn.
  - `server/src/pseo.ts:254, 262, 263, 272`: Contains orphaned keys `"adobe-media-cache"`, `"pip-cache"`, `"delivery-optimization"`, `"chrome-gpu-shader-cache"` inside `CUSTOM_GSC_TITLES`, exported as `CUSTOM_GSC_TITLE_SLUGS` (`L286`) into `LOCKED_TEST_TITLE_SLUGS` (`server/src/seo/keywords.ts:85`).
  - **Exact Test Assertions:**
    1. `server/test/e2e-seo-hygiene.test.ts:403-474` (`TC-T2-TITLE-01`): Verbatim `<title>` locks on 14 CTR target routes.
    2. `server/test/e2e-seo-hygiene.test.ts:476-521` (`TC-T2-TITLE-02`): Description bounds `[70..160]` + `"Zero save files or active logins lost"` + `"6.76 MB Sweepr scan"` on 3 app targets, and strict exclusion of save-file boilerplate on 4 OS folder targets.
    3. `server/test/seo.test.ts:645-675`: Iterates ALL `getCleanItems()` (`>= 350`), calls `buildPseoTitle(item)` and `buildPseoDescription(item)`, and asserts `title.length >= 30 && title.length <= 115`, `desc.length >= 70 && desc.length <= 160`, and **100% uniqueness** across `seenTitles` and `seenDescs`.
    4. `server/test/e2e-p2-p3-acceptance.test.ts:1461-1557` (`Update 3`): Re-asserts the 13 CTR rescue titles and description rules.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **Naive Deletion of the 4 Keys:** If any automated test, redirect lookup, or `LOCKED_TEST_TITLE_SLUGS` check references `"pip-cache"` or `"delivery-optimization"`, deleting them silently alters `LOCKED_TEST_TITLE_SLUGS` (`keywords.ts:85`).
  - **Naive Remapping Without Uniqueness Check:** Mapping `"adobe-media-cache"` -> `"adobe-premiere-media-cache"` or `"chrome-gpu-shader-cache"` -> `"chrome-service-worker-cache"` overrides `buildPseoTitle()` for those live `clean-items.json` items. If the resulting title exceeds `[30..115]` chars or collides with another item's title in `seenTitles`, **`server/test/seo.test.ts:655-668` will fail immediately**, and any unapproved change to a Strike-Zone page's title resets its 14-day GSC CTR measurement window!
- **Non-Negotiable Invariants / Guardrails:**
  1. **Verify Live Slugs & Uniqueness:** Before remapping the 4 keys to `adobe-premiere-media-cache`, `pip-http-wheels-cache`, `delivery-optimization-cache`, `chrome-service-worker-cache`, verify against `clean-items.json` that each target slug exists, is indexable, produces a unique title within `[30..115]` chars (`seo.test.ts:655-668`), and does not clash with `RETIRED_CARTESIAN_SUFFIXES` or `RETIRED_5X_SUFFIX_RE`.
  2. **Preserve `LOCKED_TEST_TITLE_SLUGS` Parity & Respect Cooldown:** Keep any legacy aliases if needed by `LOCKED_TEST_TITLE_SLUGS` (or verify `seo.test.ts:771+` cooldown tests pass), and do NOT mutate the 14 verbatim locked titles in `e2e-seo-hygiene.test.ts:403-461` or `CUSTOM_GSC_DESCRIPTIONS` contracts (`L476-521`).

---

### `CONF-03` — `rel="nofollow"` Discipline & Trimming Secondary Links on `/giveaway`, `/refund`, `/vs/*`, `/clean`, `/tools` (`SEO-04`)
- **Protected Registry ID:** `SEO-04` (*`rel="nofollow"` Discipline*, `protected-registry.json:143-157`)
- **Affected Files & Routes:** `server/src/giveaway.ts:858`, `server/public/refund.html:194-198`, `server/public/index.html:1342`, `server/public/vs/*.html`, `server/public/alternatives/*.html`, `server/src/pseo.ts`, `server/src/transactional-tools.ts`, `server/src/ui-shell.ts`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `SEO_CHANGELOG.md:91` (2026-11-16): Filtered `getSiblingAndRelatedItems` and `/clean` HTML + `ItemList` JSON-LD so `0` internal links point to `noindex` guides, consolidating PageRank within the curated indexable graph.
  - **Exact Test Assertions (`server/test/editorial-redesign-audit.test.ts:218-320`, `test 3`):**
    1. `L220`: `intentionalNoindexPaths = new Set(["/download", "/order", "/login", "/dashboard"])`.
    2. `L266-267`: Any `<a href="...">` across the 101-URL graph targeting `/order` or `/download?...` (with query string) **MUST** include `rel="nofollow"`.
    3. `L268-270`: Any clean `<a href="/download">` (without query string) **MUST NOT** carry `rel="nofollow"`.
    4. `L272-280`: Every internal link on the 101-URL graph MUST return HTTP `200` (never `404`, `301`, or `410`) and MUST be indexable unless in `intentionalNoindexPaths`.
    5. `L309-319`: **Every single one of the 69 curated indexable guides MUST receive `>= 4` inbound internal links** from other pages in the 101-URL graph (`starvedGuides` must be `[]`)!
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **Severe PageRank / CI Regression on Naive Link Trimming:** The Challenger proposes trimming "redundant secondary links" across `/vs/*`, `/clean`, and `/tools` (and `systemic-summary.md` flags `/clean` link boxes and `/` 23 flat guide links). If any `/clean/:cat/:slug` links are trimmed naively without checking `guideInboundSources`, any guide dropping from `4` inbound links to `3` **breaks `editorial-redesign-audit.test.ts:309-319`** and orphans that guide from PageRank flow!
  - **Missing `rel="nofollow"` on `/order` / `/download?...`:** Leaks PageRank into noindex funnels (`#gotdUpgradeLink` on `giveaway.ts:858` currently omits `rel="nofollow"`, and any `/login` link added to `/refund` without `rel="nofollow"` leaks equity into noindex `/login`).
  - **Adding `rel="nofollow"` to clean `/download`:** Immediately fails `editorial-redesign-audit.test.ts:269`!
- **Non-Negotiable Invariants / Guardrails:**
  1. **Strict `nofollow` Partition:** Every `<a href="/order...">` and `<a href="/download?...">` (including `giveaway.ts:858` `#gotdUpgradeLink` and any new `/login` links on `/refund` or `/checkout/success`) MUST carry `rel="nofollow"`. Every clean `<a href="/download">` (e.g., `refund.html:196`, header CTAs) MUST OMIT `rel="nofollow"`.
  2. **`>= 4` Inbound Links Floor:** Any link pruning/grouping on `/`, `/clean`, `/tools`, or `/vs/*` MUST preserve `>= 4` distinct inbound internal links to all `69` curated guides in `editorial-redesign-audit.test.ts:309-319`, and `0` internal links to `301`/`404`/`410`/noindexed guides (`L273-280`).

---

### `CONF-04` — Expanding `X-Robots-Tag: noindex, nofollow` & Aligning `order.html` Without Breaking `/trust` or `/download` Canonical (`SEO-05`)
- **Protected Registry ID:** `SEO-05` (*`X-Robots-Tag` & Meta `robots`*, `protected-registry.json:159-174`)
- **Affected Files & Routes:** `server/src/app.ts:960-978, 1259-1277, 2371, 5475, 5866, 9878-9890`, `server/public/order.html:9`, `server/public/dashboard.html:9`, `server/public/login.html:9`, `/trust` (`server/public/trust.html`)
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `SEO_CHANGELOG.md:113` (Wave 1, `ad70079`): Enforced alignment between HTML `<meta name="robots">` and HTTP `X-Robots-Tag` so Googlebot never receives contradictory index/noindex signals.
  - `TECHNICAL_SEO_AUDIT_LOG.md:285, 318, 169`: Disallows `/order/`, `/download/`, `/login`, `/dashboard`, `/ios-app`, `/checkout/` in `robots.txt`.
  - **Exact Test Assertions:**
    1. `server/test/seo.test.ts:639-640`: `/order?plan=annual` MUST serve `X-Robots-Tag: noindex, nofollow`. (`order.html:9` currently has `<meta name="robots" content="noindex, follow">` — contradicting the HTTP header!)
    2. `server/test/seo.test.ts:714-720`: `/download?platform=picker` MUST serve `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow">`, and `<link rel="canonical" href="https://sweeprcleaner.com/download">` (`app.ts:1276`).
    3. `server/test/e2e-seo-hygiene.test.ts:255-292, 535-545`: `/de`, `/fr`, `/es`, `/:loc/pricing` MUST serve `noindex, follow` (both HTTP & meta) with `0` hreflang; `/` and `/pricing` MUST NOT serve `noindex`.
    4. `server/test/challenger-m1-empirical-stress.test.ts:289-320` (`CH-ROUTE-01`): `/${loc}/order` MUST serve `X-Robots-Tag: noindex, nofollow`.
    5. `server/test/e2e-competitive-remediation.test.ts:1447-1456` (`TC-M3-T2-01`): `/trust` MUST return `200`, zero `X-Robots-Tag: noindex`, zero `<meta name="robots" content="noindex">`.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **Blunt Middleware `noindex` Risk:** Adding `X-Robots-Tag: noindex, nofollow` via an overly broad middleware prefix could accidentally tag `/trust` (failing `TC-M3-T2-01`), `/`, or `/pricing` (`TC-T2-LOC-04`), collapsing organic rankings.
  - **Blindly Changing `page()` (`app.ts:1259-1277`) Canonical:** `page()` is shared between `/download?platform=picker` (`seo.test.ts:719` asserts `canonical === "https://sweeprcleaner.com/download"`) and `/checkout/success`, `/checkout/cancel`, `/checkout/portal-return` (`app.ts:9878-9890`). Removing `/download` canonical from `page()` unconditionally breaks `seo.test.ts:719`!
- **Non-Negotiable Invariants / Guardrails:**
  1. **Route-Scoped `noindex, nofollow`:** Apply `X-Robots-Tag: noindex, nofollow` + `<meta name="robots" content="noindex, nofollow">` explicitly per-route on `/dashboard`, `/login`, `/checkout/success|cancel|portal-return`, `/delete-account`, `/ios-app`, and `order.html:9` (and `/order`, `/order.html`, `/checkout`, `/:loc/order`).
  2. **Preserve `/trust` & EN Indexability:** Never add `noindex` to `/trust`, `/`, `/pricing`, or any Tier-1 sitemap URL.
  3. **Parameterize `page()` Canonical:** Add an optional `canonicalPath` parameter to `page(...)` (`app.ts:1259`) defaulting to `/download` for download/picker callers (preserving `seo.test.ts:719`) while passing `/checkout/success`, `/checkout/cancel`, `/checkout/portal-return` for checkout routes.

---

### `CONF-05` — Custom Editorial HTML `404` & `/bloat-watch/:slug` Handling vs. `301` Canonical Redirects (`SEO-06`)
- **Protected Registry ID:** `SEO-06` (*301 Canonical & Legacy Redirects*, `protected-registry.json:176-189`)
- **Affected Files & Routes:** `server/src/app.ts:845, 957-1023, 1141, 1174-1188, 9923`, `/bloat-watch/:slug`, `404-not-found`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `SEO_CHANGELOG.md:91` (2026-11-16): Eliminated all `301 -> noindex` chains (`0` remaining) via `resolveIndexableRedirect` and conditional guards (`app.ts:1184-1188`).
  - `SEO_CHANGELOG.md:278-296` (2026-11-12) & `TECHNICAL_SEO_AUDIT_LOG.md:32-46`: 301 normalization for `.html` extensions, mixed-case slugs, `/month|/mo|/year|/yr` -> `/pricing`, `/cdn-cgi/l/email-protection` -> `/support`.
  - **Exact Test Assertions:**
    1. `server/test/seo.test.ts:593-612, 641-643`: Retired 5-variant slugs and `/cdn-cgi/l/email-protection` MUST return `301` to `200 OK` targets.
    2. `server/test/e2e-seo-hygiene.test.ts:294-301, 523-533, 547-551`: `/month|/mo|/year|/yr` (`301 -> /pricing`) and `/:loc/` (`301 -> /:loc`).
    3. `server/test/e2e-seo-hygiene.test.ts:580-666` (`TC-T1-SM-CLEANUP-01`): Validates all `>= 1,360` cleanup URLs return `200 noindex`, `410` (only `RETIRED_5X_SUFFIX_RE`), or `301 -> 200 indexable` (`0` `301 -> noindex` chains, `0` unexpected `404`s).
    4. `server/test/editorial-redesign-audit.test.ts:322-353` (`test 4`): All `18` retired URLs (`10` `/tools/:slug`, `/bloat-watch`, `7` `/bloat-watch/:slug`) MUST return single-hop `301` to `200` indexable targets.
    5. `server/test/e2e-p2-p3-acceptance.test.ts:1560-1623`: Verifies `vivaldi-cache`, `intellij-idea-caches`, `bloat-watch` slugs, and `RETIRED_TOOL_REDIRECTS` 301s.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **Catch-All / Ordering Hazard:** Registering a custom `404` or wildcard `/bloat-watch/*` handler in the wrong order could intercept `.html` 301s, `/month|/mo|/year|/yr`, `/api/*` JSON 404s, `/v1/*` licensing 404s, or `/webhooks/*` endpoints.
  - **Soft-404 Indexing Hazard:** Returning HTML `404` without `X-Robots-Tag: noindex, nofollow` or returning `200 OK` on an unknown path creates GSC soft-404 indexing bloat.
- **Non-Negotiable Invariants / Guardrails:**
  1. **`app.notFound(...)` Placement & API Isolation:** Register `app.notFound((c) => ...)` strictly using Hono's `notFound` hook (never a `app.get("*")` route that shadows 301s or POST/API routes); branch on `c.req.path.startsWith("/api/") || c.req.path.startsWith("/v1/") || c.req.path.startsWith("/webhooks/")` to preserve JSON `{ error: "not_found" }` with status `404`.
  2. **True `404` Status + `noindex, nofollow`:** Custom Editorial HTML 404 MUST return HTTP status `404` (never `200`) with `X-Robots-Tag: noindex, nofollow` and `<meta name="robots" content="noindex, nofollow">`.
  3. **Unmatched `/bloat-watch/:slug`:** Either preserve `c.notFound()` (rendering the new Editorial HTML 404) or `301` to `/state-of-windows-storage` (only if indexable `200`, never to a `noindex` target per `SEO-01`/`SEO-06`). All 7 mapped `BLOAT_WATCH_SLUG_REDIRECTS` (`app.ts:1037-1045`) MUST remain single-hop `301`.

---

### `CONF-06` — Rewriting `/support`, Custom 404 & Cleaning Dead SSR Templates vs. Editorial Shell & `<!--email_off-->` (`SEO-07`)
- **Protected Registry ID:** `SEO-07` (*Editorial CSS Shell & Content Hygiene*, `protected-registry.json:191-206`)
- **Affected Files & Routes:** `server/public/support.html:185, 254`, `server/src/transactional-tools.ts:636`, `server/src/seo/bloat-watch.ts:913`, `server/src/ui-shell.ts`, `404-not-found` (`app.ts`)
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `SEO_CHANGELOG.md:135` & `TECHNICAL_SEO_AUDIT_LOG.md` (Editorial redesign & email-protection cleanup): Eliminates Cloudflare `/cdn-cgi/l/email-protection` scraping traps and enforces the `#f7f5f0`/`#0d6847` Editorial Shell across redesigned routes.
  - **Exact Test Assertions (`server/test/editorial-redesign-audit.test.ts:166-216`, `test 2`):**
    1. `L185, 201-203`: Forbidden emojis (`🟢` `\u{1F7E2}`, `🔥` `\u{1F525}`, `⚡` `\u26A1`, `🛡️` `\u{1F6E1}\uFE0F`, `📊` `\u{1F4CA}`) MUST NOT appear on any audited route (`/clean`, `/tools`, `/safe-to-delete`, `/tools/pc-cache-calculator`, `/state-of-windows-storage`, 20 switchers, `/support`, `/privacy`, `/terms`, `/refund`, 69 guides).
    2. `L193-199`: All those routes MUST include `class="site-header"` and `/sweepr-editorial.css`, and MUST NOT contain `glass-nav`, `btn hidden`, raw LaTeX `$n \ge 30$`, raw Markdown `##`, or `/cdn-cgi/l/email-protection`.
    3. `L205-214`: `/support` MUST retain `id="supportForm"`, `id="supEmail"`, `id="supSubject"`, `id="supMessage"`, `id="supBtn"`, `id="supStatus"`, `/api/support-ticket`, AND exact regex `/<!--email_off-->[\s\S]*?support@sweeprcleaner\.com[\s\S]*?<!--\/email_off-->/i`.
  - `server/test/e2e-p2-p3-acceptance.test.ts:1037-1054` (`T1.5.3`): `/support`, `/terms`, `/privacy`, `/refund` MUST retain `Benjamin Cook`, `87 Upper Brighton Road, Worthing, West Sussex`, `href="/about"`, and `/support` MUST retain `within 1 business day (UK time)`.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - If a copywriter rewrites `/support`'s Refund FAQ and accidentally removes or unwraps `<!--email_off-->support@sweeprcleaner.com<!--/email_off-->`, Cloudflare Edge automatically rewrites the `mailto:` link into `/cdn-cgi/l/email-protection#...`, breaking customer email visibility, leaking crawlable `/cdn-cgi/` links, and immediately failing `editorial-redesign-audit.test.ts:199, 209-213`!
  - If custom `404` or `ui-shell.ts` introduces `glass-nav`, `btn hidden`, or forbidden emojis (`⚡`, `📊`, `🛡️`), it breaks Editorial Shell parity (`SEO-07`).
- **Non-Negotiable Invariants / Guardrails:**
  1. Every occurrence of `support@sweeprcleaner.com` on `/support` (and recommended on `/privacy`, `/refund`, `/terms`, `/about`) MUST stay wrapped in `<!--email_off-->...<!--/email_off-->`.
  2. `/support` rewrites MUST preserve all 7 DOM/API identifiers (`supportForm`, `supEmail`, `supSubject`, `supMessage`, `supBtn`, `supStatus`, `/api/support-ticket`), sole-trader UK address, `/about` link, and `within 1 business day (UK time)` SLA.
  3. Custom HTML 404 (and any retained SSR templates) MUST use `.site-header`, `/sweepr-editorial.css`, zero `glass-nav`/`btn hidden`, and zero forbidden emojis (`🟢`, `🔥`, `⚡`, `🛡️`, `📊`).

---

### `CONF-07` — Updating Refund Window & SKU Parity in `/llms.txt` and `/llms-full.txt` (`SEO-08`)
- **Protected Registry ID:** `SEO-08` (*JSON-LD, OG & GEO Schema Contracts*, `protected-registry.json:208-227`)
- **Affected Files & Routes:** `server/src/seo/llms-index.ts:224, 271`, `server/public/llms.txt:43`, `/llms.txt`, `/llms-full.txt`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `SEO_CHANGELOG.md:67-79` (2026-11-17): Clean `/llms.txt` and `/llms-full.txt` (`0` `noindex` guide links; `X-Robots-Tag: noindex, follow` on `/llms-full.txt`).
  - `TECHNICAL_SEO_AUDIT_LOG.md:1411-1413` & `SEO_CHANGELOG.md:590` (GEO pipeline): Powers AI answer-engine citations (Perplexity, ChatGPT Search, ClaudeBot).
  - **Exact Test Assertions:**
    1. `server/test/e2e-p2-p3-acceptance.test.ts:1431-1440` (`T1.8.5`):
       `assert.match(res.text, /14[- ]day[\s\S]*\/refund|\/refund[\s\S]*14[- ]day/i, "/llms.txt missing 14-day /refund citation");`
    2. `server/test/e2e-p2-p3-acceptance.test.ts:1352-1385, 1414-1429` (`T1.8.1`, `T1.8.2`, `T1.8.4`): Requires `6.76 MB/MiB`, `Individual Validation`/`IV`, zero `6.52 MB`/`Authenticode OV`, zero `0 anonymized desktop scan samples`, and monotonically descending Top-10 GB ranking (`46 GB Docker > 4.6 GB Elgato`).
    3. `server/test/e2e-competitive-remediation.test.ts:261-315, 788-810, 1283-1303` (`TC-M1-T1-05`, `TC-M1-T2-04`): M1 strictly forbids claiming Annual/6-Month/Solo plans have a 14-day refund window, while requiring Monthly to retain 14-day!
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **AI Search Hallucination & Refund Disputes:** Currently `llms-index.ts:224, 271` & `llms.txt:43` tell Perplexity/ChatGPT/Claude that ALL Pro plans have a `14-day` refund and omit Solo Annual (`£29.99/yr`), Lifetime (`£79.99`/`$99.99`), and Team (`10`/`25`/`100`) SKUs! AI search engines quote stale pricing/refund terms to prospective buyers.
  - **CI Failure Risk:** Blindly replacing `14-day` with `30-day` in `llms-index.ts` and `llms.txt` without retaining `"14-day ... /refund"` immediately **breaks `e2e-p2-p3-acceptance.test.ts:1439`**!
- **Non-Negotiable Invariants / Guardrails:**
  1. **Dual-Compliance Phrasing:** Both `llms-index.ts:224, 271` and static `server/public/llms.txt:43` MUST keep the `/14[- ]day[\s\S]*\/refund/i` pattern intact while scoping `14-day` strictly to Monthly and surfacing `30-day` for Annual/Solo/6-Month/Lifetime/Team — e.g.:
     `30-day money-back guarantee on Annual, Solo Annual, 6-Month, Lifetime v1.x & Team plans (14-day on Monthly): https://sweeprcleaner.com/refund`.
  2. **Preserve `T1.8.1–T1.8.5` GEO Invariants:** Keep `Benjamin Cook`, GitHub/release-manifest checksums, `winget` & `scoop` CLI commands, `6.76 MB`/`MiB`, `IV`, monotonically descending Top-10 GB list, `0` noindexed guide links, and `X-Robots-Tag: noindex, follow` on `/llms-full.txt`. Also sync `trust` into `llms.txt` without displacing the Top-10 list.

---

### `CONF-08` — Schema & Copy Normalization on `/alternatives/*`, `/safe-to-delete`, `/vs/*`, and `410` Gone Pages (`SEO-08`)
- **Protected Registry ID:** `SEO-08` (*JSON-LD, OG & GEO Schema Contracts*, `protected-registry.json:208-227`)
- **Affected Files & Routes:** `server/public/alternatives/*.html:29, 151-179`, `server/src/safe-to-delete.ts:1697`, `server/public/vs/*.html:29`, `server/src/pseo.ts:185-196`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `TECHNICAL_SEO_AUDIT_LOG.md:51, 314` & `SEO_CHANGELOG.md:67, 135`: Schema.org graphs (`Organization`, `BreadcrumbList`, `SoftwareApplication`, `ItemList`, `TechArticle`).
  - **Exact Test Assertions:**
    1. `server/test/editorial-redesign-audit.test.ts:477-500` (`test 7` on `/alternatives/*`):
       - `ItemList` MUST have `numberOfItems === 5` and `itemListElement.length === 5`.
       - `itemListNames` MUST `deepEqual` the 5 rendered `<h3 class="ed-h3">1. ...</h3>`..`5. ...` titles (`L499`)!
       - `Article.headline` MUST contain zero HTML tags or `&amp;` (`L485`).
    2. `server/test/e2e-p2-p3-acceptance.test.ts:1222-1348, 1635-1680` (`T1.7.1–T1.7.5`, `T2.2`):
       - `/safe-to-delete` `BreadcrumbList` position `2` MUST equal `{ name: "Tools", item: "https://sweeprcleaner.com/tools" }` (`L1318-1326`) — note position `1` currently says `"SWEEPR Cleaner"` (`safe-to-delete.ts:1697`) vs HTML `"Home"` (`L1769`); changing position `1` to `"Home"` is safe ONLY if position `2` stays `"Tools"`!
       - Zero `ReturnByMail`, zero `OfferShippingDetails`, zero `og-card.png`, `Organization.logo === "https://sweeprcleaner.com/icon-512.png"`, `parseHtml()` `jsonLdErrors === 0` & `merchantListingIssues === []` (`L1331-1337`).
       - Note `seo.test.ts:1213-1249`: If a paid `Offer` (`price > 0`) is added to `SoftwareApplication` without `image`, `hasMerchantReturnPolicy`, and `shippingDetails` (or digital exemptions in `seo/html.ts`), `merchantListingIssues` flags it! Free `$0`/`£0` offers are exempt (`L1234-1249`).
    3. `server/test/editorial-redesign-audit.test.ts:369-371` & `e2e-seo-hygiene.test.ts:614-624`: `410` `renderPseoGonePage` (`pseo.ts:185-196`) MUST return `status: 410`, `X-Robots-Tag: noindex, nofollow`, and `<meta name="robots" content="noindex, nofollow">`.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - Changing any of the 5 `<h3 class="ed-h3">` titles on `/alternatives/*` without matching `ItemList` breaks `editorial-redesign-audit.test.ts:499` and invalidates Google ItemList rich snippets.
  - Adding paid `"offers"` to `/vs/*` `SoftwareApplication` JSON-LD without validating `parseHtml(html).merchantListingIssues` can trigger GSC Merchant Listings errors (`seo.test.ts:1213-1232`).
- **Non-Negotiable Invariants / Guardrails:**
  1. Never alter the 5 `<h3 class="ed-h3">` card titles or `ItemList` names on `/alternatives/*` (`editorial-redesign-audit.test.ts:495-500`) when normalizing Card #1 body copy.
  2. When updating `/safe-to-delete` `BreadcrumbList` position `1` (`"SWEEPR Cleaner"` -> `"Home"`), keep position `2` strictly `"Tools"` (`https://sweeprcleaner.com/tools`) (`T1.7.5`).
  3. Any `"offers"` added to `/vs/*` `SoftwareApplication` JSON-LD MUST include the Free `$0`/`£0` tier offer (`T1.7.3`) and pass `parseHtml(html).merchantListingIssues === []` with zero `ReturnByMail` or `OfferShippingDetails`.
  4. Keep `X-Robots-Tag: noindex, nofollow` + `<meta name="robots" content="noindex, nofollow">` on `410` `renderPseoGonePage` (`pseo.ts:194`); if `canonical` is omitted or adjusted on `410`, verify `renderEditorialHead` & `parseHtml()` still pass `e2e-seo-hygiene.test.ts:614-624`.

---

### `CONF-09` — Shortening Pills & Restructuring Quick Verdicts/Cards on Locked Mac & Windows Switcher Pages (`SEO-09`)
- **Protected Registry ID:** `SEO-09` (*Mac Comparison & Switcher Page Locks*, `protected-registry.json:229-243`)
- **Affected Files & Routes:** `server/public/vs/{cleanmymac,daisydisk,onyx,pearcleaner,ccleaner}.html`, `server/public/alternatives/{cleanmymac,daisydisk,onyx,pearcleaner}.html`, `server/src/giveaway.ts:502`, `server/public/trust.html`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - Commit `9ce200b` & `protected-registry.json:231`: Locked Mac & Windows comparison differentiators, Authenticode IV thumbprint, Homebrew Cask, and qualified iOS framing after M3/M4/M5 competitive remediation.
  - **Exact Test Assertions:**
    1. `server/test/editorial-redesign-audit.test.ts:404-502` (`test 7` across all 8 Mac pages):
       - **14 Forbidden Strings (`L415-430`):** `"SWEEPR Cleaner Inc."`, `"4.9 / 5.0"`, `"CleanMyMac X"`, `"500 MB"`, `"<50 MB"`, `"&lt;50 MB"`, `"300 rolling"`, `"max 300 items"`, `"6.52 MB"`, `"~190 MB"`, `"Audit Your Suspicious Windows Folders"`, `"/vendor/tailwind.min.css"`, `"/style.css"`, `"DaisyDisk & OnyX"`.
       - **Required Strings/Selectors (`L441-475`):** `/sweepr-editorial.css`, `"Benjamin Cook t/a SWEEPR Cleaner"`, `"When to keep"`, `id="switcher-interactive-audit-cta"`, `"~/Library/Caches"`, `"/clean/mac/system-data-huge"`, `/Safari\s+web\s+companion\s*\/\s*TestFlight\s+beta/i` (and **MUST NOT** contain `"iOS web/TestFlight beta"` `L448`), `/Unlimited\s+Temp\s+&(?:amp;)?\s*Browser\s+Cache\s+Clean/i`, `/2[–-]10\s*GB/i`, `/5\s*GB\s+default/i`, `"1800DBEA6FE847D384E549D02CA372C3D45D8B81"`, `certutil` or `Get-AuthenticodeSignature`, `shasum`, `codesign`, `spctl`, `"/release-manifest.json"`, `"brew install --cask sweepr-cleaner"`, `"mdutil"`, `"lsregister"`, `dscacheutil` or `mDNSResponder`, zero live MAS/Setapp claims (`L467-471`), and `"docs/public-rules-catalog.json"` on Pearcleaner pages (`L473-475`).
    2. `server/test/e2e-p2-p3-acceptance.test.ts:954-960` (`T1.4.2`): All active Windows `/vs/*.html` pages MUST include all 6 Rust engineering differentiators (`Rayon`, `access_mode(0)`/`share_mode(0)`/`ERROR_SHARING_VIOLATION`, `Recent\*.lnk`/`5-signal`, `2-stage SHA-256`, `Argon2id + AES-256-GCM`, `Ed25519` + `72h offline`).
    3. `server/test/e2e-p2-p3-acceptance.test.ts:1154-1171` (`T1.6.4`): All 20 `/vs/*` & `/alternatives/*` pages MUST retain `6.76 MB/MiB`, `Individual Validation`/`IV`/`CN=Benjamin Cook`, and `7.08 MB` on Mac pages.
    4. `server/test/tier5-p0-adversarial.test.ts:1147-1155` (`T5-ADV-2`): Outbound giveaway emails MUST qualify every `iOS` mention as `iOS (Safari web companion / TestFlight beta)` (zero unqualified `iOS`) and sign off `— Benjamin Cook (SWEEPR Cleaner)`.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - `SEO_CHANGELOG.md:41` documents Loganix Link Building Order `#198BC21D` (`webtosociety.com` DR 64 link insert) pointing directly to `https://sweeprcleaner.com/vs/ccleaner`! Stripping technical proof or required tokens during copy trimming both degrades BOFU switcher conversion and fails `editorial-redesign-audit.test.ts:404-502` + `e2e-p2-p3-acceptance.test.ts:954-960, 1154-1171`.
  - Replacing `Safari web companion / TestFlight beta` with `"iOS"` or `"iOS web/TestFlight beta"` directly violates `editorial-redesign-audit.test.ts:447-448` and `tier5-p0-adversarial.test.ts:1147-1155` (and exposes SWEEPR to false Apple App Store claims!).
- **Non-Negotiable Invariants / Guardrails:**
  1. **Pill Trimming Safety:** Moving `(Safari web companion / TestFlight beta)` out of `.ed-status-safe` status pills (to fix `+207px` mobile overflow) is **SAFE ONLY IF** the exact qualified phrase `Safari web companion / TestFlight beta` remains present in body/comparison-table copy (and no unqualified `iOS` is left in `giveaway.ts` or Mac pages).
  2. **Zero Token Loss on Wall Restructuring:** When converting 160–227 word Quick Verdicts and Card #1 walls into 2-bullet verdicts + `<details>` verification drawers, EVERY locked token (`1800DBEA...`, `certutil`/`Get-AuthenticodeSignature`, `shasum`, `codesign`, `spctl`, `/release-manifest.json`, `brew install --cask sweepr-cleaner`, `mdutil`, `lsregister`, `dscacheutil`, `docs/public-rules-catalog.json`, `Unlimited Temp & Browser Cache Clean`, `2-10 GB` + `5 GB default`, `6.76 MB`, `7.08 MB`, `#switcher-interactive-audit-cta` -> `~/Library/Caches` + `/clean/mac/system-data-huge`, `When to keep`, and the 6 Rust differentiators on Windows `/vs/*`) MUST remain in the server-rendered HTML DOM (never JS-injected only).

---

### `CONF-10` — Deleting Dead `renderTransactionalToolPage()` & `TRANSACTIONAL_TOOLS` (`SEO-10`)
- **Protected Registry ID:** `SEO-10` (*Transactional Tools & Path Checker Contracts*, `protected-registry.json:245-260`)
- **Affected Files & Routes:** `server/src/transactional-tools.ts:25-394, 414-748`, `server/src/seo/keywords.ts:12`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `SEO_CHANGELOG.md:91` (2026-11-16) & `TECHNICAL_SEO_AUDIT_LOG.md:1351-1354`: Consolidated the 10 retired `/tools/:slug` pages via `RETIRED_TOOL_REDIRECTS` (`transactional-tools.ts:396-407`) into canonical `/clean/*` guides, leaving `TRANSACTIONAL_TOOLS` (`25-394`) and `renderTransactionalToolPage` (`414-748`) unreachable at runtime (`app.ts:1110-1112` redirects all 10 slugs before `getTransactionalToolBySlug`).
  - **Exact Code & Test Assertions That Break on Naive Deletion:**
    1. `server/src/seo/keywords.ts:12`: `import { TRANSACTIONAL_TOOLS, type TransactionalToolConfig } from "../transactional-tools.js";` — deleting `TRANSACTIONAL_TOOLS` breaks TypeScript compilation (`tsc --noEmit`)!
    2. `server/test/e2e-p2-p3-acceptance.test.ts:14`: Direct named import `{ TRANSACTIONAL_TOOLS, renderTransactionalToolPage } from "../src/transactional-tools.js"`.
    3. `server/test/e2e-p2-p3-acceptance.test.ts:1211-1214` (`T1.6.5`), `1245-1248` (`T1.7.2`), `1340-1347` (`T1.7.5`): Directly invokes `renderTransactionalToolPage(TRANSACTIONAL_TOOLS[0], "e2e-visitor")` and asserts `6.76 MB`, `Individual Validation`/`IV`, zero `ReturnByMail`/`OfferShippingDetails`, and `merchantListingIssues === []`.
    4. `server/test/e2e-seo-hygiene.test.ts:15, 117-123`, `server/test/editorial-redesign-audit.test.ts:13, 334, 339`, `server/test/e2e-p2-p3-acceptance.test.ts:1610-1615`: Import `RETIRED_TOOL_REDIRECTS` and assert all 10 retired `/tools/:slug` routes `301`-redirect to canonical `/clean/*` guides.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - Deleting `TRANSACTIONAL_TOOLS` or `renderTransactionalToolPage` directly fails `tsc --noEmit` and breaks `e2e-p2-p3-acceptance.test.ts`. Deleting `RETIRED_TOOL_REDIRECTS` breaks all 10 `/tools/:slug` 301 redirects, severing external backlinks and failing 3 test suites.
- **Non-Negotiable Invariants / Guardrails:**
  1. `RETIRED_TOOL_REDIRECTS` (`transactional-tools.ts:396-407`) MUST remain intact and active in `app.ts:1110-1112` (zero `404`s on legacy `/tools/:slug` URLs).
  2. Either:
     - **Option A (Zero-Test-Churn):** Keep `TRANSACTIONAL_TOOLS` and `renderTransactionalToolPage` exported, and fix stale strings in-place (`14-Day` -> `30-Day`, valid `targetCleanSlugs`, strip emojis `⚡`/`🎮`/`🖱️`/`🎛️`/`🎯`/`🟢`/`🎬`/`💻`/`🪟`/`🤖`/`📋`/`🔍` from lines `33, 70, 106, 142, 178, 214, 250, 286, 322, 365, 636, 645, 653`), OR
     - **Option B (Clean Prune):** Remove `renderTransactionalToolPage` ONLY alongside updating `server/src/seo/keywords.ts:12` and retiring `e2e-p2-p3-acceptance.test.ts:14, 1211-1214, 1245-1248, 1340-1347` in the exact same commit.

---

### `CONF-11` — Consent-Gating `attribution.js` & `/download` Persistent Cookies in UK/EEA (`CRM-01` / `DISC-05`)
- **Protected Registry ID:** `CRM-01` (*Attribution Capture & `?ref=` Propagation*, `protected-registry.json:264-278`)
- **Affected Files & Routes:** `server/public/attribution.js:8-66, 135-158, 205-218`, `server/src/app.ts:2743, 2772, 2816`, all 29+ public/legal/competitor/tool pages + `/download`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `.agents/analytics-setup-guide.md` & `.agents/google-ads-campaign-kit.md` (`CRM-01`, `CRM-02`).
  - `server/public/attribution.js:18-66, 135-158`: Unconditionally writes 3 persistent 90-day cookies (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`) + `localStorage` on page load across 29+ routes.
  - `server/src/app.ts:2743, 2772, 2816`: Unconditionally calls `setCookie(c, "sweepr_attr_id", ..., { maxAge: 90 * 86400 })` on `/download` for iOS, Android, Windows, and Mac browser navigations!
  - `server/public/analytics.js:117, 338, 568, 638, 824`: Depends on `window.sweeprAttribution.getPayload()` and `getAttributionId()` for GA4 UTM enrichment, `#email` lead capture, and `A3` SmartScreen recovery polling.
  - `server/test/seo.test.ts:1064-1191` & `server/test/e2e-p2-p3-acceptance.test.ts:1376-1406`: End-to-end verification of `A3` download-without-install recovery (`installer_downloaded` -> `T+30m` flag -> `recovery-status` banner -> `T+2h` email -> `app_installed`).
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **Legal/Trust Risk vs. Attribution Pipeline Collapse:** Unconditional 90-day cookie writes in UK/EEA directly violate UK PECR Reg 6 & `analytics.js:293`'s promise (*"We use cookieless privacy defaults in the UK/EEA"*). Conversely, **naively disabling `attribution.js` before consent** breaks:
    1. Paid ads ROAS attribution (`utm_*`, `gclid`, `gbraid`, `wbraid`, `fbclid`, `msclkid`, `roas.ts`),
    2. Affiliate/referral `?ref=` propagation to `/order` links (`attribution.js:205-218`) and `POST /api/affiliate/click` (`L110-123`),
    3. `A3` Download-Without-Install SmartScreen recovery (`analytics.js:567-595, 823-838`), which recovers Windows users blocked by the new SSL.com IV cert SmartScreen prompt!
- **Non-Negotiable Invariants / Guardrails:**
  1. **Session-Only Memory + URL Propagation Pre-Consent:** In UK/EEA (`Europe/*` / `Atlantic/*` when `sweepr_cookie_consent !== 'granted'`), `attribution.js` MUST NOT write persistent cookies or `localStorage` (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`), AND `app.ts:2743, 2772, 2816` MUST gate `setCookie("sweepr_attr_id", ...)` behind consent (or `session`-only strictly-necessary fallback ONLY where user clicked `/download`), **WHILE** keeping an in-memory `window.__sweeprAttrMemory` object so `window.sweeprAttribution.getPayload()` and `getAttributionId()` still function within the page session!
  2. **Preserve `?ref=` & Affiliate Clicks:** `attribution.js:205-218` MUST continue reading `?ref=`/`?aff=`/`?referral=` from `window.location.search` (and `sessionStorage` if strictly session-scoped, or URL propagation) to append `?ref=` to `/order` links and `/download` links without dropping 90-day cookies.
  3. **Consent-Upgrade Hook + `A3` IP/OS Fallback:** When user clicks Accept (`applyCookieConsentChoice('granted')` in `analytics.js:240`), flush the in-memory attribution payload to the 90-day cookies/localStorage immediately; and preserve `computeIpOsFingerprint` / `allowRecentWindowsFallback` (`app.ts:2825`, tested in `e2e-p2-p3-acceptance.test.ts:1401`) so `POST /v1/accounts` still bridges Windows installs without cookies.

---

### `CONF-12` — GA4 `connect-src` CSP, `privacy.html` Tracker Disclosure & Scoping `A3` Recovery (`CRM-02` / `DISC-05`)
- **Protected Registry ID:** `CRM-02` (*Analytics & Consent Mode v2*, `protected-registry.json:280-295`)
- **Affected Files & Routes:** `server/src/security.ts:374`, `server/public/privacy.html:170`, `server/public/analytics.js:565-596, 679-855`, `server/public/index.html:1763`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `SECURITY_AUDIT_LOG.md` & `TECHNICAL_SEO_AUDIT_LOG.md:311, 464`: Strict CSP, HSTS preload, `X-Frame-Options: DENY`.
  - `.audit-cache/protected-registry.json:475-477`: Documents `privacy.html:170` omitting Clarity while listing phantom Bing/Reddit/OpenAI tags, and `security.ts:374` lacking `https://*.google-analytics.com` (blocking regional GA4 `region1.google-analytics.com` hits).
  - `server/test/e2e-p0-verification.test.ts:3058-3061`: Asserts `/privacy` documents `/v1/telemetry/event` and `/v1/telemetry/crash` with zero entity fluff.
  - `server/test/e2e-competitive-remediation.test.ts:1037-1049, 1453-1459` (`T1.5.3`, `T1.9.2`): Asserts `/privacy` includes `Benjamin Cook`, UK address, `href="/about"`, and `November 2026`.
  - `server/test/seo.test.ts:1050-1062, 1064-1191`: Tests `smartscreen_recovery_shown`, `smartscreen_recovery_clicked`, and `A3` SmartScreen recovery telemetry pipeline.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **Revenue/Funnel Blindness:** Blocking `region1.google-analytics.com` in `security.ts:374` silently drops GA4 `purchase` and `begin_checkout` events for UK/EU traffic (SWEEPR's primary GBP market!).
  - **False `A3` Trigger Hazard vs. Lost Recovery:** Firing `installer_downloaded` on HTML `/download` page views (`analytics.js:566-596`) inflates download counts and prematurely triggers the SmartScreen banner; conversely, restricting it too aggressively so actual `.exe` clicks don't trigger `sweepr_dl_pending` breaks `A3` recovery!
- **Non-Negotiable Invariants / Guardrails:**
  1. **CSP Minimal Expansion (`security.ts:374`):** Add `https://*.google-analytics.com` and `https://*.analytics.google.com` to `connect-src` (and `https://*.clarity.ms` if Clarity uses regional subdomains) WITHOUT relaxing `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, or `'unsafe-eval'` exclusions.
  2. **`privacy.html:170` Accuracy + `T1.5.3`/`T1.9.2` Parity:** Replace phantom Bing/Reddit/OpenAI tags with accurate consent-gated **Microsoft Clarity**, **Google Analytics 4 (Consent Mode v2)**, **Meta Pixel**, Android crash telemetry (`DATA_SAFETY.md:62`), and `#email` checkout recovery notice—while preserving `/v1/telemetry/event`, `/v1/telemetry/crash`, `Benjamin Cook`, UK address, `/about` link, and `November 2026` (`e2e-p0-verification.test.ts:3058-3061`, `e2e-competitive-remediation.test.ts:1038, 1454`).
  3. **Binary-Scoped `A3` Trigger:** In `analytics.js:565-596`, restrict client-side `installer_downloaded` + `sweepr_dl_pending` to actual binary downloads (`?stream=1`, `.exe`, `.msi`, or the stream-initiating script on `/download?platform=windows`), so `seo.test.ts:1064-1191` and `renderSmartScreenRecoveryBanner()` still fire on real Windows installer downloads.

---

### `CONF-13` — Checkout `#email` Lead Capture & Simplifying `/order` + `/pricing` (`CRM-04` & `CRM-05`)
- **Protected Registry IDs:** `CRM-04` (*Early Lead Capture `/api/lead`*, `protected-registry.json:312-324`) & `CRM-05` (*Multi-SKU Checkout & Billing API*, `protected-registry.json:326-344`)
- **Affected Files & Routes:** `server/public/order.html:439-476, 1060, 2245-3598`, `server/public/pricing.html:676-787, 1020-1390`, `server/public/privacy.html:146`, `/de|fr|es/order`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `server/test/crm.test.ts:299-375`: Tests `POST /api/lead` recording `country`, `lead_device`, `created_at`, `lifecycle_stage: "lead"`, plus `/order` <-> `/` return visits (`200 OK`, Google Ads compliance).
  - `server/test/seo.test.ts:1081-1089`: `POST /api/lead` links `attribution_id` to `A3` recovery email dispatch (`prospect.alpha@example.com`).
  - `server/test/m1-pricing-skus.test.ts:212-928`:
    - `L213-255`: Locks all 30 currencies with `soloAnnualAmount` and `lifetimeAmount`.
    - `L472-499`: Parses `var CATALOG = {...}` directly from `pricing.html` via `vm.runInNewContext()` (`L478-488`)! Asserts `Flat Renewal`, `WELCOME20` on `pricing.html` and `order.html`, AND asserts `orderHtml` matches `/14-Day Money-Back Guarantee/i` inside `#discountModal` (`L494`)!
  - `server/test/e2e-competitive-remediation.test.ts:788-810, 1283-1348, 1765-1779`:
    - `TC-M1-T1-05` (`L788-810`) & `TC-M1-T2-04` (`L1283-1303`): `/pricing`, `/order`, `/refund`, `/terms` MUST show both `30-day` (Annual/6-Mo/Solo/Lifetime) and `14-day` (strictly scoped to Monthly via `hasInvalidAnnual14DayClaim`).
    - `TC-M1-T2-05` (`L1305-1311`): `/pricing` TCO comparison MUST show `2-yr` & `3-yr` cumulative savings (`99.99`/`19.99`/`5x`) with zero `NaN`/`undefined`.
    - `TC-M1-T3-01` (`L1775-1777`): `/order` HTML MUST expose `solo` / `1-device` and `lifetime`.
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **Cart Recovery & Checkout Revenue Risk:** Removing `POST /api/lead` entirely kills `A10` checkout abandonment recovery; removing `var CATALOG = {...}`, `#email`, `#cardName`, `#termsConsent`, `#legalConsent`, `?plan=`, `?offer=intro`, `?coupon=`, Stripe Elements (`allow="payment *; shared-autofill *"`), or any of the 8 PlanIds (`monthly`, `six_month`, `annual`, `solo_annual`, `lifetime`, `team_10`, `team_25`, `team_100`) breaks `m1-pricing-skus.test.ts:478` and live payment processing!
  - Removing `#discountModal`'s Monthly `14-Day Money-Back Guarantee` breaks `m1-pricing-skus.test.ts:494`.
- **Non-Negotiable Invariants / Guardrails:**
  1. **`#email` Blur Notice + API Preservation:** Add a clear recovery-email privacy notice directly beneath `#email` on `order.html` (disclosed in `privacy.html:146`); if UK/EEA blur firing is gated behind notice/consent, keep `captureOrderLead()` active on form submit (`order.html:3595`) and preserve `POST /api/lead` backend contract (`crm.test.ts:303`, `seo.test.ts:1081`).
  2. **Locked Checkout/Pricing Contracts:** Preserve `#email`, `#cardName`, `#termsConsent`, `#legalConsent`, `?plan=`, `?offer=intro`, `?coupon=`, `WELCOME20`, `Flat Renewal`, `var CATALOG = {...}` (`pricing.html`), all 8 PlanIds across 30 currencies, Stripe/PayPal/ApplePay/GPay/SEPA Elements, `#discountModal` Monthly `14-Day Money-Back Guarantee` (`m1-pricing-skus.test.ts:494`), TCO `2-yr`/`3-yr` savings (`TC-M1-T2-05`), and `solo`/`1-device` + `lifetime` selectors (`TC-M1-T3-01`).

---

### `CONF-14` — Updating `checker_cta_copy_v1` Variant B Copy (`14-Day` -> `30-Day`) (`CRM-06`)
- **Protected Registry ID:** `CRM-06` (*Telemetry, SmartScreen & Lifecycle Loops*, `protected-registry.json:346-362`)
- **Affected Files & Routes:** `server/src/experiments.ts:4, 20-36`, `server/src/safe-to-delete.ts:1838-1840`, `server/src/transactional-tools.ts:422`
- **Authoritative Citations (Changelogs & Locked Tests):**
  - `server/src/experiments.ts:20-36`: Defines `checker_cta_copy_v1` Variant B as `"Get the 5-Device Pro Licence (14-Day Guarantee) →"`, rendered in `safe-to-delete.ts:1839` on an `<a href="/order?plan=annual...">` link!
  - **Exact Test Assertions:**
    1. `server/test/seo.test.ts:1674-1702` (`Action 3.1`): Queries `/api/experiments/assign?visitor_id=vis_alpha_101`, asserts `assignJson.assignments.checker_cta_copy_v1.variant` is `"A"` or `"B"`, posts `experiment_conversion` with `experiment: "checker_cta_copy_v1"`, and checks `/api/crm/experiments` returns `checker_cta_copy_v1` with `conversions === 1` and `winning_variant`.
    2. `server/test/e2e-p0-verification.test.ts:2417-2425, 3052-3056` (`T2-BVA-4`): Queries `/api/experiments/assign?experiment=checker_cta_copy_v1` and asserts `Object.keys(singleJson.assignments)` equals `["checker_cta_copy_v1"]` and `experiment_exposure` row is written.
    3. `server/test/e2e-competitive-remediation.test.ts:261-315, 788-810, 1283-1303` (`TC-M1-T1-05`, `TC-M1-T2-04`): Annual plan (`/order?plan=annual`) carries a **30-day** Money-Back Guarantee, NOT 14-day!
  - *(Verified via full-suite search across `server/test/*.ts`: zero tests assert the literal `"14-Day Guarantee"` string in `experiments.ts` or `safe-to-delete.ts:1839`.)*
- **Organic Traffic / Revenue / Pipeline Risk:**
  - **Experiment ID Rename Risk:** Renaming `checker_cta_copy_v1` to `checker_cta_copy_v2` in `experiments.ts:4, 21` immediately **breaks `seo.test.ts:1678, 1698` and `e2e-p0-verification.test.ts:2417, 3052`**!
  - **Telemetry Continuity & M1 Compliance:** Leaving `"14-Day Guarantee"` on an Annual Pro CTA (`safe-to-delete.ts:1839`) suppresses conversion (half of visitors see 14 days instead of 30 days) and contradicts M1 (`30-day` on Annual). Changing Variant B text mid-flight without noting the rollout timestamp contaminates pre/post `experiment_exposure` comparison in `getExperimentSummary()`.
- **Non-Negotiable Invariants / Guardrails:**
  1. **Keep Experiment ID & Tracking Hooks Locked:** Keep `"checker_cta_copy_v1"` in `ExperimentId` (`experiments.ts:4, 21`), `data-experiment-id="checker_cta_copy_v1"`, `data-experiment-variant="${ctaVariant}"`, and `sweeprTrack('experiment_conversion', ...)` (`safe-to-delete.ts:1838-1840`) untouched so `seo.test.ts:1675-1701` and `e2e-p0-verification.test.ts:2417, 3052` pass 100%.
  2. **Fix Annual Guarantee Copy + Log Epoch:** Update `experiments.ts:25, 33` Variant B from `"14-Day Guarantee"` to `"Get 5-Device Pro (30-Day Guarantee) →"` (shortening for mobile parity AND fixing M1 Annual 30-day accuracy), and log a CRM changelog/epoch note (`SEO_CHANGELOG` / `seo_changelog`) marking the Variant B copy correction date so A/B z-score analysis (`computeTwoProportionZTest`) evaluates post-fix exposures cleanly.
