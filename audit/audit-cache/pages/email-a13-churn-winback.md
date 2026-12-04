# Page Audit: `email-a13-churn-winback` (`email://a13-churn-winback`)

## Header Metadata
- **Slug**: `email-a13-churn-winback`
- **URL / Trigger**: `email://a13-churn-winback` (`dispatchChurnWinbackEmail()` called from Stripe `customer.subscription.deleted` / `updated` at `stripe.ts:761` and A13 background sweep at `download-recovery.ts:1449`)
- **Source File & Line Range**: `server/src/download-recovery.ts:1288-1384`
- **Layout System**: Inline HTML `<div>` Card + Plain Text (`dispatchTransactionalCustomerEmail`)
- **Strict Page Grade**: **B-** (Personalized real telemetry `cleanedGb` when `>0` with honest qualitative fallback (`1316`)—zero fabricated GB!—good `#0d6847` primary CTA (`6.80:1`) and `#065f46` secondary CTA (`7.4:1`), held back by **Outlook-breaking `display: flex; flex-direction: column` button stack (`1349`)**, **hardcoded `"5-device"` (`1329`) even for `solo_annual`**, **missing legal/support/unsubscribe footer (`1357`)**, and **coordination gap with plain-text `email-canceled`**.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B+**
  - **Pillar B (Content & UX Writing)**: **B**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **B-**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B-**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C+**
- **Protected Registry IDs**: `CRM-06`, `CRM-07` (`a13_dunning_engine`, `STAY30`, `+30d Free`).

---

## Email Client & Technical Audit
- **Outlook Desktop Layout Defect (`1349`)**: Uses `display:flex;flex-direction:column;gap:10px;` on the CTA wrapper — Outlook Desktop ignores flexbox and `gap`, collapsing the two buttons together with zero vertical margin.
- **WCAG 2.2 AA Contrast**:
  - Primary CTA (`1350`): `#ffffff` on `#0d6847` = **`6.80:1`** (**PASS**).
  - Secondary CTA (`1353`): `#065f46` on `#f0fdf4` = **`7.4:1`** (**PASS**).
- **Missing Technical Shell**: No `<table>` layout container, no `<meta name="color-scheme">`, no hidden preheader, and zero legal/unsubscribe footer.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Passes** — references actual `total_bytes_cleaned` (`cleanedGb`) when `>0` and cleanly falls back to qualitative cache/shader copy when `0` (`1343-1347`).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Subject leads with `+30 Days Free` or `STAY30 30% Off` |
| 2 | Write for Scannability | **Pass** | Short paragraph + 2 clear CTAs |
| 3 | Plain, Everyday Language | **Pass** | Clear and direct |
| 4 | Action-Oriented Labels | **Pass** | `"Reactivate Annual Pro with 30% Off"` / `"Or Claim +30 Days Free in Customer Portal"` |
| 5 | Focus on User Outcomes | **Pass** | Shows GB managed + continuous SSD protection |
| 6 | Progressive Disclosure | **Pass** | Clean |
| 7 | Helpful Microcopy at Friction | **Needs Work** | Doesn't clarify what `"Reactivate Annual Pro"` (`1350` -> `/order?plan=annual&coupon=STAY30`) does if the user's current `cancel_at_period_end` subscription hasn't expired yet (risk of double billing vs clicking `+30 Days Free` / reactivating in `/dashboard`!) |
| 8 | Voice Consistent, Tone Fits Context | **Needs Work** | `1329` hardcodes `"5-device"` even for Solo 1-device users; lacks footer signature (`textBody` `1333` omits founder name) |
| 9 | Write Conversationally | **Pass** | Polite, zero guilt-tripping |
| 10 | Eliminate Redundancy | **Needs Work** | Overlaps with `email-canceled` (`email.ts:297`) when users cancel in portal and then get swept by A13 |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Layout Fix**: Replace `display:flex;flex-direction:column;gap:10px;` (`1349`) with stacked block/table rows (`margin-bottom: 10px`).
- **Footer**: Add `© 2026 Benjamin Cook t/a SWEEPR Cleaner` + `/support` + unsubscribe link.

### What to Delete / Cut
1. **Flexbox `gap` on email CTA container (`download-recovery.ts:1349`)**: Cut `display:flex;flex-direction:column;gap:10px;` -> use table rows or `<div style="margin-bottom:10px;">`.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Error Prevention (`Needs Work`)**: When `reason === "cancel_at_period_end"`, sending users directly to `/order?plan=annual&coupon=STAY30` (`1317, 1350`) while their old subscription is still active until period end risks creating a duplicate subscription instead of updating/reactivating inside `/login` -> `/dashboard`!
- **Lifecycle Clarity (`Needs Work`)**: Should mention `SWEEPR Free` continuity so churned users don't feel locked out of their Quarantine or basic temp cleaning.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Retention & Winback Stage**: Strong 30-day idempotency (`1308`), solid `+30 Days Free` vs `STAY30` options. Needs routing fix when `reason === "cancel_at_period_end"` so users don't double-subscribe, plus PECR-compliant unsubscribe footer.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Cancel confirmation (`server/src/download-recovery.ts:1345-1346`) | `hasMeasuredCleanBytes ? "We've confirmed your cancellation request. With ${cleanedGb} GB of cache & shader bloat managed on your account, we'd love to keep protecting your SSDs with either loyalty option:" : "We've confirmed your cancellation request. To keep automatic cache, shader, and temporary storage cleanup active across your PCs, we'd love to offer you either loyalty option:"` | `${hasMeasuredCleanBytes ? `Your cancellation is confirmed (SWEEPR Free remains active for temp &amp; browser cleaning). Since you've cleared <strong>${cleanedGb} GB</strong> with SWEEPR, you can keep Pro features active with either option:` : `Your cancellation is confirmed (SWEEPR Free remains active for temp &amp; browser cleaning). To keep Deep GPU/AI cache cleaning, SHA-256 duplicates, and 7-Day Undo Quarantine active across your devices, choose either option:`}` | Added explicit cleanedGb === 0 qualitative branch alongside cleanedGb > 0 branch and SWEEPR Free continuity. | None (`CRM-06`) |

---

## Concrete Remediation Items
1. **`[P1]` Replace `display:flex;flex-direction:column;gap:10px;` (`server/src/download-recovery.ts:1349`) with table/margin layout for Outlook compatibility** — *Principle: Email Client Rendering* — Effort: `5 min` | Impact: `Medium`.
2. **`[P1]` Route `cancel_at_period_end` winbacks to `/login` Portal reactivation first (preventing duplicate subscriptions via `/order`) and add legal/unsubscribe footer (`1357`)** — *Principle: Error Prevention & PECR* — Effort: `15 min` | Impact: `High`.
3. **`[P2]` Coordinate with `email-canceled` (`email.ts:297`) so portal-canceled users don't get two separate emails** — *Principle: Lifecycle Messaging Alignment* — Effort: `15 min` | Impact: `Medium`.
