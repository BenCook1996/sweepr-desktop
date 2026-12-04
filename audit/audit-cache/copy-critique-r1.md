# Phase 3 Round 1 — Editorial Copy Critique Report (`copy-critique-r1.md`)

**Reviewer Role:** Editorial Critic (Pillars A & B, `.agents/skills/better-writing/SKILL.md`, `.audit-cache/protected-registry.json`)
**Scope:** 100% of `.audit-cache/manifest.json` (**80 / 80** pages) and every `Flagged Copy Elements` Draft Rewrite (**278 / 278** elements)
**Date:** 2026-12-03

---

## Summary Statistics

| Metric | Count | Share |
| :--- | ---: | ---: |
| **Total Pages Inspected** | **80** | 100.0% |
| **Total Copy Elements Reviewed** | **278** | 100.0% |
| **PASS (A-grade)** | **149** | 53.6% |
| **REVISE (Actionable Round 2 Edits Required)** | **129** | 46.4% |
| **Pages with All Items PASS (0 REVISE rows)** | **13** | 16.3% |
| **Pages Requiring >=1 Revision** | **67** | 83.8% |

### Batch Breakdown
| Batch | Pages | Total Elements | PASS (A-grade) | REVISE |
| :--- | ---: | ---: | ---: | ---: |
| **1 — Marketing, Legal & Localized** | 16 | 62 | 28 | 34 |
| **2 — Checkout, Portals & Download** | 19 | 70 | 38 | 32 |
| **3 — Competitor `/vs/*` & `/alternatives/*`** | 20 | 94 | 50 | 44 |
| **4 — Tools, pSEO, CRM & Emails** | 25 | 52 | 33 | 19 |
| **Total** | **80** | **278** | **149** | **129** |

---

## Systemic Round 1 Patterns Flagged for Round 2

1. **Em-Dash (`—` / `&mdash;` / `–`) Clutches (~34 drafts):** Multiple drafts criticized em-dashes in Pillar A/B, then introduced em-dashes inside their own Draft Rewrites (e.g., `home #1`, `home-de #1`, `home-fr #1`, `order #3`, `order #4`, `order-de/fr/es #1 & #3`, `checkout-success #3`, `checkout-cancel #1`, `vs-pearcleaner #1` with 2 em-dashes, `clean-directory #1`, `tools-hub #1`). Replace with periods, commas, colons, or parentheses.
2. **Meta-Instructions & Truncated `...` Drafts (~41 drafts):** Drafts like `"Remove button from hero .ed-actions; add microcopy: ..."`, `"Localize via i18n helper..."`, `"*(Add)* ..."`, `"*(with vector logo mark)*"`, or truncated `"All 5 plans ... 30-day guarantee"` are instructions/fragments rather than drop-in A-grade copy. Round 2 must output complete, ready-to-ship strings (and complete HTML/plain-text pairs where both apply).
3. **Refund & SKU Parity Drift (`DISC-01` / `DISC-02`):**
   - Across 19 of 20 `/vs/*` and `/alternatives/*` hero microcopy drafts, `"30-day Annual/Solo/Lifetime refund"` **omits 6-Month** (`six_month` IS 30-day per `refund.html` and `pricing.ts`), and `alternatives-bleachbit #3` omits `(14-day Monthly)` entirely. Standardize on `"30-day refund on Annual, Solo, 6-Month, and Lifetime (14-day Monthly)"` or `"30-day guarantee (14-day Monthly)"`.
   - Across 12 Windows/cross-platform comparison tables, Solo is labeled `(1 PC)` instead of `(1 device)`—inaccurate since Solo covers 1 PC **or** 1 Mac.
   - `order #1` and `order #2` hardcode `(5 Devices)` / `5 PCs, Macs & phones` even when `solo_annual` (1 device) or `team_10/25/100` is selected.
4. **Localization Completeness & Currency Hardcoding (`/de`, `/fr`, `/es`):**
   - `pricing-de #4`, `pricing-fr #4`, `pricing-es #4` leak untranslated English `"Monthly:"` inside German/French/Spanish copy.
   - `pricing-de/fr/es #5` hardcode EUR (`19 €` / `99 €`) in dynamic 30-currency copy; `order #7` hardcodes `£1.99` GBP.
   - `home-de/fr/es`, `pricing-de/fr/es`, and `order-de/fr/es` only drafted 3–6 items, omitting localized equivalents for the new English rewrites (`home #2–#7`, `pricing #1–#3`, `order #1–#4, #6–#7`, `#discountModal`).
5. **Template Logic & `better-writing` Triggers:**
   - `email-a10-scan-abandonment #2` prints `"Reclaim 0 GB"` when `hasMeasuredScanBytes === false`.
   - `email-a13-dunning #1` prints `"1 days"` when `graceDays === 4`.
   - `email-renewal-reminder #1` still hardcodes `"trial ends"` for non-trial renewals.
   - `download #2` keeps `🧪` emoji (`SEO-07` / Pillar C violation); `support #5` uses `"Please"` + raw `err.message`; `404-not-found #1` & `support #2` use noun-only CTA labels.
6. **Mandatory Round 2 Guardrails (`protected-registry.json`):**
   - Preserve `SEO-03` 14 CTR `<title>` strings and description substrings (`Zero save files or active logins lost` / `6.76 MB Sweepr scan`).
   - Preserve `SEO-04` (`rel="nofollow"` on `/order` and parameterized `/download?...`, NO `nofollow` on clean `/download`).
   - Preserve `SEO-07` (`<!--email_off-->support@sweeprcleaner.com<!--/email_off-->` on `/support`, zero forbidden emojis, Editorial Shell).
   - Preserve `SEO-08` (`14-day /refund` substring in `llms.txt` via `"14-day /refund on Monthly"`).
   - Preserve `SEO-09` Mac locks across all 8 Mac comparison pages (`"Benjamin Cook t/a SWEEPR Cleaner"`, `"When to keep"`, `#switcher-interactive-audit-cta`, `"Safari web companion / TestFlight beta"`, `"Unlimited Temp & Browser Cache Clean"`, `"2–10 GB"`, `"5 GB default"`, thumbprint `1800DBEA6FE847D384E549D02CA372C3D45D8B81`, `brew install --cask sweepr-cleaner`, `mdutil`, `lsregister`, `dscacheutil`, `docs/public-rules-catalog.json` on pearcleaner, zero MAS/Setapp live claims).

---

## Batch 1 — Core Marketing, Legal & Localized Pages (16 Pages, 62 Elements)

### `home` (`/`) — 4 PASS, 3 REVISE
1. **Hero `<h1>` (`index.html:1128-1130`) — `REVISE`**
   - *Critique:* Contains an unnecessary em-dash (`cache—in a`). Remove the em-dash so the headline reads in one crisp breath: `"Reclaim gigabytes of hidden cache in a 6.76 MB native Rust cleaner."`
   - *Editorial Iteration Note:* Removed decorative em-dash in primary H1 while keeping 6.76 MB native Rust differentiation front-loaded.
2. **Hero lead (`index.html:1132-1134`) — `REVISE`**
   - *Critique:* (a) Uses `"Recycle Bin"` only while claiming Windows & Mac (include Mac Trash); (b) `"free forever"` reads like commodity marketing fluff instead of factual `"free with no account required"`; (c) omits safety previews and iOS Safari web companion / TestFlight beta platform parity; (d) standardize `"7-day"` to `"7-Day Undo Quarantine"`. Draft: `"Clean temp and browser caches free on Windows, Mac, and Android with safety previews and no account required (sent to your Recycle Bin or Trash). Upgrade to Pro for deep GPU/Docker caches, SHA-256 duplicate verification, and 7-Day Undo Quarantine. Zero-Telemetry Offline Mode is on by default (+ iOS Safari web companion / TestFlight beta)."`
   - *Editorial Iteration Note:* Added safety previews, no-account scan clarity, Mac Trash parity, and consistent 7-Day Undo Quarantine casing.
3. **Trust strip (`index.html:1155-1176`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced generic cleaner slogans with 4 scannable, unreplicable SWEEPR proof chips (`6.76 MB Native Rust Binary`, `SSL.com Signed · Zero Adware`, `Offline by Default`, `7-Day Undo Quarantine`).
4. **Secondary CTA (`index.html:1141-1142`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Verb-first `"Get Pro (5 Devices) · £49.99/yr"` clarifies purchase intent, device count, and price while preserving `SEO-04` `rel="nofollow"`.
5. **Checkout refund link (`index.html:1351`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Reconciled stale 14-day link to accurate `30-Day Money-Back Guarantee (14-Day Monthly)` per `DISC-01`.
6. **Tile 4 & FAQ plan copy (`index.html:1593-1597, 1645`) — `REVISE`**
   - *Critique:* Uses `...` truncation (`"All 5 plans (...)... 30-day guarantee"`) instead of full drop-in FAQ copy. Write the complete Tile 4 heading/body and the full FAQ answer covering all 5 consumer plans (Solo 1-Device Annual, Monthly, 6-Month, Annual Pro 5-Device, Lifetime v1.x) plus Team link to `/enterprise`, with flat renewal and 30-day / 14-day Monthly refund terms.
   - *Editorial Iteration Note:* Replace truncated FAQ ellipsis with complete 5-plan + Team flat-renewal copy.
7. **Scrubber Dev row (`index.html:1247-1248`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Stripped internal `scanner.rs:539-842` source reference for plain-English user outcome.

### `home-de` (`/de`) — 2 PASS, 2 REVISE
1. **Rendered `<h1>` (`/de` via `index.html:1129` + `i18n-dict.js`) — `REVISE`**
   - *Critique:* Uses `–` en-dash as an em-dash crutch (`"löschen – in einem"`). Rewrite seamlessly in plain German without dashes: `"Gigabyte-große App- und GPU-Caches sicher löschen mit 6,76 MB nativem Rust."`
   - *Editorial Iteration Note:* Removed dash break in German H1 while preserving 6,76 MB native Rust proof.
2. **Rendered refund link (`index.html:1351` + `i18n-dict.js:30`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Accurately localized `30-Tage-Geld-zurück-Garantie (14 Tage monatlich)` matching canonical `refund.html`.
3. **Dynamic `renderPricing()` strings (`index.html:2074-2115`) — `REVISE`**
   - *Critique:* Draft is a technical instruction (`"Localize via i18n helper..."`) with ellipsis instead of complete German strings for `#giantPriceCaption`, `#addonsHeading`, `#faqPlanDynamic`, `#faqAddonDynamic`, Solo, Lifetime, 6-Mo, and Monthly. Provide the exact German string table for Round 2.
   - *Editorial Iteration Note:* Supply complete German strings for every dynamic `renderPricing()` slot rather than an engineering note.
4. **Cookie pill (`analytics.js:285-302`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Natural German UK/EEA privacy pill (shipping conditioned on P0 `attribution.js` consent gate fix).
- *Completeness Flag (`home-de`):* Must also provide German equivalents for `home` items `#2` (Hero lead), `#3` (Trust strip), `#4` (Secondary CTA), `#6` (5-Plan Tile 4/FAQ), `#7` (Scrubber Dev row), and verify `LOCALIZED_META.de.home` (`app.ts:869`).

### `home-fr` (`/fr`) — 1 PASS, 3 REVISE
1. **Rendered `<h1>` (`/fr` via `index.html:1129` + `i18n-dict.js`) — `REVISE`**
   - *Critique:* Contains an em-dash (`"inutiles — avec"`). Rewrite without em-dash: `"Libérez des gigaoctets de caches inutiles grâce à un nettoyeur Rust natif de 6,76 Mo."`
   - *Editorial Iteration Note:* Replaced em-dash with natural French phrasing (`grâce à`) and kept 6,76 Mo Rust proof.
2. **Title mismatch (`app.ts:883`) — `REVISE`**
   - *Critique:* `(+ bêta iOS)` drops `"Safari"` context, and French `<title>` uses English Title Case (`Nettoyeur Rapide`). Use `"SWEEPR Cleaner : nettoyeur PC, Mac & Android (compagnon Safari iOS)"`.
   - *Editorial Iteration Note:* Normalized French title capitalization and clarified iOS Safari companion accuracy.
3. **Rendered refund link (`index.html:1351`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Accurately localized `Garantie satisfait ou remboursé 30 jours (14 jours en mensuel)`.
4. **Dynamic `renderPricing()` captions (`index.html:2074-2115`) — `REVISE`**
   - *Critique:* Meta-instruction (`"Localize in i18n-dict.js..."`) rather than finished French strings for all `renderPricing()` captions and Solo/Lifetime labels.
   - *Editorial Iteration Note:* Deliver complete French copy for all dynamic `renderPricing()` DOM targets.
- *Completeness Flag (`home-fr`):* Missing French translations for `home #2–#7`.

### `home-es` (`/es`) — 2 PASS, 1 REVISE
1. **Rendered `<h1>` (`/es` via `index.html:1129` + `i18n-dict.js`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Eliminated invalid RAE comma before `y`, avoided em-dashes, and embedded 6,76 MB native Rust proof.
2. **Rendered refund link (`index.html:1351`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Accurately localized `Garantía de devolución de 30 días (14 días en plan mensual)`.
3. **Dynamic `renderPricing()` captions (`index.html:2074-2115`) — `REVISE`**
   - *Critique:* Meta-instruction (`"Localize in i18n-dict.js..."`) instead of complete Spanish strings for all dynamic pricing and FAQ slots.
   - *Editorial Iteration Note:* Deliver complete Spanish strings for all dynamic `renderPricing()` targets.
- *Completeness Flag (`home-es`):* Missing Spanish translations for `home #2–#7` and `LOCALIZED_META.es.home` (`app.ts:897`) alignment.

### `pricing` (`/pricing`) — 2 PASS, 2 REVISE
1. **Page `<h1>` (`pricing.html:623-625`) — `REVISE`**
   - *Critique:* `"Flat-rate pricing. Zero renewal traps."` fails the Competitor Swap Test—any SaaS, VPN, or antivirus could use it verbatim. Anchor SWEEPR's device scope or architecture: `"Flat-rate pricing for 6.76 MB PC & Mac cleanup. Zero renewal spikes."`
   - *Editorial Iteration Note:* Anchored pricing H1 in SWEEPR's 6.76 MB PC/Mac utility scope so it passes Competitor Swap Test.
2. **Lead copy (`pricing.html:626-628`) — `REVISE`**
   - *Critique:* (a) Mentions `"Recycle Bin"` without Mac `"Trash"`; (b) `"free forever"` sounds promotional vs `"free with no account required"`; (c) `"7-day"` capitalization drift vs `"7-Day Undo Quarantine"`; (d) says `"across up to 5 devices"` without mentioning **Solo (1 device)** or **Lifetime v1.x** right beside the 5-SKU picker.
   - *Editorial Iteration Note:* Aligned Recycle Bin/Trash, Solo 1-device/5-device Pro clarity, and 7-Day Undo Quarantine capitalization.
3. **Trust pills (`pricing.html:631-634`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced generic cleaner boilerplate with specific proof (`6.76 MB Native Rust`, `Zero-Telemetry by Default`, `Flat Renewal (No 5× Spike)`).
4. **`WELCOME20` preview (`pricing.html:701`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Removed hardcoded `/ $51.99` USD conflict while keeping `CRM-05` dynamic `#pWelcomeAnnualPreview` span intact.

### `pricing-de` (`/de/pricing`) — 2 PASS, 3 REVISE
1. **`#pTabAnnualTitle` (`pricing.html:678, 1174`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Crisp native German tab label (`Jährlich · 58 % sparen`).
2. **`#pTabSoloTitle` / `#pTabLifetime` (`pricing.html:682, 694`) — `REVISE`**
   - *Critique:* `"Lifetime v1.x (Einmalig)"` mixes English `"Lifetime"` and inconsistent parenthetical style vs FR/ES. Use `"Lifetime v1.x (Einmalzahlung)"` or `"Einmal-Lizenz v1.x"`.
   - *Editorial Iteration Note:* Clarified one-time payment phrasing for native German buyers.
3. **`#pWelcomeToggleBtn` (`pricing.html:703, 1193`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Action-oriented German promo button preserving `WELCOME20` code.
4. **`#pRefundBadge` (`pricing.html:766, 1204`) — `REVISE`**
   - *Critique:* `(Monthly: 14-Tage-Geld-zurück-Garantie)` leaks untranslated English `"Monthly:"` into German UI. Replace with `(Monatsabo: 14 Tage)`.
   - *Editorial Iteration Note:* Replaced leaked English `"Monthly:"` prefix with natural German `Monatsabo`.
5. **`#whySubscriptionTitle` / `#whySubscriptionLead` (`pricing.html:719-722`) — `REVISE`**
   - *Critique:* Hardcodes `19 €` and `99 €/Jahr` (`EUR`), which mismatches prices whenever the user views `/de/pricing` in `CHF`, `GBP`, or `USD`. Use currency-neutral or dynamic placeholders (`{competitorIntro}`, `{competitorRenewal}`).
   - *Editorial Iteration Note:* Replaced hardcoded EUR figures with currency-aware placeholders matching 30-currency support.
- *Completeness Flag (`pricing-de`):* Missing German translations for `pricing #1` (`<h1>`), `#2` (Lead copy), and `#3` (Trust pills).

### `pricing-fr` (`/fr/pricing`) — 2 PASS, 3 REVISE
1. **`#pTabAnnualTitle` (`pricing.html:678, 1174`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Concise native French tab label (`Annuel · -58 %`).
2. **`#pTabSoloTitle` / `#pTabLifetime` (`pricing.html:682, 694`) — `REVISE`**
   - *Critique:* `"À vie v1.x (1×)"` uses cryptic `(1×)` shorthand. Replace with `"À vie v1.x (paiement unique)"`.
   - *Editorial Iteration Note:* Replaced ambiguous `(1×)` shorthand with clear `paiement unique`.
3. **`#pWelcomeToggleBtn` (`pricing.html:703, 1193`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Verb-first French promo toggle preserving `WELCOME20`.
4. **`#pRefundBadge` (`pricing.html:766, 1204`) — `REVISE`**
   - *Critique:* `(Monthly: 14 jours)` leaks untranslated English `"Monthly:"`. Replace with `(Mensuel : 14 jours)`.
   - *Editorial Iteration Note:* Fixed untranslated English `"Monthly:"` leak to French `Mensuel`.
5. **`#whySubscriptionTitle` / `#whySubscriptionLead` (`pricing.html:719-722`) — `REVISE`**
   - *Critique:* Hardcodes `19 €` / `99 €/an` (`EUR`), breaking parity for Canadian (`CAD`), Swiss (`CHF`), or UK/US users. Parameterize via `{competitorIntro}` / `{competitorRenewal}`.
   - *Editorial Iteration Note:* Parameterized competitor TCO figures to prevent EUR mismatch on CAD/CHF/GBP views.
- *Completeness Flag (`pricing-fr`):* Missing French translations for `pricing #1–#3`.

### `pricing-es` (`/es/pricing`) — 2 PASS, 3 REVISE
1. **`#pTabAnnualTitle` (`pricing.html:678, 1174`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Clear, verb-first Spanish tab label (`Anual · Ahorra 58 %`).
2. **`#pTabSoloTitle` / `#pTabLifetime` (`pricing.html:682, 694`) — `REVISE`**
   - *Critique:* `"Solo · 1 equipo"` mixes `"equipo"` with `"dispositivos"` in `#whySubscriptionLead` (`line 94`), and `(1 pago)` -> `(pago único)` matches DE/FR parity. Use `"Solo · 1 dispositivo"` and `"Vitalicio v1.x (pago único)"`.
   - *Editorial Iteration Note:* Unified `dispositivo` terminology and clarified `pago único`.
3. **`#pWelcomeToggleBtn` (`pricing.html:703, 1193`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Verb-first Spanish promo toggle preserving `WELCOME20`.
4. **`#pRefundBadge` (`pricing.html:766, 1204`) — `REVISE`**
   - *Critique:* `(Monthly: 14 días)` leaks untranslated English `"Monthly:"`. Replace with `(Mensual: 14 días)`.
   - *Editorial Iteration Note:* Replaced leaked English `"Monthly:"` prefix with Spanish `Mensual`.
5. **`#whySubscriptionTitle` / `#whySubscriptionLead` (`pricing.html:719-722`) — `REVISE`**
   - *Critique:* Hardcodes `19 €` / `99 €/año` (`EUR`) even for USD/MXN/GBP Spanish visitors. Parameterize with `{competitorIntro}` / `{competitorRenewal}`.
   - *Editorial Iteration Note:* Parameterized competitor anchor prices for multi-currency Spanish accuracy (USD/MXN/EUR).
- *Completeness Flag (`pricing-es`):* Missing Spanish translations for `pricing #1–#3`.

### `about` (`/about`) — 1 PASS, 2 REVISE
1. **VirusTotal line (`about.html:261-263`) — `REVISE`**
   - *Critique:* Contains an em-dash (`cert — vendor appeals open`). Replace with comma/parentheses: `SWEEPRCleaner.exe (5/68 generic heuristics on new IV cert, vendor appeals open) · Sweepr_Setup.msi (0/61 clean) · SWEEPRCleaner.dmg (SHA-256 verified)`. Also verify `DISC-03` DMG status accuracy (`7,420,734 B` vs GitHub `v0.1.0` re-upload).
   - *Editorial Iteration Note:* Removed em-dash while keeping candid 5/68 heuristic explanation and 0/61 clean MSI option.
2. **Quarantine bullet (`about.html:198`) — `REVISE`**
   - *Critique:* Starts with `...` truncation (`"...and a local 7-Day Undo Quarantine..."`). Provide the full bullet text so Round 2 has complete, copy-paste-ready HTML.
   - *Editorial Iteration Note:* Replaced leading ellipsis fragment with full standalone bullet copy.
3. **Bottom CTA (`about.html:285`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Verb-first `"Compare Free vs. Pro"` clarifies action and outcome.

### `trust` (`/trust`) — 2 PASS, 1 REVISE
1. **Top status pill (`trust.html:139`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Shortened pill avoids `+60px` mobile overflow while retaining SSL.com, Ed25519, and Zero-Telemetry proof.
2. **Section 1 intro (`trust.html:150-152`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Direct, high-trust summary highlighting `release-manifest.json` and the `0/61 clean` MSI option for SmartScreen-cautious users.
3. **PowerShell snippet intro (`trust.html:206`) — `REVISE`**
   - *Critique:* Appends a meta-note `(+ Copy button)` outside the string and lacks the exact accessible button copy (`Copy PowerShell Command` / `Copied`). Output clean intro copy + exact button label.
   - *Editorial Iteration Note:* Removed parenthetical meta-note and specified exact button label for the PowerShell copy control.

### `support` (`/support`) — 1 PASS, 4 REVISE
1. **Lead copy (`support.html:173-175`) — `REVISE`**
   - *Critique:* `"30-day / 14-day refund requests"` is ambiguous without specifying which plans get 30 vs 14 days, and omits device scope (`up to 5 devices, or 1 on Solo`). Rewrite: `"Get direct help from developer Benjamin Cook with activation keys, 7-Day Undo rollbacks, device transfers (up to 5 devices, 1 on Solo), or refund requests (30-day Annual/Solo/6-Mo/Lifetime, 14-day Monthly)."`
   - *Editorial Iteration Note:* Clarified 30-day vs 14-day refund eligibility and device seat scope in support intro.
2. **Portal refund button (`support.html:220`) — `REVISE`**
   - *Critique:* `"30-Day / 14-Day Refund Policy"` is a passive noun label (`better-writing`: verb-first CTA) with an unexplained slash. Change to `"Read Refund Policy (30-Day / 14-Day Monthly)"`.
   - *Editorial Iteration Note:* Converted passive noun button to verb-first label with explicit Monthly distinction.
3. **FAQ heading (`support.html:228`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Fixed `"Frequently Answered Questions"` typo to standard `"Frequently Asked Questions"`.
4. **Refund FAQ (`support.html:252-254`) — `REVISE`**
   - *Critique:* Truncated with `...` at the end, omitting the actual cancellation/request instructions and the `SEO-07` protected `<!--email_off-->support@sweeprcleaner.com<!--/email_off-->` anchor. Write the complete FAQ answer verbatim.
   - *Editorial Iteration Note:* Require complete FAQ answer preserving `<!--email_off-->support@sweeprcleaner.com<!--/email_off-->` (`SEO-07`).
5. **Error fallback (`support.html:298`) — `REVISE`**
   - *Critique:* (a) Uses `"Please"` in routine fallback (`better-writing`: cut `"Please"`); (b) contains `—` em-dash; (c) concatenates raw `err.message` (which can show `"Failed to fetch"` dev jargon). Use `"Unable to send your message right now. Email support@sweeprcleaner.com directly and we will reply within 1 business day."`
   - *Editorial Iteration Note:* Removed `"Please"`, em-dash, and raw JS error leakage while providing an actionable email recovery path.
- *Completeness Flag (`support`):* Also rewrite `#supBtn` (`"Send Message"` -> `"Send Support Message"`, `support.html:200`) and fix `support.html:233` `"Account icon in the left navigation"` UI mismatch.

### `privacy` (`/privacy`) — 1 PASS, 3 REVISE
1. **Section 4 trackers (`privacy.html:170`) — `REVISE`**
   - *Critique:* Omits **Google Analytics 4 (`G-CM9FPJV4C2`, `googletagmanager.com`)** while naming Clarity and Meta, and claims `sweepr_attr_id` is strictly consent-gated before the `attribution.js` P0 fix ships. Rewrite to name GA4, Microsoft Clarity (`www.clarity.ms`), Meta Pixel (`connect.facebook.net`), and first-party attribution cookies accurately (noting UK/EEA consent gating tied to P0 `attribution.js` fix).
   - *Editorial Iteration Note:* Added missing GA4 disclosure alongside Clarity and Meta so `/privacy` matches `analytics.js` 100%.
2. **Section 1 opener (`privacy.html:138`) — `REVISE`**
   - *Critique:* Contains an em-dash (`Rust—no user files`). Use a period: `"SWEEPR Cleaner scans and cleans files locally on your device using native Rust. No user files, photos, or folder trees are ever uploaded."`
   - *Editorial Iteration Note:* Split em-dash clause into two clean sentences while keeping local-first Rust proof.
3. **Section 3 AI disclosure (`privacy.html:155-157`) — `REVISE`**
   - *Critique:* Contains an em-dash (`tickets—your local files`). Replace with a period and remove `"AI-assisted"` hedge if unnecessary, keeping deterministic `71` rules (`docs/public-rules-catalog.json`) front-loaded.
   - *Editorial Iteration Note:* Replaced em-dash with period to maintain crisp legal register.
4. **Section 2 checkout/lead disclosure (`privacy.html:146`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Transparently discloses `#email` blur lead capture (`CRM-04`) alongside checkout collection.
- *Completeness Flag (`privacy`):* Add explicit distinction in `privacy.html:147` for Android automatic redacted crash telemetry (`DATA_SAFETY.md:62`) vs desktop opt-in `telemetry_enabled = false`.

### `terms` (`/terms`) — 1 PASS, 2 REVISE
1. **Top summary (`terms.html:135`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Front-loads ownership, device limits (5/1/10–100), flat renewals, 30/14 refund split, and permanent-tool caveats in plain English.
2. **Section 2 license (`terms.html:143`) — `REVISE`**
   - *Critique:* Truncated with leading/trailing `...`. Provide the complete Section 2 license sentence covering Solo (1), Pro/Lifetime (5), and Team (10/25/100).
   - *Editorial Iteration Note:* Replace truncated ellipsis with complete Section 2 license grant copy.
3. **Section 5.1 ALL-CAPS (`terms.html:158`) — `REVISE`**
   - *Critique:* Truncated with trailing `...` and meta-note `(sentence case with <strong> emphasis...)`. Deliver complete sentence-case text for Section 5.1 AND include Sections 6.1 and 6.2 (`terms.html:165-166`), which are also ALL-CAPS walls.
   - *Editorial Iteration Note:* Expand truncated Section 5.1 draft to full text and include Sections 6.1–6.2 ALL-CAPS cleanup.

### `refund` (`/refund`) — 2 PASS, 1 REVISE
1. **Verdict box (`refund.html:139`) — `REVISE`**
   - *Critique:* Contains an em-dash (`plans)—no questions asked`) AND leading/trailing `...` truncation. Write the complete `.ed-verdict` sentence with a period instead of an em-dash, including Team plans under the 30-day window.
   - *Editorial Iteration Note:* Removed em-dash and ellipsis truncation while adding Team plan coverage to the canonical 30-day verdict.
2. **Bottom `.ed-actions` (`refund.html:194-198`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced sales CTAs with task-aligned verb-first self-serve actions (`/support`, `/login`, `/pricing`).
3. **Timeline intro (`refund.html:174`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced fintech jargon `"payment rail"` with plain `"original payment method"`.

### `404-not-found` (`/*`) — 0 PASS, 1 REVISE
1. **Unmatched route body (`server/src/app.ts` fallback) — `REVISE`**
   - *Critique:* (a) `"That link may have moved or been typed incorrectly"` fails the Competitor Swap Test—mention SWEEPR's 6.76 MB cleaner / storage guides; (b) `"Free Download"` and `"Safe-to-Delete Checker"` are noun labels (`better-writing`: verb-first CTAs -> `"Download Free Cleaner (6.76 MB)"`, `"Check Folder Safety"`, `"Browse 69 Cleanup Guides"`, `"Go to Homepage"`, `"Contact Support"`).
   - *Editorial Iteration Note:* Added SWEEPR context and converted noun-only recovery buttons to verb-first labels.

### `feeds-and-manifests` (`/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/pad.xml`, `/manifest.webmanifest`, etc.) — 3 PASS, 0 REVISE
1. **`llms.txt` pricing line (`llms-index.ts:224`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Added Solo, Lifetime, Team, and 30-day guarantee while preserving exact `'14-day /refund'` substring (`SEO-08`).
2. **`llms-full.txt` pricing line (`llms-index.ts:271`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Synced full SKU lineup and 30-day / `'14-day /refund'` split (`SEO-08`).
3. **`manifest.webmanifest:4, 7` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Embedded `6.76 MB native Rust` + `Zero-Telemetry defaults` and aligned `#f7f5f0` editorial cream token.

---

## Batch 2 — Checkout, Portals & Download Flows (19 Pages, 70 Elements)

### `order` (`/order`) — 1 PASS, 6 REVISE
1. **`order.html:358, 432` — `REVISE`**
   - *Critique:* Hardcodes `(5 Devices)` in the visible heading even when the user selects **Solo (1 Device)** or **Team (10/25/100 seats)**, and lacks SWEEPR architecture proof. Use dynamic plan-aware copy (`"Unlock SWEEPR Cleaner Pro (5 Devices)"` / `"Unlock SWEEPR Cleaner Solo (1 Device)"` / `"Unlock SWEEPR Cleaner"` fallback).
   - *Editorial Iteration Note:* Avoid misstating device limits for Solo/Team buyers by making `#orderPlanDeviceHeading` plan-aware.
2. **`order.html:433-435` — `REVISE`**
   - *Critique:* Hardcodes `"5 PCs, Macs & phones"`, which contradicts Solo (`1 device`). Embed `6.76 MB native Rust` and use `"your licensed devices"` (or dynamic device count).
   - *Editorial Iteration Note:* Aligned checkout subhead with dynamic device counts and 6.76 MB Rust proof.
3. **`order.html:439-441` — `REVISE`**
   - *Critique:* Contains an em-dash (`locked—unlike`) AND removes the concrete 2-year/3-year TCO numbers rather than rendering them dynamically in the active currency. Restore currency-aware TCO comparison (`{yr2Sweepr} vs {yr2Competitor}`) without em-dashes.
   - *Editorial Iteration Note:* Removed em-dash and preserved dynamic multi-currency TCO proof against Year-2 renewal spikes.
4. **`order.html:885` — `REVISE`**
   - *Critique:* Contains an em-dash (`Email address — we'll`) AND omits the `CRM-04` GDPR/PECR pre-submit lead-capture disclosure on `#email` blur (`order.html:3588`). Rewrite cleanly: `"Email address (for instant license key delivery)"` + helper microcopy `"Used for your license key and checkout recovery; opt out anytime."`
   - *Editorial Iteration Note:* Removed em-dash and added transparent `#email` blur recovery microcopy per `CRM-04` and Pillar E.
5. **`order.html:989` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced all-caps `"PURCHASE SECURELY"` noscript/pre-JS fallback with verb-first `"Complete Order & Unlock"`.
6. **`order.html:1002` — `REVISE`**
   - *Critique:* `"Stripe Encrypted Checkout"` fails the Competitor Swap Test (any Stripe store uses it). Replace with specific merchant + compliance proof: `"Processed by Stripe (PCI-DSS Level 1) · Benjamin Cook t/a SWEEPR Cleaner"`.
   - *Editorial Iteration Note:* Replaced generic Stripe slogan with PCI-DSS Level 1 mechanism and legal operator accountability.
7. **`order.html:1105` — `REVISE`**
   - *Critique:* Hardcodes `£1.99` GBP in a 30-currency checkout. Parameterize to `"Switch to {introPrice} 1st Month"` so USD/EUR/JPY/CAD buyers see their local intro price.
   - *Editorial Iteration Note:* Replaced hardcoded GBP amount with dynamic `{introPrice}` placeholder for 30-currency parity.

### `order-de` (`/de/order`) — 3 PASS, 3 REVISE
1. **`app.ts:863-909` `<title>` — `REVISE`**
   - *Critique:* Contains an em-dash (`— Offizieller Checkout`). Use colon or pipe: `"SWEEPR Cleaner Pro Bestellung abschließen | Offizieller Checkout"`.
   - *Editorial Iteration Note:* Replaced em-dash in German checkout title with standard pipe separator.
2. **`order.html:353` — `REVISE`**
   - *Critique:* `"30 Tage Geld-zurück-Garantie"` omits the Monthly 14-day rule (`DISC-01`). Update dynamically or write `"30 Tage Geld-zurück-Garantie (14 Tage bei Monatsabo)"`.
   - *Editorial Iteration Note:* Added 14-day Monthly distinction to German checkout guarantee badge.
3. **`order.html:371-387` — `REVISE`**
   - *Critique:* Contains both `★` decorative star and `—` em-dash (`★ Jahresabo — ...`). Use `"Jahresabo · {annualMoEq}/Monat (58 % sparen)"`.
   - *Editorial Iteration Note:* Removed decorative star and em-dash from German plan tab label.
4. **`order.html:771, 536` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Crisp German promo action (`WELCOME20 anwenden (-20 %)`).
5. **`order.html:974-975` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Complete, grammatical German legal consent sentence matching `#legalConsent`.
6. **`order.html:1867` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Complies with German *Buttonlösung* (§ 312j BGB) (`Zahlungspflichtig bestellen · {total}`).
- *Completeness Flag (`order-de`):* Must also localize `order #1–#4, #6–#7`, `#email` blur recovery notice, and `#discountModal` (`14-Day` exit modal).

### `order-fr` (`/fr/order`) — 3 PASS, 3 REVISE
1. **`app.ts:863-909` `<title>` — `REVISE`**
   - *Critique:* Contains an em-dash (`— Paiement sécurisé`). Use `"Finalisez votre commande SWEEPR Cleaner Pro | Paiement sécurisé"`.
   - *Editorial Iteration Note:* Replaced em-dash in French checkout title with pipe separator.
2. **`order.html:353` — `REVISE`**
   - *Critique:* Omits 14-day Monthly rule (`DISC-01`). Use `"Garantie satisfait ou remboursé 30 jours (14 jours en mensuel)"`.
   - *Editorial Iteration Note:* Added 14-day Monthly exception to French guarantee badge.
3. **`order.html:371-387` — `REVISE`**
   - *Critique:* Contains `★` star and `—` em-dash. Use `"Annuel · {annualMoEq}/mois (-58 %)"`.
   - *Editorial Iteration Note:* Removed decorative star and em-dash from French plan tab.
4. **`order.html:771, 536` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Verb-first French promo label (`Appliquer WELCOME20 (-20 %)`).
5. **`order.html:974-975` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Natural French legal consent statement.
6. **`order.html:1867` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Clear French checkout CTA (`Commander et activer · {total}`).
- *Completeness Flag (`order-fr`):* Must also localize `order #1–#4, #6–#7`, `#email` blur notice, and `#discountModal`.

### `order-es` (`/es/order`) — 3 PASS, 3 REVISE
1. **`app.ts:863-909` `<title>` — `REVISE`**
   - *Critique:* Contains an em-dash (`— Pago oficial`). Use `"Completa tu pedido de SWEEPR Cleaner Pro | Pago oficial"`.
   - *Editorial Iteration Note:* Replaced em-dash in Spanish checkout title with pipe separator.
2. **`order.html:353` — `REVISE`**
   - *Critique:* Omits 14-day Monthly rule (`DISC-01`). Use `"Garantía de reembolso de 30 días (14 días en plan mensual)"`.
   - *Editorial Iteration Note:* Added 14-day Monthly distinction to Spanish guarantee badge.
3. **`order.html:371-387` — `REVISE`**
   - *Critique:* Contains `★` star and `—` em-dash. Use `"Anual · {annualMoEq}/mes (Ahorra 58 %)"`.
   - *Editorial Iteration Note:* Removed decorative star and em-dash from Spanish plan tab.
4. **`order.html:771, 536` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Verb-first Spanish promo label (`Aplicar WELCOME20 (-20 %)`).
5. **`order.html:974-975` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Clear Spanish legal consent statement.
6. **`order.html:1867` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Clear Spanish checkout CTA (`Completar pedido y activar · {total}`).
- *Completeness Flag (`order-es`):* Must also localize `order #1–#4, #6–#7`, `#email` blur notice, and `#discountModal`.

### `checkout-success` (`/checkout/success`) — 2 PASS, 1 REVISE
1. **`app.ts:9881, 9887` (`<h1>`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Removed `🎉` emoji and front-loaded clear license activation status.
2. **`app.ts:9882` (body) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Scannable 1-2-3 checklist with deduplicated `SWEEPR-PRO` wording and Customer Portal fallback.
3. **`app.ts:9887` (non-web body) — `REVISE`**
   - *Critique:* Contains an em-dash (`app—Pro`). Replace with a period: `"Return to the SWEEPR Cleaner app. Pro unlocks automatically within a few seconds. If it does not refresh, click Check Status in Account & Settings or manage devices in your Customer Portal."`
   - *Editorial Iteration Note:* Replaced em-dash with period and kept actionable recovery steps.

### `checkout-cancel` (`/checkout/cancel`) — 1 PASS, 1 REVISE
1. **`app.ts:9889` (`<h1>`) — `REVISE`**
   - *Critique:* Contains an em-dash (`Order cancelled — no charge was made`) and mixes UK `cancelled` with US `canceled` in `email.ts` / `dashboard.html`. Use `"Order canceled: no charge was made"` (or standardize across site).
   - *Editorial Iteration Note:* Removed em-dash and standardized spelling to match checkout/email terminology.
2. **`app.ts:9889` (body + CTAs) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Embeds 6.76 MB free scanner alternative, verb-first recovery CTAs, and `SEO-04` `rel="nofollow"` discipline.

### `checkout-portal-return` (`/checkout/portal-return`) — 2 PASS, 0 REVISE
1. **`app.ts:9890` (`<h1>`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced vague `"All Set"` with specific `"Billing settings updated"`.
2. **`app.ts:9890` (body + CTA) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Added clear next steps and verb-first `Open Customer Portal` / `Contact Support` recovery actions.

### `login` (`/login`) — 3 PASS, 2 REVISE
1. **`login.html:83` (`<h1>`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Aligned H1 (`Sign in to your SWEEPR portal`) with `<title>` vocabulary.
2. **`login.html:84` — `REVISE`**
   - *Critique:* `"Manage your active devices, download installers, or update billing with a one-time email code."` fails Competitor Swap Test—any SaaS portal could say this. Embed SWEEPR proof: `"Manage up to 5 devices (1 on Solo), grab 6.76 MB Windows or Mac installers, or update flat-renewal billing with a passwordless 6-digit code."`
   - *Editorial Iteration Note:* Embedded SWEEPR device caps, 6.76 MB installer proof, and passwordless security positioning.
3. **`login.html:93` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Tightened wordy link to concise `"Enter an existing 6-digit code"`.
4. **`login.html:103-105` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Anti-enumeration safe phrasing with 15-minute expiry and spam-folder hint.
5. **`login.html:123-125` — `REVISE`**
   - *Critique:* `"Compare SWEEPR Pro Plans"` implies `/pricing`, yet `login.html:125` links to `/order` (`SEO-04` `rel="nofollow"`). Either link to `/pricing` (`Compare SWEEPR Pro Plans`) or match `/order` intent (`Unlock SWEEPR Pro` with `rel="nofollow"`).
   - *Editorial Iteration Note:* Aligned CTA label with destination URL (`Information Scent`) while clarifying Free tier needs no login.

### `dashboard` (`/dashboard`) — 4 PASS, 1 REVISE
1. **`dashboard.html:114` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Unified add-on name to `"Battery Health Saver (80% Charge Cap)"` matching `order.html:493`.
2. **`dashboard.html:142` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Unified add-on name to `"Private File Lockbox & Local Sync Mirror"` matching `order.html:515`.
3. **`dashboard.html:168` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Concise pairing prompt with dynamic `#maxDevicesCopy` supporting Solo (1), Pro (5), and Team seats.
4. **`dashboard.html:548` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced browser `confirm()` with calm, complete inline modal offering 50% off 3 cycles or Monthly switch.
5. **`dashboard.html:585` — `REVISE`**
   - *Critique:* Contains meta-shorthand `+ typed DELETE confirmation +` instead of the exact input label (`"Type DELETE to confirm"`), and omits reassurance that local files and 7-Day Quarantine on the user's PC remain untouched (matching `delete-account #1`).
   - *Editorial Iteration Note:* Specified exact typed-confirmation input label and reassured user that local PC files remain untouched.
- *Completeness Flag (`dashboard`):* Draft UI copy for the un-wired `past_due` dunning banner, `+30 days` win-back banner, and `/r/:code` referral share box noted in Pillar E.

### `enterprise` (`/enterprise`) — 4 PASS, 0 REVISE
1. **`enterprise.html:44-46` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced raw internal slugs (`team_10`, `team_25`, `team_100`) with readable Team tier names and kept authentic ADMX/`.mobileconfig` proof.
2. **`enterprise.html:116` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Surfaced `0 = OS Recycle Bin` behavior inline at input friction point.
3. **`enterprise.html:121` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Clarified Zero-Telemetry is already off by default and explained the MDM policy lock.
4. **`enterprise.html:544` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Added actionable seat-upgrade path alongside revocation on quota exhaustion.

### `pair` (`/pair`) — 2 PASS, 1 REVISE
1. **`app.ts:7238-7248` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced broken empty-token submit trap with clear Customer Portal recovery guidance.
2. **`app.ts:7235, 7246` — `REVISE`**
   - *Critique:* Includes engineering meta-instruction `(or hide on desktop; link /ios-app on iOS)` inside the Draft Rewrite. Output clean verbatim copy for Android (`Open in SWEEPR Android App`) and iOS (`Open SWEEPR iOS Web Companion`).
   - *Editorial Iteration Note:* Stripped inline engineering condition to provide exact platform-specific link labels.
3. **`app.ts:7240` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Replaced hardcoded `"5 devices"` with accurate plan-agnostic `"uses 1 device slot on your active SWEEPR plan"`.

### `delete-account` (`/delete-account`) — 1 PASS, 1 REVISE
1. **`app.ts:5889` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Removed impossible Subscription Key instruction and clarified Stripe cancellation + untouched local PC files.
2. **`app.ts:5934` — `REVISE`**
   - *Critique:* Starts with `*(Inline Confirmation)*` tag, omits explicit button labels (`Delete Account Permanently` / `Keep Account`), and mixes UK `cancelled` with US `cancels` in `#1`. Rewrite as complete modal copy with US `canceled` parity.
   - *Editorial Iteration Note:* Provided complete confirmation copy with verb-object buttons (`better-writing`) and consistent spelling.

### `download` (`/download`) — 1 PASS, 2 REVISE
1. **`app.ts:2024` (Win/Mac footer) — `REVISE`**
   - *Critique:* Mac active branch omits `"Need help launching? Contact Support ·"` present on Windows active branch, leaving Mac Gatekeeper users without a support link.
   - *Editorial Iteration Note:* Added `"Need help launching? Contact Support"` parity to the macOS Homebrew branch alongside `SEO-09` `brew install --cask sweepr-cleaner`.
2. **`app.ts:2218` — `REVISE`**
   - *Critique:* Still contains `🧪` emoji (violating `SEO-07` / Pillar C hygiene) AND meta-commentary `*(Until public TestFlight join URL exists...)*`. Rewrite cleanly: `"Request iOS TestFlight Beta Invite"`.
   - *Editorial Iteration Note:* Stripped `🧪` emoji and bracketed meta-note for clean editorial button copy.
3. **`app.ts:2204, 2221, 2281` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Included iOS in platform picker label while preserving `SEO-04` `rel="nofollow"` on parameterized URLs.

### `ios-app` (`/ios-app`) — 3 PASS, 2 REVISE
1. **`app.ts:2428` (`<h1>`) — `REVISE`**
   - *Critique:* `"Find exact duplicate photos & videos"` fails the Competitor Swap Test—any iOS cleaner app says this. Add SWEEPR's privacy/mechanism differentiator: `"Find exact duplicate photos privately on-device"` (or `"with SHA-256"`).
   - *Editorial Iteration Note:* Added on-device privacy mechanism to iOS H1 so it passes Competitor Swap Test.
2. **`app.ts:2429` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Plain-language explanation of private on-device SHA-256 checking and Safari tab cache limits.
3. **`app.ts:2435` — `REVISE`**
   - *Critique:* Contains meta-instruction `*(or demote behind Photo Picker)*`. Output pure copy (`"Check Browser Cache"`).
   - *Editorial Iteration Note:* Stripped layout instruction from button label copy.
4. **`app.ts:2528` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Honest label (`Clear Browser Cache & List Duplicates`) removing false file-export claim.
5. **`app.ts:2639` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Honest account-link confirmation directing users to `/dashboard` for desktop slots/downloads.

### `giveaway` (`/giveaway`) — 2 PASS, 0 REVISE
1. **`giveaway.ts:830` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Eliminated `GOTD-2026-SWEEPR (or GOTD-2026-SWEEPR)` duplicate bug while keeping clear 1-PC 6-month scope.
2. **`giveaway.ts:827-837` (when `!isOpen`) — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Cleanly pivots expired giveaway visitors to SWEEPR Free and `GOTD50` 5-Device Annual Pro (`SEO-04` compliant).

### `giveaway-readme` (`/giveaway/readme.txt`) — 2 PASS, 1 REVISE
1. **`giveaway.ts:601` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Aligned publisher line to canonical `Benjamin Cook t/a SWEEPR Cleaner` (`SEO-08`).
2. **`giveaway.ts:608-609` — `REVISE`**
   - *Critique:* Uses `...` ellipsis (`SHA-256: ...`) instead of the exact `${sha256}` template variable. Use `${sha256}` verbatim so it drops directly into `buildGiveawayReadmeTxt`.
   - *Editorial Iteration Note:* Replaced ellipsis placeholder with `${sha256}` variable for drop-in accuracy.
3. **`giveaway.ts:615-616` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Clarified Giveaway Key entry vs `'Send Code'` email OTP to prevent Option A activation confusion.

### `share-win` (`/share/win`) — 1 PASS, 2 REVISE
1. **`app.ts:2994` — `PASS (A-grade)`**
   - *Editorial Iteration Note:* Removed misleading `"VERIFIED"` overclaim on unauthenticated URL parameters.
2. **`app.ts:3003` — `REVISE`**
   - *Critique:* Contains meta-note `*(paired with /order?ref= banner)*`. Output pure CTA copy (`"Claim Referral Bonus (+30 Days Pro) →"`).
   - *Editorial Iteration Note:* Stripped parenthetical engineering pairing note from CTA string.
3. **`app.ts:3005` — `REVISE`**
   - *Critique:* `"Copy / Save Card"` uses an ambiguous slash (`better-writing`). Replace with `"Copy Card Image"` (with `"Save Card PNG"` as fallback text when clipboard fails).
   - *Editorial Iteration Note:* Replaced slash label with clear verb-object action (`Copy Card Image`).

### `share-win-svg` (`/share/win.svg`) — 0 PASS, 2 REVISE
1. **`app.ts:2931` — `REVISE`**
   - *Critique:* Contains meta-note `*(with vector logo mark)*`. Output pure SVG header string (`"SWEEPR CLEANER · STORAGE SCAN SNAPSHOT"`).
   - *Editorial Iteration Note:* Removed trailing design note from SVG text copy.
2. **`app.ts:2933` — `REVISE`**
   - *Critique:* Contains unresolved editorial hedge `*(or keep +30 Days Free Pro once /order?ref= honors it)*`. Commit to one concrete string (`"with SWEEPR Cleaner · 6.76 MB Native Rust (+30 Days Pro Referral)"` paired with `/order?ref=` banner).
   - *Editorial Iteration Note:* Resolved draft ambiguity into a single concrete SVG subtitle.

### `referral-redirect` (`/r/:code`) — 0 PASS, 1 REVISE
1. **`order.html` (destination of `app.ts:2893`) — `REVISE`**
   - *Critique:* Contains an em-dash (`applied — +30`). Replace with colon: `"Referral code <code id="refBadgeCode"></code> applied: +30 bonus Pro days added after activation."`
   - *Editorial Iteration Note:* Replaced em-dash with colon in `/order?ref=` referral confirmation banner.

---

## Batch 3 — Competitor `/vs/*` & `/alternatives/*` Pages (20 Pages, 94 Elements)

### `vs-ccleaner` (`/vs/ccleaner`) — 3 PASS, 2 REVISE
1. `vs/ccleaner.html:110` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Shortened top status pill eliminates `+207px` mobile overflow.
2. `vs/ccleaner.html:115` — **`PASS (A-grade)`** | *Editorial Iteration Note:* High-specificity switcher lead contrasting 6.76 MB Rust + 7-Day Undo against CCleaner's 80–155 MB suite.
3. `vs/ccleaner.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Scannable 2-bullet verdict with `6.76 MB`, `Zero-Telemetry / Offline Mode`, and `When to keep` balance.
4. `vs/ccleaner.html:124` — **`REVISE`** | *Critique:* Meta-instruction (`"Remove button..."`) AND omits **6-Month** from `"30-day Annual/Solo/Lifetime refund"`. Output standalone microcopy: `"Free scan · No account needed · 30-day guarantee on Annual/Solo/6-Mo/Lifetime (14-day Monthly)"`. | *Editorial Iteration Note:* Converted button-removal instruction to standalone microcopy including 6-Month 30-day coverage.
5. `vs/ccleaner.html:220` — **`REVISE`** | *Critique:* Calls Solo `(1 PC)` when Solo works on 1 PC or 1 Mac (`1 device`). Change `(1 PC)` to `(1 device)`. | *Editorial Iteration Note:* Fixed Solo SKU scope from `(1 PC)` to `(1 device)` for cross-OS accuracy.

### `vs-cleanmymac` (`/vs/cleanmymac`) — 3 PASS, 1 REVISE
1. `vs/cleanmymac.html:115` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Sharp Mac-specific contrast (7.08 MB Mac / 6.76 MB Win vs CleanMyMac per-Mac lock-in), zero em-dashes.
2. `vs/cleanmymac.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Preserves all `SEO-09` strings (`brew install --cask sweepr-cleaner`, `Unlimited Temp & Browser Cache Clean`, `Safari web companion / TestFlight beta`) in scannable bullets.
3. `vs/cleanmymac.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits 6-Month from `"Annual/Solo/Lifetime"`. Output standalone microcopy including `6-Mo`. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month refund parity.
4. `vs/cleanmymac.html:198` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Accurately adds Solo `(1 device)`, Lifetime v1.x, and 30-day / 14-day Monthly guarantee (`SEO-09` compliant).

### `vs-bleachbit` (`/vs/bleachbit`) — 1 PASS, 3 REVISE
1. `vs/bleachbit.html:115` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Respectful FOSS framing highlighting 7-Day Undo and process-lock checks without em-dashes.
2. `vs/bleachbit.html:119` — **`REVISE`** | *Critique:* Contains an em-dash (`scripting—and accept`). Replace with a comma (`winapp2.ini scripting, and accept permanent deletion`). | *Editorial Iteration Note:* Removed em-dash from `Keep BleachBit` comparison bullet.
3. `vs/bleachbit.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day guarantee list. Output pure microcopy with 6-Month included. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `vs/bleachbit.html:203` — **`REVISE`** | *Critique:* Calls Solo `(1 PC)` on a Windows/Mac/Linux comparison page. Change `(1 PC)` to `(1 device)`. | *Editorial Iteration Note:* Changed `(1 PC)` to `(1 device)` to match cross-platform Solo licensing.

### `vs-avast-cleanup` (`/vs/avast-cleanup`) — 1 PASS, 3 REVISE
1. `vs/avast-cleanup.html:115` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Contrasts 6.76 MB + flat renewals directly against Avast's 750 MB–1 GB install and year-2 price jumps.
2. `vs/avast-cleanup.html:119` — **`REVISE`** | *Critique:* Contains an em-dash (`cleaner—zero tray ads`). Replace with a period or colon (`on-demand cleaner with zero tray ads, Zero-Telemetry...`). | *Editorial Iteration Note:* Replaced em-dash in verdict bullet with cleaner prepositional phrasing.
3. `vs/avast-cleanup.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day refund list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `vs/avast-cleanup.html:203` — **`REVISE`** | *Critique:* Uses `(1 PC)` for Solo. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.

### `vs-cleanmypc` (`/vs/cleanmypc`) — 1 PASS, 3 REVISE
1. `vs/cleanmypc.html:116` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Ties April 2025 CleanMyPC sunset to SWEEPR's 6.76 MB Windows 11 maintenance and Lifetime option.
2. `vs/cleanmypc.html:120` — **`REVISE`** | *Critique:* Contains an em-dash (`build—keeping`). Replace with a comma (`native Rust build, keeping CleanMyPC's calm design`). | *Editorial Iteration Note:* Replaced em-dash in Quick Verdict bullet with clean comma clause.
3. `vs/cleanmypc.html:125` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `vs/cleanmypc.html:212` — **`REVISE`** | *Critique:* Uses `(1 PC)` for Solo. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.

### `vs-daisydisk` (`/vs/daisydisk`) — 4 PASS, 1 REVISE
1. `vs/daisydisk.html:7, 20, 25` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Replaced title em-dash with colon cleanly.
2. `vs/daisydisk.html:115` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Sharp contrast between DaisyDisk's manual sunburst vs SWEEPR's automated safety rules + 7-Day Undo.
3. `vs/daisydisk.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Preserves all `SEO-09` strings in 2 scannable bullets without em-dashes.
4. `vs/daisydisk.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
5. `vs/daisydisk.html:197` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Includes Solo `(1 device)`, Lifetime v1.x, and 30-day / 14-day Monthly guarantee (`SEO-09` safe).

### `vs-glary-utilities` (`/vs/glary-utilities`) — 0 PASS, 4 REVISE
1. `vs/glary-utilities.html:116` — **`REVISE`** | *Critique:* Contains an em-dash (`fits—and why`). Replace with comma (`fits, and why`). Also embed `6.76 MB` proof in lead. | *Editorial Iteration Note:* Removed em-dash and reinforced 6.76 MB proof in hero lead.
2. `vs/glary-utilities.html:120` — **`REVISE`** | *Critique:* Contains an em-dash (`agents—backed`). Replace with comma/period (`...or background agents, backed by...`). | *Editorial Iteration Note:* Replaced em-dash in Quick Verdict bullet with clean punctuation.
3. `vs/glary-utilities.html:125` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `vs/glary-utilities.html:207` — **`REVISE`** | *Critique:* Uses `(1 PC)` for Solo. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.

### `vs-onyx` (`/vs/onyx`) — 4 PASS, 1 REVISE
1. `vs/onyx.html:7, 20, 25` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Replaced title em-dash with colon cleanly.
2. `vs/onyx.html:115` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Clear contrast of OnyX blind checkboxes/reboots vs SWEEPR pre-scan GB previews and 7-Day Undo.
3. `vs/onyx.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Preserves `mdutil`, `lsregister`, `dscacheutil`, and `SEO-09` strings without em-dashes.
4. `vs/onyx.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
5. `vs/onyx.html:197` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Accurately includes Solo `(1 Mac/PC)`, Lifetime v1.x, and 30-day / 14-day Monthly guarantee.

### `vs-pearcleaner` (`/vs/pearcleaner`) — 2 PASS, 2 REVISE
1. `vs/pearcleaner.html:115` — **`REVISE`** | *Critique:* Uses **two** em-dashes in a single sentence (`keep—with...coverage—here`). Rewrite cleanly with commas/parentheses and include `6.76 MB` / `7.08 MB` size parity. | *Editorial Iteration Note:* Removed double em-dash AI tell from hero lead.
2. `vs/pearcleaner.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Preserves `docs/public-rules-catalog.json` (`SEO-09`) and all Mac locks cleanly.
3. `vs/pearcleaner.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `vs/pearcleaner.html:203` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Includes Solo `(1 device)`, Lifetime v1.x, and 30-day / 14-day Monthly guarantee.

### `vs-wise-disk-cleaner` (`/vs/wise-disk-cleaner`) — 2 PASS, 3 REVISE
1. `vs/wise-disk-cleaner.html:111` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Shortened status pill eliminates `+27px` mobile overflow.
2. `vs/wise-disk-cleaner.html:116` — **`REVISE`** | *Critique:* Contains an em-dash (`bloat—making`). Replace with comma (`skips registry bloat, making it...`). | *Editorial Iteration Note:* Removed em-dash from hero lead.
3. `vs/wise-disk-cleaner.html:120` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Strong 2-bullet verdict contrasting Wise's 8.5 MB temp sweeps vs SWEEPR's 6.76 MB + GPU/AI depth + 7-Day Undo.
4. `vs/wise-disk-cleaner.html:125` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
5. `vs/wise-disk-cleaner.html:212` — **`REVISE`** | *Critique:* Uses `(1 PC)` for Solo. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.

### `alternatives-ccleaner` (`/alternatives/ccleaner`) — 1 PASS, 4 REVISE
1. `alternatives/ccleaner.html:115` — **`REVISE`** | *Critique:* Contains an em-dash (`replacements—spanning`). Replace with comma or colon. | *Editorial Iteration Note:* Removed em-dash from hero lead.
2. `alternatives/ccleaner.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Concise 2-bullet verdict pairing SWEEPR 6.76 MB + 7-Day Undo against free manual stack.
3. `alternatives/ccleaner.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `alternatives/ccleaner.html:154` — **`REVISE`** | *Critique:* Contains an em-dash (`Mode—targeting`). Replace with period (`Zero-Telemetry / Offline Mode. Targets 10–80 GB...`). | *Editorial Iteration Note:* Replaced em-dash in Card #1 with period for scannability.
5. `alternatives/ccleaner.html:231` — **`REVISE`** | *Critique:* Uses `(1 PC)` for Solo. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.

### `alternatives-cleanmymac` (`/alternatives/cleanmymac`) — 4 PASS, 1 REVISE
1. `alternatives/cleanmymac.html:115` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Crisp lead positioning 5 Mac alternatives without em-dashes.
2. `alternatives/cleanmymac.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Preserves all `SEO-09` strings in 2 balanced bullets.
3. `alternatives/cleanmymac.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `alternatives/cleanmymac.html:152` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Trimmed Card #1 to ~65 words while preserving `mdutil`, `lsregister`, `dscacheutil`, and `brew install --cask sweepr-cleaner`.
5. `alternatives/cleanmymac.html:214` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Includes Solo `(1 Mac/PC)`, Lifetime v1.x, and 30-day / 14-day Monthly guarantee.

### `alternatives-bleachbit` (`/alternatives/bleachbit`) — 3 PASS, 2 REVISE
1. `alternatives/bleachbit.html:116` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Candid GPLv3 framing highlighting undo vault and open-app lock guardrails without em-dashes.
2. `alternatives/bleachbit.html:120` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Clean 2-bullet verdict contrasting SWEEPR 6.76 MB vs free manual options.
3. `alternatives/bleachbit.html:125` — **`REVISE`** | *Critique:* Meta-instruction AND omits **both** `6-Mo` AND `(14-day Monthly)` (`"30-day Annual/Solo/Lifetime refund"`). Output complete microcopy including `6-Mo` and `(14-day Monthly)`. | *Editorial Iteration Note:* Fixed missing `14-day Monthly` and `6-Mo` terms in hero microcopy.
4. `alternatives/bleachbit.html:155` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Balanced Card #1 length while preserving `SEO-04` `rel="nofollow"` on `/download?platform=linux`.
5. `alternatives/bleachbit.html:231` — **`REVISE`** | *Critique:* Uses `(1 PC)` on a Windows/Mac/Linux alternatives page. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.

### `alternatives-avast-cleanup` (`/alternatives/avast-cleanup`) — 2 PASS, 3 REVISE
1. `alternatives/avast-cleanup.html:116` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Contrasts Avast `AvastSvc.exe` bloat and year-2 hikes cleanly without em-dashes.
2. `alternatives/avast-cleanup.html:120` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Concise 2-bullet verdict with flat-renewal differentiation.
3. `alternatives/avast-cleanup.html:125` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `alternatives/avast-cleanup.html:155` — **`REVISE`** | *Critique:* Contains an em-dash (`Mode—no registry`). Replace with period (`Zero-Telemetry / Offline Mode, with no registry scare-counters or AvastSvc.exe overhead.`). | *Editorial Iteration Note:* Replaced em-dash in Card #1 with standard punctuation.
5. `alternatives/avast-cleanup.html:236` — **`REVISE`** | *Critique:* Uses `(1 PC)` for Solo. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.

### `alternatives-cleanmypc` (`/alternatives/cleanmypc`) — 3 PASS, 2 REVISE
1. `alternatives/cleanmypc.html:116` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Clean summary of April 2025 CleanMyPC sunset and 5 maintained replacements.
2. `alternatives/cleanmypc.html:120` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Highlights Lifetime v1.x option for sunsetted CleanMyPC lifetime users.
3. `alternatives/cleanmypc.html:125` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `alternatives/cleanmypc.html:155` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Concise Card #1 with Windows 11 Build 26200 proof and zero em-dashes.
5. `alternatives/cleanmypc.html:236` — **`REVISE`** | *Critique:* Uses `(1 PC)` for Solo. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.

### `alternatives-daisydisk` (`/alternatives/daisydisk`) — 4 PASS, 1 REVISE
1. `alternatives/daisydisk.html:7, 20, 25` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Replaced title em-dash with colon.
2. `alternatives/daisydisk.html:110` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Shortened pill (`2026 Buyer Guide · Mac & PC`) eliminates mobile pill overflow risk.
3. `alternatives/daisydisk.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Preserves `SEO-09` strings and Treemap/Sunburst + 71-rule proof cleanly.
4. `alternatives/daisydisk.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
5. `alternatives/daisydisk.html:226` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Includes Solo `(1 device)`, Lifetime v1.x, and 30-day / 14-day Monthly guarantee.

### `alternatives-glary-utilities` (`/alternatives/glary-utilities`) — 2 PASS, 3 REVISE
1. `alternatives/glary-utilities.html:116` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Clean hero lead removing em-dash and calling out Glary's 1-Click Registry Repair.
2. `alternatives/glary-utilities.html:120` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Concise 2-bullet verdict contrasting 6.76 MB focused cleaning against 20-tab suites.
3. `alternatives/glary-utilities.html:125` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `alternatives/glary-utilities.html:153, 155` — **`REVISE`** | *Critique:* Contains an em-dash (`Package Cache—while`). Replace with comma (`Package Cache, while keeping...`). | *Editorial Iteration Note:* Removed em-dash from Card #1 body copy.
5. `alternatives/glary-utilities.html:236` — **`REVISE`** | *Critique:* Uses `(1 PC)` for Solo. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.

### `alternatives-onyx` (`/alternatives/onyx`) — 4 PASS, 1 REVISE
1. `alternatives/onyx.html:7, 20, 25` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Replaced title em-dash with colon.
2. `alternatives/onyx.html:110` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Shortened pill (`2026 Buyer Guide · Mac & PC`) prevents mobile overflow.
3. `alternatives/onyx.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Preserves `SEO-09` strings and highlights pre-scan GB previews vs blind scripts.
4. `alternatives/onyx.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
5. `alternatives/onyx.html:226` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Includes Solo `(1 Mac/PC)`, Lifetime v1.x, and 30-day / 14-day Monthly guarantee.

### `alternatives-pearcleaner` (`/alternatives/pearcleaner`) — 4 PASS, 1 REVISE
1. `alternatives/pearcleaner.html:7, 20, 25` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Replaced title em-dash with colon.
2. `alternatives/pearcleaner.html:110` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Shortened pill (`2026 Buyer Guide · Mac & PC`) prevents mobile overflow.
3. `alternatives/pearcleaner.html:119` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Preserves `docs/public-rules-catalog.json` (`SEO-09`) and all Mac assertions cleanly.
4. `alternatives/pearcleaner.html:124` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
5. `alternatives/pearcleaner.html:226` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Includes Solo `(1 Mac/PC)`, Lifetime v1.x, and 30-day / 14-day Monthly guarantee.

### `alternatives-wise-disk-cleaner` (`/alternatives/wise-disk-cleaner`) — 2 PASS, 3 REVISE
1. `alternatives/wise-disk-cleaner.html:116` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Clean hero lead removing em-dash and noting Wise's missing GPU/AI/undo depth.
2. `alternatives/wise-disk-cleaner.html:120` — **`REVISE`** | *Critique:* Contains an em-dash (`ComfyUI—backed`). Replace with comma (`ComfyUI, backed by`). | *Editorial Iteration Note:* Removed em-dash from Quick Verdict bullet.
3. `alternatives/wise-disk-cleaner.html:125` — **`REVISE`** | *Critique:* Meta-instruction + omits `6-Mo` from 30-day list. Output standalone microcopy. | *Editorial Iteration Note:* Converted instruction to standalone microcopy with 6-Month parity.
4. `alternatives/wise-disk-cleaner.html:153, 155` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Shortened pill + balanced Card #1 with ARM64/portable ZIP proof and zero em-dashes.
5. `alternatives/wise-disk-cleaner.html:236` — **`REVISE`** | *Critique:* Uses `(1 PC)` for Solo. Change to `(1 device)`. | *Editorial Iteration Note:* Corrected Solo `(1 PC)` label to `(1 device)`.
- *Completeness Flag (All 20 Batch 3 pages):* Draft the missing competitor-specific PAA FAQs and 5-alternative comparison matrix headers noted in Concrete Remediation Items.

---

## Batch 4 — Interactive Tools, pSEO, CRM & Lifecycle Emails (25 Pages, 52 Elements)

### `clean-directory` (`/clean`) — 1 PASS, 2 REVISE
1. `server/src/pseo.ts:1481` — **`REVISE`** | *Critique:* (a) Contains an em-dash (`5 devices—backed`); (b) retains CS jargon `O(1) move` in consumer summary (`"instant local rollback, 5 GB default"` is clearer). | *Editorial Iteration Note:* Removed em-dash and translated `O(1) move` into plain English.
2. `server/src/pseo.ts:1420-1423` — **`REVISE`** | *Critique:* Contains trailing meta-note `(+ Reset Filters button)`. Specify exact button label (`Show All 69 Guides`) cleanly. | *Editorial Iteration Note:* Replaced parenthetical note with explicit verb-first reset button label.
3. `server/src/pseo.ts:1382` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Replaced generic `"Read guide →"` with outcome-specific `"Inspect folder safety →"`.

### `clean-item-guide` (`/clean/:category/:slug`) — 2 PASS, 1 REVISE
1. `server/src/pseo.ts:1912` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Concise Quick Verdict footer fixing stale 14-day copy (`DISC-01`) in plain language.
2. `server/src/pseo.ts:2088` — **`REVISE`** | *Critique:* Contains an em-dash (`cleaning—see Pro pricing`) and says `"70+ system and app caches"` (use exact `"71 audited rule groups"`). Preserve `"Safari web companion / TestFlight beta"`. | *Editorial Iteration Note:* Replaced em-dash with period and tightened `"70+"` to exact `71` rule groups.
3. `unity-editor-package-manager-cache` (`clean-items.json`) — **`PASS (A-grade)`** | *Editorial Iteration Note:* Eliminated `"seamlessly"` AI cliché with plain, deterministic outcome.
- *Completeness Flag (`clean-item-guide`):* Also rewrite `pseo.ts:1602` fallback (`"Yes—it is safe to delete..."`) to remove the em-dash across 346 guides lacking `whenNotToDelete`.

### `clean-item-gone` (`/clean/:category/:slug` 410) — 0 PASS, 1 REVISE
1. `server/src/pseo.ts:202-204` — **`REVISE`** | *Critique:* Uses `/clean/...` ellipsis placeholder instead of `${escapeHtml(category)}/${escapeHtml(slug)}`, and `"consolidated"` may misstate retired synthetic sub-caches with no merge target. Use `"This cleanup guide is no longer active. The path /clean/${escapeHtml(category)}/${escapeHtml(slug)} has been retired. Browse all 69 active guides or check a folder path below."` | *Editorial Iteration Note:* Replaced placeholder ellipsis with exact route interpolation and accurate retirement copy.

### `tools-hub` (`/tools`) — 1 PASS, 1 REVISE
1. `server/src/transactional-tools.ts:949` — **`REVISE`** | *Critique:* Contains an em-dash (`cleaning—see Pro pricing`), and `"signed 6.76 MB"` is clearer as `"SSL.com-signed 6.76 MB"`. | *Editorial Iteration Note:* Removed em-dash and specified SSL.com Authenticode signer.
2. `server/src/transactional-tools.ts:951-957` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Trimmed 5-button clutter to 3 focused actions (`Download Free Scanner`, `Compare Free vs. Pro`, `SWEEPR vs CCleaner`) preserving `SEO-04`.

### `pc-cache-calculator` (`/tools/pc-cache-calculator`) — 0 PASS, 3 REVISE
1. `server/src/pseo.ts:1185` — **`REVISE`** | *Critique:* Contains an em-dash (`Quarantine—backed`). Replace with period (`"...and 7-Day Undo Quarantine. Backed by our 30-day money-back guarantee (14 days on Monthly)."`). | *Editorial Iteration Note:* Replaced em-dash with period in bottom calculator CTA prose.
2. `server/src/pseo.ts:1192` — **`REVISE`** | *Critique:* Meta-instruction `*(Delete button; link inline in paragraph to /refund)*` rather than verbatim inline link copy. | *Editorial Iteration Note:* Provide exact inline `<a href="/refund">` text rather than deletion note.
3. `server/src/pseo.ts:1041-1043` — **`REVISE`** | *Critique:* Contains `(primary first)` annotation inside CTA label list. Output clean button labels (`Download Free Scanner` / `Check Custom Paths` / `Compare Free vs. Pro`). | *Editorial Iteration Note:* Removed parenthetical `(primary first)` annotation from button labels.

### `safe-to-delete` (`/safe-to-delete`) — 2 PASS, 1 REVISE
1. `server/src/experiments.ts:25, 33` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Shortened Variant B CTA (`Get 5-Device Pro (30-Day Guarantee) →`) fixes both `+57px` overflow and stale 14-day copy (`CRM-06`).
2. `server/src/safe-to-delete.ts:1835` — **`REVISE`** | *Critique:* Truncated with leading `...` (`"...see Pro pricing..."`). Output the full paragraph at `safe-to-delete.ts:1835` removing `O(1) move` jargon and fixing `14-day` -> `30-day (14-day Monthly)`. | *Editorial Iteration Note:* Replaced truncated ellipsis fragment with full drop-in paragraph copy.
3. `server/src/safe-to-delete.ts:2049` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Plain, calm, actionable error recovery following `better-writing` standards.

### `state-of-windows-storage` (`/state-of-windows-storage`) — 0 PASS, 1 REVISE
1. `server/src/seo/telemetry-truth.ts:1029` — **`REVISE`** | *Critique:* Starts with `...` truncation AND contains an em-dash (`rollback)—see`). Write the full paragraph cleanly without truncation or em-dashes. | *Editorial Iteration Note:* Replaced leading ellipsis and em-dash with full, clean bottom CTA prose.

### `tools-slug-retired` (`/tools/:slug`) — 2 PASS, 0 REVISE
1. `server/src/transactional-tools.ts:422` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Synced dead Variant B reference to `30-Day Guarantee` matching `experiments.ts`.
2. `server/src/transactional-tools.ts:636` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Stripped `🔒` emoji (`SEO-07`) and updated `14-Day` to `30-Day Guarantee (14-Day Monthly)`.

### `bloat-watch-retired` (`/bloat-watch*`) — 2 PASS, 0 REVISE
1. `server/src/seo/bloat-watch.ts:157` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Replaced retired `/bloat-watch/` Reddit URL with canonical `/clean/...` and `/state-of-windows-storage`.
2. `server/src/seo/bloat-watch.ts:169` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Replaced retired `/bloat-watch/` press pitch URL with canonical `/state-of-windows-storage`.

### `crm-dashboard` (`/crm`) — 3 PASS, 0 REVISE
1. `server/public/crm/index.html:1178, 1261` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Corrected stale `$199.00` Lifetime VIP to live `Lifetime v1.x (£79.99 / $99.99 one-time)` (`DISC-02`).
2. `server/public/crm/index.html:345` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Reconciled `3-day` ops note with `7-day` dunning grace window (`download-recovery.ts:1209`).
3. `server/public/crm/index.html:403, 405` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Updated runtime specs to `Node 24` and `Stripe Node SDK v23`.

### `crm-audit-report` (`/crm/sweepr-audit-report.html`) — 2 PASS, 0 REVISE
1. `server/public/crm/sweepr-audit-report.html:54` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Relabeled frozen report badge from `"Live Evidence Verified"` to `"Historical Snapshot (2026-11-10)"`.
2. `server/public/crm/sweepr-audit-report.html:163` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Added Solo and Lifetime SKUs to archived pricing lock note (`DISC-02`).

### `crm-weekly-mockups` (`/crm/weekly-product-mockups.html` + `product-advisor.ts`) — 1 PASS, 1 REVISE
1. `weekly-product-mockups.html:557` — **`REVISE`** | *Critique:* Truncated with leading `...` (`"...in %AppData%\\discord\\Cache..."`). Provide the full sentence so the escaped backslash fix is unambiguous. | *Editorial Iteration Note:* Replaced leading ellipsis with complete path-example sentence.
2. `server/src/seo/product-advisor.ts:1424` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Fixed hardcoded `/clean/app/` bug via category lookup against `clean-items.json`.

### `email-otp-login` (`email://otp-login`) — 2 PASS, 0 REVISE
1. `server/src/email.ts:346-348` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Added legal operator `Benjamin Cook t/a SWEEPR Cleaner` and `/support` link, replacing generic tagline.
2. `server/src/email.ts:338` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Updated subtitle to cover both sign-in and email-change OTP verification (`app.ts:6021`).

### `email-activated` (`email://activated`) — 3 PASS, 0 REVISE
1. `server/src/email.ts:382` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Removed redundant literal `SWEEPR-PRO-...` key repetition in Step 3.
2. `server/src/email.ts:386` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Broadened CTA from Windows-only to `(Windows & Mac)` matching multi-OS licensing.
3. `server/src/email.ts:383+` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Added actionable 2-step Windows SmartScreen tip naming SSL.com publisher `Benjamin Cook`.

### `email-canceled` (`email://canceled`) — 0 PASS, 1 REVISE
1. `server/src/email.ts:297, 395` — **`REVISE`** | *Critique:* Draft only supplies `textBody` (with `— Benjamin Cook` em-dash) and fails to provide the **HTML email template copy** (`htmlBody` is currently `undefined` at `email.ts:395`), including the `#0d6847` primary CTA button (`Reactivate Subscription`). Provide both complete HTML body + CTA and plain-text copy. | *Editorial Iteration Note:* Require full HTML template copy alongside plain text to fix `email.ts:395` unstyled output.

### `email-renewal-reminder` (`email://renewal-reminder`) — 1 PASS, 1 REVISE
1. `server/src/email.ts:443, 446` — **`REVISE`** | *Critique:* Still hardcodes `"trial ends on ${renewalDateStr}"`, even though the audit flagged `email.ts:443` for failing when invoked for non-trial renewals! Branch copy on `isTrial` (`"trial ends on"` vs `"subscription renews on"`), and align `"7-Day Undo Quarantine"`. | *Editorial Iteration Note:* Fixed hardcoded `"trial"` phrasing by adding non-trial renewal branching.
2. `server/src/email.ts:433, 449` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Pre-fills `?email=` via `/login?email=...&next=/dashboard` to prevent unauthenticated `401` portal friction.

### `email-support-notification` (`email://support-notification`) — 0 PASS, 1 REVISE
1. `server/src/email.ts:482-483` — **`REVISE`** | *Critique:* Contains meta-instruction `*(Add)*` instead of complete internal alert body copy. Output the full alert block with `CRM Link` and UTC timestamp. | *Editorial Iteration Note:* Converted `*(Add)*` instruction into complete internal alert template copy.

### `email-a3-download-recovery` (`email://a3-download-recovery`) — 2 PASS, 0 REVISE
1. `server/src/download-recovery.ts:165-167` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Fixed inaccurate `"started checkout"` footer and added `Benjamin Cook t/a SWEEPR Cleaner` + `/trust`.
2. `server/src/download-recovery.ts:150` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Surfaced `SSL.com Signed: Benjamin Cook` inside the HTML SmartScreen box.

### `email-download-backup-welcome` (`email://download-backup-welcome`) — 2 PASS, 0 REVISE
1. `server/src/app.ts:9146-9147` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Stripped `💻` and `🍏` emojis cleanly from download buttons.
2. `server/src/app.ts:9157` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Added canonical legal footer with `/trust` and `/support` links.

### `email-a10-scan-abandonment` (`email://a10-scan-abandonment`) — 1 PASS, 1 REVISE
1. `server/src/download-recovery.ts:1088, 1117` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Fixed stale 14-day guarantee copy in both `textBody` and `htmlBody` (`DISC-01`).
2. `server/src/download-recovery.ts:1108-1114` — **`REVISE`** | *Critique:* Unconditionally interpolates `${reclaimableGb} GB`, which prints `"Reclaim 0 GB"` when `hasMeasuredScanBytes === false` (`reclaimableGb === 0`)! Branch on `hasMeasuredScanBytes` (`Claim 20% Off & Reclaim ${reclaimableGb} GB (Code: SCAN5GB20) →` vs `Claim 20% Off Deep Cache Clean (Code: SCAN5GB20) →`). | *Editorial Iteration Note:* Fixed `0 GB` template bug by branching CTA copy on `hasMeasuredScanBytes`.

### `email-a13-dunning` (`email://a13-dunning`) — 1 PASS, 1 REVISE
1. `server/src/download-recovery.ts:1221` — **`REVISE`** | *Critique:* Hardcodes `${Math.max(1, graceDays - 3)} days`, which produces `"1 days left"` when `daysLeft === 1` (`better-writing` pluralization rule!). Use `${daysLeft} ${daysLeft === 1 ? "day" : "days"}` (and use `describePlanScope()` instead of hardcoded `SWEEPR Pro` if Solo/Team). | *Editorial Iteration Note:* Fixed `"1 days"` pluralization defect in T+72h dunning subject.
2. `server/src/download-recovery.ts:1242-1244` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Synced HTML dunning copy with plain-text `"expired card or bank security hold"` reassurance.

### `email-a13-churn-winback` (`email://a13-churn-winback`) — 0 PASS, 1 REVISE
1. `server/src/download-recovery.ts:1345-1346` — **`REVISE`** | *Critique:* Only covers the `cleanedGb > 0` branch and omits the `cleanedGb === 0` qualitative fallback (`download-recovery.ts:1316`), which would otherwise print `"Since you've cleared 0 GB"`! Provide both `cleanedGb > 0` and `cleanedGb === 0` HTML/text branches, plus `SWEEPR Free` continuity. | *Editorial Iteration Note:* Added required `cleanedGb === 0` qualitative branch so zero-telemetry users never see `"cleared 0 GB"`.

### `email-a14-aha-milestone` (`email://a14-aha-milestone`) — 3 PASS, 0 REVISE
1. `server/src/download-recovery.ts:1499` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Removed `🎉` emoji while keeping specific `reclaimedGb` and 30/30 referral framing.
2. `server/src/download-recovery.ts:1526` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Fixed broken AlternativeTo slug to canonical `sweeprcleaner/` (`SEO-08` `ORGANIZATION_SAME_AS`).
3. `server/src/download-recovery.ts:1509` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Removed unlinked Trustpilot mention and added canonical AlternativeTo URL + `6.76 MB native Rust speed`.

### `email-a6-renewal-recap` (`email://a6-renewal-recap`) — 1 PASS, 1 REVISE
1. `server/src/renewal-recap.ts:155, 172, 180` — **`REVISE`** | *Critique:* Contains inline meta-instructions `*(Remove 92-94 fallback; if total_cleaned_gb > 0:)* ... *(else if total_cleaned_gb === 0:)*` and hardcodes `"Annual SWEEPR Pro"`, omitting `solo_annual` (`Solo Annual`). Output clean branched strings without meta-annotations and parameterize plan name. | *Editorial Iteration Note:* Stripped inline logic notes and added `Solo Annual` plan-label support.
2. `server/src/renewal-recap.ts:185-186` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Rerouted active subscriber CTA from `/download` to `/login` Customer Portal.

### `email-giveaway-lifecycle` (`email://giveaway-lifecycle`) — 1 PASS, 1 REVISE
1. `server/src/giveaway.ts:502-503` — **`REVISE`** | *Critique:* `"Protect Up to 5 Devices With 50% Off Pro"` sounds like antivirus/Norton rather than SWEEPR Cleaner (fails Competitor Swap Test) and omits the anchored discounted price (`£24.99/yr` or `half-price Annual Pro`). Rewrite: `"Clean Up to 5 Devices With 50% Off SWEEPR Pro"`. | *Editorial Iteration Note:* Replaced generic antivirus `"Protect"` verb with `"Clean"` + SWEEPR Pro branding.
2. `server/src/giveaway.ts:429, 467, 505, 580` — **`PASS (A-grade)`** | *Editorial Iteration Note:* Added canonical `Benjamin Cook t/a SWEEPR Cleaner` legal footer and `/support` link across all 4 GOTD templates.
