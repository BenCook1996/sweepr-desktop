# Page Audit: `/ios-app` (`ios-app`)

## Header Metadata
- **Slug:** `ios-app`
- **URL:** `/ios-app`
- **Source File & Line Range:** `server/src/app.ts:2370-2652`
- **Layout System:** Standalone Mobile PWA Inline SSR (`light`/`dark` CSS variables + 3-tab fixed bottom nav)
- **Strict Page Grade:** **D+**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **C** (Honest Safari limitations disclosure + real client-side Web Crypto SHA-256 file deduplication, **undermined by** the giant glowing `"SMART SCAN"` power-orb cliché that screams mobile cleaner theatre).
  - **Pillar B (Content Quality & UX Writing):** **C** (Clear plain-language disclosure inside `<details>`, but empty initial scan says `"0 B / Web Storage Clean"`, `"Pro Activated on this iPhone / iPad!"` unlocks nothing on the PWA, and inputs have placeholder-only labels).
  - **Pillar C (Visual Design & Signal-to-Noise):** **D** (`0` `<h1>` tags; `c3-power-orb` radial-gradient triggers `1.09:1` automated contrast fail; `7` sub-`12px` text nodes; `3` mobile tap targets `<44px`; giant glowing orb dominates over the actual photo-dedup picker).
  - **Pillar D (34 UX Laws):** **D** (Violates Jakob's Law & Mental Model: primary orb runs before selecting photos so it always shows `"0 B"` on first tap; `<input>` fields lack `<label>` tags; `maximum-scale=1,user-scalable=no` blocks pinch-to-zoom!).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **F** (**Hardcoded `http://127.0.0.1:8788/api/support/contact` fallback in production JS** at `app.ts:2600`! Missing `<meta name="description">`, `<link rel="canonical">`, `og:*`, `<meta name="robots">`, and `<h1>`; `user-scalable=no` violates WCAG 2.2 AA 1.4.4).
- **Protected Registry IDs Touched / Applicable:** `SEO-05`, `CRM-07`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1440`) | `0px` (`scrollWidth: 768`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) | `0` (`0`) | **`3` (`1`)** |
| **Max Prose Line Length (`ch`)** | `0` *(no `<p>` prose measured in body)* | `0` | `0` |
| **Min Font Size / `<12px` Count** | `11px` / **`7`** | `11px` / **`7`** | `11px` / **`7`** |
| **WCAG AA Contrast Fails** | **`1`** (`#orbTxt` `1.09:1`) | **`1`** | **`1`** |
| **Primary CTA Above Fold** | Yes (`#scanBtn` `y=351`) | Yes | Yes (`#scanBtn` `y=315`) |

### Verified Technical, Accessibility & Security Bugs
1. **Zero `<h1>` Elements (`h1Count: 0` in `viewport-data.json`):** `#scanHeadline` (`app.ts:2428`) is a `<div>`, leaving the document with **0** `<h1>` headings (WCAG 1.3.1 / 2.4.6 failure).
2. **Zoom Blocked (`app.ts:2376`):** `<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">` disables pinch-to-zoom—direct **WCAG 2.2 AA 1.4.4 (Resize Text)** violation!
3. **Production JS Localhost Leak (`app.ts:2600`):** `sendCleanerIosSupport()` iterates `for(const u of ['/v1/support','http://127.0.0.1:8788/api/support/contact'])` — ships a hardcoded loopback `127.0.0.1:8788` URL in production HTML!
4. **Missing Meta Tags (`app.ts:2375-2386`):** Missing `<meta name="description">`, `<meta name="robots" content="noindex, nofollow">`, `<link rel="canonical">`, and `og:*` tags.
5. **Contrast & Tap Targets:**
   - `span#orbTxt.mono` (`1.09:1` automated fail because `.c3-power-orb` at `app.ts:2398` uses `background: var(--orb-bg)` radial-gradient with no `background-color: #0d6847` fallback).
   - `3` mobile tap targets `<44×44px`: `button.icon-btn` (`38×38px`, `line 2393`), `button#pickFilesBtn` (`358×40px`, `line 2441`), `<summary>` (`328×16px`, `line 2443`).
   - `7` text nodes `<12px`: `#proBadge` (`11px`), `.badge` (`11px`), `#orbTxt` (`11.5px`), `View ▾` (`11px`), and the 3 bottom nav labels (`11px`).
6. **Missing `<label>` Tags (`app.ts:2462-2474`):** `#emailInput`, `#codeInput`, `#supEmail`, and `#supMsg` rely purely on `placeholder` attributes with zero `<label>` or `aria-label`.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test & Anti-Scareware Friction:**
  - *Strengths:* Honest technical transparency in `<details>` (`"No Native App Store Access: iOS Safari cannot scan other apps directly — use the Windows or Mac app for full system cleanup"`, `line 2447`) and genuine client-side `crypto.subtle.digest('SHA-256', buf)` duplicate detection (`lines 2546-2556`).
  - *AI / Scareware Template Tell:* The massive `156×156px` glowing `.c3-power-orb` (`box-shadow: ... 0 0 0 14px var(--orb-ring)`, `line 2398`) reading `"SMART SCAN"` mimics fake iOS "RAM booster / cleaner" scareware UIs, clashing directly with SWEEPR's anti-scareware positioning!

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Needs Work** | `"Tap to Scan Storage"` (`line 2428`) suggests full iPhone storage scan before the tiny muted line reveals it only checks `"selected photos"` and `"browser origin storage"`. |
| 2 | Write for Scannability | **Pass** | Clean single-screen tab structure (`Clean`, `Profile`, `Support`). |
| 3 | Plain, Everyday Language | **Needs Work** | `"clears browser origin storage"` (`line 2429`) and `"StorageManager quota, Cache API & IndexedDB"` (`line 2501`) are developer jargon for everyday iPhone users. |
| 4 | Action-Oriented Labels | **Needs Work** | `"SMART SCAN"` is generic; `"Clean Temporary Files & Duplicate Report"` (`line 2450`) is wordy—and notice `cleanIosStorage()` (`line 2582`) does **not** actually export a downloadable report or delete Photos (iOS Safari cannot delete from Photos Library!), it just prints filenames into `#scanOut`! |
| 5 | Focus on User Outcomes | **Needs Work** | Doesn't tell the user *how* to delete the found duplicates (e.g., `"Open Apple Photos and search these filenames to delete them"`). |
| 6 | Progressive Disclosure | **Pass** | Good `<details>` disclosure for `"What We Check for You"`. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | Clicking `SMART SCAN` before picking photos always shows `"Web Storage Clean"` (`0 B`), making the app feel broken; `activateIos()` claims `"Pro Activated on this iPhone / iPad!"` (`line 2639`) when the PWA has zero Pro-locked features! |
| 8 | Voice Consistent, Tone to Context | **Needs Work** | Mixes technical browser terms with fake-feeling `"SMART SCAN"` orb copy. |
| 9 | Write Conversationally | **Pass** | Direct and helpful. |
| 10 | Eliminate Redundancy | **Pass** | Compact copy. |

---

## Pillar C — Visual Design & Signal-to-Noise

- **Visual Craft:** Clean light/dark theme tokens and bottom tab bar, but the `156×156px` radial-gradient power orb (`c3-power-orb`) is pure visual theatre—it takes up the entire center stage while the *actually useful* control (`Select Photos or Videos to Check for Exact Duplicates`) is pushed down into a small `40px` card at the bottom!

### What to Delete / Cut
- **Delete** the hardcoded `'http://127.0.0.1:8788/api/support/contact'` fallback URL (`app.ts:2600`).
- **Delete** `maximum-scale=1,user-scalable=no` from `<meta name="viewport">` (`app.ts:2376`).
- **Delete / Replace** the glowing `156×156px` `.c3-power-orb` `"SMART SCAN"` button (`app.ts:2432-2437`) with a clear, honest two-step card: (1) `"Check Selected Photos for SHA-256 Duplicates"` button + (2) `"Clear Safari Site Cache"`.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Mental Model (Fail):** Users expect `"SMART SCAN"` to scan their iPhone storage; instead it scans the SWEEPR webpage's own `0 B` `localStorage`/`caches` unless they first click the smaller button below it (`#pickFilesBtn`).
2. **Error Prevention / Honesty (Fail):** `#cleanBtn` text says `"Clean Web Cache & Export Duplicate Report"` (`line 2528`), yet `cleanIosStorage()` (`lines 2561-2590`) does **not** export any file or clear Apple Photos—and wipes `duplicateFileNames` immediately (`line 2584`), leaving the user with only a truncated one-line text string in `#scanOut`!
3. **Fitts's Law (Needs Work):** `icon-btn` (`38×38px`), `pickFilesBtn` (`40px`), and `summary` (`16px`) are `<44px` on mobile.
4. **Accessibility (Fail):** `0` `<h1>` tags, `user-scalable=no`, and 4 unlabeled inputs.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Mobile Companion & Honest Capability Parity:**
  - `cleanIosStorage()` (`line 2580`) calls `sessionStorage.clear()`, and `getDevId()` stores device ID in `localStorage` (`sweepr_cln_ios_id`)—safe, zero third-party trackers (`PrivacyInfo.xcprivacy` aligned).
  - However, linking an account via OTP/QR in `Profile` (`view-account`) prints `"Pro Activated on this iPhone / iPad!"` without showing device slots used or giving a link back to `/dashboard` or `/download` for PC/Mac!
  - Hardcoded `http://127.0.0.1:8788` in `sendCleanerIosSupport()` (`line 2600`) triggers mixed-content / private-network access failures if `/v1/support` fails.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:2428` (`div#scanHeadline` -> `<h1>`) | `Tap to Scan Storage` | `Find exact duplicate photos privately on-device` | R2 Refined: added on-device privacy mechanism to iOS H1 so it passes the Competitor Swap Test. | None |
| `app.ts:2429` | `Checks selected photos for exact duplicates & clears browser origin storage (no App Store app yet)` | `Runs a private, on-device SHA-256 check on photos you select (plus clears this browser tab's cache).` | R1 Critic approved: plain-language explanation of private on-device SHA-256 checking and Safari tab cache limits. | None |
| `app.ts:2435` | `SMART SCAN` | `Check Browser Cache` | R2 Refined: stripped layout meta-instruction from button label copy. | None |
| `app.ts:2528` | `Clean Web Cache & Export Duplicate Report (${label})` | `Clear Browser Cache & List Duplicates (${label})` | R1 Critic approved: honest action label removing false file-export claim. | None |
| `app.ts:2639` | `Pro Activated on this iPhone / iPad!` | `Device linked to your SWEEPR account. Manage slots or download desktop apps at sweeprcleaner.com/dashboard.` | R1 Critic approved: honest account-link confirmation directing users to `/dashboard` for desktop slots and downloads. | None |

---

## Concrete Remediation Items

- **[P0] Remove `http://127.0.0.1:8788` fallback, remove `user-scalable=no`, add `<h1>`, and add `<label>` tags (`server/src/app.ts:2376, 2428, 2462-2474, 2600`):**
  - *Principle:* WCAG 2.2 AA (`1.3.1`, `1.4.4`, `4.1.2`) & Production Security Hygiene.
  - *Effort / Impact:* Low / Critical.
  - *Exact Fix:* Remove `'http://127.0.0.1:8788/api/support/contact'` at `line 2600`; set viewport meta to `width=device-width,initial-scale=1,viewport-fit=cover`; change `<div id="scanHeadline">` (`line 2428`) to `<h1 id="scanHeadline">`; add explicit `<label for="...">` elements for `#emailInput`, `#codeInput`, `#supEmail`, `#supMsg`; add `background-color: #0d6847` fallback on `.c3-power-orb`.
- **[P1] Refocus UX on Photo/Video SHA-256 Dedup over "Smart Scan" orb & fix duplicate list persistence (`server/src/app.ts:2432-2455, 2561-2590`):**
  - *Principle:* Pillar A Anti-Scareware Authenticity & Pillar D Mental Model.
  - *Effort / Impact:* Medium / High.
  - *Exact Fix:* Promote `"Select Photos or Videos to Check for Exact Duplicates"` (`>=44px` height) as the primary hero action, render found duplicates in a persistent copyable list (so users can actually find them in Apple Photos instead of losing them inside `#scanOut`), and add `<meta name="description">`, `<meta name="robots" content="noindex, nofollow">`, and `<link rel="canonical" href="https://sweeprcleaner.com/ios-app">`.
- **[P2] Enlarge mobile tap targets (`icon-btn` `44×44px`, `summary` `min-height:44px`) & bump `11px` fonts to `12px` (`server/src/app.ts:2393-2403, 2441-2443`):**
  - *Principle:* Pillar D Fitts's Law & Pillar C Typography.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Resize `.icon-btn` to `44px × 44px`; set `min-height: 44px` on `summary` and `#pickFilesBtn`; raise `.badge` and `.nav-tab` font-size to `12px`.
