# Page Audit: `email-activated` (`email://activated`)

## Header Metadata
- **Slug**: `email-activated`
- **URL / Trigger**: `email://activated` (`sendSubscriptionEmail(to, "activated", plan, name, activationCode, receiptInfo)` called from `stripe.ts:623, 672, 843`)
- **Source File & Line Range**: `server/src/email.ts:258-308, 350-403`
- **Layout System**: Inline HTML `<div>` Card + Plain Text (`dispatchEmail`)
- **Strict Page Grade**: **D+** (Good license key prominence, 1-click portal link, and Lifetime v1.x vs subscription distinction via `describePlanScope()`—severely hurt by **mobile layout blowout (`font-size: 36px; letter-spacing: 8px` on a ~20-char `SWEEPR-PRO-XXXX-XXXX` key at `372` overflows 390px screens!)**, **WCAG AA contrast failure (`#ffffff` on `#10b981` = `2.54:1` at `354, 386` and `#94a3b8` on `#ffffff` = `2.56:1` at `391`)**, **Windows-only download CTA (`386`) even for Mac/Mobile buyers**, **Outlook-breaking `display: flex` receipt bar (`361`)**, **missing 2-step Windows SmartScreen reassurance**, and **redundant `SWEEPR-PRO-...` placeholder beside actual key (`382`)**.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **C+**
  - **Pillar B (Content & UX Writing)**: **C**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **D**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C-**
- **Protected Registry IDs**: `CRM-05`, `CRM-07` (Stripe webhook fulfillment + `SWEEPR-PRO-*` activation key).

---

## Email Client & Technical Audit
- **CRITICAL MOBILE LAYOUT BUG (`email.ts:372`)**:
  - Line `372` renders the activation key (`SWEEPR-PRO-XXXX-XXXX`, ~19–22 chars) with `font-size: 36px; letter-spacing: 8px;` — copied from the 6-digit OTP box (`341`)! At `36px` + `8px` tracking, 20 characters require **`~600px+`**, overflowing the `560px` container and forcing horizontal scroll / truncation on mobile Gmail & Apple Mail!
- **Outlook Desktop (`display: flex` failure, `email.ts:361`)**:
  - Receipt banner uses `display: flex; justify-content: space-between; align-items: center;`, which collapses in Outlook Windows (Word rendering engine).
- **WCAG 2.2 AA Contrast**:
  - Primary CTA button `"Download SWEEPR Cleaner for Windows"` (`386`) & `"S"` badge (`354`): `#ffffff` on `#10b981` = **`2.54:1`** (**FAIL**).
  - Footer (`391`): `#94a3b8` on `#ffffff` = **`2.56:1`** (**FAIL**).
  - License key (`372`): `#059669` on `#f0fdf4` = `3.60:1` (use `#0d6847` for `6.5:1`).
- **Dark Mode**: Lacks `color-scheme` meta and Outlook VML button fallback.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Missing SmartScreen Proof (`TTV` blocker)**: First-time Windows buyers who open `SWEEPRCleaner.exe` right after buying hit Windows SmartScreen (`CN=Benjamin Cook`). Unlike `email-a3-download-recovery` and `/checkout/success`, `email-activated` **omits** the 2-step SmartScreen reassurance (`More info -> Run anyway`) and SHA-256 checksum!
- **Platform Asymmetry**: Line `386` hardcodes `"Download SWEEPR Cleaner for Windows"` even though Pro/Solo/Lifetime covers Windows, Mac, Android, and iOS (`Safari web companion / TestFlight beta`).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Plan welcome, receipt, and key sit at top |
| 2 | Write for Scannability | **Fail** | `36px` + `8px` letter-spacing key (`372`) overflows; `382` is cluttered (`your SWEEPR-PRO-... Subscription Key (SWEEPR-PRO-XXXX)`) |
| 3 | Plain, Everyday Language | **Pass** | Clear activation steps |
| 4 | Action-Oriented Labels | **Needs Work** | `386` says `"Download SWEEPR Cleaner for Windows"` — misleads Mac/Mobile buyers |
| 5 | Focus on User Outcomes | **Pass** | Shows device limit clearly via `describePlanScope()` |
| 6 | Progressive Disclosure | **Pass** | Clean 3-step `<ol>` |
| 7 | Helpful Microcopy at Friction | **Fail** | Omits Windows SmartScreen (`More info -> Run anyway`) & macOS Gatekeeper tip at the exact moment a paid buyer installs the app |
| 8 | Voice Consistent, Tone Fits Context | **Needs Work** | Plain-text body (`295`) omits `"Open Online Customer Portal"` link formatting (`389`)! |
| 9 | Write Conversationally | **Pass** | Warm onboarding tone |
| 10 | Eliminate Redundancy | **Needs Work** | `382` writes `"your SWEEPR-PRO-... Subscription Key (SWEEPR-PRO-...)"` when the key is already displayed prominently in the box right above (`372`) |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Typography**: `font-size: 36px; letter-spacing: 8px;` (`372`) was meant for 6-digit OTPs, NOT 20-char license keys. Must be `font-size: 20px; letter-spacing: 1.5px; word-break: break-all;`.
- **Color**: Replace `#10b981` (`2.54:1`) with `#0d6847` (`6.80:1`) and `#94a3b8` (`2.56:1`) with `#475569`.

### What to Delete / Cut
1. **`font-size: 36px; letter-spacing: 8px;` on license key (`email.ts:372`)**: Cut OTP sizing and replace with `font-size: 20px; letter-spacing: 1.5px; word-break: break-all;`.
2. **Redundant `SWEEPR-PRO-...` literal in step 3 (`email.ts:382`)**: Cut `your SWEEPR-PRO-... ${keyNounText} (${safeActivationCode})` -> replace with `your ${keyNounText} shown above`.
3. **Windows-only button label (`email.ts:386`)**: Cut `"for Windows"` -> `"Download SWEEPR Cleaner"`.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Time-to-Value / Error Prevention (`Fail`)**: Omitting the 2-step SmartScreen note in the #1 post-purchase email increases Day-0 install drop-off right after checkout.
- **Jakob's Law / Mobile Ergonomics (`Fail`)**: Oversized `36px` + `8px`-tracked license key overflows mobile containers (`372`), and `display: flex` (`361`) breaks Outlook alignment.
- **Mental Model (`Needs Work`)**: Mac/Mobile buyers seeing `"Download SWEEPR Cleaner for Windows"` (`386`) may think they bought a Windows-only license.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Onboarding & Activation Stage**: Critical bridge between Stripe payment and desktop app unlock. Adding SmartScreen/Gatekeeper guidance + fixing mobile key sizing directly protects Day-1 activation.
- **Plain-Text Parity (`295`)**: Add `"Customer Portal: https://sweeprcleaner.com/login?email=..."` and SmartScreen tip to plain-text version too.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Step 3 copy (`server/src/email.ts:382`) | `Enter your email (${safeRecipient}) and your SWEEPR-PRO-... ${keyNounText} (${safeActivationCode}) to unlock all Pro features immediately.` | `Enter your email (${safeRecipient}) and the ${keyNounText} above to unlock all Pro features immediately.` | Removed redundant literal SWEEPR-PRO-... key repetition in Step 3. | None |
| Primary CTA (`server/src/email.ts:386`) | `Download SWEEPR Cleaner for Windows` | `Download SWEEPR Cleaner (Windows &amp; Mac)` | Broadened CTA from Windows-only to Windows & Mac matching multi-OS licensing. | None |
| SmartScreen tip (`server/src/email.ts:383+`) | `(Omitted: no Windows SmartScreen reassurance box)` | `<p style="font-size:12.5px;color:#475569;">Windows SmartScreen note: If Windows prompts on first launch, click <strong>More info</strong> &rarr; <strong>Run anyway</strong> (signed by SSL.com publisher Benjamin Cook).</p>` | Added actionable 2-step Windows SmartScreen tip naming SSL.com publisher Benjamin Cook. | None |

---

## Concrete Remediation Items
1. **`[P0]` Fix license key typography (`font-size: 20px; letter-spacing: 1.5px; word-break: break-all;`) at `server/src/email.ts:372`** — *Principle: Mobile Layout / Scannability* — Effort: `5 min` | Impact: `Critical`.
2. **`[P0]` Fix WCAG contrast failures: `#10b981` -> `#0d6847` (`354, 386`) and `#94a3b8` -> `#475569` (`391`)** — *Principle: WCAG 2.2 AA Contrast* — Effort: `5 min` | Impact: `High`.
3. **`[P1]` Add 2-step Windows SmartScreen reassurance + change CTA label (`386`) to `"Download SWEEPR Cleaner (Windows & Mac)"` + clean up step 3 (`382`)** — *Principle: Time-to-Value / Cross-OS Parity* — Effort: `10 min` | Impact: `High`.
4. **`[P2]` Replace `display: flex` receipt bar (`361`) with email-safe `<table>` layout** — *Principle: Email Client Compatibility* — Effort: `10 min` | Impact: `Low`.
