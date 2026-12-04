# Page Audit: `/r/:code` (`referral-redirect`)

## Header Metadata
- **Slug:** `referral-redirect`
- **URL:** `/r/:code`
- **Source File & Line Range:** `server/src/app.ts:2890-2894`
- **Layout System:** HTTP `302` Redirect (`app.get("/r/:code")`)
- **Strict Page Grade:** **C**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **N/A** (Pure HTTP redirect; destination `/order?ref=:code` inherits audit findings).
  - **Pillar B (Content Quality & UX Writing):** **D** (Destination `/order?ref=:code` displays zero copy acknowledging the referral or `+30 Days Free Pro` promised on `/share/win`).
  - **Pillar C (Visual Design & Signal-to-Noise):** **N/A** (302 redirect, zero HTML body).
  - **Pillar D (34 UX Laws):** **D** (**Broken Information Scent:** User clicks `"Claim +30 Days Free SWEEPR Pro →"` on `/share/win` -> hits `/r/SWP-PRO30` -> lands on `/order?ref=SWP-PRO30` seeing standard `£49.99` checkout with zero mention of the referral or +30 days!).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **C** (Safely sanitizes `:code` via `[^a-zA-Z0-9_-]` and `slice(0, 32)` and feeds `attribution.js` `?ref=` tracking (`CRM-01`), **but** omits `X-Robots-Tag: noindex, nofollow`, omits `Cache-Control: no-store`, drops incoming `utm_*` query parameters on redirect, and drops the `+30 Days Free` reward promise at destination).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `SEO-05`, `CRM-01` (`?ref=` propagation & `/api/affiliate/click`), `CRM-06` (`A14` referral loop).

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Audit from `server/src/app.ts:2890-2894`:*
```ts
app.get("/r/:code", (c) => {
  const code = String(c.req.param("code") ?? "").trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
  if (!code) return c.redirect("/order");
  return c.redirect(`/order?ref=${encodeURIComponent(code)}`);
});
```
- **HTTP Status:** `302 Found` (default Hono `c.redirect(...)`) -> `/order?ref=<code>` (or `/order` if sanitized code is empty).
- **Missing Headers:**
  - No `X-Robots-Tag: noindex, nofollow` (if external social links `/r/:code` are crawled directly, Google may index the redirect URL itself).
  - No `Cache-Control: private, no-store` (CDNs/proxies could cache redirects unexpectedly).
- **Query String Loss:** Any extra query parameters passed on `/r/:code?utm_source=twitter&plan=annual` are stripped when redirecting to `/order?ref=...`.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- Pure server redirect (`302`). Sanitization (`replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32)`) cleanly prevents open-redirect or XSS injection via `:code`.
- **Trust Disconnect:** Because `/share/win` and `/share/win.svg` advertise `/r/:code` as `"Claim +30 Days Free Pro"`, landing silently on `/order?ref=...` with no visual confirmation feels like a bait-and-switch or broken coupon link.

---

## Pillar B — 10 Content Principles

*(Only Failed/Needs Work noted — endpoint has no HTML UI; evaluates end-to-end redirect handoff)*
| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1–3, 5–6, 8–10 | *(Redirect-only)* | **Pass / N/A** | Minimal server redirect. |
| 4 | Action-Oriented Labels | **N/A** | Redirect only. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | Redirect target `/order?ref=:code` provides zero confirmation microcopy that referral code `:code` was captured or what bonus (`+30 Days Free Pro`) applies. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Pure HTTP `302` redirect (no rendered HTML).
### What to Delete / Cut
- None on `/r/:code` itself (keep handler minimal; add headers and preserve safe query params).

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Information Scent (Fail):** User clicks `/r/:code` expecting `+30 Days Free SWEEPR Pro`, arrives at `/order?ref=:code` (`order.html`), and sees `£49.99/year` with zero banner, badge, or coupon reflecting `:code`.
2. **Visibility of System Status (Fail):** `attribution.js` silently saves `ref` to `sweepr_attr_id` / `sweepr_first_touch` cookie/localStorage and posts `/api/affiliate/click`, giving the user zero visible feedback that their referral link worked.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Advocacy & Attribution (`CRM-01`, `CRM-06`):**
  - **Positive:** Redirecting to `/order?ref=...` triggers `attribution.js` (`CRM-01`), which captures `ref`, persists first/last touch, and fires `POST /api/affiliate/click` (`app.ts:9387`).
  - **Gap 1 (SEO Hygiene):** Missing `X-Robots-Tag: noindex, nofollow` and `Cache-Control: private, no-store` on `/r/:code`.
  - **Gap 2 (UTM Preservation):** If a share link includes `?utm_source=x` or `?plan=annual`, `/r/:code` drops those parameters before redirecting to `/order`.
  - **Gap 3 (Referral Destination Reward):** `/r/:code` -> `/order?ref=:code` must display the promised referral benefit on `order.html` (or append a valid referral coupon/trial parameter if configured).

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `order.html` (destination of `app.ts:2893` redirect) | *(Zero UI recognition of `?ref=` on `/order`)* | `Referral code <code id="refBadgeCode"></code> applied: +30 bonus Pro days added after activation.` | R2 Refined: replaced em-dash with colon in `/order?ref=` referral confirmation banner. | `CRM-01` (`?ref=` attribution preserved), `CRM-06` |

---

## Concrete Remediation Items

- **[P0] Surface `?ref=` referral confirmation banner on `/order` (`server/public/order.html:2352`):**
  - *Principle:* Pillar D Information Scent & Visibility of System Status (`CRM-01`, `CRM-06`).
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Read `urlParams.get('ref')` in `initCheckout()` (`order.html:2352`) and display a visible emerald banner above the checkout summary confirming the referral code and `+30 Days Free Pro` reward.
- **[P1] Add `X-Robots-Tag: noindex, nofollow`, `Cache-Control: no-store`, and forward safe `utm_*`/`plan` params in `/r/:code` (`server/src/app.ts:2890-2894`):**
  - *Principle:* Pillar E SEO Hygiene & Attribution Continuity (`CRM-01`).
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Set `c.header("X-Robots-Tag", "noindex, nofollow");` and `c.header("Cache-Control", "private, no-store");`, and forward allow-listed query params (`utm_source`, `utm_medium`, `utm_campaign`, `plan`) alongside `ref=${encodeURIComponent(code)}`.
