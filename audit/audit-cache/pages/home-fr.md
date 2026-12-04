# Page Audit: `home-fr` (`/fr`)

## Header Metadata
- **Slug**: `home-fr`
- **URL**: `/fr` (`https://sweeprcleaner.com/fr`)
- **Source File & Line Range**: `server/public/index.html:1-2307` + `server/src/app.ts:881-953, 959-961` (`LOCALIZED_META.fr.home` + `renderHtmlFileWithLocale`) + `server/public/i18n.js:1-8` + `server/public/i18n-dict.js`
- **Layout System**: Legacy Glass-Nav + Inline CSS + SSR Localized Meta + Client-Side DOM Text-Node Dictionary (`i18n.js`)
- **Strict Page Grade**: **D**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **C**
  - Pillar B (Content & UX Writing): **D**
  - Pillar C (Visual Design & Signal-to-Noise): **D**
  - Pillar D (34 UX Laws): **D**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **D**
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (excluded from `sitemap.xml`), `SEO-04`, `SEO-05` (`noindex, follow`), `SEO-06` (`/fr/` 301->`/fr`), `CRM-01`, `CRM-02`, `CRM-03`, `CRM-05`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/fr` | `200` / `/fr` | `200` / `/fr` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | **`+251px`** (`innerWidth: 641`, `docScrollWidth: 641`, `bodyScrollWidth: 641`) — **worst mobile overflow among all marketing pages** |
| **Offending Overflow Elements** | None | None | `h1#hero-heading` (`r=641`), `p#heroLeadText` (`r=641`), `a#primaryDownloadCta` (`r=641`), `span#primaryDownloadLabel` (`r=473`), `a#secondaryOrderCta` (`r=641`), `span#secondaryOrderPriceBadge` (`r=481`) |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`72 (48)`** — e.g. `a.brand-link` (`176×34`), `select#globalCurrencySelect` (`147×40`), `a#headerDownloadBtn` (`186×42`), `input#addonBatteryCheckbox` (`20×20`), `Politique de remboursement 14 jours` (`245×18`) |
| **Max Prose Line Length** | `68ch` (`796px`) | `72ch` (`707px`) | `64ch` (`625px`) |
| **Min Font Size / `<12px` Count** | `10.9px` / `28` | `10.9px` / `28` | `10.9px` / `28` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | Yes (`5`; `#primaryDownloadCta` `y=602..656`) | Yes (`5`; `#primaryDownloadCta` `y=445..499`) | Yes (`2`; `#primaryDownloadCta` `y=486..540`) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`"Un nettoyeur simple pour votre PC, Mac, et Android (+ compagnon Web iOS Safari / bêta TestFlight)."`), `<html lang="fr">`, `noindex, follow`, canonical `https://sweeprcleaner.com/fr`. `LOCALIZED_META.fr.home` title (`app.ts:883`) still says `"PC, Mac, iPhone & Android"` while `<h1>` clarifies `compagnon Web iOS Safari / bêta TestFlight`, and `twitter:*` meta tags remain English (`index.html:27-29`).
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`), GA4 `region1.google-analytics.com` CSP `connect-src` block (`security.ts:374`), and 10 lazy-loaded images reporting `naturalWidth === 0` at `y=0` with untranslated English `alt` attributes.

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Awkward Split-Node Translation in `<h1>` (`index.html:1129` + `i18n.js:5`)**: Outputs `"Un nettoyeur simple pour votre PC, Mac, et Android (+ compagnon Web iOS Safari / bêta TestFlight)."` — invalid French comma before `et` (`"Mac, et Android"`), plus generic `"Un nettoyeur simple"` that fails the Swap Test.
2. **Swap Test & Technical Jargon Leaks**: Generic French trust chips (`"Léger & Rapide — Ne ralentit jamais votre appareil"`, `"Sûr et vérifié — Ne supprime jamais vos fichiers personnels"`) fail the Swap Test while Rust identifiers (`scanner.rs:539-842`, `duplicates.rs`, `for_each_target_with_exclusions`) remain untranslated in English inside French UI cards.
3. **Currency Mismatch**: SSR and headless default shows `GBP (£)` (`49,99 £/an`) on `/fr` instead of `EUR (€)` when timezone isn't matched.

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | H1 front-loads generic `"Un nettoyeur simple"` instead of `6,76 Mo` Rust speed & zero-telemetry proof. |
| 2 | Write for Scannability | **Fail** | Longer French phrases (`Télécharger gratuitement (Windows)`, `Quarantaine d'annulation 7 jours`) break mobile layout (`+251px`). |
| 3 | Use Plain, Everyday Language | **Fail** | Mixes French copy with `scanner.rs:539-842`, `duplicates.rs`, and untranslated `alt` attributes. |
| 4 | Prioritize Action-Oriented Labels | **Needs Work** | `"Nettoyez jusqu’à 5 appareils 49,99 £/an"` blurs download vs Pro purchase. |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | Scrubber tabs lead with implementation (`2-Stage SHA-256`) rather than outcome. |
| 6 | Practice Progressive Disclosure | **Fail** | Repetitive legal quarantine disclaimers repeated inline across hero, tiles, and FAQ. |
| 7 | Provide Helpful Microcopy at Friction Points | **Fail** | Links to stale `"Politique de remboursement 14 jours"`; legal routes `/privacy`, `/terms`, `/refund` are English-only. |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Fail** | `renderPricing()` (`index.html:2024-2128`) overwrites French dynamic strings back to English on currency/plan toggle. |
| 9 | Write Conversationally | **Needs Work** | Literal translation preserves English punctuation (`Mac, et Android`) and parentheticals. |
| 10 | Eliminate Redundancy | **Fail** | Duplicate 4-tile grids and 10-card screenshot wall from `index.html`. |

**Failed / Needs Work Details**:
- `index.html:1129` + `i18n.js:5`: `"PC, Mac, et Android"` has an English Oxford comma invalid in French; `"compagnon Web iOS Safari / bêta TestFlight"` clutters the primary `<h1>`.
- `index.html:1351, 1594, 1597, 1645` + `i18n-dict.js`: Renders stale `"Politique de remboursement 14 jours"` (`DISC-01`) and `"All three plans"` (`DISC-02`).
- `index.html:2024-2128`: `renderPricing()` resets `#giantPriceCaption`, `#addonsHeading`, `#faqPlanDynamic`, and `#faqAddonDynamic` to English whenever invoked after `i18n.js` completes.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **`+251px` Mobile Horizontal Overflow**: Longest button label across locales (`Télécharger gratuitement (Windows)` + `49,99 £/an` + `Quarantaine d'annulation 7 jours...`) stretches mobile `innerWidth` to `641px` (`+251px` beyond `390px`).
- **Visual & Asset Bloat**: Inherits dead `.header-controls-inner-unused` CSS, SVG sparkle, 2 duplicate 4-tile grids, 10 lazy captures, `72` tap targets `<44px` (`48` `<24px`), and `28` font nodes `<12px`.

## What to Delete / Cut
- Same structural cuts as `home.md` (`index.html:352-357`, `1045-1046`, generic `.trust-strip`, 7 redundant screenshots, duplicate `.semantic-grid`, inline `scanner.rs` citations).
- Replace `i18n.js` fragile raw text-node splitting across `<em>` tags with whole-element `data-i18n` or SSR localized templates.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Fitts's Law*, *Hick's Law*, *Cognitive Load*, *Law of Prägnanz*, *Chunking*, *Miller's Law*, *Jakob's Law*, *Information Scent*, *Visibility of System Status*, *Consistency / Mental Model*, *Error Prevention*, *Paradox of the Active User*, *Tesler's Law*, *Peak-End Rule*.

- **Jakob's Law & Mental Model** (`i18n.js:8`): Visiting `/fr` sets `localStorage.sweepr_lang = "fr"`, leaking French onto canonical English routes like `/pricing` if visited next.
- **Consistency / Mental Model** (`index.html:2024-2128` vs `i18n.js:8`): Switching plan/currency on `/fr` reverts dynamic pricing captions and FAQs to English.
- **Error Prevention** (`index.html:1942-1955`): Defaults `/fr` currency to `GBP (£)` instead of `EUR (€)` before geo-hydration.
- Plus all 11 layout/copy laws inherited from `home.md` (*Fitts's Law* `72` `<44px` targets, *Hick's Law*, *Cognitive Load*, *Law of Prägnanz*, *Chunking*, *Miller's Law*, *Information Scent*, *Visibility of System Status*, *Paradox of the Active User*, *Tesler's Law*, *Peak-End Rule*).

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Sticky `sweepr_lang = "fr"` Leakage**: Persists French onto English canonical pages (`/pricing`, `/`) in the same browser session.
2. **Pre-Consent Cookies & English Cookie Pill (`DISC-05`)**: `attribution.js` writes 3 persistent 90-day cookies + `localStorage` pre-consent; `#sweeprCookieConsentPill` (`analytics.js:285-302`) renders untranslated in English for French visitors.
3. **Stale Refund/Plans & CSP Block (`DISC-01`, `DISC-02`)**: `"14 jours"` refund policy and `"All three plans"` omit 30-day guarantee and Solo/Lifetime SKUs; GA4 `region1.google-analytics.com` blocked by CSP `connect-src`.
4. **English-Only Legal/Trust Routes**: Links to `/privacy`, `/terms`, `/refund`, `/support`, `/about` drop French users into English pages.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Rendered `<h1>` (`/fr` via `index.html:1129` + `i18n-dict.js`) | `Un nettoyeur simple pour votre PC, Mac, et Android (+ compagnon Web iOS Safari / bêta TestFlight).` | `Libérez des gigaoctets de caches inutiles grâce à un nettoyeur Rust natif de 6,76 Mo.` | R2 Refined: replaced em-dash with natural French phrasing (`grâce à`) and kept 6,76 Mo Rust proof. | None (`SEO-05` `noindex, follow` preserved) |
| Title mismatch (`app.ts:883`) | `SWEEPR Cleaner : Nettoyeur Rapide PC, Mac, iPhone & Android` | `SWEEPR Cleaner : nettoyeur PC, Mac & Android (compagnon Safari iOS)` | R2 Refined: normalized French title capitalization and clarified iOS Safari companion accuracy. | None (aligns with `SEO-09` iOS companion truth) |
| Rendered Hero lead (`index.html:1132-1134`) | Split-node French translation with English fragments | `Nettoyez gratuitement vos fichiers temporaires et caches de navigateur sur Windows, Mac et Android avec aperçu de sécurité et sans compte requis (envoyés vers la Corbeille). Passez à Pro pour les caches GPU/Docker profonds, la vérification de doublons SHA-256 et la quarantaine d'annulation 7 jours. Le mode hors ligne Zero-Telemetry est activé par défaut (avec compagnon Web Safari iOS / bêta TestFlight).` | R2 Refined (Completeness): localized complete French hero lead with safety previews, no-account scan, and Corbeille parity. | None |
| Trust strip & Secondary CTA (`index.html:1141-1176`) | `Léger & Rapide — Ne ralentit jamais votre appareil` / `Nettoyez jusqu'à 5 appareils 49,99 £/an` | `Bandeau confiance : Binaire Rust natif 6,76 Mo` / `Signé SSL.com · Zéro adware` / `Hors ligne par défaut (Zero Telemetry)` / `Quarantaine d'annulation 7 jours en Pro` / `CTA secondaire : Passer à Pro (5 appareils) · {annualPrice}/an` | R2 Refined (Completeness): localized proof chips and verb-first secondary CTA with dynamic `{annualPrice}`. | `SEO-04`, `CRM-01` |
| Rendered refund link (`index.html:1351`) | `Politique de remboursement 14 jours` | `Garantie satisfait ou remboursé 30 jours (14 jours en mensuel)` | R1 Critic approved: accurately localized 30-day / 14-day Monthly refund guarantee. | None (`DISC-01` fix) |
| Tile 4, FAQ & Scrubber Dev row (`index.html:1247, 1593-1597, 1645`) | Untranslated `scanner.rs:539-842` & stale 3-plan / 14-day copy | `Ligne Scrubber : Caches Dev, Docker et de build obsolètes` / `Titre Tuile 4 : 5 formules flexibles (Solo, 5 appareils et À vie)` / `Sous-titre Tuile 4 : Renouvellement à tarif fixe et garantie 30 jours` / `Texte Tuile 4 : Les règles restent à jour à chaque évolution de Windows, macOS et des navigateurs, avec annulation en 1 clic et garantie 30 jours sur Annuel, Solo, 6 mois et À vie v1.x (14 jours en mensuel).` / `Réponse FAQ : SWEEPR Gratuit inclut des analyses illimitées et le nettoyage des fichiers temporaires et caches vers la Corbeille. Les formules payantes se renouvellent à tarif fixe : Solo Annuel couvre 1 appareil ({soloPrice}/an), tandis que Mensuel ({monthlyPrice}/mois), 6 mois ({sixMonthPrice}/6 mois), Pro Annuel ({annualPrice}/an) et À vie v1.x ({lifetimePrice} en paiement unique) couvrent jusqu'à 5 appareils sous Windows, Mac, Android et compagnon Safari iOS / bêta TestFlight. Pour 10, 25 ou 100 postes, consultez /enterprise. Garantie 30 jours sur Annuel, Solo, 6 mois, À vie v1.x et Team (14 jours en mensuel).` | R2 Refined (Completeness): localized Scrubber Dev row, 5-plan Tile 4, and full 5-plan plus Team FAQ in French. | None (`DISC-01`, `DISC-02` fix) |
| Dynamic `renderPricing()` captions (`index.html:2074-2115`) | English strings after tab/currency change | `#detectedLocationLabel : Région : {regionLabel}` / `#planTabAnnualTitle : Forfait annuel · -{annualSavingsPercent} %` / `#switchAnnualSub : soit {annualEq}/mois` / `#switchMonthlySub : {monthlyRenew}/mois · Annulation en 1 clic` / `#addonsHeading : Options Pro facultatives (+{addonAnnualFmt}/an par option)` / `#giantPriceCaption (annual) : Nettoyez jusqu'à 5 appareils sous PC, Mac et Android (plus compagnon Web Safari iOS / bêta TestFlight). Facturation annuelle (soit {annualEq}/mois). Annulation en 1 clic.` / `#giantPriceCaption (monthly) : Facturé {formattedTotal}/mois pour jusqu'à 5 appareils. Annulation à tout moment en 1 clic.` / `#planTabSoloTitle : Solo · 1 appareil ({soloPrice}/an)` / `#planTabSixMonthTitle : 6 mois · -{sixMonthSavingsPercent} % ({sixMoFmt})` / `#planTabLifetimeTitle : À vie v1.x · paiement unique ({lifetimePrice})` | R2 Refined: delivered complete drop-in French copy for all dynamic `renderPricing()` DOM targets. | `CRM-05` |

---

## Concrete Remediation Items
- **[P0]** `server/public/index.html:206, 553` — **Fix `+251px` Mobile Overflow**: Add `overflow-x: hidden` on `html` and `white-space: normal` on `.trust-point`.
- **[P0]** `server/public/i18n.js:8` — **Fix Sticky `sweepr_lang` Leak**: Do not let `/fr` set sticky language for canonical English routes.
- **[P0]** `server/public/index.html:2024-2128` + `i18n-dict.js` — **Prevent English Reversion, Fix Oxford Comma & Sync 30-Day/5-Plan Truth**: Re-run translation on dynamic updates, translate `#sweeprCookieConsentPill` + `alt` text, and update `14 jours` -> `30 jours` (`14 jours mensuel`).
- **[P1]** `server/src/app.ts:883, 911-953` & `index.html:1942-1955` — **Default `/fr` to `EUR` & Align Title/Twitter Meta**.
- **[P1]** `server/src/security.ts:374` & `attribution.js` — **Fix GA4 CSP `connect-src` & Pre-Consent Cookies**.
