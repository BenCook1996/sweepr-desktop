# Page Audit: `/fr/order` (`order-fr`)

## Header Metadata
- **Slug:** `order-fr`
- **URL:** `/fr/order` (`/fr/order/` 301-redirects to `/fr/order`)
- **Source File & Line Range:** `server/public/order.html:1-3604` rendered via `renderHtmlFileWithLocale(c, "./public/order.html", "fr")` at `server/src/app.ts:911-969`
- **Layout System:** Legacy Tailwind (`/vendor/tailwind.min.css`) + `server/public/style.css` + client-side `i18n.js` / `i18n-dict.js`
- **Strict Page Grade:** **D**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **C-** (Same `/order` proof undermined by bilingual EN/FR leakage).
  - **Pillar B (Content Quality & UX Writing):** **D** (Untranslated `<title>`, `<meta description>`, hidden English `<h1>`, plan tabs, `Apply WELCOME20`, `30-Day Full Refund Guarantee`, `Complete Order & Unlock`, and legal agreement).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C-** (11 WCAG AA contrast fails, `171ch` footer width, `greenPulse` animation, dark-mode exit modal mismatch).
  - **Pillar D (34 UX Laws):** **D** (Mental Model & Jakob's Law fail from mixed English/French checkout; Choice Overload across 5 plans + 2 add-ons; `23` mobile tap targets `<44px`).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **D** (Missing `LOCALIZED_META.fr.order`, English canonical URL, `attribution.js` pre-consent cookies, `#email` blur `/api/lead` pre-consent capture, sticky `sweepr_lang = "fr"` leakage).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `SEO-05`, `SEO-06`, `CRM-01`, `CRM-02`, `CRM-03`, `CRM-04`, `CRM-05`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Note: `/fr/order` serves the identical `order.html` template via `renderHtmlFileWithLocale(c, "./public/order.html", "fr")` (`app.ts:964-967`) as `/de/order` and `/order`.*
- **Rendered Telemetry Basis:** Audited directly from `server/public/order.html`, `server/src/app.ts:911-969`, `server/public/i18n.js`, `server/public/i18n-dict.js` (`fr` dictionary check), and cross-referenced against identical template telemetry on `/order` & `/de/order` (`0/0/0` overflow, `23` mobile tap targets `<44px` / `14` `<24px`, `171ch` desktop / `109ch` tablet prose, `10px` min font with `28/37/36` nodes `<12px`, `11` WCAG AA contrast fails, `X-Robots-Tag: noindex, nofollow`).
- **Verified `fr` Dictionary Gaps (`i18n-dict.js` programmatic check):**
  - `LOCALIZED_META.fr` (`app.ts:881-894`) defines ONLY `home` and `pricing`, NOT `order` — so `<title>`, `<meta name="description">`, `og:title`, `og:description`, and `<link rel="canonical" href="https://sweeprcleaner.com/order">` stay English.
  - `SWEEPR_I18N_DICTIONARY.fr` (`914` keys) is **missing** translations for:
    - `★ Annual — £4.16/mo (Save 58%)` (and all dynamic currency/price strings injected by `selectOrderPlan()`)
    - `Solo (1 Dev) — £29.99/yr`
    - `Lifetime v1.x — £79.99 once`
    - `Apply WELCOME20 (-20%)` / `Apply WELCOME20`
    - `Promo Code (First Order: WELCOME20 for 20% off)`
    - `Complete Order & Unlock · £49.99`
    - `30-Day Full Refund Guarantee` & `30-Day 100% Money-Back Guarantee`
    - `I agree to the Terms of Service, Privacy Policy, and Refund Policy.` (broken by split `<a>` child nodes in `i18n.js:5` `walk()`).

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test & Authenticity:** Same engineering proof (`71` rules, `6.76 MB` Rust, `7-Day Undo Quarantine`) as `/order`, but French users encountering English headings, English legal checkboxes, and English `Apply WELCOME20` buttons experience broken localization—a classic signal of unpolished template internationalization.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Fail** | English `<title>` and hidden English `<h1>` on `/fr/order`. |
| 2 | Write for Scannability | **Fail** | Mixed French/English UI fragments across plan cards, add-ons, and legal checkboxes. |
| 3 | Plain, Everyday Language | **Fail** | Untranslated English checkout CTAs and guarantees (`30-Day Full Refund Guarantee`, `Complete Order & Unlock`). |
| 4 | Action-Oriented Labels | **Fail** | Primary submit button and promo button remain in English. |
| 5 | Focus on User Outcomes | **Needs Work** | Generic `"Clean up to 5 devices"` heading. |
| 6 | Progressive Disclosure | **Fail** | Same multi-block overload (5 plans, 2 add-ons, TCO essay, competitor matrix) as `/order`. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | `#termsConsentLabel`, `#legalConsent` label, `#sepaRefundNote`, and `#orderHeaderRefundBadge` remain English in `fr`. |
| 8 | Voice Consistent, Tone to Context | **Fail** | Clashes between French strings and English legal/CTA text + dark neon exit modal. |
| 9 | Write Conversationally | **Needs Work** | Inconsistent register where English leaks into French flow. |
| 10 | Eliminate Redundancy | **Fail** | Same repeated claims (`Flat Renewal`, `5 Devices`, `6.76 MB`) as `/order`. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Identical 11 WCAG AA contrast failures (`span.text-gray-300` `1.47:1`, PayPal `Pal` `2.93:1`, Google Pay `4.10:1`, `OR` divider `2.24:1`, `#submitBtnText` `1.14:1` missing gradient fallback), `171ch` desktop footer, `28–37` nodes `<12px`, infinite `greenPulse`, and clashing dark `#discountModal`.

### What to Delete / Cut
- **Delete** client-side text-node guessing (`i18n.js:5`) for interpolated prices and link-containing legal sentences; replace with explicit `data-i18n` template keys.
- **Delete** `@keyframes greenPulse` (`order.html:196-203`), `#discountModal` glow orbs (`order.html:1039-1040`), and dead `#billingAddress` JS references.
- **Cut** the untranslated English competitor comparison essay (`order.html:471-476`) and hardcoded `$116.98 / £89.98` TCO banner (`order.html:439-441`).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Mental Model & Jakob's Law (Fail):** French URL `/fr/order` displaying English `<title>`, English submit button, and English Terms/Refund consent breaks buyer confidence at payment.
2. **Choice Overload & Hick's Law (Fail):** 5 plans + 2 add-ons + promo code + intro rescue bar + express wallets + 3 payment tabs.
3. **Cognitive Load (Fail):** Bilingual cognitive switching plus dense `11px` TCO/competitor blocks.
4. **Fitts's Law (Fail on Mobile):** 23 mobile targets `<44×44px` (`16×16px` checkboxes, `24–26px` promo/rescue buttons).
5. **Information Scent (Fail):** `/r/:code` -> `/order?ref=` omits referral reward confirmation; missing localized `og:title`/`description`.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **CNIL / GDPR Compliance:** Pre-consent cookies (`attribution.js`), unconditional `gtag.js`, and `#email` blur `POST /api/lead` (`order.html:3588`) before consent contradict French/EU ePrivacy expectations and SWEEPR's cookieless claims.
- **French Consumer Law:** Leaving auto-renewal terms (`#termsConsentLabel`) and submit button (`Complete Order & Unlock`) in English on `/fr/order` harms both trust and compliance.
- **Sticky Language Cookie/Storage (`i18n.js:8`):** Sets `localStorage.sweepr_lang = "fr"`, which then overrides English `/pricing` and `/` on subsequent navigation.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:863-909` (`LOCALIZED_META.fr.order`) | `<title>Complete Your SWEEPR Cleaner Pro Order — Official Checkout</title>` | `Finalisez votre commande SWEEPR Cleaner Pro \| Paiement sécurisé` | R2 Refined: replaced em-dash in French checkout title with pipe separator. | None (`SEO-05` keeps `noindex, nofollow`) |
| `order.html:353` | `30-Day Full Refund Guarantee` | `Garantie satisfait ou remboursé 30 jours (14 jours en mensuel)` | R2 Refined: added 14-day Monthly exception to French guarantee badge. | None (`DISC-01`) |
| `order.html:371-387` | `★ Annual — £4.16/mo (Save 58%)` | `Annuel · {annualMoEq}/mois (-58 %)` / `Solo (1 appareil) · {soloPrice}/an` / `6 mois · {sixMoEq}/mois (-35 %)` / `Mensuel · {monthlyPrice}/mois` / `À vie v1.x · {lifetimePrice} paiement unique` | R2 Refined: removed decorative star and em-dash across all 5 French plan tabs. | `CRM-05` |
| `order.html:358, 432-441` (Heading, Subhead & TCO) | `Clean up to 5 devices` / `Clears leftover junk files...` / `Flat Renewal — No 5× Price Spike...` | `Titre : {planId === 'solo_annual' ? 'Activer SWEEPR Cleaner Solo (1 appareil)' : 'Activer SWEEPR Cleaner Pro (5 appareils)'}` / `Sous-titre : Nettoyeur Rust natif de 6,76 Mo avec nettoyage GPU/Docker profond, vérification de doublons SHA-256 et quarantaine d'annulation 7 jours sur {deviceScopeCopyFr}.` / `Encart TCO : Garantie tarif fixe : d'autres nettoyeurs attirent à {competitorIntro} la 1re année puis passent à {competitorRenewal}/an au renouvellement. Avec WELCOME20, SWEEPR coûte {yr2Sweepr} sur 2 ans (contre {yr2Competitor}) et {yr3Sweepr} sur 3 ans (contre {yr3Competitor}).` | R2 Refined (Completeness): localized plan-aware checkout heading, 6,76 Mo Rust subhead, and dynamic TCO banner in French. | `CRM-05` |
| `order.html:771, 536` | `Apply WELCOME20` | `Appliquer WELCOME20 (-20 %)` | R1 Critic approved: verb-first French promo label. | `CRM-05` |
| `order.html:885, 1002` (`#email` notice & Stripe proof) | `Email Address (For instant license key)` / `256-Bit SSL` | `Libellé e-mail : Adresse e-mail (pour l'envoi immédiat de la clé de licence)` / `Aide sous #email : Utilisée pour votre clé de licence et la récupération de commande. Désinscription possible à tout moment.` / `Badge paiement : Traité par Stripe (PCI-DSS Niveau 1) · Benjamin Cook t/a SWEEPR Cleaner` | R2 Refined (Completeness): localized `CRM-04` email-blur notice and Stripe PCI-DSS operator proof in French. | `CRM-04`, `CRM-05` |
| `order.html:974-975` | `I agree to the Terms of Service, Privacy Policy, and Refund Policy.` | `J'accepte les Conditions d'utilisation, la Politique de confidentialité et la Politique de remboursement.` | R1 Critic approved: natural French legal consent statement. | None |
| `order.html:1867` | `Complete Order & Unlock · £49.99` | `Commander et activer · {total}` | R1 Critic approved: clear French checkout CTA. | None |
| `order.html:1052-1120` (`#discountModal`) | `SPECIAL INTRODUCTORY OFFER` / `CLAIM DISCOUNT` / `14-Day Refund` | `Badge : OFFRE DE DÉCOUVERTE` / `Titre : 1er mois de SWEEPR Cleaner Pro à {introPrice}` / `Points : Nettoyez jusqu'à 5 appareils · Nettoyage GPU/Docker profond, désinstalleur et quarantaine 7 jours · Garantie 14 jours sur l'offre mensuelle` / `Bouton : Passer à {introPrice} le 1er mois` / `Note : Offre limitée au 1er mois, puis renouvellement à {monthlyRenew}/mois, annulable en 1 clic.` | R2 Refined (Completeness): localized exit-intent `#discountModal` with dynamic `{introPrice}` and 14-day Monthly refund rule. | `CRM-05` |

---

## Concrete Remediation Items

- **[P0] Add `LOCALIZED_META.fr.order` and full `fr` checkout dictionary + template interpolation (`server/src/app.ts:881-950`, `server/public/i18n-dict.js`, `server/public/order.html`):**
  - *Principle:* Pillar B Plain Language & Pillar E French Checkout Trust.
  - *Effort / Impact:* Medium / Critical.
  - *Exact Fix:* Add `order` metadata to `LOCALIZED_META.fr`, add all missing `order.html` dynamic strings and split-link consent labels to `i18n-dict.js`, and format prices via `Intl.NumberFormat('fr-FR', ...)`.
- **[P0] Apply shared `/order` contrast, visible `<h1>`, and `#email` blur lead-capture disclosure fixes (`order.html`):**
  - *Principle:* WCAG 2.2 AA & GDPR/CNIL Privacy Alignment.
  - *Effort / Impact:* Low / Critical.
  - *Exact Fix:* Same shared `order.html` P0 fixes documented in `order.md`.
- **[P1] Fix sticky `sweepr_lang` leakage and mobile tap targets (`i18n.js:8`, `order.html:771-973`):**
  - *Principle:* Pillar D Mental Model & Fitts's Law.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Scope `sweepr_lang` auto-apply so canonical English URLs are not overwritten silently, and expand mobile tap targets to `>=44×44px`.
