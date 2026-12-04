# Page Audit: `email-support-notification` (`email://support-notification`)

## Header Metadata
- **Slug**: `email-support-notification`
- **URL / Trigger**: `email://support-notification` (`sendSupportNotificationEmail()` triggered by `POST /api/support-ticket` `app.ts:8674` and `POST /v1/support` `app.ts:8829`)
- **Source File & Line Range**: `server/src/email.ts:464-536`
- **Layout System**: Minimal Inline HTML (`<div>` + `<pre>`) + Plain Text (Internal Founder/Ops Alert)
- **Strict Page Grade**: **B-** (Cleanly prevents CRLF email header injection (`479-480`), escapes all HTML (`483`), sets `reply_to` to user's email for 1-click inbox reply, and safely skips test domains—held back by **missing SendGrid HTTPS fallback (`485-535` only tries Resend -> Gmail SMTP, unlike `dispatchEmail` at `146-180`!)**, **bypassing `emailTestHook` & `lastDispatch` telemetry**, **exposing fallback personal Gmail address `cookbenjamin1996@gmail.com` in source (`477`)**, and omitting a direct CRM link or timestamp in the body.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B** (functional internal alert)
  - **Pillar B (Content & UX Writing)**: **B**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **B-**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B-**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C+** (SendGrid gap + silent failure catch)
- **Protected Registry IDs**: `CRM-07` (`POST /api/support-ticket` & `POST /v1/support`).

---

## Email Client & Technical Audit
- **Security Hygiene (`479-483`)**: Strips `[\r\n]+` from `subject` and `fromEmail` (blocks SMTP header injection), escapes `platform`, `fromEmail`, `subject`, `ticketId`, `message` via `escapeHtml()`.
- **Delivery Pipeline Gap (`485-535`)**:
  - `dispatchEmail()` (`74-228`) implements **Resend -> SendGrid -> Gmail SMTP** + `emailTestHook` + `lastDispatch` tracking.
  - `sendSupportNotificationEmail()` duplicates the HTTP fetch logic manually (`485-535`), **omitting SendGrid completely**, **ignoring `emailTestHook`**, and **silently swallowing Resend non-2xx/network errors** (`504-507`) without logging!
- **Contrast**: `#111` on `#fff` and `#111` on `#f5f5f5` `<pre>` (`483`) = `18.8:1` / `17.2:1` (**PASS**).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Internal Ops Utility**: Zero AI fluff; straightforward ticket alert.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Subject `[SWEEPR Support] <subject> (from <email>)` |
| 2 | Write for Scannability | **Pass** | Key-value header + `<pre>` message block |
| 3 | Plain, Everyday Language | **Pass** | Clear |
| 4 | Action-Oriented Labels | **Needs Work** | No direct link to `https://sweeprcleaner.com/crm` (Support & Telemetry tab) to inspect the user's account/devices/subscription state |
| 5 | Focus on User Outcomes | **Pass** | Enables direct `reply_to` |
| 6 | Progressive Disclosure | **Pass** | Concise |
| 7 | Helpful Microcopy at Friction | **Needs Work** | Doesn't surface the sender's current plan/account ID if known |
| 8 | Voice Consistent, Tone Fits Context | **Pass** | Clean ops tone |
| 9 | Write Conversationally | **Pass** | Concise |
| 10 | Eliminate Redundancy | **Needs Work** | Re-implements Resend + Gmail SMTP transport code already implemented in `dispatchEmail()` (`111-220`) |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: Ultra-clean minimal internal formatting (`<pre style="white-space:pre-wrap">`).
- **Defects**: Missing `max-width: 600px` wrapper (`483`) — spans full viewport width on wide desktop mail clients.

### What to Delete / Cut
1. **Duplicated Resend/SMTP transport block (`email.ts:485-535`)**: Refactor to call `dispatchEmail({ to: notifyTo, replyTo: cleanFrom, ... })` so support alerts inherit SendGrid fallback, error logging, and `lastDispatch` observability!

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Self-Serve to Support Handoff (`Needs Work`)**: When a customer submits a support ticket, the founder gets `From`, `Subject`, `Ticket ID`, and `Platform`, but no direct link to `/crm` (`Support & Telemetry` tab) or `account_id` / plan status, forcing manual search in CRM before replying.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Support Handoff Gap**: If `RESEND_API_KEY` fails or only `SENDGRID_API_KEY` is configured, support alerts silently fail (`505`) instead of falling back to SendGrid via `dispatchEmail()`.
- **User Confirmation**: Note that `POST /api/support-ticket` sends this internal notification to the founder, while the end-user only gets a JSON response on `/support` (no automated `"We received your ticket #..."` confirmation email is dispatched to the customer!).

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Internal alert body (`server/src/email.ts:482-483`) | `New support message received via SWEEPR Cleaner (${opts.platform}):\n\nFrom: ${cleanFrom}\nSubject: ${cleanSubject}\nTicket ID: ${opts.ticketId}\n\nMessage:\n${opts.message}\n` | `New support message received via SWEEPR Cleaner (${opts.platform}):\n\nFrom: ${cleanFrom}\nSubject: ${cleanSubject}\nTicket ID: ${opts.ticketId}\nTimestamp (UTC): ${new Date().toISOString()}\nCRM Link: https://sweeprcleaner.com/crm\n\nMessage:\n${opts.message}\n` | Converted meta-instruction into complete internal alert copy with UTC timestamp and direct CRM link. | None (`CRM-07`) |

---

## Concrete Remediation Items
1. **`[P1]` Delegate `sendSupportNotificationEmail()` (`server/src/email.ts:485-535`) to `dispatchEmail()` (`74-228`)** — *Principle: Reliability / SendGrid Parity / Error Logging* — Effort: `10 min` | Impact: `High`. Fixes missing SendGrid fallback and silent Resend error swallowing.
2. **`[P2]` Add `max-width: 600px`, UTC timestamp, and direct `/crm` link to the alert body (`482-483`), and consider dispatching a brief customer auto-ack email with `Ticket ID`** — *Principle: Support Handoff UX* — Effort: `15 min` | Impact: `Medium`.
