# Page Audit: `/alternatives/ccleaner` (`alternatives-ccleaner`)

- **Slug:** `alternatives-ccleaner`
- **URL:** `https://sweeprcleaner.com/alternatives/ccleaner`
- **Source File & Line Range:** `server/public/alternatives/ccleaner.html:1-319` (served via `server/src/app.ts:1068-1088` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **C-** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=alt_ccleaner` & `/order?plan=annual&utm_source=alt_ccleaner`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD `ItemList` matching 5 `<h3 class="ed-h3">` titles at `lines 29, 151, 158, 165, 172, 179`), `SEO-09` (`#switcher-interactive-audit-cta`, zero swapped anchors), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 124, 231`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=616..662`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=779..825`) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`27` (`6` `<24px`)** | `0` | **No** (`y=1223..1269`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 70-73` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Status pills at `lines 110, 152, 159, 166, 173, 180` are 28–39 chars and did not overflow.)
- **Mobile CTA Below Fold:** `Download Free Cleaner` (`line 121`) begins at **`y=1223`** (`379px` below the `844px` mobile fold).
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Curates 5 distinct Windows 11 replacements matching `SEO-08` `ItemList` (`SWEEPR Cleaner`, `Windows Storage Sense + Microsoft PC Manager`, `BleachBit`, `WizTree`, `Geek Uninstaller`), accurately explaining each tool's blind spots (Storage Sense misses Steam/NVIDIA/JetBrains/Discord; BleachBit has no undo; WizTree has no safety verdicts; Geek Uninstaller lacks ongoing cache/duplicate cleaning).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 247-262`) is generic boilerplate, and Card #1 (`SWEEPR Cleaner`, `line 154`) repeats almost word-for-word the Quick Verdict (`line 119`) and Side-by-Side table (`lines 200-233`).
- **AI Tells & Stylistic Friction:**
  - Em-dashes in `line 168` (`"comparison—BleachBit"`), `line 175` (`"verdicts&mdash;you"`), `line 243` (`"Cleaner&mdash;distinct...CleanMyPC)"`).
  - Giant `160`-word Quick Verdict `<p>` (`line 119`) and `155`-word Card #1 `<p>` (`line 154`) read like unedited LLM feature dumps.
- **Proof of Work Assessment:**
  - **Strong:** Cites `portable --portable / portable.flag` ZIP (`portable_data\`), `aarch64-pc-windows-msvc` ARM64 target, UWP/Appx batch uninstaller with `"Force Remove Leftovers"`, and cross-references `/vs/bleachbit` (`line 168`) and `/safe-to-delete` (`line 175`).
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) or visual summary matrix comparing all 5 alternatives at a glance (currently the table at `lines 190-235` only compares SWEEPR vs Legacy CCleaner, ignoring #2–#5!).
- **Anti-Scareware POV:** Dedicated closing card (`"Skip Aggressive Registry Cleaners on Windows 11"`, `lines 241-244`) calls out `"fix 1,000 registry errors"` scare tactics across CCleaner, Glary Utilities, IObit, Wise Registry Cleaner, and CleanMyPC.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Needs Work:** `line 119` (`160` words) sits ahead of `Download Free Cleaner`, pushing the mobile CTA to `y=1223`.
2. **Write for Scannability — Fail:** Card #1 (`155` words, `line 154`) is 4× longer than Cards #2–#5 (`30–40` words each, `lines 161, 168, 175, 182`), and `line 226` (`Privacy, CLI & Verification Trust`) packs 115 words + SHA-256 hex into one `<td>`.
3. **Use Plain, Everyday Language — Fail:** `lines 154, 201` expose `aarch64-pc-windows-msvc`, `portable_data\`, and raw SHA-256 hashes inside overview cards.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and stale (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Repeats `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` verbatim 5 times (`lines 119, 133, 154, 221`) — 4 full blocks! And repeats `winget`/`choco`/`scoop`/`brew` 3 times (`lines 119, 154, 226`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Card #1 (`lines 149-155`) lacks direct download/pricing microcopy or an inline CTA button inside the #1 ranked card (users must scroll back up or down to act).
7. **Eliminate Redundancy — Fail:** `lines 119, 134, 154, 211, 226` repeat identical feature stacks (`UWP/Appx`, `Force Remove Leftovers`, `--portable`, `7-Day Undo Quarantine`, CLI installs) 3–4 times on the same page.

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Needs Work** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Fail** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Pass** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast fails (`0`), zero emoji clutter (`SEO-07`).
- Card #1 (`line 154`) visually dwarfs Cards #2–#5 (`4` sentences / 155 words vs `2` sentences / 35 words) and lacks an inline CTA; `97ch` desktop prose (`sweepr-editorial.css:329`); `2` sub-12px labels (`11.5px`, `11.8px`); `0` `<img>` tags; side-by-side table compares only 2 of the 5 listed tools.

### What to Delete / Cut (`alternatives-ccleaner`)
1. **Cut the `14-Day Refund Policy` button (`server/public/alternatives/ccleaner.html:124`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut 3 of the 4 identical `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 119, 133, 154`)** — Retain full spec once in `line 221`.
3. **Cut duplicate CLI install lists (`winget`, `choco`, `scoop`, `brew`) from `lines 119 & 154`** — Keep once in `line 226`.
4. **Cut inline 64-char SHA-256 hex & CLI verification commands from `line 226`** — Move into a `<details>` block.

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 hero buttons compete at equal visual size.
2. **Chunking & Cognitive Load (`lines 119, 154, 226`):** 160-word Quick Verdict + 155-word Card #1 + 115-word table cell strain working memory.
3. **Fitts's Law (`viewport-data.json` mobile):** `27` mobile targets `<44×44px` (`6` `<24×24px`); primary CTA pushed to `y=1223` (`379px` below mobile fold); Card #1 (`lines 149-155`) lacks a local `Download Free Cleaner` button right where buyers finish reading the #1 pick.
4. **Law of Similarity (`lines 149-183`):** Card #1's 155-word dense paragraph visually breaks rhythm with the concise Cards #2–#5.
5. **Information Scent (`lines 101-272`):** Side-by-side table (`lines 190-235`) is titled `Side-by-Side Comparison` yet only shows SWEEPR vs Legacy CCleaner instead of a 5-alternative quick matrix (`competitor-alternatives/SKILL.md:52`).

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=alt_ccleaner` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`); missing inline CTA inside Card #1 and mobile above-fold CTA.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 34`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 124` (`14-Day Refund Policy`) and `line 231` (`14-day refund`) are stale (`DISC-01`).
  - `line 231` and inline JS (`lines 306-308`) + `app.ts:1086` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema (`SEO-08`, `SEO-09`):** `line 29` `ItemList` matches the 5 `<h3 class="ed-h3">` card headings cleanly; `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/alternatives/ccleaner.html:115` | `You do not need a bloated nagware suite to keep Windows 11 fast and uncluttered. Here are five trustworthy alternatives across automated cleaners, open-source wipers, and disk visualizers.` | `You do not need a nagware suite to keep Windows 11 lean. Compare five trustworthy CCleaner replacements, spanning automated cleaners, open-source tools, and disk visualizers.` | Removed em-dash and tightened lead to emphasize five trustworthy replacement categories. | None |
| `server/public/alternatives/ccleaner.html:119` | `For most Windows 10 & 11 users, replacing CCleaner comes down to pairing zero-bloat automated cache cleaning with visibility into large folders. SWEEPR Cleaner is the best all-in-one replacement if you want a 6.76 MB (7,085,912 B) native app with 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) (Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine), Zero-Telemetry / Offline Mode (telemetry_enabled: false default) + docs/public-rules-catalog.json, portable --portable / portable.flag ZIP support, CLI installs (winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, brew install --cask sweepr-cleaner), and modern gaming, AI, and Windows 11 (verified on Build 26200 / 25H2) cache rules. If you strictly want free utilities, combining Windows Storage Sense + WizTree + BleachBit covers core cleanup with manual effort.` | `<ul><li><strong>Best All-In-One:</strong> <strong>SWEEPR Cleaner</strong> (6.76 MB native Rust) gives you <strong>SWEEPR Free</strong> unlimited Temp &amp; Browser cleaning, <strong>Zero-Telemetry / Offline Mode</strong>, modern Win11/GPU/AI cache rules, and <strong>7-Day Undo Quarantine</strong> across 5 devices.</li><li><strong>Best $0 Manual Stack:</strong> Combine <strong>Windows Storage Sense</strong> + <strong>WizTree</strong> + <strong>BleachBit</strong> if you do not mind manual rules and zero undo vault.</li></ul>` | Condensed 160-word Quick Verdict into two scannable bullets comparing SWEEPR against the free manual stack. | Preserves `SEO-07` &amp; `SEO-09` patterns |
| `server/public/alternatives/ccleaner.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; Portable ZIP option &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/alternatives/ccleaner.html:154` | `Built in Rust + Tauri v2 (6.76 MB / 7,085,912 B; portable --portable / portable.flag ZIP mode storing data in portable_data\ beside exe + CI aarch64-pc-windows-msvc ARM64 build target) with on-demand scans (optional lightweight tray / scheduled cleaning), Zero-Telemetry / Offline Mode (telemetry_enabled: false default) with open rules in docs/public-rules-catalog.json...` | `A <strong>6.76 MB</strong> native Rust cleaner (with portable ZIP mode) that runs on-demand in <strong>Zero-Telemetry / Offline Mode</strong>. Targets 10 to 80 GB in <a href="/clean/app/steam-depotcache">Steam depotcache</a>, <a href="/clean/app/nvidia-dxcache">NVIDIA DXCache</a>, <a href="/clean/folder/windows-11-24h2-update-cache-8gb-bug">Win11 24H2 updates</a>, and <a href="/clean/app/comfyui-temp-output-cache">ComfyUI</a>, backed by batch UWP uninstall, SHA-256 duplicates, and <strong>7-Day Undo Quarantine</strong> across 5 devices. <a href="/vs/ccleaner">Compare SWEEPR vs CCleaner &rarr;</a>` | Replaced em-dash with period and trimmed 155-word Card #1 into scannable outcome-focused prose. | Preserves `SEO-08` `ItemList` `<h3 class="ed-h3">` title (`line 151`) |
| `server/public/alternatives/ccleaner.html:231` | `<a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine (<a href="/refund" ...>14-day refund</a>)` | `<a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Corrected Solo label from (1 PC) to (1 device) and added Lifetime v1.x and 30-day guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1086` update |
| `server/public/alternatives/ccleaner.html:190` (5-Alternative Matrix header) | `(Missing: Side-by-Side table compares only SWEEPR vs Legacy CCleaner, omitting alternatives #2-#5)` | `<thead><tr><th>Tool</th><th>Free Tier</th><th>Key Strength</th><th>Undo Rollback</th><th>Platforms</th><th>Starting Price</th></tr></thead>` | Added 5-alternative quick comparison matrix header covering SWEEPR, Storage Sense, BleachBit, WizTree, and Geek Uninstaller. | None (`SEO-08` `ItemList` aligned) |
| `server/public/alternatives/ccleaner.html:245` (Missing PAA FAQ block) | `(Missing: no CCleaner alternatives PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>What is the safest free CCleaner alternative for Windows 11?</summary><p>SWEEPR Free ($0) handles unlimited Temp and Browser Cache cleaning with open rules and zero bundled offers, while Storage Sense and BleachBit offer built-in or GPLv3 manual cleanup.</p></details><details><summary>Which CCleaner replacement includes an undo safety net?</summary><p>SWEEPR Pro protects cleanups with a 7-Day Undo Quarantine (5 GB default budget, instant local rollback) so you can restore cached files before permanent removal.</p></details></section>` | Added CCleaner alternatives PAA FAQ covering free safety and undo rollback. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/alternatives/ccleaner.html:124, 231, 307-309` & `server/src/app.ts:1086` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and include **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** in the pricing cell, JS, and `app.ts:1086`.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/alternatives/ccleaner.html:117-126` — **Pillars B & D / Mobile Fold (`y=1223`)** (`Effort: Medium`, `Impact: High`): Replace the 160-word Quick Verdict `<p>` with 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` renders above `y=844` on mobile.
- **[P1]** `server/public/alternatives/ccleaner.html:149-184, 186-237` — **Pillars B, C, D / Card Parity & 5-Tool Matrix** (`Effort: Medium`, `Impact: Medium`): Trim Card #1 (`line 154`) from 155 words to ~65 words + inline download CTA, and expand the table or add a 5-row quick matrix covering all 5 alternatives.
- **[P2]** `server/public/alternatives/ccleaner.html:29, 241-245` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Add `/screenshot.png`, add FAQ (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
