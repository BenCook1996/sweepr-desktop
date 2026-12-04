# Page Audit: `email-a13-dunning` (`email://a13-dunning`)

## Header Metadata
- **Slug**: `email-a13-dunning`
- **URL / Trigger**: `email://a13-dunning` (`dispatchFailedPaymentDunningEmail()` called at T+0h via Stripe `invoice.payment_failed` in `stripe.ts:901` and T+72h via `evaluateDunningAndWinbackLifecycle()` in `download-recovery.ts:1421`)
- **Source File & Line Range**: `server/src/download-recovery.ts:1178-1282`
- **Layout System**: Inline HTML `<div>` Card + Plain Text (`dispatchTransactionalCustomerEmail`)
- **Strict Page Grade**: **B-** (Strong involuntary churn architecture—2-stage T+0h/T+72h cadence, direct Stripe `hostedInvoiceUrl` 1-click update CTA (`6.80:1`), reassuring grace-window framing, and 10-day idempotency guard—held back by **grace-period contradiction (`7-day` here vs `3-day` in `crm/index.html:345`)**, **inaccurate `"Final 48h Grace Reminder"` subject (`1221`) when T+72h leaves 96h in a 7-day grace window**, **premature `STAY30` 30% discount leak at T+0h (`1233, 1251`) on an expired card**, and **plain-text vs HTML parity gap** (`htmlBody` drops the `"expired card or bank block"` cause and `"switch to Monthly"` option present in `textBody`).)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B+**
  - **Pillar B (Content & UX Writing)**: **B-**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **B**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B-**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C+**
- **Protected Registry IDs**: `CRM-06`, `CRM-07` (`a13_dunning_engine`, `STAY30`).

---

## Email Client & Technical Audit
- **WCAG 2.2 AA Contrast**:
  - Header tag (`1238`): `#b91c1c` on `#ffffff` = `6.47:1` (**PASS**).
  - Primary CTA (`1246`): `#ffffff` on `#0d6847` = **`6.80:1`** (**PASS**).
  - Secondary text (`1250`): `#64748b` on `#ffffff` = **`4.76:1`** (**PASS**).
  - Inline link (`1251`): `#0d6847` on `#ffffff` = `6.80:1` (**PASS**).
- **Missing Technical Shell**: Lacks `<table>` wrapper, `<meta name="color-scheme">`, hidden preheader, and footer (`© 2026 Benjamin Cook t/a SWEEPR Cleaner` + `/support`).
- **Fallback URL Note (`1216`)**: Good fallback to `/login?email=...` when `hostedInvoiceUrl` is null.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Anti-Scareware Tone**: Calm, empathetic (`"an expired card or bank block is the most common cause"` at `1226`); reassures that Pro remains active during grace period (`1228, 1243`).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Clear `"Action needed"` / grace window + amount |
| 2 | Write for Scannability | **Pass** | Short paragraph + 1 primary button |
| 3 | Plain, Everyday Language | **Pass** | Plain, empathetic phrasing |
| 4 | Action-Oriented Labels | **Pass** | `"Update Payment Method in 1 Click →"` |
| 5 | Focus on User Outcomes | **Pass** | Keeps scheduled cleans & 5-device coverage active |
| 6 | Progressive Disclosure | **Pass** | Concise |
| 7 | Helpful Microcopy at Friction | **Needs Work** | `htmlBody` (`1242-1244`) omits the common cause (`"expired card or bank block"`) and `"switch to Monthly"` option that `textBody` (`1226, 1233`) includes! |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | `t72_grace_warning` subject claims `"Final 48h Grace Reminder"` (`1221`) while body says `7-day grace window` (`1209`, leaving `96h` at T+72h!); also contradicts `crm/index.html:345` (`3-day`) |
| 9 | Write Conversationally | **Pass** | Friendly and non-punitive |
| 10 | Eliminate Redundancy | **Pass** | Tight |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: Subtle `#fecaca` danger border without garish flashing/scareware red buttons (`#0d6847` CTA keeps trust high).
- **Defects**: Missing footer with `© 2026 Benjamin Cook t/a SWEEPR Cleaner` + support link (`1253`).

### What to Delete / Cut
1. **`STAY30` 30% discount on `t0_immediate` (`download-recovery.ts:1233, 1251`)**: Cut `STAY30` from T+0h immediate payment-failure emails (when the customer just needs to update an expired card!) and reserve `STAY30` only for `t72_grace_warning` or voluntary churn.
2. **Inaccurate `"Final 48h"` subject math (`1221`)**: Replace `"Final 48h Grace Reminder"` with `"Reminder: ${Math.max(1, graceDays - 3)} days left in your SWEEPR Pro grace window"`.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Involuntary Churn / Margin Leak (`Needs Work`)**: Offering a 30% discount (`STAY30`) at T+0h (`1251`) links to `/order?plan=annual&coupon=STAY30` — which would create a *brand new* subscription alongside the past-due one if clicked instead of updating the card on the existing subscription!
- **Consistency (`Needs Work`)**: `7-day` grace here vs `3-day` in `crm/index.html:345`, and `5-Device` hardcoded in subject/H2 (`1220, 1241`) even for `solo_annual` (1-device) or `team_*` subscribers!

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Involuntary Churn Prevention**: Good T+0h (`stripe.ts:901`) + T+72h sweep (`download-recovery.ts:1421`) using Stripe's `hostedInvoiceUrl`. Fixing the `STAY30` duplicate-subscription risk at `1251` and adding `describePlanScope()` (`solo_annual` vs 5-device) closes the remaining lifecycle bugs.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| T+72h Subject (`server/src/download-recovery.ts:1221`) | `Final 48h Grace Reminder: Keep your SWEEPR Pro licence & scheduled cleans active` | `Reminder: ${daysLeft} ${daysLeft === 1 ? "day" : "days"} left to update payment for ${planScope.shortLabel}` (where `const daysLeft = Math.max(1, graceDays - 3);`) | Fixed 1 days pluralization defect and replaced hardcoded SWEEPR Pro with planScope.shortLabel. | None (`CRM-06`) |
| HTML body (`server/src/download-recovery.ts:1242-1244`) | `We were unable to process ${escapeHtml(amountLabel)}. Your Pro licence remains active during your ${graceDays}-day grace window while you update your card.` | `We couldn't process ${escapeHtml(amountLabel)} (an expired card or bank security hold is the usual cause). Your ${escapeHtml(planScope.shortLabel)} features stay active for ${graceDays} days so your cleanups aren't interrupted.` | Synced HTML dunning copy with plain-text expired card or bank security hold reassurance and planScope. | None |

---

## Concrete Remediation Items
1. **`[P0]` Remove or gate `STAY30` `/order` link (`1233, 1251`) on `t0_immediate` dunning emails (or route plan switches through `/login` Customer Portal instead of `/order`, which creates duplicate subscriptions)** — *Principle: Involuntary Churn & Billing Integrity* — Effort: `10 min` | Impact: `High`.
2. **`[P1]` Fix `48h` vs `7-day` math (`1221`), sync `htmlBody` with `textBody` (`1243`), use `describePlanScope()` instead of hardcoded `5-Device` (`1220, 1241`), and reconcile `3-day` in `crm/index.html:345`** — *Principle: Consistency* — Effort: `15 min` | Impact: `Medium`.
3. **`[P2]` Add `© 2026 Benjamin Cook t/a SWEEPR Cleaner` + `/support` footer (`1253`)** — *Principle: Brand Trust* — Effort: `5 min` | Impact: `Low`.
