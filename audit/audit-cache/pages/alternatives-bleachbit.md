# Page Audit: `/alternatives/bleachbit` (`alternatives-bleachbit`)

- **Slug:** `alternatives-bleachbit`
- **URL:** `https://sweeprcleaner.com/alternatives/bleachbit`
- **Source File & Line Range:** `server/public/alternatives/bleachbit.html:1-319` (served via `server/src/app.ts:1068-1088` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B** | Pillar B: **D** | Pillar C: **C** | Pillar D: **D** | Pillar E: **C**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=alt_bleachbit`, `/download?platform=linux` at `lines 141, 155, 226, 242`, & `/order?plan=annual&utm_source=alt_bleachbit`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD `ItemList` matching 5 `<h3 class="ed-h3">` titles at `lines 30, 152, 160, 168, 176, 184`), `SEO-09` (`#switcher-interactive-audit-cta`), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (**Resolved** on this page: `lines 125, 231` already show `30-Day Annual, 14-Day Monthly Refund`), `DISC-02` (**Fails** — omits Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=722..768`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=805..851`) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`32` (`11` `<24px`)** | `0` | **No** (`y=1478..1524`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 71-74` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile. (Status pills at `lines 111, 153, 161, 169, 177, 185` are 28–41 chars and did not overflow.)
- **Mobile CTA Below Fold & Highest Tap-Target Failure Count in Batch:** `Download Free Cleaner` (`line 122`) sits at **`y=1478`** (`634px` below mobile fold). Has **`32`** mobile tap targets `<44×44px` (`11` `<24×24px`, including `/download?platform=linux` inline links at `19px` height) — highest in Batch 3!
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Curates 5 genuinely ad-free/non-scareware BleachBit alternatives (`SWEEPR Cleaner`, `Windows Storage Sense + Microsoft PC Manager`, `PrivaZer`, `WizTree`, `Bulk Crap Uninstaller (BCUninstaller)`), accurately crediting PrivaZer's MFT/USN Journal & SSD/HDD-aware overwriting (`line 171`) and BCUninstaller's Apache 2.0 FOSS status (`lines 185-187`), while framing why people leave BleachBit (open SQLite browser DB corruption, no undo vault, missing Win11/AI/GPU rules).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 246-261`) is identical boilerplate (`"Audit Your Suspicious Windows Folders Online First"`), and Card #1 (`line 155`, **236 words!**) is an unreadable text wall.
- **AI Tells & Stylistic Friction:**
  - Em-dashes (`line 116` `"daemons—but"`, `line 120` `"bloatware—they"`, `line 179` `"only—validate"`, `line 242` `"Cache—and...edits)—gives"`).
  - Extreme text-wall bloat: `190`-word Quick Verdict (`line 120`) + **`236`-word** Card #1 paragraph (`line 155`).
- **Proof of Work Assessment:**
  - **Strong:** Cites `access_mode(0)` process-lock checks, `DiskKind::HDD` NVMe SSD protection, `thumbcache_*.db` / `Recent\*.lnk`, headless CLI flags, `custom_rules.json`, and honest Linux runtime note (`"no hosted PPA or official distro repository yet (and physical Linux/SteamOS runtime verification remains checklist-documented)"`, `line 242`).
  - **Missing:** Zero UI screenshots (`0` `<img>` tags); `Side-by-Side Comparison` (`lines 195-235`) compares only SWEEPR vs BleachBit, ignoring PrivaZer/WizTree/BCUninstaller.
- **Anti-Scareware POV:** Strong peer-to-peer respect for ad-free FOSS utilities (`"none of the noisy adware suites"`, `lines 116, 120, 179, 187`).

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Fail:** `line 120` (`190` words) pushes `Download Free Cleaner` to `y=1478` on mobile (`634px` below fold).
2. **Write for Scannability — Fail:** Card #1 (`line 155`, **236 words** with 18 inline `<code>` tags!) towers awkwardly over Cards #2–#5 (`30–40` words each), and `line 221` packs 115 words + SHA-256 hex into one `<td>`.
3. **Use Plain, Everyday Language — Fail:** `lines 120, 155, 216` expose `DiskKind::HDD`, `aarch64-pc-windows-msvc`, `portable_data\`, and `thumbcache_*.db` without leading with user safety outcomes.
4. **Prioritize Action-Oriented Labels — Needs Work:** `30-Day Annual, 14-Day Monthly Refund` button (`line 125`) is a passive policy label in the hero CTA row.
5. **Practice Progressive Disclosure — Fail:** Repeats `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` 4 times (`lines 120, 133, 155, 211, 242` — actually **5 times**!), repeats CLI flags (`--scan --clean --dry-run --json --category`) 4 times (`lines 120, 134, 155, 216`), and repeats the Linux PPA caveat 3 times (`lines 141, 226, 242`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Card #1 (`lines 150-156`) has no inline download button; hero CTAs lack `$0 Free Tier` microcopy against `$0` BleachBit.
7. **Eliminate Redundancy — Fail:** Extreme 4–5× verbatim duplication across Quick Verdict, When to Choose, Card #1, Table, and Closing Essay.

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Fail** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Fail** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Pass** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast fails (`0`), zero emoji clutter (`SEO-07`).
- Card #1 (`line 155`, 236 words) is ~6× larger than Cards #2–#5; `97ch` desktop prose (`sweepr-editorial.css:329`); `2` sub-12px labels (`11.5px`, `11.8px`); `0` `<img>` screenshots.

### What to Delete / Cut (`alternatives-bleachbit`)
1. **Cut the `30-Day Annual, 14-Day Monthly Refund` button (`server/public/alternatives/bleachbit.html:125`)** from hero `.ed-actions` — Keep `/refund` linked in `line 231` and microcopy.
2. **Cut 4 of the 5 verbatim `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` parentheticals (`lines 120, 133, 155, 242`)** — Retain full spec once in `line 211`.
3. **Cut 3 of the 4 repeated CLI flag lists (`lines 120, 134, 155`)** — Keep once in `line 216`.
4. **Cut 2 of the 3 repeated `"no hosted PPA or official distro repository yet"` qualifiers (`lines 141, 226`)** — Keep once in `line 242` or `line 141`.
5. **Cut inline SHA-256 hex & `Certutil` snippets from `line 155` & `line 221`** — Move into a collapsible `<details>` verification block.

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 121-126`):** 4 hero buttons compete above the table.
2. **Chunking, Cognitive Load & Working Memory (`lines 120, 155, 221`):** 190-word Quick Verdict + 236-word Card #1 (18 `<code>` chips) severely overload working memory.
3. **Fitts's Law (`viewport-data.json` mobile):** **`32`** mobile tap targets `<44×44px` (`11` `<24×24px` — worst in Batch 3!) and primary CTA pushed to `y=1478` (`634px` below mobile fold).
4. **Law of Similarity (`lines 150-188`):** Card #1 breaks visual rhythm with Cards #2–#5.
5. **Pareto Principle (`lines 120-242`):** ~75% repeated disclaimers vs 25% actionable comparison across the 5 alternatives.
6. **Information Scent (`lines 195-235`):** Table only compares SWEEPR vs BleachBit rather than all 5 listed alternatives.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `SEO-04` `rel="nofollow"` on all `/download?platform=linux` & `/download?utm_source=alt_bleachbit` links (`lines 122, 141, 155, 226, 242`). Severely hampered on mobile by `y=1478` CTA and omission of Lifetime v1.x (`£79.99`) against `$0` open-source options.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 35`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - **`DISC-01` (PASS):** `lines 125, 231` already reflect `30-Day Annual, 14-Day Monthly Refund` / `30-day annual, 14-day monthly refund`.
  - **`DISC-02` (FAIL):** `line 231` and inline JS (`lines 307-309`) + `app.ts:1086` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)**.
- **Schema (`SEO-08`):** `line 30` `ItemList` matches the 5 `<h3 class="ed-h3">` card titles; `SoftwareApplication` includes `Linux` (`line 30`), but omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/alternatives/bleachbit.html:116` | `BleachBit (GPLv3 by Andrew Ziem) has zero ads and zero background daemons—but its dated GTK3 checkboxes offer no 7-Day Undo Quarantine and no active-process lock guardrails. Here are five safer, ad-free alternatives.` | `BleachBit (GPLv3) has zero ads or background daemons, yet its permanent checkboxes offer no undo vault or open-app lock checks. Compare five safer, ad-free alternatives.` | Removed em-dash and framed BleachBit's missing undo vault and open-app lock checks cleanly. | None |
| `server/public/alternatives/bleachbit.html:120` | `Users rarely leave BleachBit because of bloatware—they leave after accidentally corrupting an open SQLite browser database, wiping saved sessions, or hitting the limits of manual winapp2.ini rules on modern Windows 11 bloat. SWEEPR Cleaner (6.76 MB / 7,085,912 B) runs on-demand with optional lightweight tray / scheduled cleaning in Zero-Telemetry / Offline Mode (telemetry_enabled: false default) + docs/public-rules-catalog.json, adds active process-lock guardrails, headless CLI (--scan, --clean, --dry-run, --json, --category) + path-validated custom_rules.json import, NVMe SSD wear-leveling protection (optional HDD-only DiskKind::HDD zeroing) + thumbcache_*.db / Recent\*.lnk trace cleanup, a 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) (Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine), CLI installs (winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, brew install --cask sweepr-cleaner), and built-in rules for Windows 11 (verified on Build 26200 / 25H2) updates, DXCache, and Steam depots. Free alternatives like Windows Storage Sense, PrivaZer, WizTree, and BCUninstaller avoid noisy adware suites too.` | `<ul><li><strong>Best Guided Replacement:</strong> <strong>SWEEPR Cleaner</strong> (6.76 MB native Rust) adds open-app lock checks, NVMe SSD protection, <strong>Zero-Telemetry / Offline Mode</strong>, <strong>SWEEPR Free</strong> unlimited Temp &amp; Browser cleaning, headless CLI, and <strong>7-Day Undo Quarantine</strong> across 5 devices.</li><li><strong>Best $0 Alternatives:</strong> Pair <strong>Windows Storage Sense</strong>, <strong>PrivaZer</strong>, <strong>WizTree</strong>, or <strong>BCUninstaller</strong> for ad-free manual control.</li></ul>` | Condensed 190-word verdict into two scannable bullets contrasting SWEEPR against free tools. | None |
| `server/public/alternatives/bleachbit.html:125` | `<a href="/refund" class="ed-btn-secondary btn-press">30-Day Annual, 14-Day Monthly Refund</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; Portable ZIP &amp; Linux .deb/.rpm/.AppImage &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction and added missing 6-Month and 14-day Monthly terms. | Preserves `DISC-01` fix |
| `server/public/alternatives/bleachbit.html:155` | `6.76 MB (7,085,912 B) native Rust + Tauri v2 utility (portable --portable / portable.flag ZIP storing data in portable_data\ beside exe + CI aarch64-pc-windows-msvc ARM64 build target)... [236 words]` | `A <strong>6.76 MB</strong> native Rust cleaner (with portable ZIP mode &amp; Linux <code class="ed-code">.deb</code>/<code class="ed-code">.rpm</code>/<code class="ed-code">.AppImage</code> builds via <a href="/download?platform=linux" rel="nofollow">/download?platform=linux</a>) running in <strong>Zero-Telemetry / Offline Mode</strong>. Adds open-app lock checks, NVMe SSD wear-leveling protection, headless CLI + <code class="ed-code">custom_rules.json</code>, batch UWP uninstall, SHA-256 duplicates, and <strong>7-Day Undo Quarantine</strong> across <a href="/clean/app/nvidia-dxcache">NVIDIA DXCache</a> and <a href="/clean/app/steam-depotcache">Steam depotcache</a>. <a href="/vs/bleachbit">Read SWEEPR vs BleachBit &rarr;</a>` | Trimmed 236-word Card #1 into ~70 words while preserving rel="nofollow" on parameterized Linux download link. | Preserves `SEO-04` (`rel="nofollow"` on `/download?platform=linux`) &amp; `SEO-08` `ItemList` `<h3>` |
| `server/public/alternatives/bleachbit.html:231` | `<a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine (<a href="/refund" ...>30-day annual, 14-day monthly refund</a>)` | `<a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Corrected Solo label from (1 PC) to (1 device) for Windows/Mac/Linux accuracy. | Fixes `DISC-02`; aligns `DISC-01` |
| `server/public/alternatives/bleachbit.html:195` (5-Alternative Matrix header) | `(Missing: Side-by-Side table compares only SWEEPR vs BleachBit, omitting alternatives #2-#5)` | `<thead><tr><th>Tool</th><th>Free Tier</th><th>Key Strength</th><th>Undo Rollback</th><th>Platforms</th><th>Starting Price</th></tr></thead>` | Added 5-alternative quick matrix header covering SWEEPR, Storage Sense, PrivaZer, WizTree, and BCUninstaller. | None (`SEO-08` `ItemList` aligned) |
| `server/public/alternatives/bleachbit.html:244` (Missing PAA FAQ block) | `(Missing: no BleachBit alternatives PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Which BleachBit alternative includes an undo safety net?</summary><p>SWEEPR Pro protects file cleanups with 7-Day Undo Quarantine (5 GB default budget, instant local rollback) and skips files locked by running browsers so SQLite databases stay intact.</p></details><details><summary>Is there a one-time license option for privacy-focused users?</summary><p>Yes. SWEEPR offers a one-time Lifetime v1.x license (£79.99 / $99.99 for 5 devices) alongside SWEEPR Free ($0), Solo (1 device), Annual, 6-Month, and Monthly plans.</p></details></section>` | Added BleachBit alternatives PAA FAQ covering rollback safety and Lifetime v1.x licensing. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/alternatives/bleachbit.html:231, 307-309` & `server/src/app.ts:1086` — **Pillar E / Pricing Parity (`DISC-02`)** (`Effort: Low`, `Impact: High`): Add **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** to pricing cell, JS, and `app.ts:1086`.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/alternatives/bleachbit.html:118-127` — **Pillars B & D / Mobile Fold (`y=1478`)** (`Effort: Medium`, `Impact: High`): Condense 190-word Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` renders above `y=844` on mobile.
- **[P1]** `server/public/alternatives/bleachbit.html:155, 221` — **Pillars B, C, D / Card Parity & Tap Targets** (`Effort: Medium`, `Impact: Medium`): Trim Card #1 from 236 words to ~70 words, deduplicate 5× repeated quarantine/CLI lists, and add `padding`/touch spacing around inline links to reduce `32` tap-target failures `<44px`.
- **[P2]** `server/public/alternatives/bleachbit.html:30, 195-235` — **Pillars A, C, E / 5-Tool Matrix & Schema** (`Effort: Medium`, `Impact: Medium`): Add 5-alternative comparison rows, `/screenshot.png`, FAQ (`FAQPage`), and `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
