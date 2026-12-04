# Page Audit: `/share/win` (`share-win`)

## Header Metadata
- **Slug:** `share-win`
- **URL:** `/share/win` (query params: `?gb=...&culprit=...&ms=...&code=...`)
- **Source File & Line Range:** `server/src/app.ts:2896-2916` (`parseShareWinParams`), `2949-3042` (`app.get("/share/win")`)
- **Layout System:** Standalone Dark Emerald Inline SSR + HTML5 `<canvas>` (`#03110c` / `#062017`)
- **Strict Page Grade:** **D+**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **C-** (Good benchmark concept—reclaimed GB, top culprit, ms scan speed—**undermined** by labeling unverified arbitrary query params as `"VERIFIED STORAGE WIN"`!).
  - **Pillar B (Content Quality & UX Writing):** **C-** (Broken funnel promise: advertises `"+30 Days Free Pro Referral"` / `"Claim +30 Days Free SWEEPR Pro →"` on `/r/:code` -> `/order?ref=:code`, which `/order` never displays or honors visually!).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C** (`0px` overflow, `0` contrast fails, `0` mobile tap targets `<44px`, **but** `91ch` desktop / `87ch` tablet line length, and `<canvas id="winCanvas">` draws a half-empty 4-line card missing the 3 metric boxes shown in `/share/win.svg`!).
  - **Pillar D (34 UX Laws):** **D** (Violates Information Scent & Mental Model: clicking `"Claim +30 Days Free SWEEPR Pro →"` drops visitor onto `/order?ref=SWP-PRO30` showing full-price `£49.99` with zero mention of +30 days free! And `"📋 Copy Image"` fails silently in browsers without `ClipboardItem` or over non-HTTPS).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **F** (**`og:image` leaks `http://localhost:8787/share/win.svg?...`** in `viewport-data.json` because `app.ts:2952` uses `config.publicUrl`, which defaults to `http://localhost:8787` when `PUBLIC_URL` env is unset!; unverified query-param spoofing risk under `"Verified Storage Win"` label).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `SEO-05`, `CRM-01` (`?ref=` / `/r/:code`), `CRM-06` (`A14` post-clean referral loop).

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1440`) | `0px` (`scrollWidth: 768`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) | `0` (`0`) | `0` (`0`) |
| **Max Prose Line Length (`ch`)** | **`91ch`** (`p`) | **`87ch`** (`p`) | `38ch` (`p`) |
| **Min Font Size / `<12px` Count** | `12px` / `0` | `12px` / `0` | `12px` / `0` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Primary CTA Above Fold** | Yes (`y=689`) | Yes | Yes (`y=546`) |

### Verified Technical, OG & Functional Defects
1. **`og:image` / `og:url` Localhost Leak (`app.ts:2952-2988` & `viewport-data.json`):**
   - `viewport-data.json` records `ogImage: "http://localhost:8787/share/win.svg?gb=14.8%20GB&culprit=NVIDIA%20DXCache%20%2F%20ComfyUI%20%2F%20Xcode&ms=312&code=SWP-PRO30"`!
   - Root cause: `app.ts:2952` reads `config.publicUrl` (`process.env.PUBLIC_URL ?? "http://localhost:8787"` at `config.ts:139`). Whenever `PUBLIC_URL` is unset or localhost, social link previews emit `http://localhost:8787`!
2. **Missing `<link rel="canonical">` (`app.ts:2971-2990`):** No canonical link tag.
3. **Canvas vs SVG Visual Drift (`app.ts:3009-3025` vs `2927-2945`):**
   - `/share/win.svg` draws 3 styled metric boxes (`STORAGE RECLAIMED`, `TOP CULPRIT`, `SCAN SPEED`), whereas `<canvas id="winCanvas">` on `/share/win` only draws 4 raw `fillText()` lines with a giant blank gap between `y=255` and `y=540`!
4. **Silent Failure in `#copyCardBtn` (`app.ts:3026-3037`):** If `window.ClipboardItem` is missing (or `navigator.clipboard.write` rejects), clicking `"📋 Copy Image"` does literally nothing—no download fallback, no error message!
5. **`/download?ref=${safeCode}` Link Without `rel="nofollow"`?:** Wait—`app.ts:3004` HAS `rel="nofollow"` on `/download?ref=...` (good, complies with `SEO-04` parameterized `/download` rule!).

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Trust / Anti-Scareware Irony (`app.ts:2994`):**
  - Displays `"⚡ SWEEPR CLEANER · VERIFIED STORAGE WIN"` for any arbitrary URL query string (`?gb=999+GB&culprit=Virus`). Calling unsanitized, unsigned URL parameters `"VERIFIED"` undermines SWEEPR's credibility if abused or inspected by technical users.
- **Swap Test:** Specific CULPRIT examples (`NVIDIA DXCache / ComfyUI / Xcode`, `312 ms`) pass the Swap Test well when populated by the desktop app, though default values on bare `/share/win` look synthetic without explaining `"Sample benchmark"` vs `"User-shared scan"`.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Pass** | Headline immediately states GB reclaimed and culprit. |
| 2 | Write for Scannability | **Needs Work** | Summary `<p>` (`line 2998`) packs culprit, ms, and referral code onto one `91ch` line; canvas omits the 3 metric boxes. |
| 3 | Plain, Everyday Language | **Pass** | Clear wording. |
| 4 | Action-Oriented Labels | **Needs Work** | `"Claim +30 Days Free SWEEPR Pro →"` promises a reward `/order` doesn't show. |
| 5 | Focus on User Outcomes | **Pass** | Highlights hidden cache bloat reclaimed in 1 click. |
| 6 | Progressive Disclosure | **Pass** | Clean single card. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | Does not clarify *how* the `+30 Days Free Pro` works (applied automatically on checkout? free trial extension?) and `/order` ignores `?ref=`. `#copyCardBtn` gives zero feedback if clipboard API is unavailable. |
| 8 | Voice Consistent, Tone to Context | **Needs Work** | `"VERIFIED STORAGE WIN"` overclaims for an unauthenticated URL parameter card. |
| 9 | Write Conversationally | **Pass** | First-person shareable framing (`I Just Reclaimed...`). |
| 10 | Eliminate Redundancy | **Needs Work** | Repeats `I Just Reclaimed ${safeGb} with SWEEPR` in `<h1>` AND inside `<canvas>` immediately below it (`lines 2997, 3021`), plus `Referral: sweeprcleaner.com/r/...` in `<p>` and `<canvas>`. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Clean dark-emerald card (`0px` overflow, `0` contrast fails, `>=44px` buttons), **but**:
  - `<canvas id="winCanvas">` (`lines 3009-3025`) renders a half-empty rectangle (`y=255` to `y=540` is completely blank!) instead of rendering `/share/win.svg` or drawing the 3 metric cards cleanly.
  - `<p>` at `line 2998` reaches `91ch` on desktop (`87ch` on tablet).

### What to Delete / Cut
- **Delete** the word `"VERIFIED"` from `"⚡ SWEEPR CLEANER · VERIFIED STORAGE WIN"` (`app.ts:2994`) unless backed by an HMAC-signed scan receipt; replace with `"SWEEPR CLEANER · STORAGE SCAN SNAPSHOT"`.
- **Delete** the redundant `<h1>` / `<p>` duplication above the canvas OR draw the full 3-box benchmark card on `#winCanvas` (better: render the `<img>` of `/share/win.svg` directly and convert SVG->PNG on `"Copy Image"` / `"Download PNG"` so visual & OG image are 100% identical!).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Information Scent & Mental Model (Fail):** `"Claim +30 Days Free SWEEPR Pro →"` (`/r/:code` -> `/order?ref=:code`) leads to `/order`, which shows zero acknowledgment of `+30 Days Free`!
2. **Error Prevention / Feedback (Fail):** `#copyCardBtn` (`line 3028`) silently fails when `ClipboardItem` is unsupported or denied; needs `.catch()` fallback to PNG file download (`<a download="sweepr-storage-win.png">`).
3. **Reading Measure (Needs Work):** `91ch` desktop / `87ch` tablet prose line at `line 2998`.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Advocacy & Viral Loop (Stage 6 / `CRM-06` A14):**
  - `og:image` leaking `http://localhost:8787` breaks every Discord/Twitter/Slack/WhatsApp rich preview whenever `PUBLIC_URL` isn't set to `https://sweeprcleaner.com`!
  - Broken handoff between `/share/win` -> `/r/:code` -> `/order?ref=:code`: referral incentive promised here (`+30 Days Free Pro`) is invisible at destination `/order`.
  - No privacy/safety note clarifying that no file names or personal data leave the user's device unless shared in the card.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:2994` | `⚡ SWEEPR CLEANER · VERIFIED STORAGE WIN` | `SWEEPR CLEANER · STORAGE SCAN RESULT` | R1 Critic approved: removed misleading `"VERIFIED"` overclaim on unauthenticated URL parameters. | None |
| `app.ts:3003` | `Claim +30 Days Free SWEEPR Pro →` | `Claim Referral Bonus (+30 Days Pro) →` | R2 Refined: stripped parenthetical engineering pairing note from CTA string. | `SEO-04` (`rel="nofollow"` preserved), `CRM-01` |
| `app.ts:3005` | `📋 Copy Image` | `Default: Copy Card Image` / `Clipboard fallback: Save Card PNG` | R2 Refined: replaced ambiguous slash label with clear verb-object labels for primary and fallback states. | None |

---

## Concrete Remediation Items

- **[P0] Fix `og:image` / `og:url` `localhost:8787` leak (`server/src/app.ts:2952`):**
  - *Principle:* Pillar E OpenGraph / Social Sharing & SEO.
  - *Effort / Impact:* Low / Critical.
  - *Exact Fix:* Resolve public origin safely: if `config.publicUrl` starts with `http://localhost` or `http://127.0.0.1` in production/canonical OG tags (or derive from request `Host`/`X-Forwarded-Proto` when non-local, falling back to `https://sweeprcleaner.com`), emit `https://sweeprcleaner.com/share/win.svg?...` instead of `localhost:8787`.
- **[P0] Honor `?ref=` `+30 Days Free Pro` visually on `/order` (or align `/share/win` CTA copy) (`server/public/order.html`, `server/src/app.ts:3003`):**
  - *Principle:* Pillar D Information Scent & Pillar E Referral Advocacy (`CRM-01`, `CRM-06`).
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Render a referral confirmation banner on `order.html` whenever `?ref=` is present (or wire referral promo code automatically).
- **[P1] Unify `<canvas>` with `/share/win.svg` 3-card layout, remove `"VERIFIED"` overclaim, and add PNG download fallback on `#copyCardBtn` (`server/src/app.ts:2994, 3009-3038`):**
  - *Principle:* Pillar A Honesty, Pillar C Visual Polish & Pillar D Error Prevention.
  - *Effort / Impact:* Medium / Medium.
  - *Exact Fix:* Draw the 3 metric boxes onto `#winCanvas` (matching `/share/win.svg`) or render `<img src="/share/win.svg?...">` and export PNG via canvas on click; add a `.catch()` fallback that triggers a PNG download if `navigator.clipboard.write` fails; constrain `<p>` width to `max-width: 65ch`.
