# Page Audit: `/login` (`login`)

## Header Metadata
- **Slug:** `login`
- **URL:** `/login` (alias: `/login.html` 301-redirects to `/login`)
- **Source File & Line Range:** `server/public/login.html:1-354` (served at `server/src/app.ts:984-988`)
- **Layout System:** Legacy Tailwind (`/vendor/tailwind.min.css`) + `server/public/style.css`
- **Strict Page Grade:** **C-**
- **Pillar Grades:**
  - **Pillar A (De-AI, Swap Test & Proof of Work):** **C-** (Generic `<h1>Login</h1>` fails Competitor Swap Test; no security reassurance on how passwordless OTP works; footer CTA assumes 5-Device Pro only).
  - **Pillar B (Content Quality & UX Writing):** **C** (Clear OTP steps, but `<h1>Login</h1>` vs `<title>Customer Portal Sign In</title>` inconsistent vocabulary; misleading silent advance to OTP step when email doesn't exist; error copy at `line 314` contradicts server anti-enumeration behavior).
  - **Pillar C (Visual Design & Signal-to-Noise):** **C-** (`7` WCAG AA contrast failures including `button#haveCodeBtn` `3.26:1` and footer links `4.42:1`, plus `.logo-box` hidden `S` text `1:1`; `7` mobile tap targets `<44px` including `28×28` `#backBtn`).
  - **Pillar D (34 UX Laws):** **C-** (Missing `for` attributes on `<label>` tags; `#backBtn` lacks accessible name/`aria-label`; `?next=/enterprise` redirect from `enterprise.html:75` is completely ignored at `login.html:334`!).
  - **Pillar E (SaaS Lifecycle, Privacy & Trust):** **D** (Breaks B2B `/enterprise` -> `/login?next=/enterprise` owner sign-in flow; omits `attribution.js`; missing `X-Robots-Tag: noindex, nofollow` HTTP header; lacks `"Free user? No account needed"` clarification).
- **Protected Registry IDs Touched / Applicable:** `SEO-04`, `SEO-05`, `SEO-06`, `CRM-02`, `CRM-07`.

---

## Viewport & Technical Audit (`1440px`, `768px`, `390px`)

| Metric | Desktop (`1440px`) | Tablet (`768px`) | Mobile (`390px`) |
| :--- | :--- | :--- | :--- |
| **HTTP Status / X-Robots-Tag** | `200` / *(missing HTTP header)* | `200` / *(missing HTTP header)* | `200` / *(missing HTTP header)* |
| **Horizontal Overflow** | `0px` (`scrollWidth: 1440`) | `0px` (`scrollWidth: 768`) | `0px` (`scrollWidth: 390`) |
| **Tap Targets `<44×44px` (`<24px`)** | `0` (`0`) | `0` (`0`) | **`7` (`6`)** |
| **Max Prose Line Length (`ch`)** | `48ch` (`p#headerSubtitle`) | `48ch` (`p#headerSubtitle`) | `41ch` (`p#headerSubtitle`) |
| **Min Font Size / `<12px` Count** | `11px` / `1` (`#currentLangCode`) | `11px` / `1` | `11px` / `1` |
| **WCAG AA Contrast Fails** | **`7`** | **`7`** | **`7`** |
| **Primary CTA Above Fold** | Yes (`y=179`..`550`) | Yes | Yes |

### Verified Accessibility, Contrast & Functional Defects
1. **7 WCAG 2.2 AA Contrast Failures (`viewport-data.json`):**
   - `div.logo-box.mx-auto.mb-4` (`login.html:82` + `style.css:356-357`): **`1.0:1`** (`font-size: 0; color: transparent` on literal text `"S"` over `background-image: url("/logo-emerald.svg")`!).
   - `button#haveCodeBtn.text-xs.font-semibold.text-green-600` (`login.html:92`): `#16a34a` on `#fdfefd` = **`3.26:1`** (fails `4.5:1`!). Also `#changeEmailBtn` (`line 101`) and `#resendOtpBtn` (`line 109`) use `text-green-600` (`#16a34a`).
   - 5 footer links (`About`, `Refund Policy`, `Terms of Service`, `Privacy Policy`, `Support & Help`, `login.html:132-136`): `text-gray-500` (`#6b7280`) on `#f4f5f3` = **`4.42:1`** (just below `4.5:1`!).
2. **7 Mobile Tap Targets `<44×44px` (`6` `<24×24px`):**
   - `a#backBtn` (`login.html:44`): `28×28px` (`p-1` around `w-5 h-5`).
   - `button#haveCodeBtn` (`login.html:92`): `225×16px`.
   - 5 footer `<a>` links (`login.html:132-136`): `16px` tall (`33×16` to `86×16`).
3. **WCAG Escalation Triggers (`better-interface`):**
   - `a#backBtn` (`login.html:44`) has only `title="Back"` and NO `aria-label` or screen-reader text.
   - `<label>` tags (`login.html:89, 100`) lack `for="email"` and `for="otp"` attributes!
4. **Broken `?next=/enterprise` Redirect (`login.html:333-334` vs `enterprise.html:75`):**
   - `enterprise.html:75` sends Team owners to `/login?next=/enterprise`.
   - `login.html:333-334` executes `if (data.redirect) { window.location.href = data.redirect; }` where `/api/verify-otp` (`app.ts:5460`) always returns `redirect: "/dashboard"`, completely ignoring the `?next=` query parameter!
5. **Missing QR Login Note vs Manifest:** Unlike `/pair`, `login.html` contains ONLY email + 6-digit OTP login (no QR challenge UI). Also `login.html` omits `attribution.js` and `X-Robots-Tag: noindex, nofollow` HTTP header (`app.ts:984-987`).

---

## Pillar A — De-AI, Swap Test & Proof of Work

- **Swap Test:**
  - `<h1>Login</h1>` + `"Manage your subscription, update payment methods, and download the app."` (`login.html:83-84`) — **Fails Swap Test**. Completely generic; could be any SaaS app.
  - `"Get SWEEPR Pro (5 Devices)"` (`login.html:125`) omits SWEEPR's Free tier (no account needed!) and Solo 1-device / Lifetime options.
- **Missing Proof of Work:** Doesn't mention that passwordless 6-digit OTP works without storing a password (aligns with SWEEPR's privacy-first positioning) or that a Subscription License Key (`SWEEPR-PRO-...`) is also accepted in `#otp` (backend `app.ts:5432` supports `isFullActivationCode(code)` even though the UI says `maxlength="6"` and `pattern="[0-9]*"` at `login.html:106`—blocking Subscription Keys!).

---

## Pillar B — 10 Content Principles

| # | Principle | Status | Evidence Summary |
| :--- | :--- | :--- | :--- |
| 1 | Front-Load Information | **Needs Work** | `<h1>Login</h1>` is generic; `<title>` says `"Customer Portal Sign In"`. |
| 2 | Write for Scannability | **Pass** | Clean single-column card with clear step progression. |
| 3 | Plain, Everyday Language | **Pass** | Plain labels (`Send 6-Digit Login Code`, `Verify & Open Portal`). |
| 4 | Action-Oriented Labels | **Needs Work** | `<h1>Login</h1>` is a noun; `"Send 6-Digit Login Code →"` is good, `"Already have a 6-digit code? Enter it here"` (`line 93`) is wordy. |
| 5 | Focus on User Outcomes | **Needs Work** | Doesn't mention linked devices (`0/5`) or invoice/cancellation self-service. |
| 6 | Progressive Disclosure | **Pass** | Clean two-step email -> OTP transition. |
| 7 | Helpful Microcopy at Friction Points | **Needs Work** | When user enters an unknown email, `app.ts:5388` returns `{ otpSent: true }` for anti-enumeration, so `login.html:312` jumps to OTP screen saying `"Enter the 6-digit login code for <email>"` with no hint like *"If an account exists for that email, check inbox/spam—or verify spelling"*! |
| 8 | Voice Consistent, Tone to Context | **Needs Work** | Title says `"Sign In"`, H1 says `"Login"`, footer says `"SWEEPR Pro (5 Devices)"` (inconsistent naming). |
| 9 | Write Conversationally | **Pass** | Direct second-person copy. |
| 10 | Eliminate Redundancy | **Pass** | Compact form. |

---

## Pillar C — Visual Design & Signal-to-Noise

- Clean card layout (`max-w-md`), good `tabular-nums` on `#resendOtpBtn` (`line 109`), and proper keyboard `focus:ring-2`.
- Defects: `.logo-box` renders text `"S"` invisibly (`font-size:0; color:transparent`), `text-green-600` buttons fail contrast (`3.26:1`), footer links fail contrast (`4.42:1`), and `#backBtn` `28×28px` is cramped against the card edge.

### What to Delete / Cut
- **Delete** the literal `"S"` text inside `<div class="logo-box mx-auto mb-4">S</div>` (`login.html:82`) and replace with an `<img src="/logo-emerald.svg" alt="SWEEPR Cleaner" width="40" height="40">` (eliminates the `1:1` contrast false-positive and screen-reader `"S"` noise).
- **Delete** the misleading client fallback string `"No active subscription found for this email."` (`login.html:314`) if anti-enumeration 200 is always returned, or clarify the OTP prompt message instead.

---

## Pillar D — 34 UX Laws (Failed / Needs Work Only)

1. **Fitts's Law (Fail on Mobile):** 7 targets `<44×44px` (`#backBtn` `28×28px`, `#haveCodeBtn` `16px` tall, 5 footer links `16px` tall).
2. **Error Prevention (Needs Work):** `otpInput` (`line 106`) restricts input to `maxlength="6"` and strips non-digits (`line 259`), preventing users from pasting a `SWEEPR-PRO-...` license key even though the backend `/api/verify-otp` (`app.ts:5432`) explicitly accepts `isFullActivationCode(code)`! Also no typo/spam guidance on anti-enumeration OTP transition.
3. **Mental Model / Information Scent (Fail):** Clicking `"Owner Portal Sign-In →"` on `/enterprise` (`/login?next=/enterprise`) drops the user onto `/dashboard` instead of `/enterprise`.

---

## Pillar E — SaaS Lifecycle, Privacy/Legal Irony & Trust

- **Self-Serve Handoffs & B2B Support:**
  - Broken `?next=/enterprise` redirect breaks Team/Enterprise account owners trying to manage seats via email OTP.
  - Missing `X-Robots-Tag: noindex, nofollow` HTTP header at `app.ts:984-987`.
  - Good security: `/api/portal-login` prevents email enumeration (`app.ts:5388`), rate-limits IP & email (`lines 5378, 5384`), and `/api/verify-otp` checks same-origin (`line 5421`) and sets `HttpOnly` signed session cookie.
  - Note for Free users: `login.html` should clarify that Free desktop users don't need an account to scan/clean (`"Free users: no login required to scan on desktop"`), reducing unnecessary support tickets from users trying to log in without a Pro subscription.

---

## Flagged Copy Elements (A-Grade Iterated Copy)

| Element (`file:line`) | Before (verbatim) | Final Iterated Rewrite | Editorial Iteration Note | Protected Registry Impact |
| :--- | :--- | :--- | :--- | :--- |
| `login.html:83` (`<h1>`) | `Login` | `Sign in to your SWEEPR portal` | R1 Critic approved: aligned H1 with `<title>` vocabulary. | None |
| `login.html:84` | `Manage your subscription, update payment methods, and download the app.` | `Manage up to 5 devices (1 on Solo), download 6.76 MB Windows or Mac installers, or update flat-renewal billing with a passwordless 6-digit code.` | R2 Refined: embedded SWEEPR device caps, 6.76 MB installer proof, and passwordless security positioning. | None |
| `login.html:93` | `Already have a 6-digit code? Enter it here` | `Enter an existing 6-digit code` | R1 Critic approved: tightened wordy link to concise action label. | None |
| `login.html:103-105` | `Enter the 6-digit login code for <strong id="targetEmail"></strong>.` | `If an account exists for <strong id="targetEmail"></strong>, we sent a 6-digit code (valid 15 min). Check your spam folder if it does not arrive.` | R1 Critic approved: anti-enumeration safe phrasing with 15-minute expiry and spam-folder hint. | None |
| `login.html:123-125` | `Don't have SWEEPR Cleaner yet?` / `Get SWEEPR Pro (5 Devices)` | `<p>Using SWEEPR Free? No account is needed to scan.</p><a href="/order" rel="nofollow">Unlock SWEEPR Pro</a>` | R2 Refined: aligned CTA label with `/order` destination (`Information Scent`) while clarifying Free tier needs no login. | `SEO-04` (`rel="nofollow"` on `/order` link) |

---

## Concrete Remediation Items

- **[P0] Fix WCAG AA contrast fails, missing `for`/`aria-label` attributes, and `.logo-box` (`login.html:44, 82, 89, 92, 100, 101, 109, 131-136`):**
  - *Principle:* WCAG 2.2 AA (1.4.3, 1.3.1, 4.1.2) & `better-interface` triggers.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Replace `text-green-600` with `text-[#0d6847]` (`6.9:1` on white) on `#haveCodeBtn`, `#changeEmailBtn`, `#resendOtpBtn`; change footer links from `text-gray-500` to `text-[#3f4743]` (`9.0:1` on `#f4f5f3`); add `for="email"` & `for="otp"` to `<label>`s; add `aria-label="Back to home"` to `#backBtn` and enlarge hit area to `w-11 h-11 flex items-center justify-center`; replace `<div class="logo-box ...">S</div>` with `<img src="/logo-emerald.svg" alt="SWEEPR Cleaner" width="40" height="40">`.
- **[P0] Honor safe `?next=` redirect parameter (e.g. `/login?next=/enterprise`) (`login.html:333-334`):**
  - *Principle:* Pillar D Mental Model & Pillar E B2B Enterprise Handoff.
  - *Effort / Impact:* Low / High.
  - *Exact Fix:* Parse `new URLSearchParams(window.location.search).get('next')` and allow-list safe internal paths (`^\/(dashboard|enterprise|pair)([/?#]|$)`), redirecting to `nextPath || data.redirect`.
- **[P1] Expand mobile tap targets to `>=44×44px` & add `X-Robots-Tag: noindex, nofollow` (`login.html:44, 92, 132-136`, `server/src/app.ts:984-987`):**
  - *Principle:* Pillar D Fitts's Law & `SEO-05`.
  - *Effort / Impact:* Low / Medium.
  - *Exact Fix:* Add `min-h-[44px] inline-flex items-center px-2` to `#haveCodeBtn` and footer links; emit `c.header("X-Robots-Tag", "noindex, nofollow")` in `app.ts:985`.
