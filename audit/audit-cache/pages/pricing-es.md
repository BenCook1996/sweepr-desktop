# Page Audit: `pricing-es` (`/es/pricing`)

## Header Metadata
- **Slug**: `pricing-es`
- **URL**: `/es/pricing` (`https://sweeprcleaner.com/es/pricing`)
- **Source File & Line Range**: `server/public/pricing.html:1-1414` + `server/src/app.ts:901-953, 962-963` (`LOCALIZED_META.es.pricing` + `renderHtmlFileWithLocale`) + `server/public/i18n.js:1-8` + `server/public/i18n-dict.js`
- **Layout System**: Legacy Glass-Nav + Inline CSS + SSR Localized Meta + Client-Side DOM Text-Node Dictionary (`i18n.js`)
- **Strict Page Grade**: **D**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **C**
  - Pillar B (Content & UX Writing): **D**
  - Pillar C (Visual Design & Signal-to-Noise): **D**
  - Pillar D (34 UX Laws): **D**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **D**
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (excluded from `sitemap.xml`), `SEO-04`, `SEO-05` (`noindex, follow`), `SEO-06` (`/es/pricing/` 301->`/es/pricing`), `CRM-01`, `CRM-02`, `CRM-03`, `CRM-05`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/es/pricing` | `200` / `/es/pricing` | `200` / `/es/pricing` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | `0px` (`docScrollWidth: 390`) |
| **Offending Overflow Elements** | None | None | None |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`25 (18)`** — `a.brand-link` (`181×34`), `select#pricingCurrencySelect` (`110×40`), `a.nav-link` Descarga gratuita (`143×40`), `button#pWelcomeToggleBtn` (`137×30`), `input#pAddonBattery` (`13×20`), `a#pRefundBadge` (`189×18`), `a#suiteCta` (`240×41`) |
| **Max Prose Line Length** | **`110ch`** (`1160px`) | `69ch` (`634px`, English `#whySubscriptionLead`!) | `34ch` (`358px`) |
| **Min Font Size / `<12px` Count** | `10.6px` / `28` | `10.6px` / `28` | `10.6px` / `28` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | Yes (`6`; `button#pTabAnnual` `y=183..253`) | **No** (`0`; `button#pTabAnnual` at **`y=1115..1167`**) | **No** (`0`; `button#pTabAnnual` at **`y=1767..1819`**) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`"Precios sencillos y honestos. Sin ventanas emergentes sorpresa."`), `<html lang="es">`, `noindex, follow`, canonical `https://sweeprcleaner.com/es/pricing`.
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`), GA4 `region1.google-analytics.com` CSP block (`security.ts:374`), 4 lazy images with English `alt` attributes.

---

## Pillar A — De-AI, Swap Test & Proof of Work
- Same `/pricing` strengths (TCO table, flat renewal POV), undermined by mixed English UI in the pricing card (`"Annual · Save 58%"`, `"Apply WELCOME20"`, `"30-Day Money-Back Guarantee"`, `"Why Flat Renewal?"`, TCO table) and generic translated trust pills (`"✓ Ligero y Rápido — Nunca ralentiza tu dispositivo"`).

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | Pricing configurator pushed to `y=1115px` (tablet) and `y=1767px` (mobile). |
| 2 | Write for Scannability | **Needs Work** | `110ch` desktop prose (`pricing.html:914`); 4× repeated quarantine caveat. |
| 3 | Use Plain, Everyday Language | **Fail** | Mixes Spanish copy with untranslated English UI (`Apply WELCOME20`, `Annual · Save 58%`, `30-Day Money-Back Guarantee`, `Why Flat Renewal?`) and Rust terms. |
| 4 | Prioritize Action-Oriented Labels | **Fail** | Promo CTA (`"Apply WELCOME20"`) and plan switcher tabs remain in English. |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | TCO comparison table remains in English on `/es/pricing`. |
| 6 | Practice Progressive Disclosure | **Fail** | 5 plans + 2 add-ons + promo + Suite bundle + TCO + matrix all expanded simultaneously. |
| 7 | Provide Helpful Microcopy at Friction Points | **Fail** | `#pRefundBadge` renders English `"30-Day Money-Back Guarantee"` right next to `"Continuar al pago seguro"`. |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Fail** | `render()` (`pricing.html:1119-1284`) overwrites Spanish strings with English mid-DOM. |
| 9 | Write Conversationally | **Needs Work** | Repetitive parenthetical iOS caveats. |
| 10 | Eliminate Redundancy | **Fail** | 4× repeated quarantine & flat-renewal blocks. |

**Failed / Needs Work Details**:
- `pricing.html:678-768, 1162-1254` + `i18n-dict.js` + `viewport-data.json`: Verified on `/es/pricing` render that `"Apply WELCOME20"`, `"Annual · Save 58%"`, `"Solo · 1 Dev"`, `"Lifetime v1.x"`, `"30-Day Money-Back Guarantee"`, `#whySubscriptionLead` (`"Many legacy cleaners hook you..."`), and TCO table render in **English** due to missing `i18n-dict.js` keys and `render()` overwriting DOM text after `i18n.js`.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **Mobile & Tablet Fold Failure**: Configurator CTA pushed to `y=1767px` (mobile) / `y=1115px` (tablet).
- **Visual Clash & Bloat**: Dark `#0f172a` Security Suite block (`pricing.html:773`), `110ch` desktop prose, `28` font nodes `<12px`, `25` mobile tap targets `<44px` (`18` `<24px`), missing `.skip-link`.

## What to Delete / Cut
- Same cuts as `pricing.md` / `pricing-de.md` (`pricing.html:630-635`, `#whySubscriptionBlock` inside card, `#0f172a` Security Suite clash, 4-figure capture strip, hardcoded `$51.99` span).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Choice Overload*, *Hick's Law*, *Fitts's Law*, *Serial Position Effect*, *Visual Hierarchy / Fold*, *Cognitive Load*, *Aesthetic-Usability Effect*, *Law of Prägnanz*, *Jakob's Law*, *Mental Model / Consistency*, *Information Scent*, *Error Prevention*.

- **Jakob's Law & Mental Model / Consistency** (`i18n.js:8` + `pricing.html:1174-1254`): Bilingual Spanish/English checkout card (`Apply WELCOME20`, `Annual · Save 58%`, `30-Day Money-Back Guarantee`) breaks conversion trust; sticky `sweepr_lang = "es"` leaks onto English routes.
- **Error Prevention** (`pricing.html:1379`): Defaults `/es/pricing` to `GBP (£)` (`4,16 £/mes`) instead of `EUR (€)` / `USD ($)` prior to geo-hydration.
- **Visual Hierarchy / Fold** & *Choice Overload*, *Hick's Law*, *Fitts's Law* (`25` `<44px`, `18` `<24px`), *Cognitive Load*, *Aesthetic-Usability Effect*, *Law of Prägnanz*, *Information Scent*, *Serial Position Effect*.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Checkout Conversion Leak**: Untranslated English plan tabs, `WELCOME20` CTA, TCO table, and refund badge on `/es/pricing`.
2. **Sticky `sweepr_lang = "es"` Leakage** + **English-Only Legal Pages** (`/refund`, `/terms`, `/privacy`).
3. **Pre-Consent Cookies & English Cookie Pill (`DISC-05`)**: `attribution.js` sets 3 persistent cookies pre-consent; `#sweeprCookieConsentPill` renders in English; GA4 `region1.google-analytics.com` blocked by CSP.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Page `<h1>`, Lead & Trust pills (`pricing.html:623-634`) | `Precios sencillos y honestos. Sin ventanas emergentes sorpresa.` / `Ligero y Rápido...` | `H1: Precios fijos para limpieza en PC y Mac de 6,76 MB. Sin subidas sorpresa al renovar.` / `Texto: Limpia archivos temporales y cachés de navegador gratis y sin crear cuenta (enviados a tu Papelera). Pásate a Pro para cachés profundas de GPU/Docker, verificación exacta SHA-256 y Cuarentena de deshacer de 7 días en 5 dispositivos (o elige Solo para 1 dispositivo o Vitalicio v1.x en pago único).` / `Insignias: Rust nativo de 6,76 MB` / `Zero Telemetry por defecto` / `Renovación fija (sin subida ×5)` | R2 Refined (Completeness): localized `pricing #1-#3` into Spanish with 6,76 MB Rust proof and Solo/Lifetime parity. | None |
| `#pTabAnnualTitle` (`pricing.html:678, 1174`) | `Annual · Save 58%` | `Anual · Ahorra 58 %` | R1 Critic approved: clear, verb-first Spanish tab label. | `CRM-05` |
| `#pTabSoloTitle` / `#pTabLifetime` (`pricing.html:682, 694`) | `Solo · 1 Dev` / `Lifetime v1.x` | `Solo · 1 dispositivo` / `Vitalicio v1.x (pago único)` | R2 Refined: unified `dispositivo` terminology and clarified `pago único`. | `CRM-05` |
| `#pWelcomeToggleBtn` (`pricing.html:703, 1193`) | `Apply WELCOME20` | `Aplicar WELCOME20 (-20 %)` | R1 Critic approved: verb-first Spanish promo toggle preserving `WELCOME20`. | `CRM-05` |
| `#pRefundBadge` (`pricing.html:766, 1204`) | `30-Day Money-Back Guarantee` | `Garantía de devolución de 30 días (Mensual: 14 días)` | R2 Refined: replaced leaked English `"Monthly:"` prefix with Spanish `Mensual`. | None (`DISC-01` accurate) |
| `#whySubscriptionTitle` / `#whySubscriptionLead` (`pricing.html:719-722`) | `Why Flat Renewal? Transparent Pricing Across 5 Devices` / `Many legacy cleaners hook you...` | `¿Por qué renovación fija? Precios claros para 5 dispositivos` / `Muchos limpiadores te enganchan a {competitorIntro} el primer año y luego suben 5,2 veces a {competitorRenewal}/año al renovar. SWEEPR mantiene el precio fijo:` | R2 Refined: parameterized competitor anchor prices for multi-currency Spanish accuracy (USD/MXN/EUR). | None |

---

## Concrete Remediation Items
- **[P0]** `server/public/pricing.html:1119-1284` + `i18n-dict.js` — **Eliminate Mixed-Language Pricing UI**: Add all missing Spanish M1/5-SKU/`WELCOME20`/TCO keys to `i18n-dict.js` and re-apply localization inside `render()`.
- **[P0]** `server/public/pricing.html:511-513` — **Move `.w3-card` Above Fold on Mobile/Tablet** (`order: -1` under `max-width: 980px`).
- **[P0]** `server/public/i18n.js:8` + `security.ts:374` + `attribution.js` — **Fix Sticky `sweepr_lang`, GA4 CSP, & Pre-Consent Cookies**.
- **[P1]** `server/public/pricing.html:1372-1378` — **Default `/es/pricing` Currency to `EUR`**.
- **[P1]** `server/public/pricing.html:557-589, 703, 735, 766, 914` — **Fix `25` Tap Targets `<44px`, `28` Text `<12px`, `110ch` Prose, & Add `.skip-link`**.
