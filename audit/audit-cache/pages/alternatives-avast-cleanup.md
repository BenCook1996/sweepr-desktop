# Page Audit: `/alternatives/avast-cleanup` (`alternatives-avast-cleanup`)

- **Slug:** `alternatives-avast-cleanup`
- **URL:** `https://sweeprcleaner.com/alternatives/avast-cleanup`
- **Source File & Line Range:** `server/public/alternatives/avast-cleanup.html:1-324` (served via `server/src/app.ts:1068-1088` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **D** | Pillar C: **C** | Pillar D: **D** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=alt_avast_cleanup` & `/order?plan=annual&utm_source=alt_avast_cleanup`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD `ItemList` matching 5 `<h3 class="ed-h3">` titles at `lines 30, 152, 160, 168, 176, 184`), `SEO-09` (`#switcher-interactive-audit-cta`), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 125, 236`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Note on Rendered Telemetry:* `/alternatives/avast-cleanup` was **not included** in the 13-route competitor sample of `.audit-cache/viewport-data.json` (which covered all 10 `/vs/*` routes + `alternatives/{ccleaner,cleanmymac,bleachbit}`). Below is the **source-verified** CSS/layout assessment alongside shared Editorial Shell measurements:

- **Shared Editorial Header Overflow (Source-Verified Systemic Pattern):** Inherits `div.header-controls` + `#siteMobileMenuBtn` (`lines 71-74`) and `/sweepr-editorial.css:174-255`, which caused **`+18px`** mobile horizontal overflow (`r=408` on `390px`) across 100% of measured Editorial Shell routes (`25/25` in `viewport-inspection.md`).
- **Status Pills (`sweepr-editorial.css:383` `white-space: nowrap`):**
  - `line 111`: `"2026 Buyer Guide · Windows 10 & 11"` (34 rendered chars) — safe vs `wise-disk-cleaner` (`57` chars).
  - `lines 153, 161, 169, 177, 185`: `"Best Overall · 6.76 MB Native Rust"` (`34` chars), `"Official Windows 11 · Free"` (`26` chars), `"Open Source GPLv3 · Zero Telemetry"` (`34` chars), `"Lightweight Freeware · ~8.5 MB"` (`30` chars), `"Open Source Apache 2.0 · Uninstaller"` (`36` chars) — all `<= 36` chars (no status-pill overflow expected, unlike `alternatives/daisydisk` or `vs/ccleaner`).
- **Mobile Primary CTA Below Fold (Source-Verified Structural Match):** `line 120` Quick Verdict `<p>` is **`168` words** (longer than `alternatives/ccleaner`'s `160` words, where `Download Free Cleaner` measured `y=1223`), meaning `line 122` sits well below the `844px` mobile fold (`not verified at runtime` in `viewport-data.json`).
- **Desktop Line Length (Source-Verified):** Shares `.ed-container` (`max-width: 1120px`) + unconstrained `.ed-prose p` (`sweepr-editorial.css:329`), matching `97ch` measured on all 13 sampled competitor routes.

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Curates 5 genuinely pop-up-free replacements (`SWEEPR Cleaner`, `Microsoft PC Manager + Windows Storage Sense`, `BleachBit`, `Wise Disk Cleaner`, `Bulk Crap Uninstaller (BCUninstaller)`), accurately addressing Avast's `avastUI.exe` / `AvastSvc.exe` footprint (`750 MB–1 GB`), Sleep Mode throttling on 4 GB RAM laptops (`line 142`), and year-two renewal jump (`~$32.99` -> `~$65.99/yr`, `lines 120, 237`).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 251-266`) is identical boilerplate, and Card #1 (`line 155`, **180 words**) duplicates `line 120` & `lines 205-236`.
- **AI Tells & Stylistic Friction:**
  - Em-dashes (`line 171` `"carefully—see"`, `line 247` `"reclamation—without"`).
  - 168-word Quick Verdict `<p>` (`line 120`) and 180-word Card #1 `<p>` (`line 155`).
- **Proof of Work Assessment:**
  - **Strong:** Contrasts `750 MB–1 GB` Avast install against `6.76 MB` (`7,085,912` B), explains Win11 standby/compressed memory vs placebo RAM boosters (`lines 134, 155, 211, 247`), and links `Win11 24H2 update cache`, `NVIDIA DXCache`, and `Steam depotcache`.
  - **Missing:** Zero UI screenshots (`0` `<img>` tags); `Side-by-Side Comparison` (`lines 195-240`) only compares SWEEPR vs Avast Cleanup instead of all 5 listed alternatives.
- **Anti-Scareware POV:** Strong throughout (`"Zero Popups"`, `line 7`; `"no registry scare-counters"`, `line 155`; `"redundant and noisy"`, `line 247`).

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Fail:** `line 120` (`168` words) buries `Download Free Cleaner` (`line 122`) far below the mobile fold.
2. **Write for Scannability — Fail:** Card #1 (`line 155`, 180 words with SHA-256 hex inline) is ~4.5× longer than Cards #2–#5 (`34–42` words each), and `line 226` (`Privacy, CLI & Verification Trust`) packs 115 words into one cell.
3. **Use Plain, Everyday Language — Needs Work:** Inline SHA-256 hex, `Get-AuthenticodeSignature`, and `certutil` inside Card #1 (`line 155`) overwhelm non-technical Avast switchers.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 125`) is passive and stale (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Repeats `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` 4 times (`lines 120, 134, 155, 221`) and repeats `"Win11 standby/compressed memory... instead of placebo RAM boosters"` 4 times (`lines 134, 155, 211, 247`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Card #1 lacks an inline download CTA; hero lacks flat-renewal / no-price-hike reassurance against Avast's `~$32.99` -> `~$65.99` renewal trap.
7. **Eliminate Redundancy — Fail:** Four verbatim repetitions each of quarantine budget details, Win11 standby memory explanation, UWP/Appx uninstaller phrasing, and CLI install lists (`lines 120, 155, 226`).

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Fail** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Needs Work** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Pass** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero legacy `glass-nav` or forbidden emojis (`SEO-07`).
- Card #1 (`line 155`) is disproportionately huge vs Cards #2–#5 (`180` words vs `~38` words); `0` `<img>` screenshots; unconstrained `.ed-prose p` width (`sweepr-editorial.css:329`).

### What to Delete / Cut (`alternatives-avast-cleanup`)
1. **Cut the `14-Day Refund Policy` button (`server/public/alternatives/avast-cleanup.html:125`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut 3 of the 4 repeated `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 120, 134, 155`)** — Keep full spec once in `line 221`.
3. **Cut duplicate `"Win11 native standby/compressed memory... instead of placebo RAM boosters"` clauses from `lines 134, 155, 211`** — Keep clearly in the dedicated essay (`line 247`).
4. **Cut inline SHA-256 hex & `Get-AuthenticodeSignature` commands from Card #1 (`line 155`) & table (`line 226`)** — Move into a `<details>` verification block.

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 121-126`):** 4 hero buttons compete above the fold.
2. **Chunking & Cognitive Load (`lines 120, 155, 226`):** 168-word Quick Verdict + 180-word Card #1 overload scanning.
3. **Fitts's Law (`lines 102-108, 122, 155`):** Same shared header/breadcrumb/inline-link tap targets (`<44px`) as all measured Editorial Shell pages; Card #1 has no local download CTA; Quick Verdict pushes `line 122` below mobile fold.
4. **Law of Similarity (`lines 150-188`):** Card #1's 180-word density breaks rhythm with Cards #2–#5.
5. **Information Scent (`lines 195-240`):** Table compares only SWEEPR vs Avast instead of summarizing all 5 alternatives.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=alt_avast_cleanup` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 122-123`). Fails to feature **Solo Annual (`£29.99/yr`)** — cheaper than Avast's intro `$32.99`!
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 35`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 125` (`14-Day Refund Policy`) and `line 236` (`14-day refund`) are stale (`DISC-01`).
  - `line 236` and inline JS (`lines 312-314`) + `app.ts:1086` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema (`SEO-08`):** `line 30` `ItemList` matches the 5 `<h3 class="ed-h3">` titles; `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/alternatives/avast-cleanup.html:116` | `Replacing Avast Cleanup Premium means ditching Chromium-heavy background agents (avastUI.exe, AvastSvc.exe), renewal price hikes, and tray popups. Here are five genuinely clean Windows 11 alternatives.` | `Replacing Avast Cleanup Premium means ditching 750 MB to 1 GB installs, AvastSvc.exe background agents, and year-two price hikes. Compare five popup-free Windows 11 alternatives.` | Contrasted AvastSrv.exe bloat and year-two hikes cleanly without em-dashes. | None |
| `server/public/alternatives/avast-cleanup.html:120` | `Avast Cleanup Premium (Gen Digital) packs a ~45–60 MB offline package (750 MB–1 GB disk footprint), persistent Sleep Mode services, registry scare-counters, and sharp year-two auto-renewal jumps (~$32.99 yr 1 to ~$65.99/yr for 1 PC). SWEEPR Cleaner is the cleanest replacement at 6.76 MB (7,085,912 B) in native Rust with on-demand scans (optional lightweight tray / scheduled cleaning), Zero-Telemetry / Offline Mode (telemetry_enabled: false default) + docs/public-rules-catalog.json, 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) (Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine), CLI installs (winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, brew install --cask sweepr-cleaner), and 5-device coverage across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta). For free native or open-source options, pair Microsoft PC Manager, BleachBit, Wise Disk Cleaner, or BCUninstaller.` | `<ul><li><strong>Best Popup-Free Replacement:</strong> <strong>SWEEPR Cleaner</strong> (6.76 MB native Rust) runs on-demand in <strong>Zero-Telemetry / Offline Mode</strong> with <strong>SWEEPR Free</strong> unlimited Temp &amp; Browser cleaning, <strong>7-Day Undo Quarantine</strong>, flat renewal pricing, and 5-device coverage.</li><li><strong>Best $0 Alternatives:</strong> Choose <strong>Microsoft PC Manager</strong>, <strong>BleachBit</strong>, <strong>Wise Disk Cleaner</strong>, or <strong>BCUninstaller</strong> for zero-ad basic maintenance.</li></ul>` | Condensed 168-word verdict into two scannable bullets with flat-renewal differentiation. | None |
| `server/public/alternatives/avast-cleanup.html:125` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; No year-2 price spike &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/alternatives/avast-cleanup.html:155` | `Built in native Rust + Tauri v2 (6.76 MB / 7,085,912 B), SWEEPR runs on demand... [180 words with SHA-256 hex & CLI commands]` | `A <strong>6.76 MB</strong> native Rust cleaner running on-demand in <strong>Zero-Telemetry / Offline Mode</strong>, with no registry scare-counters or <code class="ed-code">AvastSvc.exe</code> overhead. Targets 10 to 60 GB in <a href="/clean/folder/windows-11-24h2-update-cache-8gb-bug">Win11 24H2 updates</a>, <a href="/clean/app/nvidia-dxcache">NVIDIA DXCache</a>, and <a href="/clean/app/steam-depotcache">Steam depotcache</a>, plus batch UWP uninstall, SHA-256 duplicates, and <strong>7-Day Undo Quarantine</strong> across 5 devices. <a href="/vs/avast-cleanup">Read SWEEPR vs Avast Cleanup &rarr;</a>` | Replaced em-dash in Card #1 with standard punctuation and trimmed word count to ~65 words. | Preserves `SEO-08` `ItemList` `<h3>` (`line 152`) |
| `server/public/alternatives/avast-cleanup.html:236` | `<a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine (<a href="/refund" ...>14-day refund</a>)` | `<a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Corrected Solo label from (1 PC) to (1 device) and added Lifetime v1.x and 30-day guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1086` update |
| `server/public/alternatives/avast-cleanup.html:195` (5-Alternative Matrix header) | `(Missing: Side-by-Side table compares only SWEEPR vs Avast Cleanup, omitting alternatives #2-#5)` | `<thead><tr><th>Tool</th><th>Free Tier</th><th>Key Strength</th><th>Undo Rollback</th><th>Platforms</th><th>Starting Price</th></tr></thead>` | Added 5-alternative quick matrix header covering SWEEPR, PC Manager, BleachBit, Wise Disk Cleaner, and BCUninstaller. | None (`SEO-08` `ItemList` aligned) |
| `server/public/alternatives/avast-cleanup.html:248` (Missing PAA FAQ block) | `(Missing: no Avast Cleanup alternatives PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Which Avast Cleanup alternative avoids tray popups and renewal price jumps?</summary><p>SWEEPR Cleaner (6.76 MB) runs on-demand with zero tray ads and flat renewal pricing, while Microsoft PC Manager, BleachBit, and BCUninstaller offer $0 single-purpose cleanup.</p></details><details><summary>Is SWEEPR Solo cheaper than Avast Cleanup's renewal rate?</summary><p>Yes. SWEEPR Solo covers 1 device at a flat £29.99/yr ($39.99/yr) with zero year-two price jumps, backed by our 30-day money-back guarantee (14-day Monthly).</p></details></section>` | Added Avast alternatives PAA FAQ addressing tray popups and flat Solo renewal pricing. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/alternatives/avast-cleanup.html:125, 236, 312-314` & `server/src/app.ts:1086` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and add **Solo Annual (`£29.99/yr`)** + **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/alternatives/avast-cleanup.html:118-127` — **Pillars B & D / Mobile Fold** (`Effort: Medium`, `Impact: High`): Condense 168-word Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` clears `y=844` on mobile.
- **[P1]** `server/public/alternatives/avast-cleanup.html:155, 226` — **Pillars B & C / Card Parity & Verification Drawer** (`Effort: Medium`, `Impact: Medium`): Trim Card #1 from 180 words to ~65 words + inline download CTA, and move SHA-256 hex + CLI snippets into `<details>`.
- **[P2]** `server/public/alternatives/avast-cleanup.html:30, 195-240` — **Pillars A, C, E / 5-Tool Matrix & Schema** (`Effort: Medium`, `Impact: Medium`): Add 5-tool matrix rows, `/screenshot.png`, FAQ (`FAQPage`), and `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
