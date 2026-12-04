# Page Audit: `pricing-de` (`/de/pricing`)

## Header Metadata
- **Slug**: `pricing-de`
- **URL**: `/de/pricing` (`https://sweeprcleaner.com/de/pricing`)
- **Source File & Line Range**: `server/public/pricing.html:1-1414` + `server/src/app.ts:874-953, 962-963` (`LOCALIZED_META.de.pricing` + `renderHtmlFileWithLocale`) + `server/public/i18n.js:1-8` + `server/public/i18n-dict.js:3-916`
- **Layout System**: Legacy Glass-Nav + Inline CSS + SSR Localized Meta + Client-Side DOM Text-Node Dictionary (`i18n.js`)
- **Strict Page Grade**: **D**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **C**
  - Pillar B (Content & UX Writing): **D**
  - Pillar C (Visual Design & Signal-to-Noise): **D**
  - Pillar D (34 UX Laws): **D**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **D**
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (excluded from `sitemap.xml`), `SEO-04`, `SEO-05` (`noindex, follow`), `SEO-06` (`/de/pricing/` 301->`/de/pricing`), `CRM-01`, `CRM-02`, `CRM-03`, `CRM-05`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/de/pricing` | `200` / `/de/pricing` | `200` / `/de/pricing` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | `0px` (`docScrollWidth: 390`) |
| **Offending Overflow Elements** | None | None | None |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`24 (15)`** — `a.brand-link` (`181×34`), `select#pricingCurrencySelect` (`110×40`), `button#siteMobileMenuBtn` (`58×42`), `button#pWelcomeToggleBtn` (`137×30`), `input#pAddonBattery` (`13×20`), `a#pRefundBadge` (`189×18`), `a#suiteCta` (`230×41`) |
| **Max Prose Line Length** | **`110ch`** (`1160px`) | `69ch` (`634px`, English `#whySubscriptionLead`!) | `34ch` (`358px`) |
| **Min Font Size / `<12px` Count** | `10.6px` / `28` | `10.6px` / `28` | `10.6px` / `28` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | Yes (`6`; `button#pTabAnnual` `y=183..253`) | **No** (`0`; `button#pTabAnnual` at **`y=1119..1171`**) | **No** (`0`; `button#pTabAnnual` at **`y=1912..1964`**) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`"Einfache, faire Preise. Keine überraschenden Pop-ups."`), `<html lang="de">`, `noindex, follow`, canonical `https://sweeprcleaner.com/de/pricing`.
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`), GA4 `region1.google-analytics.com` CSP block (`security.ts:374`), 4 lazy images with English `alt` attributes.

---

## Pillar A — De-AI, Swap Test & Proof of Work
- Inherits `/pricing` strengths (TCO table, flat renewal POV) and generic badge weaknesses (`"✓ Leicht & Schnell — Bremst Ihr Gerät niemals"`).
- **Broken Mixed-Language Credibility**: Presenting German headlines alongside untranslated English pricing buttons (`"Apply WELCOME20"`, `"Annual · Save 58%"`, `"30-Day Money-Back Guarantee"`) and an entire untranslated English `"Why Flat Renewal? Transparent Pricing Across 5 Devices"` + TCO comparison block severely undermines native German buyer trust.

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | Pricing configurator pushed to `y=1119px` (tablet) and `y=1912px` (mobile). |
| 2 | Write for Scannability | **Needs Work** | `110ch` desktop prose (`pricing.html:914`); long German feature descriptions inflate mobile height by +259px vs EN. |
| 3 | Use Plain, Everyday Language | **Fail** | Half-translated hybrid: German intro + English `"Annual · Save 58%"`, `"Apply WELCOME20"`, `"30-Day Money-Back Guarantee"`, `"Why Flat Renewal?"`, and `"Many legacy cleaners hook you..."`. |
| 4 | Prioritize Action-Oriented Labels | **Fail** | Primary promo button `"Apply WELCOME20"` and tabs (`"Annual · Save 58%"`, `"Solo · 1 Dev"`, `"Lifetime v1.x"`) remain in English (`i18n-dict.js` missing keys + `pricing.html:1174` overwrites DOM). |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | TCO outcomes exist in English (`pricing.html:838-899`), inaccessible to non-English German readers. |
| 6 | Practice Progressive Disclosure | **Fail** | Same 5-tab + add-on + Suite + TCO + matrix overload as `pricing.md`. |
| 7 | Provide Helpful Microcopy at Friction Points | **Fail** | `#pRefundBadge` reverts to English `"30-Day Money-Back Guarantee"` (`pricing.html:1204`) right under the checkout button! |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Fail** | Switches mid-card between German (`"Bis zu 5 Geräte reinigen"`) and English (`"Covers 5 PCs, Macs & Phones..."`, `"30-Day Money-Back Guarantee"`). |
| 9 | Write Conversationally | **Needs Work** | Literal translations + English fragments. |
| 10 | Eliminate Redundancy | **Fail** | Repeats 31-word quarantine caveat 4× and flat-renewal pitch 4×. |

**Failed / Needs Work Details**:
- `pricing.html:678-768, 1162-1254` + `i18n-dict.js` + `viewport-data.json`: Verified on `/de/pricing` render that `"Apply WELCOME20"`, `"Annual · Save 58%"`, `"Solo · 1 Dev"`, `"Lifetime v1.x"`, `"30-Day Money-Back Guarantee"`, `#whySubscriptionLead` (`"Many legacy cleaners hook you at $19/£19 Year 1..."`), and `#pPerDeviceCallout` all render in **English** because `render()` (`pricing.html:1119-1284`) overwrites DOM text after `i18n.js` and `i18n-dict.js` lacks the new M1 5-SKU / `WELCOME20` / TCO strings.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **Worst Mobile Fold Delay**: German expansion pushes `button#pTabAnnual` down to **`y=1912px`** on `390px` mobile (more than 2.2 screens below the fold!).
- **Visual Clash & Bloat**: Dark-navy `#0f172a` Security Suite block (`pricing.html:773`), `110ch` desktop prose, `28` font nodes `<12px`, `24` mobile tap targets `<44px` (`15` `<24px`), missing `.skip-link`.

## What to Delete / Cut
- Same cuts as `pricing.md` (`pricing.html:630-635` generic pills, `#whySubscriptionBlock` clutter inside card, `#0f172a` Security Suite clash, 4-figure capture strip, hardcoded `$51.99` span).
- Cut reliance on post-load `i18n.js` `TreeWalker` for `pricing.html` dynamic JS templates; centralize localized strings so `render()` renders native German directly.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Choice Overload*, *Hick's Law*, *Fitts's Law*, *Serial Position Effect*, *Visual Hierarchy / Fold*, *Cognitive Load*, *Aesthetic-Usability Effect*, *Law of Prägnanz*, *Jakob's Law*, *Mental Model / Consistency*, *Information Scent*, *Error Prevention*.

- **Jakob's Law & Mental Model / Consistency** (`i18n.js:8` + `pricing.html:1174-1254`): Mixing German H1 with English plan tabs, English promo button (`Apply WELCOME20`), English refund guarantee (`30-Day Money-Back Guarantee`), and English TCO table destroys linguistic consistency at the exact point of purchase; plus `/de/pricing` sets sticky `localStorage.sweepr_lang = "de"` affecting English routes.
- **Error Prevention** (`pricing.html:1379`): Defaults `/de/pricing` to `GBP (£)` (`4,16 £/Monat`, `£49.99`) when browser timezone isn't matched (instead of `EUR €`).
- **Visual Hierarchy / Fold**: Mobile CTA buried at `y=1912px`; tablet CTA at `y=1119px`.
- Plus *Choice Overload*, *Hick's Law*, *Fitts's Law* (`24` `<44px`), *Cognitive Load*, *Aesthetic-Usability Effect*, *Law of Prägnanz*, *Information Scent* (missing `.skip-link`), *Serial Position Effect*.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Checkout Conversion Leak**: Bilingual English/German checkout configurator (`Apply WELCOME20`, `Annual · Save 58%`, `30-Day Money-Back Guarantee`, `Solo · 1 Dev`) right above `"Weiter zur sicheren Kasse"` creates friction and skepticism for German buyers.
2. **Sticky `sweepr_lang = "de"` Leakage**: Contaminates canonical English URLs visited afterward.
3. **Pre-Consent Cookies & English Cookie Pill (`DISC-05`)**: `attribution.js` sets 3 persistent cookies pre-consent; `#sweeprCookieConsentPill` (`analytics.js:285-302`) renders in English; GA4 `region1.google-analytics.com` blocked by CSP.
4. **English-Only Legal Links**: `/refund`, `/terms`, `/privacy` linked from `/de/pricing` have no German routes.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Page `<h1>`, Lead & Trust pills (`pricing.html:623-634`) | `Einfache, faire Preise. Keine überraschenden Pop-ups.` / `Leicht & Schnell...` | `H1: Feste Preise für 6,76 MB PC- & Mac-Bereinigung. Keine Preissprünge bei Verlängerung.` / `Lead: Bereinigen Sie temporäre Dateien und Browser-Caches kostenlos und ohne Konto (sicher in Ihren Papierkorb). Pro schaltet tiefe GPU-/Docker-Caches, exakte SHA-256-Duplikatprüfung und die 7-Tage-Rückgängig-Quarantäne für 5 Geräte frei (oder wählen Sie Solo für 1 Gerät bzw. Lifetime v1.x als Einmalkauf).` / `Trust-Chips: 6,76 MB natives Rust` / `Standardmäßig Zero Telemetry` / `Feste Verlängerung (kein 5× Preissprung)` | R2 Refined (Completeness): localized `pricing #1-#3` into German with 6,76 MB Rust proof, Papierkorb, and Solo/Lifetime parity. | None |
| `#pTabAnnualTitle` (`pricing.html:678, 1174`) | `Annual · Save 58%` | `Jährlich · 58 % sparen` | R1 Critic approved: crisp native German tab label. | `CRM-05` |
| `#pTabSoloTitle` / `#pTabLifetime` (`pricing.html:682, 694`) | `Solo · 1 Dev` / `Lifetime v1.x` | `Solo · 1 Gerät` / `Lifetime v1.x (Einmalzahlung)` | R2 Refined: clarified `Einmalzahlung` phrasing for native German buyers. | `CRM-05` |
| `#pWelcomeToggleBtn` (`pricing.html:703, 1193`) | `Apply WELCOME20` | `WELCOME20 anwenden (-20 %)` | R1 Critic approved: action-oriented German promo button preserving `WELCOME20` code. | `CRM-05` |
| `#pRefundBadge` (`pricing.html:766, 1204`) | `30-Day Money-Back Guarantee` | `30-Tage-Geld-zurück-Garantie (Monatsabo: 14 Tage)` | R2 Refined: replaced leaked English `"Monthly:"` prefix with natural German `Monatsabo`. | None (`DISC-01` accurate) |
| `#whySubscriptionTitle` / `#whySubscriptionLead` (`pricing.html:719-722`) | `Why Flat Renewal? Transparent Pricing Across 5 Devices` / `Many legacy cleaners hook you at $19/£19 Year 1 and spike 5.2× to $99/£99 at renewal...` | `Warum ein fester Verlängerungspreis? Transparente Preise für 5 Geräte` / `Viele ältere Cleaner locken im 1. Jahr mit {competitorIntro} und erhöhen bei Verlängerung um das 5,2-Fache auf {competitorRenewal}/Jahr. SWEEPR verlängert sich zum festen Listenpreis:` | R2 Refined: replaced hardcoded EUR figures with currency-aware placeholders matching 30-currency support. | None |

---

## Concrete Remediation Items
- **[P0]** `server/public/pricing.html:1119-1284` + `i18n-dict.js` — **Eliminate Mixed-Language Pricing UI**: Add all M1 5-SKU, `WELCOME20`, `#whySubscriptionBlock`, TCO table, and `#pRefundBadge` keys to `i18n-dict.js` AND call `window.applyDictionary(document.documentElement.lang)` at the end of `render()` (or look up localized strings directly in `render()`).
- **[P0]** `server/public/pricing.html:511-513` — **Move `.w3-card` Above Fold on Mobile/Tablet**: Add `.w3-card { order: -1; }` under `@media (max-width: 980px)` (fixes `y=1912px` mobile / `y=1119px` tablet).
- **[P0]** `server/public/i18n.js:8` — **Fix Sticky `sweepr_lang` Poisoning** + `security.ts:374` **GA4 CSP** + `attribution.js` **Pre-Consent Cookies**.
- **[P1]** `server/public/pricing.html:1372-1378` — **Default `/de/pricing` Currency to `EUR`**: When `location.pathname.startsWith('/de')` and no `?currency=` or `sweepr_currency_manual` is set, default fallback currency to `eur` instead of `gbp`.
- **[P1]** `server/public/pricing.html:557-589, 703, 735, 766, 914` — **Fix `24` Tap Targets `<44px`, `28` Text `<12px`, `110ch` Prose, & Add `.skip-link`**.
