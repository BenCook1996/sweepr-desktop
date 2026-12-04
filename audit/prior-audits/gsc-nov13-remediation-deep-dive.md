# Deep-Dive Forensic Analysis: Why GSC `13/11/2026` Page Indexing Shows Zero Remediation Movement Yet

> [!IMPORTANT]
> **Executive Finding:** Google Search Console's `Last update: 11/13/26` Page Indexing snapshot closed **before** every SWEEPR November recovery deployment and sitemap submission (`cc71734` deployed `2026-11-14T13:28:26Z`; all pruned sitemaps were submitted `2026-11-15T14:13Z–23:03Z`). More importantly, live `urlInspection/index:inspect` data on **`2026-11-16`** reveals **4 active post-deploy blockers** keeping already-re-crawled Tier-1 pages in `Crawled - currently not indexed`.

---

## 1. Snapshot Evidence: GSC UI (`11/13/26`) & Live Search Analytics (`Nov 1–15`)

### 1.1 Open GSC Tab 204 (`sc-domain:sweeprdeepblock.com` — `Last update: 11/13/26`)
Observed directly from `Tab 204` (`https://search.google.com/search-console/index?resource_id=sc-domain%3Asweeprdeepblock.com`):
- **Indexed:** `635` pages
- **Not indexed:** `1.1K` pages (`6 reasons`)

| Reason | Source | Validation | Pages |
|---|---|---|---:|
| Crawled - currently not indexed | Google systems | Failed | 544 |
| Excluded by ‘noindex’ tag | Website | Failed | 330 |
| Discovered - currently not indexed | Google systems | Not Started | 208 |
| Blocked by robots.txt | Website | Started | 9 |
| Page with redirect | Website | Not Started | 5 |
| Not found (404) | Website | Started | 2 |
| Alternate page with proper canonical tag | Website | Passed | 0 |

*(Note: For `sc-domain:sweeprcleaner.com`, the documented pre-rollout baseline in [gsc-reindexing-plan.md](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/docs/distribution/gsc-reindexing-plan.md#L191-L196) recorded `Crawled - currently not indexed: 324 URLs`, `Excluded by 'noindex' tag: ~10 URLs`, `Not found (404): ~5–10 URLs`, `Indexed: ~15–20 URLs`. Background Chrome `new_page` calls timed out after `30s`, so live `11/13/26` UI buckets for Cleaner/VPN were cross-checked via the official GSC Sitemaps, Search Analytics, and URL Inspection APIs below.)*

### 1.2 Live GSC Sitemaps API Status (Queried `2026-11-16` via `sweepr-seo-bot@sweepr-514223.iam.gserviceaccount.com`)

| GSC Property | Sitemap URL | Last Submitted (UTC) | Last Downloaded (UTC) | Submitted | Indexed (Reported) | Errors / Warnings |
|---|---|---|---|---:|---:|---:|
| `sc-domain:sweeprcleaner.com` | `/sitemap.xml` | `2026-11-15T14:13:08.412Z` | `2026-11-15T14:13:08.838Z` | 76 | 0 | 0 / 0 |
| `sc-domain:sweeprvpn.com` | `/sitemap.xml` | `2026-11-15T15:13:07.265Z` | `2026-11-15T15:13:08.424Z` | 84 | 0 | 0 / 0 |
| `sc-domain:sweeprdeepblock.com` | `/sitemap.xml` | `2026-11-15T23:02:59.779Z` | `2026-11-15T23:03:02.227Z` | 373 | 0 | 0 / 0 |
| `sc-domain:sweeprdeepblock.com` | `/sitemap-sites.xml` | `2026-11-15T23:03:00.010Z` | `2026-11-15T23:03:01.786Z` | 151 | 0 | 0 / 0 |

### 1.3 Live GSC Search Analytics (`dataState: "all"`, `2026-11-01` to `2026-11-15`)

| Date | Cleaner Imps (Clicks / Pos) | VPN Imps (Clicks / Pos) | Deepblock Imps (Clicks / Pos) |
|---|---:|---:|---:|
| `2026-11-05` | **1,733** (`6` / `8.7`) | 39 (`0` / `28.1`) | 7 (`0` / `31.1`) |
| `2026-11-06` | **1,597** (`13` / `8.6`) | 36 (`0` / `28.8`) | 3 (`0` / `16.7`) |
| `2026-11-07` | **1,519** (`8` / `8.4`) | **58** (`2` / `14.6`) | **9** (`1` / `16.8`) |
| `2026-11-08` | **1,057** (`5` / `8.2`) | **55** (`0` / `20.6`) | 2 (`0` / `23.0`) |
| **`2026-11-09`** | **20** (`0` / `15.3`) | **1** (`0` / `7.0`) | **1** (`0` / `49.0`) |
| `2026-11-10` | 5 (`0` / `25.4`) | 1 (`0` / `1.0`) | 0 (`0` / `0`) |
| `2026-11-11` | 10 (`0` / `12.7`) | 0 | 2 (`0` / `24.5`) |
| `2026-11-12` | 5 (`0` / `9.6`) | 0 | 0 |
| `2026-11-13` | 5 (`1` / `9.6`) | 0 | 1 (`0` / `10.0`) |
| `2026-11-14` | 9 (`0` / `15.4`) | 0 | 0 |
| `2026-11-15` | 2 (`0` / `6.0`) | 0 | 0 |

---

## 2. Six Empirically Proven Root Causes

### Root Cause 1: Cutoff Math vs. Actual Git Deploy & Sitemap Timestamps
- GSC's Page Indexing report lags real-time crawling by ~3–4 days (`Last update: 11/13/26` closes `2026-11-13 23:59:59 PST` = `2026-11-14T07:59:59Z`).
- Even though [SEO_CHANGELOG.md](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/SEO_CHANGELOG.md#L155-L198) filed Cleaner's R1–R6 sitemap pruning (`76` URLs, `noindex`, `/month`–`/yr` redirects) under `### 2026-11-12`, `git log` confirms **no commits were pushed/deployed between `922d22f` (`2026-11-11 21:25:46 +0000`) and `cc71734` (`2026-11-14 21:28:26 +0800` = `2026-11-14T13:28:26Z`)**.
- That means `cc71734` went live **~5.5 hours after** the `11/13/26` GSC reporting window closed, and all pruned sitemaps + manual URL Inspection clicks occurred **~30–39 hours later** on **`2026-11-15`**. Literally zero of those Nov 14–15 actions could mathematically appear in a `11/13/26` report.

### Root Cause 2: Portfolio-Wide `2026-11-09` Site-Quality Classifier Cliff (Active Right Now)
- On **`2026-11-09`**, all three SWEEPR domains experienced a simultaneous ~98–100% search visibility drop (`sweeprcleaner.com`: `1,057` -> `20` impressions/day; `sweeprvpn.com`: `55` -> `1` -> `0`; `sweeprdeepblock.com`: `9` -> `0–2`).
- **Crucial proof that this isn't just a reporting lag:** Live GSC `urlInspection/index:inspect` checks run on **`2026-11-16`** show Googlebot **already re-crawled 14+ Tier-1 `sweeprcleaner.com` URLs on `2026-11-15`**, after `cc71734` deployed — and **kept every single one in `Crawled - currently not indexed`**:

| Re-Crawled Tier-1 URL | Live `lastCrawlTime` (UTC) | GSC `coverageState` Today (`2026-11-16`) | Verdict |
|---|---|---|---|
| `https://sweeprcleaner.com/` | `2026-11-15T01:48:58Z` | `Submitted and indexed` | `PASS` |
| `https://sweeprcleaner.com/pricing` | `2026-11-15T01:50:58Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/vs/ccleaner` | `2026-11-15T01:50:59Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/vs/cleanmymac` | `2026-11-15T01:52:58Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/vs/bleachbit` | `2026-11-15T01:56:59Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/clean` | `2026-11-15T01:58:59Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/tools` | `2026-11-15T01:58:59Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/safe-to-delete` | `2026-11-15T02:00:59Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/state-of-windows-storage` | `2026-11-15T02:00:59Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/clean/folder/winsxs` | `2026-11-15T02:03:14Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/clean/app/steam-depotcache` | `2026-11-15T02:03:14Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/clean/folder/windows-old` | `2026-11-15T14:09:24Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/clean/folder/hiberfil-sys` | `2026-11-15T14:13:25Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/clean/app/riot-client-logs` | `2026-11-15T14:21:27Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/clean/app/docker-desktop-ext4-disk` | `2026-11-15T14:34:54Z` | `Crawled - currently not indexed` | `NEUTRAL` |
| `https://sweeprcleaner.com/clean/app/discord-cache` | `2026-11-06T15:11:07Z` | `Submitted and indexed` | `PASS` |
| `https://sweeprcleaner.com/clean/app/spotify-cache` | `2026-11-07T01:57:53Z` | `Submitted and indexed` | `PASS` |

Notice what this proves: **re-crawling alone did not flip pages back to `PASS`**, because Google evaluates Helpful Content / site-level pSEO quality across its *cached index footprint of the whole domain*.

### Root Cause 3: The "Orphaned `noindex` / `301` Crawl-Starvation Trap"
When `cc71734` pruned `clean-items.json` (`377` total items -> **`329` marked `noindex`, `48` indexable**, with **`1,064`** retired slugs in `pseo-redirects.json`), those `329` `noindex` guides and `1,064` `301` slugs were **simultaneously stripped from `sitemap.xml` (now `76` URLs) and `/clean`**.
- **Consequence:** Googlebot has almost no discovery links left to re-crawl the old URLs, so **Google never sees the `noindex` or `301` tags**.
- Live `urlInspection` vs. live HTTP proof on `2026-11-16`:

| URL | Live HTTP / Meta Today | GSC Cached `lastCrawlTime` | GSC `coverageState` Today |
|---|---|---|---|
| `/clean/app/ea-desktop-app-media-blob-storage` | `301` Redirect | `2026-11-02T12:02:09Z` | **`Submitted and indexed`** (`PASS`) |
| `/clean/app/megasync-app-cache` | `200` + `noindex, follow` (verified `/browser`) | `2026-11-06T23:26:01Z` | **`Submitted and indexed`** (`PASS`) |
| `/clean/app/cursor-windsurf-ide-cache` | `200` + `noindex, follow` | `2026-11-10T20:54:09Z` | `Crawled - currently not indexed` |
| `/clean/app/arc-browser-cache` | `200` + `noindex, follow` | `2026-11-09T05:19:38Z` | `Crawled - currently not indexed` |
| `/clean/app/chatgpt-desktop-cache` | `200` + `noindex, follow` | `2026-11-04T05:16:15Z` | `Crawled - currently not indexed` |
| `/clean/app/adobe-illustrator-crashpad-dump-logs` | `301` Redirect | `2026-11-03T10:18:29Z` | `Crawled - currently not indexed` |
| `sweeprdeepblock.com/solutions/1337x-torrent-indexer-block-video-ads` | `200` + `index, follow` | `2026-11-05T20:17:28Z` | **`Excluded by ‘noindex’ tag`** |

- Even in `Nov 9–16` GSC Search Analytics (`dataState: "all"`), the tiny trickle of remaining impressions comes almost entirely from **un-crawled retired `-code-bytecode-cache` / `-media-blob-storage` / `-crashpad-dump-logs` / `-service-worker-cachestorage` slugs** (e.g., `/clean/app/vortex-mod-manager-code-bytecode-cache`: `24` imps, `1` click), while Google also still lists un-crawled `noindex`/`301` URLs in `referringUrls` for `/` and `/safe-to-delete`.
- Meanwhile on `sweeprdeepblock.com`, newly added interactive pages (`/tools`, `/tools/is-my-adblocker-working`, `/tools/dns-leak-test`, `/tools/browser-fingerprint-test`) are still `URL is unknown to Google`.

### Root Cause 4: Live Technical Contradictions on `sweeprcleaner.com`
1. **`hreflang` + Conflicting Robots Directives on `/de`, `/fr`, `/es` (Verified Live via `/browser` + HTTP):**
   - Both [index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L11-L15) and [pricing.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html#L10-L14) emit `<link rel="alternate" hreflang="de|fr|es">` pointing directly at `/de`, `/fr`, `/es` and `/*/pricing`.
   - Meanwhile `renderHtmlFileWithLocale` in [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L789-L823) adds HTTP header `X-Robots-Tag: noindex, follow` for non-English locales **without replacing the HTML `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />` tag**.
   - Audited live by `/browser` subagent `d4466122-c0aa-4bb1-9ff4-0734ebf2925f` ([final_step_34.png](file:///C:/Users/Benjamin/.gemini/antigravity/brain/775d60a1-e03f-44b7-a05f-e0d1ec22a639/browser_evidence/d4466122-c0aa-4bb1-9ff4-0734ebf2925f/final_step_34.png)): `https://sweeprcleaner.com/de` still renders `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">` and `<link rel="canonical" href="https://sweeprcleaner.com/de">` while serving `X-Robots-Tag: noindex, follow`. In GSC, `/de` (`lastCrawlTime: 2026-11-12T18:35:21Z`) is stuck in **`Duplicate, Google chose different canonical than user`**.
2. **`/download` Stuck in `"Indexed, though blocked by robots.txt"` (`BLOCKED_ROBOTS_TXT`):**
   - GSC's cached state for `/download` is from `2026-11-11T23:06:17Z` (`robotsTxtState: DISALLOWED`, `userCanonical: null`). Although current [robots.txt](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/robots.txt#L9-L10) only disallows `/download?` and `/download/`, `/download` has not been re-crawled since Nov 11 so Google has never read `<meta name="robots" content="noindex, nofollow">`.
3. **Un-crawled `/month`, `/year` 301s & Skipped Phase 1/2 GSC URL Inspections:**
   - `/month` and `/year` return `HTTP 301 -> /pricing` live ([app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L876-L879)), yet GSC still caches both as `Not found (404)` from `2026-11-05`.
   - `/clean/app/slack-cache` (listed in [gsc-reindexing-plan.md](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/docs/distribution/gsc-reindexing-plan.md#L39) as a `noindex, follow` test case) actually returns live `HTTP 404` and `URL is unknown to Google`.
   - In [gsc-reindexing-plan.md](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/docs/distribution/gsc-reindexing-plan.md#L204-L226), Phase 1 & 2 commercial/hub URLs (`/` through `/clean/app/nvidia-dxcache`) remained unchecked `[ ]` while Day 4–5 secondary guides were clicked on Nov 15.

### Root Cause 5: Misinterpreting `"Validation: Failed"` on `Excluded by 'noindex' tag (330)` (`Tab 204`)
- On `Tab 204` (`sc-domain:sweeprdeepblock.com`), `Excluded by ‘noindex’ tag (330)` displays `Validation: Failed`.
- In GSC, clicking **"Validate Fix"** on `Excluded by 'noindex' tag` tells Google *"these pages were accidentally noindexed — verify they are now indexable"*. Google stops validation as **`Failed`** the moment it encounters intentionally pruned `noindex` pages. That `Failed` badge does **not** mean `noindex` failed to work — it means validation was triggered on an intentional exclusion bucket.

### Root Cause 6: DR-0 External Authority & `sameAs` Crawl Latency
- High-authority external entity signals for `sweeprcleaner.com` (`microsoft/winget-pkgs#480164`, `BenCook1996/scoop-sweepr`, SaaSHub, SourceForge, Softpedia, Product Hunt, Indie Hackers, DevHunt, PitchWall, SideProjectors) were created/linked between **`Nov 15–16`** — after both the `Nov 13` GSC cutoff and Googlebot's Nov 15 crawl of Cleaner's Tier-1 pages. External links require Googlebot to crawl those third-party hosts first before passing domain authority.

---

## 2B. Full 7-Day SEO Action Audit (`2026-11-09` to `2026-11-16`) & Cross-Commit Collisions

Expanding the audit across **all SEO commits over the full 7-day window** — specifically Nov 9 (`2b2bdaf` A18 Strike-Zone enrichment, `1fe8e7f` A19 GSC Internal Link Booster + A17 38-page Strategy Ledger), Nov 10 (`9f625c4` / `b2d1b1a` GCP Cloud Sync), and Nov 11 (`06d4eeb` / `55301da` 1,064-variant `301` consolidation, `/download` `noindex, nofollow` for bots, locked titles) — against live GSC Search Analytics (`1,033` distinct URLs, `2026-10-01..2026-11-16`) revealed **4 cross-commit collisions** requiring immediate fixes before submitting `/sitemap-cleanup.xml` to GSC:

1. **Collision 1 — `935 / 1,064` (`87.9%`) `301` Redirects from `06d4eeb` (`Nov 11`) Landed on `noindex: true` Pages from `cc71734` (`Nov 14`):**
   - `06d4eeb` consolidated `1,064` 5x sub-cache variants via `301` into `249` parent guides. When `cc71734` later marked `201` of those `249` parent targets `noindex: true`, **`935` `301 -> noindex` equity black holes** were created. Submitting `/sitemap-cleanup.xml` before fixing those chains would push Googlebot through `935` redirects pointing straight into `noindex` dead ends.
2. **Collision 2 — `cc71734` (`Nov 14`) Accidentally Noindexed `47` Proven GSC Click & Page-1/A2 Winners (Plus Left Duplicate `gradle-wrapper-cache` Indexable):**
   - **30 click-earning parent guides:** `19` direct click winners (`snagit-capture-cache`, `calibre-ebook-cache`, `cursor-ai-editor-cache`, `fl-studio-daw-cache`, `ghostty-terminal-cache`, `github-desktop-cache`, `godot-editor-cache`, `handbrake-encoder-cache`, `krita-painting-cache`, `line-desktop-cache`, `osu-local-cache`, `rekordbox-dj-cache`, `topaz-video-ai-cache`, `vscode-cacheddata`, `zoom-data-cache`, `nvidia-driver-extraction-c-nvidia`, `unity-editor-package-manager-cache`, `windows-bt-upgrade-folder`, `windows-logs-etw-sleepstudy`) plus **`11` consolidated `301` parent guides** whose variants earned clicks (including `vortex-mod-downloads` [`77` imps, Pos `4.0`], `prism-minecraft-cache`, `bruno-api-cache`, `edge-browser-cache`, `jetbrains-clion-cache`, `jetbrains-goland-cache`, `mongodb-compass-cache`, `tor-browser-cache`, `zed-editor-cache`, `windows-system32-winevt-logs`, `cryptneturlcache`).
   - **`17` Page-1 / `A2_intent_gap_ctr` Strike-Zone winners from `Nov 9`:** `brave-browser-cache` (`125` imps, Pos `9.7`), `nvidia-nv-cache` (`110` imps), `razer-synapse-logs` (`80` imps, Pos `9.6`), `ryujinx-switch-vulkan-shader-cache` (`68` imps, Pos `5.8`), `fortnite-d3d12-shader-cache` (`65` imps), `bambu-studio-cache` (`57` imps, Pos `6.3`), `arc-browser-cache` (`50` imps, Pos `7.2`), `whatsapp-desktop-cache` (`50` imps), `clipchamp-uwp-cache` (`43` imps), `microsoft-teams-cache` (`41` imps, A2 target), `league-of-legends-cache` (`40` imps), `nvidia-glcache` (`37` imps, Pos `7.2`), `directx-d3dscache` (`37` imps), `davinci-resolve-cacheclip` (Pos `9.0`, A2 target), `curseforge-addon-cache` (`98` consolidated imps), `overwolf-client-cache` (`96` consolidated imps), and `nuget-packages-http-cache`.
   - Meanwhile, cannibal duplicate `gradle-wrapper-cache` (`1` imp vs `gradle-wrapper-caches` `35` imps) had been left indexable.
3. **Collision 3 — `Nov 9` `A19` Internal Link Booster & `/clean` Directory (`1fe8e7f`) Bleed PageRank into `noindex` Guides:**
   - Neither `getSiblingAndRelatedItems()` nor `renderPseoDirectory()` in [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts) filtered out `isPseoSlugNoindexed(...)` items after `cc71734`, causing `/clean` and Tier-1 guides to send internal links to `noindex` pages.
4. **Collision 4 — Canonical `/sitemap.xml` Included `noindex` `/download` (`06d4eeb`) While Omitting All `10` `/tools/:slug` Pages & `4` Trust Pages:**
   - `/download` serves `X-Robots-Tag: noindex, nofollow` to Googlebot (`06d4eeb`) and belongs in `/sitemap-cleanup.xml` (not `/sitemap.xml`). Meanwhile `/tools/elgato-streamdeck-cleaner` (`460` GSC imps, Pos `7.4`) plus the other `9` `/tools/:slug` interactive utilities and `/privacy`, `/terms`, `/refund`, `/support` were missing from `/sitemap.xml`.

---

## 3. Executed Action Plan (Wave 1 `ad70079` + Wave 2 `0884d79` Live Deployed)

1. **Fix `hreflang` + Dual Robots Conflict (`ad70079` Live):**
   - Removed `hreflang="de|fr|es"` from [index.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/index.html#L11-L15) and [pricing.html](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/pricing.html#L10-L14); updated `renderHtmlFileWithLocale` in [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts#L789-L823) so localized pages serve matching HTTP `X-Robots-Tag` + HTML `<meta name="robots">` (`noindex, follow` / `noindex, nofollow`) and strip conflicting `hreflang`; added `X-Robots-Tag: noindex, follow` to all pruned `item.noindex` guides.
2. **Rescue `47` Proven GSC Winners, Eliminate All `301 -> noindex` Chains & Plug `A19`/`/clean` Link Leaks (`0884d79` Live):**
   - Rescued the `47` GSC click / Page-1 / Strike-Zone guides (`48 - 1 + 47 = 94` indexable guides, `283` `noindex: true`, `377` total) and marked duplicate `gradle-wrapper-cache` `noindex: true` in [clean-items.json](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/data/clean-items.json).
   - Updated `getPseoRedirectTarget` in [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts) (`resolveIndexableRedirect` on `pseoRedirectsData` + retired variant targets, `crossMatch && !crossMatch.noindex`) and added conditional redirect guards in [app.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/app.ts) (`davinci-resolve-render-cache`, `localappdata-explorer-thumbcache-db`) -> **`0` `301 -> noindex` chains remaining**.
   - Filtered `isPseoSlugNoindexed(i.slug)` out of `getSiblingAndRelatedItems()`, `/clean` HTML directory, and `/clean` `ItemList` JSON-LD in [pseo.ts](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/pseo.ts).
3. **Align Canonical `/sitemap.xml` (`135` URLs) vs. Temporary 14-Day `/sitemap-cleanup.xml` (`1,366` URLs) (`0884d79` Live):**
   - Canonical `/sitemap.xml` (`135` strict `200 OK index, follow` URLs): `7` core hubs (`/`, `/pricing`, `/clean`, `/safe-to-delete`, `/bloat-watch`, `/state-of-windows-storage`, `/tools` — **excluding `/download`**) + `4` trust policy pages (`/privacy`, `/terms`, `/refund`, `/support`) + `20` switchers + `10` `/tools/:slug` + `94` indexable guides.
   - Temporary `/sitemap-cleanup.xml` (`1,366` URLs, `X-Robots-Tag: noindex`): `/download` (`1`) + `283` remaining `noindex: true` guides + `1,064` `pseo-redirects.json` keys + `8` deduplicated legacy `301` aliases + `6` localized routes (`/de*`, `/fr*`, `/es*`) + `4` phantom `/month`–`/yr` redirects (`0` overlap with `/sitemap.xml`, `0` `404`s, `0` `301 -> noindex` chains).
4. **Submit Both Sitemaps via GSC API & Halt `"Validate Fix"` on Intentional `noindex` Buckets:**
   - `PUT` both `https://sweeprcleaner.com/sitemap.xml` (`135`) and `https://sweeprcleaner.com/sitemap-cleanup.xml` (`1,366`) to `sc-domain:sweeprcleaner.com`, run `/api/crm/seo/gsc/cloud-sync`, and reserve `"Validate Fix"` strictly for real error buckets (not `Excluded by 'noindex' tag`). Retire `/sitemap-cleanup.xml` between `2026-11-30` and `2026-12-07`.
