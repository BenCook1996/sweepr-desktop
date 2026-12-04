# Page Audit: `email-otp-login` (`email://otp-login`)

## Header Metadata
- **Slug**: `email-otp-login`
- **URL / Trigger**: `email://otp-login` (`sendSubscriptionEmail(to, "otp", code)` called from `/api/portal-login` `app.ts:5403`, `/api/portal/request-email-change` `app.ts:6021`, `/v1/account/send-otp` `app.ts:7638`, and `/api/auth/request-otp` `app.ts:4335`)
- **Source File & Line Range**: `server/src/email.ts:258-349, 397-403`
- **Layout System**: Inline HTML `<div>` Card + Plain Text (`dispatchEmail` via Resend -> SendGrid -> Gmail SMTP)
- **Strict Page Grade**: **C** (Clear 6-digit OTP hierarchy, 15-minute expiry warning, and safe-ignore notice—undermined by **WCAG AA contrast failures** on `#ffffff` on `#10b981` badge (`2.54:1`) and `#94a3b8` footer (`2.56:1`), **`36px` + `8px` letter-spacing OTP box risk on narrow mobile clients**, missing `Benjamin Cook t/a SWEEPR Cleaner` legal identity & `/support` link in HTML footer, and zero dark-mode email CSS (`color-scheme`).)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B-**
  - **Pillar B (Content & UX Writing)**: **B**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B-**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C**
- **Protected Registry IDs**: `CRM-07` (OTP auth flows `/login`, `/pair`, `/delete-account`, desktop/mobile auth).

---

## Email Client & Technical Audit
- **Client Compatibility**: Uses a single `<div style="max-width: 520px; ...">` wrapper (`email.ts:334`) with no full HTML document shell (`<!doctype html>`, `<meta name="color-scheme" content="light dark">`, or `<table>` layout fallback for Outlook Desktop Word engine). Dark-mode clients (Apple Mail, Gmail iOS/Android) invert `#ffffff` / `#f8fafc` unpredictably without `color-scheme` hints.
- **WCAG 2.2 AA Contrast**:
  - Logo `"S"` badge (`336`): `#ffffff` on `#10b981` = **`2.54:1`** (**FAIL** — needs `4.5:1`, e.g., `#0d6847` = `6.80:1`).
  - Footer text (`346`): `#94a3b8` on `#ffffff` = **`2.56:1`** (**FAIL** — use `#475569` = `7.58:1` or `#64748b` = `4.76:1`).
  - OTP code (`341`): `#059669` on `#f8fafc` = `3.60:1` (passes `>=3.0:1` large bold text, fails `4.5:1` if scaled down; `#0d6847` yields `6.5:1`).
- **Preheader**: Missing hidden email preheader (`display:none;max-height:0`) — inbox clients show raw greeting/title.
- **Test/Log Hygiene (`304`)**: Correctly redacts OTP in non-prod logs unless `LOG_OTP_CODES=1` and suppresses body logs in `NODE_ENV=production` (`300`).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Needs Work** — HTML footer (`347`) says `"© SWEEPR Cleaner Desktop • Fast, private, intelligent PC cleaner"` — generic tagline (`"intelligent"`) that omits `2026 Benjamin Cook t/a SWEEPR Cleaner` and uses `"Desktop"` even when triggered from `/pair`, `/delete-account`, or iOS/Android apps!
- **Copy Alignment**: Plain text (`292`) mentions `Benjamin Cook (SWEEPR Cleaner)` while HTML (`347`) omits founder name and `/support` link.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Code is immediately visible above the fold |
| 2 | Write for Scannability | **Pass** | Single centered code box + 2 short lines |
| 3 | Plain, Everyday Language | **Pass** | `"one-time passcode"` / `"login code"` is clear |
| 4 | Action-Oriented Labels | **Needs Work** | No direct link back to `/login` or `/support` if the user closed the browser tab |
| 5 | Focus on User Outcomes | **Pass** | Clear sign-in instruction |
| 6 | Progressive Disclosure | **Pass** | Minimal distraction |
| 7 | Helpful Microcopy at Friction | **Needs Work** | Does not mention what to do if the user initiated an **email change** (`/api/portal/request-email-change` at `app.ts:6021` reuses this same `"login code"` template!) |
| 8 | Voice Consistent, Tone Fits Context | **Needs Work** | Footer (`347`) says `"SWEEPR Cleaner Desktop • Fast, private, intelligent PC cleaner"`, inconsistent with `"Benjamin Cook t/a SWEEPR Cleaner"` |
| 9 | Write Conversationally | **Pass** | Direct and calm |
| 10 | Eliminate Redundancy | **Pass** | Concise |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Contrast Failures**: `#ffffff` on `#10b981` (`2.54:1`) and `#94a3b8` on `#ffffff` (`2.56:1`).
- **Narrow Screen Spacing**: `36px` + `letter-spacing: 8px` (`341`) on `320px` email viewports tightens margins; `font-size: 30px; letter-spacing: 6px;` is safer.

### What to Delete / Cut
1. **Generic `"Desktop • Fast, private, intelligent PC cleaner"` tagline (`email.ts:347`)**: Cut `"Desktop • Fast, private, intelligent PC cleaner"` and replace with `"© 2026 Benjamin Cook t/a SWEEPR Cleaner • Need help? sweeprcleaner.com/support"`.
2. **Low-contrast `#10b981` & `#94a3b8` hex colors (`email.ts:336, 341, 346`)**: Cut `#10b981` -> `#0d6847` (`6.80:1`) and `#94a3b8` -> `#475569` (`7.58:1`).

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Mental Model (`Needs Work`)**: When triggered by `/api/portal/request-email-change` (`app.ts:6021`), the email still says `"Use the 6-digit code below to securely sign in"` (`338`) instead of supporting verification/email-change context.
- **Error Prevention (`Needs Work`)**: Missing a `"Didn't request this? Contact support"` link in HTML (`344` only says `"safely ignore"` without a support link).

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Auth & Lifecycle**: Used across web `/login`, `/pair`, `/delete-account`, desktop, and mobile apps (`CRM-07`). Solid 15-minute expiry and test-domain suppression (`shouldSkipLiveEmail`).
- **Consistency**: Standardize brand emerald to `#0d6847` across all transactional emails (currently `email.ts` splits between `#10b981` on OTP/Activated and `#0d6847` on Renewal/A3/A10/A13/A14/A6).

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| HTML Footer (`server/src/email.ts:346-348`) | `&copy; SWEEPR Cleaner Desktop &bull; Fast, private, intelligent PC cleaner` | `&copy; 2026 Benjamin Cook t/a SWEEPR Cleaner &bull; Need help? <a href="https://sweeprcleaner.com/support" style="color:#475569;">sweeprcleaner.com/support</a>` | Added legal operator Benjamin Cook t/a SWEEPR Cleaner and /support link, replacing generic tagline. | None |
| Subtitle (`server/src/email.ts:338`) | `Use the 6-digit code below to securely sign in to your SWEEPR Cleaner account.` | `Enter this 6-digit verification code to confirm your SWEEPR Cleaner sign-in or account change.` | Updated subtitle to cover both sign-in and email-change OTP verification. | None (`CRM-07` preserved) |

---

## Concrete Remediation Items
1. **`[P0]` Replace `#10b981` (`2.54:1`) with `#0d6847` (`6.80:1`) and `#94a3b8` (`2.56:1`) with `#475569` (`7.58:1`) in `server/src/email.ts:336, 341, 346`** — *Principle: WCAG 2.2 AA Contrast* — Effort: `5 min` | Impact: `High`.
2. **`[P1]` Update footer (`347`) to `© 2026 Benjamin Cook t/a SWEEPR Cleaner` + `/support` link and clarify subtitle (`338`) for email-change compatibility** — *Principle: Brand & Mental Model Consistency* — Effort: `5 min` | Impact: `Medium`.
3. **`[P2]` Wrap in table-based email shell with `<meta name="color-scheme" content="light dark">` and hidden preheader** — *Principle: Email Client Rendering & Dark Mode* — Effort: `20 min` | Impact: `Medium`.
