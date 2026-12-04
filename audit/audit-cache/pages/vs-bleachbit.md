# Page Audit: `/vs/bleachbit` (`vs-bleachbit`)

- **Slug:** `vs-bleachbit`
- **URL:** `https://sweeprcleaner.com/vs/bleachbit`
- **Source File & Line Range:** `server/public/vs/bleachbit.html:1-291` (served via `server/src/app.ts:1047-1067` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B** | Pillar B: **D** | Pillar C: **C** | Pillar D: **D** | Pillar E: **C**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=vs_bleachbit`, `/download?platform=linux` at `lines 119, 140, 198, 215`, & `/order?plan=annual&utm_source=vs_bleachbit`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD), `SEO-09` (`#switcher-interactive-audit-cta`, zero swapped anchors), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (**Resolved** on this page: `lines 124, 203` already show `30-Day Annual, 14-Day Monthly Refund`), `DISC-02` (**Fails** — still omits Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Source: `.audit-cache/viewport-data.json`*

| Viewport | Overflow | Max Prose Line Length | Min Font / `<12px` | Mobile Tap `<44px` (`<24px`) | Contrast Fails | Primary CTA Above Fold |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Desktop (`1440×900`)** | `0px` (`docScrollWidth: 1425`) | **`97ch`** (`998px`, `p`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=669..715`) |
| **Tablet (`768×1024`)** | `0px` (`docScrollWidth: 753`) | `65ch` (`668px`) | `11.5px` (`2` nodes) | N/A | `0` | **Yes** (`y=837..883` partial) |
| **Mobile (`390×844`)** | **`+18px`** (`bodyScrollWidth: 408`) | `31ch` (`319px`) | `11.5px` (`2` nodes) | **`28` (`7` `<24px`)** | `0` | **No** (`y=1578..1624`) |

- **Systemic `+18px` Mobile Header Overflow (`lines 70-73` + `sweepr-editorial.css:174-255`):** `div.header-controls` and `#siteMobileMenuBtn` extend to `right: 408px` on `390px` mobile.
- **Severe Mobile Fold Push:** At `219` words (`line 119`), `vs/bleachbit` has the second-longest Quick Verdict paragraph of all 20 pages, pushing `Download Free Cleaner` (`line 121`) down to **`y=1578`** on mobile (`734px` below the `844px` fold!) and partially clipping the bottom of the tablet fold (`y=837..883`).
- **Desktop Line Length:** `97ch` (`998px`) on `1440px` (`sweepr-editorial.css:329`).

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** One of the strongest competitor-specific pages in the batch. Explicitly credits Andrew Ziem's GPLv3 license, zero corporate/Gen Digital ties, `shred` free-space wiping, headless `--clean` CLI, `winapp2.ini` community rules, Python + GTK3 (`PyGObject`) stack, and native Linux distro packages (`RPM`/`DEB`), while explaining where SWEEPR differentiates (SSD wear-leveling protection via `DiskKind::HDD`, `access_mode(0)` process-lock checks so running browsers don't suffer SQLite corruption, and `7-Day Undo Quarantine`).
  - **Fail:** Hero lead (`line 115`, `"Here is an honest look at when BleachBit is plenty—and where SWEEPR Cleaner adds crucial safety"`) and `#switcher-interactive-audit-cta` (`lines 219-234`, `"Audit Your Suspicious Windows Folders Online First"`) use generic cross-page templates (even though BleachBit users are disproportionately Linux & cross-OS CLI users!).
- **AI Tells & Stylistic Friction:**
  - Em-dash in lead (`line 115`: `"plenty—and"`).
  - Run-on 219-word Quick Verdict sentence structure (`line 119`) and 147-word body prose paragraph (`line 215`).
- **Proof of Work Assessment:**
  - **Strong:** Cites `access_mode(0).share_mode(0)`, `DiskKind::HDD` free-space zeroing guard for NVMe SSDs, CLI flags (`--scan`, `--clean`, `--dry-run`, `--json`, `--category`), `custom_rules.json` import, `thumbcache_*.db` / `Recent\*.lnk`, and honest Linux v0.1.0 caveat (`"no hosted PPA or official distro repository yet (and physical Linux/SteamOS runtime verification remains checklist-documented)"`, `line 215`).
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) contrasting BleachBit's intimidating GTK3 checkboxes against SWEEPR's safety-verdict previews.
- **Anti-Scareware POV:** Appropriately frames BleachBit as zero-adware/zero-telemetry peer (`lines 115, 119, 174`), avoiding fake fearmongering and focusing purely on usability guardrails and undo safety.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information (Inverted Pyramid) — Fail:** A 219-word Quick Verdict paragraph (`line 119`) forces mobile readers to scroll to `y=1578` before reaching `Download Free Cleaner`.
2. **Write for Scannability — Fail:** `line 119` (`219` words), `line 168` (`UI & Binary Architecture` cell packing 6 technical subsystems), `line 193` (`Verification & Trust` cell packing SHA-256 + 2 CLI snippets), and `line 215` (`147`-word single `<p>`) are dense walls of text.
3. **Use Plain, Everyday Language — Fail:** Drops raw Rust types/functions (`DiskKind::HDD`, `for_each_target_with_exclusions`, `access_mode(0).share_mode(0)`, `FILE_ATTRIBUTE_REPARSE_POINT (0x400)`, `PyGObject`) without separating user impact from engineering notes.
4. **Prioritize Action-Oriented Labels — Needs Work:** `30-Day Annual, 14-Day Monthly Refund` button (`line 124`) is a passive policy label occupying prime hero CTA real estate.
5. **Focus on User Outcomes, Not Features — Needs Work:** `line 168` leads with `Rayon parallel rule walker` instead of "Never corrupts open Firefox/Chrome profiles or wears out NVMe SSDs".
6. **Practice Progressive Disclosure — Fail:** Repeats the full `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` disclaimer 4 times (`lines 119, 132, 178, 215`) AND repeats the exact Linux caveat (`"no hosted PPA or official distro repository yet"`) 3 times (`lines 140, 198, 215`) AND repeats the full 5-flag CLI list (`--scan`, `--clean`, `--dry-run`, `--json`, `--category`) 3 times (`lines 119, 133, 188, 215` — actually 4 times!).
7. **Provide Helpful Microcopy at Friction Points — Needs Work:** BleachBit users switching to a commercial product need clear Free vs Pro boundary microcopy directly beneath `Download Free Cleaner` (`line 121`).
8. **Eliminate Redundancy — Fail:** Four verbatim repetitions of CLI flags (`--scan --clean --dry-run --json --category`), four repetitions of quarantine budget details, and three repetitions of the Linux PPA caveat.

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Fail** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Fail** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Needs Work** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero contrast errors (`0`), zero emoji clutter (`SEO-07`).
- Excessive inline `<code class="ed-code">` tags across `lines 119, 133, 168, 183, 188, 193, 198, 215` (50+ gray code chips on one page!) create visual static and bloat row heights, directly causing the `y=1578` mobile CTA push.
- `97ch` desktop prose (`sweepr-editorial.css:329`), `2` sub-12px labels (`11.5px`, `11.8px`), zero screenshots (`0` `<img>` tags).

### What to Delete / Cut (`vs-bleachbit`)
1. **Cut the `30-Day Annual, 14-Day Monthly Refund` button (`server/public/vs/bleachbit.html:124`)** from hero `.ed-actions` — Keep `/refund` linked in the pricing table row (`line 203`) and subtle microcopy.
2. **Cut 3 of the 4 identical CLI flag enumerations (`lines 119, 133, 215`)** — Keep the CLI flags once in `CLI, Custom Rules & Modern Bloat` (`line 188`).
3. **Cut 3 of the 4 identical `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 119, 132, 215`)** — Keep full budget details once in `line 178`.
4. **Cut 2 of the 3 repeated `"no hosted PPA or official distro repository yet"` qualifiers (`lines 140, 198`)** — State once cleanly in `When to keep or pick BleachBit` (`line 140`) or `Linux Support` (`line 198`).
5. **Cut raw Rust symbol `for_each_target_with_exclusions` & `FILE_ATTRIBUTE_REPARSE_POINT (0x400)` from top table rows (`lines 168, 183`)** — Move to technical footnote.

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 hero buttons (`Download Free Cleaner`, `Get 5-Device Pro`, `Pricing & Unlimited Free Clean`, `30-Day Annual, 14-Day Monthly Refund`) create visual competition and slow action.
2. **Chunking, Cognitive Load & Working Memory (`lines 119, 168, 183, 193, 215`):** 219-word Quick Verdict + 147-word body paragraph + 50+ inline `<code>` tags severely tax working memory.
3. **Fitts's Law (`viewport-data.json` mobile):** `28` mobile tap targets `<44×44px` (`7` `<24×24px`) and primary CTA pushed to `y=1578` (`734px` below mobile fold).
4. **Von Restorff Effect (`lines 121-124`):** Three wide secondary buttons diminish dominance of `Download Free Cleaner`.
5. **Pareto Principle (`lines 119-216`):** ~70% of word count is repeated legal/CLI caveats rather than the core BleachBit switcher difference (guided safety + undo + modern cache depth).
6. **Information Scent (`lines 101-244`):** No FAQ addressing open-source vs proprietary privacy verification (`"How can I audit SWEEPR's rules if it isn't GPLv3?"`) or Linux `.deb`/`.rpm`/`.AppImage` usage.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Good `rel="nofollow"` compliance (`SEO-04`) on `/download?utm_source=vs_bleachbit`, `/download?platform=linux`, and `/order?plan=annual&utm_source=vs_bleachbit`. Major conversion leak on mobile (`y=1578` CTA) and lack of clear Free tier vs Paid Pro comparison against `$0` BleachBit.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** Especially ironic on the **BleachBit** page (whose audience is hyper-privacy-sensitive): claims `Zero-Telemetry / Offline Mode` while `attribution.js` sets 3 persistent 90-day cookies pre-consent on load.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - **`DISC-01` (PASS):** Unlike 18 sibling pages, `vs/bleachbit.html:124, 203` was already updated to `30-Day Annual, 14-Day Monthly Refund` / `30-day annual, 14-day monthly refund`.
  - **`DISC-02` (FAIL):** `line 203` (`£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo`) and inline JS (`lines 279-281`) + `app.ts:1065` omit **Solo Annual (`£29.99/yr`, 1 PC)** and **Lifetime v1.x (`£79.99` one-time)** — a critical omission when pitching BleachBit switchers who hate recurring subscriptions!
- **Schema (`SEO-08`):** `line 29` `SoftwareApplication` includes `Linux`, but omits `"offers"` (`Free £0` tier) and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/vs/bleachbit.html:115` | `BleachBit is a respected free GPLv3 open-source cleaner with no corporate adware. Here is an honest look at when BleachBit is plenty—and where SWEEPR Cleaner adds crucial safety and modern app coverage.` | `BleachBit is a respected GPLv3 open-source cleaner with zero adware. Compare when BleachBit's manual checkboxes are enough, and when SWEEPR's 7-Day Undo Quarantine and process-lock checks protect you from accidental data loss.` | Removed em-dash and standardized 7-Day Undo Quarantine capitalization. | None |
| `server/public/vs/bleachbit.html:119` | `BleachBit (created by Andrew Ziem under the GPLv3 open-source license) is completely free, ad-free, and has zero Gen Digital or corporate telemetry ties. It excels at shred / free-space wiping, headless --clean CLI scripting, and winapp2.ini rules. However, its dated Python + GTK3 interface offers zero undo quarantine, provides minimal guardrails against wiping open browser sessions or SQLite databases, and lacks native rules for Windows 11 feature-update staging or ComfyUI/Logitech depots. SWEEPR Cleaner (6.76 MB / 7,085,912 B native Rust) runs in Zero-Telemetry / Offline Mode (telemetry_enabled: false default) with docs/public-rules-catalog.json, adds non-touching access_mode(0) process-lock checks, headless CLI flags (--scan, --clean, --dry-run, --json, --category) + local custom_rules.json import, NVMe SSD wear-leveling protection (optional HDD-only free-space zeroing via DiskKind::HDD) + thumbcache_*.db / Recent\*.lnk trace cleanup, a 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) while Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine, CLI installs (winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, brew install --cask sweepr-cleaner), and 5-device coverage across Windows, Mac, Linux (.deb / .rpm / .AppImage via /download?platform=linux), Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Choose SWEEPR Cleaner</strong> if you want a <strong>6.76 MB</strong> native Rust UI with open rules (<code class="ed-code">docs/public-rules-catalog.json</code>), process-lock protection for open apps, NVMe SSD wear-leveling safeguards, <strong>SWEEPR Free</strong> unlimited Temp &amp; Browser Cache cleaning, and <strong>7-Day Undo Quarantine</strong> across 5 devices (Windows, Mac, Linux, Android &amp; iOS Safari web companion / TestFlight beta).</li><li><strong>Keep BleachBit</strong> if you strictly require a 100% GPLv3 open-source codebase at $0, Linux distro repo packages, or <code class="ed-code">winapp2.ini</code> scripting, and accept permanent deletion.</li></ul>` | Removed em-dash in Keep BleachBit bullet and condensed 219-word verdict into two scannable bullets. | Preserves `SEO-04` (`rel="nofollow"` if linking `/download?platform=linux` in body) |
| `server/public/vs/bleachbit.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">30-Day Annual, 14-Day Monthly Refund</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; Portable ZIP &amp; Linux builds &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Preserves `DISC-01` fix |
| `server/public/vs/bleachbit.html:203` | `SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">30-day annual, 14-day monthly refund</a>` | `SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean; Pro unlocks Deep GPU/AI/Dev Caches, Duplicates &amp; 7-Day Undo Quarantine &middot; <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; <a href="/refund">30-day guarantee (14-day Monthly)</a>` | Changed Solo label from (1 PC) to (1 device) for Windows/Mac/Linux accuracy. | Fixes `DISC-02`; aligns `DISC-01` with Solo/Lifetime |
| `server/public/vs/bleachbit.html:219` (Missing PAA FAQ block) | `(Missing: no BleachBit-specific PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>How can I inspect SWEEPR's cleanup paths if it is not GPLv3?</summary><p>SWEEPR publishes all 71 cross-OS rule groups (455 path patterns) in docs/public-rules-catalog.json and runs in Zero-Telemetry / Offline Mode by default, so you can verify every target path and binary SHA-256 hash before scanning.</p></details><details><summary>Does SWEEPR wear out NVMe SSDs with free-space wiping?</summary><p>No. SWEEPR restricts optional free-space zeroing to spinning drives via DiskKind::HDD detection and skips solid-state NVMe drives automatically.</p></details></section>` | Added BleachBit-specific PAA FAQ addressing rule auditing and SSD wear protection. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/vs/bleachbit.html:203, 279-281` & `server/src/app.ts:1065` — **Pillar E / Pricing Parity (`DISC-02`)** (`Effort: Low`, `Impact: High`): Add **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99` one-time)** to `<span data-sweepr-pricing-cell>`, inline JS, and `app.ts:1065` (BleachBit switchers strongly prefer one-time Lifetime licensing over subscriptions).
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix the `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/vs/bleachbit.html:117-126` — **Pillars B & D / Mobile Fold (`y=1578`)** (`Effort: Medium`, `Impact: High`): Cut the 219-word Quick Verdict `<p>` down to 2 scannable bullets (~60 words) and remove the 4th hero button (`line 124`), moving `Download Free Cleaner` above the `844px` mobile fold.
- **[P1]** `server/public/vs/bleachbit.html:133, 168, 183, 188, 198, 215` — **Pillar B / Redundancy & Jargon** (`Effort: Medium`, `Impact: Medium`): Deduplicate the 4× repeated CLI flag lists, 4× repeated quarantine budget disclaimers, and 3× repeated Linux PPA notes; translate `DiskKind::HDD` and `access_mode(0)` into user outcomes first.
- **[P2]** `server/public/vs/bleachbit.html:29, 219-234` — **Pillars A, C, E / Visual Proof, CTA Tailoring & Schema** (`Effort: Medium`, `Impact: Medium`): Customize `#switcher-interactive-audit-cta` for Linux/cross-OS (`custom_rules.json` / `docs/public-rules-catalog.json` inspection), embed a UI screenshot (`<img>`), add a BleachBit FAQ block (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
