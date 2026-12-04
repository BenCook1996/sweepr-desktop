# SWEEPR Cleaner CRM — Top-to-Bottom Audit & Improvement Plan

## Executive Summary

We conducted a complete, line-by-line audit of the SWEEPR Cleaner CRM stack:
- **Database & Repository Layer:** [`server/src/db.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts) (`2,393` lines)
- **CRM API Router & Automations Engine:** [`server/src/crm.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm.ts) (`1,901` lines)
- **SEO & Search Intelligence Suite:** [`server/src/seo/router.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/router.ts) (`1,441` lines) & [`server/src/seo/store.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/store.ts) (`2,933` lines)
- **CRM Frontend Application:** [`server/public/crm/index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html) (`3,721` lines)

Below are the audit findings organized across your four requested pillars (**Linkage & Wiring**, **Stat & Report Reconciliation**, **UI/UX & Responsiveness**, and **Performance & Efficiency**), followed by a step-by-step implementation plan to fix every issue and upgrade the CRM.

---

## Part 1: Audit Findings

### 1. Linkage & Wiring Audit (`crm/index.html` ↔ `crm.ts` ↔ `db.ts`)

| # | Severity | Finding | Location | Root Cause & Impact |
| :--- | :--- | :--- | :--- | :--- |
| **L1** | **Critical** | **"Edit Profile" button in Customer 360 Drawer throws `ReferenceError`** | [`crm/index.html:1023`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L1023-L1025) vs. [`crm.ts:387`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm.ts#L387-L441) | The button calls `onclick="openEditProfileModal()"`, which does not exist in `crm/index.html` (nor does `#modal-edit-profile`), even though `PATCH /api/crm/customers/:id/profile` is implemented on the backend. |
| **L2** | **High** | **Customer 360 Drawer hardcodes `$9.99 / month` for every customer** | [`crm/index.html:1051`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L1051), [`crm/index.html:2055`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L2055-L2101), [`crm.ts:345`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm.ts#L345-L370) | `#drawer-billing-info` contains static HTML `$9.99 / month` and is never updated in `openCustomer360()`. Moreover, `GET /api/crm/customers/:id` does not include the customer's active `subscription` record (`amount_cents`, `currency`, `billing_interval`). |
| **L3** | **Medium** | **Global Search input (`#global-search`) does nothing visible outside the Customers tab** | [`crm/index.html:178`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L178), [`crm/index.html:2047`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L2047-L2052) | Typing in `#global-search` while on Dashboard, Outreach, Telemetry, or SEO updates `#customers-table-body` in the background while keeping `#tab-customers` hidden. |
| **L4** | **Medium** | **Subscriptions tab (`#tab-subscriptions`) renders unsubscribed Leads (`none`)** | [`crm/index.html:1911`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L1911), [`crm/index.html:2008`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L2008-L2030) | `renderSubscriptionsTable(allCustomers)` renders every row from `/api/crm/customers`, including leads with `subscription_status = 'none'` and `$0.00`, and displays raw account IDs (`acc_...`) without customer name/email. |
| **L5** | **Low** | **Invalid Lucide icon name `'TrendingUp'` in SEO Forecasting KPI card** | [`crm/index.html:2984`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L2984) | Passes PascalCase `'TrendingUp'` instead of `'trending-up'`, causing Lucide to skip rendering the icon on the "Forecast Clicks/mo" card. |
| **L6** | **Low** | **Outreach URL fallback can produce `https://https://...` & stale automation header labels** | [`crm/index.html:2570`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L2570), [`crm/index.html:895`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L895), [`crm/index.html:960`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L960) | If `row.url` is empty and `row.website` starts with `https://`, `safeUrl` becomes `https://https://...`. Also, `#tab-automations` headers say `A1–A20` and `A1–A15` whereas the registry runs `A1–A21`. |

---

### 2. Stat & Report Reconciliation Audit

> [!CAUTION]
> **Six stat reconciliation bugs** currently cause MRR/ARR, customer counts, cohort funnel bars, and telemetry counters to diverge from the underlying SQLite data.

1. **R1 — `getCrmStats()` MRR & ARR Formula Miscomputes 6-Month, Lifetime, Giveaway, and Multi-Row Subscriptions ([`db.ts:1203–1215`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1203-L1215)):**
   - **6-Month plans (`billing_interval IN ('6 months', '6-month', 'six_month')`):** The `CASE` statement only checks `WHEN s.billing_interval = 'year' THEN ROUND(s.amount_cents / 12) ELSE s.amount_cents END`. A 6-month plan (`$47.99` / `£38.99`) falls into `ELSE` and is counted as 100% monthly revenue (**6× MRR inflation** instead of `ROUND(s.amount_cents / 6.0)`).
   - **Lifetime plans (`billing_interval = 'lifetime'` or `plan = 'lifetime'`):** One-time `$199.00` lifetime purchases (`make-me-paid` or VIP grants) fall into `ELSE` and add `$199.00/mo` (`$2,388.00/yr` ARR) to recurring revenue! Lifetime plans are one-time revenue (`0` MRR, tracked in LTV/Total Revenue).
   - **Free Giveaway plans (`plan = 'giveaway_6m'`):** `activeSubscriptions` in `getCrmStats()` explicitly excludes `e.plan != 'giveaway_6m'` ([`db.ts:1177`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1177)), but `upsertEntitlement()` ([`db.ts:916–933`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L916-L933)) inserts an `active` row into `subscriptions` with `amount_cents = 1199` (`$11.99/mo`), inflating MRR for `$0` giveaway redemptions.
   - **Duplicate `subscriptions` rows per account:** Calling `POST /api/crm/customers/:id/grant` ([`crm.ts:456–475`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm.ts#L456-L475)) or `POST /api/crm/subscriptions` ([`crm.ts:601–620`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm.ts#L601-L620)) calls `repo.upsertEntitlement(...)` (which inserts `sub_${account_id}`) AND THEN calls `repo.upsertSubscription({ id: 'sub_' + randomToken(8), ... })`. This creates **two active `subscriptions` rows for one customer**, double-counting their MRR.

2. **R2 — `upsertEntitlement()` Overwrites Real Subscription Amounts with Hardcoded USD Defaults ([`db.ts:916–933`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L916-L933)):**
   - Every call to `upsertEntitlement()` unconditionally upserts `sub_${e.account_id}` with hardcoded `amount_cents: e.plan === "annual" ? 6499 : e.plan === "six_month" ? 4799 : 1199` and `currency: "usd"`.
   - If a customer already has a real subscription row (e.g., `£49.99` GBP or a custom price passed to `POST /api/crm/subscriptions`), `upsertEntitlement()` either overwrites it or creates a second conflicting row.
   - **Fix:** `upsertEntitlement()` should only create a fallback `subscriptions` row when no subscription exists for `e.account_id`, should set `amount_cents = 0` for `giveaway_6m`, `trialing`, `none`, or `lifetime`, and `upsertSubscription()` should deduplicate/consolidate per `account_id` when updating an account's primary subscription.

3. **R3 — `listCustomers()` Duplicates Customer Rows & Mismatches `total` ([`db.ts:1104–1140`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1104-L1140)):**
   - `totalRow` joins `accounts a LEFT JOIN entitlements e ON a.id = e.account_id` (1-to-1).
   - `customers` joins `accounts a LEFT JOIN entitlements e ON a.id = e.account_id LEFT JOIN subscriptions s ON a.id = s.account_id` (1-to-many).
   - Whenever an account has 2+ rows in `subscriptions`, `listCustomers()` returns duplicate rows for the same account and `Showing X of Y accounts` shows more rows than `total`!
   - **Fix:** Join only the most recent subscription per account (`LEFT JOIN subscriptions s ON s.id = (SELECT s2.id FROM subscriptions s2 WHERE s2.account_id = a.id ORDER BY s2.updated_at DESC, s2.rowid DESC LIMIT 1)`).

4. **R4 — Cohort Funnel Distribution Does Not Sum to `totalCustomers` ([`db.ts:1174–1180`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1174-L1180), [`crm/index.html:285–325`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L285-L325)):**
   - In `getCrmStats()`, `leads_count` uses `OR a.lifecycle_stage = 'lead'`, which overlaps with `trialing_subs` or `canceled_subs` if an account's `lifecycle_stage` wasn't updated when their entitlement changed.
   - Furthermore, the Dashboard "Subscription Funnel & Cohort Health" card divides `Active`, `Trialing`, `Past Due`, and `Canceled` by `stats.totalCustomers` (which includes `leadsCount` and `giveaway_6m`), but does not display a **Leads / Free Tier** bar—so the bars never reconcile to `totalCustomers`.
   - **Fix:** Make cohort buckets mutually exclusive in `getCrmStats()` (`Active Paid`, `Trialing`, `Past Due / Dunning`, `Churned / Canceled`, and `Leads & Free / Giveaway`) so their sum equals `totalCustomers` (`100%`), and render the **Leads & Free Accounts** bar + total counter on the Dashboard cohort card.

5. **R5 — Telemetry "Scans Completed" and "Checkouts & Purchases" Cards Add `started + completed` Together ([`crm/index.html:1559–1560`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L1559-L1560)):**
   - `#tel-stat-scans` is titled **"Scans Completed"**, but JS sets it to `(funnel.scan_started || 0) + (funnel.scan_completed || 0)`, double-counting every completed scan.
   - `#tel-stat-checkouts` is titled **"Checkouts & Purchases"**, and JS sets it to `(funnel.checkout_started || 0) + (funnel.purchase_completed || 0)`, adding cart starts and completed purchases into one number.
   - **Fix:** Display `funnel.scan_completed` as the primary metric on `#tel-stat-scans` with `${funnel.scan_started} started` as the sublabel, and `funnel.purchase_completed` as the primary metric on `#tel-stat-checkouts` with `${funnel.checkout_started} checkouts started` as the sublabel.

6. **R6 — Initial Sidebar Badge Mismatch (`crm/index.html:105, 112`):**
   - `#nav-email-actions-badge` is hardcoded to `9` in HTML while `db.ts` seeds `12` records. Include `outreachTotal` and `emailActionsTotal` directly in `/api/crm/stats` so sidebar badges reconcile immediately on first paint.

---

### 3. UI/UX, Simplicity & Responsiveness Audit

1. **U1 — Replace 5-Step `window.prompt()` Chain in Email Actions with a Proper Modal ([`crm/index.html:1766–1776`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L1766-L1776)):**
   - Clicking **"Log Email / Portal Action"** currently opens 5 consecutive browser `prompt()` dialogs. We will replace this with a clean `#modal-add-email-action` modal with proper form validation, project/action-type dropdowns, and one-click submission.
2. **U2 — Add **"Edit Customer Profile"** Modal (`#modal-edit-profile`) Wired to `PATCH /api/crm/customers/:id/profile`:**
   - Allows editing customer `name`, `email`, `country`, `lead_device`, `lifecycle_stage`, and `health_score` directly from the Customer 360 drawer.
3. **U3 — Keyboard (`Escape`) & Backdrop Click-to-Close + Non-Blocking Toast Notifications:**
   - Pressing `Escape` or clicking the backdrop overlay will cleanly close `#drawer-360` and any open modal.
   - Add a sleek, non-blocking toast notification component (`showToast(msg, variant)`) for copy-to-clipboard, profile saves, device revocations/restorations, and automation triggers instead of jarring `alert()` popups.
4. **U4 — Mobile & Tablet Responsive Polish + Missing Status Badges (`crm/index.html`):**
   - Upgrade inner 2-column grids in modals and the 360 Drawer to `grid-cols-1 sm:grid-cols-2`.
   - Make fixed `w-64` / `w-80` search inputs responsive (`w-full sm:w-64`).
   - Add `.badge-paused`, `.badge-disputed`, and `.badge-lead` CSS classes so all entitlement and lifecycle states render with distinct, high-contrast pills.

---

### 4. Performance & Efficiency Audit

```mermaid
flowchart LR
  subgraph Current["Current Bottlenecks"]
    A1["6 Parallel Fetches on Every Load & Modal Save"] --> B1["18 SQLite Tables Missing Secondary Indexes"]
    B1 --> C1["Correlated Subqueries on devices per Customer Row"]
    C1 --> D1["48 PRAGMA Queries on Every new SeoStore(db)"]
  end
  subgraph Optimized["Target Architecture"]
    A2["Lazy Tab Fetching + Unified /api/crm/stats"] --> B2["14 Covering SQLite Indexes on Foreign Keys & Timestamps"]
    B2 --> C2["Single Pre-Aggregated JOIN in listCustomers()"]
    C2 --> D2["WeakSet Schema Guard (0 Repeated PRAGMAs)"]
  end
```

1. **P1 — Add 14 Missing SQLite Indexes on Core CRM Tables ([`db.ts:215–445`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L215-L445)):**
   - Add covering `CREATE INDEX IF NOT EXISTS` statements for:
     - `idx_devices_account_revoked ON devices(account_id, revoked, last_seen DESC)`
     - `idx_entitlements_status_plan ON entitlements(status, plan)`
     - `idx_subscriptions_account_status ON subscriptions(account_id, status, updated_at DESC)`
     - `idx_invoices_account_created ON invoices(account_id, created_at DESC)`
     - `idx_activities_account_created ON activities(account_id, created_at DESC)`
     - `idx_activities_created ON activities(created_at DESC)`
     - `idx_admin_notes_account_created ON admin_notes(account_id, created_at DESC)`
     - `idx_analytics_events_name_created ON analytics_events(event_name, created_at DESC)`
     - `idx_analytics_events_created ON analytics_events(created_at DESC)`
     - `idx_crash_reports_created ON crash_reports(created_at DESC)`
     - `idx_support_tickets_created ON support_tickets(created_at DESC)`
     - `idx_outreach_logs_status_reached ON outreach_logs(status, reached_out_at DESC)`
     - `idx_email_actions_type_actioned ON email_automation_logs(action_type, actioned_at DESC)`
2. **P2 — Eliminate Correlated Subqueries in `listCustomers()` & Consolidate `analytics_events` Aggregations ([`db.ts:1111–1305`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts#L1111-L1305)):**
   - Replace the per-row `(SELECT COUNT(*) FROM devices ...)` and `(SELECT MAX(last_seen) FROM devices ...)` correlated subqueries with a single grouped `LEFT JOIN` on `devices`.
   - Consolidate the 6 separate `SELECT COUNT(*) FROM analytics_events` queries in `getCrmStats()` into a single conditional `SUM(CASE ...)` query over `analytics_events`.
3. **P3 — Guard `ensureSeoSchema(db)` and `purgeCrossProjectBacklinks()` with a Per-DB `WeakSet` ([`seo/store.ts:718–721`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/store.ts#L718-L721)):**
   - Track initialized `DatabaseSync` instances in a `WeakSet<DatabaseSync>` so `new SeoStore(repo.db)` runs the 48 `PRAGMA` migrations and initial cross-project backlink cleanup **only once per database connection** instead of on every request.
4. **P4 — Lazy Tab Data Loading on the Frontend ([`crm/index.html:1522–1531`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html#L1522-L1531)):**
   - On initial boot (and post-mutation refresh), load `loadStats()` and `loadCustomers()` immediately, update sidebar badges from `stats`, and only fetch `loadOutreach()`, `loadEmailActions()`, `loadTelemetry()`, or `loadActivities()` if their tab is currently visible (or when the user switches to that tab).

---

## Part 2: Proposed Code Changes

### 1. Database & Reconciliation Fixes ([`server/src/db.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/db.ts))
- **`initSchema()` (`db.ts:390–445`):** Add the 14 secondary indexes across `devices`, `entitlements`, `subscriptions`, `invoices`, `activities`, `admin_notes`, `analytics_events`, `crash_reports`, `support_tickets`, `outreach_logs`, and `email_automation_logs`.
- **`upsertEntitlement()` & `upsertSubscription()` (`db.ts:900–965`):**
  - Stop overwriting existing subscription prices with hardcoded USD numbers when `upsertEntitlement()` is called; only insert a fallback `sub_${account_id}` row if no subscription row exists for that `account_id`, and set `amount_cents = 0` for `giveaway_6m`, `none`, or `trialing`.
  - In `upsertSubscription()`, keep a single canonical active subscription row per `account_id` (`sub_${account_id}` or matching `account_id`) so granting or creating a subscription never leaves duplicate active rows.
- **`listCustomers()` (`db.ts:1100–1160`):**
  - Join only the latest subscription row per `account_id` and a pre-aggregated `devices` subquery so `customers.length` always reconciles with `total` and executes without correlated subqueries.
- **`getCrmStats()` (`db.ts:1165–1335`):**
  - Fix MRR calculation:
    - Exclude `lifetime` and `giveaway_6m` from recurring MRR.
    - Divide `year` / `annual` intervals by `12` (`ROUND(s.amount_cents / 12.0)`).
    - Divide `6 months` / `6-month` / `six_month` intervals by `6` (`ROUND(s.amount_cents / 6.0)`).
    - Deduplicate by `account_id` (`JOIN entitlements e ON s.account_id = e.account_id WHERE e.status = 'active' AND e.plan NOT IN ('giveaway_6m', 'lifetime')`).
  - Make cohort counts (`leadsCount`, `activeSubscriptions`, `trialingSubscriptions`, `pastDueSubscriptions`, `canceledSubscriptions`) mutually exclusive and exhaustive across `totalCustomers`.
  - Consolidate `analytics_events` download/install counts into a single pass and include `outreachTotal` and `emailActionsTotal` for instant sidebar badge hydration.

### 2. CRM Router Enhancements ([`server/src/crm.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/crm.ts))
- **`GET /api/crm/customers/:id` (`crm.ts:345–370`):**
  - Include `subscription` (the customer's latest row from `subscriptions`) in the response payload so the Customer 360 Drawer displays the exact `amount_cents`, `currency`, and `billing_interval`.
- **`POST /api/crm/customers/:id/grant` (`crm.ts:444–500`) & `POST /api/crm/subscriptions` (`crm.ts:553–645`):**
  - Use deterministic `sub_${accountId}` (or existing `stripe_subscription_id`) when calling `repo.upsertSubscription(...)` so administrative grants update the customer's subscription in place rather than creating duplicate rows.

### 3. SEO Store Schema Guard ([`server/src/seo/store.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/src/seo/store.ts))
- Use a module-level `WeakSet<DatabaseSync>` (`initializedDbs`) so `ensureSeoSchema(db)` and the initial `purgeCrossProjectBacklinks()` run once per SQLite database instance.

### 4. CRM Frontend Upgrades ([`server/public/crm/index.html`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/public/crm/index.html))
- **Linkage & Modals:**
  - Add `#modal-edit-profile` and `openEditProfileModal()` / `submitEditProfile()` wired to `PATCH /api/crm/customers/:id/profile`.
  - Replace the 5-step `promptAddEmailAction()` dialog chain with `#modal-add-email-action` and `submitAddEmailAction()`.
  - Update `openCustomer360()` to populate `#drawer-billing-info` from the customer's real subscription (`$0.00 (Free / Lead)`, `$199.00 (Lifetime VIP)`, or `$XX.XX / interval`).
  - Update `#global-search` so typing while on another tab automatically switches to Customer Directory (or filters the active view).
  - Update `renderSubscriptionsTable()` to filter to actual subscription agreements (with a toggle to view all accounts) and show customer name + email alongside account ID.
  - Fix `TrendingUp` -> `trending-up`, `safeUrl` protocol normalization, and `A1–A21` labels.
- **Reconciliation in UI:**
  - Add the **Leads & Free Accounts** cohort bar to the Dashboard "Subscription Funnel & Cohort Health" card so all cohort bars sum to `100%` of `totalCustomers`.
  - Fix `#tel-stat-scans` (`funnel.scan_completed` with `funnel.scan_started` sublabel) and `#tel-stat-checkouts` (`funnel.purchase_completed` with `funnel.checkout_started` sublabel).
- **UX, Responsiveness & Lazy Refresh:**
  - Add `Escape` key and backdrop click-outside handlers for `#drawer-360` and all modals.
  - Add non-blocking toast notifications (`showToast()`).
  - Add `.badge-paused`, `.badge-disputed`, and `.badge-lead` styles and responsive `grid-cols-1 sm:grid-cols-2` layouts.
  - Optimize `refreshData()` to lazy-load hidden tab tables on demand while keeping sidebar badges synced via `/api/crm/stats`.

---

## Part 3: Verification Plan

1. **Automated Test Suite (`server/`):**
   - Run `npm test` in `server/` to verify all existing 59 tests pass.
   - Add targeted unit/integration assertions in [`server/test/crm.test.ts`](file:///c:/Users/Benjamin/Downloads/desktop_cleaner/server/test/crm.test.ts) verifying:
     - MRR reconciliation across monthly, 6-month (`/ 6`), annual (`/ 12`), lifetime (`0` MRR), and `giveaway_6m` (`0` MRR) plans.
     - Granting or creating subscriptions does not duplicate rows in `listCustomers()` or double-count MRR in `getCrmStats()`.
     - Cohort counts in `getCrmStats()` sum to `totalCustomers`.
     - `GET /api/crm/customers/:id` returns `subscription` details and `PATCH /api/crm/customers/:id/profile` round-trips cleanly.
2. **Frontend & Build Verification:**
   - Parse and validate all inline JavaScript blocks in `server/public/crm/index.html` (zero syntax or reference errors) and verify every `onclick` / `data-*` handler resolves to a defined function.
