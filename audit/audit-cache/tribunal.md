# Phase 4B — Binding Conflict Resolution Tribunal Rulings (`CONF-01` through `CONF-16`)

- **Role:** Binding Tribunal Judge
- **Generated:** 2026-12-03T07:40:00Z
- **Authoritative Record Reviewed:**
  - `.audit-cache/tribunal-challenger.md` (`CONF-01`–`CONF-16`)
  - `.audit-cache/tribunal-defender.md` (`CONF-01`–`CONF-14` + independent Judge verification of `CONF-01`–`CONF-16` against `protected-registry.json`, `server/src/*.ts`, `server/public/*`, and `server/test/*.test.ts`)
  - `.audit-cache/protected-registry.json` (`SEO-01`–`SEO-10`, `CRM-01`–`CRM-07`, `DISC-01`–`DISC-07`)
  - `.audit-cache/systemic-summary.md`
- **Integrity Boundary:** Read-only audit; zero website source files, tests, or `.audit-cache/pages/*.md` files were modified.

---

## Executive Summary — Verdict Totals & Binding Docket

| Verdict Type | Count | Conflict IDs |
| :--- | :---: | :--- |
| **`APPROVE`** | **0** | — |
| **`APPROVE WITH GUARDRAILS`** | **15** | `CONF-01`, `CONF-02`, `CONF-03`, `CONF-04`, `CONF-05`, `CONF-06`, `CONF-07`, `CONF-08`, `CONF-09`, `CONF-11`, `CONF-12`, `CONF-13`, `CONF-14`, `CONF-15`, `CONF-16` |
| **`REJECT`** | **1** | `CONF-10` *(Naive deletion of `TRANSACTIONAL_TOOLS` & `renderTransactionalToolPage()` rejected; non-breaking in-place hygiene patch mandated)* |
| **Total Conflicts Ruled** | **16** | `CONF-01` through `CONF-16` |

### Summary Docket Table (`CONF-01`–`CONF-16`)

| Conflict ID | Protected Registry ID(s) | Core Dispute | Binding Verdict | Key Mandatory Co-Update / Invariant |
| :--- | :--- | :--- | :--- | :--- |
| **`CONF-01`** | `SEO-01` | Add `/trust` to `sitemap.xml` vs. `101`-URL cap | **`APPROVE WITH GUARDRAILS`** | Add `/trust` (`101` -> `102`) AND update **all 6** hardcoded `101`-URL test files (incl. `e2e-p0-verification.test.ts:2742`). |
| **`CONF-02`** | `SEO-03` | Remap 4 orphaned `CUSTOM_GSC_TITLES` keys (`pseo.ts`) | **`APPROVE WITH GUARDRAILS`** | Remap to 4 live `clean-items.json` slugs; keep 14 locked titles intact; pass `seo.test.ts:653-674` uniqueness/length. |
| **`CONF-03`** | `SEO-04` | Fix `/giveaway` `nofollow` & trim `.ed-actions` CTAs | **`APPROVE WITH GUARDRAILS`** | Keep `rel="nofollow"` on `/order*`, `/download?*`, `/login`; omit on clean `/download`; preserve `>= 4` inbound links to all 69 guides. |
| **`CONF-04`** | `SEO-05` | Align `noindex, nofollow` headers/meta & `page()` canonicals | **`APPROVE WITH GUARDRAILS`** | Route-scoped `noindex, nofollow` only; parameterize `page()` canonical (`/download` default); keep `/trust` `index, follow`. |
| **`CONF-05`** | `SEO-06` | Custom Editorial HTML `404` & unmatched `/bloat-watch/:slug` | **`APPROVE WITH GUARDRAILS`** | Register `app.notFound` after all `301`s; JSON 404 for `/api/*`, `/v1/*`, `/webhooks/*`; HTTP `404` + `noindex, nofollow`. |
| **`CONF-06`** | `SEO-07` | Rewrite `/support` refund FAQ, strip emojis, Editorial shell | **`APPROVE WITH GUARDRAILS`** | Keep `<!--email_off-->support@sweeprcleaner.com<!--/email_off-->` & all 7 `/support` form/API IDs; zero forbidden emojis. |
| **`CONF-07`** | `SEO-08` | Fix `/llms.txt` & `/llms-full.txt` refund/SKUs/`/trust` | **`APPROVE WITH GUARDRAILS`** | Retain `/14[- ]day[\s\S]*\/refund/i` scoped strictly to Monthly alongside `30-day` for Annual/Solo/6-Mo/Lifetime/Team. |
| **`CONF-08`** | `SEO-08` | `/alternatives/*` Card #1, `BreadcrumbList`, `SoftwareApplication`, `410` | **`APPROVE WITH GUARDRAILS`** | Keep 5 `<h3 class="ed-h3">` & `ItemList` `deepEqual`; keep pos 2 `"Tools"`; Free `$0/£0` Offer (`merchantListingIssues === []`). |
| **`CONF-09`** | `SEO-09` | Fix `+207px`/`+60px` pill overflows & 160–227 word prose walls | **`APPROVE WITH GUARDRAILS`** | Wrap `.ed-status`; move `Safari web companion / TestFlight beta` & CLI/SHA-256/Rust tokens into body/`<details>` (zero token loss). |
| **`CONF-10`** | `SEO-10` | Delete unreachable `TRANSACTIONAL_TOOLS` & `renderTransactionalToolPage()` | **`REJECT`** | Deletion breaks `tsc` (`keywords.ts:12,940,2141`, `app.ts:757`) & 3 tests (`e2e-p2-p3-acceptance.test.ts`); patch in-place instead. |
| **`CONF-11`** | `CRM-01` / `DISC-05` | UK/EEA consent gate for 90-day attribution cookies (`attribution.js`, `app.ts`) | **`APPROVE WITH GUARDRAILS`** | Block persistent cookies/`localStorage` pre-consent in UK/EEA; preserve in-memory `sweeprAttribution`, `?ref=` URLs, & `A3` IP fallback. |
| **`CONF-12`** | `CRM-02` / `DISC-05` | Unblock GA4 `region1` CSP, fix `privacy.html:170`, scope `A3` modal | **`APPROVE WITH GUARDRAILS`** | Narrow `connect-src` addition (`*.google-analytics.com`, `*.analytics.google.com`, `*.clarity.ms`); disclose Clarity; scope `A3` to binaries. |
| **`CONF-13`** | `CRM-04`, `CRM-05` | Disclose/gate `#email` blur `/api/lead`; fix `/order` & `/pricing` a11y/fold | **`APPROVE WITH GUARDRAILS`** | Deduplicate blur `POST /api/lead` + inline notice; preserve all checkout IDs, `var CATALOG`, 8 PlanIds, & Monthly `14-Day` `#discountModal`. |
| **`CONF-14`** | `CRM-06` | Fix `checker_cta_copy_v1` Variant B `+57px` overflow & `14-Day` claim | **`APPROVE WITH GUARDRAILS`** | Keep `checker_cta_copy_v1` ID & `data-experiment-*` hooks; update copy to `30-Day Guarantee` + CSS wrap + changelog epoch. |
| **`CONF-15`** | `SEO-09`, `CRM-05` | Surface Solo Annual & Lifetime in switcher `data-sweepr-pricing-cell` | **`APPROVE WITH GUARDRAILS`** | Atomically update 20 HTML files, `app.ts:1065,1086`, AND `llms-index.ts:345` regex so 30-currency replacement stays live. |
| **`CONF-16`** | `CRM-03` | Remove forced `ORDER_DRAFT_REDIRECT_PATHS` & `i18n.js:2` `302`/JS loop | **`APPROVE WITH GUARDRAILS`** | Replace forced 302/JS redirect & `800ms` autofill poll with dismissible `"Resume Checkout"` banner; keep `/order` form restore (`T5-ADV-9`). |

---

## Binding Conflict Rulings (`CONF-01` through `CONF-16`)

---

### `CONF-01` — `/trust` Missing from `sitemap.xml` vs. Exact `101`-URL Cap

- **Affected Pages/Files:** `trust` (`server/public/trust.html`), `feeds-and-manifests` (`server/public/sitemap.xml`, `server/src/app.ts:1143-1173`), plus 6 CI test suites.
- **Protected Registry ID(s):** `SEO-01` (*Sitemap Split & 101-URL Cap*, `protected-registry.json:94-110`).
- **Challenger Argument:**
  - `SEO-01` in `.audit-cache/protected-registry.json:96` is internally self-contradictory: it explicitly specifies *"must include /about & /trust"* while locking the total count at `101`. Empirical inspection of `server/public/sitemap.xml` confirms `101` `<loc>` entries (`has /trust: false`).
  - `/trust` was made indexable in M3 (`e2e-competitive-remediation.test.ts:1447`, `TC-M3-T2-01`) and hosts SWEEPR's primary Proof-of-Work assets (SSL.com Authenticode IV thumbprint `1800DBEA...`, VirusTotal permalinks, `safety.rs` boundaries, Zero-Telemetry code links). Omitting it from `sitemap.xml` degrades Pillar A & E authority and `Law #31` (Information Scent).
- **Defender Argument:**
  - `SEO_CHANGELOG.md:84-104, 255-274` established the strict Tier-1 vs. `/sitemap-cleanup.xml` split (`0` overlap) to cure GSC *"Crawled - currently not indexed"* bloat.
  - Adding `/trust` naively breaks 5 cited test suites hardcoding `101` (`e2e-seo-hygiene.test.ts:80-81`, `editorial-redesign-audit.test.ts:151-152`, `challenger-m1-empirical-stress.test.ts:231, 279`, `challenger-m6-1-empirical-stress.test.ts:69, 73, 159`, `challenger-m6-3-empirical-gate.test.ts:76-82, 94, 98, 133-135, 183-185`), while dropping one of the `69` curated guides to keep `101` breaks `e2e-seo-hygiene.test.ts:744-753` (`TC-T3-SYNC-01`).
  - **Independent Judge Verification Finding:** A codebase-wide grep across `server/test/*.ts` discovered a **6th hardcoded `101` assertion omitted by both briefs**: `server/test/e2e-p0-verification.test.ts:2742` (`assert.equal(locs.length, 101, ...)`).
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - `SEO-01`'s own specification (`must include /about & /trust`) supersedes the stale `101` arithmetic left behind when `/trust` was added in commit `9ce200b`. Sacrificing any of the `69` curated guides to stay at `101` is strictly prohibited.
  - **Mandatory Guardrails:**
    1. Insert `<url><loc>https://sweeprcleaner.com/trust</loc>...</url>` into `server/public/sitemap.xml` (bringing the Tier-1 count from `101` to **`102`**) while preserving UTF-8 no-BOM header bytes (`60, 63, 120, 109` per `challenger-m6-3-empirical-gate.test.ts:47-65`).
    2. Atomically update **all 6** hardcoded `101` test assertions to `102` (updating `6 hubs + 1 about + 1 trust + 4 policy + 1 tool + 20 switchers + 69 guides = 102` and adding `https://sweeprcleaner.com/trust` to `requiredHubs`):
       - `server/test/e2e-seo-hygiene.test.ts:80-81`
       - `server/test/editorial-redesign-audit.test.ts:151-152` *(plus test titles/descriptions at `L143, 218, 318`)*
       - `server/test/challenger-m1-empirical-stress.test.ts:231, 279`
       - `server/test/challenger-m6-1-empirical-stress.test.ts:69, 73, 159-160`
       - `server/test/challenger-m6-3-empirical-gate.test.ts:76-82, 94, 98, 133, 183-184`
       - `server/test/e2e-p0-verification.test.ts:2742`
    3. Update `.audit-cache/protected-registry.json` (`SEO-01`) documentation to `102` URLs. Maintain `1:1` parity between static `sitemap.xml` and dynamic `GET /sitemap.xml`, keep all `69` curated guides, keep `0` overlap with `/sitemap-cleanup.xml`, and keep `/download`, `/bloat-watch`, `/de|fr|es`, and `311` noindexed guides excluded.

---

### `CONF-02` — 4 Orphaned `CUSTOM_GSC_TITLES` Keys in `server/src/pseo.ts`

- **Affected Pages/Files:** `clean-item-guide` (`server/src/pseo.ts:254, 262, 263, 272, 286`, `server/src/data/clean-items.json`, `server/src/seo/keywords.ts:85`, `server/src/seo/product-advisor.ts:1055, 1057`).
- **Protected Registry ID(s):** `SEO-03` (*Locked CTR `<title>` & Meta Substrings*, `protected-registry.json:127-141`).
- **Challenger Argument:**
  - Empirical check of `clean-items.json` proves 4 keys in `CUSTOM_GSC_TITLES` (`pseo.ts:254, 262, 263, 272`) do not exist (`"adobe-media-cache"`, `"pip-cache"`, `"delivery-optimization"`, `"chrome-gpu-shader-cache"`), while the real indexable guides (`"adobe-premiere-media-cache"`, `"pip-http-wheels-cache"`, `"delivery-optimization-cache"`, `"chrome-service-worker-cache"`) silently miss their hand-tuned GSC CTR `<title>` overrides. Zero `server/test/*.ts` assertions reference those 4 dead key strings.
- **Defender Argument:**
  - `TECHNICAL_SEO_AUDIT_LOG.md:1293-1307, 1659-1676` enforces a 14-day CTR cooldown and `LOCKED_TEST_TITLE_SLUGS` (`keywords.ts:85` imports `CUSTOM_GSC_TITLE_SLUGS` from `pseo.ts:286`).
  - `server/test/e2e-seo-hygiene.test.ts:403-521` (`TC-T2-TITLE-01`, `TC-T2-TITLE-02`) locks 14 verbatim titles and description bounds/substrings, and `server/test/seo.test.ts:645-675` enforces `title.length` in `[30..115]`, `desc.length` in `[70..160]`, and **100% catalog-wide uniqueness** across `>= 350` `clean-items.json` entries.
  - **Independent Judge Verification Finding:** `server/src/seo/product-advisor.ts:1055, 1057` also references `"chrome-gpu-shader-cache"` and `"delivery-optimization"` in `supporting_content_slugs`.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Dead keys that never execute provide zero CTR benefit while leaking generic titles onto 4 live indexable guides (`Pillar E` & `Law #31`). However, remapping keys changes live `<title>` output on 4 indexable URLs and touches `CUSTOM_GSC_TITLE_SLUGS` (`keywords.ts:85`), requiring strict validation.
  - **Mandatory Guardrails:**
    1. Remap the 4 keys in `CUSTOM_GSC_TITLES` (`pseo.ts:254, 262, 263, 272`) — and ensure matching entries in `CUSTOM_GSC_DESCRIPTIONS` (`pseo.ts:288+`) if applicable — to `"adobe-premiere-media-cache"`, `"pip-http-wheels-cache"`, `"delivery-optimization-cache"`, and `"chrome-service-worker-cache"`.
    2. Do NOT alter any of the 14 verbatim `<title>` strings locked in `e2e-seo-hygiene.test.ts:403-474` or the description rules in `L476-521`.
    3. Verify via `seo.test.ts:645-675` that all 4 remapped items exist in `clean-items.json`, are indexable (`!noindex && !mergedIntoSlug`), pass `[30..115]` title / `[70..160]` description bounds, maintain 100% uniqueness (`seenTitles`, `seenDescs`), and pass `RETIRED_5X_SUFFIX_RE` / `RETIRED_CARTESIAN_SUFFIXES` checks.
    4. Also align `product-advisor.ts:1055, 1057` (`"chrome-gpu-shader-cache"` -> `"chrome-service-worker-cache"`, `"delivery-optimization"` -> `"delivery-optimization-cache"`), and add a test asserting every key in `CUSTOM_GSC_TITLE_SLUGS` exists in `getCleanItems()`.

---

### `CONF-03` — `rel="nofollow"` Discipline & Hero CTA Pruning Across `/giveaway`, `/refund`, `/vs/*`, `/clean`, `/tools`

- **Affected Pages/Files:** `giveaway` (`server/src/giveaway.ts:858`), `refund` (`server/public/refund.html:194-198`), `home` (`server/public/index.html:1342`), `vs/*` & `alternatives/*` (`server/public/vs/*.html:120-125`), `clean-directory` (`server/src/pseo.ts`), `tools-hub` (`server/src/transactional-tools.ts`), `server/src/ui-shell.ts`.
- **Protected Registry ID(s):** `SEO-04` (*`rel="nofollow"` Discipline*, `protected-registry.json:143-157`) & `SEO-02` (*Curated Indexable Guide Set*, `protected-registry.json:112-125`).
- **Challenger Argument:**
  - `server/src/giveaway.ts:858` renders `#gotdUpgradeLink` (`href="/order?plan=annual&coupon=..."`) **without `rel="nofollow"`**, violating `SEO-04`.
  - Meanwhile, 20 `/vs/*` and `/alternatives/*` hero `.ed-actions` blocks stack 4 equal-weight buttons (`Download Free Cleaner`, `Get 5-Device Pro`, `Pricing & Unlimited Free Clean`, `14-Day Refund Policy`), violating `Law #7` (Von Restorff), `Law #8` (Choice Overload), and `Law #14` (Hick's Law) while pushing mobile CTAs down to `y=1058..1708`.
- **Defender Argument:**
  - `SEO_CHANGELOG.md:91` and `server/test/editorial-redesign-audit.test.ts:218-320` (`test 3`, `L266-319`) + `server/test/tier5-p0-adversarial.test.ts:1748-1758` enforce:
    1. Every `<a href="/order...">` and parameterized `<a href="/download?...">` MUST have `rel="nofollow"`.
    2. Every clean `<a href="/download">` MUST NOT have `rel="nofollow"`.
    3. Every internal link across the Tier-1 graph MUST return `200` indexable (except `intentionalNoindexPaths = {"/download", "/order", "/login", "/dashboard"}`).
    4. All `69` curated indexable guides MUST retain **`>= 4` inbound internal links** (`starvedGuides === []`, `editorial-redesign-audit.test.ts:309-319`).
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Fixing `/giveaway`'s missing `nofollow` brings it into compliance with `SEO-04`, and pruning redundant `/order` & `"14-Day Refund Policy"` buttons on `/vs/*` & `/tools` eliminates choice overload without hurting SEO equity—provided link-graph invariants remain intact.
  - **Mandatory Guardrails:**
    1. Add `rel="nofollow"` to `#gotdUpgradeLink` (`giveaway.ts:858`) and to any `/login` CTA added on `refund.html:194-198` or `/checkout/success`.
    2. Strictly preserve the `SEO-04` partition across every edited template: every `<a href="/order...">` and `<a href="/download?...">` MUST include `rel="nofollow"`; every clean `<a href="/download">` MUST omit `rel="nofollow"`.
    3. When trimming redundant `.ed-actions` buttons on `/vs/*` and `/alternatives/*` (e.g., cutting duplicate `/order` & `Refund Policy` buttons down to 1 primary `/download` + 1 secondary `/pricing` or `/order?...` with `rel="nofollow"`) or grouping guide links on `/`, `/clean`, and `/tools`, run `editorial-redesign-audit.test.ts:218-320` to guarantee **all `69` curated guides maintain `>= 4` inbound internal links** (`starvedGuides.length === 0`) and `0` internal links point to `301`/`404`/`410`/noindexed targets.

---

### `CONF-04` — Robots Headers & Meta Alignment (`/dashboard`, `/checkout/*`, `/delete-account`, `/ios-app`, `/order`, `/trust`)

- **Affected Pages/Files:** `order` (`server/public/order.html:9`, `server/src/app.ts:965, 972`), `dashboard` (`server/public/dashboard.html:9`, `app.ts:5475`), `delete-account` (`app.ts:5866-5878`), `ios-app` (`app.ts:2371`), `checkout-success` / `checkout-cancel` / `checkout-portal-return` (`app.ts:1259-1277, 9878-9890`), `trust` (`server/public/trust.html`, `app.ts:1019`).
- **Protected Registry ID(s):** `SEO-05` (*`X-Robots-Tag` & Meta `robots`*, `protected-registry.json:159-174`).
- **Challenger Argument:**
  - Direct contradictions verified in source:
    1. `order.html:9` declares `<meta name="robots" content="noindex, follow">`, conflicting with HTTP `X-Robots-Tag: noindex, nofollow` (`app.ts:965, 972`).
    2. `GET /dashboard` (`app.ts:5475`) lacks an HTTP `X-Robots-Tag: noindex, nofollow` header.
    3. `GET /delete-account` (`app.ts:5866-5878`) lacks both `<meta name="robots" content="noindex, nofollow">` and HTTP `X-Robots-Tag: noindex, nofollow` despite being linked from `/privacy` (`e2e-p0-verification.test.ts:2274`).
    4. Shared `page()` helper (`app.ts:1259-1277`) stamps `<link rel="canonical" href="https://sweeprcleaner.com/download">` and `/download` `WebPage` JSON-LD onto `/checkout/success`, `/checkout/cancel`, and `/checkout/portal-return`, and omits `X-Robots-Tag: noindex, nofollow` on `/checkout/*`.
- **Defender Argument:**
  - `SEO_CHANGELOG.md:113` mandates exact HTTP/meta alignment.
  - `server/test/seo.test.ts:639-640, 714-720` locks `/order?plan=annual` (`X-Robots-Tag: noindex, nofollow`) and `/download?platform=picker` (`X-Robots-Tag: noindex, nofollow`, meta `noindex`, AND `canonical === "https://sweeprcleaner.com/download"`).
  - `server/test/challenger-m1-empirical-stress.test.ts:289-320` locks `/${loc}/order` (`X-Robots-Tag: noindex, nofollow`), `e2e-seo-hygiene.test.ts:255-292, 535-545` locks `noindex, follow` on `/de|fr|es` and indexability on `/` & `/pricing`, and `e2e-competitive-remediation.test.ts:1447-1456` (`TC-M3-T2-01`) forbids any `noindex` on `/trust`.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Eliminating conflicting `follow`/`nofollow` directives and misattributed `/download` canonicals on `/checkout/*` improves technical SEO clarity without threatening any indexable ranking page, provided `page()` remains backward-compatible for `/download?platform=picker` and `noindex` is scoped per-route.
  - **Mandatory Guardrails:**
    1. Update `server/public/order.html:9` to `<meta name="robots" content="noindex, nofollow">`.
    2. Apply `c.header("X-Robots-Tag", "noindex, nofollow")` explicitly on `GET /dashboard` (`app.ts:5475`), `GET /login` (`app.ts:984`), `GET /delete-account` (`app.ts:5866`, alongside `<meta name="robots" content="noindex, nofollow">` at `L5873`), `GET /ios-app` (`app.ts:2371`), and `/checkout/success|cancel|portal-return` (`app.ts:9878-9890`). Never use a broad wildcard middleware that could hit `/trust`, `/`, or `/pricing`.
    3. Parameterize `page(rawTitle, msg, downloadLink = false, opts?: { canonicalPath?: string })` (`app.ts:1259-1277`) with `canonicalPath` defaulting to `"/download"` (preserving `seo.test.ts:719` on `/download?platform=picker`) while passing `"/checkout/success"`, `"/checkout/cancel"`, and `"/checkout/portal-return"` from those respective handlers (updating `WebPage` JSON-LD `url` and `name` to match).
    4. Keep `/trust` strictly `200` `index, follow` with zero `X-Robots-Tag: noindex` or meta `noindex` (`TC-M3-T2-01`).

---

### `CONF-05` — Bare Plain-Text `404 Not Found` (`+590px` Mobile Overflow) & Unmatched `/bloat-watch/:slug`

- **Affected Pages/Files:** `404-not-found` (`server/src/app.ts:9923`), `bloat-watch-retired` (`server/src/app.ts:1174-1188`).
- **Protected Registry ID(s):** `SEO-06` (*301 Canonical & Legacy Redirects*, `protected-registry.json:176-189`).
- **Challenger Argument:**
  - Empirical browser inspection (`viewport-inspection.md:18, 180`) confirms unknown URLs return Hono's raw plain-text `"404 Not Found"` (`0` HTML, `0` viewport meta, `0` `<h1>`, `0` recovery CTAs, `980px` mobile width = **`+590px` horizontal overflow**). This breaks `Law #1` (Aesthetic-Usability), `Law #17` (Peak-End), `Law #24` (Jakob's), and `Law #34` (Fogg), earning `404-not-found` an **F**.
- **Defender Argument:**
  - `SEO_CHANGELOG.md:91, 278-296`, `seo.test.ts:593-612, 641-643`, `e2e-seo-hygiene.test.ts:294-301, 523-533, 580-666`, `editorial-redesign-audit.test.ts:322-353`, and `e2e-p2-p3-acceptance.test.ts:1560-1623` lock single-hop `301` redirects on `.html`, `/month|/mo|/year|/yr`, `/cdn-cgi/l/email-protection`, 10 `RETIRED_TOOL_REDIRECTS`, 7 `BLOAT_WATCH_SLUG_REDIRECTS`, and `0` `301 -> noindex` chains. Misplacing a catch-all route or returning `200` soft-404s or HTML on `/api/*` would break APIs and SEO tests.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Using Hono's dedicated `app.notFound(...)` hook guarantees all registered routes and `301` redirects execute first and only genuine unmatched requests enter the custom 404 handler.
  - **Mandatory Guardrails:**
    1. Register `app.notFound((c) => ...)` at the end of `createApp()` (`app.ts:9923` — strictly `app.notFound`, never `app.get("*")`).
    2. Branch immediately on API/machine paths: if `c.req.path.startsWith("/api/") || c.req.path.startsWith("/v1/") || c.req.path.startsWith("/webhooks/")`, return `c.json({ error: "not_found" }, 404)`.
    3. For all HTML requests, return **HTTP `404`** (never `200`) with `X-Robots-Tag: noindex, nofollow`, `<meta name="robots" content="noindex, nofollow">`, Editorial Shell (`renderEditorialHead` + `renderSiteHeader` + `renderSiteFooter` + `/sweepr-editorial.css`, zero `glass-nav` or forbidden emojis), a clear `<h1>`, and 3 recovery links (`/clean`, `/safe-to-delete`, `/support` — clean `/download` if included must omit `rel="nofollow"` per `SEO-04`).
    4. Preserve all `BLOAT_WATCH_SLUG_REDIRECTS` (`app.ts:1037-1045`) and `RETIRED_TOOL_REDIRECTS` (`app.ts:1110-1112`) as single-hop `301`s (`0` `301 -> noindex` chains); unmatched `/bloat-watch/:slug` (`app.ts:1183`) may cleanly fall through to `c.notFound()` (now rendering the Editorial HTML 404) or `301` to indexable `/state-of-windows-storage`.

---

### `CONF-06` — `/support` `<!--email_off-->` Guard, Forbidden Emojis & Editorial Shell Hygiene

- **Affected Pages/Files:** `support` (`server/public/support.html:174, 185, 220, 252, 254`), `checkout-success` (`server/src/app.ts:9881, 9887`), `download` (`app.ts:9146-9157`), `tools-slug-retired` (`server/src/transactional-tools.ts`), `bloat-watch-retired` (`server/src/seo/bloat-watch.ts:913`), `404-not-found`.
- **Protected Registry ID(s):** `SEO-07` (*Editorial CSS Shell & Content Hygiene*, `protected-registry.json:191-206`).
- **Challenger Argument:**
  - `support.html:174, 220, 252, 254` states a stale `14-day` refund policy causing billing disputes (`DISC-01`), while `/checkout/success` (`app.ts:9881, 9887`), `transactional-tools.ts`, and `bloat-watch.ts:913` contain raw emojis (`🎉`, `🛡️`, `📊`, `⚡`, etc.) violating Pillar C anti-slop craft.
- **Defender Argument:**
  - `server/test/editorial-redesign-audit.test.ts:166-216` (`test 2`) strictly asserts:
    - Zero forbidden emojis (`🟢`, `🔥`, `⚡`, `🛡️`, `📊`) across audited routes (`L185, 201-203`).
    - Presence of `class="site-header"` and `/sweepr-editorial.css`, and absence of `glass-nav`, `btn hidden`, raw LaTeX, raw Markdown `##`, or `/cdn-cgi/l/email-protection` (`L193-199`).
    - On `/support`: `id="supportForm"`, `id="supEmail"`, `id="supSubject"`, `id="supMessage"`, `id="supBtn"`, `id="supStatus"`, `/api/support-ticket`, AND `/<!--email_off-->[\s\S]*?support@sweeprcleaner\.com[\s\S]*?<!--\/email_off-->/i` (`L205-214`).
  - `e2e-p2-p3-acceptance.test.ts:1037-1054` (`T1.5.3`) requires `Benjamin Cook`, `87 Upper Brighton Road, Worthing, West Sussex`, `href="/about"`, and `within 1 business day (UK time)`.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Fixing stale `14-day` copy on `/support` and removing emojis across templates aligns directly with `SEO-07` and `DISC-01`—only the `<!--email_off-->` wrapper and form/entity identifiers are fragile under copy edits.
  - **Mandatory Guardrails:**
    1. Rewrite `support.html:174, 220, 252, 254` to `"30-day money-back guarantee on Annual, Solo Annual, 6-Month, Lifetime & Team plans (14-day on Monthly)"` while keeping `<!--email_off--><a href="mailto:support@sweeprcleaner.com"...>support@sweeprcleaner.com</a><!--/email_off-->` intact at `support.html:185` and `254` (and wrap any new `support@sweeprcleaner.com` instances on `/privacy`, `/terms`, `/refund`, `/about` in `<!--email_off-->...<!--/email_off-->`).
    2. Preserve all 7 `/support` form/API identifiers (`supportForm`, `supEmail`, `supSubject`, `supMessage`, `supBtn`, `supStatus`, `/api/support-ticket`), `Benjamin Cook`, UK Worthing address, `href="/about"`, and `within 1 business day (UK time)`.
    3. Strip all emojis (`🎉`, `🛡️`, `🟢`, `🔥`, `⚡`, `📊`, etc.) from `app.ts:9881, 9887` (`/checkout/success`), `app.ts:9146-9157`, `bloat-watch.ts:913`, and `transactional-tools.ts`, and use `.site-header` + `/sweepr-editorial.css` (zero `glass-nav`/`btn hidden`) on the new Editorial `404`.

---

### `CONF-07` — `/llms.txt` & `/llms-full.txt` Stale `14-Day Refund`, Missing SKUs & Missing `/trust`

- **Affected Pages/Files:** `feeds-and-manifests` (`server/src/seo/llms-index.ts:224, 271`, `server/public/llms.txt:43`).
- **Protected Registry ID(s):** `SEO-08` (*JSON-LD, OG & GEO Schema Contracts*, `protected-registry.json:208-227`).
- **Challenger Argument:**
  - Both `llms-index.ts:224, 271` and static `server/public/llms.txt:43` falsely state a blanket `"14-day money-back guarantee"`, omit Solo Annual (`£29.99/yr`, 1 device), Lifetime v1.x (`£79.99` once), and Team (`10/25/100`), and omit `https://sweeprcleaner.com/trust` — causing AI answer engines to hallucinate wrong refund and SKU terms.
- **Defender Argument:**
  - `SEO_CHANGELOG.md:67-79` locks clean GEO formatting (`0` noindexed links, `X-Robots-Tag: noindex, follow` on `/llms-full.txt`).
  - Verified directly at `server/test/e2e-p2-p3-acceptance.test.ts:1439` (`T1.8.5`):
    `assert.match(res.text, /14[- ]day[\s\S]*\/refund|\/refund[\s\S]*14[- ]day/i, "/llms.txt missing 14-day /refund citation");`
  - Meanwhile `e2e-competitive-remediation.test.ts:261-315, 788-810, 1283-1303` (`TC-M1-T1-05`, `TC-M1-T2-04`) forbids attributing a 14-day refund to Annual/Solo/6-Month plans, and `T1.8.1–T1.8.4` (`L1352-1429`) lock `6.76 MB`/`MiB`, `Individual Validation`/`IV`, zero `6.52 MB`/`OV`, and monotonically descending Top-10 GB ranking.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Dual-satisfying phrasing resolves both M1 factual accuracy and the `T1.8.5` regex test with zero test changes required.
  - **Mandatory Guardrails:**
    1. Update `llms-index.ts:224, 271` to list all 5 consumer SKUs (`Solo Annual £29.99/yr` 1-device, `Monthly £9.99/mo`, `6-Month £38.99/6mo`, `Annual £49.99/yr`, `Lifetime v1.x £79.99` once) + `Team (10/25/100 seats)` at `/enterprise`, plus `https://sweeprcleaner.com/trust`.
    2. Use exact refund phrasing that scopes `14-day` strictly to Monthly while matching `/14[- ]day[\s\S]*\/refund/i` (`e2e-p2-p3-acceptance.test.ts:1439`):
       `30-day money-back guarantee on Annual, Solo Annual, 6-Month, Lifetime v1.x & Team plans (14-day on Monthly): https://sweeprcleaner.com/refund`
    3. Regenerate static `server/public/llms.txt` via `syncStaticLlmsTxtFile` (`llms-index.ts:312`) so static & dynamic `/llms.txt` match `1:1`, while preserving `Benjamin Cook`, GitHub/`release-manifest.json` checksums, `winget`/`scoop` commands, `6.76 MB`/`MiB`, `IV`, monotonically descending Top-10 GB list, `0` noindexed links, and `X-Robots-Tag: noindex, follow` on `/llms-full.txt`.

---

### `CONF-08` — `/alternatives/*` `ItemList` Parity, `/safe-to-delete` `BreadcrumbList`, `/vs/*` `SoftwareApplication` Offers & `410` Canonical

- **Affected Pages/Files:** `alternatives-*` (10 pages: `server/public/alternatives/*.html:29, 147-182`), `safe-to-delete` (`server/src/safe-to-delete.ts:1695-1706, 1768-1774`), `vs-*` (10 pages: `server/public/vs/*.html:29`), `clean-item-gone` (`server/src/pseo.ts:185-196`).
- **Protected Registry ID(s):** `SEO-08` (*JSON-LD, OG & GEO Schema Contracts*, `protected-registry.json:208-227`).
- **Challenger Argument:**
  - Four structural schema/UX defects: (1) `/alternatives/*` Card #1 (`1. SWEEPR Cleaner`) packs 155–236 words into one `<p>` vs. ~35 words in Cards #2–#5 (`Law #5` Similarity, `Law #9` Chunking); (2) `/safe-to-delete` JSON-LD `BreadcrumbList` position 1 emits `"SWEEPR Cleaner"` (`safe-to-delete.ts:1697`) while visible HTML emits `"Home"` (`L1769`); (3) `/vs/*` & `/alternatives/*` `SoftwareApplication` JSON-LD omits `"offers"` and iOS qualification; (4) `renderPseoGonePage` (`pseo.ts:193`) emits a self-referencing `<link rel="canonical">` on HTTP `410 Gone` pages.
- **Defender Argument:**
  - `server/test/editorial-redesign-audit.test.ts:477-500` (`test 7`) requires `ItemList` `numberOfItems === 5` and `itemListElement` names to `deepEqual` the 5 rendered `<h3 class="ed-h3">1..5. ...</h3>` headings (`L499`), and zero HTML/entities in `Article.headline`.
  - `e2e-p2-p3-acceptance.test.ts:1222-1348` locks `/safe-to-delete` `BreadcrumbList` position `2` as `{ name: "Tools", item: "https://sweeprcleaner.com/tools" }` (`L1325`), zero `ReturnByMail`, zero `OfferShippingDetails`, and `merchantListingIssues === []`. Note `seo.test.ts:1213-1249` flags paid `Offer` nodes (`price > 0`) lacking merchant fields while exempting Free `$0`/`£0` offers!
  - `editorial-redesign-audit.test.ts:369-371` & `e2e-seo-hygiene.test.ts:614-624` lock `status: 410`, `X-Robots-Tag: noindex, nofollow`, and `<meta name="robots" content="noindex, nofollow">` on `410` pages.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Every schema parity fix and Card #1 chunking improvement is cleanly achievable without violating `ItemList`, `BreadcrumbList`, or Merchant Listings checks.
  - **Mandatory Guardrails:**
    1. On all 10 `/alternatives/*` pages, trim Card #1 `<p>` prose to ~45–60 words + `<details>` verification block while leaving the 5 `<h3 class="ed-h3">1..5. ...</h3>` titles and `ItemList` JSON-LD names `1:1` untouched (`editorial-redesign-audit.test.ts:495-500`).
    2. Change `/safe-to-delete` JSON-LD `BreadcrumbList` position `1` (`safe-to-delete.ts:1697`) from `"SWEEPR Cleaner"` to `"Home"`, keeping position `2` strictly `{ name: "Tools", item: "https://sweeprcleaner.com/tools" }` (`e2e-p2-p3-acceptance.test.ts:1325`).
    3. On `/vs/*` and `/alternatives/*` `SoftwareApplication` JSON-LD, include ONLY the Free tier `"offers": {"@type":"Offer","price":"0","priceCurrency":"GBP"}` (or pass `parseHtml(html).merchantListingIssues === []` in `seo.test.ts:1213-1249` with zero `ReturnByMail`/`OfferShippingDetails`). Any iOS mention in `operatingSystem` must remain qualified or omitted per `SEO-09`.
    4. Omit `<link rel="canonical">` on `410 Gone` (`pseo.ts:193`) while strictly keeping `status: 410`, `X-Robots-Tag: noindex, nofollow`, and `<meta name="robots" content="noindex, nofollow">`, verified against `e2e-seo-hygiene.test.ts:614-624`.

---

### `CONF-09` — Mobile `+207px`/`+60px` `.ed-status-safe` Overflows & 160–227 Word Walls on Locked Switchers

- **Affected Pages/Files:** `server/public/sweepr-editorial.css:375-384`, `server/public/vs/{cleanmymac,daisydisk,onyx,pearcleaner,ccleaner,...}.html`, `server/public/alternatives/{cleanmymac,daisydisk,onyx,pearcleaner,...}.html`, `server/public/trust.html`, `server/src/giveaway.ts:502`.
- **Protected Registry ID(s):** `SEO-09` (*Mac Comparison & Switcher Page Locks*, `protected-registry.json:229-243`).
- **Challenger Argument:**
  - `.ed-status { white-space: nowrap; }` (`sweepr-editorial.css:383`) combined with long pill copy (`"2026 Comparison · Windows, Mac, Android & iOS (Safari web companion / TestFlight beta)"` at `vs/ccleaner.html:110`) causes **`+207px` mobile overflow** on `/vs/ccleaner`, **`+60px` M / `+48px` T overflow** on `/trust`, and `+27px` on `/vs/wise-disk-cleaner` (`viewport-inspection.md:20, 114, 152, 161`).
  - Quick Verdicts (`vs/ccleaner.html:119`, `vs/cleanmymac.html:119`) pack 160–190 words into single paragraphs, table cells pack 110 words + 64-char SHA-256 hashes + CLI strings, and the 31-word Quarantine parenthetical is repeated 3–5× verbatim per page.
- **Defender Argument:**
  - `SEO_CHANGELOG.md:41` documents live high-DR backlinks (Loganix `#198BC21D`) pointing to `/vs/ccleaner`.
  - `editorial-redesign-audit.test.ts:404-502` (`test 7`), `e2e-p2-p3-acceptance.test.ts:954-960, 1154-1171` (`T1.4.2`, `T1.6.4`), and `tier5-p0-adversarial.test.ts:1147-1155` (`T5-ADV-2`) enforce **14 forbidden strings** (`L415-430`) and **25+ required tokens** across the 8 Mac pages, 10 Windows switchers, and giveaway emails (`Safari web companion / TestFlight beta`, never `"iOS web/TestFlight beta"`, zero unqualified `iOS`, `When to keep`, `#switcher-interactive-audit-cta`, `~/Library/Caches`, `/clean/mac/system-data-huge`, `Unlimited Temp & Browser Cache Clean`, `2–10 GB`, `5 GB default`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, `certutil`/`Get-AuthenticodeSignature`, `shasum`, `codesign`, `spctl`, `/release-manifest.json`, `brew install --cask sweepr-cleaner`, `mdutil`, `lsregister`, `dscacheutil`, `docs/public-rules-catalog.json`, `6.76 MB`, `7.08 MB`, and all 6 Rust differentiators on Windows `/vs/*`).
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Fixing `+207px` mobile overflow on SWEEPR's top BOFU switcher pages and breaking up 190-word walls is mandatory for conversion and readability, and is 100% compatible with `SEO-09` because tests check server-rendered DOM presence—not pill placement or uncollapsed paragraphs.
  - **Mandatory Guardrails:**
    1. In `sweepr-editorial.css:383`, allow `.ed-status` to wrap cleanly on mobile (`@media (max-width: 640px) { .ed-status { white-space: normal; line-height: 1.35; max-width: 100%; } }`), and shorten top `.ed-status-safe` hero pills to concise metadata (`"2026 Comparison · Windows, Mac & Mobile"`), while placing the exact string `iOS (Safari web companion / TestFlight beta)` inside the comparison body/Platform row (zero unqualified `iOS`, zero `"iOS web/TestFlight beta"`).
    2. Convert Quick Verdicts to 2–3 scannable bullets (`<= 70` words), state the 31-word Quarantine parenthetical (`2–10 GB budget, 5 GB default...`) **once** cleanly in the Safety section rather than 4× verbatim, and place 64-char SHA-256 hashes + CLI verification commands inside a server-rendered `<details>` disclosure block so **every single required `SEO-09` / `T1.4.2` / `T1.6.4` token remains present in static HTML** and zero forbidden strings (`editorial-redesign-audit.test.ts:415-430`) are introduced.

---

### `CONF-10` — Deleting Dead Unreachable `transactional-tools.ts` Code Locked by `e2e-p2-p3-acceptance.test.ts`

- **Affected Pages/Files:** `tools-slug-retired` (`server/src/transactional-tools.ts:25-394, 414-748`), `server/src/app.ts:71, 74, 757, 1110-1123`, `server/src/seo/keywords.ts:12, 940, 2141`, `server/test/e2e-p2-p3-acceptance.test.ts:14, 1211-1214, 1245-1248, 1340-1347`.
- **Protected Registry ID(s):** `SEO-10` (*Transactional Tools & Path Checker Contracts*, `protected-registry.json:245-260`).
- **Challenger Argument:**
  - All 10 `TRANSACTIONAL_TOOLS` slugs are 301-redirected via `RETIRED_TOOL_REDIRECTS` (`app.ts:1110-1112`), making `renderTransactionalToolPage()` (`414-748`) unreachable in HTTP production while harboring 4 broken `targetCleanSlugs` (`255, 291, 331, 370`), stale `14-Day` copy (`422, 636`), and 16+ forbidden emojis. Challenger proposed either deleting the dead code + 3 unit test blocks (Option A) or patching in-place (Option B).
- **Defender Argument:**
  - `SEO_CHANGELOG.md:91` consolidated the 10 retired `/tools/:slug` pages via `RETIRED_TOOL_REDIRECTS` (`transactional-tools.ts:396-407`), tested across 3 suites (`e2e-seo-hygiene.test.ts:15, 117-123`, `editorial-redesign-audit.test.ts:13, 334, 339`, `e2e-p2-p3-acceptance.test.ts:1610-1615`).
  - Deleting `TRANSACTIONAL_TOOLS` or `renderTransactionalToolPage` breaks TypeScript compilation (`tsc --noEmit`) at `server/src/seo/keywords.ts:12` and breaks `e2e-p2-p3-acceptance.test.ts:14, 1211-1214, 1245-1248, 1340-1347`.
  - **Independent Judge Verification Finding:** Direct grep confirmed **two additional live production dependencies omitted from the earlier dossiers**: `server/src/app.ts:757` (`...TRANSACTIONAL_TOOLS.map((t) => "/tools/" + t.slug)`) seeds SEO keyword tracking, and `server/src/seo/keywords.ts:940, 2141` iterates `TRANSACTIONAL_TOOLS` to deduplicate keyword candidates (`seenToolTargets`)! Deleting `TRANSACTIONAL_TOOLS` would silently break keyword discovery/deduplication as well as `tsc` and 3 acceptance tests, all for **zero live HTTP UX benefit** (since `/tools/:slug` already 301-redirects before rendering).
- **Judge's Binding Verdict:** `REJECT`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - **Deletion of `TRANSACTIONAL_TOOLS` and `renderTransactionalToolPage()` is REJECTED.** Unilaterally deleting live exported symbols relied upon by `app.ts:757`, `keywords.ts:12, 940, 2141`, and `e2e-p2-p3-acceptance.test.ts:1211-1347` for an unreachable HTTP path incurs high build/test/SEO-pipeline risk for zero user-facing gain.
  - **Mandatory In-Place Hygiene Fix (Non-Breaking Alternative):**
    1. Keep `TRANSACTIONAL_TOOLS`, `RETIRED_TOOL_REDIRECTS`, `getTransactionalToolBySlug`, and `renderTransactionalToolPage` exported and `app.ts:1110-1112` 301 redirects untouched.
    2. Patch `transactional-tools.ts` cleanly **in-place** so `keywords.ts` deduplication and unit tests hold accurate data:
       - Fix the 4 stale `targetCleanSlugs` (`255`: `"adobe-media-cache"` -> `"adobe-premiere-media-cache"`; `291, 370`: `"pip-cache"` -> `"pip-http-wheels-cache"`; `331`: `"delivery-optimization"` -> `"delivery-optimization-cache"`).
       - Update stale `14-Day` copy (`422, 636`, plus `renderTransactionalToolsHub` `949, 954`) to `"30-Day Money-Back Guarantee (14-Day on Monthly)"`.
       - Strip forbidden emojis (`⚡`, `🎮`, `🖱️`, `🎛️`, `🎯`, `🟢`, `🎬`, `💻`, `🪟`, `🤖`, `📋`, `🔍`) from lines `33..653` while preserving `6.76 MB`, `Individual Validation`/`IV`, and `merchantListingIssues === []` (`e2e-p2-p3-acceptance.test.ts:1211-1347`).

---

### `CONF-11` — UK PECR/GDPR Violation: Pre-Consent 90-Day Persistent Cookies in `attribution.js` & `app.ts`

- **Affected Pages/Files:** All 29+ public/legal/competitor/tool pages + `/download` (`server/public/attribution.js:8-66, 135-158, 205-218`, `server/src/app.ts:2743, 2772, 2816`, `server/public/analytics.js:240, 293`).
- **Protected Registry ID(s):** `CRM-01` (*Attribution Capture & `?ref=` Propagation*, `protected-registry.json:264-278`) & `DISC-05`.
- **Challenger Argument:**
  - Empirical browser capture (`viewport-inspection.md:17, 36-50`) proves cold loads from a UK timezone (`Europe/London`) immediately write **3 persistent 90-day non-HttpOnly cookies** (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`) and 3 `localStorage` entries via `attribution.js:45-66, 135-158`, plus server `Set-Cookie: sweepr_attr_id` on `/download` (`app.ts:2743, 2772, 2816`) **before any consent interaction**.
  - This violates **UK PECR Regulation 6** & **UK GDPR** for a UK sole trader and directly contradicts `#sweeprCookieConsentPill` (`analytics.js:293`: *"We use cookieless privacy defaults in the UK/EEA"*), dragging `/privacy` to an **F**.
- **Defender Argument:**
  - `CRM-01` (`.agents/analytics-setup-guide.md`, `.agents/google-ads-campaign-kit.md`) powers paid ROAS (`utm_*`, `gclid`, `fbclid`, `msclkid`, `roas.ts`), `?ref=` affiliate attribution (`attribution.js:110-123, 205-218`), and `A3` Download-Without-Install SmartScreen recovery (`analytics.js:567-595, 823-838`; `seo.test.ts:1064-1191`; `e2e-p2-p3-acceptance.test.ts:1376-1406`). Disabling `attribution.js` outright would collapse affiliate payouts and Windows SmartScreen recovery.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Active UK PECR non-compliance and direct contradiction of SWEEPR's own consent-banner promise is an unacceptable legal and trust defect (`Pillar E` **F**). Using in-memory + URL `?ref=` propagation pre-consent satisfies UK PECR without breaking `sweeprAttribution` or `A3`.
  - **Mandatory Guardrails:**
    1. Gate `setCookie(...)` and `localStorage.setItem(...)` in `attribution.js:18-66, 135-158` behind the exact same UK/EEA consent helper used in `analytics.js:27-56`: when in UK/EEA (`Europe/*`, `Atlantic/{Reykjavik,Faroe,Canary,Madeira,Azores}`) and `sweepr_cookie_consent !== 'granted'`, write **zero** cookies or `localStorage` keys on page load.
    2. Maintain an in-memory fallback (`window.__sweeprAttrMemory`) pre-consent so `window.sweeprAttribution.getPayload()`, `getAttributionId()`, `getFirstTouch()`, and `getLastTouch()` continue returning valid session objects without throwing.
    3. Keep `?ref=`/`?aff=`/`?referral=` URL query reading and link-rewriting (`attribution.js:205-218` appending `?ref=` to `/order` and `/download` links) plus `POST /api/affiliate/click` (`L110-123`) active cookielessly pre-consent.
    4. Wire `applyCookieConsentChoice('granted')` (`analytics.js:240`) to immediately flush `window.__sweeprAttrMemory` to the 90-day cookies and `localStorage`.
    5. Gate `setCookie(c, "sweepr_attr_id", ..., { maxAge: 90 * 86400 })` on `/download` (`app.ts:2743, 2772, 2816`) behind `sweepr_cookie_consent === 'granted'` (or non-UK/EEA request / explicit download session), while preserving `computeIpOsFingerprint` / `allowRecentWindowsFallback` (`app.ts:2825`, `e2e-p2-p3-acceptance.test.ts:1401`) so `A3` install attribution still resolves without cookies.

---

### `CONF-12` — GA4 `region1` CSP Block, Phantom vs. Active Trackers in `privacy.html` & Premature Recovery Modal

- **Affected Pages/Files:** `privacy` (`server/public/privacy.html:170`), `server/src/security.ts:374`, `server/public/analytics.js:227-238, 565-596`, `server/public/index.html:1763`.
- **Protected Registry ID(s):** `CRM-02` (*Analytics & Consent Mode v2*, `protected-registry.json:280-295`) & `DISC-05`.
- **Challenger Argument:**
  - Three verified failures: (1) `security.ts:374` CSP `connect-src` only allows `https://www.google-analytics.com`, blocking EU/UK GA4 beacons to `https://region1.google-analytics.com/g/collect` (`viewport-inspection.md:16, 50-51`); (2) `privacy.html:170` falsely discloses inactive **Bing (`bat.bing.com`), Reddit, and OpenAI** pixels while **omitting active Microsoft Clarity (`www.clarity.ms`)** (`analytics.js:3, 227-238`, `security.ts:374`), violating UK GDPR Art. 13 (`privacy` **F**); (3) `analytics.js:565-596` fires `installer_downloaded`, writes `sweepr_dl_pending`, and schedules the 12s SmartScreen recovery modal on HTML `/download` page link clicks rather than actual `.exe` binary downloads.
- **Defender Argument:**
  - `SECURITY_AUDIT_LOG.md` & `security.ts:374` enforce strict CSP (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`).
  - `e2e-p0-verification.test.ts:3058-3061` locks `/v1/telemetry/event` and `/v1/telemetry/crash` disclosure on `/privacy`; `e2e-competitive-remediation.test.ts:1037-1049, 1453-1459` (`T1.5.3`, `T1.9.2`) locks `Benjamin Cook`, UK address, `href="/about"`, and `November 2026`.
  - `seo.test.ts:1050-1191` tests `A3` `installer_downloaded`, `smartscreen_recovery_shown`, and `smartscreen_recovery_clicked` telemetry.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Unblocking regional GA4, aligning `privacy.html:170` with actual code, and scoping SmartScreen recovery to actual Windows `.exe`/`.msi` binary downloads fix broken EU/UK analytics, legal false statements, and Mac/HTML UX misfires simultaneously.
  - **Mandatory Guardrails:**
    1. In `server/src/security.ts:374`, extend `connect-src` ONLY with `https://*.google-analytics.com https://*.analytics.google.com https://*.clarity.ms` (keeping `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, and zero `'unsafe-eval'`).
    2. Update `server/public/privacy.html:170` to remove phantom `bat.bing.com`, Reddit, and OpenAI website pixels and truthfully document consent-gated **Microsoft Clarity (`www.clarity.ms`)**, **Google Analytics 4 (Consent Mode v2)**, **Meta Pixel**, Android automatic redacted crash logs (`DATA_SAFETY.md:62`), and `#email` checkout recovery—strictly preserving `/v1/telemetry/event`, `/v1/telemetry/crash`, `Benjamin Cook`, `87 Upper Brighton Road, Worthing, West Sussex`, `href="/about"`, and `November 2026` (`e2e-p0-verification.test.ts:3058-3061`, `e2e-competitive-remediation.test.ts:1038, 1454`).
    3. Restrict `sweepr_dl_pending`, `installer_downloaded` beacon, and the 12s `checkAndShowSmartScreenRecovery(true)` timer (`analytics.js:565-596`, `index.html:1763`) strictly to Windows binary triggers (`?stream=1`, `.exe`, `.msi`, or the `#dlAutoStreamFrame` trigger on `/download?platform=windows`)—never plain HTML `/download` page navigation—preserving `seo.test.ts:1064-1191` `A3` recovery on actual Windows installer downloads.

---

### `CONF-13` — Pre-Consent `#email` Blur `/api/lead` Capture & `/order` / `/pricing` Accessibility & Overload

- **Affected Pages/Files:** `order` (`server/public/order.html:196, 352-1060, 2245-3598`), `order-de/fr/es`, `pricing` (`server/public/pricing.html:670-787, 1020-1390`), `privacy` (`server/public/privacy.html:146`), `server/public/analytics.js:630-669`.
- **Protected Registry ID(s):** `CRM-04` (*Early Lead Capture `/api/lead`*, `protected-registry.json:312-324`) & `CRM-05` (*Multi-SKU Checkout & Billing API*, `protected-registry.json:326-344`).
- **Challenger Argument:**
  - `order.html:3588-3589` AND `analytics.js:633-668` **both** attach `blur` listeners to `#email` that silently `POST /api/lead` (duplicate firing, pre-submit, pre-consent, zero microcopy, undisclosed in `privacy.html:146`).
  - Empirical audit (`viewport-inspection.md:24-25, 124`) confirms `/order` hides `<h1 id="bannerTitle">` (`order.html:357-360`), fails **11 WCAG AA contrast ratios** (`#submitBtnText` `1.14:1` fallback, PayPal `2.93:1`, GPay `4.10:1`), has **23 mobile tap targets `<44×44px`** (including `16×16px` `#termsConsent`/`#legalConsent`), `171ch` prose, infinite `greenPulse` (`L196`), dark `#discountModal` with stale `14-Day` copy (`L1060`), and 3-competitor essays (`471-476`). On `/pricing`, mobile `#pTabAnnual` falls to `y=1653px`, `#pWelcomeUsdPreview` (`L701`) hardcodes `$51.99` across EUR/JPY, and `#0f172a` Security Suite (`L773`) breaks light visual continuity.
- **Defender Argument:**
  - `crm.test.ts:299-375` & `seo.test.ts:1081-1089` test `POST /api/lead` checkout recovery (`A10` / `A3`).
  - `m1-pricing-skus.test.ts:212-928` locks 30 currencies, parses `var CATALOG = {...}` directly from `pricing.html` via `vm.runInNewContext()` (`L478-488`), locks `Flat Renewal` & `WELCOME20`, and asserts `#discountModal` matches `/14-Day Money-Back Guarantee/i` (`L494`).
  - `e2e-competitive-remediation.test.ts:788-810, 1283-1348, 1765-1779` (`TC-M1-T1-05`, `TC-M1-T2-04`, `TC-M1-T2-05`, `TC-M1-T3-01`) locks `30-day` (Annual/6-Mo/Solo/Lifetime) + `14-day` (Monthly only), TCO `2-yr`/`3-yr` savings (`99.99`/`19.99`/`5x`), and `solo`/`1-device` + `lifetime` selectors on `/order`.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Fixing 11 WCAG AA contrast fails, hidden `<h1>`, `16×16px` checkboxes, `y=1653px` mobile fold, hardcoded `$51.99`, duplicate `#email` blur `POST /api/lead` firing, and lack of blur-capture disclosure is non-negotiable for accessibility, UK GDPR transparency, and conversion. All `CRM-04` and `CRM-05` test invariants can be preserved concurrently.
  - **Mandatory Guardrails:**
    1. **Lead Capture (`CRM-04`):** Deduplicate `analytics.js:633` vs `order.html:3588` so `POST /api/lead` never fires twice on the same `#email` blur; add a clear 1-line notice directly beneath `#email` on `order.html` (*"We'll email your license key here—and a one-time recovery link if checkout is interrupted. Privacy Policy."*) + disclose checkout-recovery capture in `privacy.html:146`; keep `POST /api/lead` firing on form submit (`order.html:3595`) and intact as an API endpoint (`crm.test.ts:303`, `seo.test.ts:1081`).
    2. **Checkout UI (`CRM-05`):** Preserve `#email`, `#cardName`, `#termsConsent`, `#legalConsent`, `#orderForm`, `#expressGPayBtn`, `#checkoutError`, `#totalTodayText`, `?plan=`, `?offer=intro`, `?coupon=`, `WELCOME20`, `Flat Renewal`, all 8 PlanIds across 30 currencies, Stripe/PayPal/ApplePay/GPay/SEPA Elements (`allow="payment *; shared-autofill *"`), `solo`/`1-device` + `lifetime` (`TC-M1-T3-01`), and `#discountModal`'s Monthly `14-Day Money-Back Guarantee` (`m1-pricing-skus.test.ts:494`, scoped explicitly to Monthly so `L1060` never contradicts Annual/6-Mo 30-day!). Within those locks: promote `#orderPlanDeviceHeading` (`L432`) to the single visible `<h1>`, fix all 11 contrast ratios (`>= 4.5:1`), wrap checkboxes in `>= 44×44px` hit areas, collapse the 3-competitor essay (`471-476`) into `<details>`, restyle `#discountModal` to light tokens, and remove `greenPulse`.
    3. **Pricing UI (`CRM-05`):** Preserve `var CATALOG = {...}` (`pricing.html`, `m1-pricing-skus.test.ts:478`) and TCO `2-yr`/`3-yr` figures (`TC-M1-T2-05`); add `.w3-card { order: -1; }` below `980px`, replace hardcoded `$51.99` (`pricing.html:701`) with dynamic `PRICING_BY_CURRENCY` formatting, and restyle `#0f172a` Security Suite (`L773`) into light surface tokens (`#efece4`).

---

### `CONF-14` — `checker_cta_copy_v1` Variant B `+57px` Mobile Overflow & Stale `14-Day Guarantee`

- **Affected Pages/Files:** `safe-to-delete` (`server/src/experiments.ts:4, 20-36`, `server/src/safe-to-delete.ts:1835, 1838-1840`), `tools-slug-retired` (`server/src/transactional-tools.ts:422`).
- **Protected Registry ID(s):** `CRM-06` (*Telemetry, SmartScreen & Lifecycle Loops*, `protected-registry.json:346-362`) & `DISC-01`.
- **Challenger Argument:**
  - `checker_cta_copy_v1` Variant B (`"Get the 5-Device Pro Licence (14-Day Guarantee) →"`) overflows `390px` mobile by **`+57px`** (`r=447px`, `viewport-inspection.md:20, 178`) AND misstates the Annual plan's refund window (`14-Day` on `/order?plan=annual`, which is `30-Day`). Zero `server/test/*.ts` assertions check the `"14-Day Guarantee"` string in `experiments.ts`.
- **Defender Argument:**
  - `server/test/seo.test.ts:1674-1702` (`Action 3.1`) and `server/test/e2e-p0-verification.test.ts:2417-2425, 3052-3056` (`T2-BVA-4`) strictly lock the experiment ID `"checker_cta_copy_v1"`, variant assignments (`"A"`/`"B"`), `experiment_exposure`, and `experiment_conversion` telemetry. `e2e-competitive-remediation.test.ts:261-315, 788-810, 1283-1303` prohibits claiming `14-day` on Annual plans.
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Fixing Variant B removes a `+57px` mobile overflow and brings `/safe-to-delete` into M1 30-day compliance without affecting any test assertion, provided the experiment ID, DOM attributes, and analytics epoch are preserved.
  - **Mandatory Guardrails:**
    1. Keep `"checker_cta_copy_v1"` in `ExperimentId` (`experiments.ts:4, 21`), `data-experiment-id="checker_cta_copy_v1"`, `data-experiment-variant="${ctaVariant}"`, and `sweeprTrack('experiment_conversion', ...)` (`safe-to-delete.ts:1838-1840`) untouched.
    2. Update `experiments.ts:25, 33` Variant B copy to `"Get 5-Device Pro (30-Day Guarantee) →"` and update `safe-to-delete.ts:1835` `"14-day refund policy"` -> `"30-day refund policy"`.
    3. Add responsive wrapping to `.ed-actions a` / `.ed-btn-primary` in `sweepr-editorial.css` (`white-space: normal; text-align: center; max-width: 100%;`) so both Variant A and Variant B render with `0px` overflow at `390px`.
    4. Record a CRM/SEO changelog epoch note marking the Variant B copy fix date so A/B statistical significance (`computeTwoProportionZTest`) separates pre/post exposures cleanly.

---

### `CONF-15` — Switcher `data-sweepr-pricing-cell` Omitting Solo Annual & Lifetime SKUs *(Independently Verified)*

- **Affected Pages/Files:** All 20 `/vs/*` and `/alternatives/*` pages (`server/public/vs/*.html`, `server/public/alternatives/*.html`), `server/src/app.ts:1065, 1086`, `server/src/seo/llms-index.ts:335-346`, `server/test/tier5-p0-adversarial.test.ts:1742-1746`.
- **Protected Registry ID(s):** `SEO-09` (*Mac Comparison & Switcher Page Locks*, `protected-registry.json:229-243`) & `CRM-05` (*Multi-SKU Checkout & Billing API*, `protected-registry.json:326-344`).
- **Challenger Argument:**
  - All 20 switcher pricing cells (`<a href="/pricing"><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a>`) omit **Solo Annual (`£29.99/yr`, 1 device)** and **Lifetime v1.x (`£79.99` once)**—the exact plans that beat CleanMyMac (`$39.95` 1-Mac) and BleachBit/DaisyDisk on price (`C-02` / `DISC-02`).
- **Defender Verification (Independent Judge Check Against Source & Tests):**
  - Direct inspection of `server/src/app.ts:1065, 1086` confirms `pricingSummary` dynamically formats only `${cur.annualFormatted}/yr (Save ${cur.annualSavingsPercent}%), ${cur.sixMonthFormatted}/6mo, or ${cur.monthlyFormatted}/mo` and passes it to `normalizeCompetitorHtmlClaims(html, competitor, pricingSummary)`.
  - Direct inspection of `server/src/seo/llms-index.ts:345` confirms a rigid regex:
    `html = html.replace(/£49\.99\/yr\s*\(Save\s*58%\),\s*£38\.99\/6mo,\s*or\s*£9\.99\/mo/g, pricingSummaryText);`
  - Direct inspection of `server/test/tier5-p0-adversarial.test.ts:1742-1746` confirms `T5-ADV-12` requires `/<a\b[^>]*href="\/pricing"[^>]*>[\s\S]*?<span\b[^>]*data-sweepr-pricing-cell/i` across all 20 switchers (`L1748-1758` also enforces `SEO-04` `nofollow` rules on those pages).
  - **Risk:** Editing the static HTML string in the 20 switcher files *without* updating `llms-index.ts:345` and `app.ts:1065, 1086` causes `normalizeCompetitorHtmlClaims` to silently miss the match, breaking localized 30-currency rendering (`?country=US`, `?currency=EUR`) across all 20 pages!
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Surfacing Solo Annual and Lifetime v1.x on all 20 switcher tables fixes `DISC-02` and strengthens high-intent price anchoring, provided static HTML, dynamic `app.ts` injection, and `llms-index.ts` regex replacement move in lockstep.
  - **Mandatory Guardrails:**
    1. Strictly preserve `<a href="/pricing"><span data-sweepr-pricing-cell>...</span></a>` on all 20 `/vs/*` and `/alternatives/*` files (`tier5-p0-adversarial.test.ts:1742-1746`).
    2. Atomically update all three layers in the same commit:
       - Static `<span data-sweepr-pricing-cell>` string across all 20 `/vs/*.html` and `/alternatives/*.html` files (including Solo `£29.99/yr` 1-device, Annual `£49.99/yr`, 6-Mo `£38.99/6mo`, Monthly `£9.99/mo`, Lifetime `£79.99` once).
       - `pricingSummary` in `server/src/app.ts:1065` and `app.ts:1086` using `cur.soloAnnualFormatted`, `cur.annualFormatted`, `cur.sixMonthFormatted`, `cur.monthlyFormatted`, and `cur.lifetimeFormatted`.
       - The matching regex in `server/src/seo/llms-index.ts:345` so all 30 currencies (`?country=` / `?currency=` / `CF-IPCountry`) substitute cleanly without falling back to GBP.
    3. Verify `editorial-redesign-audit.test.ts:415-430` (zero forbidden strings) and `m1-pricing-skus.test.ts` pass 100%, with zero horizontal overflow in comparison tables at `390px`.

---

### `CONF-16` — `CRM-03` (`ORDER_DRAFT_REDIRECT_PATHS` + `i18n.js:2`) vs. Pillar D Mental Model & User Control *(Independently Verified)*

- **Affected Pages/Files:** `server/src/app.ts:850-860`, `server/public/i18n.js:2`, `server/public/order.html:3543-3568`, `server/test/tier5-p0-adversarial.test.ts:1601-1645`, `server/test/crm.test.ts:366-367`.
- **Protected Registry ID(s):** `CRM-03` (*Purchase Event & Draft Redirect*, `protected-registry.json:297-310`).
- **Challenger Argument:**
  - Typing or even silent browser autofill on `/order` (`#email` / `#cardName`) triggers an `800ms` `setInterval` poller (`order.html:3553-3566`) that sets `sweepr_order_draft=1` (cookie + `sessionStorage`) for 30 minutes.
  - Thereafter, `ORDER_DRAFT_REDIRECT_PATHS` (`app.ts:850-858`) and `i18n.js:2` forcibly `302`/JS-redirect (`window.location.replace('/order')`) any user navigating to `/`, `/pricing`, `/vs/*`, `/alternatives/*`, or `/clean/*` back to `/order`—trapping prospective buyers who click `"Pricing"` or `"vs CCleaner"` to verify specs before paying (`Law #15` Mental Model, `Law #12` Flow, `Law #31` Information Scent).
- **Defender Verification (Independent Judge Check Against Source & Tests):**
  - Direct inspection of `server/src/app.ts:850-858` and `server/public/i18n.js:2` confirms both server `302` (`ORDER_DRAFT_REDIRECT_PATHS`) and client `window.location.replace('/order')` fire unconditionally when `sweepr_order_draft` is set.
  - Full grep across all `server/test/*.ts` files confirms **zero tests assert the forced 302/JS redirect back to `/order`**! The sole test touching `sweepr_order_draft` is `server/test/tier5-p0-adversarial.test.ts:1601-1645` (`T5-ADV-9`), which verifies that visiting `/order?plan=annual` with a stale `sessionStorage.sweepr_order_draft` (`monthly` + `isDiscountApplied: true`) does **not** override `?plan=annual`.
  - Furthermore, `server/test/crm.test.ts:366-367` explicitly states: *"Verify visiting /order and returning to / both return 200 OK with no forced redirects (Google Ads compliance)"*—meaning the forced redirect loop actively violates SWEEPR's own Google Ads compliance intent whenever `sweepr_order_draft=1` is triggered!
- **Judge's Binding Verdict:** `APPROVE WITH GUARDRAILS`
- **Rationale & Non-Negotiable Implementation Guardrails:**
  - Trapping users on `/order` with silent `800ms` autofill polling and forced 302/JS redirects across marketing pages is a dark-pattern UX failure (`Pillar D` & `crm.test.ts:366` Google Ads compliance). Replacing forced redirects with a non-blocking resume banner preserves cart-abandonment recovery and `CRM-03` `/order` draft restore without trapping users.
  - **Mandatory Guardrails:**
    1. Remove the forced server-side `302` redirect middleware (`ORDER_DRAFT_REDIRECT_PATHS` in `server/src/app.ts:850-860`) and the forced `window.location.replace('/order')` redirect IIFE in `server/public/i18n.js:2`.
    2. Remove the silent `800ms` `setInterval` autofill poller (`order.html:3552-3566`) so passive browser autofill never triggers draft tracking; persist `sweepr_order_draft` only on intentional user `input`/`change` edits on `/order`.
    3. Replace forced redirection with a **non-blocking, dismissible `"Resume Your Checkout →"` banner/pill** (`href="/order" rel="nofollow"`) when `sweepr_order_draft` is active on marketing routes, honoring an explicit `"Dismiss"` flag in `sessionStorage`.
    4. Preserve `sessionStorage.sweepr_order_draft` form-field prefill on `/order` itself (keeping explicit `?plan=`/`?offer=intro` query precedence per `tier5-p0-adversarial.test.ts:1601-1645`) AND preserve deletion of `sweepr_order_draft` cookie + `localStorage`/`sessionStorage` on `/checkout/success` (`app.ts:9877`, `CRM-03`).
