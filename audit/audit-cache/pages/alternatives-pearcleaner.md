# Page Audit: `/alternatives/pearcleaner` (`alternatives-pearcleaner`)

- **Slug:** `alternatives-pearcleaner`
- **URL:** `https://sweeprcleaner.com/alternatives/pearcleaner`
- **Source File & Line Range:** `server/public/alternatives/pearcleaner.html:1-314` (served via `server/src/app.ts:1068-1088` + `normalizeCompetitorHtmlClaims()` in `server/src/seo/llms-index.ts:335-417`)
- **Layout System:** Editorial Design System (`sweepr-editorial.css`, `.site-header`, `.ed-container`)
- **Strict Page Grade:** **C**
- **Pillar Grades:** Pillar A: **B** | Pillar B: **C** | Pillar C: **C** | Pillar D: **C-** | Pillar E: **D**
- **Protected Registry IDs:** `SEO-04` (`rel="nofollow"` on `/download?utm_source=alt_pearcleaner` & `/order?plan=annual&utm_source=alt_pearcleaner`), `SEO-07` (`.site-header`, `/sweepr-editorial.css`), `SEO-08` (JSON-LD `ItemList` matching 5 `<h3 class="ed-h3">` titles at `lines 29, 152, 160, 168, 176, 184`), `SEO-09` (**Mac Comparison Locks** — `editorial-redesign-audit.test.ts:404-502`: 5-item `ItemList` parity + all required Mac strings/CLI commands/thumbprint + **`docs/public-rules-catalog.json`** asserted at `line 474`!), `CRM-01`–`CRM-03`, `CRM-05`, `DISC-01` (stale `14-day` refund at `lines 124, 226`), `DISC-02` (missing Solo Annual & Lifetime v1.x).

---

## 1. Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Note on Rendered Telemetry:* `/alternatives/pearcleaner` was **not included** in the 13-route competitor sample of `.audit-cache/viewport-data.json`. Source-verified checks against shared Editorial Shell CSS (`sweepr-editorial.css`):

- **Shared Editorial Header Overflow (Source-Verified Systemic Pattern):** Inherits `div.header-controls` + `#siteMobileMenuBtn` (`lines 70-73`) and `sweepr-editorial.css:174-255`, which caused **`+18px`** mobile overflow (`r=408` on `390px`) across all 25 measured Editorial Shell routes.
- **High-Risk `ed-status-safe` / `ed-status-caution` Pill Overflow (`lines 110, 161` + `sweepr-editorial.css:383`):**
  - `line 110`: `"2026 Buyer Guide · macOS Uninstaller & Cache Suite"` (`48` rendered chars; `54` raw chars) with `white-space: nowrap` — approaches `390px` width and risks mobile horizontal overflow (`not verified at runtime` in `viewport-data.json`).
  - `line 161`: `"Free Mac Uninstaller · Classic Drag-and-Drop"` (`45` rendered chars; `51` raw chars) beside `<h3>2. AppCleaner by Freemacsoft</h3>`.
- **Mobile Primary CTA Below Fold (Source-Verified Structural Match):** `line 119` Quick Verdict `<p>` is **`152` words** (close to `vs/pearcleaner`'s `152` words where CTA measured `y=1241`), placing `line 121` well below the `844px` mobile fold (`not verified at runtime`).
- **Desktop Line Length (Source-Verified):** Unconstrained `.ed-prose p` inside `.ed-container` (`1120px`, `sweepr-editorial.css:329`), matching `97ch` measured across all 13 sampled competitor routes.

---

## 2. Pillar A: De-AI, Brand Authenticity & Proof of Work

- **Competitor Swap Test:**
  - **Pass:** Curates 5 genuine Mac alternatives matching `SEO-08`/`SEO-09` (`SWEEPR Cleaner`, `AppCleaner by Freemacsoft`, `CleanMyMac`, `OnyX`, `DaisyDisk`), crediting Freemacsoft's AppCleaner as the classic drag-and-drop inspiration for Pearcleaner (`line 163`) and explaining why app uninstallers do not solve active cache bloat (`lines 115, 119, 237`).
  - **Fail:** `#switcher-interactive-audit-cta` (`lines 241-256`) uses identical cross-page Mac boilerplate, and Card #1 (`line 155`, `112` words) repeats `line 119`.
- **AI Tells & Stylistic Friction:**
  - Em-dashes in `<title>`, `og:title`, `twitter:title` (`lines 7, 20, 25`: `"5 Best Pearcleaner Alternatives (2026) — Safe Cache & Undo Suite"`) and `line 237` (`"helpers&mdash;Spotlight...mDNSResponder)&mdash;and"`).
- **Proof of Work Assessment:**
  - **Strong:** Cites `docs/public-rules-catalog.json` + network-call disclosures (`lines 119, 133, 155, 211, 237` — required by `SEO-09`), `24 macOS rule groups (114 Mac patterns)`, `mdutil`/`lsregister`/`dscacheutil`, and `ComfyUI`/`macOS System Data`.
  - **Missing:** Zero UI screenshots (`0` `<img>` tags); `Side-by-Side Comparison` (`lines 195-230`) compares only SWEEPR vs Pearcleaner instead of all 5 listed alternatives.
- **Anti-Scareware POV:** Respectful comparison against open-source Pearcleaner & AppCleaner (`lines 141, 163, 237`).

---

## 3. Pillar B: Content Quality & UX Writing (10 Principles)

### Failed / Needs Work Only
1. **Front-Load Information — Needs Work:** `line 119` (`152` words) pushes `Download Free Cleaner` (`line 121`) well below the `844px` mobile fold.
2. **Write for Scannability — Fail:** `line 119` (`152` words) and `line 221` (`CLI & Verification`, packing both Windows EXE and macOS DMG 64-char SHA-256 digests + 6 CLI commands into one `<td>`) strain reading flow.
3. **Use Plain, Everyday Language — Needs Work:** Inline 64-char SHA-256 digests in `line 221` clutter the main table.
4. **Prioritize Action-Oriented Labels — Needs Work:** `14-Day Refund Policy` button (`line 124`) is passive and stale (`DISC-01`).
5. **Practice Progressive Disclosure — Fail:** Repeats `docs/public-rules-catalog.json` **5 times** (`lines 119, 133, 155, 211, 237`), repeats `7-Day Undo Quarantine` budget details **3 times** (`lines 119, 134, 216`), and repeats `(27 Windows / 225, 24 macOS / 114, 20 Linux / 116)` twice (`lines 119, 155`).
6. **Provide Helpful Microcopy at Friction Points — Needs Work:** Card #1 (`lines 150-156`) has no inline download CTA; hero lacks `$0 Free Tier` microcopy against `$0` Pearcleaner/AppCleaner.
7. **Eliminate Redundancy — Fail:** Five repetitions of `docs/public-rules-catalog.json`; duplicated verdict/Card #1 copy (`lines 119 & 155`).

### 10-Principle Status Summary
| Principle | Status | Principle | Status |
| :--- | :--- | :--- | :--- |
| 1. Front-Load Information | **Needs Work** | 6. Progressive Disclosure | **Fail** |
| 2. Write for Scannability | **Fail** | 7. Helpful Microcopy | **Needs Work** |
| 3. Plain Everyday Language | **Needs Work** | 8. Consistent Voice & Tone | **Pass** |
| 4. Action-Oriented Labels | **Needs Work** | 9. Conversational Style | **Pass** |
| 5. Outcomes Over Features | **Pass** | 10. Eliminate Redundancy | **Fail** |

---

## 4. Pillar C: Visual Design, Signal-to-Noise & Polish

- Clean Editorial Shell (`#f7f5f0`, `#0d6847`), zero legacy `glass-nav` or forbidden emojis (`SEO-07`).
- Long `.ed-status` pills at `lines 110, 161` (`48`/`45` rendered chars, `white-space: nowrap`) risk mobile overflow; `0` `<img>` screenshots; `97ch` unconstrained desktop prose (`sweepr-editorial.css:329`).

### What to Delete / Cut (`alternatives-pearcleaner`)
1. **Cut the `14-Day Refund Policy` button (`server/public/alternatives/pearcleaner.html:124`)** from hero `.ed-actions` (stale `DISC-01`).
2. **Cut `"Uninstaller & Cache Suite"` bloat from `line 110` `.ed-status-safe` pill** — Shorten to `"2026 Buyer Guide · Mac & PC"` (`27` chars), and trim `line 161` to `"Free Mac Uninstaller · Drag-and-Drop"` (`36` chars).
3. **Cut 2 of the 3 repeated `7-Day Undo Quarantine` budget parentheticals (`lines 119, 134`)** — Retain full `"2–10 GB"` / `"5 GB default"` copy in `line 216` (`SEO-09` safe).
4. **Cut inline 64-char SHA-256 hex strings from `line 221`** — Move into a `<details>` drawer keeping `shasum`, `codesign`, `spctl`, `certutil`/`Get-AuthenticodeSignature`, `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, `/release-manifest.json`, and `docs/public-rules-catalog.json` (`SEO-09` compliant).

---

## 5. Pillar D: UI/UX Laws & Heuristics (Failed / Needs Work Only)

1. **Choice Overload & Hick's Law (`lines 120-125`):** 4 hero buttons compete above the table.
2. **Chunking & Cognitive Load (`lines 119, 155, 221`):** 152-word Quick Verdict + dense SHA-256 verification cell slow scanning.
3. **Fitts's Law (`lines 102-108, 121, 155`):** Shared Editorial Shell small breadcrumb/inline links (`<44px`), no inline CTA inside Card #1, and mobile CTA pushed below `y=844`.
4. **Information Scent (`lines 195-230`):** Table compares only SWEEPR vs Pearcleaner instead of all 5 listed alternatives.

---

## 6. Pillar E: SaaS Lifecycle, Privacy/Trust & Cross-Page Consistency

- **SaaS Lifecycle & Conversion:** Clean `?utm_source=alt_pearcleaner` + `sessionStorage('sweepr_selected_plan','annual')` (`lines 121-122`); missing Solo Annual (`£29.99/yr`) and Lifetime v1.x (`£79.99`) against `$0` open-source options (`DISC-02`).
- **Privacy / Telemetry "Irony" Check (`CRM-01`, `CRM-02`):** `Zero-Telemetry / Offline Mode` + open rule catalog claims vs `attribution.js` (`line 34`) pre-consent persistent cookies.
- **Cross-Page Consistency (`DISC-01`, `DISC-02`):**
  - `line 124` (`14-Day Refund Policy`) and `line 226` (`14-day refund`) are stale (`DISC-01`).
  - `line 226` and inline JS (`lines 302-304`) + `app.ts:1086` omit **Solo Annual (`£29.99/yr`)** and **Lifetime v1.x (`£79.99`)** (`DISC-02`).
- **Schema & Protected Locks (`SEO-08`, `SEO-09`):** `line 29` `ItemList` matches the 5 `<h3 class="ed-h3">` titles (`editorial-redesign-audit.test.ts:495-500`) and all Mac assertions (including `docs/public-rules-catalog.json`) pass; `SoftwareApplication` omits `"offers"` and `iOS`.

---

## 7. Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `server/public/alternatives/pearcleaner.html:7, 20, 25` | `5 Best Pearcleaner Alternatives (2026) — Safe Cache &amp; Undo Suite` | `5 Best Pearcleaner Alternatives (2026): Active Cache &amp; Undo` | Replaced title em-dash with colon cleanly across `<title>` and OG tags. | None |
| `server/public/alternatives/pearcleaner.html:110` | `2026 Buyer Guide &middot; macOS Uninstaller &amp; Cache Suite` | `2026 Buyer Guide &middot; Mac &amp; PC` | Shortened top status pill to 27 characters to prevent mobile overflow. | Prevents mobile `ed-status` pill overflow |
| `server/public/alternatives/pearcleaner.html:119` | `Pearcleaner is a lightweight open-source Swift app uninstaller for Mac, but uninstalling apps does not trim caches inside daily tools you keep installed. SWEEPR Cleaner targets the 10–65 GB sitting in active app caches, developer toolchains, and duplicate files while offering SWEEPR Free: Unlimited Temp & Browser Cache Clean (to OS Recycle Bin / Trash) and Pro 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits). Transparency-focused users get Zero-Telemetry / Offline Mode (telemetry_enabled: false default), an open rule catalog in docs/public-rules-catalog.json (71 rule groups / 455 path patterns (27 Windows / 225, 24 macOS / 114, 20 Linux / 116) + network-call disclosures), CLI installs via brew install --cask sweepr-cleaner and winget install Sweepr.SweeprCleaner, and 5-device coverage across macOS, Windows 11/10, Android, and iOS (Safari web companion / TestFlight beta).` | `<ul><li><strong>Best All-Round Upgrade:</strong> <strong>SWEEPR Cleaner</strong> trims 10 to 65 GB inside apps you <em>keep</em> installed with open rules (<code class="ed-code">docs/public-rules-catalog.json</code>), <strong>Zero-Telemetry / Offline Mode</strong>, <strong>SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean</strong>, and <strong>7-Day Undo Quarantine</strong> across 5 devices (macOS, Windows 11/10, Android &amp; iOS Safari web companion / TestFlight beta).</li><li><strong>Best $0 Mac Uninstallers:</strong> Pick <strong>AppCleaner</strong> for drag-and-drop removal, or pair <strong>OnyX</strong> and <strong>DaisyDisk</strong>.</li></ul>` | Condensed 152-word verdict into two scannable bullets preserving docs/public-rules-catalog.json and SEO-09 locks. | Preserves `SEO-09` strings (`docs/public-rules-catalog.json`, `Safari web companion / TestFlight beta`, `Unlimited Temp & Browser Cache Clean`) |
| `server/public/alternatives/pearcleaner.html:124` | `<a href="/refund" class="ed-btn-secondary btn-press">14-Day Refund Policy</a>` | `<p class="ed-hero-microcopy">Free tier ($0) &middot; Open rule catalog &middot; 30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)</p>` | Replaced meta-instruction with standalone microcopy including 6-Month 30-day refund parity. | Fixes `DISC-01` |
| `server/public/alternatives/pearcleaner.html:226` | `macOS, Windows 11/10, Android &amp; iOS (Safari web companion / TestFlight beta) (5 devices) &middot; SWEEPR Free: Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin / Trash) + <a href="/pricing" ...><span data-sweepr-pricing-cell>£49.99/yr (Save 58%), £38.99/6mo, or £9.99/mo</span></a> (<a href="/refund" ...>14-day refund</a>)` | `macOS, Windows 11/10, Android &amp; iOS (Safari web companion / TestFlight beta) (5 devices) &middot; SWEEPR Free ($0): Unlimited Temp &amp; Browser Cache Clean + <a href="/pricing"><span data-sweepr-pricing-cell>Solo £29.99/yr (1 Mac/PC), Pro £49.99/yr (5 devices), £79.99 Lifetime v1.x, £38.99/6mo, or £9.99/mo</span></a> (<a href="/refund">30-day guarantee; 14-day Monthly</a>)` | Added Solo (1 Mac/PC), Lifetime v1.x, and 30-day / 14-day Monthly guarantee parity. | Fixes `DISC-01` &amp; `DISC-02`; requires `app.ts:1086` update |
| `server/public/alternatives/pearcleaner.html:195` (5-Alternative Matrix header) | `(Missing: Side-by-Side table compares only SWEEPR vs Pearcleaner, omitting alternatives #2-#5)` | `<thead><tr><th>Tool</th><th>Free Tier</th><th>Key Strength</th><th>Undo Rollback</th><th>Platforms</th><th>Starting Price</th></tr></thead>` | Added 5-alternative quick matrix header covering SWEEPR, AppCleaner, CleanMyMac, OnyX, and DaisyDisk. | None (`SEO-08` `ItemList` aligned) |
| `server/public/alternatives/pearcleaner.html:238` (Missing PAA FAQ block) | `(Missing: no Pearcleaner alternatives PAA FAQ block)` | `<section class="ed-section"><h2>Frequently Asked Questions</h2><details><summary>Which Pearcleaner alternative cleans caches inside apps you keep?</summary><p>SWEEPR Cleaner targets 10 to 65 GB of active caches inside Discord, Chrome, Xcode, and ComfyUI using open rules in docs/public-rules-catalog.json and 7-Day Undo Quarantine.</p></details><details><summary>How does AppCleaner compare to Pearcleaner and SWEEPR?</summary><p>AppCleaner is a classic free drag-and-drop .app uninstaller like Pearcleaner, whereas SWEEPR pairs cross-OS uninstallation with ongoing temp, browser, GPU, and duplicate cleanup across Mac and Windows.</p></details></section>` | Added Pearcleaner alternatives PAA FAQ covering active app cache cleanup and AppCleaner parity. | Preserves `SEO-09` (`docs/public-rules-catalog.json`) |

---

## 8. Concrete Remediation Items

- **[P0]** `server/public/alternatives/pearcleaner.html:110, 161` & `server/public/sweepr-editorial.css:174-255, 383` — **Pillar E / Responsiveness** (`Effort: Low`, `Impact: High`): Shorten `lines 110 & 161` `.ed-status` pills, enable mobile pill wrapping, and fix systemic `+18px` header overflow on `390px`.
- **[P0]** `server/public/alternatives/pearcleaner.html:124, 226, 302-304` & `server/src/app.ts:1086` — **Pillar E / Consistency (`DISC-01`, `DISC-02`)** (`Effort: Low`, `Impact: High`): Fix stale `14-day` refund links and add **Solo Annual (`£29.99/yr`)** + **Lifetime v1.x (`£79.99`)** pricing parity.
- **[P1]** `server/public/alternatives/pearcleaner.html:117-126` — **Pillars B & D / Mobile Fold** (`Effort: Medium`, `Impact: High`): Condense 152-word Quick Verdict into 2 bullets and trim `.ed-actions` to 2 buttons so `Download Free Cleaner` clears `y=844` on mobile.
- **[P1]** `server/public/alternatives/pearcleaner.html:155, 221` — **Pillars B & C / Verification Drawer** (`Effort: Medium`, `Impact: Medium`): Deduplicate `docs/public-rules-catalog.json` / quarantine text, add inline CTA to Card #1, and move SHA-256 hex into `<details>` (`SEO-09` safe).
- **[P2]** `server/public/alternatives/pearcleaner.html:29, 195-230` — **Pillars A, C, E / Visual Proof & Schema** (`Effort: Medium`, `Impact: Medium`): Embed `/img/desktop-path-inspection.webp`, expand table to 5 alternatives, add FAQ (`FAQPage`), and add `"offers"` + `iOS` to `SoftwareApplication` JSON-LD (`SEO-08`).
