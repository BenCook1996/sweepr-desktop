# Page Audit: `/alternatives/cleanmypc` (`alternatives-cleanmypc`)

- **Slug:** `alternatives-cleanmypc`
- **URL:** `https://sweeprcleaner.com/alternatives/cleanmypc`
- **Source File & Line Range:** `server/public/alternatives/cleanmypc.html:1-324` (served via `server/src/app.ts:1068-1088` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B** | Pillar B: **D** | Pillar C: **C** | Pillar D: **D** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=alt_cleanmypc` & `/order?plan=annual&utm_source=alt_cleanmypc`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD `ItemList` matching 5 `<h3 class="ed-h3">` titles at `lines 30, 152, 160, 168, 176, 184`), `SEO-09` (`#switcher-interactive-audit-cta`), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 125, 236`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Note on Rendered Telemetry:* `/alternatives/cleanmypc` was **not included** in the 13-route competitor sample of `.audit-cache/viewport-data.json`. Source-verified checks against shared Editorial Shell CSS (`sweepr-editorial.css`):

- **Shared Editorial Header Overflow (Source-Verified Systemic Pattern):** Inherits `div.header-controls` + `#siteMobileMenuBtn` (`lines 71-74`) and `sweepr-editorial.css:174-255`, which caused **`+18px`** mobile overflow (`r=408` on `390px`) across all 25 measured Editorial Shell routes.
- **Status Pills (`sweepr-editorial.css:383` `white-space: nowrap`):**
  - `line 111`: `"2026 Buyer Guide · Windows 10 & 11"` (`34` rendered chars).
  - `lines 153, 161, 169, 177, 185`: `"Active Windows 11 + Mac · 5 Devices"` (`35` chars), `"Native Fluent UI · Free"` (`23` chars), `"Open Source GPLv3 · Actively Updated"` (`36` chars), `"JAM Software · Explorer Folder Tree"` (`35` chars), `"Actively Maintained · App Leftovers"` (`35` chars) — all `<= 36` chars (low risk of pill-induced overflow).
- **Mobile Primary CTA Below Fold (Source-Verified Structural Match):** `line 120` Quick Verdict `<p>` is **`174` words** (`14` words longer than `alternatives/ccleaner`'s `160`-word verdict where CTA hit `y=1223`), meaning `line 122` sits well below the `844px` mobile fold (`not verified at runtime` in `viewport-data.json`).
- **Desktop Line Length (Source-Verified):** Shares `.ed-container` (`1120px`) + unconstrained `.ed-prose p` (`sweepr-editorial.css:329`), matching `97ch` measured across all 13 sampled competitor routes.

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Curates 5 actively maintained replacements for sunsetted CleanMyPC (`SWEEPR Cleaner`, `Microsoft PC Manager + Windows Storage Sense`, `BleachBit`, `TreeSize Free`, `Revo Uninstaller Free`), highlighting aesthetic alignment (`"preserve clean design without adware"`, `line 116`; `"Fluent design language"`, `line 163`) and specific April 22, 2025 sunset facts (`lines 116, 120, 207, 247`).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 251-266`) is verbatim boilerplate, and Card #1 (`line 155`, **179 words**) duplicates `line 120` & `lines 210-236`.
- **AI Tells & Stylistic Friction:**
  - Em-dashes (`line 179` `"cleaner—verify"`, `line 246` `"2025—Why"`).
  - 174-word Quick Verdict `<p>` (`line 120`) and 179-word Card #1 `<p>` (`line 155`).
- **Proof of Work Assessment:**
  - **Strong:** Cites Windows 11 Build 26200 / 25H2 verification, Edge WebView2 shared runtimes (`line 247`), `c-drive-filling-up-by-itself-windows-11`, `TreeSize Free` MFT/Explorer integration (`line 179`), and `Revo Uninstaller Free` Hunter Mode / UWP removal (`line 187`).
  - **Missing:** Zero UI screenshots (`0` `<img>` tags) proving SWEEPR matches MacPaw's calm visual craft; `Side-by-Side Comparison` (`lines 195-240`) only compares SWEEPR vs CleanMyPC.
- **Anti-Scareware POV:** Appropriately notes CleanMyPC's non-adware status while pointing out why frozen 2021 rules fail on 2026 Windows 11 builds (`lines 116, 247`) and debunking placebo RAM purgers (`line 163, 221`).

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Fail:** `line 120` (`174` words) pushes `Download Free Cleaner` (`line 122`) well below the mobile fold.
2. **Write for Scannability — Fail:** Card #1 (`line 155`, 179 words with inline SHA-256 hex & CLI snippets) dwarfs Cards #2–#5 (`32–42` words each); `line 226` (`Privacy, CLI & Trust`) is a 108-word `<td>`.
3. **Use Plain, Everyday Language — Needs Work:** Technical verification strings (`Get-AuthenticodeSignature`, `certutil -hashfile`, SHA-256 hex) appear inline inside Card #1 (`line 155`).
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 125`) is passive and stale (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Repeats `7-Day Undo Quarantine (configurable 2–10 GB disk budget...)` 4 times (`lines 120, 134, 155, 216`) and repeats `multi-select batch uninstall with Windows UWP/Appx removal and "Force Remove Leftovers"` 3 times (`lines 134, 155, 221`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** CleanMyPC owners were converted to legacy *lifetime* licenses in 2025 (`vs/cleanmypc.html:120`), yet this alternatives page omits SWEEPR's **Lifetime v1.x (`£79.99`)** and **Solo Annual (`£29.99/yr`)** options (`DISC-02`).
7. **Eliminate Redundancy — Fail:** Four verbatim repetitions of quarantine budget disclaimers; three repetitions each of `April 22, 2025`, `Build 26200 / 25H2`, UWP batch uninstaller, and CLI package installs.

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
- Card #1 (`line 155`, 179 words) visually overwhelms Cards #2–#5; `0` `<img>` screenshots; `97ch` unconstrained desktop prose (`sweepr-editorial.css:329`).

### What to Delete / Cut (`alternatives-cleanmypc`)
1. **Cut the `14-Day Refund Policy` button (`server/public/alternatives/cleanmypc.html:125`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut 3 of the 4 repeated `7-Day Undo Quarantine (configurable 2–10 GB...)` parentheticals (`lines 120, 134, 155`)** — Keep full spec once in `line 216`.
3. **Cut duplicate CLI install lists (`winget`, `choco`, `scoop`, `brew`) from `lines 120 & 155`** — Keep once in `line 226`.
4. **Cut inline SHA-256 hex & `certutil` snippets from Card #1 (`line 155`) & `line 226`** — Move into a `<details>` block.

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 121-126`):** 4 hero buttons compete above the fold.
2. **Chunking & Cognitive Load (`lines 120, 155, 226`):** 174-word Quick Verdict + 179-word Card #1 overload scanning.
3. **Fitts's Law (`lines 102-108, 122, 155`):** Shared Editorial Shell small breadcrumb/inline links (`<44px`), no inline CTA inside Card #1, and mobile primary CTA pushed below `y=844`.
4. **Law of Similarity (`lines 150-188`):** Card #1 breaks rhythm with Cards #2–#5.
5. **Mental Model (`lines 235-238`):** Fails to surface **Lifetime v1.x (`£79.99`)** for CleanMyPC legacy lifetime switchers (`DISC-02`).

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=alt_cleanmypc` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 122-123`). Missing Lifetime v1.x (`DISC-02`) weakens conversion for MacPaw's sunsetted-lifetime cohort.
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` claims vs `attribution.js` (`line 35`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 125` (`14-Day Refund Policy`) and `line 236` (`14-day refund`) are stale (`DISC-01`).
  - `line 236` and inline JS (`lines 312-314`) + `app.ts:1086` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema (`SEO-08`):** `line 30` `ItemList` matches the 5 `<h3 class="ed-h3">` titles; `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/alternatives/cleanmypc.html:116` | `MacPaw officially sunsetted CleanMyPC on April 22, 2025 (following the end of active feature updates in late 2021). Here are five actively maintained Windows 11 replacements that preserve clean design without adware.` | `MacPaw sunsetted CleanMyPC in April 2025 after pausing feature updates in 2021. Compare five actively maintained Windows 11 replacements with calm design and zero adware.` | Summarized April 2025 CleanMyPC sunset and five maintained replacements cleanly. | None |
| `server/public/alternatives/cleanmypc.html:120` | `Because CleanMyPC is no longer sold and receives zero Windows 11 compatibility updates, migrating to an actively supported cleaner is essential. SWEEPR Cleaner brings the same clutter-free polish in a 6.76 MB (7,085,912 B) native Rust app in Zero-Telemetry / Offline Mode (telemetry_enabled: false default) + docs/public-rules-catalog.json (71 cross-OS rules / 455 patterns; 27 Windows rules / 225 patterns) with 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits), SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin) (Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler & 7-Day Undo Quarantine), modern Windows 11 (verified on Build 26200 / 25H2), GPU, and AI cache rules, CLI installs (winget install Sweepr.SweeprCleaner, choco install sweepr-cleaner, scoop install sweepr-cleaner, brew install --cask sweepr-cleaner), and a single 5-device license covering Windows, macOS, Android, and iOS (Safari web companion / TestFlight beta). Free alternatives include Microsoft PC Manager, BleachBit, TreeSize Free, and Revo Uninstaller Free.` | `<ul><li><strong>Best All-Round Replacement:</strong> <strong>SWEEPR Cleaner</strong> (6.76 MB native Rust) matches CleanMyPC's calm design while adding Windows 11 (Build 26200 / 25H2) cache rules, <strong>Zero-Telemetry / Offline Mode</strong>, <strong>SWEEPR Free</strong> unlimited Temp &amp; Browser cleaning, <strong>7-Day Undo Quarantine</strong>, and 5-device Mac + Windows + mobile coverage (with a one-time Lifetime v1.x option).</li><li><strong>Best $0 Tools:</strong> Pick <strong>Microsoft PC Manager</strong>, <strong>BleachBit</strong>, <strong>TreeSize Free</strong>, or <strong>Revo Uninstaller Free</strong> for single-purpose tasks.</li></ul>` | Condensed 174-word verdict into two scannable bullets highlighting Lifetime v1.x for sunsetted CleanMyPC users. | None |
| `server/public/alternatives/cleanmypc.html:125` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; One-time Lifetime v1.x available &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` &amp; `DISC-02` |
| `server/public/alternatives/cleanmypc.html:155` | `A 6.76 MB (7,085,912 B / 6.76 MiB) native Rust + Tauri v2 cleaner verified on Windows 11 (Build 26200 / 25H2)... [179 words with SHA-256 hex & CLI snippets]` | `A <strong>6.76 MB</strong> native Rust cleaner verified on Windows 11 (Build 26200 / 25H2) with <strong>Zero-Telemetry / Offline Mode</strong>, <strong>7-Day Undo Quarantine</strong>, SHA-256 duplicates, batch UWP uninstall, and 5-device Mac + Windows + mobile licensing. Targets <a href="/clean/folder/windows-11-24h2-update-cache-8gb-bug">Windows 11 update staging</a> and <a href="/clean/folder/c-drive-filling-up-by-itself-windows-11">runaway C: drive bloat</a>. <a href="/vs/cleanmypc">Read SWEEPR vs CleanMyPC &rarr;</a>` | Trimmed 179-word Card #1 into ~60 words with Windows 11 Build 26200 proof and zero em-dashes. | Preserves `SEO-08` `ItemList` `<h3>` (`line 152`) |
| `server/public/alternatives/cleanmypc.html:236` | `<a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin); Pro unlocks Deep GPU/AI/Dev Caches, SHA-256 Duplicates, Uninstaller, Scheduler &amp; 7-Day Undo Quarantine (<a href="/refund" ...>14-day refund</a>)` | `<a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 device), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Corrected Solo label from (1 PC) to (1 device) and added Lifetime v1.x and 30-day guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1086` update |
| `server/public/alternatives/cleanmypc.html:195` (5-Alternative Matrix header) | `(Missing: Side-by-Side table compares only SWEEPR vs CleanMyPC, omitting alternatives #2-#5)` | `<thead><tr><th>Tool</th><th>Free Tier</th><th>Key Strength</th><th>Undo Rollback</th><th>Platforms</th><th>Starting Price</th></tr></thead>` | Added 5-alternative quick matrix header covering SWEEPR, PC Manager, BleachBit, TreeSize Free, and Revo Uninstaller Free. | None (`SEO-08` `ItemList` aligned) |
| `server/public/alternatives/cleanmypc.html:248` (Missing PAA FAQ block) | `(Missing: no CleanMyPC alternatives PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Which CleanMyPC alternative has a calm interface without adware?</summary><p>SWEEPR Cleaner (6.76 MB) and Microsoft PC Manager both provide calm, adware-free Windows 11 interfaces, with SWEEPR adding 7-Day Undo Quarantine, Hibernation toggle, and cross-OS licensing.</p></details><details><summary>Is there a one-time Lifetime replacement for CleanMyPC?</summary><p>Yes. SWEEPR offers a one-time Lifetime v1.x license (£79.99 / $99.99 for 5 devices) alongside SWEEPR Free ($0), Solo (1 device), Annual, 6-Month, and Monthly options.</p></details></section>` | Added CleanMyPC alternatives PAA FAQ covering calm UI parity and Lifetime v1.x licensing. | None |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/alternatives/cleanmypc.html:125, 236, 312-314` & `server/src/app.ts:1086` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and surface **Lifetime v1.x (`£79.99`)** + **Solo Annual (`£29.99/yr`)**.
- **[P0]** `server/public/sweepr-editorial.css:174-255` — **Pillar E / Mobile Header Overflow** (`Effort: Low`, `Impact: High`): Fix systemic `+18px` `div.header-controls` mobile overflow on `390px`.
- **[P1]** `server/public/alternatives/cleanmypc.html:118-127` — **Pillars B & D / Mobile Fold** (`Effort: Medium`, `Impact: High`): Condense 174-word Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` renders above `y=844` on mobile.
- **[P1]** `server/public/alternatives/cleanmypc.html:155, 226` — **Pillars B & C / Card Parity & Verification Drawer** (`Effort: Medium`, `Impact: Medium`): Trim Card #1 from 179 words to ~60 words + inline download CTA, and move SHA-256 hex + CLI snippets into `<details>`.
- **[P2]** `server/public/alternatives/cleanmypc.html:30, 195-240` — **Pillars A, C, E / 5-Tool Matrix & Schema** (`Effort: Medium`, `Impact: Medium`): Add 5-tool matrix rows, `/screenshot.png`, FAQ (`FAQPage`), and `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
