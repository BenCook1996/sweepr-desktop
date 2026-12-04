# Page Audit: `support` (`/support`)

## Header Metadata
- **Slug**: `support`
- **URL**: `/support` (`https://sweeprcleaner.com/support`)
- **Source File & Line Range**: `server/public/support.html:1-335` (served at `server/src/app.ts:999-1004`; `/support.html` and `/cdn-cgi/l/email-protection` 301-redirect to `/support`)
- **Layout System**: Editorial Shell (`sweepr-editorial.css`)
- **Strict Page Grade**: **C**
- **Pillar Grades**:
  - Pillar A (De-AI & Proof of Work): **B** (real developer support + functional `/api/support-ticket` + real `SWEEPR-PRO-...` & `GPA.` flow)
  - Pillar B (Content & UX Writing): **C**
  - Pillar C (Visual Design & Signal-to-Noise): **C**
  - Pillar D (34 UX Laws): **C**
  - Pillar E (SaaS Lifecycle, Trust & Technical UX): **D** (4× stale `14-day` refund claims contradicting `/refund` & `/pricing`)
- **Protected Registry IDs Touched / Applicable**: `SEO-01` (in `sitemap.xml`), `SEO-06` (`/support.html` & `/cdn-cgi/l/email-protection` 301->`/support`), `SEO-07` (`<!--email_off-->support@sweeprcleaner.com<!--/email_off-->` MUST be preserved!), `SEO-08`, `CRM-01`, `CRM-02`, `CRM-07` (`POST /api/support-ticket`)

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)
| Metric | Desktop (`1440×900`) | Tablet (`768×1024`) | Mobile (`390×844`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / Final URL** | `200` / `/support` | `200` / `/support` | `200` / `/support` |
| **Horizontal Overflow (`overflowPx`)** | `0px` (`docScrollWidth: 1425`) | `0px` (`docScrollWidth: 753`) | **`+18px`** (`docScrollWidth: 390`, `bodyScrollWidth: 408`) |
| **Offending Overflow Elements** | None | None | `div.header-controls` (`l=208, r=408, +18px`), `button#siteMobileMenuBtn` (`l=349, r=408, +18px`) |
| **Tap Targets `<44px` (`<24px`)** | `0 (0)` | `0 (0)` | **`26 (7)`** — `a.brand-link` (`176×34`), `Home` (`38×20`), `support@sweeprcleaner.com` (`197×17`), `Benjamin Cook` (`98×17`), `signed installer` (`102×18`), `/login` (`40×18`), `Refund Policy` (`93×18`) |
| **Max Prose Line Length** | **`95ch`** (`998px`, `p.ed-faq-a` inside `.ed-container` `1120px` card) | `63ch` (`668px`) | `32ch` (`319px`) |
| **Min Font Size / `<12px` Count** | `11.5px` / `2` | `11.5px` / `2` | `11.5px` / `2` (`div.ed-kpi-label` `11.5px`) |
| **WCAG AA Contrast Fails** | `0` | `0` | `0` |
| **Above-Fold Primary CTA** | Partial (`button#supBtn` `y=860..906`) | Yes (`button#supBtn` `y=851..897`) | **No** (`button#supBtn` at **`y=881..927`**) |

- **Single `<h1>` & Meta/OG/Canonical**: 1 `<h1>` (`support.html:172`), `<title>` (`support.html:7`), canonical `https://sweeprcleaner.com/support`, `og:image` `https://sweeprcleaner.com/og-image.png`, JSON-LD `ContactPage` + `Organization` + `BreadcrumbList` (`support.html:29-92`).
- **Console / Security / Network Errors**: `Permissions-Policy: shared-autofill` warning (`security.ts:371`); real UK/EEA visitor triggers GA4 `region1.google-analytics.com` CSP block (`security.ts:374`).

---

## Pillar A — De-AI, Swap Test & Proof of Work
1. **Strengths**: Authentic direct developer support (`Benjamin Cook`, `87 Upper Brighton Road, Worthing, West Sussex`, 1 business day UK time), concrete product mechanics (`SWEEPR-PRO-...` activation, `GPA.` Google Play order ID, `7-Day Undo` UI steps, `UAC` explanation at `support.html:233-269`).
2. **Stale Trust Contradiction (`DISC-01`)**: Four separate places (`support.html:174, 220, 252, 254`) claim a **`14-day` refund** instead of the canonical **30-day (Annual/Solo/6-Month/Lifetime) / 14-day (Monthly)** policy on `/refund` and `/pricing` — eroding credibility when an Annual subscriber checks `/support` for refund instructions!

---

## Pillar B — Content & UX Writing (10 Principles)

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information (Inverted Pyramid) | **Pass** | Form + Customer Portal self-serve sit right below H1 (`support.html:177-225`). |
| 2 | Write for Scannability | **Needs Work** | FAQ answers inside `.ed-container` span `95ch` (`998px`) on desktop (`support.html:227-271`), exceeding `75ch`; `support.html:240` is a 108-word paragraph. |
| 3 | Use Plain, Everyday Language | **Needs Work** | `support.html:240` repeats `same-volume O(1) moves and FIFO eviction`; `support.html:254` uses UK idiom `"no-quibble"`. |
| 4 | Prioritize Action-Oriented Labels | **Needs Work** | `"Send Message"` (`support.html:200`) is generic; `"14-Day Refund Policy"` (`support.html:220`) is both noun-only and factually stale. |
| 5 | Focus on User Outcomes, Not Features | **Pass** | Self-service portal bullets clearly list what users can accomplish (`support.html:212-216`). |
| 6 | Practice Progressive Disclosure | **Needs Work** | All 6 FAQs are permanently expanded instead of `<details>` accordions, adding vertical scroll (`support.html:230-270`). |
| 7 | Provide Helpful Microcopy at Friction Points | **Needs Work** | Ticket form (`support.html:188-201`) has no category selector or order-ID hint (`SWEEPR-PRO` / `GPA.`), and error/success microcopy (`support.html:293, 298`) says `"Message sent! Benjamin will reply to your email shortly."` without echoing a SLA (`1 business day`) or fallback email if `/api/support-ticket` fails (`"Please try again"` with zero `support@sweeprcleaner.com` fallback!). |
| 8 | Keep Voice Consistent, Adapt Tone to Context | **Pass** | Helpful, calm, direct solo-founder tone. |
| 9 | Write Conversationally | **Needs Work** | `"Frequently Answered Questions"` (`support.html:228`) is awkward phrasing vs `"Frequently Asked Questions"`; `"Immediately following checkout, we generate..."` (`support.html:233`) is stiff. |
| 10 | Eliminate Redundancy | **Needs Work** | `1 business day (UK time)` + `87 Upper Brighton Road` + `O(1) moves` repeated across card & FAQ. |

**Failed / Needs Work Details**:
- `support.html:174, 220, 252, 254`: All four cite `"14-day refund"` (`DISC-01` staleness) — directly contradicts `/refund`.
- `support.html:298`: Error state `"Unable to send message. Please try again."` gives **zero alternative recovery path** (`mailto:support@sweeprcleaner.com`) if the API call fails (`better-writing` HIGH trigger: error names no way to recover!).
- `support.html:228`: Heading reads `"Frequently Answered Questions"` instead of `"Frequently Asked Questions"`.

---

## Pillar C — Visual Design, Data-Ink Ratio & AI Tells
1. **Desktop `95ch` FAQ Line Length (`support.html:227-271`)**: `.ed-faq-a` inside `.ed-container` (`1120px`) lacks `max-width: 68ch`, stretching lines to `998px` (`95ch`).
2. **Systemic `+18px` Mobile Header Overflow** (`sweepr-editorial.css` `.header-controls` at `r=408px`).
3. **Sub-`12px` KPI Labels & Tap Targets**: `2` `.ed-kpi-label` nodes at `11.5px` (`sweepr-editorial.css:795`), `26` mobile tap targets `<44px` (`7` `<24px`), SVG sparkle (`support.html:121-122`).

## What to Delete / Cut
- `support.html:121-122`: Remove 4-point sparkle from header SVG.
- `support.html:240`: Cut `"using same-volume O(1) moves and FIFO eviction"` and `"registry fixes save separate snapshots under Registry Backups"` technical bloat from the consumer Undo FAQ.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)
**Violated Laws**: *Fitts's Law*, *Error Prevention*, *Visibility of System Status*, *Postel's Law*, *Chunking / Progressive Disclosure*, *Aesthetic-Usability Effect* (line length `95ch`).

- **Fitts's Law** (*System & Design Principles*, `support.html` / `sweepr-editorial.css`): `26` mobile tap targets `<44×44px` (`7` `<24px`), including inline `17–18px` links (`support@sweeprcleaner.com`, `/login`, `Refund Policy`).
- **Error Prevention & Postel's Law** (*Interaction Mechanics / System & Design Principles*, `support.html:187-202, 297-300`): Form error handler (`support.html:298`) tells user `"Unable to send message. Please try again."` without providing a `mailto:support@sweeprcleaner.com` fallback, and `#supSubject` is free-text without quick topic chips (`Activation`, `Refund`, `Technical`).
- **Visibility of System Status** (*Interaction Mechanics*, `support.html:293`): Confirmation message omits ticket confirmation ID / 1-business-day SLA expectation.
- **Chunking** (*Memory, Attention & Decisions*, `support.html:227-271`): 6 open FAQs at `95ch` width create a dense wall on desktop and push mobile content way down.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony, Cross-Page Discrepancies & Desktop Utility Trust
1. **Stale 14-Day Refund Discrepancy (`DISC-01` — 4 Locations)**:
   - `support.html:174`: `"or 14-day refund requests."`
   - `support.html:220`: `"14-Day Refund Policy"`
   - `support.html:252`: `"How do I request a refund under the 14-day guarantee?"`
   - `support.html:254`: `"within 14 calendar days of your purchase... within 14 days"`
   Must be updated to reflect **30-day** (Annual, Solo Annual, 6-Month, Lifetime v1.x) and **14-day** (Monthly).
2. **Self-Serve to Support Handoff**: Good two-column pairing of Ticket Form + Customer Portal (`/login`, `rel="nofollow"`), though `support.html:233` references `"click the 'Account' icon in the left navigation"` while `support.html:254` omits Solo Annual & Lifetime v1.x refund windows.
3. **Pre-Consent Cookies & GA4 CSP Block (`DISC-05`)**: `attribution.js` sets 3 persistent cookies pre-consent (`support.html:98`); `analytics.js` triggers GA4 `region1.google-analytics.com` CSP block (`support.html:99`).
4. **Protected `<!--email_off-->` Check (`SEO-07`)**: All `support@sweeprcleaner.com` links at `support.html:185, 254` properly retain `<!--email_off-->...<!--/email_off-->`.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| Lead copy (`support.html:173-175`) | `Get direct help with activation keys, 7-day Undo Quarantine rollbacks, device transfers across your 5 licensed seats, or 14-day refund requests.` | `Get direct help from developer Benjamin Cook with activation keys, 7-Day Undo rollbacks, device transfers (up to 5 devices, 1 on Solo), or refund requests (30-day Annual/Solo/6-Month/Lifetime/Team, 14-day Monthly).` | R2 Refined: clarified 30-day vs 14-day refund eligibility and Solo 1-device vs 5-device seat scope. | None |
| Ticket submit button (`support.html:200`) | `Send Message` | `Send Support Message` | R2 Refined (Completeness): replaced generic Send Message with specific verb-object CTA. | `CRM-07` |
| Portal refund button (`support.html:220`) | `14-Day Refund Policy` | `Read Refund Policy (30-Day / 14-Day Monthly)` | R2 Refined: converted passive noun button to verb-first label with explicit Monthly distinction. | None (`DISC-01` fix) |
| FAQ heading (`support.html:228`) | `Frequently Answered Questions` | `Frequently Asked Questions` | R1 Critic approved: fixed `Frequently Answered Questions` typo to standard phrasing. | None |
| Activation FAQ path (`support.html:233`) | `Launch SWEEPR Cleaner on your PC, click the 'Account' icon in the left navigation, enter your email and full SWEEPR-PRO-... Subscription Key, and click 'Activate Pro'.` | `Launch SWEEPR Cleaner on your PC or Mac, open Account & Settings, enter your email and SWEEPR-PRO license key, and click Activate Pro.` | R2 Refined (Completeness): fixed nonexistent left-nav Account icon UI mismatch and aligned with Account & Settings. | None |
| Refund FAQ (`support.html:252-254`) | `How do I request a refund under the 14-day guarantee?` / `We provide a 100% no-quibble refund within 14 calendar days of your purchase... within 14 days.` | `Question: How do I request a refund under the 30-day or 14-day guarantee?` / `Answer: We provide a 100% refund within 30 calendar days on Annual Pro, Solo Annual (1 device), 6-Month, Lifetime v1.x, and Team plans (or within 14 calendar days on Monthly plans). For Stripe or PayPal web orders, submit the support form above or email <!--email_off--><a href="mailto:support@sweeprcleaner.com" style="color:var(--accent);text-decoration:underline;">support@sweeprcleaner.com</a><!--/email_off--> with your checkout email address, and Benjamin Cook will issue the refund within 1 business day (UK time). For Google Play orders (com.sweepr.app), request a self-serve refund in Google Play Order History within 48 hours, or send your GPA order ID via this form within your 30-day or 14-day plan window. Read our <a href="/refund" style="color:var(--accent);text-decoration:underline;">Refund Policy</a> for full details.` | R2 Refined: expanded truncated ellipsis to complete drop-in FAQ HTML preserving `SEO-07` `email_off` protection and 30/14-day parity. | `SEO-07` (`<!--email_off-->support@sweeprcleaner.com<!--/email_off-->` preserved) |
| Error fallback (`support.html:298`) | `(err && err.message) || 'Unable to send message. Please try again.'` | `Unable to send your message right now. Email support@sweeprcleaner.com directly and we will reply within 1 business day.` | R2 Refined: removed "Please", em-dash, and raw JS `err.message` leakage while providing an actionable email recovery path. | `CRM-07` (`POST /api/support-ticket` preserved) |

---

## Concrete Remediation Items
- **[P0]** `server/public/support.html:174, 220, 252, 254` — **Fix Stale 14-Day Refund Claims (`DISC-01`)**: Update all 4 occurrences to `30-day` (Annual/Solo/6-Month/Lifetime) / `14-day` (Monthly), preserving `<!--email_off-->support@sweeprcleaner.com<!--/email_off-->` (`SEO-07`).
- **[P0]** `server/public/sweepr-editorial.css` — **Fix `+18px` Mobile Header Overflow & `95ch` FAQ Width**: Fix `.header-controls` mobile overflow and set `.ed-faq-a { max-width: 68ch; }` (`sweepr-editorial.css:779`).
- **[P0]** `server/src/security.ts:374` & `attribution.js` — **Fix GA4 CSP `connect-src` & Pre-Consent Cookies**.
- **[P1]** `server/public/support.html:200, 228, 293, 298` — **Improve Form Recovery & Copy**: Fix `"Frequently Answered Questions"` typo, rename button `"Send Support Message"`, include `support@sweeprcleaner.com` fallback in catch handler, and raise `.ed-kpi-label` font-size from `11.5px` to `12px`.
- **[P1]** `server/public/support.html` / `sweepr-editorial.css` — **Fix `26` Mobile Tap Targets `<44px`**.
