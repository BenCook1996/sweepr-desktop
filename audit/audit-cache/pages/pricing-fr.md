# Page Audit: `pricing-fr` (`/fr/pricing`)

## Header Metadata
- **Slug**: `pricing-fr`
- **URL**: `/fr/pricing` (`https://sweeprcleaner.com/fr/pricing`)
- **Source File & Line Range**: `server/public/pricing.html:1-1414` + `server/src/app.ts:888-953, 962-963` (`LOCALIZED_META.fr.pricing` + `renderHtmlFileWithLocale`) + `server/public/i18n.js:1-8` + `server/public/i18n-dict.js`
- **Layout System**: Legacy Glass-Nav + Inline CSS + SSR Localized Meta + Client-Side DOM Text-Node Dictionary (`i18n.js`)
- **Strict Page Grade**: **D**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **C**
  - Pillar B (Content & UX Writing): **D**
  - Pillar C (Visual Design & Signal-to-Noise): **D**
  - Pillar D (34 UX Laws): **D**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **D**
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (excluded from `sitemap.xml`), `SEO-04`, `SEO-05` (`noindex, follow`), `SEO-06` (`/fr/pricing/` 301->`/fr/pricing`), `CRM-01`, `CRM-02`, `CRM-03`, `CRM-05`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/fr/pricing` | `200` / `/fr/pricing` | `200` / `/fr/pricing` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | `0px` (`docScrollWidth: 390`) |
| **Offending Overflow Elements** | None | None | None |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`24 (16)`** — `a.brand-link` (`181×34`), `select#pricingCurrencySelect` (`110×40`), `button#siteMobileMenuBtn` (`57×42`), `button#pWelcomeToggleBtn` (`137×30`), `input#pAddonBattery` (`13×20`), `a#pRefundBadge` (`189×18`), `a#suiteCta` (`240×41`) |
| **Max Prose Line Length** | **`110ch`** (`1160px`) | `69ch` (`634px`, English `#whySubscriptionLead`!) | `34ch` (`358px`) |
| **Min Font Size / `<12px` Count** | `10.6px` / `28` | `10.6px` / `28` | `10.6px` / `28` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | Yes (`6`; `button#pTabAnnual` `y=183..253`) | **No** (`0`; `button#pTabAnnual` at **`y=1115..1167`**) | **No** (`0`; `button#pTabAnnual` at **`y=1763..1816`**) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`"Tarifs simples et transparents. Sans fenêtres pop-up surprises."`), `<html lang="fr">`, `noindex, follow`, canonical `https://sweeprcleaner.com/fr/pricing`.
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`), GA4 `region1.google-analytics.com` CSP block (`security.ts:374`), 4 lazy images with English `alt` attributes.

---

## Pillar A — De-AI, Swap Test & Proof of Work
- Inherits `/pricing` TCO proof and flat-renewal POV, undermined by the exact same bilingual English leakage inside the configurator (`"Annual · Save 58%"`, `"Apply WELCOME20"`, `"30-Day Money-Back Guarantee"`, `"Why Flat Renewal?"`, and the entire TCO table) and generic translated trust pills (`"✓ Léger & Rapide — Ne ralentit jamais votre appareil"`).

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | Pricing configurator pushed to `y=1115px` (tablet) and `y=1763px` (mobile). |
| 2 | Write for Scannability | **Needs Work** | `110ch` desktop prose (`pricing.html:914`); 4× repeated quarantine caveat. |
| 3 | Use Plain, Everyday Language | **Fail** | Mixes French copy with untranslated English UI (`Apply WELCOME20`, `Annual · Save 58%`, `30-Day Money-Back Guarantee`, `Why Flat Renewal?`) and Rust terms (`telemetry_enabled = false`). |
| 4 | Prioritize Action-Oriented Labels | **Fail** | Promo CTA (`"Apply WELCOME20"`) and plan switcher tabs remain in English. |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | TCO comparison remains in English on `/fr/pricing`. |
| 6 | Practice Progressive Disclosure | **Fail** | 5 plans + 2 add-ons + promo + Suite bundle + TCO + matrix all expanded simultaneously. |
| 7 | Provide Helpful Microcopy at Friction Points | **Fail** | `#pRefundBadge` renders English `"30-Day Money-Back Guarantee"` right next to `"Continuer vers le paiement sécurisé"`. |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Fail** | `render()` (`pricing.html:1119-1284`) overwrites French strings with English mid-DOM. |
| 9 | Write Conversationally | **Needs Work** | Repetitive parenthetical iOS caveats. |
| 10 | Eliminate Redundancy | **Fail** | 4× repeated quarantine & flat-renewal blocks. |

**Failed / Needs Work Details**:
- `pricing.html:678-768, 1162-1254` + `i18n-dict.js` + `viewport-data.json`: Verified on `/fr/pricing` render that `"Apply WELCOME20"`, `"Annual · Save 58%"`, `"Solo · 1 Dev"`, `"Lifetime v1.x"`, `"30-Day Money-Back Guarantee"`, `#whySubscriptionLead` (`"Many legacy cleaners hook you..."`), and TCO table render in **English** due to missing `i18n-dict.js` keys and `render()` overwriting DOM text after `i18n.js`.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **Mobile & Tablet Fold Failure**: Configurator CTA pushed to `y=1763px` (mobile) / `y=1115px` (tablet).
- **Visual Clash & Bloat**: Dark `#0f172a` Security Suite block (`pricing.html:773`), `110ch` desktop prose, `28` font nodes `<12px`, `24` mobile tap targets `<44px` (`16` `<24px`), missing `.skip-link`.

## What to Delete / Cut
- Same cuts as `pricing.md` / `pricing-de.md` (`pricing.html:630-635`, `#whySubscriptionBlock` inside card, `#0f172a` Security Suite clash, 4-figure capture strip, hardcoded `$51.99` span).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Choice Overload*, *Hick's Law*, *Fitts's Law*, *Serial Position Effect*, *Visual Hierarchy / Fold*, *Cognitive Load*, *Aesthetic-Usability Effect*, *Law of Prägnanz*, *Jakob's Law*, *Mental Model / Consistency*, *Information Scent*, *Error Prevention*.

- **Jakob's Law & Mental Model / Consistency** (`i18n.js:8` + `pricing.html:1174-1254`): Bilingual French/English checkout card (`Apply WELCOME20`, `Annual · Save 58%`, `30-Day Money-Back Guarantee`) breaks conversion trust; sticky `sweepr_lang = "fr"` leaks onto English pages.
- **Error Prevention** (`pricing.html:1379`): Defaults `/fr/pricing` to `GBP (£)` (`4,16 £/mois`) instead of `EUR (€)` when timezone isn't matched.
- **Visual Hierarchy / Fold** & *Choice Overload*, *Hick's Law*, *Fitts's Law* (`24` `<44px`), *Cognitive Load*, *Aesthetic-Usability Effect*, *Law of Prägnanz*, *Information Scent*, *Serial Position Effect*.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Checkout Conversion Leak**: Untranslated English plan tabs, `WELCOME20` CTA, TCO table, and refund badge on `/fr/pricing`.
2. **Sticky `sweepr_lang = "fr"` Leakage** + **English-Only Legal Pages** (`/refund`, `/terms`, `/privacy`).
3. **Pre-Consent Cookies & English Cookie Pill (`DISC-05`)**: `attribution.js` sets 3 persistent cookies pre-consent; `#sweeprCookieConsentPill` renders in English; GA4 `region1.google-analytics.com` blocked by CSP.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Page `<h1>`, Lead & Trust pills (`pricing.html:623-634`) | `Tarifs simples et transparents. Sans fenêtres pop-up surprises.` / `Léger & Rapide...` | `H1 : Tarifs fixes pour un nettoyage PC et Mac de 6,76 Mo. Zéro hausse au renouvellement.` / `Texte : Nettoyez gratuitement vos fichiers temporaires et caches de navigateur sans compte (envoyés vers la Corbeille). Passez à Pro pour les caches GPU/Docker profonds, la vérification de doublons SHA-256 et la quarantaine d'annulation 7 jours sur 5 appareils (ou optez pour Solo 1 appareil ou À vie v1.x en paiement unique).` / `Badges : Rust natif 6,76 Mo` / `Zero-Telemetry par défaut` / `Tarif fixe garanti (sans hausse ×5)` | R2 Refined (Completeness): localized `pricing #1-#3` into French with 6,76 Mo Rust proof and Solo/Lifetime parity. | None |
| `#pTabAnnualTitle` (`pricing.html:678, 1174`) | `Annual · Save 58%` | `Annuel · -58 %` | R1 Critic approved: concise native French tab label. | `CRM-05` |
| `#pTabSoloTitle` / `#pTabLifetime` (`pricing.html:682, 694`) | `Solo · 1 Dev` / `Lifetime v1.x` | `Solo · 1 appareil` / `À vie v1.x (paiement unique)` | R2 Refined: replaced ambiguous `(1×)` shorthand with clear `paiement unique`. | `CRM-05` |
| `#pWelcomeToggleBtn` (`pricing.html:703, 1193`) | `Apply WELCOME20` | `Appliquer WELCOME20 (-20 %)` | R1 Critic approved: verb-first French promo toggle preserving `WELCOME20`. | `CRM-05` |
| `#pRefundBadge` (`pricing.html:766, 1204`) | `30-Day Money-Back Guarantee` | `Garantie satisfait ou remboursé 30 jours (Mensuel : 14 jours)` | R2 Refined: fixed untranslated English `"Monthly:"` leak to French `Mensuel`. | None (`DISC-01` accurate) |
| `#whySubscriptionTitle` / `#whySubscriptionLead` (`pricing.html:719-722`) | `Why Flat Renewal? Transparent Pricing Across 5 Devices` / `Many legacy cleaners hook you...` | `Pourquoi un tarif fixe ? Des prix transparents pour 5 appareils` / `De nombreux nettoyeurs attirent à {competitorIntro} la 1re année puis multiplient le tarif par 5,2 à {competitorRenewal}/an au renouvellement. SWEEPR reste au même tarif fixe :` | R2 Refined: parameterized competitor TCO figures to prevent EUR mismatch on CAD/CHF/GBP views. | None |

---

## Concrete Remediation Items
- **[P0]** `server/public/pricing.html:1119-1284` + `i18n-dict.js` — **Eliminate Mixed-Language Pricing UI**: Add all missing French M1/5-SKU/`WELCOME20`/TCO keys to `i18n-dict.js` and re-apply localization inside `render()`.
- **[P0]** `server/public/pricing.html:511-513` — **Move `.w3-card` Above Fold on Mobile/Tablet** (`order: -1` under `max-width: 980px`).
- **[P0]** `server/public/i18n.js:8` + `security.ts:374` + `attribution.js` — **Fix Sticky `sweepr_lang`, GA4 CSP, & Pre-Consent Cookies**.
- **[P1]** `server/public/pricing.html:1372-1378` — **Default `/fr/pricing` Currency to `EUR`**.
- **[P1]** `server/public/pricing.html:557-589, 703, 735, 766, 914` — **Fix `24` Tap Targets `<44px`, `28` Text `<12px`, `110ch` Prose, & Add `.skip-link`**.
