# SWEEPR Cleaner — LLM Handover

**Written:** 2026-12-04 · **Audience:** an LLM/engineer picking this project up cold · **Owner:** Benjamin Cook (trading as SWEEPR Cleaner, Worthing, UK; GitHub `BenCook1996`).

Read this file first, then `audit/README.md`. Treat anything marked **VERIFY** as unconfirmed — check it before relying on it. Never trust a number in marketing copy over the code that renders it.

---

## 1. What this project is

SWEEPR Cleaner is a lightweight storage cleaner / disk analyzer / leftover uninstaller / startup manager (Windows 11/10 first; macOS, Android and iOS companions) built in Rust + Tauri + Svelte. The monorepo also contains the marketing/licensing website (`sweeprcleaner.com`) and a large programmatic-SEO system (hundreds of "can I delete X?" guides). A separate repo (`sweepr_crm`) is a multi-product CRM/licensing hub that also tracks SEO, outreach and the owner's to-do list.

The owner runs a family of SWEEPR products from one Railway project: `cleaner` (this repo), `vpn`, `deepblock` (browser extension), `shopsafe`, and the CRM. Only `cleaner` and the CRM are in scope here.

Business facts to keep consistent (source of truth is code, not copy): Free tier + Pro subscription; Pro covers up to **5 devices** (owner decision: raise `MAX_DEVICES_PER_LICENSE` 4 -> 5 to match marketing — **VERIFY** it is applied); pricing lives in `server/src/pricing.ts` (multi-currency; GBP shown as £49.99/yr, £9.99/mo, £29.99/6mo in `server/.env.example` — **VERIFY**, the audit found conflicting USD figures on some pages). Installer size appears as both **6.52 MB** (site copy / `llms-index.ts`) and **6.76 MiB** (README checksum table for `SWEEPRCleaner.exe`, 7,085,912 bytes). Reconcile before publishing new claims.

## 2. Repositories, paths, remotes

| Repo | Local path | Remote | Deploys to |
| --- | --- | --- | --- |
| `sweepr-desktop` (this monorepo) | `c:\Users\Benjamin\Downloads\desktop_cleaner` | `https://github.com/BenCook1996/sweepr-desktop.git` (`main`) | Railway service `sweepr-desktop` -> https://sweeprcleaner.com |
| `sweepr-crm` | `C:\Users\Benjamin\Downloads\sweepr_crm` | `https://github.com/BenCook1996/sweepr-crm.git` (`main`) | Railway service `sweepr-crm` -> https://sweepr-crm-production.up.railway.app |

Railway (workspace "bencook1996's Projects"): project `sweepr` = `57168e0d-caad-4f1b-99e3-54eb983d599a`, environment `production` = `fa89cd19-609f-43af-bad8-aa85e2989c81`. Services: `sweepr-desktop` `c0cfeefd-eee4-43e3-a0f8-3c208cadd7be`, `sweepr-crm` `40640771-eb97-4207-9515-5e8d056c6e36`, plus `sweepr-vpn`, `sweepr-shopsafe`, `sweepr-deepblock`. Deployment = **push to `origin/main`** (GitHub-triggered Docker build). The `railway` CLI is not installed on the owner's PATH; use the Railway MCP plugin (list-deployments, get-logs) to observe deploys. Health checks: desktop `/health`, CRM `/healthz` (see each `railway.json`).

## 3. Monorepo layout (`desktop_cleaner`)

```
app/                 Tauri v2 desktop app: Svelte 5 UI (src/), Rust core (src-tauri/src: cleaner, rules, safety, memory, registry_cleaner, cloud, commands, lib)
mobile/android/      Kotlin/Compose app (com.sweepr.app); mobile/ios/ Swift sources (PaywallView etc.)
server/              Hono + native SQLite (node:sqlite) licensing, billing, CRM-sync and SEO web server (TypeScript, run with tsx)
  src/               see section 4
  public/            static pages, sweepr-editorial.css, sitemap.xml, sitemap-cleanup.xml, llms.txt, vs/ and alternatives/ switcher pages
  scripts/           cloud-automation-runner, daily-50-seo-pages, keyword-research-engine, wave2-authority-radar, weekly-product-content-advisor, keygen, ...
  test/              26 node:test suites (644 tests per TEST_INFRA.md at the 2026-12-01 baseline; 366 when last run end-to-end on 2026-11-24 - re-run to confirm)
packaging/           msix/, enterprise/ ; scoop/, chocolatey/, homebrew/, winget-manifests/ package-manager manifests
scripts/             signing/verification PowerShell + shell scripts, store asset exporters
docs/                store submissions, signing checklist, distribution/ (GSC re-indexing plan, directory profiles, community kits)
audit/               ALL audits (see audit/README.md)
handover/            this document
.github/workflows/   build-apps, ci, cleaner-weekly-security-audit, cmo-seo-automations, ios-release, release-syndication, seo-cwv-guard, weekly-wave2-radar
Dockerfile, railway.json   production image (node:24-bookworm-slim, `npm ci --omit=dev` in server/, runs `tsx src/index.ts`, PORT 8787)
```

Root-level docs worth knowing: `README.md` (install + release checksums), `SEO_CHANGELOG.md` (human changelog, mirrored into the CRM), `TECHNICAL_SEO_AUDIT_LOG.md` and `WEEKLY_PRODUCT_CONTENT_ADVISORY.md` (**written by automation — do not hand-edit**), `TEST_INFRA.md`, `SWEEPR_24_POINT_ACTION_PLAN.md` (24 ranked competitive disadvantages, mostly implemented locally), `SWEEPR_VS_TOTAL_CLEANER_PRICING_REVIEW.md`.

## 4. The server (`server/src`)

- `index.ts` boots; `app.ts` (~8.8k lines) defines every route. Key public routes: `/`, `/pricing`, `/order`, `/checkout/*`, `/download` (OS-aware), `/clean`, `/clean/:category/:slug`, `/safe-to-delete`, `/tools`, `/tools/pc-cache-calculator`, `/state-of-windows-storage`, `/vs/:competitor`, `/alternatives/:competitor`, `/trust`, `/enterprise`, `/giveaway`, `/support`, `/privacy`, `/terms`, `/refund`, `/dashboard`, `/login`, `/pair`, `/delete-account`, `/ios-app`, `/share/win`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/pad.xml`, `/health`. API: `/api/web-checkout`, `/api/create-subscription`, `/api/portal/*` (cancel, retention discount, winback, payment method, devices, add-ons), `/api/support-ticket`, `/api/lead`, `/api/pricing`, `/api/safe-to-delete/check`, Stripe webhooks, device-link endpoints, `/api/crm/*` (admin, Basic auth).
- Modules: `pricing.ts` (currency tiers), `stripe.ts`, `revenuecat.ts` (mobile IAP), `tokens.ts` (Ed25519 license JWS), `security.ts` (CSP, `isSafeObjectKey`/`isSafeSeoRouteParam` prototype-key guards), `crm-sync.ts` (push events to central CRM), `email.ts`, `download-recovery.ts`, `renewal-recap.ts`, `giveaway.ts`, `experiments.ts`, `roas.ts`, `enterprise.ts`, `qr.ts`.
- **pSEO system:** `pseo.ts` renders `/clean/*` guides from `src/data/clean-items.json` (**380 items: 69 indexable, 311 `noindex`**). Retired synthetic sub-cache URLs return **410** (`renderPseoGonePage`) when their parent is noindexed, otherwise 301 to the parent (`getPseoRouteDisposition`, `src/data/pseo-redirects.json`). `CUSTOM_GSC_TITLES` / `CUSTOM_GSC_DESCRIPTIONS` hold **locked** SERP titles that tests assert verbatim. `safe-to-delete.ts`, `transactional-tools.ts` (10 retired `/tools/*-cleaner` -> 301 to `/clean/*`), `seo/telemetry-truth.ts` (State of Windows Storage), `seo/llms-index.ts` (llms.txt / llms-full.txt), `seo/*` (audit, backlinks, DataForSEO, GSC, intent-gap, listings, keywords, competitor-intel).
- **Editorial design system (Nov 2026 redesign):** `public/sweepr-editorial.css` + `src/ui-shell.ts` (`renderEditorialHead`, `renderSiteHeader`, `renderSiteFooter`). Tokens: ground `#f7f5f0`, surface `#efece4`, card `#fff`, ink `#131614`, accent `#0d6847`; fonts Plus Jakarta Sans + Instrument Serif (italic accent) + JetBrains Mono. Rules: no emojis, no Tailwind/`glass-nav`, no raw Markdown/LaTeX, keep `rel="nofollow"` on `/download`, `/order`, `/login`. Some legacy pages (`index.html`, `order.html`, `dashboard.html`) still use older styles — a known audit finding.
- **Sitemaps:** `public/sitemap.xml` = Tier-1 (101 URLs at HEAD bb2be5c; the audit says `/trust` is missing, which would make it 102); `public/sitemap-cleanup.xml` = temporary list of retired/noindexed URLs for Google to flush (zero overlap with Tier-1). `GET /sitemap.xml` is dynamic and must equal the static file (tested).
- **Auto-generated files — running the server or workflows rewrites them:** `src/data/{daily-seo-pages-state,keyword-research-report,seo-strategy-ledger,weekly-product-advisor-report,indexing-queue}.json`, `public/llms.txt`, `public/crm/weekly-product-mockups.html`, `WEEKLY_PRODUCT_CONTENT_ADVISORY.md`. Booting the server locally dirties them; that is expected noise.

## 5. The CRM repo (`sweepr_crm`)

Hono + `node:sqlite` multi-project hub: subscriptions, Ed25519 licensing, outreach tracker, SEO/Search Intelligence (`src/seo`), Chrome/AMO store ASO sync (`src/aso`), realtime WebSocket + Android CRM companion (`android-crm/`), push notifications, **Outstanding Actions** (`src/actions/{router,store}.ts`, endpoint `/api/crm/actions`, UI in `/crm`). Projects registry: `src/projects/registry.ts` (`cleaner`, `vpn`, `deepblock`, `shopsafe`, `clipper`). Tests: `test/*.test.ts` (76 tests at last run, includes `project-actions` and `cleaner-audit-actions`). Auth: CRM admin Basic auth (`CRM_ADMIN_USER` / `CRM_ADMIN_PASSWORD`) or `x-sweepr-api-key`.

**To-do list / actions mechanism (important):** actions are rows in `project_outstanding_actions` keyed by a unique `action_key`. Defaults are seeded with `INSERT OR IGNORE`. The VPN App Store defaults seed inside `createActionsRouter`; the **Cleaner audit roadmap (35 actions)** is seeded at server boot from `src/index.ts` using `src/actions/cleaner-audit-seed.ts` (deliberately *not* in the router, because `test/project-actions.test.ts` asserts the `cleaner` project starts empty). Status values: `pending|in_progress|blocked|completed`; priorities `critical|high|medium|low`; `todo_date` is `YYYY-MM-DD`. Editing/completing an action in the CRM UI persists in the production DB and is **not** overwritten by re-seeding (the seed only inserts missing keys).

## 6. Build, run, test

- Requirements: **Node >= 24** (uses `node:sqlite`), npm. Windows + **PowerShell 5.1** (no `&&`/`||`; use `;`, check `$LASTEXITCODE`).
- Server: `cd server; npm ci; npm run dev` (port 8787 unless `PORT`), `npm run typecheck`, `npm test` (serial, ~5–8 min), `npm run test:e2e`.
- CRM: `cd sweepr_crm; npm install; npm run typecheck; npm test; npm run dev` (CRM at `/crm`).
- Desktop app: `cd app; npm i; npm run app:dev` / `npm run app:build` (Tauri; Rust toolchain required). Android: Gradle in `mobile/android`.
- **Run `npm test` alone.** Several suites include 100-request concurrency/timing assertions that fail if another heavy job (e.g. the CRM suite) is competing for CPU.
- Last verified end-to-end (2026-11-24): server typecheck clean, **366/366** tests; CRM **75/75** (+1 new `cleaner-audit-actions` test = 76; that test and `project-actions` re-verified 2026-12-04). The server suite grew after the 2026-12-01 commits - re-run `npm test` (alone) to get today's baseline. Headless Chrome visual audit 27/27 (9 pages x 1440/768/390px).

## 7. Secrets and environment (names only — never commit values)

Local `server/.env` and `sweepr_crm/.env` are git-ignored (see `server/.env.example`). Production variables live in Railway. Names: `PORT, PUBLIC_URL, DATABASE_PATH, LICENSE_PRIVATE_KEY_B64, SWEEPR_LICENSE_PUBKEY, SWEEPR_CRM_URL, SWEEPR_CRM_API_KEY, CRM_ADMIN_USER, CRM_ADMIN_PASSWORD, STRIPE_*, TRIAL_DAYS, TOKEN_TTL_HOURS, MAX_DEVICES, LATEST_APP_*, HIBP_API_KEY, DEV_ENDPOINTS (never in prod), PLAY_STORE_URL, APP_STORE_URL, GA_MEASUREMENT_ID, META_PIXEL_ID, CLARITY_PROJECT_ID, SEO_SITE_URL, GSC_SITE_URL, GSC_SERVICE_ACCOUNT_JSON, GOOGLE_API_KEY, OPEN_PAGERANK_API_KEY, DATAFORSEO_*`. `.gcp-service-account.json` sits in the repo root but is ignored by `.gitignore` — do not commit it. SQLite files (`*.db`) and logs are ignored.

## 8. Deployment and git workflow

1. Work on `main` (the owner commits directly; no PR flow).
2. Run server `typecheck` + `test` (and CRM tests if touched), then commit with conventional messages (`feat(seo,ui): ...`, `fix(seo): ...`, `docs: ...`).
3. `git push origin main` triggers Railway. Verify via Railway MCP `list-deployments` + `get-logs`, then run `node` smoke checks against production (see section 10 for the checklist).
4. After SEO-affecting deploys, resubmit sitemaps in Google Search Console (property `sc-domain:sweeprcleaner.com`) and add an entry to `SEO_CHANGELOG.md` (mirrored to the CRM changelog).

**Last shipped:** desktop `ae8e441` (editorial redesign, URL consolidation, internal-link fixes, audit suite) and CRM `cb935e4` (keyword targets aligned with the sitemap), both Railway `SUCCESS` on 2026-11-24. The owner then landed the 24-point competitive remediation (`20d9c73`, `9ce200b`: UK legal address, `/trust` + `/enterprise` routes, release manifests, M1-M8) and `bb2be5c` (origin/main at 2026-12-01). The commits made on 2026-12-04 (audit archive, handover, CRM action seeding) follow them.

## 9. Gotchas that have already cost time

- **Git credentials:** `gh auth status` reported an invalid token for `BenCook1996` on 2026-11-23/24; pushes from this shell hang inside Git Credential Manager. Always use `$env:GIT_TERMINAL_PROMPT="0"; $env:GCM_INTERACTIVE="never"` so failures are immediate, and have the owner run `gh auth login -h github.com -p https -w; gh auth setup-git` interactively. Never force-push.
- **Stale `.git/index.lock`** appears after interrupted git commands. Check `Get-Process git`; if none, delete the lock.
- **Do not run multi-line scripts via `npx tsx -e` in PowerShell** (quoting breaks or hangs). Write a `.ts`/`.mjs` file and run it. Do not leave interactive/never-ending commands in the foreground.
- **Hard-coded test counts:** sitemap URL count (101), indexable/noindexed split (69/311), locked titles, and title length stats are asserted in `challenger-m1`, `challenger-m2-*`, `challenger-m6-*`, `e2e-seo-hygiene`, `seo.test.ts` and `editorial-redesign-audit.test.ts`. Changing SEO data means updating those tests deliberately.
- **Protected SEO/CRM items:** `audit/audit-cache/protected-registry.json` lists 17 protected changes; `audit/audit-cache/tribunal.md` gives binding guardrails (CONF-01..16). Example: do not delete `TRANSACTIONAL_TOOLS` (tribunal REJECT) and keep CRM event IDs, primary keywords and URL slugs when rewriting copy.
- `sweepr_crm/src/outreach-seed.json` is an owner-managed dataset — do not regenerate or hand-edit it as part of unrelated work.
- A few pre-existing working-tree edits (`mobile/android/.../LogFiles.kt`, `PlayAppUpdateManager.kt`, `settings.gradle.kts`, `mobile/ios/.../PaywallView.swift`, `railway.json`, `server/create_stripe_products.js`, `.agents/skills/*`, `.vscode/settings.json`) were committed as-is on 2026-12-04 without review; if something is off there, check that commit.

## 10. Production smoke checklist

Use these URLs (a throwaway Node `fetch` script is enough): `/health` 200; `/sitemap.xml` 200 with 101 `<loc>`; `/clean` contains `/sweepr-editorial.css` and `class="site-header"`; `/clean/mac/system-data-huge` 200; `/tools/discord-cache-cleaner` 301 -> `/clean/app/discord-cache`; `/bloat-watch` 301 -> `/state-of-windows-storage`; `/clean/app/arc-browser-service-worker-cachestorage` 410; CRM `/healthz` 200. A ready-made script existed as `verify-live-deploy.mjs` (kept outside the repo; trivial to recreate).

## 11. History (compressed)

- **Nov 2026:** Google "Crawled — currently not indexed" and impression collapse -> consolidation: 380-item catalog curated to 69 indexable guides, 10 doorway `/tools/*-cleaner` + `/bloat-watch*` + 12 thin switchers 301'd, sitemaps rebuilt, internal links to noindex pages removed (`SEO_CHANGELOG.md`, `audit/prior-audits/gsc-*.md`).
- **Nov 2026:** Editorial design system rolled out sitewide; forum/Q&A-driven guide expansion; CRM keyword reconciliation (`sweepr_crm/src/seo/store.ts`); test suite aligned; 27-check responsive visual audit.
- **Nov 2026 owner decisions** (from the 20-item action plan): device limit 5; drop the paid RAM Tamer add-on upsell; remove the unbuilt extension features (Recipe Clutter, canvas/audio fingerprint noise, AI Slop, Fake Shop); wire real referral rewards (14-day trial / +30-day expiry); CRM Android app shows a QR code that downloads the APK. **VERIFY** current implementation state of each.
- **Dec 2026:** multi-agent Content/Design/UX audit of all 80 routes/portals/emails: overall **C-**; worst areas Retention & Renewal (**F**), privacy/consent, mobile overflow, stale 14-day refund copy. 33-item roadmap generated; seeded into the CRM (35 actions incl. 2 SEO follow-ups) and archived in `audit/`.

## 12. Outstanding work (also in the CRM to-do list, project `cleaner`)

Source of truth: CRM Outstanding Actions (`action_key` prefix `cleaner-audit-` and `cleaner-ops-`), derived from `audit/audit-cache/roadmap-extracted.json`.

- **P0 (15, due 2026-12-07..11):** gate attribution cookies behind UK/EEA consent; fix CSP for GA4 + privacy page tracker list; `/order` accessibility and lead-capture disclosure; unify refund policy (30-day vs 14-day) and all SKUs; wire dashboard cancel-save/winback/dunning/invoices/referral; branded cancellation + renewal-recap emails (delete fabricated GB figures); dunning STAY30 trap and grace-period mismatch; eliminate mobile overflow; branded 404; remove forced `/order` redirect loop and `sweepr_lang` poisoning; `/pricing` mobile configurator; `/ios-app` localhost leak; `/download` canonicals/contrast; add `/trust` to sitemap and remap orphaned `CUSTOM_GSC_TITLES`; `/giveaway` and `/login` fixes.
- **P1 (12, due 2026-12-14..21):** tap targets, switcher copy trimming, homepage rewrite, remove external Tailwind CDN from `/pair`/`/delete-account`, tool UX, email offer surfacing, DE/FR/ES completeness, thin-guide enrichment, link fixes, `/crm` UX, `/enterprise` + support handoffs, MSIX publisher GUID/package metadata.
- **P2 (6, Jan 2027):** prose line length, unify the four visual systems, screenshots on switchers, email-safe tables, self-host fonts, clean em-dashes in `clean-items.json`.
- **Ops:** resubmit sitemaps in GSC; monitor GSC indexing of retired URLs for 2–4 weeks.

Before executing any roadmap item that touches SEO-protected elements, read the matching tribunal verdict in `audit/audit-cache/tribunal.md` and keep its guardrails.

## 13. How to work here safely

1. Read the relevant audit page file (`audit/audit-cache/pages/<slug>.md`) — it contains exact file/line references and final rewrite copy.
2. Make the smallest change; run `npm run typecheck` then the affected test files, then the full `npm test` alone before pushing.
3. Keep copy concrete (mechanism over adjectives), no AI clichés, no emojis; follow the editorial tokens.
4. Update `SEO_CHANGELOG.md` for SEO/CRM-visible changes; mark the matching CRM action `completed`.
5. Ask the owner before spending money, changing pricing, store submissions, or anything touching production data.
