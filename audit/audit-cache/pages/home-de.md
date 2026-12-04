# Page Audit: `home-de` (`/de`)

## Header Metadata
- **Slug**: `home-de`
- **URL**: `/de` (`https://sweeprcleaner.com/de`)
- **Source File & Line Range**: `server/public/index.html:1-2307` + `server/src/app.ts:867-953, 959-961` (`LOCALIZED_META.de.home` + `renderHtmlFileWithLocale`) + `server/public/i18n.js:1-8` + `server/public/i18n-dict.js:3-916`
- **Layout System**: Legacy Glass-Nav + Inline CSS + SSR Localized Meta + Client-Side DOM Text-Node Dictionary (`i18n.js`)
- **Strict Page Grade**: **D**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **C**
  - Pillar B (Content & UX Writing): **D**
  - Pillar C (Visual Design & Signal-to-Noise): **D**
  - Pillar D (34 UX Laws): **D**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **D**
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (excluded from `sitemap.xml`), `SEO-04`, `SEO-05` (`noindex, follow`), `SEO-06` (`/de/` 301->`/de`), `CRM-01`, `CRM-02`, `CRM-03`, `CRM-05`

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/de` | `200` / `/de` | `200` / `/de` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | **`+215px`** (`innerWidth: 605`, `docScrollWidth: 605`, `bodyScrollWidth: 605`) — more than 2× worse than EN `/` due to longer German words (`Kostenlos für Windows laden`, `Bis zu 5 Geräte reinigen`, `7-Tage-Rückgängig-Quarantäne`) |
| **Offending Overflow Elements** | None | None | `h1#hero-heading` (`r=605`), `p#heroLeadText` (`r=605`), `a#primaryDownloadCta` (`r=605`), `a#secondaryOrderCta` (`r=605`), `span#secondaryOrderPriceBadge` (`r=453`) |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`72 (50)`** — e.g. `a.brand-link` (`176×34`), `select#globalCurrencySelect` (`147×40`), `a#headerDownloadBtn` (`182×42`), `input#addonBatteryCheckbox` (`20×20`), `14-Tage-Rückerstattungsrichtlinie` (`231×18`) |
| **Max Prose Line Length** | `71ch` (`720px`) | `72ch` (`707px`) | `60ch` (`589px`) |
| **Min Font Size / `<12px` Count** | `10.9px` / `28` | `10.9px` / `28` | `10.9px` / `28` (`.trust-point` `11.8px`, scrubber labels `11.5px`) |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | Yes (`5`; `#primaryDownloadCta` `y=602..656`) | Yes (`5`; `#primaryDownloadCta` `y=423..477`) | Yes (`2`; `#primaryDownloadCta` `y=488..542`) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`"Ein einfacher Reiniger für Ihren PC, Mac, und Android (+ iOS Safari Web Companion / TestFlight Beta)."`), `<html lang="de">`, `X-Robots-Tag: noindex, follow` & `<meta name="robots" content="noindex, follow" />`, canonical `https://sweeprcleaner.com/de` (`app.ts:868-950`). Notice `renderHtmlFileWithLocale` strips all `<link rel="alternate" hreflang="...">` (`app.ts:922`) and leaves `og:image` + `twitter:*` tags in English (`index.html:27-29`).
- **Console / Security / Network Errors**: Same `Permissions-Policy: shared-autofill` warning (`security.ts:371`) + GA4 `region1.google-analytics.com` CSP `connect-src` block (`security.ts:374`) + `10` lazy-loaded images reporting `naturalWidth === 0` at `y=0` with **untranslated English `alt` attributes** (`i18n.js:5` skips `alt`).

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Broken Split-Node Machine Translation in `<h1>` (`index.html:1129` + `i18n.js:5`)**: Because `<em>PC, Mac,</em>` splits the `<h1>` into 3 text nodes, `i18n.js` outputs `"Ein einfacher Reiniger für Ihren PC, Mac, und Android (+ iOS Safari Web Companion / TestFlight Beta)."` — leaving an ungrammatical English Oxford comma (`"Mac, und Android"`) and untranslated English `"iOS Safari Web Companion / TestFlight Beta"`.
2. **Swap Test & Untranslated Code Leaks**: Inherits all `/` Swap Test failures (`"Leicht & Schnell — Bremst Ihr Gerät niemals"`, `"Geprüft sicher — Löscht niemals persönliche Dateien"`) plus English `alt` tags, English `region-select` options (`United Kingdom (GBP)`), and raw Rust identifiers (`scanner.rs:539-842`, `duplicates.rs`, `for_each_target_with_exclusions`).
3. **Default Currency Mismatch on `/de`**: Default SSR and headless load displays `GBP (£)` (`49,99 £/Jahr`) instead of `EUR (€)` unless the visitor's browser timezone is `Europe/*` (`index.html:1937`).

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Needs Work** | H1 front-loads generic `"Ein einfacher Reiniger"` instead of `6,76 MB` Rust speed/safety proof. |
| 2 | Write for Scannability | **Fail** | Long German compound nouns without wrapping cause `+215px` overflow and dense unbreakable lines. |
| 3 | Use Plain, Everyday Language | **Fail** | Mixes German prose with untranslated English (`iOS Safari Web Companion`, `TestFlight Beta`) and Rust symbols (`scanner.rs:539-842`). |
| 4 | Prioritize Action-Oriented Labels | **Needs Work** | `#secondaryOrderCta` (`"Bis zu 5 Geräte reinigen 49,99 £/Jahr"`) does not state Pro upgrade action. |
| 5 | Focus on User Outcomes, Not Features | **Needs Work** | Scrubber tabs expose `"2-Stage SHA-256"` / technical specs before benefits. |
| 6 | Practice Progressive Disclosure | **Fail** | Full legal quarantine parentheses repeated across hero, tiles, and FAQ. |
| 7 | Provide Helpful Microcopy at Friction Points | **Fail** | Links to `/refund` with stale `"14-Tage-Rückerstattungsrichtlinie"` (`i18n-dict.js:30, 288`); legal pages `/privacy`, `/terms`, `/refund` are English-only (`app.ts:989-1013` have no `/de/privacy` etc.). |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Fail** | Formal `"Sie/Ihren"` in H1 mixes with English fragments and technical jargon; `i18n.js:5` fails to re-translate after `renderPricing()` updates DOM nodes. |
| 9 | Write Conversationally | **Needs Work** | Word-for-word English-order translation (`"Ein einfacher Reiniger für Ihren..."`, Oxford comma before `"und"`). |
| 10 | Eliminate Redundancy | **Fail** | Duplicate 4-tile grids, 10-figure capture wall, and repeated quarantine strings from `index.html`. |

**Failed / Needs Work Details**:
- `server/public/index.html:1129` + `server/public/i18n.js:5`: Fragmented text-node translation produces `"PC, Mac, und Android (+ iOS Safari Web Companion / TestFlight Beta)"`. **Fix**: Translate full HTML phrases via `data-i18n` attributes or server-side locale rendering (`app.ts:911`).
- `server/public/i18n-dict.js:29-31` + `index.html:1351, 1594, 1597, 1645`: Propagates the stale `14-day` refund claim and `3-plan` claim into German (`"14-Tage-Rückerstattungsrichtlinie"`).
- `server/public/index.html:2024-2128` + `i18n.js:8`: `i18n.js` runs once on `DOMContentLoaded`; whenever `renderPricing()` runs (after `/api/pricing` resolves or currency/tab changes), `#giantPriceCaption`, `#addonsHeading`, `#faqPlanDynamic`, and `#faqAddonDynamic` overwrite German text back to English!

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
- **Severe `+215px` Mobile Horizontal Overflow**: German translation expands button and badge labels (`Kostenlos für Windows laden`, `7-Tage-Rückgängig-Quarantäne — 2–10 GB Budget`), pushing `innerWidth` to `605px` on `390px` mobile because `html` lacks `overflow-x: hidden` and `.trust-point` uses `white-space: nowrap`.
- **FOUC / Post-Load Layout Shift**: Serving English HTML from `index.html` and mutating text nodes client-side via async `i18n-dict.js` (`6,417` lines) causes a flash of English content and button width shifts (`Kostenlos für Windows laden` vs `Download Free for Windows`).
- **Inherited Bloat**: Same dead `.header-controls-inner-unused` CSS, SVG sparkle, duplicate `.semantic-grid` sections, 10 lazy captures, `72` mobile tap targets `<44px`, and `28` font nodes `<12px`.

## What to Delete / Cut
- Everything listed in `home.md` (`index.html:352-357`, `1045-1046`, generic `.trust-strip`, redundant 7 screenshots, duplicate `.semantic-grid`, inline `scanner.rs` citations).
- `server/public/i18n.js:5` fragile raw-text-node `TreeWalker` replacement for split `<em>`/`<strong>` sentences — replace with explicit `data-i18n` keys or SSR localization in `app.ts:911`.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Fitts's Law*, *Hick's Law*, *Cognitive Load*, *Law of Prägnanz*, *Chunking*, *Miller's Law*, *Jakob's Law*, *Information Scent*, *Visibility of System Status*, *Consistency / Mental Model*, *Error Prevention*, *Paradox of the Active User*, *Tesler's Law*, *Peak-End Rule*.

- **Jakob's Law & Mental Model** (*System & Design Principles*, `i18n.js:8` + `viewport-data.json` `stickyI18nTest`): Visiting `/de` persists `localStorage.sweepr_lang = "de"`, silently hijacking subsequent visits to canonical English URLs like `/pricing` into German (`<html lang="de">` on `/pricing`), violating URL-as-language-truth conventions. **Fix**: Scope URL-detected locale only to `/de/*` or honor explicit language-switcher clicks separately from route paths.
- **Consistency / Mental Model** (*Memory, Attention & Decisions*, `index.html:2024-2128` vs `i18n.js:8`): Switching currency or billing plan on `/de` triggers `renderPricing()`, reverting translated German price captions/FAQs back to English mid-session. **Fix**: Hook `renderPricing()` to re-apply dictionary or use localized template helpers.
- **Error Prevention** (*Interaction Mechanics*, `index.html:1942-1955`): Showing `£49.99` GBP by default on `/de` before `/api/pricing` resolves creates currency confusion for German/Eurozone visitors (`EUR` expected). **Fix**: Default `/de`, `/fr`, `/es` initial currency to `eur` (unless overridden by `sweepr_currency_manual`).
- All 11 layout/copy laws inherited from `home.md` (*Fitts's Law* `72` targets `<44px`, *Hick's Law*, *Cognitive Load*, *Law of Prägnanz*, *Chunking*, *Miller's Law*, *Information Scent*, *Visibility of System Status*, *Paradox of the Active User*, *Tesler's Law*, *Peak-End Rule*).

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Sticky i18n Leakage (Verified in `viewport-data.json`)**: Navigating `/de` -> `/pricing` locks `localStorage.sweepr_lang = "de"`, rewriting `/pricing` to German H1 while keeping URL `/pricing`.
2. **Pre-Consent Cookies & UK/EEA Cookie Pill Irony (`DISC-05`)**: `attribution.js` sets 3 persistent 90-day cookies + 3 `localStorage` keys pre-consent on `/de`, and `i18n.js` does NOT translate `#sweeprCookieConsentPill` (`analytics.js:285-302` renders in English even on `/de`!).
3. **Legal Page Language Dead-End**: `/de` links to `/privacy`, `/terms`, `/refund`, `/support`, and `/about`, all of which exist only in English (`app.ts:959-1023`), breaking German consumer transparency expectations.
4. **CSP Block + Stale Refund/Plans (`DISC-01`, `DISC-02`)**: Inherits GA4 `region1.google-analytics.com` CSP block, `14-Tage` refund staleness, and `3-plan` omission of Solo/Lifetime.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Rendered `<h1>` (`/de` via `index.html:1129` + `i18n-dict.js`) | `Ein einfacher Reiniger für Ihren PC, Mac, und Android (+ iOS Safari Web Companion / TestFlight Beta).` | `Gigabyte-große App- und GPU-Caches sicher löschen mit 6,76 MB nativem Rust.` | R2 Refined: stripped en-dash break in German H1 while preserving 6,76 MB native Rust proof. | None (`SEO-05` `noindex, follow` preserved) |
| Rendered Hero lead (`index.html:1132-1134` + `i18n-dict.js`) | Partially split-node German translation with English fragments | `Bereinigen Sie temporäre Dateien und Browser-Caches kostenlos auf Windows, Mac und Android mit Sicherheitsvorschau und ohne Konto (Papierkorb auf Windows/Mac). Pro schaltet tiefe GPU- und Docker-Caches, SHA-256-Duplikatprüfung sowie die 7-Tage-Rückgängig-Quarantäne frei. Der Zero-Telemetry-Offline-Modus ist standardmäßig aktiv (inklusive iOS Safari Web-Begleiter / TestFlight-Beta).` | R2 Refined (Completeness): added complete German hero lead with safety previews, no-account scan, and Windows/Mac Trash parity. | None |
| Trust strip & Secondary CTA (`index.html:1141-1176`) | `Leicht & Schnell — Bremst Ihr Gerät niemals` / `Bis zu 5 Geräte reinigen 49,99 £/Jahr` | `Trust-Leiste: 6,76 MB natives Rust` / `SSL.com-signiert · Keine Adware` / `Standardmäßig offline (Zero Telemetry)` / `7-Tage-Rückgängig-Quarantäne in Pro` / `Sekundär-CTA: Pro holen (5 Geräte) · {annualPrice}/Jahr` | R2 Refined (Completeness): localized R1-approved proof chips and verb-first secondary CTA with dynamic `{annualPrice}`. | `SEO-04`, `CRM-01` |
| Rendered refund link (`index.html:1351` + `i18n-dict.js:30`) | `14-Tage-Rückerstattungsrichtlinie` | `30-Tage-Geld-zurück-Garantie (14 Tage monatlich)` | R1 Critic approved: accurately localized 30-day / 14-day Monthly guarantee matching canonical `/refund`. | None (`DISC-01` fix) |
| Tile 4, FAQ & Scrubber Dev row (`index.html:1247, 1593-1597, 1645`) | Untranslated `scanner.rs:539-842` & stale 3-plan / 14-day copy | `Scrubber-Zeile: Veraltete Dev-, Docker- & Build-Caches` / `Kachel 4 Titel: 5 flexible Tarife (Solo, 5 Geräte & Lifetime)` / `Kachel 4 Untertitel: Feste Verlängerungspreise & 30-Tage-Geld-zurück-Garantie` / `FAQ-Antwort: SWEEPR Free bietet unbegrenzte Scans sowie Temp- und Browser-Bereinigung in Ihren Papierkorb. Alle bezahlten Tarife verlängern sich zum Festpreis ohne Preissprünge: Solo Jährlich gilt für 1 Gerät ({soloPrice}/Jahr), während Monatlich ({monthlyPrice}/Monat), 6 Monate ({sixMonthPrice}/6 Monate), Pro Jährlich ({annualPrice}/Jahr) und die Einmal-Lizenz Lifetime v1.x ({lifetimePrice}) bis zu 5 Geräte unter Windows, Mac, Android sowie iOS Safari Web-Begleiter / TestFlight-Beta abdecken. Team-Lizenzen (10/25/100 Plätze) finden Sie unter /enterprise. 30-Tage-Geld-zurück-Garantie auf Jährlich, Solo, 6 Monate, Lifetime v1.x und Team (14 Tage im Monatsabo).` | R2 Refined (Completeness): localized Scrubber Dev row, 5-plan Tile 4, and complete 5-plan plus Team FAQ in German. | None (`DISC-01`, `DISC-02` fix) |
| Dynamic `renderPricing()` strings (`index.html:2074-2115`) | Reverts to English (`Yearly Plan · Save 58%`, `Clean up to 5 devices...`) after interaction | `#detectedLocationLabel: Region: {regionLabel}` / `#planTabAnnualTitle: Jahresabo · {annualSavingsPercent} % sparen` / `#switchAnnualSub: {annualEq}/Monat` / `#switchMonthlySub: {monthlyRenew}/Monat · Jederzeit kündbar` / `#addonsHeading: Optionale Pro-Erweiterungen (+{addonAnnualFmt}/Jahr je Zusatz)` / `#giantPriceCaption (annual): Bis zu 5 Geräte auf PC, Mac und Android reinigen (inklusive iOS Safari Web-Begleiter / TestFlight-Beta). Jährliche Abrechnung ({annualEq}/Monat). Jederzeit mit 1 Klick kündbar.` / `#giantPriceCaption (monthly): Monatliche Abrechnung zu {formattedTotal}/Monat für bis zu 5 Geräte. Jederzeit mit 1 Klick kündbar.` / `#planTabSoloTitle: Solo · 1 Gerät ({soloPrice}/Jahr)` / `#planTabSixMonthTitle: 6 Monate · {sixMonthSavingsPercent} % sparen ({sixMoFmt})` / `#planTabLifetimeTitle: Lifetime v1.x · Einmalzahlung ({lifetimePrice})` | R2 Refined: supplied complete verbatim German strings for every dynamic `renderPricing()` slot rather than engineering instructions. | `CRM-05` (preserve `?plan=` & `?currency=` URL construction) |
| Cookie pill (`analytics.js:285-302`) | `We use cookieless privacy defaults in the UK/EEA and optional analytics cookies to improve SWEEPR.` | `Wir nutzen standardmäßig cookielose Datenschutzeinstellungen im EWR/UK und optionale Analyse-Cookies zur Verbesserung von SWEEPR.` | R1 Critic approved: natural German UK/EEA privacy pill (paired with P0 `attribution.js` consent gate). | `CRM-02` |
| `LOCALIZED_META.de.home` (`app.ts:869-871`) | `SWEEPR Cleaner: Schneller PC-, Mac- & Handy-Cleaner (2026)` / `...Quarantäne (2–10 GB Budget, 5 GB Standard).` | `Title: SWEEPR Cleaner: 6,76 MB PC-, Mac- & Android-Cleaner (iOS Safari Begleiter)` / `Description: Gewinnen Sie Speicherplatz auf Windows 11/10, Mac und Android zurück. Sichere Bereinigung mit 7-Tage-Rückgängig-Quarantäne (5 GB Standard, 2 bis 10 GB Budget).` | R2 Refined (Completeness): aligned localized head meta with 6,76 MB proof and accurate iOS Safari companion naming. | `SEO-05` |

---

## Concrete Remediation Items
- **[P0]** `server/public/index.html:206, 553` — **Fix `+215px` Mobile Overflow**: Add `overflow-x: hidden` on `html` and remove `white-space: nowrap` on `.trust-point`.
- **[P0]** `server/public/i18n.js:8` — **Eliminate Sticky `sweepr_lang` Poisoning**: Do not let `/de` visits overwrite `localStorage.sweepr_lang` for canonical `/` or `/pricing` English URLs unless the user explicitly chooses a language via the selector.
- **[P0]** `server/public/index.html:2024-2128` + `i18n-dict.js` — **Stop English Reversion & Add Missing Keys**: Re-run translation after `renderPricing()` / `applyOS()`, translate `alt` attributes + `#sweeprCookieConsentPill`, fix Oxford comma in `<h1>`, and update `14-Tage` -> `30-Tage` (`14 Tage monatlich`).
- **[P1]** `server/src/app.ts:911-953` + `index.html:1942-1955` — **Default `/de` Currency to `EUR` & SSR Body Localization**: Default `/de` fallback currency to `eur` (instead of `gbp`) and localize `twitter:title`/`description` in `renderHtmlFileWithLocale`.
- **[P1]** `server/src/security.ts:374` & `attribution.js` — **Fix GA4 CSP `connect-src` & Pre-Consent Cookies** (same root fix as `home.md`).
