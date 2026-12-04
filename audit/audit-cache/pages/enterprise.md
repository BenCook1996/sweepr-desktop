# Page Audit: `/enterprise` (`enterprise`)

## Header Metadata
- **Slug:** `enterprise`
- **URL:** `/enterprise` (alias: `/enterprise.html` 301-redirects to `/enterprise`)
- **Source File & Line Range:** `server/public/enterprise.html:1-605` + `server/src/enterprise.ts:1-824` (served at `server/src/app.ts:838-846`)
- **Layout System:** Legacy Tailwind (`/vendor/tailwind.min.css`) + `server/public/style.css`
- **Strict Page Grade:** **C**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **B+** (Strong genuine IT/MDM engineering proof: `HKLM\SOFTWARE\Policies\SWEEPRCleaner`, `.admx`/`.adml`, macOS `.mobileconfig`, `ptk_org_...`, `org_adm_...` SHA-256 hashed keys, CSV formula-injection protection in `enterprise.ts:36-48`).
  - **Pillar B (Content Quality & UX Writing):** **C** (Login copy exposes raw internal SKU slugs `team_10`, `team_25`, `team_100` to admins; zero confirmation on destructive `Revoke Seat`/`Revoke Key`/`Revoke` MDM token actions; copy buttons lack `"Copied ✓"` feedback).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C+** (Clean B2B layout on desktop, `0` overflow, `12px` min font, but `.logo-box` triggers `1:1` contrast fail, `5` mobile tap targets `<44px`, and missing `og:image`).
  - **Pillar D (34 UX Laws):** **C** (Violates Error Prevention on one-click seat/key revocation, silent error swallowing on `createAdminKeyForm`/`revokeMdmToken`/`revokeAdminKey`, and broken `/login?next=/enterprise` handoff).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **C-** (Strong RBAC/CSRF/IDOR guards in `enterprise.ts`, but unauthenticated load fires a `401` error on `/v1/org/summary`, `/login?next=/enterprise` drops owners on `/dashboard`, `enterprise.ts:770` uses `ptk_REPLACE_WITH_PORTAL_TOKEN` while UI snippet uses `ptk_org_REPLACE_WITH_PORTAL_TOKEN`, and there is no seat-tier upgrade CTA when quota hits 100%).
- **Protected Registry IDs Touched / Applicable:** `SEO-05`, `SEO-06`, `CRM-07`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` | `200` / `noindex, nofollow` |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1440`) | `0px` (`scrollWidth: 768`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) | `0` (`0`) | **`5` (`1`)** |
| **Max Prose Line Length (`ch`)** | `68ch` (`p.text-sm.text-gray-600`) | `68ch` | `41ch` |
| **Min Font Size / `<12px` Count** | `12px` / `0` | `12px` / `0` | `12px` / `0` |
| **WCAG AA Contrast Fails** | **`1`** (`.logo-box`) | **`1`** | **`1`** |
| **Primary CTA Above Fold** | Yes (`#orgLoginSubmit` `y=412`) | Yes | Yes (`#orgLoginSubmit` `y=439`) |

### Verified Technical, Auth & Console Findings
1. **Unauthenticated `401` Network Error on Load (`enterprise.html:427`):** `loadSummary()` unconditionally fetches `GET /v1/org/summary`, logging `[network/error] Failed to load resource: the server responded with a status of 401 (Unauthorized)` for every logged-out visitor.
2. **`.logo-box` Contrast Fail (`enterprise.html:19` + `style.css:356-357`):** `<div class="logo-box text-sm w-8 h-8">S</div>` yields `1:1` (`#fff` on `#fff`) in automated contrast scanners.
3. **5 Mobile Tap Targets `<44×44px` (`1` `<24px`):**
   - `a` brand link (`257×40px`), `a` `Customer Portal` (`88×16px`), `input#orgAdminKeyInput` (`308×42px`), `button#orgLoginSubmit` (`308×40px`), `a` `Owner Portal Sign-In →` (`308×32px`).
   - In authenticated console (`enterprise.html:132-245`), `Revoke Seat`, `Revoke`, `Revoke Key`, `Save Policy`, and policy export pills (`py-1.5`) are also `<44px` tall on touch screens.
4. **Missing `og:image` / OG Meta Tags (`enterprise.html:4-14`):** Omits `og:title`, `og:description`, `og:image`, and `i18n.js`/`analytics.js`.
5. **Broken Owner Sign-In Link (`enterprise.html:75`):** Links to `/login?next=/enterprise`, which `login.html:334` ignores and redirects to `/dashboard`!
6. **MDM Token Prefix & Snippet Verification (`enterprise.html:274, 287` vs `enterprise.ts:770`):**
   - `Sweepr_Setup.msi` exists on disk (`server/public/Sweepr_Setup.msi` verified), so the MSI snippet (`line 287`) is valid.
   - However, `enterprise.html:274` uses placeholder `ptk_org_REPLACE_WITH_PORTAL_TOKEN` while `enterprise.ts:770` (`handleExportMdm`) uses `ptk_REPLACE_WITH_PORTAL_TOKEN` if `?token=` is omitted—inconsistent placeholder prefixes between UI and exported `.adml`/`.mobileconfig`.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test:** Passes strongly in the authenticated console (`HKLM\SOFTWARE\Policies\SWEEPRCleaner`, `DisableTelemetry=1`, `QuarantineBudgetGB`, `.admx`/`.adml`/`.mobileconfig`, Intune/Jamf/Kandji snippets, `ptk_org_` tokens). Only the login view leaks internal database SKU names (`team_10`, `team_25`, `team_100` at `enterprise.html:45`).
- **Proof of Work:** Real server-backed MDM XML/plist generators (`enterprise.ts:50-248`) and CSV formula-injection neutralization (`enterprise.ts:36-48`) prove genuine enterprise engineering.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Pass** | Clear header, login card, and authenticated hierarchy (Overview -> Seats -> MDM -> Keys). |
| 2 | Write for Scannability | **Pass** | Clean cards, tabular numbers (`tabular-nums`), concise code blocks. |
| 3 | Plain, Everyday Language | **Needs Work** | Login intro (`line 45`) exposes raw internal SKU IDs (`team_10 (10 seats), team_25 (25 seats), and team_100 (100 seats)`) instead of `"Team 10, Team 25, and Team 100"`! |
| 4 | Action-Oriented Labels | **Pass** | Clear verb-first actions (`Sign In with Org Admin Key`, `Save Policy`, `Assign / Reserve Seat`, `Download CSV Roster`, `Revoke Seat`). |
| 5 | Focus on User Outcomes | **Pass** | Explains seat freeing (`Revoking an endpoint immediately frees its seat for a replacement machine`) and delegated IT keys. |
| 6 | Progressive Disclosure | **Pass** | Separates auth, org settings, roster, MDM, and admin keys cleanly. |
| 7 | Helpful Microcopy at Friction Points | **Needs Work** | `quarantineBudgetInput` (`line 116-117`) allows `0` without explaining `0 = use OS Recycle Bin instead of 7-day Undo Quarantine` (`enterprise.ts:149` has that hint, `enterprise.html` omits it!); `telemetryLockedInput` (`line 121`) omits that Zero-Telemetry is already on by default. |
| 8 | Voice Consistent, Tone to Context | **Pass** | Crisp, professional B2B admin tone. |
| 9 | Write Conversationally | **Pass** | Clear and direct. |
| 10 | Eliminate Redundancy | **Pass** | Tight, non-repetitive layout. |

---

## Pillar C — Visual Design & Signal-to-Noise

- **Visual Craft:** Strongest legacy Tailwind surface in Batch 2—clean neutral card hierarchy, monospace IDs/keys, dark terminal code snippets, zero decorative orbs or gradients.
- **Minor Defects:** `.logo-box` invisible `"S"` text (`line 19`), missing copy confirmation states on `copyNewMdmTokenBtn` (`line 572`) and `copyNewAdminKeyBtn` (`line 595`), and `11px` code blocks (`lines 213, 217, 335`).

### What to Delete / Cut
- **Delete** literal `"S"` text inside `<div class="logo-box ...">S</div>` (`enterprise.html:19`) and replace with `/logo-emerald.svg`.
- **Cut** raw internal SKU identifiers (`team_10`, `team_25`, `team_100`) from customer-facing login copy (`enterprise.html:45`) in favor of `"Team 10 (10 seats), Team 25 (25 seats), and Team 100 (100 seats)"`.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Error Prevention (Fail):**
   - `revokeDevice` (`line 446`), `revokeMdmToken` (`line 457`), and `revokeAdminKey` (`line 465`) execute destructive revocations immediately on click with **zero** confirmation (`confirm()` or inline confirm)—an accidental click on an active `org_adm_` key or production MDM token breaks fleet provisioning immediately!
   - `createAdminKeyForm` (`lines 577-593`), `revokeMdmToken`, and `revokeAdminKey` silently swallow non-`2xx` API errors (no `showNotice(...)` on `!res.ok`!).
2. **Visibility of System Status (Needs Work):**
   - `copyNewMdmTokenBtn` (`line 572`) and `copyNewAdminKeyBtn` (`line 595`) copy to clipboard with zero `"Copied ✓"` feedback.
   - `orgSettingsForm` and `orgLoginForm` don't disable submit buttons during async `fetch()` calls.
3. **Fitts's Law (Needs Work on Mobile):** 5 targets `<44×44px` on mobile login view (`Customer Portal` link `16px`, `Owner Portal Sign-In` `32px`, submit `40px`, input `42px`).
4. **Mental Model (Needs Work):** Owner sign-in handoff (`/login?next=/enterprise`) fails to return the user to `/enterprise`.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **B2B Enterprise Lifecycle & Security (`CRM-07`):**
  - `enterprise.ts` implements strong security controls: SHA-256 hashed `org_adm_` and `ptk_org_` tokens, explicit rejection of managed device tokens (`403 device_token_forbidden`), same-origin CSRF checks on cookie mutations, rate limiting (`20/15min` auth, `120/10min` writes), and CSV formula-injection escaping.
  - **Lifecycle Gap (Expansion & Quota Exhaustion):** When `seats_used >= seats_max` (or `403 device_limit` at `enterprise.html:544`), the UI tells the admin `"Seat quota reached. Revoke a seat first."` with **zero upgrade path** to `/pricing#team` or `/order` to expand from 10 -> 25 -> 100 seats!
  - **Policy Export Placeholder Mismatch:** `enterprise.ts:770` defaults to `ptk_REPLACE_WITH_PORTAL_TOKEN` while `enterprise.html:274` defaults to `ptk_org_REPLACE_WITH_PORTAL_TOKEN`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `enterprise.html:44-46` | `Manage team_10 (10 seats), team_25 (25 seats), and team_100 (100 seats) fleet deployments, seat revocation, Windows ADMX/ADML templates, and macOS .mobileconfig profiles.` | `Manage Team 10, Team 25, and Team 100 fleet deployments, endpoint seat revocation, Windows ADMX/ADML Group Policy templates, and macOS .mobileconfig profiles.` | R1 Critic approved: replaced raw internal slugs (`team_10`, `team_25`, `team_100`) with readable Team tier names and kept authentic ADMX/`.mobileconfig` proof. | None |
| `enterprise.html:116` | `Undo Quarantine Cap (GB)` | `Undo Quarantine Cap (GB · 0 = OS Recycle Bin)` | R1 Critic approved: surfaced `0 = OS Recycle Bin` behavior inline at input friction point. | None |
| `enterprise.html:121` | `Lock Zero-Telemetry (DisableTelemetry=1)` | `Enforce Zero-Telemetry Lock (DisableTelemetry=1; off by default)` | R1 Critic approved: clarified Zero-Telemetry is already off by default and explained the MDM policy lock. | None |
| `enterprise.html:544` | `Seat quota reached. Revoke a seat first.` | `Seat quota reached. Revoke an unused endpoint below or upgrade your Team tier in the Customer Portal.` | R1 Critic approved: added actionable seat-upgrade path alongside revocation on quota exhaustion. | None |

---

## Concrete Remediation Items

- **[P0] Add confirmation dialogs, loading states, clipboard feedback & error notices (`enterprise.html:446-599`):**
  - *Principle:* Pillar D Error Prevention & Visibility of System Status.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Add confirmation before `revokeDevice`, `revokeMdmToken`, and `revokeAdminKey`; add `else { showNotice(...) }` error handling on `createAdminKeyForm`, `revokeMdmToken`, `revokeAdminKey`; show `"Copied ✓"` for 2s on `copyNewMdmTokenBtn` and `copyNewAdminKeyBtn`; disable submit buttons while `fetch()` is in flight.
- **[P0] Fix `/login?next=/enterprise` return flow (`login.html:333-334`) & eliminate `.logo-box` contrast fail (`enterprise.html:19`):**
  - *Principle:* Pillar D Mental Model & WCAG 2.2 AA.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Support safe `?next=` path redirect in `login.html`, and replace `<div class="logo-box ...">S</div>` with `<img src="/logo-emerald.svg" alt="SWEEPR Cleaner" width="32" height="32">`.
- **[P1] Align MDM placeholder token prefix (`enterprise.ts:770`), enlarge mobile tap targets (`enterprise.html:27, 54-77`), and add Team seat-upgrade link (`enterprise.html:97-99`):**
  - *Principle:* Pillar D Fitts's Law & Pillar E Expansion Lifecycle.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Change `enterprise.ts:770` default placeholder to `ptk_org_REPLACE_WITH_PORTAL_TOKEN` (matching `enterprise.html:274`); increase mobile button/link hit heights to `min-h-[44px]`; add `"Need more seats? Upgrade Team Plan"` link near `#seatQuotaText`.
