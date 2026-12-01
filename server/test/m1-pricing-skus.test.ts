import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), ".."));

import { openDb } from "../src/db.js";
import { createApp } from "../src/app.js";
import {
  PRICING_BY_CURRENCY,
  getPricingForCountryOrCurrency,
  getPlanDetails,
  normalizePlanId,
  getMaxDevicesForPlan,
  isTeamPlanId,
  type PlanId,
} from "../src/pricing.js";
import { handleStripeWebhook, syncSubscription, fulfillLifetimePayment } from "../src/stripe.js";
import { sendRenewalReminderEmail, sendSubscriptionEmail, setEmailTestHook } from "../src/email.js";
import { sha256 } from "../src/tokens.js";

const { privateKey } = generateKeyPairSync("ed25519");
const ROOT_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const SERVER_PUBLIC = resolve(ROOT_DIR, "server/public");

function makeMockStripe() {
  const createdCheckoutSessions: any[] = [];
  const createdPaymentIntents: any[] = [];
  const createdPrices: any[] = [];
  const createdCustomers: any[] = [];
  const storedCheckoutSessions = new Map<string, any>();
  const subscriptionRetrieveCalls: string[] = [];
  const subscriptionUpdateCalls: string[] = [];

  const mockStripe: any = {
    customers: {
      list: async () => ({ data: [] }),
      create: async (params: any) => {
        const cust = { id: `cus_test_${createdCustomers.length + 1}`, ...params };
        createdCustomers.push(cust);
        return cust;
      },
      retrieve: async (id: string) => ({ id, deleted: false, email: "buyer@example.com" }),
    },
    products: {
      list: async () => ({ data: [{ id: "prod_sweepr_pro", name: "SWEEPR Pro", active: true }] }),
      create: async (params: any) => ({ id: "prod_sweepr_created", ...params }),
    },
    prices: {
      list: async () => ({ data: [] }),
      create: async (params: any) => {
        const price = { id: `price_test_${createdPrices.length + 1}`, ...params };
        createdPrices.push(price);
        return price;
      },
    },
    coupons: {
      retrieve: async (id: string) => ({
        id,
        valid: true,
        percent_off: id === "GOTD50" || id === "SWEEPR50" ? 50 : id === "STAY30" ? 30 : id === "WELCOME20" ? 20 : 10,
      }),
      create: async (params: any) => ({ id: params.id || "coup_test" }),
    },
    promotionCodes: {
      list: async () => ({ data: [] }),
    },
    paymentMethods: {
      list: async () => ({ data: [] }),
    },
    checkout: {
      sessions: {
        create: async (params: any) => {
          const s = {
            id: `cs_test_${createdCheckoutSessions.length + 1}`,
            url: `https://checkout.stripe.test/session/${createdCheckoutSessions.length + 1}`,
            ...params,
          };
          createdCheckoutSessions.push(s);
          storedCheckoutSessions.set(s.id, s);
          return s;
        },
        retrieve: async (id: string) => {
          const found = storedCheckoutSessions.get(id);
          if (found) return found;
          const err: any = new Error(`No such checkout.session: '${id}'`);
          err.code = "resource_missing";
          throw err;
        },
      },
    },
    paymentIntents: {
      create: async (params: any) => {
        const pi = {
          id: `pi_test_${createdPaymentIntents.length + 1}`,
          client_secret: `pi_test_secret_${createdPaymentIntents.length + 1}`,
          status: "requires_payment_method",
          ...params,
        };
        createdPaymentIntents.push(pi);
        return pi;
      },
      retrieve: async (id: string) => {
        const found = createdPaymentIntents.find((p) => p.id === id);
        return found || { id, status: "succeeded", amount: 9999, amount_received: 9999, currency: "usd", metadata: {} };
      },
    },
    subscriptions: {
      create: async (params: any) => ({
        id: "sub_created_test",
        status: "incomplete",
        latest_invoice: { payment_intent: { id: "pi_sub_1", client_secret: "pi_sub_secret_1" } },
        ...params,
      }),
      retrieve: async (id: string) => {
        subscriptionRetrieveCalls.push(id);
        if (!id.startsWith("sub_") || id.startsWith("sub_owner_")) {
          const err: any = new Error(`No such subscription: '${id}'`);
          err.code = "resource_missing";
          throw err;
        }
        return {
          id,
          status: "active",
          metadata: {},
          items: { data: [] },
        };
      },
      update: async (id: string, params: any) => {
        subscriptionUpdateCalls.push(id);
        if (!id.startsWith("sub_") || id.startsWith("sub_owner_")) {
          const err: any = new Error(`No such subscription: '${id}'`);
          err.code = "resource_missing";
          throw err;
        }
        return { id, status: "active", ...params };
      },
    },
  };

  return {
    mockStripe,
    createdCheckoutSessions,
    createdPaymentIntents,
    createdPrices,
    storedCheckoutSessions,
    subscriptionRetrieveCalls,
    subscriptionUpdateCalls,
  };
}

function setup(overrides: Record<string, unknown> = {}) {
  const {
    mockStripe,
    createdCheckoutSessions,
    createdPaymentIntents,
    createdPrices,
    storedCheckoutSessions,
    subscriptionRetrieveCalls,
    subscriptionUpdateCalls,
  } = makeMockStripe();
  const repo = openDb(":memory:");
  const app = createApp({
    repo,
    signingKey: privateKey,
    stripe: ("stripe" in overrides ? overrides.stripe : mockStripe) as any,
    config: {
      publicUrl: "https://sweeprcleaner.com",
      stripeWebhookSecret: "",
      priceActivation: "",
      priceMonthly: "",
      trialDays: 7,
      tokenTtlHours: 72,
      maxDevicesPc: 5,
      maxDevicesMobile: 5,
      devEndpoints: true,
      pastDueGraceDays: 3,
      sessionSecret: "test-session-secret",
      ...overrides,
    },
  });

  const post = (path: string, body: unknown, token?: string, headers: Record<string, string> = {}) =>
    app.request(path, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(token ? { authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: JSON.stringify(body),
    });

  return {
    repo,
    app,
    post,
    mockStripe,
    createdCheckoutSessions,
    createdPaymentIntents,
    createdPrices,
    storedCheckoutSessions,
    subscriptionRetrieveCalls,
    subscriptionUpdateCalls,
  };
}

describe("M1 Pricing, SKUs (solo_annual & lifetime), Refund Parity & Funnel", () => {
  test("all 30 currencies include soloAnnualAmount & lifetimeAmount with valid zero-decimal formatting", () => {
    const entries = Object.entries(PRICING_BY_CURRENCY);
    assert.equal(entries.length, 30, "expected 30 currencies in PRICING_BY_CURRENCY");

    for (const [cur, cfg] of entries) {
      assert.ok(Number.isInteger(cfg.soloAnnualAmount) && cfg.soloAnnualAmount > 0, `${cur} soloAnnualAmount invalid`);
      assert.ok(Number.isInteger(cfg.lifetimeAmount) && cfg.lifetimeAmount > 0, `${cur} lifetimeAmount invalid`);
      assert.ok(
        cfg.soloAnnualAmount < cfg.annualAmount,
        `${cur} soloAnnualAmount (${cfg.soloAnnualAmount}) should be < annualAmount (${cfg.annualAmount})`
      );
      assert.ok(
        cfg.lifetimeAmount > cfg.annualAmount,
        `${cur} lifetimeAmount (${cfg.lifetimeAmount}) should be > annualAmount (${cfg.annualAmount})`
      );

      const localized = getPricingForCountryOrCurrency(null, cur);
      assert.equal(localized.currency, cur);
      assert.ok(localized.soloAnnualFormatted.length > 0);
      assert.ok(localized.soloAnnualMonthlyEqFormatted.length > 0);
      assert.ok(localized.soloAnnualSavingsPercent > 0);
      assert.ok(localized.lifetimeFormatted.length > 0);
      assert.ok(localized.plans.solo_annual);
      assert.ok(localized.plans.lifetime);

      if (cfg.zeroDecimal) {
        assert.ok(!localized.soloAnnualFormatted.includes("."), `${cur} soloAnnualFormatted should not have decimals`);
        assert.ok(!localized.lifetimeFormatted.includes("."), `${cur} lifetimeFormatted should not have decimals`);
      }
    }

    const gbp = getPricingForCountryOrCurrency("GB", null);
    assert.equal(gbp.soloAnnualAmount, 2999);
    assert.equal(gbp.lifetimeAmount, 7999);
    assert.equal(gbp.soloAnnualFormatted, "£29.99");
    assert.equal(gbp.lifetimeFormatted, "£79.99");

    const usd = getPricingForCountryOrCurrency("US", null);
    assert.equal(usd.soloAnnualAmount, 3999);
    assert.equal(usd.lifetimeAmount, 9999);
    assert.equal(usd.soloAnnualFormatted, "$39.99");
    assert.equal(usd.lifetimeFormatted, "$99.99");
  });

  test("plan metadata helper enforces refund windows (30d vs 14d) and device caps (1 vs 5)", () => {
    const usd = getPricingForCountryOrCurrency("US", "usd");
    const cases: Array<{ plan: PlanId; maxDevices: number; refundWindowDays: 14 | 30; stripeMode: "subscription" | "payment" }> = [
      { plan: "annual", maxDevices: 5, refundWindowDays: 30, stripeMode: "subscription" },
      { plan: "six_month", maxDevices: 5, refundWindowDays: 30, stripeMode: "subscription" },
      { plan: "solo_annual", maxDevices: 1, refundWindowDays: 30, stripeMode: "subscription" },
      { plan: "lifetime", maxDevices: 5, refundWindowDays: 30, stripeMode: "payment" },
      { plan: "monthly", maxDevices: 5, refundWindowDays: 14, stripeMode: "subscription" },
    ];

    for (const c of cases) {
      const meta = getPlanDetails(c.plan, usd);
      assert.equal(meta.id, c.plan);
      assert.equal(meta.maxDevices, c.maxDevices);
      assert.equal(meta.refundWindowDays, c.refundWindowDays);
      assert.equal(meta.stripeMode, c.stripeMode);
      assert.equal(getMaxDevicesForPlan(c.plan, 5), c.maxDevices);
    }

    assert.equal(normalizePlanId("solo"), "solo_annual");
    assert.equal(normalizePlanId("solo-annual"), "solo_annual");
    assert.equal(normalizePlanId("lifetime"), "lifetime");
    assert.equal(normalizePlanId("one_time"), "lifetime");
    assert.equal(normalizePlanId("6month"), "six_month");
    assert.equal(normalizePlanId("unknown"), "monthly");
  });

  test("GET /api/checkout-config and /api/pricing expose all 5 plans while keeping backwards compatibility", async () => {
    const { app } = setup();

    const cfgRes = await app.request("/api/checkout-config?country=US");
    assert.equal(cfgRes.status, 200);
    const cfg = await cfgRes.json();
    for (const plan of ["annual", "six_month", "monthly", "solo_annual", "lifetime"]) {
      assert.ok(cfg.plans[plan], `checkout-config missing ${plan}`);
    }
    assert.equal(cfg.plans.solo_annual.maxDevices, 1);
    assert.equal(cfg.plans.solo_annual.refundWindowDays, 30);
    assert.equal(cfg.plans.lifetime.mode, "payment");
    assert.equal(cfg.plans.lifetime.maxDevices, 5);
    assert.equal(cfg.plans.lifetime.refundWindowDays, 30);
    assert.equal(cfg.plans.monthly.refundWindowDays, 14);
    assert.equal(cfg.plans.annual.refundWindowDays, 30);

    const priceRes = await app.request("/api/pricing?country=GB");
    assert.equal(priceRes.status, 200);
    const pr = await priceRes.json();
    assert.equal(pr.pricing.soloAnnualAmount, 2999);
    assert.equal(pr.pricing.lifetimeAmount, 7999);
    assert.equal(pr.pricing.plans.solo_annual.maxDevices, 1);
    assert.equal(pr.pricing.plans.lifetime.stripeMode, "payment");
  });

  test("solo_annual preserves plan on syncSubscription and strictly enforces 1-device cap", async () => {
    const { repo, post } = setup();
    const accRes = await post("/v1/accounts", { device_id: "a".repeat(64), device_type: "pc", email: "solo@example.com" });
    const acc = await accRes.json();

    syncSubscription(repo, {
      id: "sub_solo_1",
      customer: "cus_solo_1",
      status: "active",
      currency: "gbp",
      metadata: { account_id: acc.account_id, plan: "solo_annual" },
      items: {
        data: [
          {
            price: {
              id: "price_solo_1",
              unit_amount: 2999,
              recurring: { interval: "year", interval_count: 1 },
            },
          },
        ],
      },
      current_period_end: Math.floor(Date.now() / 1000) + 365 * 86400,
    } as any);

    const ent = repo.entitlement(acc.account_id);
    assert.equal(ent?.plan, "solo_annual");
    assert.equal(ent?.status, "active");

    // 1st device succeeds
    const d1 = await post("/v1/entitlement", { device_id: "a".repeat(64), device_type: "pc" }, acc.refresh_token);
    assert.equal(d1.status, 200);
    const d1Body = await d1.json();
    assert.equal(d1Body.plan, "solo_annual");

    // 2nd device blocked at 403 across /v1/entitlement
    const d2 = await post("/v1/entitlement", { device_id: "b".repeat(64), device_type: "pc" }, acc.refresh_token);
    assert.equal(d2.status, 403);
    const d2Body = await d2.json();
    assert.equal(d2Body.error, "device_limit");
    assert.equal(d2Body.plan, "solo_annual");

    // QR pairing token creation is also blocked at 1/1 devices
    const qrRes = await post("/api/device-link/create-token", {}, acc.refresh_token);
    assert.equal(qrRes.status, 403);

    // OTP sign-in from a 2nd device returns 403 device_limit_reached
    const code = "654321";
    repo.setOtp("solo@example.com", sha256(code), Math.floor(Date.now() / 1000) + 600);
    const otpRes = await post("/v1/account/verify-otp", {
      email: "solo@example.com",
      code,
      device_id: "b".repeat(64),
      device_type: "pc",
    });
    assert.equal(otpRes.status, 403);
    const otpBody = await otpRes.json();
    assert.equal(otpBody.error, "device_limit");
    assert.match(otpBody.message, /Solo 1-Device/i);
  });

  test("lifetime uses payment mode on /v1/checkout, applies WELCOME20 directly on PaymentIntent, fulfills webhooks, and stays non-expiring", async () => {
    const { repo, post, mockStripe, createdCheckoutSessions, createdPaymentIntents } = setup();
    const accRes = await post("/v1/accounts", { device_id: "c".repeat(64), device_type: "pc", email: "life@example.com" });
    const acc = await accRes.json();

    // /v1/checkout with lifetime strips recurring add-ons and passes mode: "payment"
    const checkoutRes = await post(
      "/v1/checkout",
      {
        device_id: "c".repeat(64),
        plan: "lifetime",
        addons: ["battery_care", "cloud_vault"],
        country: "US",
        coupon: "WELCOME20",
      },
      acc.refresh_token
    );
    assert.equal(checkoutRes.status, 200);
    const lastSession = createdCheckoutSessions[createdCheckoutSessions.length - 1];
    assert.equal(lastSession.mode, "payment");
    assert.equal(lastSession.subscription_data, undefined);
    assert.ok(lastSession.payment_intent_data);
    assert.equal(lastSession.payment_intent_data.metadata.plan, "lifetime");
    assert.equal(lastSession.line_items.length, 1, "recurring add-ons must be excluded from lifetime checkout");

    // /api/create-subscription with lifetime creates a discounted PaymentIntent (WELCOME20 -> 0.8x)
    const subCreateRes = await post("/api/create-subscription", {
      email: "life2@example.com",
      plan: "lifetime",
      addons: ["battery_care"],
      coupon: "WELCOME20",
      country: "US",
    });
    assert.equal(subCreateRes.status, 200);
    const subCreateBody = await subCreateRes.json();
    assert.equal(subCreateBody.mode, "payment");
    const lastPi = createdPaymentIntents[createdPaymentIntents.length - 1];
    assert.equal(lastPi.amount, Math.round(9999 * 0.8)); // $79.99 (7999 cents)
    assert.equal(lastPi.metadata.plan, "lifetime");

    // Webhook 1: checkout.session.completed in payment mode
    await handleStripeWebhook(mockStripe, repo, {
      id: "evt_life_cs_1",
      type: "checkout.session.completed",
      data: {
        object: {
          id: "cs_life_1",
          mode: "payment",
          payment_status: "paid",
          payment_intent: "pi_life_cs_1",
          client_reference_id: acc.account_id,
          customer: "cus_life_1",
          amount_total: 9999,
          currency: "usd",
          customer_details: { email: "life@example.com", name: "Life Buyer" },
          metadata: { account_id: acc.account_id, plan: "lifetime" },
        },
      },
    } as any);

    const ent1 = repo.entitlement(acc.account_id);
    assert.equal(ent1?.plan, "lifetime");
    assert.equal(ent1?.status, "active");
    assert.equal(ent1?.current_period_end, null);

    // applyReferral and claimWinback must preserve non-expiring lifetime (current_period_end === null)
    const referred = repo.applyReferral(acc.account_id, "ref_test_code");
    assert.equal(referred, false, "lifetime should not gain finite expiry via applyReferral");
    assert.equal(repo.entitlement(acc.account_id)?.current_period_end, null);

    const winback = repo.claimWinback(acc.account_id, 30);
    assert.equal(winback.ok, false, "lifetime should not be overwritten by winback extension");
    assert.equal(winback.error, "lifetime_non_expiring");
    assert.equal(repo.entitlement(acc.account_id)?.current_period_end, null);

    // Webhook 2: payment_intent.succeeded for PaymentIntent checkout
    await handleStripeWebhook(mockStripe, repo, {
      id: "evt_life_pi_2",
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: "pi_life_direct_2",
          customer: "cus_life_2",
          amount: 7999,
          amount_received: 7999,
          currency: "usd",
          receipt_email: "life2@example.com",
          created: Math.floor(Date.now() / 1000),
          metadata: { plan: "lifetime", email: "life2@example.com" },
        },
      },
    } as any);

    const acc2 = repo.accountByEmail("life2@example.com");
    assert.ok(acc2, "payment_intent.succeeded should create/find lifetime account");
    const ent2 = repo.entitlement(acc2!.id);
    assert.equal(ent2?.plan, "lifetime");
    assert.equal(ent2?.status, "active");
    assert.equal(ent2?.current_period_end, null);
  });

  test("pricing.html CATALOG matches PRICING_BY_CURRENCY for soloAnnualAmount & lifetimeAmount and refund/TCO copy is consistent", () => {
    const pricingHtml = readFileSync(resolve(SERVER_PUBLIC, "pricing.html"), "utf8");
    const orderHtml = readFileSync(resolve(SERVER_PUBLIC, "order.html"), "utf8");
    const refundHtml = readFileSync(resolve(SERVER_PUBLIC, "refund.html"), "utf8");
    const termsHtml = readFileSync(resolve(SERVER_PUBLIC, "terms.html"), "utf8");

    const catalogMatch = pricingHtml.match(/var CATALOG = (\{[\s\S]*?\r?\n\s*\});/);
    assert.ok(catalogMatch, "pricing.html CATALOG block should exist");
    const catalog = vm.runInNewContext(`(${catalogMatch![1]})`) as Record<string, any>;

    for (const [cur, cfg] of Object.entries(PRICING_BY_CURRENCY)) {
      const code = cur.toLowerCase();
      assert.ok(catalog[code], `pricing.html CATALOG missing ${code}`);
      const mult = cfg.zeroDecimal ? 1 : 100;
      assert.equal(Math.round(catalog[code].soloAnnual * mult), cfg.soloAnnualAmount, `${code} soloAnnual mismatch in pricing.html`);
      assert.equal(Math.round(catalog[code].lifetime * mult), cfg.lifetimeAmount, `${code} lifetime mismatch in pricing.html`);
    }

    assert.match(pricingHtml, /Flat Renewal/i);
    assert.match(pricingHtml, /WELCOME20/);
    assert.match(orderHtml, /Flat Renewal/i);
    assert.match(orderHtml, /WELCOME20/);
    assert.match(orderHtml, /14-Day Money-Back Guarantee/i, "#discountModal monthly 14-day guarantee must stay 14-day");
    assert.match(refundHtml, /30-Day Money-Back Guarantee/i);
    assert.match(refundHtml, /14-day/i);
    assert.match(termsHtml, /30-Day Money-Back Guarantee/i);
    assert.match(termsHtml, /14-Day Money-Back Guarantee/i);
  });

  test("REGRESSION #1: GET /checkout/success mode=payment rejects cross-account account_id hijack", async () => {
    const { repo, app, storedCheckoutSessions } = setup();
    repo.createAccount("acc_victim", sha256("tok_v"), "victim@example.com");
    repo.createAccount("acc_attacker", sha256("tok_a"), "attacker@example.com");

    storedCheckoutSessions.set("cs_victim_paid", {
      id: "cs_victim_paid",
      mode: "payment",
      payment_status: "paid",
      payment_intent: "pi_victim_paid_1",
      customer: "cus_victim_1",
      client_reference_id: "acc_victim",
      amount_total: 9999,
      currency: "usd",
      created: Math.floor(Date.now() / 1000),
      customer_details: { email: "victim@example.com", name: "Victim" },
      metadata: { account_id: "acc_victim", plan: "lifetime" },
    });

    // Attacker tries to hijack victim's paid session by supplying ?account_id=acc_attacker
    const hijackRes = await app.request("/checkout/success?web=1&session_id=cs_victim_paid&account_id=acc_attacker");
    assert.equal(hijackRes.status, 302);
    assert.equal(hijackRes.headers.get("location"), "/order?error=payment_incomplete");
    assert.equal(hijackRes.headers.get("set-cookie"), null, "must not issue portal session cookie on mismatch");
    assert.equal(repo.entitlement("acc_attacker"), undefined, "attacker must not receive lifetime entitlement");
    assert.equal(repo.entitlement("acc_victim"), undefined, "victim should not be activated on mismatched request");

    // Payment session lacking metadata.account_id and client_reference_id also rejects forged ?account_id=
    storedCheckoutSessions.set("cs_no_meta_paid", {
      id: "cs_no_meta_paid",
      mode: "payment",
      payment_status: "paid",
      payment_intent: "pi_no_meta_1",
      customer: "cus_victim_2",
      amount_total: 9999,
      currency: "usd",
      customer_details: { email: "victim@example.com", name: "Victim" },
      metadata: { plan: "lifetime" },
    });
    const orphanHijackRes = await app.request("/checkout/success?web=1&session_id=cs_no_meta_paid&account_id=acc_attacker");
    assert.equal(orphanHijackRes.status, 302);
    assert.equal(repo.entitlement("acc_attacker"), undefined);

    // Legitimate buyer callback (without mismatched account_id) grants lifetime to acc_victim
    const legRes = await app.request("/checkout/success?web=1&session_id=cs_victim_paid");
    assert.equal(legRes.status, 200);
    const victimEnt = repo.entitlement("acc_victim");
    assert.equal(victimEnt?.plan, "lifetime");
    assert.equal(victimEnt?.status, "active");
    assert.equal(victimEnt?.current_period_end, null);
  });

  test("REGRESSION #2 & #6a: active lifetime blocks duplicate /api/web-checkout & /api/create-subscription with 409 without calling subscriptions.retrieve on pi_ IDs", async () => {
    const { repo, app, post, mockStripe, createdCheckoutSessions, createdPaymentIntents, subscriptionRetrieveCalls } = setup();

    await handleStripeWebhook(mockStripe, repo, {
      id: "evt_life_active_dup",
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: "pi_life_active_1",
          customer: "cus_life_active_1",
          amount: 9999,
          amount_received: 9999,
          currency: "usd",
          receipt_email: "active_life@example.com",
          created: Math.floor(Date.now() / 1000),
          metadata: { plan: "lifetime", email: "active_life@example.com" },
        },
      },
    } as any);

    const acc = repo.accountByEmail("active_life@example.com");
    assert.ok(acc);
    assert.equal(repo.entitlement(acc!.id)?.stripe_subscription_id, "pi_life_active_1");

    const sessionsBefore = createdCheckoutSessions.length;
    const pisBefore = createdPaymentIntents.length;

    const webRes = await post(
      "/api/web-checkout",
      { email: "active_life@example.com", plan: "monthly", country: "US" },
      undefined,
      { origin: "https://sweeprcleaner.com" }
    );
    assert.equal(webRes.status, 409, "/api/web-checkout must return 409 for active lifetime");
    assert.equal((await webRes.json()).error, "already_active");

    const createSubRes = await post(
      "/api/create-subscription",
      { email: "active_life@example.com", plan: "monthly", country: "US" },
      undefined,
      { origin: "https://sweeprcleaner.com" }
    );
    assert.equal(createSubRes.status, 409, "/api/create-subscription must return 409 for active lifetime");
    assert.equal(createdCheckoutSessions.length, sessionsBefore, "no duplicate Checkout Session may be created");
    assert.equal(createdPaymentIntents.length, pisBefore, "no duplicate PaymentIntent may be created");

    // Also verify /api/dashboard-data skips subscriptions.retrieve on pi_ IDs
    repo.setOtp("active_life@example.com", sha256("112233"), Math.floor(Date.now() / 1000) + 600);
    const otpRes = await post(
      "/api/verify-otp",
      { email: "active_life@example.com", code: "112233" },
      undefined,
      { origin: "https://sweeprcleaner.com" }
    );
    assert.equal(otpRes.status, 200);
    const cookie = (otpRes.headers.get("set-cookie") || "").split(";")[0];
    const dashRes = await app.request("/api/dashboard-data", { headers: { cookie } });
    assert.equal(dashRes.status, 200);
    assert.equal(
      subscriptionRetrieveCalls.includes("pi_life_active_1"),
      false,
      "stripe.subscriptions.retrieve must never be called with pi_life_active_1"
    );
  });

  test("REGRESSION #3: syncSubscription does not overwrite an active lifetime entitlement with recurring subscription webhooks", async () => {
    const { repo, post } = setup();
    const accRes = await post("/v1/accounts", { device_id: "d".repeat(64), device_type: "pc", email: "sync_life@example.com" });
    const acc = await accRes.json();

    fulfillLifetimePayment(repo, {
      paymentRefId: "pi_sync_guard_1",
      accountId: acc.account_id,
      customerId: "cus_sync_guard_1",
      email: "sync_life@example.com",
      amountCents: 9999,
      currency: "usd",
    });

    // Incoming active recurring subscription webhook must NOT downgrade lifetime
    syncSubscription(repo, {
      id: "sub_old_monthly",
      customer: "cus_sync_guard_1",
      status: "active",
      currency: "usd",
      metadata: { account_id: acc.account_id, plan: "monthly" },
      items: {
        data: [{ price: { id: "price_m", unit_amount: 1199, recurring: { interval: "month", interval_count: 1 } } }],
      },
      current_period_end: Math.floor(Date.now() / 1000) + 30 * 86400,
    } as any);

    const ent = repo.entitlement(acc.account_id);
    assert.equal(ent?.plan, "lifetime");
    assert.equal(ent?.status, "active");
    assert.equal(ent?.current_period_end, null);
    assert.equal(ent?.stripe_subscription_id, "pi_sync_guard_1");
  });

  test("REGRESSION #4: /v1/checkout blocks email-less active lifetime account from starting add-on subscription", async () => {
    const { repo, post, createdCheckoutSessions } = setup();
    const devId = "e".repeat(64);
    const accRes = await post("/v1/accounts", { device_id: devId, device_type: "pc" });
    const acc = await accRes.json();
    assert.equal(repo.accountById(acc.account_id)?.email, null);

    fulfillLifetimePayment(repo, {
      paymentRefId: "pi_noemail_life_1",
      accountId: acc.account_id,
      customerId: "cus_noemail_1",
      email: null,
      amountCents: 9999,
      currency: "usd",
    });

    const sessionsBefore = createdCheckoutSessions.length;
    const res = await post(
      "/v1/checkout",
      {
        device_id: devId,
        plan: "monthly",
        addons: ["battery_care"],
        batteryCareAddon: true,
        country: "US",
      },
      acc.refresh_token
    );
    assert.ok(res.status === 400 || res.status === 409, `expected 400 or 409, got ${res.status}`);
    assert.equal(createdCheckoutSessions.length, sessionsBefore, "must not open subscription Checkout Session for lifetime account");
  });

  test("REGRESSION #5: /api/portal/claim-retention-discount rejects lifetime accounts cleanly without touching Stripe or winback_claimed", async () => {
    const { repo, post, subscriptionUpdateCalls } = setup();
    repo.createAccount("acc_life_ret", sha256("tok_ret"), "ret_life@example.com");
    fulfillLifetimePayment(repo, {
      paymentRefId: "pi_ret_life_1",
      accountId: "acc_life_ret",
      customerId: "cus_ret_1",
      email: "ret_life@example.com",
      amountCents: 7999,
      currency: "gbp",
    });

    repo.setOtp("ret_life@example.com", sha256("445566"), Math.floor(Date.now() / 1000) + 600);
    const otpRes = await post(
      "/api/verify-otp",
      { email: "ret_life@example.com", code: "445566" },
      undefined,
      { origin: "https://sweeprcleaner.com" }
    );
    assert.equal(otpRes.status, 200);
    const cookie = (otpRes.headers.get("set-cookie") || "").split(";")[0];

    const claimRes = await post(
      "/api/portal/claim-retention-discount",
      {},
      undefined,
      { origin: "https://sweeprcleaner.com", cookie }
    );
    assert.equal(claimRes.status, 400);
    const claimBody = await claimRes.json();
    assert.match(claimBody.error, /Lifetime/i);
    assert.equal(subscriptionUpdateCalls.length, 0, "must not call stripe.subscriptions.update");
    assert.equal(repo.accountById("acc_life_ret")?.winback_claimed, 0, "must not set winback_claimed = 1");

    // Also verify when stripe is null
    const noStripeSetup = setup({ stripe: null });
    noStripeSetup.repo.createAccount("acc_life_ret2", sha256("tok_ret2"), "ret_life2@example.com");
    fulfillLifetimePayment(noStripeSetup.repo, {
      paymentRefId: "pi_ret_life_2",
      accountId: "acc_life_ret2",
      email: "ret_life2@example.com",
      amountCents: 7999,
      currency: "gbp",
    });
    noStripeSetup.repo.setOtp("ret_life2@example.com", sha256("778899"), Math.floor(Date.now() / 1000) + 600);
    const otpRes2 = await noStripeSetup.post(
      "/api/verify-otp",
      { email: "ret_life2@example.com", code: "778899" },
      undefined,
      { origin: "https://sweeprcleaner.com" }
    );
    const cookie2 = (otpRes2.headers.get("set-cookie") || "").split(";")[0];
    const claimRes2 = await noStripeSetup.post(
      "/api/portal/claim-retention-discount",
      {},
      undefined,
      { origin: "https://sweeprcleaner.com", cookie: cookie2 }
    );
    assert.equal(claimRes2.status, 400);
    assert.equal(noStripeSetup.repo.accountById("acc_life_ret2")?.winback_claimed, 0);
  });

  test("REGRESSION #6b & #6c: 50% promo (GOTD50) aligns PaymentIntent to 3999 on GBP 7999 and fulfillLifetimePayment formats zero-decimal JPY cleanly", async () => {
    const { repo, post, createdPaymentIntents } = setup();

    const resGbp = await post("/api/create-subscription", {
      email: "gotd_gbp@example.com",
      plan: "lifetime",
      coupon: "GOTD50",
      country: "GB",
    });
    assert.equal(resGbp.status, 200);
    const piGbp = createdPaymentIntents[createdPaymentIntents.length - 1];
    assert.equal(piGbp.amount, 3999, "GBP 7999 with 50% promo must match order.html/pricing.html (3999)");

    const resJpy = await post("/api/create-subscription", {
      email: "welcome_jpy@example.com",
      plan: "lifetime",
      coupon: "WELCOME20",
      country: "JP",
    });
    assert.equal(resJpy.status, 200);
    const piJpy = createdPaymentIntents[createdPaymentIntents.length - 1];
    assert.equal(piJpy.amount, 12640, "JPY 15800 with WELCOME20 must be 12640");

    fulfillLifetimePayment(repo, {
      paymentRefId: "pi_jpy_life_1",
      email: "jpy_buyer@example.com",
      amountCents: 15800,
      currency: "jpy",
    });
    const jpyAcc = repo.accountByEmail("jpy_buyer@example.com");
    assert.ok(jpyAcc);
    const acts = repo.db
      .prepare("SELECT description FROM activities WHERE account_id = ? AND type = 'lifetime_purchased'")
      .all(jpyAcc!.id) as Array<{ description: string }>;
    assert.equal(acts.length, 1);
    assert.ok(acts[0].description.includes("15800 JPY"), `expected '15800 JPY', got '${acts[0].description}'`);
    assert.ok(!acts[0].description.includes("158.00"), "zero-decimal JPY must not be divided by 100");
  });

  test("Tier-5 Gap 7: solo_annual and lifetime transactional emails use plan-accurate device count and one-time wording", async () => {
    const captured: Array<{ subject: string; textBody: string; htmlBody?: string }> = [];
    setEmailTestHook((mail) => captured.push(mail));
    try {
      await sendSubscriptionEmail("solo@example.com", "activated", "solo_annual", "Sam", "SWEEPR-PRO-SOLO-1111-2222");
      await sendRenewalReminderEmail({
        to: "solo@example.com",
        name: "Sam",
        plan: "solo_annual",
        amountCents: 3999,
        currency: "USD",
      });
      await sendSubscriptionEmail("life@example.com", "activated", "lifetime", "Lee", "SWEEPR-PRO-LIFE-3333-4444");

      assert.equal(captured.length, 3);

      // 1. solo_annual activation email states 1 device, never 5 devices
      assert.match(captured[0].textBody, /\b1 device\b/);
      assert.match(captured[0].htmlBody || "", /\b1 device\b/);
      assert.equal(captured[0].textBody.includes("5 devices"), false);
      assert.equal((captured[0].htmlBody || "").includes("5 devices"), false);

      // 2. solo_annual renewal reminder states 1-device, never 5-device
      assert.match(captured[1].textBody, /\b1-device\b/);
      assert.match(captured[1].htmlBody || "", /\b1-device\b/);
      assert.equal(captured[1].textBody.includes("5-device"), false);
      assert.equal((captured[1].htmlBody || "").includes("5-device"), false);

      // 3. lifetime activation email uses one-time license wording, never "subscription is now active"
      assert.match(captured[2].subject, /License Key/i);
      assert.match(captured[2].textBody, /one-time/i);
      assert.match(captured[2].htmlBody || "", /one-time/i);
      assert.equal(/subscription is now active/i.test(captured[2].textBody), false);
      assert.equal(/subscription is now active/i.test(captured[2].htmlBody || ""), false);
    } finally {
      setEmailTestHook(null);
    }
  });

  test("Tier-5 Round 2: handleStripeWebhook & display-label normalization emit accurate device limits and one-time wording", async () => {
    assert.equal(normalizePlanId("Solo Annual"), "solo_annual");
    assert.equal(normalizePlanId("Lifetime"), "lifetime");
    assert.equal(normalizePlanId("Six Month"), "six_month");
    assert.equal(normalizePlanId("6-Month"), "six_month");
    assert.equal(normalizePlanId("Annual"), "annual");
    assert.equal(normalizePlanId("Monthly"), "monthly");
    assert.equal(normalizePlanId("Team 10-Seat"), "team_10");
    assert.equal(normalizePlanId("Team 25-Seat"), "team_25");
    assert.equal(normalizePlanId("Team 100-Seat"), "team_100");

    assert.equal(getMaxDevicesForPlan("Solo Annual"), 1);
    assert.equal(getMaxDevicesForPlan("Lifetime"), 5);
    assert.equal(getMaxDevicesForPlan("Six Month"), 5);
    assert.equal(getMaxDevicesForPlan("6-Month"), 5);
    assert.equal(getMaxDevicesForPlan("Annual"), 5);
    assert.equal(getMaxDevicesForPlan("Monthly"), 5);
    assert.equal(isTeamPlanId("Solo Annual"), false);
    assert.equal(isTeamPlanId("Lifetime"), false);

    const { repo, mockStripe } = setup();
    const captured: Array<{ to: string; subject: string; textBody: string; htmlBody?: string }> = [];
    setEmailTestHook((mail) => captured.push(mail));
    try {
      await handleStripeWebhook(mockStripe, repo, {
        id: "evt_t5_solo_wh",
        type: "checkout.session.completed",
        data: {
          object: {
            id: "cs_t5_solo_wh",
            mode: "subscription",
            subscription: "sub_t5_solo_wh",
            customer: "cus_t5_solo_wh",
            customer_details: { email: "wh_solo@example.com", name: "Solo Buyer" },
            metadata: { plan: "solo_annual" },
          },
        },
      } as any);

      await handleStripeWebhook(mockStripe, repo, {
        id: "evt_t5_life_wh",
        type: "checkout.session.completed",
        data: {
          object: {
            id: "cs_t5_life_wh",
            mode: "payment",
            payment_status: "paid",
            payment_intent: "pi_t5_life_wh",
            customer: "cus_t5_life_wh",
            amount_total: 9999,
            currency: "usd",
            customer_details: { email: "wh_life@example.com", name: "Life Buyer" },
            metadata: { plan: "lifetime" },
          },
        },
      } as any);

      await sendSubscriptionEmail("direct_solo@example.com", "activated", "Solo Annual", "Sam", "SWEEPR-PRO-SOLO-9999");
      await sendRenewalReminderEmail({
        to: "direct_solo@example.com",
        name: "Sam",
        plan: "Solo Annual",
        amountCents: 3999,
        currency: "USD",
      });
      await sendSubscriptionEmail("direct_life@example.com", "activated", "Lifetime", "Lee", "SWEEPR-PRO-LIFE-8888");
      await sendSubscriptionEmail("direct_6m@example.com", "activated", "6-Month", "Pat", "SWEEPR-PRO-6M-7777");
      await sendSubscriptionEmail("direct_sixm@example.com", "activated", "Six Month", "Pat", "SWEEPR-PRO-SIXM-6666");
      await sendSubscriptionEmail("direct_ann@example.com", "activated", "Annual", "Kim", "SWEEPR-PRO-ANN-5555");
      await sendSubscriptionEmail("direct_mon@example.com", "activated", "Monthly", "Jo", "SWEEPR-PRO-MON-4444");

      const soloWh = captured.find((m) => m.to === "wh_solo@example.com");
      assert.ok(soloWh, "webhook email for solo_annual must be captured");
      assert.match(soloWh!.textBody, /\b1 device\b/);
      assert.match(soloWh!.htmlBody || "", /\b1 device\b/);
      assert.equal(soloWh!.textBody.includes("5 devices"), false);
      assert.equal((soloWh!.htmlBody || "").includes("5 devices"), false);

      const lifeWh = captured.find((m) => m.to === "wh_life@example.com");
      assert.ok(lifeWh, "webhook email for lifetime must be captured");
      assert.match(lifeWh!.subject, /License Key/i);
      assert.match(lifeWh!.textBody, /one-time/i);
      assert.match(lifeWh!.htmlBody || "", /one-time/i);
      assert.equal(/subscription is now active/i.test(lifeWh!.textBody), false);
      assert.equal(/subscription is now active/i.test(lifeWh!.htmlBody || ""), false);

      const soloDirect = captured.find((m) => m.to === "direct_solo@example.com" && m.subject.includes("Subscription Key"));
      assert.ok(soloDirect);
      assert.match(soloDirect!.textBody, /\b1 device\b/);
      assert.match(soloDirect!.htmlBody || "", /\b1 device\b/);
      assert.equal(soloDirect!.textBody.includes("5 devices"), false);
      assert.equal((soloDirect!.htmlBody || "").includes("5 devices"), false);

      const soloRem = captured.find((m) => m.to === "direct_solo@example.com" && m.subject.includes("Renewal"));
      assert.ok(soloRem);
      assert.match(soloRem!.textBody, /\b1-device\b/);
      assert.match(soloRem!.htmlBody || "", /\b1-device\b/);
      assert.equal(soloRem!.textBody.includes("5-device"), false);

      const lifeDirect = captured.find((m) => m.to === "direct_life@example.com");
      assert.ok(lifeDirect);
      assert.match(lifeDirect!.subject, /License Key/i);
      assert.match(lifeDirect!.textBody, /one-time/i);
      assert.equal(/subscription is now active/i.test(lifeDirect!.textBody), false);
      assert.equal(/subscription is now active/i.test(lifeDirect!.htmlBody || ""), false);

      for (const emailAddr of ["direct_6m@example.com", "direct_sixm@example.com", "direct_ann@example.com", "direct_mon@example.com"]) {
        const mail = captured.find((m) => m.to === emailAddr);
        assert.ok(mail, `expected email for ${emailAddr}`);
        assert.match(mail!.textBody, /\b5 devices\b/);
        assert.match(mail!.textBody, /subscription is now active/i);
      }
    } finally {
      setEmailTestHook(null);
    }
  });
});
