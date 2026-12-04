# Page Audit: `/order` (`order`)

## Header Metadata
- **Slug:** `order`
- **URL:** `/order` (aliases: `/order.html`, `/checkout`)
- **Source File & Line Range:** `server/public/order.html:1-3604` (served at `server/src/app.ts:971-978`)
- **Layout System:** Legacy Tailwind (`/vendor/tailwind.min.css`) + `server/public/style.css` + inline CSS (`order.html:108-326`)
- **Strict Page Grade:** **C-**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **B-** (Strong genuine product proof like 6.76 MB Rust, 71 rules, 7-day Undo Quarantine, and real UI screenshot `/img/desktop-quarantine-undo.webp`, diluted by aggressive TCO/competitor wall of text inside the checkout receipt and hidden `<h1>`).
  - **Pillar B (Content Quality & UX Writing):** **C** (Dense promotional prose inside checkout; uppercase `PURCHASE SECURELY` / `CLAIM DISCOUNT` CTAs; dead `billingAddress` JS references; inconsistent refund copy between 30-day main sheet and 14-day exit modal).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C-** (11 WCAG AA contrast failures, `171ch` footer line length, infinite `greenPulse` CTA animation, dark-mode neon gradient exit modal clashing with light stone-sage checkout sheet).
  - **Pillar D (34 UX Laws):** **C-** (Choice overload across 5 plans + 2 add-ons + promo box + 30-second/90-second/exit-intent rescue bar + exit modal; `16×16px` mobile checkboxes violating Fitts's Law; missing visible `<h1>`).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **D** (Pre-consent persistent cookies via `attribution.js`, silent `POST /api/lead` on `#email` `blur` before consent checkboxes, missing `?ref=` referral reward confirmation from `/r/:code`, and `Permissions-Policy` `shared-autofill` browser warning).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `SEO-05`, `SEO-08`, `CRM-01`, `CRM-02`, `CRM-03`, `CRM-04`, `CRM-05`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1425`) | `0px` (`scrollWidth: 753`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) | `0` (`0`) | **`23` (`14`)** |
| **Max Prose Line Length (`ch`)** | **`171ch`** (`p.text-gray-400`, `1104px`) | **`109ch`** (`p.text-gray-400`) | `53ch` (`p.text-gray-400`) |
| **Min Font Size / `<12px` Count** | `10px` / **`28`** | `10px` / **`37`** | `10px` / **`36`** |
| **WCAG AA Contrast Fails** | **`11`** | **`11`** | **`11`** |
| **Primary CTA Above Fold** | Yes (`#planCardAnnual` `y=125`) | Yes (`y=125`) | Yes (`#mobileSummaryToggleBtn` `y=105`) |

### Verified Technical & Accessibility Findings
1. **Hidden `<h1>` Tag (`order.html:357-360`):** The sole `<h1>` (`<h1 id="bannerTitle">Clean up to 5 devices</h1>`) sits inside `<div class="hidden">`, while the visible heading is `<h2>` (`#orderPlanDeviceHeading` at `order.html:432`). Screen readers and document-outline tools encounter no visible `<h1>`.
2. **11 WCAG 2.2 AA Contrast Failures (Desktop, Tablet & Mobile):**
   - `span.text-gray-300` (`·` in header, `order.html:352`): `#d1d5db` on `#ffffff` = **`1.47:1`** (req `4.5:1`).
   - `span.text-[#0079c1]` (`Pal` inside PayPal button, `order.html:623`): `#0079c1` on `#ffc439` = **`2.93:1`** (req `4.5:1`).
   - `span.text-[#EA4335].font-bold` (`o` and `e` in Google Pay fallback button, `order.html:632`): `#ea4335` on `#202124` = **`4.10:1`** (req `4.5:1`).
   - `span.flex-shrink.mx-4.text-xs` (`OR` divider, `order.html:824`): `#9ca3af` on `#eff1ee` = **`2.24:1`** desktop / `#ffffff` = **`2.54:1`** mobile.
   - `span.text-gray-400.font-normal` (`(For instant license key)`, `order.html:885`): `#9ca3af` on `#eff1ee` = **`2.24:1`** desktop / **`2.54:1`** mobile.
   - `span.w-3.5.h-3.5.rounded-full` (CVV `i` tooltip badge, `order.html:920`): `#6b7280` on `#eff1ee` = **`4.26:1`** (req `4.5:1`).
   - `span#submitBtnText.uppercase` (`order.html:989`): Automated audit reads **`1.14:1`** (`1.0:1` mobile) because `.btn-purchase` (`order.html:201`) defines `background: linear-gradient(...)` with no `background-color: #0d6847;` fallback.
   - Mobile intro bar separator `span.text-gray-400` (`·`, `order.html:780`): `#9ca3af` on `#f8f9f7` = **`2.40:1`**.
3. **23 Mobile Tap Targets `<44×44px` (`14` `<24×24px`):**
   - `input#o2MobileBatCheckbox` (`order.html:804`) & `input#o2MobileCloudCheckbox` (`order.html:812`): `16×16px` checkboxes (though wrapped in `<label>`).
   - `input#termsConsent` (`order.html:966`) & `input#legalConsent` (`order.html:973`): `16×16px`.
   - `button#o2MobileWelcomeBtn` (`order.html:771`): `126×26px`.
   - `button#claimIntroRescueBtn` (`order.html:784`): `159×24px`.
   - `input#email` (`316×42px`), `input#fallbackCardNumber` (`316×42px`), `input#fallbackCardExpiry` (`152×42px`), `input#fallbackCardCvc` (`152×42px`), `input#cardName` (`179×42px`).
4. **Meta Robots Discrepancy (`order.html:9` vs `app.ts:972`):** `<meta name="robots" content="noindex, follow">` in HTML conflicts slightly with HTTP header `X-Robots-Tag: noindex, nofollow`.
5. **Dead `billingAddress` DOM References (`order.html:2186, 2198, 2213, 3485, 3521, 3543, 3556`):** Comment at `order.html:933` notes street address was removed (`Zero Street Address Friction — CHK-01`), yet 7 JS blocks still query `#billingAddress`.
6. **External Assets & Console/Security Warnings:** Loads `https://js.stripe.com/v3/` and `https://pay.google.com/gp/p/js/pay.js` (expected for Stripe/GPay). Browser logs `[security/warning] Error with Permissions-Policy header: Unrecognized feature: 'shared-autofill'`.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Competitor Swap Test:**
  - *Hidden H1 / Heading (`order.html:358, 432`):* `"Clean up to 5 devices"` + `"Clears leftover junk files, removes duplicate photos, and speeds up slow startup times safely."` — **Fails Swap Test**. Any cleaner (CCleaner, TotalAV, Avast Cleanup) can make this generic claim.
  - *Section `"Why a Subscription?"` (`order.html:461-476, 790-797`):* Strong differentiation (`71 Audited Rules`, `455 Path Patterns`, `6.76 MB Native Rust`, `Windows 11 (25H2)`, `ComfyUI/Ollama`, `7-Day Undo Quarantine 2–10 GB budget, O(1) move`, `telemetry_enabled = false`), which **passes** the Swap Test—except its placement inside the checkout receipt column turns the checkout sheet into a dense comparison article.
  - *`orderTcoBanner` (`order.html:439-441`):* Good concrete TCO proof (`$19→$99/yr` vs SWEEPR flat renewal), though hardcoding `$116.98 / £89.98` while the page dynamically switches across 30 currencies creates currency mismatches for EUR/JPY/CAD buyers!
- **Missing Proof of Work:** No link or inline badge to `/trust` SHA-256 checksum or SSL.com IV cert (`CN=Benjamin Cook`) right in the checkout trust strip; `256-Bit SSL` (`order.html:1002`) is generic cliché copy when `"Processed by Stripe · PCI-DSS Level 1"` is the real mechanism.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Needs Work** | Visible `<h2>` is generic (`Clean up to 5 devices`); key price/renewal/refund info is buried across 4 stacked callouts. |
| 2 | Write for Scannability | **Fail** | Left column stacks 6 dense text boxes (`orderTcoBanner`, `Why a Subscription?`, `Why Engineers...` ~280 words of `11px` prose) competing with the receipt. |
| 3 | Plain, Everyday Language | **Needs Work** | Jargon in checkout summary (`same-volume O(1) move`, `telemetry_enabled = false`, `256-Bit SSL`). |
| 4 | Action-Oriented Labels | **Needs Work** | Default static button text is generic `"PURCHASE SECURELY"` (`order.html:989`) before JS overwrites it; modal CTA is all-caps `"CLAIM DISCOUNT"` (`order.html:1105`). |
| 5 | Focus on User Outcomes | **Needs Work** | Generic subtitle (`Clears leftover junk files...`) fails to tie Pro features (DX12 shaders, duplicate GBs, 7-day Undo) to user safety/time saved. |
| 6 | Progressive Disclosure | **Fail** | Dumps full competitor matrix, TCO math, 5 plan tabs, 2 add-ons, promo box, AND intro rescue bar simultaneously above the fold. |
| 7 | Helpful Microcopy at Friction Points | **Needs Work** | `#email` label says `(For instant license key)` in low-contrast gray; `#termsConsent` is a 35-word wall of text; `#discountModal` mixes `14-Day` refund while header says `30-Day` without clarifying Monthly vs Annual. |
| 8 | Voice Consistent, Tone to Context | **Needs Work** | Main sheet is calm stone-sage editorial; `#discountModal` (`order.html:1036-1135`) shifts abruptly to dark-mode hype (`SPECIAL INTRODUCTORY OFFER`, gradient text, `CLAIM DISCOUNT`). |
| 9 | Write Conversationally | **Pass** | Direct second-person phrasing in consent and error messages (`order.html:2556, 2976`). |
| 10 | Eliminate Redundancy | **Fail** | `"Flat Renewal — No 5× Price Spike"` appears 3 times above the fold (`437`, `440`, `721`); `"5 Devices"` & `"6.76 MB"` & `"7-Day Undo Quarantine"` repeat across heading, 2×2 grid, Why Subscription, vs Competitors, and figcaption. |

---

## Pillar C — Visual Design & Signal-to-Noise

- **Data-Ink & Template Tells:**
  - `.btn-purchase` (`order.html:196-204`) uses an infinite `greenPulse` box-shadow animation (`3s infinite`)—unnecessary motion on a primary checkout button.
  - `#discountModal` (`order.html:1039-1059`) contains two `blur-3xl` ambient decorative glow orbs and `bg-gradient-to-r from-emerald-400 to-teal-300` gradient headline text—classic AI dark-mode template tells that clash with the light `#f4f5f3` stone-sage checkout.
  - `10px–11px` micro-text appears in **28–37 DOM nodes** (`order.html:393, 427, 436, 439, 447, 460, 471, 594, 724...`), hurting legibility on billing terms and TCO details.
  - Footer paragraph (`order.html:1029-1030`) spans `1104px` (`171ch`) unconstrained on desktop.

### What to Delete / Cut
- **Delete** infinite `@keyframes greenPulse` (`order.html:196-203`) on `.btn-purchase` (keep crisp hover/active states only).
- **Delete** the two `blur-3xl` ambient glow divs (`order.html:1039-1040`) and gradient headline `bg-clip-text` (`order.html:1059`) in `#discountModal`; restyle modal to match the `#f4f5f3`/`#ffffff` light stone-sage sheet.
- **Delete** the 7 dead `#billingAddress` JS references (`order.html:2186, 2198, 2213, 3485, 3521, 3543, 3556`) and unused hidden `<div class="hidden"><h1 id="bannerTitle">...</h1></div>` (`order.html:357-360`) after promoting `#orderPlanDeviceHeading` to `<h1>`.
- **Cut** the `"Why Engineers & Power Users Choose Sweepr Over Free Scripts & Legacy Cleaners"` 3-competitor essay (`order.html:471-476`) and shrink `"Why a Subscription?"` (`order.html:460-470, 789-797`) from checkout into a single collapsible `<details>` disclosure—checkout is for completing payment, not re-pitching competitors.
- **Cut** duplicate `"Flat Renewal — No 5× Price Spike"` repetition (`order.html:437` vs `440`).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Choice Overload (Fail):** Presenting 5 billing tiers + 2 recurring add-ons + promo input + `WELCOME20` chip + `£1.99` rescue bar + Express Wallets + 3 Logo-Bar methods simultaneously creates decision paralysis.
2. **Hick's Law (Fail):** Too many competing entry points (`Try 1st Month for £1.99`, `Apply WELCOME20`, `5 plan tabs`, `3 express buttons`, `3 payment tabs`).
3. **Cognitive Load (Fail):** `~350` words of `11px` technical/competitor justification inside the left column (`order.html:436-476`) + hardcoded USD/GBP TCO math (`order.html:440`) alongside dynamic local currency prices.
4. **Fitts's Law (Fail on Mobile):** 23 mobile targets under `44×44px`, including `16×16px` checkboxes (`#o2MobileBatCheckbox`, `#o2MobileCloudCheckbox`, `#termsConsent`, `#legalConsent`) and `24–26px` tall promo/rescue buttons (`#claimIntroRescueBtn`, `#o2MobileWelcomeBtn`).
5. **Jakob's Law (Needs Work):** Moving `<h1 id="bannerTitle">` into a hidden `div` and placing a 5-tab bar above the checkout card breaks standard checkout visual hierarchy.
6. **Law of Prägnanz / Aesthetic-Usability (Needs Work):** Mixed visual systems (light `#f4f5f3` sheet vs dark `#141820` neon exit modal; PayPal/GPay low-contrast custom badges).
7. **Error Prevention (Needs Work):** `#orderTcoBanner` hardcodes `$116.98 / £89.98` regardless of active currency (`EUR`, `JPY`, `AUD`); `#email` `blur` silently fires `/api/lead` before user validates or submits.
8. **Information Scent (Fail for Referral Funnel):** Visitors arriving via `/r/:code` -> `/order?ref=CODE` (promised `+30 Days Free SWEEPR Pro` on `/share/win`) see **zero** banner or line item acknowledging their referral reward on `/order`.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Lifecycle Stage (Signup & Checkout):**
  - **Privacy / Legal Irony (`CRM-01`, `CRM-04`):**
    1. On cold load before any banner interaction, `attribution.js` (`order.html:327`) writes 3 persistent 90-day cookies (`sweepr_attr_id`, `sweepr_first_touch`, `sweepr_last_touch`) and 3 `localStorage` entries, contradicting SWEEPR's UK/EEA "cookieless privacy defaults" claim (`privacy.html` / `analytics.js:293`).
    2. `order.html:3588-3589` binds `captureOrderLead()` to `#email` `blur` and `change`, posting PII (`email`, `name`, `country`) to `/api/lead` (`CRM-04`) **before** the user clicks Submit or checks `#legalConsent` (Privacy Policy / Terms) or `#termsConsent`! For a privacy-first utility, capturing email on blur without disclosing pre-submit lead saving undermines trust.
  - **Pricing & Currency Integrity (`CRM-05`):** Server/client pricing correctly resolves 30 currencies via `/api/checkout-config`, EXCEPT hardcoded `$116.98 / £89.98` in `#orderTcoBanner` (`order.html:440`) and `£49.99` / `£1.99` fallback copy before JS hydration.
  - **Referral Disconnect (`CRM-01` / `/r/:code`):** `rawUrlCoupon` (`order.html:1145`) handles `?coupon=`, but `?ref=` from `/r/:code` triggers zero UI recognition of the `+30 Days Free Pro` referral benefit advertised on `/share/win`.
  - **Trust Near CTA:** `256-Bit SSL` (`order.html:1002`) is generic; lacks `"Processed by Stripe · PCI-DSS Level 1"` and explicit reference to `"Benjamin Cook t/a SWEEPR Cleaner"`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `order.html:358, 432` | `Clean up to 5 devices` | `{planId === 'solo_annual' ? 'Unlock SWEEPR Cleaner Solo (1 Device)' : planId.startsWith('team_') ? 'Unlock SWEEPR Cleaner Team (' + seats + ' Seats)' : 'Unlock SWEEPR Cleaner Pro (5 Devices)'}` | R2 Refined: made `#orderPlanDeviceHeading` plan-aware across Solo (1 Device), Pro (5 Devices), and Team seats. | None (`bannerTitle` / `orderPlanDeviceHeading` not locked) |
| `order.html:433-435` | `Clears leftover junk files, removes duplicate photos, and speeds up slow startup times safely.` | `6.76 MB native Rust cleaner with Deep GPU/Docker cache removal, SHA-256 duplicate verification, and 7-Day Undo Quarantine across {deviceScopeCopy}.` | R2 Refined: embedded 6.76 MB native Rust proof and dynamic `{deviceScopeCopy}` (`1 PC or Mac`, `5 PCs, Macs & phones`, or `{seats} team endpoints`). | None |
| `order.html:439-441` | `Flat Renewal — No 5× Price Spike: Competitors like Total Cleaner / TotalAV jump 5.2× ($19→$99/yr, £19→£99/yr). With WELCOME20 (20% off Yr 1), SWEEPR costs $116.98 / £89.98 over 2 yrs (vs $118 / £118) and $181.97 / £139.97 over 3 yrs (vs $217 / £217).` | `<strong>Flat Renewal Guarantee:</strong> Legacy cleaners hook buyers at {competitorIntro} in Year 1 and jump to {competitorRenewal}/yr at renewal. With WELCOME20, SWEEPR costs {yr2Sweepr} over 2 years (vs {yr2Competitor}) and {yr3Sweepr} over 3 years (vs {yr3Competitor}).` | R2 Refined: stripped em-dash and restored dynamic multi-currency TCO proof against Year-2 renewal spikes. | None (`CRM-05`) |
| `order.html:885` | `Email Address (For instant license key)` | `Label: Email address (for instant license key delivery)` / `Helper microcopy below #email: Used for your license key and checkout recovery. Opt out anytime.` | R2 Refined: removed em-dash and added transparent `#email` blur recovery microcopy per `CRM-04` and GDPR/PECR. | `CRM-04`, `CRM-05` (`#email` ID preserved) |
| `order.html:989` | `PURCHASE SECURELY` | `Complete Order & Unlock` | R1 Critic approved: replaced all-caps `PURCHASE SECURELY` noscript/pre-JS fallback with verb-first label. | None (`#submitBtnText` overwritten on init) |
| `order.html:1002` | `256-Bit SSL` | `Processed by Stripe (PCI-DSS Level 1) · Benjamin Cook t/a SWEEPR Cleaner` | R2 Refined: replaced generic Stripe slogan with PCI-DSS Level 1 compliance and legal operator accountability. | None |
| `order.html:1105` | `CLAIM DISCOUNT` | `Switch to {introPrice} 1st Month` | R2 Refined: replaced hardcoded GBP `£1.99` with dynamic `{introPrice}` placeholder for 30-currency parity. | `CRM-05` |

---

## Concrete Remediation Items

- **[P0] Fix WCAG AA contrast & missing solid background fallback (`order.html:201, 352, 623, 632, 824, 885, 920`):**
  - *Principle:* WCAG 2.2 AA 1.4.3 Contrast (Minimum) / Pillar C.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Add `background-color: #0d6847;` on `.btn-purchase` (`order.html:201`); change `text-gray-300` (`line 352`) and `text-gray-400` (`lines 780, 824, 885`) to `text-[#505854]`; darken PayPal `Pal` span (`line 623`) to `text-[#003087]` or `#004b93` (`>= 4.5:1` on `#ffc439`); lighten Google Pay red letters (`line 632`) from `#EA4335` to `#F28B82` (`>= 5.8:1` on `#202124`); darken CVV tooltip `i` badge (`line 920`) to `text-[#3f4743] border-[#505854]`.
- **[P0] Promote visible `<h1>` and remove hidden duplicate `<h1>` (`order.html:357-360, 432`):**
  - *Principle:* Semantic HTML / Accessibility / Pillar A.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Remove `<div class="hidden"><h1 id="bannerTitle">...</h1></div>` (`lines 357-360`) and change `<h2 id="orderPlanDeviceHeading">` (`line 432`) to `<h1 id="orderPlanDeviceHeading">`, updating JS references in `activateDiscountOffer()` (`lines 2907-2910`) if needed.
- **[P0] Gate or disclose `#email` blur `/api/lead` capture (`order.html:3588-3589` & `CRM-04`):**
  - *Principle:* Pillar E Privacy / GDPR-PECR Alignment (requires Tribunal check against `CRM-04`).
  - *Effort / Impact:* Low / Critical.
  - *Exact Fix:* Add an explicit microcopy notice under `#email` (*"Entered emails may be used to send an abandoned-checkout recovery link; opt out anytime."*), or defer `/api/lead` until explicit consent/submit pending Tribunal ruling on `CRM-04`.
- **[P1] Increase mobile tap targets to `>=44×44px` (`order.html:771, 784, 804, 812, 888, 937, 942, 966, 973`):**
  - *Principle:* Pillar D Fitts's Law / WCAG 2.5.8.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Increase `#o2MobileWelcomeBtn` & `#claimIntroRescueBtn` padding to `min-h-[44px] py-2.5 px-3.5`; increase inputs to `py-3 min-h-[44px]`; increase checkbox wrappers/touch targets via `p-2 -m-2` or `w-5 h-5` inside `min-h-[44px]` labels.
- **[P1] Cut checkout clutter & fix referral `?ref=` visibility (`order.html:439-476, 789-797, 2303`):**
  - *Principle:* Pillar B Progressive Disclosure / Pillar D Choice Overload & Information Scent.
  - *Effort / Impact:* Medium / High.
  - *Exact Fix:* Collapse `"Why a Subscription?"` + competitor comparisons into a single closed `<details>` toggle; remove hardcoded USD/GBP math from `#orderTcoBanner`; detect `?ref=` in `initCheckout()` (`line 2303`) to render a confirmation pill (*"Referral applied: +30 Days Free Pro added on activation"*).
- **[P2] Constrain footer prose width & clean dead JS (`order.html:1029-1030, 196-203, 2186-3556`):**
  - *Principle:* Pillar C Typography (`55–75ch`) & Code Hygiene.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Wrap footer `<p>` tags in `max-w-2xl mx-auto`; remove `@keyframes greenPulse`; remove stale `#billingAddress` JS lookups; align `Permissions-Policy` header in `server/src/security.ts` (note: do not modify source in audit).
