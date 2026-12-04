# Page Audit: `email-giveaway-lifecycle` (`email://giveaway-lifecycle` — 4 GOTD Templates)

## Header Metadata
- **Slug**: `email-giveaway-lifecycle`
- **URL / Trigger**: `email://giveaway-lifecycle` (`runGiveawayUpgradeSweep()` T-3d `411-446`, T-14d `449-484`, T+3d `487-521`; and `triggerGiveawayDeviceLimitUpgradeEmail()` 2nd-PC limit `538-595`)
- **Source File & Line Range**: `server/src/giveaway.ts:411-595`
- **Layout System**: Minimal Inline HTML `<div>` + Plain Text (`dispatchTransactionalCustomerEmail`)
- **Strict Page Grade**: **C-** (Strong automated Giveaway-of-the-Day lifecycle funnel—T+3d multi-device upsell, T-14d expiry warning, T-3d final reminder, and event-driven 2nd-PC limit upsell with `GOTD50` 50% coupon—dragged down by **WCAG AA contrast failures (`#ffffff` on `#059669` = `3.77:1`) on ALL 4 primary CTA buttons (`428, 466, 504, 579`)**, **missing footer, legal identity, `/support`, and unsubscribe links on ALL 4 HTML templates**, **awkward nested parentheses `5 Devices (Windows, Mac, Android & iOS (Safari web companion / TestFlight beta))` (`420, 427, 458, 465, 502`)**, and **missing `50% off` price anchor** so users don't know the discounted price without clicking.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B**
  - **Pillar B (Content & UX Writing)**: **C+**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C-** (`3.77:1` button contrast across all 4 templates + zero visual structure/footer)
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **B-**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C**
- **Protected Registry IDs**: `SEO-09` (`"Safari web companion / TestFlight beta"` phrasing), `CRM-07` (`giveaway_redemptions` + `GOTD50`).

---

## Email Client & Technical Audit
- **WCAG 2.2 AA Contrast (ALL 4 Templates Fail)**:
  - `T-3d` (`428`), `T-14d` (`466`), `T+3d` (`504`), `2nd-PC Limit` (`579`): `#ffffff` text on `#059669` background = **`3.77:1`** (**FAILS** 4.5:1 AA; change `#059669` -> `#0d6847` = **`6.80:1`**!).
- **Missing Email Structure**: Bare `<div style="font-family:...;max-width:560px;margin:0 auto;padding:24px;color:#0f1f17;">` with zero border/card styling, zero brand header, zero `<table>` wrapper, zero `<meta name="color-scheme">`, zero preheader, and **zero HTML footer** on all 4 templates (whereas `textBody` ends with `— Benjamin Cook (SWEEPR Cleaner)`).
- **Pluralization Bug (`452, 456, 464`)**: `T-14d` uses hardcoded `${daysRemaining} days` (no `daysRemaining === 1 ? "" : "s"` check like `T-3d` has at `414`, though `T-14d` only fires when `3 < days <= 14`).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**: **Passes** — specifically references Giveaway of the Day 6-month 1-PC license, `GOTD50`, scheduled cleanups, and 5-device cross-platform expansion.
- **Awkward Copy Artifact (`420, 427, 458, 465, 502`)**: Repeats double-nested parentheses `"5 Devices (Windows, Mac, Android & iOS (Safari web companion / TestFlight beta))"` — even inside `<h2>` at `502` (`"Protect Up to 5 Devices Across Windows, Mac, Android & iOS (Safari web companion / TestFlight beta)"`), making the email headline read like a legal disclaimer!

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Clear expiry countdown & 50% off offer in subject + H2 |
| 2 | Write for Scannability | **Needs Work** | `502` H2 is 15 words long with nested parentheses `(Safari web companion / TestFlight beta)` |
| 3 | Plain, Everyday Language | **Pass** | Clear upgrade value prop |
| 4 | Action-Oriented Labels | **Pass** | `"Renew & Unlock 5 Devices (50% Off) →"`, `"Upgrade to 5 Devices (50% Off) →"` |
| 5 | Focus on User Outcomes | **Pass** | Protects laptop/2nd PC/phone |
| 6 | Progressive Disclosure | **Pass** | Short, focused emails |
| 7 | Helpful Microcopy at Friction | **Needs Work** | Doesn't state the actual price after 50% off (`£24.99/yr` / `$32.49/yr`) or mention the 30-day guarantee |
| 8 | Voice Consistent, Tone Fits Context | **Needs Work** | HTML omits founder sign-off (`Benjamin Cook`), `© 2026`, `/support`, and unsubscribe link on all 4 templates |
| 9 | Write Conversationally | **Pass** | Warm, helpful tone |
| 10 | Eliminate Redundancy | **Needs Work** | T-14d (`465`) and T-3d (`427`) repeat the exact same parenthetical platform disclaimer verbatim |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Contrast Failure**: `#ffffff` on `#059669` (`3.77:1`) on all 4 buttons (`428, 466, 504, 579`).
- **Bare HTML Styling**: Unlike `email-a3-download-recovery` / `email-a13-dunning` (which use bordered rounded cards + brand eyebrow label + footer), these 4 templates have no border, no eyebrow label, and no footer.

### What to Delete / Cut
1. **Low-contrast `#059669` CTA fill (`giveaway.ts:428, 466, 504, 579`)**: Replace `#059669` with `#0d6847` (`6.80:1`).
2. **Parenthetical `(Safari web companion / TestFlight beta)` inside `<h2>` (`giveaway.ts:502`)**: Move `iOS (Safari web companion / TestFlight beta)` out of the `<h2>` headline into the body `<p>` (`503`) so the headline stays crisp (`"Protect Up to 5 Devices (PC, Mac & Mobile)"`) while preserving `SEO-09` compliant wording in the body!

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Cognitive Bias / Price Anchoring (`Needs Work`)**: Saying `"50% off Annual Pro"` without showing the anchored price (e.g., `"£24.99/yr instead of £49.99/yr"` / `"50% off"`) forces the user to click to `/order` just to learn the cost.
- **Compliance / Trust (`Needs Work`)**: Four sequential promotional lifecycle emails (`T+3d`, `T-14d`, `T-3d`, `2nd-PC`) with zero unsubscribe/opt-out link or legal footer.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Expansion & Conversion Lifecycle**: Very well-engineered funnel (4 targeted triggers with SQLite timestamp guards + automatic reconciliation if user upgrades early). Adding `#0d6847` contrast, clean `<h2>`, and legal/unsubscribe footer makes all 4 production-grade.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| T+3d Headline + Body (`server/src/giveaway.ts:502-503`) | `<h2>Protect Up to 5 Devices Across Windows, Mac, Android & iOS (Safari web companion / TestFlight beta)</h2><p>Your Giveaway license covers <strong>1 Windows PC for 6 months</strong>. Need to clean a laptop, second desktop, or mobile device? Upgrade to the <strong>5-Device Annual Pro Plan</strong> for <strong>${cfg.upgrade_discount_pct}% OFF</strong> with code <code>${escapeHtml(cfg.upgrade_coupon)}</code>.</p>` | `<h2>Clean Up to 5 Devices With 50% Off SWEEPR Pro</h2><p>Your Giveaway license covers <strong>1 Windows PC for 6 months</strong>. Expand to 5 devices across Windows, Mac, Android, and iOS (Safari web companion / TestFlight beta) for <strong>${cfg.upgrade_discount_pct}% OFF</strong> half-price Annual Pro with code <code>${escapeHtml(cfg.upgrade_coupon)}</code>.</p>` | Replaced generic antivirus Protect verb with Clean + SWEEPR Pro branding while keeping Safari iOS wording in body. | Preserves `SEO-09` `"Safari web companion / TestFlight beta"` |
| Missing Footer (`giveaway.ts:429, 467, 505, 580`) | `(Omitted: zero HTML footer on all 4 GOTD templates)` | `<div style="border-top:1px solid #e2e8f0;padding-top:16px;font-size:12px;color:#475569;">&copy; 2026 Benjamin Cook t/a SWEEPR Cleaner &bull; Sent to Giveaway of the Day edition users. Need help? Reply or visit <a href="https://sweeprcleaner.com/support" style="color:#0d6847;">sweeprcleaner.com/support</a></div>` | Added canonical Benjamin Cook t/a SWEEPR Cleaner legal footer and /support link across all 4 GOTD templates. | None |

---

## Concrete Remediation Items
1. **`[P0]` Fix `#059669` -> `#0d6847` (`3.77:1` -> `6.80:1`) button contrast across all 4 templates (`server/src/giveaway.ts:428, 466, 504, 579`)** — *Principle: WCAG 2.2 AA Contrast* — Effort: `5 min` | Impact: `High`.
2. **`[P1]` Move `(Safari web companion / TestFlight beta)` from `<h2>` (`502`) to body `<p>` (`503`) and add card border + `© 2026 Benjamin Cook t/a SWEEPR Cleaner` + `/support` + unsubscribe footer to all 4 HTML templates** — *Principle: Scannability & PECR Trust* — Effort: `15 min` | Impact: `High`.
