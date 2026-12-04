# Page Audit: `/delete-account` (`delete-account`)

## Header Metadata
- **Slug:** `delete-account`
- **URL:** `/delete-account`
- **Source File & Line Range:** `server/src/app.ts:5866-5950` (API: `POST /api/portal/delete-account` at `app.ts:5837-5864`)
- **Layout System:** Standalone Inline SSR + External JIT Tailwind CDN (`https://cdn.tailwindcss.com`, `app.ts:5877`) — dark slate (`bg-slate-950`)
- **Strict Page Grade:** **D+**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **B-** (Clear Google Play / App Store mandatory deletion flow referencing SWEEPR Cleaner + CRM + Stripe cancellation).
  - **Pillar B (Content Quality & UX Writing):** **D** (**Contradiction bug:** body copy says `"6-digit verification code (or Subscription Key)"`, yet `#delCode` enforces `maxlength="6"` + `inputmode="numeric"`—making it impossible to enter a `SWEEPR-PRO-...` Subscription Key!; uses crude native `confirm()`).
  - **Pillar C (Visual Design & Signal-to-Noise):** **D** (Loads external `https://cdn.tailwindcss.com`; `2.36:1` WCAG AA contrast fail on footer divider; dark-slate UI clashes with light stone-sage `/privacy` & `/dashboard`).
  - **Pillar D (34 UX Laws):** **D** (Violates Error Prevention: native `confirm()` without typed confirmation or clear Stripe cancellation notice; zero loading/cooldown states on OTP/Submit; missing `<label for=>` attributes; `4` mobile tap targets `<44px`).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **D** (Missing `X-Robots-Tag` and `<meta name="robots" content="noindex, nofollow">`! Missing `<meta name="description">`, `<link rel="canonical">`, `og:*`; loads third-party `cdn.tailwindcss.com` on a data-privacy page!).
- **Protected Registry IDs Touched / Applicable:** `CRM-07` (`POST /api/portal/delete-account`).

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / *(missing header & meta!)* | `200` / *(missing)* | `200` / *(missing)* |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1440`) | `0px` (`scrollWidth: 768`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) | `0` (`0`) | **`4` (`3`)** |
| **Max Prose Line Length (`ch`)** | `62ch` (`p.text-xs.text-slate-300`) | `62ch` | `48ch` |
| **Min Font Size / `<12px` Count** | `12px` / `0` | `12px` / `0` | `12px` / `0` |
| **WCAG AA Contrast Fails** | **`1`** (`span.text-slate-600` `2.36:1`) | **`1`** | **`1`** |
| **Primary CTA Above Fold** | Yes (`#delSubmitBtn` `y=547`) | Yes | Yes (`#delSubmitBtn` `y=529`) |

### Verified Technical, Accessibility & Functional Defects
1. **External Runtime CDN (`app.ts:5877`):** Loads `<script src="https://cdn.tailwindcss.com"></script>` on a data-deletion privacy compliance endpoint.
2. **Missing `noindex` (`app.ts:5866-5878`):** Unlike `/pair`, `/login`, `/dashboard`, and `/enterprise`, `/delete-account` sets **neither** `X-Robots-Tag: noindex, nofollow` **nor** `<meta name="robots">` (`metaRobots: ""` in `viewport-data.json`)!
3. **WCAG AA Contrast Failure (`app.ts:5910`):** `span.text-slate-600.mx-2` (`·`) renders `#475569` on `#0f172a` = **`2.36:1`** (req `4.5:1`).
4. **4 Mobile Tap Targets `<44×44px` (`3` `<24×24px`):**
   - `input#delEmail` (`308×42px`), `button#delSendOtpBtn` (`92×16px`), `a` `Privacy Policy` (`71×16px`), `a` `Return to Portal` (`83×16px`).
5. **Broken Subscription Key UX (`app.ts:5889` vs `5901`):**
   - Body copy promises `"6-digit verification code (or Subscription Key)"`, but `<input id="delCode" type="text" inputmode="numeric" maxlength="6" ...>` (`line 5901`) truncates input at 6 digits—plus `app.ts:5842` (`resolvePortalOrBearerOrOtpAccount`) must be verified if it accepts keys, and the HTML input physically prevents typing a `SWEEPR-PRO-...` key!
6. **Missing `<label for>` Associations (`app.ts:5893, 5898`):** Both `<label>` tags lack `for="delEmail"` and `for="delCode"`.

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test:** Clearly names `SWEEPR Cleaner` and describes what gets erased (`linked device tokens, and stored account data across SWEEPR Cleaner and our CRM`).
- **Missing Proof / Trust:** Fails to explicitly state that active Stripe subscriptions are cancelled automatically (`app.ts:5846-5850` actually calls `stripe.subscriptions.cancel`), and fails to clarify that local desktop files / 7-day Undo Quarantine files on the user's PC are unaffected by web account deletion.

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Pass** | Clear header `"Delete Your Account & Data"`. |
| 2 | Write for Scannability | **Needs Work** | 33-word paragraph omits bulleted impact list (subscription cancelled, devices unlinked, local desktop files untouched). |
| 3 | Plain, Everyday Language | **Pass** | Plain, serious tone appropriate for data deletion (`better-writing` data-loss/security context). |
| 4 | Action-Oriented Labels | **Needs Work** | `"Email me a code"` is conversational; `"Permanently Delete Account & Data"` is clear, but `confirm()` uses generic `"Are you sure..."` (`better-writing` explicitly forbids `"Are you sure"`). |
| 5 | Focus on User Outcomes | **Needs Work** | Doesn't reassure users about active recurring billing cancellation or local files on their machine. |
| 6 | Progressive Disclosure | **Pass** | Compact 2-field form. |
| 7 | Helpful Microcopy at Friction Points | **Fail** | Tells user they can enter a Subscription Key (`line 5889`) into a `maxlength="6"` numeric field (`line 5901`)! No client-side check for empty `code` before POSTing (`line 5932`). |
| 8 | Voice Consistent, Tone to Context | **Pass** | Calm, serious tone. |
| 9 | Write Conversationally | **Pass** | Direct second-person (`your`). |
| 10 | Eliminate Redundancy | **Pass** | Concise. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Clean single card (`0px` overflow), appropriate red destructive accent (`bg-red-600`), but `cdn.tailwindcss.com` CDN bloat and dark slate theme break consistency with SWEEPR's light `#f4f5f3` portal/legal pages.

### What to Delete / Cut
- **Delete** `<script src="https://cdn.tailwindcss.com"></script>` (`app.ts:5877`) and replace with local `/vendor/tailwind.min.css` + `/style.css`.
- **Delete** the broken `"(or Subscription Key)"` parenthetical (`app.ts:5889`) OR remove `maxlength="6"` / `inputmode="numeric"` if `resolvePortalOrBearerOrOtpAccount` actually supports Subscription Keys.
- **Delete** the native `confirm('Are you sure...')` dialog (`app.ts:5934`) in favor of an explicit inline/modal confirmation step naming the email address and exact consequences.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Error Prevention (Fail):**
   - `maxlength="6"` contradicts `"or Subscription Key"` in instructions.
   - Zero client validation if `#delEmail` or `#delCode` is empty before clicking `#delSubmitBtn` (`lines 5931-5939`).
   - Uses `confirm("Are you sure...")` instead of typed confirmation (`better-writing` destructive flow rule for accounts).
   - No `try/catch` around `fetch` (`lines 5924, 5935`) and no disabled/loading state on `#delSendOtpBtn` or `#delSubmitBtn`.
2. **Visibility of System Status (Needs Work):** `#delSendOtpBtn` (`line 5921`) has no cooldown timer or `"Sending..."` indicator.
3. **Fitts's Law (Needs Work on Mobile):** `4` targets `<44×44px` (`#delSendOtpBtn` `16px`, footer links `16px`, `#delEmail` `42px`).

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Store Compliance (Google Play / Apple App Store):** Meets Play Console web deletion URL requirement (`app.ts:5836`), and server-side implementation (`app.ts:5846-5863`) cleanly cancels Stripe subscriptions, syncs central CRM deletion, deletes SQLite account, and clears session cookie.
- **Privacy Irony:** Loading `https://cdn.tailwindcss.com` on `/delete-account` sends a request (IP + UA + Referer) to an external third-party CDN at the exact moment a user asks SWEEPR to delete all their data!

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `app.ts:5889` | `Enter your account email and 6-digit verification code (or Subscription Key) to permanently delete your SWEEPR Cleaner account, linked device tokens, and stored account data across SWEEPR Cleaner and our CRM.` | `Enter your account email and the 6-digit verification code we send you to permanently delete your SWEEPR Cleaner account. Any active Stripe subscription is canceled immediately, all devices are unlinked, and CRM records are erased. Local files on your PC remain untouched.` | R2 Refined (US `canceled` parity): removed impossible Subscription Key instruction and clarified Stripe cancellation plus untouched local PC files. | None |
| `app.ts:5934` | `Are you sure you want to permanently delete your SWEEPR Cleaner account and all associated data? This cannot be undone.` | `Heading: Delete account {email}?` / `Body: Any active subscription will be canceled immediately, and all linked device tokens will stop working. This cannot be undone.` / `Buttons: Delete Account Permanently · Keep Account` | R2 Refined: stripped inline meta-tag, unified US spelling (`canceled`), and added verb-object dialog buttons. | None |

---

## Concrete Remediation Items

- **[P0] Remove `https://cdn.tailwindcss.com`, add `noindex, nofollow`, and fix `for=` + contrast (`server/src/app.ts:5866-5913`):**
  - *Principle:* Pillar E Privacy Irony / SEO & WCAG 2.2 AA (`1.3.1`, `1.4.3`, `4.1.2`).
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Set `c.header("X-Robots-Tag", "noindex, nofollow")` and `<meta name="robots" content="noindex, nofollow">`; replace `cdn.tailwindcss.com` with `/vendor/tailwind.min.css` + `/style.css` (or inline CSS); add `for="delEmail"` and `for="delCode"`; replace `text-slate-600` (`line 5910`) with `text-slate-400` (`>=4.5:1`).
- **[P0] Fix `"or Subscription Key"` vs `maxlength="6"` contradiction & add inline confirmation + loading/error handling (`server/src/app.ts:5889-5947`):**
  - *Principle:* Pillar B Microcopy & Pillar D Error Prevention.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Align `#delCode` copy (`6-digit verification code` only, since `app.ts:5842` requires session or OTP), validate non-empty `email` & 6-digit `code` before submit, add `try/catch` + disabled button states + 30s OTP cooldown, and replace `confirm()` with an inline confirmation box.
- **[P1] Enlarge mobile tap targets to `>=44×44px` (`server/src/app.ts:5894, 5899, 5909-5911`):**
  - *Principle:* Pillar D Fitts's Law.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Add `min-h-[44px]` to `#delEmail`, `py-2 px-2` to `#delSendOtpBtn`, and `inline-block py-3 px-2` to footer links.
