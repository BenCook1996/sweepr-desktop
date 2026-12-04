# Page Audit: `email-download-backup-welcome` (`email://download-backup-welcome`)

## Header Metadata
- **Slug**: `email-download-backup-welcome`
- **URL / Trigger**: `email://download-backup-welcome` (`POST /api/download-recovery/bind-email` when `send_desktop_link`, `include_welcome_coupon`, or mobile `ios`/`android` in `server/src/app.ts:9121-9159`)
- **Source File & Line Range**: `server/src/app.ts:9121-9159`
- **Layout System**: Inline HTML `<div>` Card + Plain Text (`dispatchTransactionalCustomerEmail`)
- **Strict Page Grade**: **B-** (High-utility cross-device bridge from mobile/post-download modal to desktop installer + `WELCOME20` + Windows SHA-256 + `#0d6847` primary CTA (`6.80:1`)—held back by **missing footer/legal identity/support/unsubscribe links**, **raw emojis (`💻`, `🍏`, `🎁`)**, **incomplete Mac SHA-256** (shows Windows SHA-256 only even for Mac downloaders), and **unwrapped `<div>` layout without dark-mode hints**.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B+**
  - **Pillar B (Content & UX Writing)**: **B**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C+**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **B-**
- **Protected Registry IDs**: `CRM-06` (`/api/download-recovery/bind-email`, `WELCOME20`, `attribution_id`).

---

## Email Client & Technical Audit
- **WCAG 2.2 AA Contrast**:
  - Primary CTA `"Download for Windows 10 & 11 (.exe)"` (`9146`): `#ffffff` on `#0d6847` = **`6.80:1`** (**PASS**).
  - Secondary Mac CTA (`9147`): `#111613` on `#f4f5f3` = `16.4:1` (**PASS**).
  - Coupon link (`9155`): `#0d6847` on `#eaf5ef` = `5.8:1` (**PASS**).
- **Missing Footer & Preheader**: Template ends abruptly after the `WELCOME20` box (`9157`) with **zero footer**, zero `© 2026 Benjamin Cook t/a SWEEPR Cleaner`, zero `/support` link, and zero unsubscribe/preference notice.
- **No `table` wrapper or `color-scheme` meta**.

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Passes** — embeds verified Windows `SHA-256` (`getInstallerMeta("windows").sha256`), SSL.com publisher name (`Benjamin Cook`), and 2-step SmartScreen tip.
- **Asymmetry**: Includes Windows SHA-256 (`9134, 9150`) but omits Mac DMG SHA-256 (`getInstallerMeta("mac").sha256`) right below the Mac download button (`9147`).

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Backup links & WELCOME20 in subject + top |
| 2 | Write for Scannability | **Pass** | Clear stacked buttons + SmartScreen box |
| 3 | Plain, Everyday Language | **Pass** | Concise and direct |
| 4 | Action-Oriented Labels | **Needs Work** | Uses raw emojis `💻`, `🍏`, `🎁` (`9146, 9147, 9154`) which render inconsistently across Windows/Outlook/Android clients |
| 5 | Focus on User Outcomes | **Pass** | Solves mobile-to-PC handoff cleanly |
| 6 | Progressive Disclosure | **Pass** | Clean hierarchy |
| 7 | Helpful Microcopy at Friction | **Needs Work** | Gives Windows SmartScreen tip, but gives no macOS Gatekeeper tip next to the `.dmg` link (`9147`) and no support/trust link if blocked |
| 8 | Voice Consistent, Tone Fits Context | **Needs Work** | Missing footer signature (`Benjamin Cook t/a SWEEPR Cleaner`) in both `textBody` (`9141`) and `htmlBody` (`9157`) |
| 9 | Write Conversationally | **Pass** | Direct and helpful |
| 10 | Eliminate Redundancy | **Pass** | Tight |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Visual Hygiene**: Remove `💻`, `🍏`, `🎁` emojis (`9146, 9147, 9154`) to match the clean non-emoji Editorial aesthetic, and add a standard footer with `#475569` muted text.

### What to Delete / Cut
1. **Raw emojis `💻`, `🍏`, `🎁` (`app.ts:9146, 9147, 9154`)**: Cut emojis from button labels & coupon header.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Peak-End Rule / Trust (`Needs Work`)**: Ending abruptly at the `WELCOME20` promo box with no founder signature, legal entity, or `/support` link feels slightly abrupt for a security utility email.
- **Cross-OS Parity (`Needs Work`)**: Mac link (`9147`) lacks Mac `.dmg` SHA-256 and Gatekeeper tip.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Mobile-to-Desktop Journey (`R3` Journey #3)**: Crucial bridge email for mobile `/download` visitors sending the link to their PC/Mac. Including `WELCOME20` + `attribution_id` preserves cross-device attribution (`CRM-01` / `CRM-06`).
- **CAN-SPAM / UK PECR**: Adding a clean footer (`© 2026 Benjamin Cook t/a SWEEPR Cleaner • Reply or visit sweeprcleaner.com/support`) improves deliverability and trust.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Download buttons (`server/src/app.ts:9146-9147`) | `💻 Download for Windows 10 & 11 (.exe)` / `🍏 Download for Mac (.dmg)` | `Download for Windows 10 &amp; 11 (.exe)` / `Download for Mac (.dmg)` | Stripped laptop and apple emojis cleanly from download buttons. | None |
| Missing footer (`server/src/app.ts:9157`) | `(Omitted: no legal footer or /trust link)` | `<div style="border-top:1px solid #e2e8f0;padding-top:16px;font-size:12px;color:#475569;text-align:center;">&copy; 2026 Benjamin Cook t/a SWEEPR Cleaner &bull; Verify hashes at <a href="https://sweeprcleaner.com/trust" style="color:#0d6847;">sweeprcleaner.com/trust</a> &bull; Need help? Reply or visit <a href="https://sweeprcleaner.com/support" style="color:#0d6847;">sweeprcleaner.com/support</a></div>` | Added canonical legal footer with /trust and /support links. | None |

---

## Concrete Remediation Items
1. **`[P1]` Strip emojis (`💻`, `🍏`, `🎁`) and add branded footer (`© 2026 Benjamin Cook t/a SWEEPR Cleaner` + `/trust` + `/support`) in `server/src/app.ts:9141-9157`** — *Principle: Trust / Visual Polish* — Effort: `10 min` | Impact: `Medium`.
2. **`[P2]` Include `getInstallerMeta("mac").sha256` alongside Windows SHA-256 (`9134, 9150`)** — *Principle: Cross-OS Parity & Proof* — Effort: `5 min` | Impact: `Low`.
