# Page Audit: `email-a10-scan-abandonment` (`email://a10-scan-abandonment`)

## Header Metadata
- **Slug**: `email-a10-scan-abandonment`
- **URL / Trigger**: `email://a10-scan-abandonment` (`evaluateHighIntentScanAndCheckoutAbandonment()` in `server/src/download-recovery.ts:1073-1127`; triggered on `scan >= 500 MB` or checkout abandonment without active entitlement, 14-day idempotency guard)
- **Source File & Line Range**: `server/src/download-recovery.ts:1060-1127`
- **Layout System**: Inline HTML `<div>` Card + Plain Text (`dispatchTransactionalCustomerEmail`)
- **Strict Page Grade**: **C-** (Respects zero-telemetry honesty when `reclaimableGb === 0` via `hasMeasuredScanBytes` qualitative fallback (`1073`), uses `#0d6847` (`6.80:1`) CTA contrast and `#64748b` (`4.76:1`) subtext—but contains **stale `14-day` money-back guarantee copy in BOTH `textBody` (`1088`) and `htmlBody` (`1117`)**, **advertises `(20% Off)` in the subject (`1076-1077`) while completely omitting `SCAN5GB20` and the 20% discount from the body and CTA button**, claims `"100% safe to remove"` (`1103`), and lacks an unsubscribe/opt-out link + legal footer.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B-**
  - **Pillar B (Content & UX Writing)**: **C**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **B-**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C+**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C-**
- **Protected Registry IDs**: `CRM-04`, `CRM-06` (`a10_conversion_recovery` + `SCAN5GB20` coupon).

---

## Email Client & Technical Audit
- **WCAG 2.2 AA Contrast**:
  - Primary CTA (`1108`): `#ffffff` on `#0d6847` = **`6.80:1`** (**PASS**).
  - Bottom note (`1116`): `#64748b` on `#ffffff` = **`4.76:1`** (**PASS**).
- **Missing Technical Shell**: No `<table>` layout container, no `<meta name="color-scheme" content="light dark">`, no hidden preheader, and zero legal/unsubscribe footer (marketing recovery email!).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Strengths**: Cleanly splits `hasMeasuredScanBytes` (`reclaimableGb > 0`) vs qualitative fallback (`1073, 1081-1083, 1096-1105`) — zero fabricated GB!
- **Overclaim (`1103`)**: Claims detected items `"are 100% safe to remove"` — safer anti-scareware phrasing is `"ready to clean safely with 7-Day Undo Quarantine"`.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Subject and H2 lead with exact GB found (`hasMeasuredScanBytes`) |
| 2 | Write for Scannability | **Pass** | Clean single-column card |
| 3 | Plain, Everyday Language | **Pass** | Clear and direct |
| 4 | Action-Oriented Labels | **Needs Work** | CTA (`1111-1112`) omits the `20% Off` (`SCAN5GB20`) promise made in the subject (`1076-1077`)! |
| 5 | Focus on User Outcomes | **Pass** | Highlights reclaiming GB + 7-Day Quarantine |
| 6 | Progressive Disclosure | **Pass** | Concise |
| 7 | Helpful Microcopy at Friction | **Fail** | Subject promises `(20% Off)` (`1076-1077`), yet neither `textBody` (`1078-1089`) nor `htmlBody` (`1091-1119`) ever mentions code `SCAN5GB20` or the 20% discount! |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | `download-recovery.ts:1088` (`"14-day no-questions-asked money-back guarantee"`) and `1117` (`"14-Day Money-Back Guarantee"`) contradict `refund.html` 30-day policy |
| 9 | Write Conversationally | **Pass** | Good recovery tone |
| 10 | Eliminate Redundancy | **Pass** | Concise |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Strengths**: Clean `#ffffff` card, high-contrast `#0d6847` button, zero emojis.
- **Defects**: Missing brand logo mark (`S` badge used in `email-activated`/`email-a3-download-recovery`), missing footer with `© 2026 Benjamin Cook t/a SWEEPR Cleaner` and unsubscribe link.

### What to Delete / Cut
1. **Stale `14-day` guarantee (`download-recovery.ts:1088, 1117`)**: Cut `"14-day no-questions-asked money-back guarantee"` and `"14-Day Money-Back Guarantee"`; replace with `"30-Day Money-Back Guarantee (14 days on Monthly)"`.
2. **Absolute `"100% safe to remove"` phrasing (`1103`)**: Cut `"100%"` -> `"ready to clear safely"`.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Information Scent (`Fail`)**: Subject promises `(20% Off)` (`1076-1077`), but the email body and CTA never mention `SCAN5GB20` or `20% off`, breaking scent between inbox subject and body!
- **Cognitive Bias / Trust (`Needs Work`)**: Missing unsubscribe link on a promotional recovery email (`SCAN5GB20` 20% offer) triggered after `/api/lead` email blur capture.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DISC-01**: Stale `14-day` copy at `1088` and `1117` directly contradicts `refund.html` and `order.html`.
- **PECR / Privacy (`CRM-04`)**: Because `/api/lead` captures email on `#email` blur (`order.html:3588`) before consent checkboxes, sending promotional `SCAN5GB20` emails without an explicit unsubscribe link poses a UK PECR compliance risk.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Guarantee text (`server/src/download-recovery.ts:1088, 1117`) | `Every Annual Pro licence is backed by our 14-day no-questions-asked money-back guarantee.` / `Protected by our 7-Day Undo Quarantine & 14-Day Money-Back Guarantee.` | `Annual Pro is backed by our 30-day money-back guarantee (14 days on Monthly) and 7-Day Undo Quarantine.` / `Protected by 7-Day Undo Quarantine &amp; 30-Day Guarantee (14-Day Monthly).` | Fixed stale 14-day guarantee copy in both textBody and htmlBody per DISC-01. | None (`CRM-06`) |
| Body + CTA with `SCAN5GB20` (`server/src/download-recovery.ts:1103, 1108-1114`) | `...that are 100% safe to remove.` / `Reclaim ${reclaimableGb} GB in 1 Click (5-Device Pro) →` | `${hasMeasuredScanBytes ? `Your recent SWEEPR Cleaner scan identified <strong>${reclaimableGb} GB</strong> of orphaned caches, shader files, and updater leftovers ready to clear safely with code <strong>SCAN5GB20</strong> (20% off).` : `Complete your SWEEPR Cleaner Pro upgrade with code <strong>SCAN5GB20</strong> (20% off) to clear orphaned caches, shader files, and updater leftovers safely.`}` + CTA: `${hasMeasuredScanBytes ? `Claim 20% Off &amp; Reclaim ${reclaimableGb} GB (Code: SCAN5GB20) &rarr;` : `Claim 20% Off Deep Cache Clean (Code: SCAN5GB20) &rarr;`}` | Branched CTA copy on hasMeasuredScanBytes to prevent 0 GB output, surfaced SCAN5GB20, and removed 100% overclaim. | None |

---

## Concrete Remediation Items
1. **`[P0]` Fix stale `14-day` guarantee copy at `server/src/download-recovery.ts:1088, 1117`** — *Principle: DISC-01 Consistency* — Effort: `5 min` | Impact: `High`.
2. **`[P1]` Surface coupon `SCAN5GB20` (`20% Off`) explicitly in `textBody`, `htmlBody`, and CTA button (`1085-1115`) to match the subject line** — *Principle: Information Scent* — Effort: `5 min` | Impact: `High`.
3. **`[P1]` Add legal footer (`© 2026 Benjamin Cook t/a SWEEPR Cleaner`), `/support`, and opt-out/unsubscribe instructions (`1119`)** — *Principle: PECR Compliance & Trust* — Effort: `10 min` | Impact: `High`.
