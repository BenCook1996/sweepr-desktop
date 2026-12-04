# Page Audit: `crm-dashboard` (`/crm`)

## Header Metadata
- **Slug**: `crm-dashboard`
- **URL / Trigger**: `GET /crm` (`/admin` -> `302 /crm`; Basic Auth gated via `adminBasicAuth` at `server/src/app.ts:593-619`; returns `503` if `CRM_ADMIN_PASSWORD` unset in production)
- **Source File & Line Range**: `server/public/crm/index.html:1-4421` (served at `server/src/app.ts:812-818`)
- **Layout System**: Admin Dark Dashboard (`/vendor/tailwindcss-3.4.5.js` 411 KB Play CDN + external `unpkg.com/lucide@0.453.0` + Google Fonts)
- **Strict Page Grade**: **C-** (Feature-rich internal ops console with responsive drawer, 9 tabs, A1–A21 automation controls, and Customer 360—undermined by **stale `Lifetime VIP ($199.00)` pricing (`1178, 1261, 2592`) vs live `$99.99` (`DISC-02`)**, **missing `solo_annual` and `team_*` plans in Grant/Create modals**, **stale `Node 22` & `Stripe Billing v17` specs (`403, 405`)**, **stale `3-day offline grace period` (`345`) vs `7-day` dunning**, `411 KB` runtime Tailwind Play JS compiler, external `unpkg.com` script dependency, `slate-500` WCAG contrast failures (`3.75:1`), and `<button>` elements missing `type="button"`.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B-**
  - **Pillar B (Content & UX Writing)**: **C**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **D+**
- **Protected Registry IDs**: `SEO-05` (`noindex, nofollow` meta + `robots.txt` disallow), `CRM-06`, `CRM-07` (`adminBasicAuth` + `/api/crm/*` + `/api/crm/seo/*`).

---

## Viewport & Technical Audit
- **Auth Gate Probe (`.audit-cache/viewport-inspection.md` §5)**: Returns `503` `"CRM disabled: set CRM_ADMIN_PASSWORD"` in `NODE_ENV=production` when unset; audited from `server/public/crm/index.html` source (`4,421` lines).
- **Bundle & External Dependencies**:
  - Loads `411,514 B` runtime Tailwind Play JS (`/vendor/tailwindcss-3.4.5.js`, line `12`) which compiles CSS in the browser on every page load instead of using precompiled `/vendor/tailwind.min.css`.
  - Loads external `https://unpkg.com/lucide@0.453.0/dist/umd/lucide.min.js` (`13`) + Google Fonts (`16`).
- **WCAG Contrast**: `text-slate-500` (`#64748b`) on `bg-surface-900` (`#0f172a`) yields **`3.75:1`** (fails 4.5:1 AA at `619, 1139, 1246, 1250, 1295, 1910, 1919, 1927`).
- **Accessibility / Semantics**: Nearly all `<button>` controls in sidebar (`85-137`) and modals (`1162-1321`) omit `type="button"`, and icon-only buttons (`189`, `1027`, `1162`, `1198`) lack `aria-label`.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Internal Consistency Failures**:
  - `crm/index.html:1178, 1261, 2592`: Hardcodes **`Lifetime VIP ($199.00)`** (`amountInput.value = '199.00'`) whereas `pricing.ts:266` live Lifetime v1.x price is **`£79.99` / `$99.99`** (`DISC-02`!).
  - `crm/index.html:1174-1179, 1257-1262`: Plan dropdowns omit **`solo_annual` (£29.99/yr, 1 device)** and **`team_10` / `team_25` / `team_100`** SKUs.
  - `crm/index.html:345`: Claims `"Involuntary dunning gives customers a 3-day offline grace period"`, contradicting `download-recovery.ts:1209` (`graceDays = 7` days in dunning email).
  - `crm/index.html:403, 405`: Claims `"Backend: Hono + Node 22"` and `"Billing: Stripe Billing v17 API"` while workspace runs **Node `>=24.0.0`** and **`stripe ^23.0.1`**.
  - `crm/index.html:181, 358, 1308`: `"Make Myself Paid"` VIP modal creates a `benjamin@sweepr.local` `"100 Years • Unrestricted"` local license (`1342, 1348`) and uses `animate-pulse` status dot (`171`).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | 5 KPI cards + Funnel health immediately visible |
| 2 | Write for Scannability | **Pass** | Clean tabular layout & badges |
| 3 | Plain, Everyday Language | **Needs Work** | Mixes `USD` `$0.00` KPI headers (`210, 297`) with `GBP £` in ROAS (`4347`) and `£ / $` in modals (`1279`) |
| 4 | Action-Oriented Labels | **Needs Work** | Icon-only refresh/close buttons (`189, 1027, 1162`) lack `aria-label` |
| 5 | Focus on User Outcomes | **Pass** | Operator-focused actions |
| 6 | Progressive Disclosure | **Needs Work** | All 4,421 lines (HTML + all 9 tab views + SEO suite JS) live in one monolithic file |
| 7 | Helpful Microcopy at Friction | **Needs Work** | Uses blocking browser `alert()` / `confirm()` across SEO & automation actions (`4090, 4108, 4117, 4223, 4397`) instead of the custom toast (`310`) |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | Wrong price (`$199.00` vs `$99.99`), wrong Node/Stripe versions (`403, 405`), wrong grace days (`345`) |
| 9 | Write Conversationally | **Pass** | Clear admin copy |
| 10 | Eliminate Redundancy | **Needs Work** | `"Make Myself Paid"` & `"Create Subscription"` buttons appear twice simultaneously (top navbar `181-188` AND Quick Operator Actions card `358-372`) |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Decorative / Slop Tells**:
  - `171`: `animate-pulse` emerald dot next to `"Engine Online"`.
  - `181, 358, 1313, 1348`: Crown icons + amber gradient VIP styling (`👑 Lifetime VIP Access`).
- **Contrast**: `text-slate-500` (`#64748b`) fails 4.5:1 on `#0f172a` (`3.75:1`).
- **Missing `<title>` / Feedback**: Native `alert()` dialogs break dark-mode visual polish.

### What to Delete / Cut
1. **Stale `$199.00` Lifetime VIP price (`1178, 1261, 2592`)**: Cut `$199.00` / `'199.00'`; replace with `Lifetime v1.x (£79.99 / $99.99)` and `'79.99'` (or `'99.99'` USD).
2. **Stale System Specs (`403, 405`)**: Cut `Node 22` and `Stripe Billing v17 API` -> update to `Node 24` and `Stripe SDK v23`.
3. **Duplicate Quick Operator Action buttons (`358-372`)**: Cut `"Make Myself a Paid User"` and `"Create Paid Subscription"` from Quick Operator Actions since they are already sticky in the top navbar (`181-188`).
4. **Decorative `animate-pulse` dot (`171`) and `👑` emoji (`1348`)**: Cut both.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Fitts's Law / Accessibility (`Fail`)**: Icon-only buttons (`189`, `1027`, `1162`, `1198`, `1239`, `1321`) lack `aria-label`; native `alert()`/`confirm()` interrupt flow (`4090-4397`); `<button>`s omit `type="button"`.
- **Jakob's Law / Currency Consistency (`Fail`)**: Overview MRR displays `$0.00` (`210, 297`) while ROAS displays `£` (`4347`) and pricing defaults to GBP (`pricing.ts`).
- **Hick's Law (`Needs Work`)**: 11 sub-tabs inside `#seo-subnav` (`768-780`) + 9 main sidebar tabs + 5 top header controls.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DISC-02**: `Lifetime VIP ($199.00)` at `1178, 1261, 2592` directly contradicts `pricing.ts:266` (`$99.99` / `£79.99`) and omits `solo_annual` & `team_*` tiers.
- **Grace Period Mismatch**: `crm/index.html:345` says `3-day offline grace period`, whereas `download-recovery.ts:1209` promises a `7-day grace period` in dunning emails.
- **Security**: Protected by `adminBasicAuth` + `noindex, nofollow` + `robots.txt` disallow (`SEO-05`). Note `13` loads `lucide.min.js` from external `unpkg.com` with SRI integrity hash (good), though bundling locally removes third-party CDN reliance inside the admin console.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Grant/Create Lifetime option (`crm/index.html:1178, 1261`) | `Lifetime VIP ($199.00)` / `Lifetime VIP ($199.00 one-time)` | `Lifetime v1.x (£79.99 / $99.99 one-time)` | Corrected stale $199.00 Lifetime VIP to live Lifetime v1.x (£79.99 / $99.99 one-time). | None (`DISC-02` fix) |
| Revenue Ops Note (`crm/index.html:345`) | `Involuntary dunning gives customers a 3-day offline grace period before locking machine entitlements.` | `Involuntary dunning gives customers a 7-day grace window (T+0h and T+72h emails) before locking machine entitlements.` | Reconciled 3-day ops note with 7-day dunning grace window in download-recovery.ts. | None |
| System Specs (`crm/index.html:403, 405`) | `Backend: Hono + Node 22 (Built-in SQLite)` / `Billing: Stripe Billing v17 API` | `Backend: Hono + Node 24 (Built-in SQLite)` / `Billing: Stripe Node SDK v23` | Updated runtime specs to match Node 24 and Stripe Node SDK v23. | None |

---

## Concrete Remediation Items
1. **`[P0]` Fix stale `$199.00` Lifetime pricing (`crm/index.html:1178, 1261, 2592`) and add `solo_annual` (`£29.99/$39.99`) + `team_10`/`team_25`/`team_100` to plan `<select>`s and `handlePlanChange()`** — *Principle: DISC-02 Pricing Consistency* — Effort: `15 min` | Impact: `High (prevents wrong invoice/grant amounts)`.
2. **`[P1]` Reconcile `3-day` vs `7-day` grace note (`345`) and `Node 22`/`Stripe v17` specs (`403, 405`)** — *Principle: Operational Truth* — Effort: `5 min` | Impact: `Medium`.
3. **`[P1]` Replace `text-slate-500` (`3.75:1`) with `text-slate-400` (`6.96:1`) and add `aria-label` + `type="button"` to icon buttons** — *Principle: WCAG 2.2 AA Contrast & Accessibility* — Effort: `20 min` | Impact: `Medium`.
4. **`[P2]` Replace native `alert()`/`confirm()` with `showToast()` / inline modal (`4090-4397`) and switch `411 KB` Tailwind Play JS to precompiled CSS** — *Principle: Performance & UI Polish* — Effort: `1 hr` | Impact: `Medium`.
