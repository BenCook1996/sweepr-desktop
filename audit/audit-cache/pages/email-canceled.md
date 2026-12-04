# Page Audit: `email-canceled` (`email://canceled`)

## Header Metadata
- **Slug**: `email-canceled`
- **URL / Trigger**: `email://canceled` (`sendSubscriptionEmail(account.email, "canceled", ent.plan || "subscription", account.name)` called from `POST /api/portal/cancel-subscription` at `server/src/app.ts:6176`)
- **Source File & Line Range**: `server/src/email.ts:277, 297, 395, 397-402`
- **Layout System**: **Plain Text Only (`htmlBody` is explicitly `undefined` at `email.ts:395`)**
- **Strict Page Grade**: **F** (Actively harms brand trust and churn recovery: **zero HTML template (`htmlBody: undefined`)**, zero links (no `/dashboard` reactivation button, no `/support`, no `/refund`), zero indication of whether the cancellation is immediate or `cancel_at_period_end`, zero billing period end date, and duplicates/clashes with `email-a13-churn-winback` while portal cancellations at `app.ts:6176` do NOT even trigger `dispatchChurnWinbackEmail()` immediately!)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **D**
  - **Pillar B (Content & UX Writing)**: **D**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **F** (`htmlBody: undefined` — zero visual design!)
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **F**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **F**
- **Protected Registry IDs**: `CRM-07` (`/api/portal/cancel-subscription`).

---

## Email Client & Technical Audit
- **Missing HTML Part (`email.ts:395`)**: `const htmlBody = isOtp ? ... : isActivated ? ... : undefined;`. When `type === "canceled"`, `dispatchEmail()` sends **only `textBody` (`297`)**, rendering as raw unstyled courier/system text across Gmail, Apple Mail, and Outlook—starkly inconsistent with every other SWEEPR email.
- **No Preheader / No Dark Mode / No Links**: Zero clickable URLs (`https://sweeprcleaner.com/dashboard`, `/support`, `/refund`).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Generic Cliché**: `"We're sorry to see you go."` (`297`) fails the Competitor Swap Test completely; offers no explanation of what happens to existing local devices, 7-Day Quarantine files, or Free tier fallback (`Unlimited Temp & Browser Cache Clean` remains free!).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Needs Work** | Doesn't state the exact end date or plan name (`planOrCode` is ignored in `body` at `297`!) |
| 2 | Write for Scannability | **Fail** | Unformatted plain-text paragraph (`297`) |
| 3 | Plain, Everyday Language | **Pass** | Clear cancellation notice |
| 4 | Action-Oriented Labels | **Fail** | **Zero** buttons or links (`0` CTAs to reactivate, export settings, or contact support) |
| 5 | Focus on User Outcomes | **Fail** | Fails to tell the user they still keep **SWEEPR Free** (unlimited temp & browser cleaning) and existing Quarantine files |
| 6 | Progressive Disclosure | **Pass** | Short text |
| 7 | Helpful Microcopy at Friction | **Fail** | Doesn't show `current_period_end` date, doesn't link `/refund` if within 30 days, and doesn't link `/dashboard` to undo `cancel_at_period_end` |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | Generic `"We're sorry to see you go."` + plain-text-only formatting breaks brand consistency |
| 9 | Write Conversationally | **Needs Work** | Robotic `"We're sorry to see you go."` |
| 10 | Eliminate Redundancy | **Needs Work** | Overlaps with `dispatchChurnWinbackEmail()` (`download-recovery.ts:1288`), risking two separate cancellation emails (one bare plain-text, one winback HTML) when canceled via Stripe |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Grade F**: `htmlBody` is literally `undefined` (`email.ts:395`). Zero brand header, zero visual hierarchy, zero CTA button.

### What to Delete / Cut
1. **`undefined` HTML branch (`email.ts:395`)**: Cut `undefined` and build a full `#0d6847` branded HTML email template matching `email-renewal-reminder` / `email-a13-churn-winback`.
2. **Generic cliché (`email.ts:297`)**: Cut `"We're sorry to see you go."` -> replace with clear confirmation + Free-tier continuity + 1-click reactivation link.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Peak-End Rule (`Fail`)**: The customer's final touchpoint with SWEEPR is a bare, linkless plain-text email—leaving the worst possible end impression.
- **Error Prevention / Undo (`Fail`)**: If a user accidentally canceled or changes their mind (`cancel_at_period_end`), there is no `"Reactivate Subscription"` link to `/dashboard` (even though `/api/portal/reactivate-subscription` exists at `app.ts:6190`!).
- **Fogg Behavior Model (`Fail`)**: Zero triggers or links for reactivation, refund inquiry, or feedback.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Retention & Offboarding Leak**:
  - `app.ts:6176` calls `sendSubscriptionEmail(..., "canceled", ...)` when the user cancels in `/dashboard`, whereas Stripe webhook (`stripe.ts:761`) calls `dispatchChurnWinbackEmail(...)`.
  - Users canceling via `/dashboard` receive this bare plain-text email (`email-canceled`) immediately (and only receive `email-a13-churn-winback` later if a background sweep runs).
  - Fails to mention that **SWEEPR Free continues working** (`Unlimited Temp & Browser Cache Clean`) and that any items in **7-Day Undo Quarantine** remain restorable locally.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Canceled `textBody` (`server/src/email.ts:297`) | `Hi ${name || "Customer"},\n\nYour SWEEPR Cleaner subscription has been canceled. We're sorry to see you go. You will have access until the end of your billing period.\n\nBest regards,\nBenjamin Cook (SWEEPR Cleaner)` | `Hi ${name || "there"},\n\nYour SWEEPR Cleaner ${planLabel} subscription is set to end at the close of your current billing period. Your Pro features stay active until then, and afterward your app automatically reverts to SWEEPR Free (unlimited temp & browser cache cleaning; files in 7-Day Undo Quarantine remain restorable).\n\nChanged your mind? Reactivate in 1 click at https://sweeprcleaner.com/dashboard\nNeed a refund or help? Visit https://sweeprcleaner.com/refund or https://sweeprcleaner.com/support.\n\nBenjamin Cook t/a SWEEPR Cleaner` | Removed em-dash and generic apology cliché, added SWEEPR Free continuity and 1-click reactivation URL. | None (`CRM-07` preserved) |
| Canceled `htmlBody` (`server/src/email.ts:395`) | `undefined` (plain-text only; zero HTML template or CTA) | `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:540px;margin:0 auto;padding:28px 24px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;color:#1e293b;"><h2 style="font-size:20px;font-weight:800;margin:0 0 10px 0;color:#0f172a;">Subscription Cancellation Confirmed</h2><p style="font-size:14px;color:#475569;line-height:1.6;">Hi ${safeName}, your SWEEPR Cleaner ${safePlanUpper} subscription will end at the close of your current billing period. Pro features remain active until then, and your app will revert to <strong>SWEEPR Free</strong> (unlimited temp &amp; browser cache cleaning; files in 7-Day Undo Quarantine remain restorable).</p><div style="margin:22px 0;text-align:center;"><a href="https://sweeprcleaner.com/dashboard" style="display:inline-block;background:#0d6847;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;padding:12px 24px;border-radius:10px;">Reactivate Subscription &rarr;</a></div><div style="border-top:1px solid #f1f5f9;padding-top:16px;font-size:12px;color:#475569;">&copy; 2026 Benjamin Cook t/a SWEEPR Cleaner &bull; <a href="https://sweeprcleaner.com/refund" style="color:#0d6847;">Refund Policy</a> &bull; <a href="https://sweeprcleaner.com/support" style="color:#0d6847;">Support</a></div></div>` | Added complete branded #0d6847 HTML email template with Reactivate Subscription CTA and footer links. | None (`CRM-07` preserved) |

---

## Concrete Remediation Items
1. **`[P0]` Implement branded `#0d6847` HTML template for `type === "canceled"` (`server/src/email.ts:297, 395`)** — *Principle: Brand & Peak-End Rule* — Effort: `20 min` | Impact: `Critical`. Include plan name, billing-period-end reassurance, SWEEPR Free continuity, `"Reactivate in Customer Portal"` CTA (`/dashboard`), and `/refund` + `/support` links.
2. **`[P1]` Pass `current_period_end` date into `sendSubscriptionEmail` from `app.ts:6176` and remove `"We're sorry to see you go."` cliché** — *Principle: Helpful Microcopy / Front-Loading* — Effort: `10 min` | Impact: `High`.
3. **`[P2]` Coordinate `email-canceled` vs `dispatchChurnWinbackEmail` (`download-recovery.ts:1288`) so users don't receive conflicting/duplicate cancellation emails** — *Principle: Lifecycle Messaging Alignment* — Effort: `15 min` | Impact: `Medium`.
