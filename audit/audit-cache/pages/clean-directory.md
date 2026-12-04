# Page Audit: `clean-directory` (`/clean`)

## Header Metadata
- **Slug**: `clean-directory`
- **URL / Trigger**: `GET /clean`
- **Source File & Line Range**: `server/src/pseo.ts:1201-1557` (mounted at `server/src/app.ts:1089`; shares `server/src/ui-shell.ts` & `server/public/sweepr-editorial.css`)
- **Layout System**: Editorial Shell (`ui-shell.ts` + `sweepr-editorial.css`)
- **Strict Page Grade**: **C** (Strong domain structure, zero AI fluff in headers, and solid JSON-LD `CollectionPage` + `ItemList`, but dragged down by stale `14-day` refund copy, `+18px` mobile header overflow, `48` tap targets `<44px`, `97ch` desktop prose width, and pre-consent attribution cookie contradiction.)
- **Pillar Grades**:
  - **Pillar A (De-AI & Proof of Work)**: **B**
  - **Pillar B (Content & UX Writing)**: **C**
  - **Pillar C (Visual Design & Signal-to-Noise)**: **C**
  - **Pillar D (UI/UX Laws & Conversion Psychology)**: **C**
  - **Pillar E (SaaS Lifecycle, Trust & Technical)**: **C**
- **Protected Registry IDs**: `SEO-01`, `SEO-02` (69 curated indexable guides, >=4 inbound links, zero noindex links), `SEO-04` (`rel="nofollow"` on `/order`), `SEO-07` (Editorial Shell `.site-header` + `/sweepr-editorial.css`), `SEO-08` (`Organization` / `Person` / `BreadcrumbList`), `CRM-01`, `CRM-02`, `CRM-03` (`ORDER_DRAFT_REDIRECT_PATHS` applies to `/clean*`).

---

## Viewport & Technical Audit
Measured in Headless Chrome (`1440x900`, `768x1024`, `390x844`, `.audit-cache/viewport-data.json`):
- **HTTP & Metadata**: `200 OK`, single `<h1>` (`"What's eating your drive—and is it safe to delete?"`), canonical `https://sweeprcleaner.com/clean`, `robots`: `index, follow, max-image-preview:large, max-snippet:-1`, `og:image`: `https://sweeprcleaner.com/og-image.png`.
- **Horizontal Overflow**:
  - Desktop (`1440px`): `0px`
  - Tablet (`768px`): `0px`
  - Mobile (`390px`): **`+18px` overflow** (`bodyScrollWidth: 408`, offending `div.header-controls` `r=408px`, `button#siteMobileMenuBtn.mobile-nav-toggle` `r=408px`).
- **Tap Targets (`390px`)**: **`48` targets `<44×44px`** (`22` `<24×24px`), including `button.ed-filter-pill` (`38px` high, e.g., `All (69)` `71×38px`), `a.brand-link` (`176×34px`), `a.header-cta` (`133×42px`), and `button#siteMobileMenuBtn` (`58×42px`).
- **Typography & Measure**:
  - Desktop max prose length: **`97ch`** (`998px` on `<p>` in `Compare Cleaners` / `ed-container`), exceeding optimal `55–75ch`.
  - Minimum font size: **`11.8px`** (`10` `span.mono` platform tags in `#most-asked-questions` below `12px`).
- **Contrast & Fold**: `0` WCAG AA contrast failures; primary interactive filter controls & CTAs visible above fold across `D/T/M`.
- **Security/CSP**: `Permissions-Policy` logs `Unrecognized feature: 'shared-autofill'`. `attribution.js` sets 3 persistent cookies pre-consent on UK/EEA loads.
- **Note**: `server/src/pseo.ts:1391` has an invalid inline CSS property `style="space-y:28px;"` (Tailwind syntax leaked into raw CSS `style` attribute, ignored by browser).

---

## Pillar A: De-AI, Brand Authenticity & Proof of Work
- **Competitor Swap Test**:
  - *Hero (`pseo.ts:1332-1335`)*: **Passes** — specifically cites 69 guides across Windows 11, macOS, iPhone, and Android with direct answers first and manual steps.
  - *Bottom CTA (`pseo.ts:1479-1482`)*: **Partially Passes** — includes genuine unreplicable Proof of Work (Zero-Telemetry / Offline Mode, 7-Day Undo Quarantine with 2–10 GB budget, 5 GB default, O(1) same-volume move, OS Recycle Bin fallback), though the paragraph is dense (`104` words in one block) and carries a stale `14-day refund policy` link.
- **AI Tells**:
  - `pseo.ts:1332`: Em-dash in `<h1>` (`drive—and`), and `pseo.ts:1481` (`&mdash; see Pro pricing`).
- **Missing Proof of Work**: No summary metric of total median GB covered across the 69 guides or link to `/trust` (Authenticode SHA-256 verification) from the directory hero.

---

## Pillar B: Content Quality & UX Writing (10 Principles)
| # | Principle | Status | Evidence (`file:line`) |
|---|---|---|---|
| 1 | Front-Load Information | **Pass** | `pseo.ts:1332-1356` puts search/filter and top 10 questions immediately at top |
| 2 | Write for Scannability | **Needs Work** | `pseo.ts:1481` packs 104 words into a single dense `<p>`; `1452-1473` dumps 20 ungrouped comparison links in one flex wrap |
| 3 | Plain, Everyday Language | **Pass** | Clear, jargon-free folder questions (`"Common Storage Symptoms"`) |
| 4 | Action-Oriented Labels | **Needs Work** | `pseo.ts:1382` uses generic `"Read guide →"`; `1485-1487` stacks 3 competing CTA buttons (`Download Free Scan`, `Compare Pricing`, `Get 5-Device Pro`) |
| 5 | Focus on User Outcomes | **Pass** | Leads with safe reclamation and what never to touch |
| 6 | Progressive Disclosure | **Needs Work** | All 69 ledger rows render expanded at once (`1392-1417`), creating a long scroll before tools & bottom CTA |
| 7 | Helpful Microcopy at Friction | **Needs Work** | Search empty state (`1420-1423`) lacks a `"Clear search / Show all 69"` reset button |
| 8 | Voice Consistent, Tone Fits Context | **Fail** | `pseo.ts:1481` links to `14-day refund policy`, contradicting `refund.html` (30-day Annual/Solo/6-Mo/Lifetime/Team, 14-day Monthly) |
| 9 | Write Conversationally | **Pass** | Direct second-person (`"you can run yourself"`) |
| 10 | Eliminate Redundancy | **Needs Work** | `pseo.ts:1426-1444` and `1476-1489` both push tools/pricing/download in separate adjacent boxes |

---

## Pillar C: Visual Design, Signal-to-Noise & Polish
- **Data-Ink & Layout**: Clean `#f7f5f0` cream editorial aesthetic with zero floating orbs or fake pulse dots.
- **Line Length**: `.ed-container` (`1120px` max-width) allows `<p>` blocks (`pseo.ts:1449`, `1481`) to reach `97ch` (`998px`) on desktop.
- **Invalid CSS**: `pseo.ts:1391` writes `style="space-y:28px;"` which has no effect in CSS.
- **Header & Mobile Touch**: `.site-header-inner` (`sweepr-editorial.css:119-213`) overflows `+18px` on `390px`; `.ed-filter-pill` is `38px` tall (`<44px`).

### What to Delete / Cut
1. **Invalid CSS attribute (`pseo.ts:1391`)**: Delete `style="space-y:28px;"` on `#directory-ledger-sections` (already handled by `margin-bottom:32px` on `.directory-cluster-block`).
2. **Stale `14-day refund policy` claim (`pseo.ts:1481`)**: Cut `"14-day refund policy"` and replace with accurate `30-day money-back guarantee (14-day Monthly)`.
3. **Bloated 20-link flat dump (`pseo.ts:1447-1474`)**: Cut the 14 redundant `/vs/*` and `/alternatives/*` links in the bottom strip down to top 4–6 (Windows: CCleaner, BleachBit, Avast; Mac: CleanMyMac, DaisyDisk, Pearcleaner) or group cleanly—*after* confirming `SEO-01`/`SEO-02` inbound link invariants aren't impacted (note: `SEO-02` only governs the 69 `/clean/*` guides, not `/vs/*` from `/clean`).
4. **3-button footer CTA bloat (`pseo.ts:1484-1488`)**: Cut `"Compare Pricing"` button when `/pricing` is already linked inline in the paragraph above (`1481`), leaving 1 primary (`Download Free Scan`) and 1 secondary (`Get 5-Device Pro`).

---

## Pillar D: UI/UX Laws (Failed / Needs Work Only)
- **Fitts's Law (`Fail`)**: `48` mobile tap targets `<44×44px`, including `.ed-filter-pill` (`38px` high, `sweepr-editorial.css:708-718`) and header controls overflowing `+18px` off the `390px` viewport.
- **Hick's Law / Choice Overload (`Needs Work`)**: `20` flat ungrouped comparison links (`1452-1473`) + `3` CTA buttons at bottom (`1484-1488`) + `69` uncollapsed rows create high choice density.
- **Error Prevention & Recovery (`Needs Work`)**: `#directoryNoMatches` (`1420-1423`) tells the user no guide matched but provides no `"Reset filters"` button to recover in 1 tap.
- **Law of Prägnanz / Reading Measure (`Needs Work`)**: `97ch` paragraph width (`998px`) on desktop reduces reading speed and scannability.
- **Zeigarnik / Information Scent (`Needs Work`)**: Ledger rows (`1406-1411`) show `Safe` / `Conditional` and GB range, while `"Read guide →"` only appears on the top 10 cards (`1382`); `Compare Cleaners` strip wraps 20 links at `97ch` without platform grouping.

---

## Pillar E: SaaS Lifecycle, Privacy/Trust & Consistency
- **DISC-01 (Refund Policy Contradiction)**: `pseo.ts:1481` links `"14-day refund policy"` instead of `"30-day refund policy (14-day Monthly)"`.
- **Privacy Irony (`CRM-01` / `CRM-02`)**: Loads `attribution.js` and `analytics.js` via `renderEditorialHead`, setting 3 persistent cookies pre-consent for UK/EEA users while the consent pill claims *"cookieless privacy defaults"*.
- **i18n**: Includes `<script src="/i18n.js" defer></script>` (`1551`), meaning a sticky `localStorage.sweepr_lang` from `/de` can partially mutate English `/clean` without a localized URL.

---

## Flagged Copy Elements (A-Grade Iterated Copy)
| Element (`file:line`) | Before | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
|---|---|---|---|---|
| Bottom CTA paragraph (`server/src/pseo.ts:1481`) | `SWEEPR Cleaner scans hidden app caches, shader folders, and duplicate photos on demand (with an optional lightweight system tray and scheduled cleaning in Zero-Telemetry / Offline Mode), and backs Pro cleanups with 7-Day Undo Quarantine (configurable 2–10 GB disk budget, 5 GB default, same-volume O(1) move; OS Recycle Bin fallback if file exceeds budget; excludes shredded files, browser DBs, and registry edits) across up to 5 devices. SWEEPR Free provides Unlimited Temp &amp; Browser Cache Clean (to OS Recycle Bin) &mdash; see Pro pricing and our 14-day refund policy.` | `SWEEPR Free gives you unlimited scans and Temp &amp; Browser Cache cleaning to the Windows Recycle Bin or macOS Trash. Pro adds Deep GPU, AI, and Dev caches, SHA-256 duplicate detection, and 7-Day Undo Quarantine (5 GB default budget, instant local rollback) across 5 devices, backed by our <a href="/pricing">Pro pricing</a> and <a href="/refund">30-day money-back guarantee</a> (14 days on Monthly).` | Removed em-dash, replaced O(1) move jargon with instant local rollback, and fixed stale 14-day refund copy. | None (`SEO-04` `/order` `nofollow` &amp; `SEO-02` preserved) |
| Search empty state (`server/src/pseo.ts:1420-1423`) | `No guide matches that filter. Try searching by app name or paste an exact Windows path into our Safe-to-Delete Path Checker.` | `<p>No guide matches "<span id="directoryQueryEcho"></span>". Reset filters to browse all 69 guides, or paste the exact folder path into our <a href="/safe-to-delete">Safe-to-Delete Path Checker</a>.</p><button type="button" id="resetDirectoryFiltersBtn" class="ed-btn-secondary">Show All 69 Guides</button>` | Converted parenthetical reset-button note into explicit verb-first Show All 69 Guides control. | None |
| Top question card CTA (`server/src/pseo.ts:1382`) | `Read guide →` | `Inspect folder safety &rarr;` | Replaced generic Read guide label with outcome-specific Inspect folder safety CTA. | None |

---

## Concrete Remediation Items
1. **`[P0]` Fix stale `14-day refund policy` copy (`server/src/pseo.ts:1481`)** — *Principle: Pillar E Consistency / DISC-01* — Effort: `5 min` | Impact: `High`. Replace `"14-day refund policy"` with `"30-day guarantee (14-day Monthly)"`.
2. **`[P0]` Fix systemic `+18px` Editorial Header mobile overflow (`server/public/sweepr-editorial.css:119-213`)** — *Principle: Responsiveness / Fitts's Law* — Effort: `30 min` | Impact: `High (fixes all 25 Editorial routes)`. Reduce `.site-header-inner` gap/padding on `<=420px`, allow `.header-cta` compact padding (`8px 12px`), and ensure `.mobile-nav-toggle` & `.header-controls` stay within `100%` of `390px`.
3. **`[P1]` Increase `.ed-filter-pill` and `.ed-meta-row` tap targets to `>=44px` (`server/public/sweepr-editorial.css:708-718`)** — *Principle: Fitts's Law / WCAG 2.2 AA* — Effort: `15 min` | Impact: `High`. Set `min-height: 44px; padding: 8px 14px;` on `.ed-filter-pill` and add `min-height: 44px` padding on mobile `.footer-links a`.
4. **`[P1]` Constrain `.ed-prose` / `<p>` max-width to `68ch` (`server/public/sweepr-editorial.css:329`, `server/src/pseo.ts:1449,1478`)** — *Principle: Pillar C Typography / Prägnanz* — Effort: `10 min` | Impact: `Medium`. Add `max-width: 68ch;` to `.ed-card p, .ed-card-muted p` so desktop prose never hits `97ch`.
5. **`[P2]` Remove invalid `style="space-y:28px;"` (`server/src/pseo.ts:1391`) & add Reset Filters button in `#directoryNoMatches` (`1420-1423`)** — *Principle: Pillar B Error Recovery / Code Hygiene* — Effort: `15 min` | Impact: `Medium`.
