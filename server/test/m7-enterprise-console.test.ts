import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), ".."));

import { openDb } from "../src/db.js";
import { createApp } from "../src/app.js";
import {
  PRICING_BY_CURRENCY,
  getMaxDevicesForPlan,
  getPlanDetails,
  getPricingForCountryOrCurrency,
  isTeamPlanId,
  normalizePlanId,
} from "../src/pricing.js";
import { handleStripeWebhook, syncSubscription } from "../src/stripe.js";
import { formatCsvCell } from "../src/enterprise.js";
import { sendRenewalReminderEmail, sendSubscriptionEmail, setEmailTestHook } from "../src/email.js";
import { sha256 } from "../src/tokens.js";

const { privateKey } = generateKeyPairSync("ed25519");
const ORIGIN = "https://sweeprcleaner.com";

function makeMockStripe() {
  const createdCheckoutSessions: any[] = [];
  const createdSubscriptions: any[] = [];
  const createdPrices: any[] = [];

  const mockStripe: any = {
    customers: {
      list: async () => ({ data: [] }),
      create: async (params: any) => ({ id: `cus_ent_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, ...params }),
      update: async (id: string, params: any) => ({ id, ...params }),
      retrieve: async (id: string) => ({ id, deleted: false, email: "it@corp.test" }),
    },
    products: {
      list: async () => ({ data: [{ id: "prod_sweepr_pro", name: "SWEEPR Cleaner Pro", active: true }] }),
      create: async (params: any) => ({ id: "prod_sweepr_created", ...params }),
    },
    prices: {
      list: async () => ({ data: [] }),
      create: async (params: any) => {
        const p = { id: `price_ent_${createdPrices.length + 1}`, ...params };
        createdPrices.push(p);
        return p;
      },
    },
    coupons: {
      retrieve: async (id: string) => ({ id, valid: true, percent_off: 20 }),
      create: async (params: any) => ({ id: params.id || "coup_ent" }),
    },
    checkout: {
      sessions: {
        create: async (params: any) => {
          const s = {
            id: `cs_ent_${createdCheckoutSessions.length + 1}`,
            url: `https://checkout.stripe.test/session/${createdCheckoutSessions.length + 1}`,
            ...params,
          };
          createdCheckoutSessions.push(s);
          return s;
        },
      },
    },
    paymentIntents: {
      retrieve: async (id: string) => ({ id, status: "succeeded", amount: 12999, currency: "usd", metadata: {} }),
    },
    subscriptions: {
      create: async (params: any) => {
        const sub = {
          id: `sub_ent_${createdSubscriptions.length + 1}`,
          status: "incomplete",
          livemode: false,
          latest_invoice: {
            payment_intent: {
              id: `pi_ent_${createdSubscriptions.length + 1}`,
              client_secret: `pi_ent_secret_${createdSubscriptions.length + 1}`,
              status: "requires_payment_method",
            },
          },
          ...params,
        };
        createdSubscriptions.push(sub);
        return sub;
      },
      retrieve: async (id: string) => ({
        id,
        customer: "cus_ent_webhook",
        status: "active",
        currency: "usd",
        metadata: { plan: "team_25" },
        items: {
          data: [
            {
              price: {
                id: "price_team_25",
                unit_amount: 25999,
                recurring: { interval: "year", interval_count: 1 },
              },
            },
          ],
        },
        current_period_end: Math.floor(Date.now() / 1000) + 365 * 86400,
      }),
    },
  };

  return { mockStripe, createdCheckoutSessions, createdSubscriptions, createdPrices };
}

function setup(overrides: Record<string, unknown> = {}) {
  const { mockStripe, createdCheckoutSessions, createdSubscriptions, createdPrices } = makeMockStripe();
  const repo = openDb(":memory:");
  const app = createApp({
    repo,
    signingKey: privateKey,
    stripe: mockStripe,
    config: {
      publicUrl: ORIGIN,
      stripeWebhookSecret: "",
      priceActivation: "",
      priceMonthly: "",
      trialDays: 7,
      tokenTtlHours: 72,
      maxDevicesPc: 5,
      maxDevicesMobile: 5,
      devEndpoints: false,
      pastDueGraceDays: 3,
      sessionSecret: "m7-test-session-secret",
      crmAdminUser: "admin",
      crmAdminPassword: "test-admin-password",
      ...overrides,
    },
  });

  return { repo, app, mockStripe, createdCheckoutSessions, createdSubscriptions, createdPrices };
}

function provisionTeamAccount(
  repo: ReturnType<typeof openDb>,
  opts: { id: string; email: string; plan: "team_10" | "team_25" | "team_100"; name?: string }
) {
  const refreshToken = `rt_${opts.id}_${sha256(opts.id).slice(0, 12)}`;
  repo.createAccount(opts.id, sha256(refreshToken), opts.email);
  repo.upsertEntitlement({
    account_id: opts.id,
    stripe_subscription_id: `sub_${opts.id}`,
    status: "active",
    plan: opts.plan,
    current_period_end: Math.floor(Date.now() / 1000) + 365 * 86400,
    cancel_at_period_end: 0,
  });
  const org = repo.ensureOrganizationForAccount(opts.id, { plan: opts.plan, name: opts.name });
  const adminKey = repo.ensureInitialOrgAdminKey(org.id);
  return { accountId: opts.id, refreshToken, org, adminKey: adminKey!.rawKey, adminKeyId: adminKey!.id };
}

describe("M7 Enterprise Multi-Seat SKUs & Admin Console", () => {
  test("all 30 currencies expose team_10, team_25, team_100 with valid minor units, zero-decimal formatting, and maxDevices", async () => {
    const entries = Object.entries(PRICING_BY_CURRENCY);
    assert.equal(entries.length, 30);

    for (const [cur, cfg] of entries) {
      assert.ok(Number.isInteger(cfg.team10Amount) && cfg.team10Amount > cfg.annualAmount, `${cur} team10Amount invalid`);
      assert.ok(Number.isInteger(cfg.team25Amount) && cfg.team25Amount > cfg.team10Amount, `${cur} team25Amount invalid`);
      assert.ok(Number.isInteger(cfg.team100Amount) && cfg.team100Amount > cfg.team25Amount, `${cur} team100Amount invalid`);

      const loc = getPricingForCountryOrCurrency(null, cur);
      assert.equal(loc.plans.team_10.maxDevices, 10);
      assert.equal(loc.plans.team_25.maxDevices, 25);
      assert.equal(loc.plans.team_100.maxDevices, 100);
      assert.equal(loc.plans.team_10.billingInterval, "year");
      assert.equal(loc.plans.team_25.stripeMode, "subscription");
      assert.equal(loc.plans.team_100.refundWindowDays, 30);

      if (cfg.zeroDecimal) {
        assert.ok(!loc.team10Formatted.includes("."), `${cur} team10Formatted should not contain decimals`);
        assert.ok(!loc.team25Formatted.includes("."), `${cur} team25Formatted should not contain decimals`);
        assert.ok(!loc.team100Formatted.includes("."), `${cur} team100Formatted should not contain decimals`);
      }
    }

    assert.equal(normalizePlanId("team_10"), "team_10");
    assert.equal(normalizePlanId("team-25"), "team_25");
    assert.equal(normalizePlanId("enterprise"), "team_100");
    assert.equal(getMaxDevicesForPlan("team_10", 5), 10);
    assert.equal(getMaxDevicesForPlan("team_25", 5), 25);
    assert.equal(getMaxDevicesForPlan("team_100", 5), 100);

    const usd = getPricingForCountryOrCurrency("US", "usd");
    assert.equal(getPlanDetails("team_10", usd).unitAmount, usd.team10Amount);

    const { app } = setup();
    const cfgRes = await app.request("/api/checkout-config?currency=jpy");
    assert.equal(cfgRes.status, 200);
    const cfg: any = await cfgRes.json();
    assert.equal(cfg.plans.team_10.maxDevices, 10);
    assert.equal(cfg.plans.team_25.maxDevices, 25);
    assert.equal(cfg.plans.team_100.maxDevices, 100);
    assert.equal(cfg.plans.team_10.interval, "year");
  });

  test("checkout routes, syncSubscription, and checkout.session.completed preserve team_* SKUs and auto-provision org + admin key", async () => {
    const { repo, app, mockStripe, createdCheckoutSessions, createdSubscriptions } = setup();

    // 1. /api/create-subscription bills annual team_25 amount
    const createRes = await app.request("/api/create-subscription", {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN },
      body: JSON.stringify({
        email: "it-buyer@acme.test",
        plan: "team_25",
        country: "US",
        paymentMethod: "card",
      }),
    });
    assert.equal(createRes.status, 200);
    const lastSub = createdSubscriptions[createdSubscriptions.length - 1];
    assert.equal(lastSub.items[0].price_data.unit_amount, 25999);
    assert.equal(lastSub.items[0].price_data.recurring.interval, "year");
    assert.equal(lastSub.metadata.plan, "team_25");
    assert.equal(lastSub.metadata.seat_limit, "25");

    // 2. /v1/checkout bills team_100 annual amount
    const accRes = await app.request("/v1/accounts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ device_id: "a".repeat(64), device_type: "pc", email: "cto@bigcorp.test" }),
    });
    const acc: any = await accRes.json();
    const v1CheckoutRes = await app.request("/v1/checkout", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${acc.refresh_token}` },
      body: JSON.stringify({ device_id: "a".repeat(64), plan: "team_100", country: "GB" }),
    });
    assert.equal(v1CheckoutRes.status, 200);
    const lastSession = createdCheckoutSessions[createdCheckoutSessions.length - 1];
    assert.equal(lastSession.line_items[0].price_data.unit_amount, 59999);
    assert.equal(lastSession.subscription_data.metadata.plan, "team_100");

    // 3. syncSubscription preserves team_10 (never clobbered to "annual") and creates org + admin key
    syncSubscription(repo, {
      id: "sub_team10_sync",
      customer: "cus_team10_sync",
      status: "active",
      currency: "usd",
      metadata: { account_id: acc.account_id, plan: "team_10" },
      items: {
        data: [{ price: { id: "price_t10", unit_amount: 12999, recurring: { interval: "year", interval_count: 1 } } }],
      },
      current_period_end: Math.floor(Date.now() / 1000) + 365 * 86400,
    } as any);

    const ent = repo.entitlement(acc.account_id);
    assert.equal(ent?.plan, "team_10");
    const org = repo.organizationByOwner(acc.account_id);
    assert.ok(org, "syncSubscription must auto-provision organization");
    assert.equal(org!.seat_limit, 10);
    assert.equal(repo.listOrgAdminTokens(org!.id).length, 1);

    // 4. Webhook checkout.session.completed provisions team_25 org
    await handleStripeWebhook(mockStripe, repo, {
      id: "evt_team25_wh_1",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_team25_wh_1",
          mode: "subscription",
          subscription: "sub_team25_wh_1",
          customer: "cus_ent_webhook",
          customer_details: { email: "ops@team25.test", name: "Team 25 Corp" },
          metadata: { plan: "team_25" },
        },
      },
    } as any);

    const whAcc = repo.accountByEmail("ops@team25.test");
    assert.ok(whAcc);
    assert.equal(repo.entitlement(whAcc!.id)?.plan, "team_25");
    const whOrg = repo.organizationByOwner(whAcc!.id);
    assert.ok(whOrg);
    assert.equal(whOrg!.seat_limit, 25);
    assert.equal(repo.listOrgAdminTokens(whOrg!.id).length, 1);
  });

  test("security: enforces 401 unauth, rejects invalid/revoked org_adm_ keys, blocks device-token escalation, cross-org IDOR, and CSRF", async () => {
    const { repo, app } = setup();
    const orgA = provisionTeamAccount(repo, { id: "acc_org_a", email: "admin@orga.test", plan: "team_10", name: "Org A" });
    const orgB = provisionTeamAccount(repo, { id: "acc_org_b", email: "admin@orgb.test", plan: "team_10", name: "Org B" });

    // Consumer account should be rejected with 403
    const consumerToken = "rt_consumer_only";
    repo.createAccount("acc_consumer", sha256(consumerToken), "consumer@example.test");
    repo.upsertEntitlement({
      account_id: "acc_consumer",
      stripe_subscription_id: "sub_consumer",
      status: "active",
      plan: "annual",
      current_period_end: Math.floor(Date.now() / 1000) + 86400 * 30,
      cancel_at_period_end: 0,
    });

    // 1. Unauthenticated requests return 401
    for (const ep of ["/v1/org/summary", "/api/enterprise/overview", "/api/enterprise/seats", "/v1/org/export/csv", "/v1/org/export/mdm"]) {
      const r = await app.request(ep);
      assert.equal(r.status, 401, `${ep} must return 401 unauthenticated`);
    }

    // 2. Random / forged org_adm_ key returns 401
    const badKeyRes = await app.request("/v1/org/summary", {
      headers: { authorization: "Bearer org_adm_forged_random_key_1234567890" },
    });
    assert.equal(badKeyRes.status, 401);

    // 3. Consumer account returns 403 enterprise_plan_required
    const consumerRes = await app.request("/v1/org/summary", {
      headers: { authorization: `Bearer ${consumerToken}` },
    });
    assert.equal(consumerRes.status, 403);

    // 4. Org Admin Key login sets signed cookie; revoking key invalidates both key and cookie
    const loginRes = await app.request("/v1/org/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json", origin: ORIGIN },
      body: JSON.stringify({ token: orgA.adminKey }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get("set-cookie") || "";
    const orgCookie = setCookie.match(/sweepr_org_session=[^;\s]+/)?.[0];
    assert.ok(orgCookie, "Expected sweepr_org_session cookie");

    // 5. CSRF check: cookie-authenticated mutation with foreign Origin returns 403
    const csrfRes = await app.request("/v1/org/seats/assign", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: orgCookie!,
        origin: "https://evil.example",
      },
      body: JSON.stringify({ seat_label: "Evil Laptop" }),
    });
    assert.equal(csrfRes.status, 403);

    const fetchSiteCsrfRes = await app.request("/v1/org/settings", {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        cookie: orgCookie!,
        "sec-fetch-site": "cross-site",
      },
      body: JSON.stringify({ name: "Hijacked Org" }),
    });
    assert.equal(fetchSiteCsrfRes.status, 403);

    // 6. Managed device token privilege escalation block!
    const mdmRes = await app.request("/v1/org/mdm-tokens", {
      method: "POST",
      headers: { "content-type": "application/json", cookie: orgCookie!, origin: ORIGIN },
      body: JSON.stringify({ label: "Win11 Policy" }),
    });
    assert.equal(mdmRes.status, 200);
    const mdmJson: any = await mdmRes.json();

    const redeemRes = await app.request("/api/device-link/redeem", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token: mdmJson.token,
        device_id: "managed-endpoint-1",
        device_type: "pc",
        platform: "windows",
      }),
    });
    assert.equal(redeemRes.status, 200);
    const managedDeviceCreds: any = await redeemRes.json();
    assert.ok(managedDeviceCreds.refresh_token);

    // Managed device token MUST be rejected from Org Admin Console routes
    const escRes1 = await app.request("/v1/org/summary", {
      headers: { authorization: `Bearer ${managedDeviceCreds.refresh_token}` },
    });
    assert.equal(escRes1.status, 403);
    const escRes2 = await app.request("/api/enterprise/seats", {
      headers: { authorization: `Bearer ${managedDeviceCreds.refresh_token}` },
    });
    assert.equal(escRes2.status, 403);
    const escRes3 = await app.request("/v1/org/mdm-tokens", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${managedDeviceCreds.refresh_token}` },
      body: JSON.stringify({ label: "Escalated" }),
    });
    assert.equal(escRes3.status, 403);

    // 7. Cross-org IDOR protection: Org B cannot revoke Org A's device or MDM token
    const idorRevoke = await app.request("/v1/org/seats/managed-endpoint-1", {
      method: "DELETE",
      headers: { authorization: `Bearer ${orgB.adminKey}` },
    });
    assert.equal(idorRevoke.status, 404);
    const idorMdmDel = await app.request(`/v1/org/mdm-tokens/${mdmJson.id}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${orgB.adminKey}` },
    });
    assert.equal(idorMdmDel.status, 404);

    // Org A still has 1 active device
    const summaryA: any = await (
      await app.request("/v1/org/summary", { headers: { authorization: `Bearer ${orgA.adminKey}` } })
    ).json();
    assert.equal(summaryA.seats_used, 1);

    // 8. Mint second admin key, revoke first admin key -> first key & its cookie both fail 401
    const secondKeyRes = await app.request("/v1/org/admin-keys", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${orgA.adminKey}` },
      body: JSON.stringify({ label: "Backup Key" }),
    });
    assert.equal(secondKeyRes.status, 200);
    const secondKeyJson: any = await secondKeyRes.json();

    const revokeFirstKey = await app.request(`/v1/org/admin-keys/${orgA.adminKeyId}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${secondKeyJson.token}` },
    });
    assert.equal(revokeFirstKey.status, 200);

    assert.equal(
      (await app.request("/v1/org/summary", { headers: { authorization: `Bearer ${orgA.adminKey}` } })).status,
      401
    );
    assert.equal(
      (await app.request("/v1/org/summary", { headers: { cookie: orgCookie! } })).status,
      401
    );
    assert.equal(
      (await app.request("/v1/org/summary", { headers: { authorization: `Bearer ${secondKeyJson.token}` } })).status,
      200
    );
  });

  test("seat quota lifecycle: 10 enrollments via ptk_org_..., 11th blocked (403 device_limit), revoke frees seat, 11th enrolls, MDM token revoke blocks future enrolls", async () => {
    const { repo, app } = setup();
    const orgA = provisionTeamAccount(repo, { id: "acc_fleet_10", email: "fleet@corp.test", plan: "team_10", name: "Fleet Corp" });

    const mdmRes = await app.request("/v1/org/mdm-tokens", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${orgA.adminKey}` },
      body: JSON.stringify({ label: "Intune Fleet Rollout" }),
    });
    assert.equal(mdmRes.status, 200);
    const mdmData: any = await mdmRes.json();
    assert.match(mdmData.token, /^ptk_org_[A-Za-z0-9_-]{20,64}$/);

    // Enroll 10 devices using multi-use ptk_org_ token
    let firstDeviceToken = "";
    for (let i = 1; i <= 10; i++) {
      const r = await app.request("/api/device-link/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          token: mdmData.token,
          device_id: `win-endpoint-${i}`,
          device_type: "pc",
          device_name: `WIN-WS-${i}`,
          platform: "windows",
        }),
      });
      assert.equal(r.status, 200, `Enrollment ${i}/10 failed`);
      const body: any = await r.json();
      assert.equal(body.plan, "team_10");
      assert.equal(body.token.split(".").length, 3);
      if (i === 1) firstDeviceToken = body.refresh_token;
    }

    // 11th device must be blocked with 403 device_limit
    const eleventhBlocked = await app.request("/api/device-link/redeem", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token: mdmData.token,
        device_id: "win-endpoint-11",
        device_type: "pc",
        platform: "windows",
      }),
    });
    assert.equal(eleventhBlocked.status, 403);
    const err11: any = await eleventhBlocked.json();
    assert.equal(err11.error, "device_limit");

    // Revoke win-endpoint-1 via admin console
    const revokeRes = await app.request("/api/enterprise/devices/win-endpoint-1", {
      method: "DELETE",
      headers: { authorization: `Bearer ${orgA.adminKey}` },
    });
    assert.equal(revokeRes.status, 200);
    const revJson: any = await revokeRes.json();
    assert.equal(revJson.seats_used, 9);
    assert.equal(revJson.seats_max, 10);

    // Revoked device's token is immediately rejected by /v1/entitlement
    const revokedEntitlement = await app.request("/v1/entitlement", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${firstDeviceToken}` },
      body: JSON.stringify({ device_id: "win-endpoint-1", device_type: "pc" }),
    });
    assert.equal(revokedEntitlement.status, 401);

    // 11th device now enrolls cleanly
    const eleventhOk = await app.request("/api/device-link/redeem", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token: mdmData.token,
        device_id: "win-endpoint-11",
        device_type: "pc",
        platform: "windows",
      }),
    });
    assert.equal(eleventhOk.status, 200);

    // Revoking MDM token blocks subsequent enrollments
    const revokeMdm = await app.request(`/v1/org/mdm-tokens/${mdmData.id}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${orgA.adminKey}` },
    });
    assert.equal(revokeMdm.status, 200);

    // Free a seat first so we specifically test token revocation rather than seat cap
    await app.request("/v1/org/seats/win-endpoint-2", {
      method: "DELETE",
      headers: { authorization: `Bearer ${orgA.adminKey}` },
    });
    const afterMdmRevoke = await app.request("/api/device-link/redeem", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        token: mdmData.token,
        device_id: "win-endpoint-12",
        device_type: "pc",
        platform: "windows",
      }),
    });
    assert.equal(afterMdmRevoke.status, 400);
    assert.equal((await afterMdmRevoke.json()).error, "invalid_or_expired_token");
  });

  test("seat assignment, CSV injection neutralization, XML escaping on ADMX/ADML/.mobileconfig, and /enterprise + /admin headers", async () => {
    const { repo, app } = setup();
    const orgA = provisionTeamAccount(repo, { id: "acc_export", email: "export@corp.test", plan: "team_10", name: "Acme & Co <IT>" });

    // Pre-assign a seat with spreadsheet formula-like label and commas/quotes
    const assignRes = await app.request("/v1/org/seats/assign", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${orgA.adminKey}` },
      body: JSON.stringify({
        device_id: "seat-laptop-01",
        assigned_email: "alice@corp.test",
        seat_label: '=CMD("calc"), "Ops"',
        platform: "windows",
      }),
    });
    assert.equal(assignRes.status, 200);

    // CSV export escapes quotes/commas and neutralizes leading '=' formula
    const csvRes = await app.request("/v1/org/export/csv", {
      headers: { authorization: `Bearer ${orgA.adminKey}` },
    });
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers.get("content-type") || "", /^text\/csv/i);
    const csv = await csvRes.text();
    assert.ok(csv.startsWith("device_id,device_name,device_type,platform,assigned_email,seat_label,status,first_seen,last_seen"));
    assert.ok(csv.includes("alice@corp.test"));
    assert.ok(csv.includes(`"'=CMD(""calc""), ""Ops"""`), `CSV formula injection not neutralized: ${csv}`);

    // Update org name with hostile XML characters and verify ADMX/ADML/mobileconfig escape them cleanly
    const patchRes = await app.request("/v1/org/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json", authorization: `Bearer ${orgA.adminKey}` },
      body: JSON.stringify({ name: 'Evil <Corp> & "Co" -- Test' }),
    });
    assert.equal(patchRes.status, 200);

    for (const fmt of ["admx", "adml", "mobileconfig"] as const) {
      const expRes = await app.request(`/v1/org/export/mdm?format=${fmt}&token=ptk_org_sampletoken1234567890`, {
        headers: { authorization: `Bearer ${orgA.adminKey}` },
      });
      assert.equal(expRes.status, 200);
      const xml = await expRes.text();
      assert.ok(!xml.includes("<Corp>"), `${fmt} failed to escape <Corp>`);
      if (fmt !== "admx") {
        assert.ok(xml.includes("Evil &lt;Corp&gt; &amp; &quot;Co&quot;"), `${fmt} missing escaped org name`);
      }
      if (fmt === "mobileconfig") {
        assert.ok(xml.includes("<string>ptk_org_sampletoken1234567890</string>"));
        assert.ok(xml.includes("com.sweepr.cleaner"));
      }
    }

    // /enterprise HTML headers & /admin CRM Basic Auth isolation
    const entUiRes = await app.request("/enterprise");
    assert.equal(entUiRes.status, 200);
    assert.match(entUiRes.headers.get("x-robots-tag") || "", /noindex/i);
    assert.match(entUiRes.headers.get("cache-control") || "", /no-store/i);
    const entHtml = await entUiRes.text();
    assert.match(entHtml, /team_10/i);
    assert.match(entHtml, /mobileconfig/i);

    const adminRes = await app.request("/admin");
    assert.equal(adminRes.status, 401);
  });

  test("Tier-5 Gap 1: POST /v1/org/auth/login rejects sec-fetch-site: cross-site and foreign referer without Origin/Cookie while allowing headerless API clients", async () => {
    const { repo, app } = setup();
    const orgA = provisionTeamAccount(repo, {
      id: "acc_login_csrf",
      email: "csrf@corp.test",
      plan: "team_10",
      name: "CSRF Corp",
    });

    // 1. Cross-site Sec-Fetch-Site without Origin or Cookie MUST be rejected 403 with no Set-Cookie
    const crossSiteRes = await app.request("/v1/org/auth/login", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "sec-fetch-site": "cross-site",
      },
      body: JSON.stringify({ admin_key: orgA.adminKey }),
    });
    assert.equal(crossSiteRes.status, 403);
    assert.equal((await crossSiteRes.json()).error, "forbidden_origin");
    assert.equal(crossSiteRes.headers.get("set-cookie"), null);

    // 2. Foreign Referer without Origin, Cookie, or Sec-Fetch-Site MUST be rejected 403 with no Set-Cookie
    const foreignRefRes = await app.request("/v1/org/auth/login", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        referer: "https://evil.example/attack.html",
      },
      body: JSON.stringify({ admin_key: orgA.adminKey }),
    });
    assert.equal(foreignRefRes.status, 403);
    assert.equal((await foreignRefRes.json()).error, "forbidden_origin");
    assert.equal(foreignRefRes.headers.get("set-cookie"), null);

    // 3. Headerless non-browser API client (no Origin, Cookie, Sec-Fetch-Site, Referer) still succeeds
    const apiClientRes = await app.request("/v1/org/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ admin_key: orgA.adminKey }),
    });
    assert.equal(apiClientRes.status, 200);
    assert.match(apiClientRes.headers.get("set-cookie") || "", /sweepr_org_session=/);
  });

  test("Tier-5 Gap 2: formatCsvCell & CSV export neutralize leading and post-newline CR/LF formula injection", async () => {
    for (const payload of ["\n=1+1", "\r=1+1", "\r\n=cmd|' /C calc'!A0", "\n+1+1", "\n-1+1", "\n@SUM(1,1)", " \n=1+1"]) {
      const cell = formatCsvCell(payload);
      assert.ok(cell.startsWith(`"'`), `Expected leading quote neutralizer for ${JSON.stringify(payload)}, got ${cell}`);
      assert.equal(
        /\n[\t ]*[=+\-@]/.test(cell),
        false,
        `Embedded post-newline formula trigger remained unprefixed in ${cell}`
      );
    }

    const { repo, app } = setup();
    const orgA = provisionTeamAccount(repo, {
      id: "acc_csv_nl",
      email: "csvnl@corp.test",
      plan: "team_10",
      name: "CSV Corp",
    });

    const assignRes = await app.request("/v1/org/seats/assign", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${orgA.adminKey}` },
      body: JSON.stringify({
        device_id: "seat-nl-01",
        assigned_email: "nl@corp.test",
        seat_label: "Ops\r=cmd|' /C calc'!A0",
        platform: "windows",
      }),
    });
    assert.equal(assignRes.status, 200);

    const csvRes = await app.request("/v1/org/export/csv", {
      headers: { authorization: `Bearer ${orgA.adminKey}` },
    });
    assert.equal(csvRes.status, 200);
    const csv = await csvRes.text();
    assert.ok(csv.includes(`"Ops\n'=cmd|' /C calc'!A0"`), `Expected embedded CR/LF formula neutralizer in CSV: ${csv}`);
    assert.equal(/\n[=+\-@]/.test(csv), false, `CSV must not contain raw post-newline formula triggers: ${csv}`);
  });

  test("Tier-5 Gap 3: dynamic ADML emits <defaultValue> as child element after <label>, never as <textBox> attribute", async () => {
    const { repo, app } = setup();
    const orgA = provisionTeamAccount(repo, {
      id: "acc_adml_schema",
      email: "adml@corp.test",
      plan: "team_10",
      name: "ADML Corp",
    });

    const res = await app.request("/v1/org/export/mdm?format=adml&token=ptk_org_abc12345", {
      headers: { authorization: `Bearer ${orgA.adminKey}` },
    });
    assert.equal(res.status, 200);
    const xml = await res.text();
    assert.equal(
      /<textBox\b[^>]*\bdefaultValue\s*=/.test(xml),
      false,
      `Dynamic ADML must not place defaultValue attribute on <textBox>: ${xml}`
    );
    assert.match(
      xml,
      /<textBox\s+refId="ActivationToken_Text">\s*<label>[^<]+<\/label>\s*<defaultValue>ptk_org_abc12345<\/defaultValue>\s*<\/textBox>/,
      "Dynamic ADML must emit <defaultValue> child element inside <textBox> after <label>"
    );
  });

  test("Tier-5 Gap 8: canceled or expired org returns 402 subscription_inactive on seat assignment and MDM token minting", async () => {
    const { repo, app } = setup();
    const orgA = provisionTeamAccount(repo, {
      id: "acc_org_canceled",
      email: "canceled@corp.test",
      plan: "team_10",
      name: "Canceled Corp",
    });

    repo.setStatus(orgA.accountId, "canceled");

    const assign1 = await app.request("/v1/org/seats/assign", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${orgA.adminKey}` },
      body: JSON.stringify({ device_id: "seat-canceled-1", platform: "windows" }),
    });
    assert.equal(assign1.status, 402);
    assert.equal((await assign1.json()).error, "subscription_inactive");

    const assignAlias = await app.request("/api/enterprise/seats/assign", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${orgA.adminKey}` },
      body: JSON.stringify({ device_id: "seat-canceled-2", platform: "windows" }),
    });
    assert.equal(assignAlias.status, 402);
    assert.equal((await assignAlias.json()).error, "subscription_inactive");

    const mdmRes = await app.request("/v1/org/mdm-tokens", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${orgA.adminKey}` },
      body: JSON.stringify({ label: "Blocked Token" }),
    });
    assert.equal(mdmRes.status, 402);
    assert.equal((await mdmRes.json()).error, "subscription_inactive");

    // Also verify expired subscription past grace window returns 402
    repo.upsertEntitlement({
      account_id: orgA.accountId,
      stripe_subscription_id: "sub_expired",
      status: "past_due",
      plan: "team_10",
      current_period_end: Math.floor(Date.now() / 1000) - 30 * 86400,
      cancel_at_period_end: 0,
    });
    const expiredMdm = await app.request("/v1/org/mdm-tokens", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${orgA.adminKey}` },
      body: JSON.stringify({ label: "Expired Token" }),
    });
    assert.equal(expiredMdm.status, 402);
    assert.equal((await expiredMdm.json()).error, "subscription_inactive");
  });

  test("Tier-5 Gap 7: team_* transactional emails report exact seat counts instead of hardcoded 5 devices", async () => {
    const captured: Array<{ subject: string; textBody: string; htmlBody?: string }> = [];
    setEmailTestHook((mail) => captured.push(mail));
    try {
      await sendSubscriptionEmail("fleet10@example.com", "activated", "team_10", "IT Lead", "SWEEPR-PRO-1111-2222-3333");
      await sendSubscriptionEmail("fleet25@example.com", "activated", "team_25", "IT Lead", "SWEEPR-PRO-4444-5555-6666");
      await sendRenewalReminderEmail({ to: "fleet25@example.com", name: "IT Lead", plan: "team_25", amountCents: 24999, currency: "USD" });

      assert.equal(captured.length, 3);
      assert.match(captured[0].textBody, /\b10 seats\b/);
      assert.match(captured[0].htmlBody || "", /\b10 seats\b/);
      assert.equal(captured[0].textBody.includes("5 devices"), false);
      assert.equal((captured[0].htmlBody || "").includes("5 devices"), false);

      assert.match(captured[1].textBody, /\b25 seats\b/);
      assert.match(captured[1].htmlBody || "", /\b25 seats\b/);
      assert.equal((captured[1].htmlBody || "").includes("5 devices"), false);

      assert.match(captured[2].textBody, /\b25-seat\b/);
      assert.match(captured[2].htmlBody || "", /\b25-seat\b/);
      assert.equal(captured[2].textBody.includes("5-device"), false);
      assert.equal((captured[2].htmlBody || "").includes("5-device"), false);
    } finally {
      setEmailTestHook(null);
    }
  });

  test("Tier-5 Round 2: handleStripeWebhook and display labels for team_10, team_25, and team_100 emit exact seat counts", async () => {
    assert.equal(normalizePlanId("Team 10-Seat"), "team_10");
    assert.equal(normalizePlanId("Team 25-Seat"), "team_25");
    assert.equal(normalizePlanId("Team 100-Seat"), "team_100");
    assert.equal(getMaxDevicesForPlan("Team 10-Seat"), 10);
    assert.equal(getMaxDevicesForPlan("Team 25-Seat"), 25);
    assert.equal(getMaxDevicesForPlan("Team 100-Seat"), 100);
    assert.equal(isTeamPlanId("Team 10-Seat"), true);
    assert.equal(isTeamPlanId("Team 25-Seat"), true);
    assert.equal(isTeamPlanId("Team 100-Seat"), true);

    const { repo, mockStripe } = setup();
    const webhookStripe = {
      ...mockStripe,
      subscriptions: {
        ...mockStripe.subscriptions,
        retrieve: async (id: string) => {
          const plan = id.includes("team100") ? "team_100" : id.includes("team25") ? "team_25" : "team_10";
          return {
            id,
            customer: `cus_${id}`,
            status: "active",
            currency: "usd",
            metadata: { plan },
            items: {
              data: [
                {
                  price: {
                    id: `price_${plan}`,
                    unit_amount: plan === "team_100" ? 79999 : plan === "team_25" ? 25999 : 12999,
                    recurring: { interval: "year", interval_count: 1 },
                  },
                },
              ],
            },
            current_period_end: Math.floor(Date.now() / 1000) + 365 * 86400,
          };
        },
      },
    };

    const captured: Array<{ to: string; subject: string; textBody: string; htmlBody?: string }> = [];
    setEmailTestHook((mail) => captured.push(mail));
    try {
      for (const [plan, seats, subId, custId, emailAddr] of [
        ["team_10", 10, "sub_wh_team10", "cus_wh_team10", "wh_team10@example.com"],
        ["team_25", 25, "sub_wh_team25", "cus_wh_team25", "wh_team25@example.com"],
        ["team_100", 100, "sub_wh_team100", "cus_wh_team100", "wh_team100@example.com"],
      ] as const) {
        await handleStripeWebhook(webhookStripe as any, repo, {
          id: `evt_t5_${plan}`,
          type: "checkout.session.completed",
          data: {
            object: {
              id: `cs_t5_${plan}`,
              mode: "subscription",
              subscription: subId,
              customer: custId,
              customer_details: { email: emailAddr, name: `Corp ${seats}` },
              metadata: { plan },
            },
          },
        } as any);

        const whMail = captured.find((m) => m.to === emailAddr);
        assert.ok(whMail, `webhook email for ${plan} must be captured`);
        assert.match(whMail!.textBody, new RegExp(`\\b${seats} seats\\b`));
        assert.match(whMail!.htmlBody || "", new RegExp(`\\b${seats} seats\\b`));
        assert.equal(whMail!.textBody.includes("5 devices"), false);
        assert.equal((whMail!.htmlBody || "").includes("5 devices"), false);
      }

      await sendSubscriptionEmail("label10@example.com", "activated", "Team 10-Seat", "IT Lead", "SWEEPR-PRO-T10");
      await sendSubscriptionEmail("label25@example.com", "activated", "Team 25-Seat", "IT Lead", "SWEEPR-PRO-T25");
      await sendSubscriptionEmail("label100@example.com", "activated", "Team 100-Seat", "IT Lead", "SWEEPR-PRO-T100");
      await sendRenewalReminderEmail({
        to: "label100@example.com",
        name: "IT Lead",
        plan: "Team 100-Seat",
        amountCents: 79999,
        currency: "USD",
      });

      for (const [emailAddr, seats] of [
        ["label10@example.com", 10],
        ["label25@example.com", 25],
        ["label100@example.com", 100],
      ] as const) {
        const mail = captured.find((m) => m.to === emailAddr && m.subject.includes("Subscription Key"));
        assert.ok(mail, `direct email for ${emailAddr} must be captured`);
        assert.match(mail!.textBody, new RegExp(`\\b${seats} seats\\b`));
        assert.match(mail!.htmlBody || "", new RegExp(`\\b${seats} seats\\b`));
        assert.equal(mail!.textBody.includes("5 devices"), false);
        assert.equal((mail!.htmlBody || "").includes("5 devices"), false);
      }

      const rem100 = captured.find((m) => m.to === "label100@example.com" && m.subject.includes("Renewal"));
      assert.ok(rem100);
      assert.match(rem100!.textBody, /\b100-seat\b/);
      assert.match(rem100!.htmlBody || "", /\b100-seat\b/);
      assert.equal(rem100!.textBody.includes("5-device"), false);
    } finally {
      setEmailTestHook(null);
    }
  });
});
