# Page Audit: `home-es` (`/es`)

## Header Metadata
- **Slug**: `home-es`
- **URL**: `/es` (`https://sweeprcleaner.com/es`)
- **Source File & Line Range**: `server/public/index.html:1-2307` + `server/src/app.ts:895-953, 959-961` (`LOCALIZED_META.es.home` + `renderHtmlFileWithLocale`) + `server/public/i18n.js:1-8` + `server/public/i18n-dict.js`
- **Layout System**: Legacy Glass-Nav + Inline CSS + SSR Localized Meta + Client-Side DOM Text-Node Dictionary (`i18n.js`)
- **Strict Page Grade**: **D**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **C**
  - Pillar B (Content & UX Writing): **D**
  - Pillar C (Visual Design & Signal-to-Noise): **D**
  - Pillar D (34 UX Laws): **D**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **D**
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (excluded from `sitemap.xml`), `SEO-04`, `SEO-05` (`noindex, follow`), `SEO-06` (`/es/` 301->`/es`), `CRM-01`, `CRM-02`, `CRM-03`, `CRM-05`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/es` | `200` / `/es` | `200` / `/es` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | **`+201px`** (`innerWidth: 591`, `docScrollWidth: 591`, `bodyScrollWidth: 591`) |
| **Offending Overflow Elements** | None | None | `h1#hero-heading` (`r=591`), `p#heroLeadText` (`r=591`), `a#primaryDownloadCta` (`r=591`), `span#primaryDownloadLabel` (`r=426`), `a#secondaryOrderCta` (`r=591`), `span#secondaryOrderPriceBadge` (`r=450`) |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`71 (46)`** — e.g. `a.brand-link` (`176×34`), `select#globalCurrencySelect` (`147×40`), `a#headerDownloadBtn` (`150×42`), `input#addonBatteryCheckbox` (`20×20`), `Política de reembolso de 14 días` (`224×18`) |
| **Max Prose Line Length** | `68ch` (`796px`) | `72ch` (`707px`) | `58ch` (`575px`) |
| **Min Font Size / `<12px` Count** | `10.9px` / `28` | `10.9px` / `28` | `10.9px` / `28` |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | Yes (`5`; `#primaryDownloadCta` `y=602..656`) | Yes (`5`; `#primaryDownloadCta` `y=423..477`) | Yes (`2`; `#primaryDownloadCta` `y=488..542`) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`"Un limpiador sencillo para tu PC, Mac, y Android (+ complemento web iOS Safari / beta TestFlight)."`), `<html lang="es">`, `noindex, follow`, canonical `https://sweeprcleaner.com/es`. `twitter:*` tags remain English (`index.html:27-29`).
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`), GA4 `region1.google-analytics.com` CSP `connect-src` block (`security.ts:374`), and 10 lazy-loaded images reporting `naturalWidth === 0` at `y=0` with untranslated English `alt` attributes.

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Grammatically Broken Split-Node `<h1>` (`index.html:1129` + `i18n.js:5`)**: Outputs `"Un limpiador sencillo para tu PC, Mac, y Android (+ complemento web iOS Safari / beta TestFlight)."` — invalid Spanish comma before `y` (`"Mac, y Android"`), plus generic `"Un limpiador sencillo"` failing the Swap Test.
2. **Swap Test & Untranslated Code Leaks**: Generic Spanish trust chips (`"Ligero y Rápido — Nunca ralentiza tu dispositivo"`, `"Seguridad verificada — Nunca borra archivos personales"`) fail the Swap Test; raw Rust symbols (`scanner.rs:539-842`, `duplicates.rs`, `for_each_target_with_exclusions`) and English `alt` tags leak directly into Spanish copy.
3. **Currency Mismatch**: SSR and headless default displays `GBP (£)` (`£49.99/año`) instead of `EUR (€)` or `USD ($)`.

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | H1 front-loads generic `"Un limpiador sencillo"` instead of `6.76 MB` Rust speed & safety proof. |
| 2 | Write for Scannability | **Fail** | Long Spanish strings (`Descargar gratis para Windows`, `Cuarentena de 7 días`) cause `+201px` mobile overflow. |
| 3 | Use Plain, Everyday Language | **Fail** | Mixes Spanish copy with `scanner.rs:539-842`, `duplicates.rs`, and untranslated `alt` attributes. |
| 4 | Prioritize Action-Oriented Labels | **Needs Work** | `#secondaryOrderCta` (`"Limpia hasta 5 dispositivos £49.99/año"`) doesn't signal Pro checkout action. |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | Scrubber tabs lead with `"2-Stage SHA-256"` rather than outcome. |
| 6 | Practice Progressive Disclosure | **Fail** | Legal quarantine caveats repeated verbatim across hero, tiles, and FAQ. |
| 7 | Provide Helpful Microcopy at Friction Points | **Fail** | Links to stale `"Política de reembolso de 14 días"` (`DISC-01`); legal pages are English-only. |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Fail** | `renderPricing()` (`index.html:2024-2128`) reverts dynamic captions/FAQs to English on interaction. |
| 9 | Write Conversationally | **Needs Work** | Literal translation preserves English Oxford comma (`Mac, y Android`). |
| 10 | Eliminate Redundancy | **Fail** | Duplicate 4-tile grids and 10-card screenshot wall from `index.html`. |

**Failed / Needs Work Details**:
- `index.html:1129` + `i18n.js:5`: `"PC, Mac, y Android"` violates Spanish punctuation rules (`RAE` forbids comma before `y` in simple lists); parenthetical iOS disclaimer bloats `<h1>`.
- `index.html:1351, 1594, 1597, 1645` + `i18n-dict.js`: Renders stale `"Política de reembolso de 14 días"` (`DISC-01`) and `"All three plans"` (`DISC-02`).
- `index.html:2024-2128`: `renderPricing()` overwrites Spanish price captions and FAQ text back to English when triggered after `i18n.js`.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **`+201px` Mobile Horizontal Overflow**: Spanish button/badge labels push `innerWidth` to `591px` on `390px` viewport because `html` lacks `overflow-x: hidden` and `.trust-point` uses `white-space: nowrap`.
- **Inherited Bloat**: Same dead `.header-controls-inner-unused` CSS, SVG sparkle, duplicate `.semantic-grid` sections, 10 lazy captures, `71` tap targets `<44px` (`46` `<24px`), and `28` font nodes `<12px`.

## What to Delete / Cut
- Same structural cuts as `home.md` (`index.html:352-357`, `1045-1046`, generic `.trust-strip`, 7 redundant screenshots, duplicate `.semantic-grid`, inline `scanner.rs` citations).
- Replace `i18n.js` raw text-node splitting across `<em>` tags with whole-element `data-i18n` or SSR localized rendering.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Fitts's Law*, *Hick's Law*, *Cognitive Load*, *Law of Prägnanz*, *Chunking*, *Miller's Law*, *Jakob's Law*, *Information Scent*, *Visibility of System Status*, *Consistency / Mental Model*, *Error Prevention*, *Paradox of the Active User*, *Tesler's Law*, *Peak-End Rule*.

- **Jakob's Law & Mental Model** (`i18n.js:8`): Visiting `/es` sets `localStorage.sweepr_lang = "es"`, causing subsequent canonical English routes (`/pricing`, `/`) to render Spanish on English URLs.
- **Consistency / Mental Model** (`index.html:2024-2128`): Interacting with currency/plan tabs reverts dynamic pricing captions and FAQs to English.
- **Error Prevention** (`index.html:1942-1955`): Defaults `/es` currency to `GBP (£)` (`£49.99/año`) instead of `EUR (€)` / `USD ($)` prior to geo-hydration.
- Plus all 11 layout/copy laws inherited from `home.md` (*Fitts's Law* `71` `<44px` targets, *Hick's Law*, *Cognitive Load*, *Law of Prägnanz*, *Chunking*, *Miller's Law*, *Information Scent*, *Visibility of System Status*, *Paradox of the Active User*, *Tesler's Law*, *Peak-End Rule*).

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Sticky `sweepr_lang = "es"` Leakage**: Contaminates canonical English URLs visited later in the session.
2. **Pre-Consent Cookies & English Cookie Pill (`DISC-05`)**: `attribution.js` sets 3 persistent 90-day cookies + `localStorage` pre-consent; `#sweeprCookieConsentPill` (`analytics.js:285-302`) renders in English.
3. **Stale Refund/Plans & CSP Block (`DISC-01`, `DISC-02`)**: `"14 días"` refund policy and `"All three plans"` omit 30-day guarantee and Solo/Lifetime SKUs; GA4 `region1.google-analytics.com` blocked by CSP `connect-src`.
4. **English-Only Legal/Trust Routes**: Links to `/privacy`, `/terms`, `/refund`, `/support`, `/about` drop Spanish users into English pages.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Rendered `<h1>` (`/es` via `index.html:1129` + `i18n-dict.js`) | `Un limpiador sencillo para tu PC, Mac, y Android (+ complemento web iOS Safari / beta TestFlight).` | `Recupera gigabytes de caché oculta con un limpiador Rust nativo de 6,76 MB.` | R1 Critic approved: eliminated invalid RAE comma before `y`, avoided em-dashes, and embedded 6,76 MB native Rust proof. | None (`SEO-05` `noindex, follow` preserved) |
| Rendered Hero lead (`index.html:1132-1134`) | Split-node Spanish translation with English fragments | `Limpia archivos temporales y cachés de navegador gratis en Windows, Mac y Android con vista previa segura y sin crear cuenta (enviados a tu Papelera). Pásate a Pro para limpiar cachés profundas de GPU y Docker, verificar duplicados con SHA-256 y activar la Cuarentena de deshacer de 7 días. El modo sin conexión Zero-Telemetry está activado por defecto (junto con el complemento web iOS Safari / beta TestFlight).` | R2 Refined (Completeness): localized complete Spanish hero lead with safety previews, no-account scan, and Papelera parity. | None |
| Trust strip & Secondary CTA (`index.html:1141-1176`) | `Ligero y Rápido — Nunca ralentiza tu dispositivo` / `Limpia hasta 5 dispositivos £49.99/año` | `Banda de confianza: Binario Rust nativo de 6,76 MB` / `Firmado con SSL.com · Cero adware` / `Sin conexión por defecto (Zero Telemetry)` / `Cuarentena de deshacer de 7 días en Pro` / `CTA secundario: Obtener Pro (5 dispositivos) · {annualPrice}/año` | R2 Refined (Completeness): localized proof chips and verb-first secondary CTA with dynamic `{annualPrice}`. | `SEO-04`, `CRM-01` |
| Rendered refund link (`index.html:1351`) | `Política de reembolso de 14 días` | `Garantía de devolución de 30 días (14 días en plan mensual)` | R1 Critic approved: accurately localized 30-day / 14-day Monthly guarantee. | None (`DISC-01` fix) |
| Tile 4, FAQ & Scrubber Dev row (`index.html:1247, 1593-1597, 1645`) | Untranslated `scanner.rs:539-842` & stale 3-plan / 14-day copy | `Fila Scrubber: Cachés obsoletas de Dev, Docker y compilación` / `Título Tarjeta 4: 5 planes flexibles (Solo, 5 dispositivos y Vitalicio)` / `Subtítulo Tarjeta 4: Renovación fija y garantía de devolución de 30 días` / `Texto Tarjeta 4: Las reglas se actualizan con cada versión de Windows, Mac y navegadores, con cancelación en 1 clic y garantía de 30 días en Anual, Solo, 6 meses y Vitalicio v1.x (14 días en mensual).` / `Respuesta FAQ: SWEEPR Gratis incluye análisis ilimitados y limpieza de temporales y navegadores a la Papelera. Todos los planes de pago mantienen precio fijo al renovar: Solo Anual cubre 1 dispositivo ({soloPrice}/año), mientras que Mensual ({monthlyPrice}/mes), 6 meses ({sixMonthPrice}/6 meses), Pro Anual ({annualPrice}/año) y Vitalicio v1.x ({lifetimePrice} en pago único) cubren hasta 5 dispositivos en Windows, Mac, Android y complemento web iOS Safari / beta TestFlight. Para 10, 25 o 100 equipos, consulta /enterprise. Garantía de 30 días en Anual, Solo, 6 meses, Vitalicio v1.x y Team (14 días en mensual).` | R2 Refined (Completeness): localized Scrubber Dev row, 5-plan Tile 4, and full 5-plan plus Team FAQ in Spanish. | None (`DISC-01`, `DISC-02` fix) |
| Dynamic `renderPricing()` captions (`index.html:2074-2115`) | English strings after tab/currency change | `#detectedLocationLabel: Región: {regionLabel}` / `#planTabAnnualTitle: Plan anual · Ahorra {annualSavingsPercent} %` / `#switchAnnualSub: equivale a {annualEq}/mes` / `#switchMonthlySub: {monthlyRenew}/mes · Cancela cuando quieras` / `#addonsHeading: Complementos Pro opcionales (+{addonAnnualFmt}/año cada uno)` / `#giantPriceCaption (annual): Limpia hasta 5 dispositivos en PC, Mac y Android (más complemento web iOS Safari / beta TestFlight). Facturación anual (equivale a {annualEq}/mes). Cancela en 1 clic.` / `#giantPriceCaption (monthly): Facturación mensual de {formattedTotal}/mes para hasta 5 dispositivos. Cancela en 1 clic.` / `#planTabSoloTitle: Solo · 1 dispositivo ({soloPrice}/año)` / `#planTabSixMonthTitle: 6 meses · Ahorra {sixMonthSavingsPercent} % ({sixMoFmt})` / `#planTabLifetimeTitle: Vitalicio v1.x · pago único ({lifetimePrice})` | R2 Refined: delivered complete Spanish strings for all dynamic `renderPricing()` targets. | `CRM-05` |
| `LOCALIZED_META.es.home` (`app.ts:897-899`) | `SWEEPR Cleaner: Limpiador Rápido para PC, Mac y Móvil (2026)` | `Title: SWEEPR Cleaner: limpiador de 6,76 MB para PC, Mac y Android (complemento iOS Safari)` / `Description: Recupera espacio en Windows 11/10, Mac y Android. Limpieza segura sin bloatware y con cuarentena de 7 días (5 GB por defecto, límite de 2 a 10 GB).` | R2 Refined (Completeness): aligned Spanish head title and description with 6,76 MB proof and iOS Safari companion accuracy. | `SEO-05` |

---

## Concrete Remediation Items
- **[P0]** `server/public/index.html:206, 553` — **Fix `+201px` Mobile Overflow**: Add `overflow-x: hidden` on `html` and `white-space: normal` on `.trust-point`.
- **[P0]** `server/public/i18n.js:8` — **Fix Sticky `sweepr_lang` Leak**: Prevent `/es` from forcing Spanish on canonical English URLs.
- **[P0]** `server/public/index.html:2024-2128` + `i18n-dict.js` — **Prevent English Reversion, Fix Oxford Comma & Sync 30-Day/5-Plan Truth**: Re-run translation on dynamic updates, translate `#sweeprCookieConsentPill` + `alt` text, and update `14 días` -> `30 días` (`14 días mensual`).
- **[P1]** `server/src/app.ts:911-953` & `index.html:1942-1955` — **Default `/es` to `EUR` & Localize `twitter:*` Meta**.
- **[P1]** `server/src/security.ts:374` & `attribution.js` — **Fix GA4 CSP `connect-src` & Pre-Consent Cookies**.
