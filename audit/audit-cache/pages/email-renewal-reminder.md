# Page Audit: `email-renewal-reminder` (`email://renewal-reminder`)

## Header Metadata
- **Slug**: `email-renewal-reminder`
- **URL / Trigger**: `email://renewal-reminder` (`sendRenewalReminderEmail()` triggered by Stripe `customer.subscription.trial_will_end` webhook in `server/src/stripe.ts:1174-1182`)
- **Source File & Line Range**: `server/src/email.ts:405-462`
- **Layout System**: Inline HTML `<div>` Card + Plain Text (`dispatchEmail`)
- **Strict Page Grade**: **B-** (Strong `#0d6847` button contrast (`6.80:1`), clear renewal date + amount, 1-click cancel reassurance, and `describePlanScope()` accuracy—held back by **hardcoded `"trial period is ending soon"` even for non-trial renewal callers**, **unformatted `"49.99 GBP"` currency string instead of `£49.99`**, **CTA linking directly to `/dashboard` (which 401/renders `/login` when unauthenticated)** instead of `/login?email=...`, **`#94a3b8` footer contrast failure (`2.56:1`)**, and missing email `<table>`/dark-mode wrapper.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B**
  - **Pillar B (Content & UX Writing)**: **B-**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **B-**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B-**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **B-**
- **Protected Registry IDs**: `CRM-07` (`trial_will_end` Stripe webhook).

---

## Email Client & Technical Audit
- **WCAG 2.2 AA Contrast**:
  - Primary CTA `"Manage Subscription →"` (`449`): `#ffffff` on `#0d6847` = **`6.80:1`** (**PASS**).
  - Footer (`451`): `#94a3b8` on `#ffffff` = **`2.56:1`** (**FAIL** — change to `#475569` `7.58:1`).
- **Rendering**: Single `<div>` (`440`) without `<table>` container or `<meta name="color-scheme" content="light dark">`. Missing hidden preheader.
- **Currency Formatting (`423`)**: Formats `${(opts.amountCents / 100).toFixed(2)} ${currency.toUpperCase()}` (`"49.99 GBP"`) instead of symbol-formatted currency (`£49.99` / `$64.99`).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Passes** — cites `7-Day Quarantine Rollback` (`432, 446`) and exact device/seat scope (`5-device`, `1-device`, `10-seat`), plus honest 1-click cancellation link (anti-dark-pattern compliance for UK DMCC / FTC / card-scheme trial rules).
- **Terminology Drift**: Uses `"7-Day Quarantine Rollback"` (`432, 446`) whereas website pages use `"7-Day Undo Quarantine"`.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Subject and first sentence show plan + exact renewal date + amount |
| 2 | Write for Scannability | **Pass** | 2 short paragraphs + 1 clear button |
| 3 | Plain, Everyday Language | **Needs Work** | `"trial period is ending soon"` (`430, 443`) is hardcoded even if called for a non-trial renewal; `"49.99 GBP"` is robotic |
| 4 | Action-Oriented Labels | **Pass** | `"Manage Subscription →"` |
| 5 | Focus on User Outcomes | **Pass** | Reassures zero action needed to keep protection |
| 6 | Progressive Disclosure | **Pass** | Concise |
| 7 | Helpful Microcopy at Friction | **Needs Work** | CTA links to `/dashboard` (`449`) with no `?email=` prefill; unauthenticated users land on `/dashboard` -> `401` -> `/login` shell without their email prefilled! |
| 8 | Voice Consistent, Tone Fits Context | **Needs Work** | Says `"7-Day Quarantine Rollback"` (`446`) vs `"7-Day Undo Quarantine"` elsewhere; footer omits full `"© 2026 Benjamin Cook t/a SWEEPR Cleaner"` legal line in textBody (`436`) |
| 9 | Write Conversationally | **Pass** | Calm, transparent, zero scareware |
| 10 | Eliminate Redundancy | **Pass** | Concise |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: Clean `#ffffff` card, `#0d6847` high-contrast button, zero emojis.
- **Defects**: `#94a3b8` footer fails contrast (`2.56:1`); missing brand header mark (`S` logo) used in `email-otp-login` / `email-activated` / `email-a3-download-recovery`.

### What to Delete / Cut
1. **Low-contrast `#94a3b8` footer (`email.ts:451`)**: Cut `#94a3b8` -> `#475569`.
2. **Unformatted `49.99 GBP` suffix (`email.ts:423`)**: Format via `Intl.NumberFormat('en-GB', { style: 'currency', currency })` (e.g., `£49.99`).

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Fogg Behavior Model / Friction (`Needs Work`)**: Linking `"Manage Subscription"` to `/dashboard` (`449`) instead of `/login?email=${encodeURIComponent(recipient)}` forces users clicking from email into an empty `/login` form (`viewport-inspection.md` §4 confirms `/dashboard` unauthenticated triggers a `401` API error and renders `/login`).
- **Consistency (`Needs Work`)**: Lacks the brand header mark present on `email-otp-login` and `email-activated`.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DMCC / Trial Compliance**: Very strong trust signal — proactively notifies before `trial_will_end` with exact date, amount, and 1-click portal management.
- **Overlap Check**: Distinct from `email-a6-renewal-recap` (which handles T-7d **annual** value recap with telemetry GB), though `sendRenewalReminderEmail` should ensure `planScope` handles `lifetime` safely (never triggered for lifetime, good).

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Body copy (`server/src/email.ts:443, 446`) | `Hi ${safeName}, your SWEEPR Cleaner ${safePlan} trial period is ending soon. Your subscription is scheduled to renew on ${renewalDateStr} for ${amountText}. No action is needed to keep your ${planScope.compoundLabel} license and 7-Day Quarantine Rollback active.` | `Hi ${safeName}, your SWEEPR Cleaner ${safePlan} ${isTrial ? `trial ends on <strong>${escapeHtml(renewalDateStr)}</strong>` : `subscription renews on <strong>${escapeHtml(renewalDateStr)}</strong>`}. Your subscription will renew automatically${formattedAmount ? ` for <strong>${escapeHtml(formattedAmount)}</strong>` : ""} unless you cancel before then. No action is needed to keep your ${escapeHtml(planScope.compoundLabel)} coverage and 7-Day Undo Quarantine active.` | Branched copy on isTrial for non-trial renewals, formatted currency, and unified 7-Day Undo Quarantine. | None (`CRM-07` preserved) |
| Portal URL (`server/src/email.ts:433, 449`) | `https://sweeprcleaner.com/dashboard` | `https://sweeprcleaner.com/login?email=${encodeURIComponent(recipient)}&next=/dashboard` | Pre-filled ?email= via /login?email=...&next=/dashboard to prevent unauthenticated 401 portal friction. | None |

---

## Concrete Remediation Items
1. **`[P1]` Fix `#94a3b8` footer contrast (`2.56:1` -> `#475569` `7.58:1`) at `server/src/email.ts:451` and format currency with `Intl.NumberFormat` (`423`)** — *Principle: WCAG 2.2 AA & Plain Language* — Effort: `10 min` | Impact: `Medium`.
2. **`[P1]` Update `/dashboard` link (`433, 449`) to `/login?email=${encodeURIComponent(recipient)}` (or ensure `/dashboard` pre-populates email) and unify `"7-Day Undo Quarantine"` terminology (`432, 446`)** — *Principle: Reducing Auth Friction / Consistency* — Effort: `10 min` | Impact: `Medium`.
