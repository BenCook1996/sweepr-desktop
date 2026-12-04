# Page Audit: `/giveaway` (`giveaway`)

## Header Metadata
- **Slug:** `giveaway`
- **URL:** `/giveaway` (alias: `/redeem/gotd`)
- **Source File & Line Range:** `server/src/giveaway.ts:638-926` (mounted at `server/src/app.ts:3391-3392`)
- **Layout System:** Standalone Inline SSR Light-Emerald Card (`#f6faf7` background, `#059669` primary)
- **Strict Page Grade:** **C-**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **B** (Authentic Giveaway of the Day workflow, names `SWEEPRCleaner.exe`, `6.76 MB native Rust installer`, `SSL.com Authenticode signed`, and honest non-commercial 1-PC / 6-month limits).
  - **Pillar B (Content Quality & UX Writing):** **D** (**Literal duplicate code bug:** `"with Giveaway Key GOTD-2026-SWEEPR (or GOTD-2026-SWEEPR)"` at `giveaway.ts:830` because `safeKey` and `safePromo` are identical!; leaves active activation form enabled even when `"Giveaway Window Ended"`!).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C-** (`3` WCAG AA contrast failures including primary CTA `#gotdBtn` `#ffffff` on `#059669` = **`3.77:1`**; `100ch` desktop / `78ch` tablet prose measure; missing `og:image` & `canonical`; `suite-grid` cross-sells external VPN/Deepblock sites below upgrade CTA).
  - **Pillar D (34 UX Laws):** **D** (Fails Error Prevention when `isOpen === false` by inviting users to submit a form that guarantees a `giveaway_window_closed` error; `<input>` fields lack `<label>` tags; `5` mobile tap targets `<44px`; `resBox.innerHTML` injects unescaped `d.message`).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **C** (Strong T+3d / T-14d / T-3d `GOTD50` lifecycle nurture in `giveaway.ts:342-595`, but page omits SmartScreen 2-step tip and SHA-256 checksum right where GOTD users download `SWEEPRCleaner.exe`, and `resBox` lacks a direct `/download` CTA after activation).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `CRM-07`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / `noindex, follow` | `200` / `noindex, follow` | `200` / `noindex, follow` |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1425`) | `0px` (`scrollWidth: 753`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) | `0` (`0`) | **`5` (`3`)** |
| **Max Prose Line Length (`ch`)** | **`100ch`** (`li`) | **`78ch`** (`li`) | `42ch` (`p`) |
| **Min Font Size / `<12px` Count** | `13px` / `0` | `13px` / `0` | `13px` / `0` |
| **WCAG AA Contrast Fails** | **`3`** | **`3`** | **`3`** |
| **Primary CTA Above Fold** | Yes (`y=38`) | Yes (`y=38`) | Yes (`y=36`) |

### Verified Bugs & Accessibility Failures
1. **3 WCAG 2.2 AA Contrast Failures (`viewport-data.json`):**
   - `button#gotdBtn.primary` (`giveaway.ts:738-747, 836`): `#ffffff` on `#059669` = **`3.77:1`** (fails `4.5:1` AA!).
   - `.upgrade-banner` `h2` (`1.05:1`) and `p` (`1.08:1`): flagged in automated scan because `.upgrade-banner` (`giveaway.ts:777`) defines `background: linear-gradient(135deg, #064e3b 0%, #047857 100%)` without a solid `background-color: #064e3b;` fallback!
2. **Duplicate Key Copy Bug (`giveaway.ts:641-642, 830`):**
   - `const safeKey = escapeHtml(cfg.promo_code);` and `const safePromo = escapeHtml(cfg.promo_code);` are identical, rendering verbatim: `"Enter your email below with Giveaway Key GOTD-2026-SWEEPR (or GOTD-2026-SWEEPR)"`!
3. **Closed Giveaway Window UX Trap (`giveaway.ts:827-837`):**
   - By default (`window_end_ts: 0`, `allow_preview_redemption: false`), `isOpen` is `false`. The badge says `"Giveaway Window Ended"`, yet the form (`#gotdForm`), `"Enter your email below..."` copy, and `"Activate 6-Month Pro →"` button remain active—trapping visitors into submitting only to receive a `giveaway_window_closed` error!
4. **5 Mobile Tap Targets `<44×44px` (`3` `<24×24px`):**
   - `a.brand` (`161×31px`), `button#gotdBtn.primary` (`284×43px`), `a` `SWEEPRCleaner.exe` (`129×19px`), `a` `Explore SWEEPR Deepblock →` (`191×18px`), `a` `Explore SWEEPR VPN →` (`151×18px`).
5. **Accessibility & XSS Hardening (`giveaway.ts:834-835, 904`):**
   - `#gotdEmail` and `#gotdKey` have no `<label>` or `aria-label` attributes.
   - `resBox.innerHTML = '<strong>✓ Activated!</strong> ' + (d.message || '') + ...` (`line 904`) uses `.innerHTML` with raw server text instead of safe DOM nodes (`textContent`).
   - Missing `<link rel="canonical">` and `og:*` tags; `/order?plan=annual&coupon=GOTD50` link (`line 858`) lacks `rel="nofollow"` (`SEO-04` requires `rel="nofollow"` on every `/order` link!).

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test:** Clearly grounded in SWEEPR + Giveaway of the Day specifics (`GOTD-2026-SWEEPR`, `6.76 MB native Rust installer`, `SSL.com Authenticode signed`, `5-Device Annual Pro Plan` `GOTD50`).
- **Missing Proof of Work:** Mentions `SSL.com Authenticode signed` (`line 844`) but omits the actual SHA-256 checksum (`SWEEPR_WINDOWS_EXE_SHA256`, which `giveaway/readme.txt:609` already includes!) and omits the 2-step Windows SmartScreen tip (`More info` -> `Run anyway`) needed by GOTD installers.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Needs Work** | When `isOpen === false`, front-loads an active form for an expired giveaway instead of clearly pivoting to the 50% off `GOTD50` offer. |
| 2 | Write for Scannability | **Pass** | Good 3-step numbered list inside `.steps-box` (`line 843`). |
| 3 | Plain, Everyday Language | **Pass** | Clear, straightforward steps. |
| 4 | Action-Oriented Labels | **Pass** | `"Activate 6-Month Pro →"`, `"Claim 50% Off 5-Device Pro →"`. |
| 5 | Focus on User Outcomes | **Pass** | Contrasts 1-PC non-commercial license vs 5-Device Annual Pro (`GOTD50`). |
| 6 | Progressive Disclosure | **Pass** | Clean hierarchy from redemption -> steps -> Pro upgrade -> suite cards. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | Duplicate `"GOTD-2026-SWEEPR (or GOTD-2026-SWEEPR)"` (`line 830`) confuses users; closed-window state leaves form unlocked; no SmartScreen/SHA-256 help near `/download`. |
| 8 | Voice Consistent, Tone to Context | **Pass** | Friendly partner welcome tone. |
| 9 | Write Conversationally | **Pass** | Clear second-person tone. |
| 10 | Eliminate Redundancy | **Fail** | Literally repeats `GOTD-2026-SWEEPR` twice in the same sentence (`line 830`) and again in step 3 (`line 846`). |

---

## Pillar C — Visual Design & Signal-to-Noise

- Clean light-emerald card (`#f6faf7`) with zero decorative orbs, but `#059669` primary button fails WCAG AA (`3.77:1`), `li` elements stretch to `100ch` on desktop, and the two external cross-sell cards (`SWEEPR Deepblock` + `SWEEPR VPN`, `lines 863-874`) pull attention away from `/download` and the `GOTD50` upgrade banner.

### What to Delete / Cut
- **Delete** the duplicate `(or ${safePromo})` clause at `giveaway.ts:830`.
- **Cut** `#gotdForm` submission UI when `isOpen === false` (replace with a clear `"This 24-hour Giveaway window has ended"` notice and keep the 50% off `GOTD50` upgrade CTA as the primary action).
- **Cut** emoji prefixes (`🎁`, `🛡️`, `⚡`) from badges and headings (`lines 823, 865, 870`) to align with editorial cleanliness.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Error Prevention (Fail):** Rendering an active redemption form when `isOpen === false` guarantees user error on submit; missing `<label>` attributes on inputs; `#gotdBtn` contrast `3.77:1`.
2. **Fitts's Law (Needs Work on Mobile):** `5` mobile targets `<44px` (`#gotdBtn` `43px`, brand `31px`, inline links `18–19px`).
3. **Reading Measure / Typography (Needs Work):** `.steps-box li` reaches `100ch` on `1440px` desktop (`78ch` on `768px` tablet).

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Giveaway-to-Pro Conversion Funnel (`CRM-07`):**
  - `giveaway.ts` has an impressive automated lifecycle engine (`redeemGiveawayLicense`, `T+3d`, `T-14d`, `T-3d`, and 2nd-PC device limit upsell emails), all feeding `/order?plan=annual&coupon=GOTD50`.
  - **Page-Level Gaps:**
    1. `#gotdUpgradeLink` (`giveaway.ts:858`) lacks `rel="nofollow"` (`SEO-04` violation!).
    2. After successful redemption (`line 904`), `#gotdResult` displays the message but gives **no direct Download button** right inside `#gotdResult`!
    3. `giveaway.ts:844` links `/download` without SmartScreen `More info -> Run anyway` guidance or `SWEEPR_WINDOWS_EXE_SHA256`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `giveaway.ts:830` | `Welcome Giveaway of the Day community! Enter your email below with Giveaway Key GOTD-2026-SWEEPR (or GOTD-2026-SWEEPR) to unlock 6 months of SWEEPR Cleaner Pro on your Windows PC.` | `Welcome ${safePartner} readers. Enter your email with Giveaway Key <span class="key-pill">${safeKey}</span> to unlock 6 months of SWEEPR Cleaner Pro on 1 Windows PC.` | R1 Critic approved: eliminated `GOTD-2026-SWEEPR (or GOTD-2026-SWEEPR)` duplicate bug while keeping clear 1-PC 6-month scope. | None |
| `giveaway.ts:827-837` (when `!isOpen`) | *(Shows active `#gotdForm` under `"Giveaway Window Ended"` badge)* | `This 24-hour ${safePartner} giveaway has ended. You can still try SWEEPR Free on Windows & Mac, or claim 50% off 5-Device Annual Pro with code ${safeCoupon}.` | R1 Critic approved: cleanly pivots expired giveaway visitors to SWEEPR Free and `GOTD50` 5-Device Annual Pro (`SEO-04` compliant). | `SEO-04` (`rel="nofollow"` on `/order` link) |

---

## Concrete Remediation Items

- **[P0] Fix `#gotdBtn` WCAG AA contrast (`#059669` -> `#047857` = `5.48:1`), `.upgrade-banner` solid fallback, and duplicate `safeKey`/`safePromo` bug (`server/src/giveaway.ts:660, 739, 777, 830`):**
  - *Principle:* WCAG 2.2 AA 1.4.3 & Pillar B Accuracy.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Set `button.primary` background to `#047857` (`hover: #065f46`), add `background-color: #064e3b;` before `linear-gradient` on `.upgrade-banner`, remove `(or ${safePromo})` at `line 830`, and add `rel="nofollow"` on `#gotdUpgradeLink` (`line 858`) per `SEO-04`.
- **[P0] Disable/replace `#gotdForm` when `!isOpen` & add `<label>` + safe DOM rendering (`server/src/giveaway.ts:827-840, 904`):**
  - *Principle:* Pillar D Error Prevention & WCAG 2.2 AA 1.3.1/4.1.2.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Conditionally render the `GOTD50` + `/download` fallback card instead of `#gotdForm` when `!isOpen`; add `<label for="gotdEmail">` and `<label for="gotdKey">`; replace `resBox.innerHTML` (`line 904`) with safe `textContent` construction + a direct `<a href="/download">` CTA.
- **[P1] Add SHA-256 + SmartScreen tip, constrain prose `<=70ch`, and enlarge mobile tap targets (`>=44px`) (`server/src/giveaway.ts:685, 743, 816, 841-848`):**
  - *Principle:* Pillar C Measure, Pillar D Fitts's Law & Pillar E SmartScreen Trust.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Set `max-width: 65ch` on `.steps-box li` and `.sub`; set `min-height: 44px` on `#gotdBtn` and inline padding on links; add SmartScreen 2-step note and `SWEEPR_WINDOWS_EXE_SHA256` inside `.steps-box`.
