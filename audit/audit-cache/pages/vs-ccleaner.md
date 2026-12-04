# Page Audit: `/vs/ccleaner` (`vs-ccleaner`)

- **Slug:** `vs-ccleaner`
- **URL:** `https://sweeprcleaner.com/vs/ccleaner`
- **Source File & Line Range:** `server/public/vs/ccleaner.html:1-310` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **D**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **C-** | Pillar C: **C-** | Pillar D: **D** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_ccleaner` & `/order?plan=annual&utm_source=vs_ccleaner`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`, zero legacy `glass-nav`/forbidden emojis), `SEO-08` (JSON-LD `Article`, `Person`, `Organization`, `SoftwareApplication`, `BreadcrumbList`), `SEO-09` (competitor anchor & `#switcher-interactive-audit-cta` contracts), `CRM-01` (`attribution.js`), `CRM-02` (`analytics.js`), `CRM-03` (`ORDER_DRAFT_REDIRECT_PATHS`), `CRM-05` (`sessionStorage.setItem('sweepr_selected_plan','annual')`), `DISC-01` (stale `14-day` refund copy), `DISC-02` (missing Solo Annual & Lifetime v1.x pricing).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json` & `.audit-cache/viewport-inspection.md`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p` in `.ed-card`) | `11.5px` (`2` nodes: `.ed-verdict-label` `11.8px`, `.ed-kpi-label` `11.5px`) | N/A | `0` | **Yes** (`y=645..691`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=810..856`) |
| **Mobile (`390×844`)** | **`+207px`** (`bodyScrollWidth: 597`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`29` (`7` `<24px`)** | `0` | **No** (`y=1325..1371`) |

- **Critical `+207px` Mobile Overflow (`server/public/vs/ccleaner.html:110` + `sweepr-editorial.css:383`):** `<span class="ed-status ed-status-safe">` contains the 86-character string `"2026 Comparison · Windows, Mac, Android & iOS (Safari web companion / TestFlight beta)"` with `white-space: nowrap`, expanding to `581px` (`right: 597px`, `+207px` beyond `390px`).
- **Systemic `+18px` Editorial Header Overflow (`server/public/vs/ccleaner.html:70-73` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `button#siteMobileMenuBtn` reach `right: 408px` (`+18px` overflow on `390px`).
- **Mobile Fold & Tap Targets:** The 190-word Quick Verdict `<p>` pushes `Download Free Cleaner` (`line 121`) down to `y=1325` (`481px` below the `844px` mobile fold). `29` mobile targets fall below `44×44px`, including breadcrumbs (`Home` `38×20px`, `Comparisons & Tools` `133×20px`), inline prose links (`19px` height), `.brand-link` (`34px` height), and `.header-cta` (`42px` height).
- **Desktop Line Length:** `.ed-prose p` and `.ed-card p` stretch to `97ch` (`998px`) on `1440px` because `sweepr-editorial.css:329-334` omits `max-width: 68ch`.
- **Self-Referential Link (`server/public/vs/ccleaner.html:257`):** Under `Related Guides & Switcher Comparisons`, `<a href="/vs/ccleaner">` links the page directly to itself.

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Side-by-side table (`lines 164-222`) and `When to keep or pick CCleaner` (`lines 139-144`) name specific CCleaner realities: Piriform / Gen Digital ownership alongside Avast/AVG, `~80–155 MB` offline installer vs `<1 MB` online stub, Smart Cleaning tray service, CCleaner Business Edition web MDM console, and routine registry wiping.
  - **Fail:** Hero `<p class="ed-lead">` (`line 115`) uses generic switcher phrasing (`"and when each tool actually makes sense"`), CTA labels (`"Download Free Cleaner"`, `"Get 5-Device Pro"`, `lines 121-122`) are commodity strings, and `#switcher-interactive-audit-cta` (`lines 237-252`, `"Audit Your Suspicious Windows Folders Online First"`) is an identical boilerplate block shared verbatim across all Windows `/vs/*` and `/alternatives/*` pages.
- **AI Tells & Stylistic Friction:**
  - Excessive em-dashes in short narrative: `line 115` (`"in 2026—and when"`), `line 143` (`"wiper&mdash;though"`), `line 210` (`"wiping — Microsoft"`), `line 232` (`"alone—it accumulates"`), `line 233` (`"wiping — Microsoft"` — twice in one paragraph).
  - Spec-dump / robotic concatenation: `line 119` crams 10 distinct technical claims into a single 190-word sentence/paragraph with repeated parentheticals (`configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits`).
- **Proof of Work Assessment:**
  - **Strong:** Verifiable `6.76 MB` (`7,085,912` B / `6.76 MiB`) EXE SHA-256 (`FEAE464CA121CF897D27916C632F4DB8F84A87D4...`), SSL.com Authenticode IV thumbprint `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, CLI verification commands (`Get-AuthenticodeSignature`, `certutil -hashfile`), `access_mode(0).share_mode(0)` lock checks, `safety.rs` (`is_safe_root`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`), and `Argon2id + AES-256-GCM STREAM`.
  - **Missing:** Zero product screenshots (`<img>` count = `0`) showing SWEEPR's clean Scan Preview or Quarantine view vs CCleaner's Health Check/upsell screen, and zero concrete benchmark scan-time or idle-RAM comparison numbers (`<40 MB` active vs CCleaner tray background footprint).
- **Anti-Scareware / Anti-Adware POV:** Strongly articulated on `lines 143, 179-181, 209-211, 233` (explicitly cites Microsoft's guidance against routine Windows 11 registry cleaners and calls out `< 5 MB` negligible registry savings).

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information (Inverted Pyramid) — Needs Work:** `lines 117-125` place a 190-word dense paragraph ahead of the primary `Download Free Cleaner` CTA, burying the action below the fold on mobile (`y=1325`) and forcing desktop users to scan 7 lines of parenthetical specs before clicking.
2. **Write for Scannability — Fail:** The `QUICK VERDICT` (`line 119`) is a 190-word unbroken wall of text; table cell `Privacy, Rules & Trust Verification` (`line 190`) is a 108-word inline `<code class="ed-code">` run-on with SHA-256 hex, `Get-AuthenticodeSignature`, `certutil`, `/release-manifest.json`, and `docs/trust-verification.md` jammed into one `<td>`.
3. **Use Plain, Everyday Language — Fail:** Exposes Rust internals (`for_each_target_with_exclusions`, `access_mode(0).share_mode(0)`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`, `5-signal Recent\*.lnk scoring`) to mainstream CCleaner switchers (`lines 165, 170`) without plain-English translation first.
4. **Prioritize Action-Oriented Labels — Needs Work:** `Pricing & Unlimited Free Clean` (`line 123`) and `14-Day Refund Policy` (`line 124`) read as passive nouns; `14-Day Refund Policy` as a hero CTA button (`line 124`) creates negative friction and states an outdated policy.
5. **Focus on User Outcomes, Not Features — Needs Work:** `line 165` leads with `Rayon parallel rule walker` and `for_each_target_with_exclusions` instead of scan speed and safety outcomes (e.g., "Never deletes files locked by an open browser or game").
6. **Practice Progressive Disclosure — Fail:** Repeats the full 24-word quarantine disclaimer verbatim 4 times (`lines 119, 134, 185, 220`) and dumps full CLI verification strings inline in the overview table instead of a collapsible/linked verification block.
7. **Provide Helpful Microcopy at Friction Points — Needs Work:** No SmartScreen / publisher reassurance microcopy directly under `Download Free Cleaner` (`line 121`), even though switchers from CCleaner worry about unfamiliar installers.
8. **Eliminate Redundancy — Fail:** The exact `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` block appears 4 times (`lines 119, 134, 185, 220`); `"no aggressive registry wiping — Microsoft advises against Win11 registry cleaners"` appears 3 times (`lines 143, 210, 233`); `docs/public-rules-catalog.json` appears 3 times (`lines 119, 190, 233`).

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Needs Work** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Fail** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Needs Work** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- **Data-Ink Ratio & Visual Hierarchy:** Clean editorial surface (`#f7f5f0` / `#0d6847`), zero glassmorphism/orbs/forbidden emojis (`SEO-07` compliant). However, Signal-to-Noise drops sharply inside `.ed-verdict` (`line 119`) and `.ed-table` (`lines 164-222`) because high-density inline `<code>` badges (`8–12` per cell) turn scannable comparison rows into gray-pill clutter.
- **Zero Visual Product Proof:** `0` images/screenshots (`<img>` = `0`) on the entire page despite `server/public/screenshot.png` and `/img/desktop-smart-scan.webp` existing in the repo.
- **Typography & Measure:** Desktop prose reaches `97ch` (`sweepr-editorial.css:329`); `.ed-verdict-label` (`11.8px`, `line 118`) and `.ed-kpi-label` (`11.5px`, `line 240`) fall below `12px`.
- **CTA Hierarchy Noise:** `4` sibling buttons in `.ed-actions` (`lines 120-125`) — including `Pricing & Unlimited Free Clean` and `14-Day Refund Policy` — dilute visual contrast around `Download Free Cleaner`.

### What to Delete / Cut (`vs-ccleaner`)
1. **Cut the `14-Day Refund Policy` button from `.ed-actions` (`server/public/vs/ccleaner.html:124`)** — Move refund terms to a subtle text link in the pricing row/microcopy (and fix to `30-day Annual/Solo/6-Mo/Lifetime, 14-day Monthly` per `DISC-01`).
2. **Cut the self-referential `<a href="/vs/ccleaner">SWEEPR vs CCleaner</a>` button (`server/public/vs/ccleaner.html:257`)** inside `Related Guides & Switcher Comparisons` — Replace with `/vs/wise-disk-cleaner` or `/clean/app/nvidia-dxcache`.
3. **Cut 3 of the 4 repeated verbatim `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` parentheticals (`lines 119, 134, 220`)** — Keep full budget detail once in the `Safety Net / Rollback` table row (`line 185`).
4. **Cut Rust internal symbol names (`for_each_target_with_exclusions`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`, `5-signal Recent\*.lnk scoring`) from top-level summary cells (`lines 165, 170`)** — Move to a `<details>` technical footnote or `/trust` link.
5. **Cut `(Safari web companion / TestFlight beta)` from the status pill (`line 110`)** — Keep the top pill short (`"2026 Comparison · Windows & Mac"`) to eliminate the `+207px` mobile overflow, while preserving the full qualified iOS phrase in `When to choose` (`line 135`) and table (`line 215`).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload (`lines 120-125`):** Four action buttons inside `.ed-verdict` plus 3 buttons in `#switcher-interactive-audit-cta` (`lines 246-250`) and 5 in `Related Guides` (`lines 256-262`) give switchers too many equal-weight exits before installing.
2. **Hick's Law (`lines 120-125`):** Competing `Get 5-Device Pro`, `Pricing & Unlimited Free Clean`, and `14-Day Refund Policy` secondary buttons slow decision time on the primary free download.
3. **Chunking (`lines 119, 190`):** A 190-word Quick Verdict paragraph and a 108-word verification table cell exceed scannable 2–3 line chunks.
4. **Cognitive Load & Working Memory (`lines 165, 170, 190`):** Mixing 64-char SHA-256 hashes, Win32 flags, CLI commands, and 3-part pricing strings in primary reading flow overloads working memory.
5. **Miller's Law (`lines 154-224`):** A 12-row comparison table with multi-clause cells plus 7+ features per cell exceeds 5–7 scannable comparison dimensions.
6. **Fitts's Law (`viewport-data.json` mobile):** `29` mobile tap targets are `<44×44px` (`7` `<24×24px`), and the primary CTA sits at `y=1325` (`aboveFoldCtaVisible: false`).
7. **Von Restorff Effect (`lines 121-124`):** Three secondary buttons beside one primary button pull visual weight toward `14-Day Refund Policy` instead of the free scan.
8. **Pareto Principle (`lines 119-234`):** ~75% of copy repeats technical specs and legal caveats rather than the 20% switcher proof (installer size, zero background daemon, reclaimed GB, safety preview).
9. **Information Scent (`lines 101-263`):** No FAQ / PAA section answering `"Is CCleaner still safe in 2026?"` or `"How do I uninstall CCleaner and switch to SWEEPR?"`.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle (Discovery -> Download -> Upgrade):** Strong BoFu discovery intent and clean `?utm_source=vs_ccleaner` + `sessionStorage('sweepr_selected_plan','annual')` handoff (`lines 121-122`). Weakened by no FAQ objection handling, no visual UI proof (`0` images), and pushing the download CTA below `y=844` on mobile.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** Hero copy loudly promises `Zero-Telemetry / Offline Mode` (`lines 119, 132, 190`), yet the page loads `/attribution.js` (`line 34`) which immediately sets 3 persistent 90-day cookies + `localStorage` keys pre-consent for UK/EEA visitors, and `/analytics.js` (`line 35`) fires GA4 (`region1.google-analytics.com` currently blocked by CSP `connect-src`).
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - **Stale Refund Claim (`DISC-01`):** `line 124` (`14-Day Refund Policy`) and `line 220` (`14-day refund`) contradict canonical `/refund` (`30-day` on Annual/Solo Annual/6-Month/Lifetime/Team; `14-day` on Monthly).
  - **Missing Pricing SKUs (`DISC-02`):** `line 220` (`£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo`) and inline JS (`lines 298-300`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`, 1 device)**, **Lifetime v1.x (`£79.99` one-time)**, and the **£1.99 1st-month intro offer**.
- **Schema (`SEO-08`):** `line 29` `SoftwareApplication` omits `"offers"` (`Free $0/£0` tier) and omits `iOS` from `operatingSystem` (`"Windows 11, Windows 10, macOS, Android"`).

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/ccleaner.html:110` | `2026 Comparison · Windows, Mac, Android &amp; iOS (Safari web companion / TestFlight beta)` | `2026 Comparison &middot; Windows 11, Mac &amp; Mobile` | Shortened top status pill to eliminate +207px mobile overflow while keeping Safari iOS detail in body. | None (`SEO-07` / `SEO-09` preserved in body) |
| `server/public/vs/ccleaner.html:115` | `If you want CCleaner without background updater agents, partner browser offers, or registry scares, here is how SWEEPR Cleaner compares in 2026—and when each tool actually makes sense.` | `Switching from CCleaner? Compare a 6.76 MB on-demand Rust cleaner with 7-Day Undo Quarantine against CCleaner's 80 to 155 MB suite, background updaters, and registry prompts.` | Removed em-dash and front-loaded 6.76 MB Rust and 7-Day Undo proof against CCleaner's suite bloat. | None |
| `server/public/vs/ccleaner.html:119` | `CCleaner (owned by Piriform / Gen Digital alongside Avast and AVG) remains widely recognized, but installs a large suite (~80–155 MB offline installer; <1 MB online stub) with Smart Cleaning background monitoring, scheduled updaters, and bundled partner software prompts. SWEEPR Cleaner is a 6.76 MB (7,085,912 B) native Rust desktop utility that runs on-demand with an optional lightweight tray / scheduled cleaning in Zero-Telemetry / Offline Mode (telemetry_enabled: false opt-in off by default), pairs 69 curated guides / 380 audited path rules (27 Windows rules / 225 patterns; 71 cross-OS rules / 455 patterns in docs/public-rules-catalog.json) with a 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), offers SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) while Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine, installs via winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, or brew install --cask sweepr-cleaner, and covers 5 devices across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> for a <strong>6.76 MB</strong> native Rust build that runs on-demand with zero partner bundles, <strong>Zero-Telemetry / Offline Mode</strong> by default, unlimited free Temp &amp; Browser Cache cleaning, and a <strong>7-Day Undo Quarantine</strong> in Pro across up to <strong>5 devices</strong> (Windows, Mac, Android &amp; iOS Safari web companion / TestFlight beta).</li><li><strong>Keep CCleaner</strong> only if you already use its Business Edition web MDM console across large fleets or want a familiar one-off browser wiper while declining installer extras.</li></ul>` | Condensed 190-word Quick Verdict wall into two scannable bullets with explicit When to keep balance. | Preserves `SEO-09` wording patterns &amp; `6.76 MB` / `5 devices` facts |
| `server/public/vs/ccleaner.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free scan &middot; No account needed &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month in the 30-day refund policy. | Fixes `DISC-01` (moves `/refund` link into pricing row) |
| `server/public/vs/ccleaner.html:220` | `<a href="/pricing"><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">14-day refund</a>` | `<a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">30-day guarantee (14-day Monthly)</a>` | Corrected Solo label from (1 PC) to (1 device) and added Lifetime v1.x and 30-day guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires updating `app.ts:1065` + inline script (`lines 298-300`) |
| `server/public/vs/ccleaner.html:235` (Missing PAA FAQ block) | `(Missing: no CCleaner-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Is CCleaner still safe on Windows 11 in 2026?</summary><p>CCleaner runs safely if you decline bundled offers during setup and uncheck Registry Cleaning, which Microsoft advises against on Windows 11. SWEEPR avoids bundled installers and registry edits entirely while backing Pro cleanups with 7-Day Undo Quarantine.</p></details><details><summary>How do I switch from CCleaner without losing saved browser logins?</summary><p>Install SWEEPR (6.76 MB) via winget or the signed Windows installer, run a read-only scan, and review the preview list. SWEEPR skips active browser lock files and preserves saved cookies, logins, and passwords by default.</p></details></section>` | Drafted missing competitor-specific PAA FAQ section for CCleaner migration queries. | None (`SEO-07` compliant) |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/ccleaner.html:110` & `server/public/sweepr-editorial.css:383` — **Pillar E / Responsiveness** (`Effort: Low`, `Impact: High`): Shorten `.ed-status-safe` label to `"2026 Comparison · Windows & Mac"` AND add `white-space: normal; max-width: 100%;` on `@media (max-width: 640px) { .ed-status { ... } }` to eliminate the `+207px` mobile horizontal overflow.
- **[P0]** `server/public/vs/ccleaner.html:124, 220` & `server/src/app.ts:1065` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Update stale `14-Day Refund Policy` / `14-day refund` to `30-day Annual/Solo/6-Mo/Lifetime, 14-day Monthly` and include Solo Annual (`£29.99/yr`) + Lifetime v1.x (`£79.99`) in `<span data-sweepr-pricing-cell>`, inline JS (`lines 298-300`), and `app.ts:1065`.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Shared Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` mobile overflow by adjusting `.site-header-inner` gap/padding (`gap: 8px; padding: 10px 12px;`) and `.header-cta` font-size/padding below `400px` so `div.header-controls` stays within `390px`.
- **[P1]** `server/public/vs/ccleaner.html:117-126` — **Pillars B & D / Mobile Fold & Choice Overload** (`Effort: Medium`, `Impact: High`): Replace the 190-word Quick Verdict `<p>` with 2 scannable bullet takeaways (~55 words total) and reduce hero `.ed-actions` to 2 buttons (`Download Free Cleaner` + `Get 5-Device Pro`), bringing the primary CTA above the `844px` mobile fold.
- **[P1]** `server/public/vs/ccleaner.html:257` — **Pillar E / SEO Hygiene** (`Effort: Low`, `Impact: Medium`): Remove self-link `<a href="/vs/ccleaner">` from `Related Guides & Switcher Comparisons` and replace with `/vs/wise-disk-cleaner`.
- **[P1]** `server/public/sweepr-editorial.css:329-334` — **Pillar C / Readability** (`Effort: Low`, `Impact: Medium`): Add `max-width: 68ch;` to `.ed-prose p, .ed-prose li` so desktop prose drops from `97ch` to `~68ch`.
- **[P2]** `server/public/vs/ccleaner.html:29, 150-264` — **Pillars A, C, E / Visual Proof & FAQ Schema** (`Effort: Medium`, `Impact: Medium`): Embed `/screenshot.png` (with explicit width/height and lazy-load below fold), add a 4-question PAA FAQ section (`FAQPage` JSON-LD) targeting CCleaner migration queries, and add `"offers"` (`Free £0` + Pro price range) + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
