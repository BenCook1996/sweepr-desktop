# Page Audit: `email-a3-download-recovery` (`email://a3-download-recovery`)

## Header Metadata
- **Slug**: `email-a3-download-recovery`
- **URL / Trigger**: `email://a3-download-recovery` (`sendDownloadRecoveryEmail()` triggered by A3 T+2h sweep in `server/src/download-recovery.ts:785` when `installer_downloaded` has no `first_launch` and email is known from `/api/lead` or `/api/download-recovery/bind-email`)
- **Source File & Line Range**: `server/src/download-recovery.ts:109-177`
- **Layout System**: Inline HTML `<div>` Card + Plain Text (`dispatchTransactionalCustomerEmail`)
- **Strict Page Grade**: **B** (One of the strongest emails in the codebase—front-loads the exact 2-step SmartScreen fix (`More info -> Run anyway`), verifies SSL.com IV Authenticode (`CN=Benjamin Cook`), embeds the live `SWEEPR_WINDOWS_EXE_SHA256`, and uses `#0d6847` (`6.80:1`) CTA contrast—held back by **`#94a3b8` footer contrast failure (`2.56:1` at `165`)**, **secondary `#059669` link contrast failure (`3.77:1` at `163`)**, **HTML omitting `CN=Benjamin Cook` SSL.com publisher context present in `textBody` (`128`)**, **inaccurate `"started checkout"` footer wording (`166`)**, and no opt-out/dark-mode wrapper.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **A-**
  - **Pillar B (Content & UX Writing)**: **B+**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **B-**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B+**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **B**
- **Protected Registry IDs**: `CRM-04`, `CRM-06` (`a3_recovery` lifecycle loop + `attribution_id` propagation).

---

## Email Client & Technical Audit
- **WCAG 2.2 AA Contrast**:
  - `"S"` badge (`145`) & Primary CTA `"Re-Download SWEEPRCleaner.exe"` (`160`): `#ffffff` on `#0d6847` = **`6.80:1`** (**PASS**).
  - Secondary link (`163`): `#059669` on `#ffffff` = **`3.77:1`** (**FAIL** for `13px` normal text; change to `#0d6847` = `6.80:1`).
  - Footer (`165`): `#94a3b8` on `#ffffff` = **`2.56:1`** (**FAIL** — change to `#475569` = `7.58:1`).
- **Rendering**: Single `<div>` (`143`) without `<table>` container, `<meta name="color-scheme">`, or hidden preheader.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Strongly Passes** — explicitly explains *why* SmartScreen appears (`"v0.1.0 is a freshly compiled 6.76 MB native Rust installer, signed with an SSL.com Individual Validation (IV) Authenticode certificate for CN=Benjamin Cook"` in plain text `128`), prints the exact `SHA-256` hash (`156`), and gives exact 2-step instructions.
- **HTML Omission**: The HTML body (`146-158`) omits the SSL.com IV publisher explanation (`CN=Benjamin Cook`) that is present in `textBody` (`128`)! Adding `"Signed by Benjamin Cook (SSL.com IV Authenticode)"` to HTML boosts trust significantly.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Subject + H2 + 2-step fix right at top |
| 2 | Write for Scannability | **Pass** | Numbered 2-step box + monospace SHA-256 |
| 3 | Plain, Everyday Language | **Pass** | Clear, calm instructions |
| 4 | Action-Oriented Labels | **Pass** | `"Re-Download SWEEPRCleaner.exe"` |
| 5 | Focus on User Outcomes | **Pass** | Unblocks installation |
| 6 | Progressive Disclosure | **Pass** | Clean card |
| 7 | Helpful Microcopy at Friction | **Needs Work** | HTML omits `"Signed by SSL.com Individual Validation publisher: Benjamin Cook"` (`128` has it in plain text!) and omits link to `/trust` to verify hash independently |
| 8 | Voice Consistent, Tone Fits Context | **Needs Work** | Footer (`165`) says `"Sent once because you started checkout and downloaded SWEEPR Cleaner"` — even when email came from `/download` modal (`bind-email`) without starting checkout! |
| 9 | Write Conversationally | **Pass** | Helpful founder tone |
| 10 | Eliminate Redundancy | **Pass** | Tight |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Contrast Failures**: `#059669` link (`163`, `3.77:1`) and `#94a3b8` footer (`165`, `2.56:1`).
- **HTML Legal Identity**: Footer (`165-167`) lacks `"© 2026 Benjamin Cook t/a SWEEPR Cleaner"`.

### What to Delete / Cut
1. **Low-contrast `#059669` & `#94a3b8` colors (`download-recovery.ts:163, 165`)**: Replace with `#0d6847` (`6.80:1`) and `#475569` (`7.58:1`).
2. **Inaccurate `"because you started checkout"` assumption (`download-recovery.ts:166`)**: Replace with `"Sent once because you requested or downloaded SWEEPR Cleaner."`

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Information Scent / Trust (`Needs Work`)**: HTML omits `CN=Benjamin Cook` SSL.com publisher name and link to `https://sweeprcleaner.com/trust` (where VirusTotal / cert thumbprint live).

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **A3 Activation Loop (`CRM-06`)**: Directly addresses the #1 TTV leak (`SmartScreen install drop-off`).
- **PECR / Privacy Check**: Ensuring accurate footer copy (`166`) and an opt-out/unsubscribe link reduces spam-complaint risk.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| HTML footer (`server/src/download-recovery.ts:165-167`) | `Sent once because you started checkout and downloaded SWEEPR Cleaner. Need help? Reply directly to this email.` | `&copy; 2026 Benjamin Cook t/a SWEEPR Cleaner &bull; Sent once after your SWEEPR download. Verify checksums at <a href="https://sweeprcleaner.com/trust" style="color:#0d6847;">sweeprcleaner.com/trust</a> or reply for help.` | Fixed inaccurate started checkout footer and added Benjamin Cook t/a SWEEPR Cleaner and /trust. | None (`CRM-06` preserved) |
| SmartScreen box (`server/src/download-recovery.ts:150`) | `2-Step Windows SmartScreen Fix:` | `2-Step Windows SmartScreen Fix (SSL.com Signed: Benjamin Cook):` | Surfaced SSL.com Signed: Benjamin Cook inside the HTML SmartScreen box. | None |

---

## Concrete Remediation Items
1. **`[P0]` Fix WCAG AA contrast on secondary link (`#059669` -> `#0d6847`, `163`) and footer (`#94a3b8` -> `#475569`, `165`) in `server/src/download-recovery.ts`** — *Principle: WCAG 2.2 AA Contrast* — Effort: `5 min` | Impact: `High`.
2. **`[P1]` Surface `SSL.com Signed: Benjamin Cook` + `/trust` link in the HTML box (`150-157`) and fix inaccurate `"started checkout"` footer wording (`166`)** — *Principle: Anti-Scareware Proof / Accuracy* — Effort: `5 min` | Impact: `Medium`.
