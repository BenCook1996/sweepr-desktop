# Page Audit: `email-a6-renewal-recap` (`email://a6-renewal-recap`)

## Header Metadata
- **Slug**: `email-a6-renewal-recap`
- **URL / Trigger**: `email://a6-renewal-recap` (`processAnnualRenewalRecap()` via `runAnnualRenewalRecapSweep()` at T-7d for `annual` plans in `server/src/renewal-recap.ts:117-294`, `app.ts:9376`, `stripe.ts:931`)
- **Source File & Line Range**: `server/src/renewal-recap.ts:1-294`
- **Layout System**: Inline HTML `<div>` Card + Plain Text (`dispatchTransactionalCustomerEmail`)
- **Strict Page Grade**: **D+** (Smart active-vs-dormant segmentation, `#0d6847` button (`6.80:1`), `#64748b` text (`4.76:1`), and clear `STAY30` + `/login` management links—but undermined by a **fabricated GB fallback in `getAccountStorageRecap()` (`renewal-recap.ts:92-94`) that invents `scanCount * 3.2 + cleanCount * 6.4` GB when `totalCleanedBytes === 0` and presents it as `"You reclaimed X GB this year"` (`155, 172, 180`)!**, **misleading primary CTA linking existing Pro subscribers to `/download` (`185`) instead of `/login`**, **hardcoded `"5-Device Annual Pro"` even though `solo_annual` is 1-device**, **raw `🎉` emoji (`172`)**, and **missing legal/support footer**.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **D** (`92-94` fabricates GB from `scanCount * 3.2 + cleanCount * 6.4` when `rawGb === 0`!)
  - **Pillar B (Content & UX Writing)**: **C+**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **B-**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C-**
- **Protected Registry IDs**: `CRM-06`, `CRM-07` (`a6_renewal_recap`, `STAY30`).

---

## Email Client & Technical Audit
- **WCAG 2.2 AA Contrast**:
  - Primary CTA (`185`): `#ffffff` on `#0d6847` = **`6.80:1`** (**PASS**).
  - Secondary links (`190`): `#0d6847` on `#ffffff` = **`6.80:1`** (**PASS**); `#64748b` = **`4.76:1`** (**PASS**).
- **Missing Technical Shell**: No `<table>` layout container, no `<meta name="color-scheme">`, no hidden preheader, and zero footer (`© 2026 Benjamin Cook t/a SWEEPR Cleaner`).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **CRITICAL INTEGRITY HAZARD (`renewal-recap.ts:92-94` -> `155, 172, 180`)**:
  - When an active user (`daysSinceLastScan <= 30`) has `totalCleanedBytes === 0` (e.g., ran scans in Zero-Telemetry mode or never transmitted `cleaned_bytes`), lines `92-94` compute `Math.round((scanCount * 3.2 + cleanCount * 6.4) * 10) / 10` and inject that **invented number** into `"You Reclaimed ${recap.total_cleaned_gb} GB This Year"` (`155, 172, 180`)! This directly violates SWEEPR's anti-scareware / zero-fabricated-telemetry standard (`crm-audit-report` p1-1).
  - Dormant fallback (`98, 181`) clearly labels `~${recap.estimated_buildup_gb} GB` as `"Based on our Windows 11 telemetry benchmarks, your PC has likely accumulated ~..."` — which is honest when framed as a benchmark estimate, though `4.8 * monthsDormant` should cite the `24.6 GB` median benchmark (`/state-of-windows-storage`) rather than an arbitrary `4.8 GB/mo` multiplier.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | Subject and header state annual recap + renewal date |
| 2 | Write for Scannability | **Pass** | Clean single-column recap |
| 3 | Plain, Everyday Language | **Pass** | Clear and readable |
| 4 | Action-Oriented Labels | **Fail** | Active segment button (`186`) says `"Open SWEEPR Cleaner Pro"` (`href="/download"` `185`) — telling an existing user `"Open..."` and sending them to a web `/download` page! |
| 5 | Focus on User Outcomes | **Pass** | Connects renewal to storage health |
| 6 | Progressive Disclosure | **Pass** | Concise |
| 7 | Helpful Microcopy at Friction | **Needs Work** | `161` tells active users `"Manage your subscription..."` at `/login`, while dormant `162` omits `STAY30` in `textBody` even though `htmlBody` (`190`) includes `STAY30`! |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | `92-94` fabricates `total_cleaned_gb` when `0`; `161-162, 181` hardcode `"5-Device Annual Pro"` even if `recap.plan === "solo_annual"` (`104`)! |
| 9 | Write Conversationally | **Pass** | Warm retention tone |
| 10 | Eliminate Redundancy | **Pass** | Tight |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Emoji Tell**: Cut `🎉` (`172`).
- **Missing Footer**: Add `© 2026 Benjamin Cook t/a SWEEPR Cleaner` + `/support`.

### What to Delete / Cut
1. **Fabricated GB formula (`renewal-recap.ts:92-94`)**: Cut `isActive && (scanCount > 0 || cleanCount > 0) ? Math.round((scanCount * 3.2 + cleanCount * 6.4) * 10) / 10 : 0` — return `0` when `rawGb === 0` and switch active copy to qualitative (`"Across ${scanCount} scans this year..."`) when `total_cleaned_gb === 0`!
2. **Misleading `"Open SWEEPR Cleaner Pro"` -> `/download` CTA (`185-186`)**: Cut `/download` for active users -> route `"Manage Devices & Billing →"` to `/login` (or `"Download Latest Build"` explicitly if `/download`).
3. **`🎉` emoji (`172`)**: Cut.

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Mental Model (`Fail`)**: Clicking `"Open SWEEPR Cleaner Pro"` (`186`) opens `https://sweeprcleaner.com/download` (`185`) instead of launching the app or opening their Customer Portal (`/login`).
- **Trust / Honesty (`Fail`)**: Fabricating `total_cleaned_gb = scanCount * 3.2 + cleanCount * 6.4` when `totalCleanedBytes === 0` destroys credibility if an active Zero-Telemetry user knows they only ran read-only scans or cleared 200 MB.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **Retention & Renewal Stage**: Sweeps only `plan = 'annual'` (`268`), leaving `solo_annual` and `six_month` out of the renewal recap loop; also hardcodes `5-Device Annual Pro` (`161, 162, 181`) if invoked manually for a `solo_annual` account.
- **Plain-Text vs HTML Parity**: `htmlBody` (`190`) includes `STAY30`, while `textBody` (`161-162`) omits `STAY30` completely!

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Active headline &amp; body (`server/src/renewal-recap.ts:155, 172, 180`) | `You Reclaimed ${recap.total_cleaned_gb} GB This Year 🎉` (backed by fabricated `scanCount * 3.2 + cleanCount * 6.4` fallback at `92-94` and hardcoded `5-Device Annual Pro` at `161, 181`) | `${recap.total_cleaned_gb > 0 ? `You Reclaimed ${recap.total_cleaned_gb} GB This Year` : `Your ${escapeHtml(planLabel)} Recap (${Math.max(1, recap.scan_count)} Scans Completed)`}` and body `${recap.total_cleaned_gb > 0 ? `Over the past year, SWEEPR Cleaner (${escapeHtml(planLabel)}) safely reclaimed <strong>${recap.total_cleaned_gb} GB</strong> across <strong>${Math.max(1, recap.scan_count)} scans</strong> while protecting your active logins and game saves.` : `Over the past year, you ran <strong>${Math.max(1, recap.scan_count)} local scans</strong> with SWEEPR Cleaner (${escapeHtml(planLabel)}) in Zero-Telemetry mode while protecting your active logins and game saves.`}` | Stripped inline logic meta-notes, removed party-popper emoji, and parameterized planLabel for Solo Annual parity. | None (`CRM-06`) |
| Active CTA (`server/src/renewal-recap.ts:185-186`) | `<a href="https://sweeprcleaner.com/download">Open SWEEPR Cleaner Pro</a>` | `<a href="https://sweeprcleaner.com/login">Manage Subscription &amp; Devices &rarr;</a>` | Rerouted active subscriber CTA from /download to /login Customer Portal. | None |

---

## Concrete Remediation Items
1. **`[P0]` Remove fabricated `scanCount * 3.2 + cleanCount * 6.4` GB fallback (`server/src/renewal-recap.ts:92-94`) and add qualitative copy when `total_cleaned_gb === 0` (`155, 172, 180`)** — *Principle: Pillar A Zero-Fabricated-Telemetry Integrity* — Effort: `15 min` | Impact: `Critical`.
2. **`[P1]` Fix `"Open SWEEPR Cleaner Pro"` -> `/download` mismatch (`185-186`), include `STAY30` in `textBody` (`161-162`), support `solo_annual` in `268` + device count copy, strip `🎉` (`172`), and add legal footer (`192`)** — *Principle: Mental Model & Consistency* — Effort: `15 min` | Impact: `High`.
