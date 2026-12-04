# Page Audit: `/es/order` (`order-es`)

## Header Metadata
- **Slug:** `order-es`
- **URL:** `/es/order` (`/es/order/` 301-redirects to `/es/order`)
- **Source File & Line Range:** `server/public/order.html:1-3604` rendered via `renderHtmlFileWithLocale(c, "./public/order.html", "es")` at `server/src/app.ts:911-969`
- **Layout System:** Legacy Tailwind (`/vendor/tailwind.min.css`) + `server/public/style.css` + client-side `i18n.js` / `i18n-dict.js`
- **Strict Page Grade:** **D**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **C-** (Mixed EN/ES copy undermines authenticity on checkout).
  - **Pillar B (Content Quality & UX Writing):** **D** (English `<title>`, `<meta description>`, hidden English `<h1>`, untranslated plan tabs, `Apply WELCOME20`, `30-Day Full Refund Guarantee`, `Complete Order & Unlock`, and legal agreement).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C-** (11 WCAG AA contrast fails, `171ch` footer width, `greenPulse` animation, clashing dark `#discountModal`).
  - **Pillar D (34 UX Laws):** **D** (Mental Model & Jakob's Law fail from mixed English/Spanish checkout; Choice Overload across 5 plans + 2 add-ons; `23` mobile tap targets `<44px`).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **D** (Missing `LOCALIZED_META.es.order`, English canonical URL, `attribution.js` pre-consent cookies, `#email` blur `/api/lead` pre-consent capture, sticky `sweepr_lang = "es"` leakage).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `SEO-05`, `SEO-06`, `CRM-01`, `CRM-02`, `CRM-03`, `CRM-04`, `CRM-05`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Note: `/es/order` serves the identical `order.html` template via `renderHtmlFileWithLocale(c, "./public/order.html", "es")` (`app.ts:964-967`) as `/de/order` and `/order`.*
- **Rendered Telemetry Basis:** Audited directly from `server/public/order.html`, `server/src/app.ts:911-969`, `server/public/i18n.js`, `server/public/i18n-dict.js` (`es` dictionary check), and cross-referenced against identical template telemetry on `/order` & `/de/order` (`0/0/0` overflow, `23` mobile tap targets `<44px` / `14` `<24px`, `171ch` desktop / `109ch` tablet prose, `10px` min font with `28/37/36` nodes `<12px`, `11` WCAG AA contrast fails, `X-Robots-Tag: noindex, nofollow`).
- **Verified `es` Dictionary Gaps (`i18n-dict.js` programmatic check):**
  - `LOCALIZED_META.es` (`app.ts:895-908`) defines ONLY `home` and `pricing`, NOT `order` — `<title>`, `<meta name="description">`, `og:title`, `og:description`, and `<link rel="canonical" href="https://sweeprcleaner.com/order">` remain in English.
  - `SWEEPR_I18N_DICTIONARY.es` (`914` keys) is **missing** translations for:
    - `★ Annual — £4.16/mo (Save 58%)` (plus all dynamic JS-formatted plan price strings)
    - `Solo (1 Dev) — £29.99/yr`
    - `Lifetime v1.x — £79.99 once`
    - `Apply WELCOME20 (-20%)` / `Apply WELCOME20`
    - `Promo Code (First Order: WELCOME20 for 20% off)`
    - `Complete Order & Unlock · £49.99`
    - `30-Day Full Refund Guarantee` & `30-Day 100% Money-Back Guarantee`
    - `I agree to the Terms of Service, Privacy Policy, and Refund Policy.`

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test & Authenticity:** Same product proof (`71` rules, `6.76 MB` Rust, `7-Day Undo Quarantine`), but Spanish buyers hit English headings, English legal agreements, and English payment CTAs, eroding trust at checkout.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Fail** | English `<title>` and hidden English `<h1>` on `/es/order`. |
| 2 | Write for Scannability | **Fail** | Bilingual ES/EN fragmentation across tabs, add-ons, and consent boxes. |
| 3 | Plain, Everyday Language | **Fail** | Untranslated English labels (`Apply WELCOME20`, `30-Day Full Refund Guarantee`, `Complete Order & Unlock`). |
| 4 | Action-Oriented Labels | **Fail** | Primary submit button and promo action remain English. |
| 5 | Focus on User Outcomes | **Needs Work** | Generic `"Clean up to 5 devices"` heading. |
| 6 | Progressive Disclosure | **Fail** | Same overload across 5 tiers + 2 add-ons + TCO essay + competitor comparison as `/order`. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | Auto-renewal consent, legal consent, SEPA note, and refund badge remain English. |
| 8 | Voice Consistent, Tone to Context | **Fail** | Abrupt English/Spanish switches and dark neon exit modal mismatch. |
| 9 | Write Conversationally | **Needs Work** | Register shifts when English phrases leak into Spanish flow. |
| 10 | Eliminate Redundancy | **Fail** | Same repeated claims (`Flat Renewal`, `5 Devices`, `6.76 MB`) as `/order`. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Inherits all `/order` visual defects: 11 WCAG AA contrast fails, `171ch` footer width, `28–37` sub-12px nodes, infinite `greenPulse`, and clashing `#discountModal`.

### What to Delete / Cut
- **Delete** fragile `i18n.js` text-node matching for interpolated checkout strings; replace with structured `data-i18n` templates.
- **Delete** `@keyframes greenPulse` (`order.html:196-203`), `#discountModal` glow orbs (`order.html:1039-1040`), and dead `#billingAddress` JS references.
- **Cut** the untranslated English competitor comparison essay (`order.html:471-476`) and hardcoded `$116.98 / £89.98` TCO banner (`order.html:439-441`).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Mental Model & Jakob's Law (Fail):** Spanish URL `/es/order` displaying English `<title>`, submit CTA, and legal checkboxes breaks buyer trust at checkout.
2. **Choice Overload & Hick's Law (Fail):** 5 tiers + 2 add-ons + promo box + rescue bar + express wallets + 3 payment tabs.
3. **Cognitive Load (Fail):** Bilingual mental translation during payment entry.
4. **Fitts's Law (Fail on Mobile):** 23 mobile targets `<44×44px` (`16×16px` checkboxes, `24–26px` promo/rescue buttons).
5. **Information Scent (Fail):** Missing `?ref=` referral reward confirmation when arriving from `/r/:code`.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **EU/Spain GDPR & AEPD Alignment:** Pre-consent persistent cookies (`attribution.js`) and pre-consent `#email` blur `POST /api/lead` (`order.html:3588`) conflict with UK/EEA cookieless claims; English legal/auto-renewal consent on `/es/order` weakens informed consent.
- **Sticky i18n Leakage (`i18n.js:8`):** Persists `localStorage.sweepr_lang = "es"`, causing English `/pricing` and `/` routes to render in Spanish on later visits.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:863-909` (`LOCALIZED_META.es.order`) | `<title>Complete Your SWEEPR Cleaner Pro Order — Official Checkout</title>` | `Completa tu pedido de SWEEPR Cleaner Pro \| Pago oficial` | R2 Refined: replaced em-dash in Spanish checkout title with pipe separator. | None (`SEO-05` keeps `noindex, nofollow`) |
| `order.html:353` | `30-Day Full Refund Guarantee` | `Garantía de reembolso de 30 días (14 días en plan mensual)` | R2 Refined: added 14-day Monthly distinction to Spanish guarantee badge. | None (`DISC-01`) |
| `order.html:371-387` | `★ Annual — £4.16/mo (Save 58%)` | `Anual · {annualMoEq}/mes (Ahorra 58 %)` / `Solo (1 dispositivo) · {soloPrice}/año` / `6 meses · {sixMoEq}/mes (Ahorra 35 %)` / `Mensual · {monthlyPrice}/mes` / `Vitalicio v1.x · {lifetimePrice} pago único` | R2 Refined: removed decorative star and em-dash across all 5 Spanish plan tabs. | `CRM-05` |
| `order.html:358, 432-441` (Heading, Subhead & TCO) | `Clean up to 5 devices` / `Clears leftover junk files...` / `Flat Renewal — No 5× Price Spike...` | `Título: {planId === 'solo_annual' ? 'Activar SWEEPR Cleaner Solo (1 dispositivo)' : 'Activar SWEEPR Cleaner Pro (5 dispositivos)'}` / `Subtítulo: Limpiador Rust nativo de 6,76 MB con limpieza profunda de GPU/Docker, verificación de duplicados SHA-256 y Cuarentena de deshacer de 7 días en {deviceScopeCopyEs}.` / `Aviso TCO: Garantía de renovación fija: otros limpiadores enganchan con {competitorIntro} el primer año y suben a {competitorRenewal}/año al renovar. Con WELCOME20, SWEEPR cuesta {yr2Sweepr} en 2 años (frente a {yr2Competitor}) y {yr3Sweepr} en 3 años (frente a {yr3Competitor}).` | R2 Refined (Completeness): localized plan-aware checkout heading, 6,76 MB Rust subhead, and dynamic TCO banner in Spanish. | `CRM-05` |
| `order.html:771, 536` | `Apply WELCOME20` | `Aplicar WELCOME20 (-20 %)` | R1 Critic approved: verb-first Spanish promo label. | `CRM-05` |
| `order.html:885, 1002` (`#email` notice & Stripe proof) | `Email Address (For instant license key)` / `256-Bit SSL` | `Etiqueta: Correo electrónico (para entrega inmediata de la licencia)` / `Aviso bajo #email: Se utiliza para enviar tu clave de licencia y recuperar el pedido. Puedes darte de baja en cualquier momento.` / `Sello de confianza: Procesado por Stripe (PCI-DSS Nivel 1) · Benjamin Cook t/a SWEEPR Cleaner` | R2 Refined (Completeness): localized `CRM-04` email-blur notice and Stripe PCI-DSS operator proof in Spanish. | `CRM-04`, `CRM-05` |
| `order.html:974-975` | `I agree to the Terms of Service, Privacy Policy, and Refund Policy.` | `Acepto los Términos de servicio, la Política de privacidad y la Política de reembolso.` | R1 Critic approved: clear Spanish legal consent statement. | None |
| `order.html:1867` | `Complete Order & Unlock · £49.99` | `Completar pedido y activar · {total}` | R1 Critic approved: clear Spanish checkout CTA. | None |
| `order.html:1052-1120` (`#discountModal`) | `SPECIAL INTRODUCTORY OFFER` / `CLAIM DISCOUNT` / `14-Day Refund` | `Insignia: OFERTA DE BIENVENIDA` / `Título: Prueba el 1.er mes de SWEEPR Cleaner Pro por solo {introPrice}` / `Puntos: Limpia hasta 5 dispositivos · Limpieza profunda de GPU/Docker, desinstalador y cuarentena de 7 días · Garantía de devolución de 14 días en plan mensual` / `Botón: Cambiar a {introPrice} el 1.er mes` / `Nota: Descuento válido solo para el mes 1; renueva a {monthlyRenew}/mes y puedes cancelar en 1 clic.` | R2 Refined (Completeness): localized exit-intent `#discountModal` with dynamic `{introPrice}` and 14-day Monthly refund rule. | `CRM-05` |

---

## Concrete Remediation Items

- **[P0] Add `LOCALIZED_META.es.order` and complete `es` checkout dictionary + template interpolation (`server/src/app.ts:895-950`, `server/public/i18n-dict.js`, `server/public/order.html`):**
  - *Principle:* Pillar B Plain Language & Pillar E Spanish Checkout Trust.
  - *Effort / Impact:* Medium / Critical.
  - *Exact Fix:* Add `order` metadata to `LOCALIZED_META.es`, add all missing `order.html` dynamic strings and split-link consent labels to `i18n-dict.js`, and format prices via `Intl.NumberFormat('es-ES', ...)`.
- **[P0] Apply shared `/order` contrast, visible `<h1>`, and `#email` blur lead-capture disclosure fixes (`order.html`):**
  - *Principle:* WCAG 2.2 AA & GDPR/AEPD Privacy Alignment.
  - *Effort / Impact:* Low / Critical.
  - *Exact Fix:* Same shared `order.html` P0 fixes documented in `order.md`.
- **[P1] Fix sticky `sweepr_lang` leakage and mobile tap targets (`i18n.js:8`, `order.html:771-973`):**
  - *Principle:* Pillar D Mental Model & Fitts's Law.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Scope `sweepr_lang` auto-apply and expand mobile tap targets to `>=44×44px`.
