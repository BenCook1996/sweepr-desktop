# Page Audit: `/alternatives/wise-disk-cleaner` (`alternatives-wise-disk-cleaner`)

- **Slug:** `alternatives-wise-disk-cleaner`
- **URL:** `https://sweeprcleaner.com/alternatives/wise-disk-cleaner`
- **Source File & Line Range:** `server/public/alternatives/wise-disk-cleaner.html:1-324` (served via `server/src/app.ts:1068-1088` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B-** | Pillar B: **D** | Pillar C: **C** | Pillar D: **D** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=alt_wise_disk_cleaner` & `/order?plan=annual&utm_source=alt_wise_disk_cleaner`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD `ItemList` matching 5 `<h3 class="ed-h3">` titles at `lines 30, 152, 160, 168, 176, 184`), `SEO-09` (`#switcher-interactive-audit-cta`), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 125, 236`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Note on Rendered Telemetry:* `/alternatives/wise-disk-cleaner` was **not included** in the 13-route competitor sample of `.audit-cache/viewport-data.json`. Source-verified checks against shared Editorial Shell CSS (`sweepr-editorial.css`):

- **Shared Editorial Header Overflow (Source-Verified Systemic Pattern):** Inherits `div.header-controls` + `#siteMobileMenuBtn` (`lines 71-74`) and `sweepr-editorial.css:174-255`, which caused **`+18px`** mobile overflow (`r=408` on `390px`) across all 25 measured Editorial Shell routes.
- **Potential `ed-status-safe` Pill Overflow (`line 153` + `sweepr-editorial.css:383`):**
  - `line 153` (`<span class="ed-status ed-status-safe">Best All-Round Upgrade · 10–65 GB & Guardrails</span>`) is `46` rendered chars (`50` raw chars) with `white-space: nowrap` — positioned beside `<h3>1. SWEEPR Cleaner</h3>`. While `line 111` (`34` chars) is safe, `line 153` and `line 185` (`44` chars: `"Deep Trace & Free-Space Wiper · Portable"`) risk mobile overflow on `390px` (`not verified at runtime` in `viewport-data.json`).
- **Severe Mobile Primary CTA Below Fold (Source-Verified Structural Match):** `line 120` Quick Verdict `<p>` is **`201` words** (longer than `alternatives/bleachbit`'s `190` words where CTA measured `y=1478`, and nearly matching `vs/wise-disk-cleaner`'s `227` words where CTA measured `y=1708`!), placing `line 122` ~650+ px below the `844px` mobile fold (`not verified at runtime`).
- **Desktop Line Length (Source-Verified):** Unconstrained `.ed-prose p` inside `.ed-container` (`1120px`, `sweepr-editorial.css:329`), matching `97ch` measured across all 13 sampled competitor routes.

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Curates 5 portable-friendly Windows alternatives matching `SEO-08` `ItemList` (`SWEEPR Cleaner`, `BleachBit`, `WizTree`, `Windows Storage Sense + Microsoft PC Manager`, `PrivaZer`), accurately noting Wise Disk Cleaner's `~8.5–8.6 MB` footprint, Lespeed Technology ownership, absence of registry-cleaner bloat, and sibling *Wise Care 365* prompts (`lines 116, 135`), while contrasting portable ZIP capabilities across WizTree/BleachBit/PrivaZer (`lines 161-187`).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 251-266`) is verbatim boilerplate, and Card #1 (`line 155`, **236 words!**) is an exhaustive spec dump duplicating `line 120` & `lines 205-236`.
- **AI Tells & Stylistic Friction:**
  - Em-dashes (`line 116` `"bloat—yet"`, `line 120` `"ComfyUI—or"`, `line 171` `"only—verify"`, `line 179` `"prompts—though"`).
  - Extreme text-wall bloat (`201`-word Quick Verdict `line 120` + `236`-word Card #1 `line 155`).
- **Proof of Work Assessment:**
  - **Strong:** Cites `Steam depotcache`, `NVIDIA DXCache`, `Edge WebView2 EBWebView`, `ComfyUI`, `Optimize-Volume -ReTrim`, `DiskKind::HDD` NVMe protection, `portable_data\` ZIP mode, and `aarch64-pc-windows-msvc` ARM64.
  - **Missing:** Zero UI screenshots (`0` `<img>` tags); `Side-by-Side Comparison` (`lines 195-240`) compares only SWEEPR vs Wise Disk Cleaner instead of all 5 listed alternatives.
- **Anti-Scareware POV:** Fair and measured (`lines 116, 135, 179`), giving Wise credit for skipping registry cleaning while calling out sibling *Wise Care 365* upsells.

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Fail:** `line 116` (`37` words) + `line 120` (`201` words) push `Download Free Cleaner` (`line 122`) ~650+ px below the mobile fold.
2. **Write for Scannability — Fail:** Card #1 (`line 155`, **236 words** + 18 `<code>` pills!) towers ~6× taller than Cards #2–#5 (`30–38` words each), and `line 226` packs 115 words + SHA-256 hex into one `<td>`.
3. **Use Plain, Everyday Language — Fail:** `lines 120, 134, 155, 216` expose `DiskKind::HDD`, `aarch64-pc-windows-msvc`, `portable_data\`, `thumbcache_*.db`, and `Recent\*.lnk` without plain-English lead-ins.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 125`) is passive and stale (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Repeats `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` **4 times** (`lines 120, 133, 155, 211, 247` — actually **5 times**!), repeats `Optimize-Volume -ReTrim` + `DiskKind::HDD` **4 times** (`lines 120, 134, 155, 216`), and repeats `--portable / portable.flag` **4 times** (`lines 120, 134, 155, 206`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Card #1 lacks an inline download CTA; hero lacks `$0 Free Tier` microcopy against `$0` Wise Disk Cleaner / BleachBit / WizTree.
7. **Eliminate Redundancy — Fail:** Four to five verbatim repetitions of quarantine rules, portable flags, SSD TRIM/wear-leveling caveats, and CLI package installs.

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

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero legacy `glass-nav` or forbidden emojis (`SEO-07`).
- Card #1 (`line 155`, 236 words) breaks visual cadence with Cards #2–#5; `lines 153 & 185` status pills (`46`/`44` rendered chars) risk mobile overflow; `0` `<img>` tags; `97ch` unconstrained desktop prose (`sweepr-editorial.css:329`).

### What to Delete / Cut (`alternatives-wise-disk-cleaner`)
1. **Cut the `14-Day Refund Policy` button (`server/public/alternatives/wise-disk-cleaner.html:125`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut `"10–65 GB & Guardrails"` from `line 153` status pill** — Shorten to `"Best All-Round Upgrade"` (`22` chars) to eliminate mobile overflow risk.
3. **Cut 4 of the 5 repeated `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 120, 133, 155, 247`)** — Keep full spec once in `line 211`.
4. **Cut duplicate `Optimize-Volume -ReTrim`, `DiskKind::HDD`, and CLI install enumerations from `lines 120, 134, 155`** — Keep once in `lines 216 & 226`.
5. **Cut inline SHA-256 hex & `Certutil` snippets from `line 155` & `line 226`** — Move into a `<details>` block.

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 121-126`):** 4 hero buttons compete above the table.
2. **Chunking & Cognitive Load (`lines 120, 155, 226`):** 201-word Quick Verdict + 236-word Card #1 create severe reading friction.
3. **Fitts's Law (`lines 102-108, 122, 155`):** Shared Editorial Shell small breadcrumb/inline links (`<44px`), no inline CTA inside Card #1, and mobile CTA pushed ~650+ px below fold.
4. **Law of Similarity (`lines 150-188`):** Card #1's 236-word density breaks rhythm with Cards #2–#5.
5. **Information Scent (`lines 195-240`):** Table compares only SWEEPR vs Wise Disk Cleaner instead of all 5 listed alternatives.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=alt_wise_disk_cleaner` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 122-123`). Omission of **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`) hurts conversion against 4 `$0` freeware tools.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 35`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 125` (`14-Day Refund Policy`) and `line 236` (`14-day refund`) are stale (`DISC-01`).
  - `line 236` and inline JS (`lines 312-314`) + `app.ts:1086` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema (`SEO-08`):** `line 30` `ItemList` matches the 5 `<h3 class="ed-h3">` titles; `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/alternatives/wise-disk-cleaner.html:116` | `Wise Disk Cleaner (~8.5–8.6 MB, Lespeed Technology) skips registry-cleaner bloat—yet stops at basic temp files without 10–65 GB GPU/AI cache depth, process-lock guardrails, 7-Day Undo Quarantine, duplicate finding, or an app uninstaller. Here are five top upgrades.` | `Wise Disk Cleaner (~8.5 MB) stays light and skips registry bloat, yet misses 10 to 65 GB GPU/AI caches, open-app lock checks, undo rollback, duplicates, and app removal. Compare five upgrades.` | Removed em-dash and highlighted Wise's missing GPU/AI/undo depth in hero lead. | None |
| `server/public/alternatives/wise-disk-cleaner.html:120` | `People outgrow Wise Disk Cleaner when basic %TEMP% sweeps miss 10–65 GB hiding inside Steam depotcache, NVIDIA DXCache, Edge EBWebView, Windows 11 feature-update staging, and ComfyUI—or when they want rollback safety, SHA-256 duplicates, and Mac/Android + iOS (Safari web companion / TestFlight beta) coverage. SWEEPR Cleaner reclaims 10–65 GB with active process-lock safety guardrails from a 6.76 MB (7,085,912 B) native Rust binary in Zero-Telemetry / Offline Mode (telemetry_enabled: false default) + docs/public-rules-catalog.json, adding 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), headless CLI (--scan, --clean, --dry-run, --json, --category) + path-validated custom_rules.json import, NVMe SSD wear-leveling protection (optional HDD-only DiskKind::HDD zeroing) + thumbcache_*.db / Recent\*.lnk trace cleanup, portable --portable / portable.flag ZIP execution (portable_data\ beside exe), Win11 weekly auto-TRIM + manual Optimize-Volume -ReTrim / HDD defrag, SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) (Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine), CLI installs (winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, brew install --cask sweepr-cleaner), and 5-device support. Free alternatives include BleachBit, WizTree, Windows Storage Sense, and PrivaZer.` | `<ul><li><strong>Best All-Round Upgrade:</strong> <strong>SWEEPR Cleaner</strong> (6.76 MB native Rust + portable ZIP) reclaims 10 to 65 GB from Steam, DXCache, WebView2, and ComfyUI, backed by <strong>Zero-Telemetry / Offline Mode</strong>, <strong>SWEEPR Free</strong> unlimited Temp &amp; Browser cleaning, SHA-256 duplicates, and <strong>7-Day Undo Quarantine</strong> across 5 devices.</li><li><strong>Best $0 Tools:</strong> Pick <strong>BleachBit</strong>, <strong>WizTree</strong>, <strong>Windows Storage Sense</strong>, or <strong>PrivaZer</strong> for free portable or built-in cleanup.</li></ul>` | Removed em-dash from Quick Verdict bullet and condensed 201-word wall into two scannable bullets. | None |
| `server/public/alternatives/wise-disk-cleaner.html:125` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; Portable ZIP option &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/alternatives/wise-disk-cleaner.html:153, 155` | `Best All-Round Upgrade · 10–65 GB &amp; Guardrails` + `[236-word Card #1 paragraph]` | `Pill: Best All-Round Upgrade &middot; 6.76 MB Rust`<br>`Body: A <strong>6.76 MB</strong> native Rust build (plus portable ZIP &amp; Windows ARM64 target) that reclaims 10 to 65 GB across <a href="/clean/app/comfyui-temp-output-cache">ComfyUI</a>, <a href="/clean/app/nvidia-dxcache">NVIDIA DXCache</a>, and <a href="/clean/folder/localappdata-webview2-ebwebview-cache">Edge WebView2</a>. Runs in <strong>Zero-Telemetry / Offline Mode</strong> with open-app lock checks, NVMe SSD protection, Win11 TRIM/defrag, SHA-256 duplicates, batch uninstaller, and <strong>7-Day Undo Quarantine</strong> across 5 devices. <a href="/vs/wise-disk-cleaner">Read SWEEPR vs Wise Disk Cleaner &rarr;</a>` | Shortened Card #1 pill and balanced body copy (~70 words) with ARM64/portable ZIP proof. | Preserves `SEO-08` `ItemList` `<h3>` (`line 152`) |
| `server/public/alternatives/wise-disk-cleaner.html:236` | `<a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine (<a href="/refund" ...>14-day refund</a>)` | `<a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Corrected Solo label from (1 PC) to (1 device) and added Lifetime v1.x and 30-day guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1086` update |
| `server/public/alternatives/wise-disk-cleaner.html:195` (5-Alternative Matrix header) | `(Missing: Side-by-Side table compares only SWEEPR vs Wise Disk Cleaner, omitting alternatives #2-#5)` | `<thead><tr><th>Tool</th><th>Free Tier</th><th>Key Strength</th><th>Undo Rollback</th><th>Platforms</th><th>Starting Price</th></tr></thead>` | Added 5-alternative quick matrix header covering SWEEPR, BleachBit, WizTree, Storage Sense, and PrivaZer. | None (`SEO-08` `ItemList` aligned) |
| `server/public/alternatives/wise-disk-cleaner.html:248` (Missing PAA FAQ block) | `(Missing: no Wise Disk Cleaner alternatives PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Which Wise Disk Cleaner alternative offers a portable ZIP and undo rollback?</summary><p>SWEEPR Cleaner supports portable execution (--portable / portable.flag), Windows ARM64, and 7-Day Undo Quarantine (5 GB default budget) while catching 10 to 65 GB of GPU and AI caches that %TEMP% sweepers skip.</p></details><details><summary>What free tools pair well with or replace Wise Disk Cleaner?</summary><p>SWEEPR Free ($0) handles unlimited Temp and Browser Cache cleaning, while BleachBit (portable ZIP), WizTree (disk map), and PrivaZer offer free single-purpose alternatives.</p></details></section>` | Added Wise alternatives PAA FAQ covering portable ZIP support, rollback, and free options. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/alternatives/wise-disk-cleaner.html:125, 236, 312-314` & `server/src/app.ts:1086` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and add **Solo Annual (`£29.99/yr`)** + **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P0]** `server/public/alternatives/wise-disk-cleaner.html:153, 185` & `server/public/sweepr-editorial.css:174-255, 383` — **Pillar E / Responsiveness** (`Effort: Low`, `Impact: High`): Shorten `lines 153 & 185` status pills, enable mobile pill wrapping, and fix systemic `+18px` header overflow on `390px`.
- **[P1]** `server/public/alternatives/wise-disk-cleaner.html:118-127` — **Pillars B & D / Mobile Fold** (`Effort: Medium`, `Impact: High`): Condense 201-word Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` clears `y=844` on mobile.
- **[P1]** `server/public/alternatives/wise-disk-cleaner.html:155, 216, 226` — **Pillars B & C / Card Parity & Verification Drawer** (`Effort: Medium`, `Impact: Medium`): Trim Card #1 from 236 words to ~70 words + inline download CTA, deduplicate 5× repeated quarantine/CLI/TRIM lists, and move SHA-256 hex into `<details>`.
- **[P2]** `server/public/alternatives/wise-disk-cleaner.html:30, 195-240` — **Pillars A, C, E / 5-Tool Matrix & Schema** (`Effort: Medium`, `Impact: Medium`): Add 5-tool comparison rows, `/img/desktop-smart-scan.webp`, FAQ (`FAQPage`), and `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
