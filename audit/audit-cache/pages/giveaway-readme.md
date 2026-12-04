# Page Audit: `/giveaway/readme.txt` (`giveaway-readme`)

## Header Metadata
- **Slug:** `giveaway-readme`
- **URL:** `/giveaway/readme.txt`
- **Source File & Line Range:** `server/src/giveaway.ts:597-636` (`buildGiveawayReadmeTxt`, mounted at `server/src/app.ts:3394-3399`)
- **Layout System:** Plain Text (`text/plain; charset=utf-8`, CRLF `\r\n`, `2,006 bytes`)
- **Strict Page Grade:** **B-**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **A-** (Includes genuine `SSL.com Authenticode — SHA-256: FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A` checksum, real activation steps, and clear `GOTD50` coupon).
  - **Pillar B (Content Quality & UX Writing):** **B-** (Clear numbered steps and Option A vs Option B, but **Option A vs Option B ordering/requirement ambiguity** and inconsistent publisher legal name).
  - **Pillar C (Visual Design & Signal-to-Noise):** **B** (Clean 70-char ASCII divider formatting, Windows CRLF line endings for Notepad compatibility, though cross-promo links at bottom add mild noise).
  - **Pillar D (34 UX Laws):** **C+** (Violates Error Prevention: Option A claims users can click `'Send Code'` and enter `GOTD-2026-SWEEPR`, omitting that `/giveaway` sets the `activation:${email}` OTP hash and omits Windows SmartScreen 2-step guidance!).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **B-** (Strong SHA-256 & `no-store` cache control; misses legal entity `Benjamin Cook t/a SWEEPR Cleaner`, misses SmartScreen `More info -> Run anyway` note, misses support email `support@sweeprcleaner.com`, and misses `X-Robots-Tag: noindex`).
- **Protected Registry IDs Touched / Applicable:** `SEO-08` (legal operator alignment), `CRM-07` (`/giveaway` + `GOTD50`).

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

*Plain-text asset (`staticChecks["/giveaway/readme.txt"]` in `viewport-data.json`):*
- **HTTP Status:** `200`
- **Content-Type:** `text/plain; charset=utf-8`
- **Cache-Control:** `no-store` (`app.ts:3397`)
- **Size:** `2,006 bytes`
- **X-Robots-Tag:** *(none set at `app.ts:3394-3399`)*
- **Line Width:** Max line length `70` characters (with URLs `76–88` chars) — wraps cleanly in Windows Notepad and narrow mobile viewers.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test:** Clearly passes—names `SWEEPRCleaner.exe`, exact `SHA-256` release digest, `SSL.com Authenticode`, `GOTD-2026-SWEEPR`, and `GOTD50`.
- **Legal Entity Mismatch (`giveaway.ts:601`):** Prints `Publisher: SWEEPR (https://sweeprcleaner.com)` instead of the verified legal operator `Benjamin Cook t/a SWEEPR Cleaner` (`SEO-08`, `terms.html`, `trust.html`), which matters if users verify the SSL.com Authenticode signer (`CN=Benjamin Cook`).

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Pass** | Immediately states edition, publisher, and 24-hour window rules. |
| 2 | Write for Scannability | **Pass** | Clear ASCII headers, numbered steps, Option A / Option B blocks. |
| 3 | Plain, Everyday Language | **Pass** | Clear plain-text instructions. |
| 4 | Action-Oriented Labels | **Pass** | Imperative step verbs (`Run`, `Open`, `Enter`, `Click`, `Claim`). |
| 5 | Focus on User Outcomes | **Pass** | Clearly contrasts 1-PC 6-Month edition vs 5-Device 12-Month Pro. |
| 6 | Progressive Disclosure | **Pass** | Separates installation from upgrade and suite tools. |
| 7 | Helpful Microcopy at Friction Points | **Needs Work** | Omits Windows SmartScreen (`More info -> Run anyway`) publisher reassurance (`CN=Benjamin Cook`), omits license limits (`1 Windows PC, 6 months, non-commercial`), and omits `support@sweeprcleaner.com` / `/support` if activation fails! |
| 8 | Voice Consistent, Tone to Context | **Needs Work** | `Publisher: SWEEPR` (`line 601`) mismatches `Benjamin Cook t/a SWEEPR Cleaner` (`terms.html`, `trust.html`) and `CN=Benjamin Cook` signing cert. |
| 9 | Write Conversationally | **Pass** | Direct and friendly. |
| 10 | Eliminate Redundancy | **Pass** | Concise 39-line file. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Clean plain-text structure (`70`-char dividers, `\r\n` Notepad-safe CRLF line endings).
- Bottom cross-promo (`lines 631-633`) pitches `SWEEPR Deepblock` and `SWEEPR VPN` using hype phrasing (`Zero-Telemetry Ad & Tracker Shield + RAM Tamer`, `Smart-TV ACR Blocker`).

### What to Delete / Cut
- **Cut** `"Publisher: SWEEPR"` (`giveaway.ts:601`) and replace with `"Publisher: Benjamin Cook t/a SWEEPR Cleaner (https://sweeprcleaner.com)"` so it matches the Authenticode certificate (`CN=Benjamin Cook`) when users inspect `SWEEPRCleaner.exe`.
- **Trim** the external `SWEEPR Deepblock` / `SWEEPR VPN` cross-promo (`lines 631-633`) down to a single-line footer reference (optional) so support/verification details take precedence.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Error Prevention (Needs Work):**
   - `line 608-609` tells users to run `SWEEPRCleaner.exe` signed with SSL.com Authenticode without warning about Windows SmartScreen (`Click More info -> Run anyway`) or naming `CN=Benjamin Cook`—first-time GOTD users often abandon at SmartScreen if the readme doesn't prepare them.
   - `line 615` (`Option A`) instructs users to click `'Send Code'` inside the app and then enter `GOTD-2026-SWEEPR`, which can confuse users if `'Send Code'` sends a 6-digit email OTP while the readme tells them to enter the giveaway promo string instead!
   - Zero support email/URL (`https://sweeprcleaner.com/support`) if activation fails.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **SmartScreen & SHA-256 Trust:**
  - Properly embeds `SWEEPR_WINDOWS_EXE_SHA256` (`line 609`), matching `/release-manifest.json` and `/trust`.
  - Adding the 1-line `Get-FileHash` verification command, `CN=Benjamin Cook` signer name, SmartScreen `More info -> Run anyway` note, `1 Windows PC / 180 days` license terms, and `support@sweeprcleaner.com` completes the trust loop.
  - Note: Adding `X-Robots-Tag: noindex, nofollow` (`app.ts:3395`) prevents partner/giveaway `readme.txt` from indexing in Google over `/trust`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `giveaway.ts:601` | `Publisher: SWEEPR (https://sweeprcleaner.com)` | `Publisher: Benjamin Cook t/a SWEEPR Cleaner (https://sweeprcleaner.com)` | R1 Critic approved: aligned publisher line to canonical `Benjamin Cook t/a SWEEPR Cleaner` (`SEO-08`). | Aligns with `SEO-08` legalName |
| `giveaway.ts:608-609` | `1. Run SWEEPRCleaner.exe to install and launch SWEEPR Cleaner.` / `(Signed with SSL.com Authenticode — SHA-256: ...)` | `1. Run SWEEPRCleaner.exe (SSL.com Authenticode CN=Benjamin Cook, SHA-256: ${sha256}). If Windows SmartScreen appears: click "More info", verify Publisher "Benjamin Cook", and click "Run anyway".` | R2 Refined: replaced ellipsis placeholder with exact `${sha256}` variable for drop-in accuracy. | None |
| `giveaway.ts:615-616` | `- Enter your email address and click 'Send Code'.` / `- Enter the Giveaway Activation Key: ${cfg.promo_code}` | `- Enter your email address and paste Giveaway Key: ${cfg.promo_code} (no 'Send Code' email needed unless activating via OTP).` | R1 Critic approved: clarified Giveaway Key entry vs `'Send Code'` email OTP to prevent Option A activation confusion. | None |

---

## Concrete Remediation Items

- **[P1] Align legal publisher (`Benjamin Cook t/a SWEEPR Cleaner`), add SmartScreen 2-step note, license terms (`1 Windows PC, 6 months`), and `/support` link (`server/src/giveaway.ts:598-635`):**
  - *Principle:* Pillar A Authenticode Trust, Pillar D Error Prevention & Pillar E Support Handoff.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Update `buildGiveawayReadmeTxt` lines `601`, `608-617`, and add `Support: https://sweeprcleaner.com/support | support@sweeprcleaner.com`.
- **[P2] Add `X-Robots-Tag: noindex, nofollow` on `/giveaway/readme.txt` (`server/src/app.ts:3394-3399`):**
  - *Principle:* Pillar E SEO Hygiene.
  - *Effort / Impact:* Low / Low.
  - *Exact Fix:* Add `c.header("X-Robots-Tag", "noindex, nofollow");` inside `app.get("/giveaway/readme.txt")`.
