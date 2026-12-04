# Page Audit: `/de/order` (`order-de`)

## Header Metadata
- **Slug:** `order-de`
- **URL:** `/de/order` (`/de/order/` 301-redirects to `/de/order`)
- **Source File & Line Range:** `server/public/order.html:1-3604` rendered via `renderHtmlFileWithLocale(c, "./public/order.html", "de")` at `server/src/app.ts:911-969`
- **Layout System:** Legacy Tailwind (`/vendor/tailwind.min.css`) + `server/public/style.css` + client-side `i18n.js` / `i18n-dict.js` DOM text replacement
- **Strict Page Grade:** **D**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **C-** (Inherits `/order` strengths/weaknesses, severely undermined by mixed German/English language leakage on checkout).
  - **Pillar B (Content Quality & UX Writing):** **D** (Untranslated `<title>`, `<meta description>`, `<h1>`, plan tabs, `Apply WELCOME20`, `30-Day Full Refund Guarantee`, `COMPLETE ORDER & UNLOCK`, and legal consent copy).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C-** (Same 11 WCAG AA contrast fails, `171ch` footer width, and `10px` micro-text as `/order`, plus longer German strings crowding compact pills).
  - **Pillar D (34 UX Laws):** **D** (Violates Mental Model & Jakob's Law: German URL `/de/order` shows English H1, English TCO banner, English checkout button, and mixes `,` and `.` decimal separators like `£119.88 · 49,99 £ / Jahr`).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **D** (All `/order` privacy issues + missing `LOCALIZED_META.de.order` in `app.ts:863-909`, English canonical `https://sweeprcleaner.com/order`, and `i18n.js` sticky `localStorage.sweepr_lang = "de"` leaking back onto `/pricing` and `/`).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `SEO-05`, `SEO-06`, `CRM-01`, `CRM-02`, `CRM-03`, `CRM-04`, `CRM-05`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1425`) | `0px` (`scrollWidth: 753`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) | `0` (`0`) | **`23` (`14`)** |
| **Max Prose Line Length (`ch`)** | **`171ch`** (`p.text-gray-400`) | **`109ch`** (`p.text-gray-400`) | `53ch` (`p.text-gray-400`) |
| **Min Font Size / `<12px` Count** | `10px` / **`28`** | `10px` / **`37`** | `10px` / **`36`** |
| **WCAG AA Contrast Fails** | **`11`** | **`11`** | **`11`** |
| **Primary CTA Above Fold** | Yes (`#planCardAnnual` `y=125`) | Yes (`y=125`) | Yes (`#mobileSummaryToggleBtn` `y=105`) |

### Verified Localization, Telemetry & Accessibility Failures
1. **Untranslated Head Metadata (`app.ts:863-909, 923-950`):** `LOCALIZED_META.de` only defines `home` and `pricing`, NOT `order`. Therefore `renderHtmlFileWithLocale` leaves `<title>Complete Your SWEEPR Cleaner Pro Order — Official Checkout</title>`, `<meta name="description">`, `og:title`, `og:description`, and `<link rel="canonical" href="https://sweeprcleaner.com/order">` completely in English!
2. **Severe German/English Mixed Copy (Verified via `viewport-data.json` & `i18n-dict.js` check):**
   - `<h1>` (`order.html:358`): `"Clean up to 5 devices"` (English, and hidden).
   - Desktop plan tabs (`order.html:371-387`): `"★ Annual — £4.16/mo (Save 58%)"`, `"Solo (1 Dev) — £29.99/yr"`, `"Lifetime v1.x — £79.99 once"` (all missing from `i18n-dict.js`).
   - Mobile/Desktop promo & CTA (`order.html:771, 989, 1867`): `"Apply WELCOME20"`, `"COMPLETE ORDER & UNLOCK · £49.99"` remain English while surrounding text switches to `"ODER"`, `"HEUTE FÄLLIG"`, `"AM BELIEBTESTEN — 58 % SPAREN"`, `"1. Monat für 1,99 £ testen →"`.
   - Legal & refund badges (`order.html:353, 974-975, 997`): `"30-Day Full Refund Guarantee"` and `"I agree to the Terms of Service, Privacy Policy, and Refund Policy."` stay in English because `i18n.js:5` walks individual DOM text nodes split by `<a>` tags!
   - Mixed currency formatting (`viewport-data.json` mobile `fontUnder12Samples`): `"£119.88 · 49,99 £ / Jahr"` mixes English dot-decimal GBP on strikethrough with German comma-decimal formatting.
3. **11 WCAG AA Contrast Fails & 23 Mobile Tap Targets `<44px`:** Identical to `/order` (`span.text-gray-300` `1.47:1`, PayPal `Pal` `2.93:1`, Google Pay `4.10:1`, `ODER` `2.24:1`/`2.54:1`, `(Für sofortigen Lizenzschlüssel)` `2.24:1`/`2.54:1`, CVV `i` `4.26:1`, `#submitBtnText` `1.14:1` due to missing gradient fallback; `16×16px` checkboxes, `24–26px` promo/intro buttons).
4. **Sticky `localStorage.sweepr_lang = "de"` Leakage (`i18n.js:8`):** Visiting `/de/order` sets `localStorage.sweepr_lang = "de"`, corrupting subsequent visits to English routes like `/pricing` or `/`.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test & Credibility:** German buyers on `/de/order` seeing half-translated machine/dictionary fragments (`"SWEEPR Pro · Annual Plan Am beliebtesten — 58 % sparen"`, `"COMPLETE ORDER & UNLOCK · £49.99"`, English legal terms) immediately perceive an untrustworthy, hastily localized checkout—triggering the exact credibility concern associated with low-trust PC utilities.
- **Proof of Work:** Technical differentiators (`71 Audited Rules`, `455 Path Patterns`, `O(1) move`) are either untranslated English or missing from `i18n-dict.js`, stripping German users of SWEEPR's engineering proof.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Fail** | English `<title>` and hidden English `<h1>` fail to orient German visitors. |
| 2 | Write for Scannability | **Fail** | Bilingual English/German patchwork forces users to mentally translate pricing, TCO, and legal consent. |
| 3 | Plain, Everyday Language | **Fail** | Untranslated English checkout labels (`Apply WELCOME20`, `COMPLETE ORDER & UNLOCK`, `30-Day Full Refund Guarantee`). |
| 4 | Action-Oriented Labels | **Fail** | Primary submit CTA (`#submitBtnText`) stays English `COMPLETE ORDER & UNLOCK · £49.99`. |
| 5 | Focus on User Outcomes | **Needs Work** | Inherited `/order` generic copy, partially untranslated. |
| 6 | Progressive Disclosure | **Fail** | Same overload as `/order` across 5 tiers + 2 add-ons + TCO essay. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | Legal agreement (`order.html:974-975`) and refund badge (`order.html:353`) stay in English on German checkout! |
| 8 | Voice Consistent, Tone to Context | **Fail** | Tone switches abruptly between German trust copy and English boilerplate/modal. |
| 9 | Write Conversationally | **Needs Work** | Mixed formal German (`Sie`) and untranslated English (`you`). |
| 10 | Eliminate Redundancy | **Fail** | Same repeated claims as `/order`. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Inherits all `/order` visual defects: `11` WCAG AA contrast failures, `greenPulse` infinite animation, dark neon `#discountModal`, `171ch` footer width, and `10px–11px` micro-copy.
- German words (e.g., `"1. Monat für 1,99 £ testen →"`, `"Tippen für enthaltene Funktionen & optionale..."`) widen buttons (`#claimIntroRescueBtn` `171px` vs `159px`), threatening truncation/wrapping on narrower screens.

### What to Delete / Cut
- **Delete** reliance on fragile client-side `i18n.js` text-node tree-walking for dynamic JS-formatted strings and split-link `<label>` elements on `/de/order`.
- **Delete** `@keyframes greenPulse` (`order.html:196-203`), `#discountModal` glow orbs (`order.html:1039-1040`), and dead `#billingAddress` JS references.
- **Cut** the untranslated English `"Why Engineers..."` competitor essay (`order.html:471-476`) and hardcoded `$`/`£` TCO banner (`order.html:439-441`)—on `/de/order` (which defaults to EUR/DACH or geo-resolved currency), showing `$116.98 / £89.98` in English is actively confusing.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Mental Model (Fail):** German URL `/de/order` + `ODER` + English `COMPLETE ORDER & UNLOCK` + mixed `£119.88` / `49,99 £` breaks buyer expectations at the exact moment of entering card/SEPA IBAN details.
2. **Jakob's Law (Fail):** Mixing two languages inside a single checkout form violates standard localized e-commerce conventions.
3. **Choice Overload & Hick's Law (Fail):** Same 5-plan + 2-addon + rescue-bar overload as `/order`.
4. **Cognitive Load (Fail):** Reading German labels, English CTAs, and English legal consent simultaneously multiplies checkout friction.
5. **Fitts's Law (Fail on Mobile):** `23` tap targets `<44×44px` (`14` `<24px`), including `16×16px` checkboxes.
6. **Error Prevention (Needs Work):** German users clicking `TERMS` / `PRIVACY` / `REFUND` links (`order.html:975`) are taken to untranslated English legal pages without German-language warning or localized checkout consent text.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **EU/DE GDPR & Consumer Law Risk:**
  - Germany (DACH) has strict *Buttonlösung* (§ 312j BGB) and GDPR/TTDSG enforcement: leaving the checkout submit CTA in English (`COMPLETE ORDER & UNLOCK · £49.99`) and the auto-renewal/legal consent checkbox in English on `/de/order` is a major conversion and compliance risk.
  - Pre-consent persistent cookies (`attribution.js`) and `#email` blur `POST /api/lead` (`order.html:3588`) fire before any consent on German/EU visitors.
- **Sticky i18n Cross-Route Leakage (`i18n.js:8`):** `localStorage.setItem('sweepr_lang', 'de')` persists across `/pricing` and `/` even when the user later visits canonical English URLs.
- **SEPA Direct Debit Advantage:** `order.html:948-960` properly supports SEPA IBAN (`DE89 3704...`), which is strong for Germany, though `#sepaRefundNote` (`line 958`) is also missing from `i18n-dict.js`!

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:863-909` (`LOCALIZED_META.de.order`) | `<title>Complete Your SWEEPR Cleaner Pro Order — Official Checkout</title>` | `SWEEPR Cleaner Pro Bestellung abschließen \| Offizieller Checkout` | R2 Refined: replaced em-dash in German checkout title with pipe separator. | None (`SEO-05` preserves `noindex, nofollow`) |
| `order.html:353` (via `i18n-dict.js`) | `30-Day Full Refund Guarantee` | `30 Tage Geld-zurück-Garantie (14 Tage bei Monatsabo)` | R2 Refined: added 14-day Monthly distinction to German checkout guarantee badge. | None (`DISC-01`) |
| `order.html:371-387` (via `i18n-dict.js` / template) | `★ Annual — £4.16/mo (Save 58%)` | `Jahresabo · {annualMoEq}/Monat (58 % sparen)` / `Solo (1 Gerät) · {soloPrice}/Jahr` / `6 Monate · {sixMoEq}/Monat (35 % sparen)` / `Monatlich · {monthlyPrice}/Monat` / `Lifetime v1.x · {lifetimePrice} einmalig` | R2 Refined: removed decorative star and em-dash across all 5 German plan tabs. | `CRM-05` (IDs intact) |
| `order.html:358, 432-441` (Heading, Subhead & TCO) | `Clean up to 5 devices` / `Clears leftover junk files...` / `Flat Renewal — No 5× Price Spike...` | `Überschrift: {planId === 'solo_annual' ? 'SWEEPR Cleaner Solo freischalten (1 Gerät)' : 'SWEEPR Cleaner Pro freischalten (5 Geräte)'}` / `Untertitel: 6,76 MB nativer Rust-Cleaner mit tiefer GPU-/Docker-Bereinigung, SHA-256-Duplikatprüfung und 7-Tage-Rückgängig-Quarantäne für {deviceScopeCopyDe}.` / `TCO-Hinweis: Feste Verlängerungsgarantie: Andere Cleaner locken im 1. Jahr mit {competitorIntro} und erhöhen danach auf {competitorRenewal}/Jahr. Mit WELCOME20 kostet SWEEPR über 2 Jahre {yr2Sweepr} (statt {yr2Competitor}) und über 3 Jahre {yr3Sweepr} (statt {yr3Competitor}).` | R2 Refined (Completeness): localized plan-aware checkout heading, 6,76 MB Rust subhead, and dynamic TCO banner in German. | `CRM-05` |
| `order.html:771, 536` | `Apply WELCOME20` | `WELCOME20 anwenden (-20 %)` | R1 Critic approved: crisp German promo action. | `CRM-05` |
| `order.html:885, 1002` (`#email` notice & Stripe proof) | `Email Address (For instant license key)` / `256-Bit SSL` | `E-Mail-Label: E-Mail-Adresse (für den sofortigen Lizenzschlüssel)` / `Hinweis unter #email: Wird für Ihren Lizenzschlüssel und die Bestellwiederherstellung genutzt. Jederzeit abmeldbar.` / `Vertrauenshinweis: Abwicklung über Stripe (PCI-DSS Level 1) · Benjamin Cook t/a SWEEPR Cleaner` | R2 Refined (Completeness): localized `CRM-04` email-blur recovery notice and Stripe PCI-DSS operator proof. | `CRM-04`, `CRM-05` |
| `order.html:974-975` | `I agree to the Terms of Service, Privacy Policy, and Refund Policy.` | `Ich stimme den Nutzungsbedingungen, der Datenschutzerklärung und den Rückerstattungsrichtlinien zu.` | R1 Critic approved: complete, grammatical German legal consent sentence matching `#legalConsent`. | None (`#legalConsent` intact) |
| `order.html:1867` | `Complete Order & Unlock · £49.99` | `Zahlungspflichtig bestellen · {total}` | R1 Critic approved: complies with German Buttonlösung (§ 312j BGB). | None (`#submitBtnText` intact) |
| `order.html:1052-1120` (`#discountModal`) | `SPECIAL INTRODUCTORY OFFER` / `CLAIM DISCOUNT` / `14-Day Refund` | `Badge: EINFÜHRUNGSANGEBOT` / `Überschrift: 1. Monat SWEEPR Cleaner Pro für nur {introPrice}` / `Punkte: Bis zu 5 Geräte bereinigen · Tiefe GPU-/Docker-Bereinigung, Deinstallierer und 7-Tage-Rückgängig-Quarantäne · 14 Tage Geld-zurück-Garantie für das Monatsabo` / `Button: Zu {introPrice} im 1. Monat wechseln` / `Hinweis: Gilt nur für Monat 1; danach regulär {monthlyRenew}/Monat, jederzeit mit 1 Klick kündbar.` | R2 Refined (Completeness): localized exit-intent `#discountModal` with dynamic `{introPrice}` and 14-day Monthly refund rule. | `CRM-05` |

---

## Concrete Remediation Items

- **[P0] Add `LOCALIZED_META.de.order` & `i18n-dict.js` coverage for all `/order` strings (`server/src/app.ts:865, 924`, `server/public/i18n-dict.js`, `server/public/order.html:1497-1868`):**
  - *Principle:* Pillar B Plain Language & Pillar E German Checkout Compliance.
  - *Effort / Impact:* Medium / Critical.
  - *Exact Fix:* Extend `LOCALIZED_META` in `app.ts:865` to include `"order"`, update `pageKey` check at `app.ts:924`, add a `data-i18n-template` or `t(key, vars)` helper in `order.html` so dynamic JS strings (`selectOrderPlan`, `applyOrderCoupon`, `#termsConsentLabel`, `#submitBtnText`, `#sepaRefundNote`) translate cleanly without breaking on interpolated prices or `<a>` tags, and localize number formatting via `Intl.NumberFormat('de-DE', ...)`.
- **[P0] Fix all 11 WCAG AA contrast fails, hidden `<h1>`, and `#email` blur privacy leak:**
  - *Principle:* WCAG 2.2 AA / Pillar E GDPR-PECR (same root fixes as `/order`).
  - *Effort / Impact:* Low / Critical.
  - *Exact Fix:* Apply `/order` P0 contrast, `<h1>`, and pre-consent/lead-capture fixes in `server/public/order.html` (shared template).
- **[P1] Fix sticky `localStorage.sweepr_lang` cross-route pollution (`server/public/i18n.js:8`):**
  - *Principle:* Pillar D Mental Model / Pillar E Localization.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* On canonical English routes (path does not start with `/de`, `/fr`, `/es`), only apply `localStorage.sweepr_lang` if explicitly toggled via the dropdown on that session rather than overriding canonical English URLs on navigation from `/de/order`.
- **[P1] Increase mobile tap targets to `>=44×44px` and strip English TCO/competitor walls (`order.html:439-476, 771-973`):**
  - *Principle:* Pillar D Fitts's Law & Choice Overload.
  - *Effort / Impact:* Medium / High.
  - *Exact Fix:* Shared with `/order`.
