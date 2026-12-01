import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
import { openDb } from "../src/db.js";
import { createApp } from "../src/app.js";
import { parseHtml, parseSitemap } from "../src/seo/html.js";
import { detectBot } from "../src/seo/bots.js";
import { isPublicHttpUrl, checkBacklink } from "../src/seo/backlinks.js";
import { createSeoRouter, ctrForPosition } from "../src/seo/router.js";
import { computeIntentGapReport } from "../src/seo/intent-gap.js";
import { SeoStore } from "../src/seo/store.js";

const { privateKey } = generateKeyPairSync("ed25519");
const ADMIN_PASSWORD = "test-admin-password";
const auth = { authorization: `Basic ${Buffer.from(`admin:${ADMIN_PASSWORD}`).toString("base64")}` };

function setup() {
  const repo = openDb(":memory:");
  const app = createApp({
    repo,
    signingKey: privateKey,
    stripe: null,
    config: {
      publicUrl: "http://test",
      stripeWebhookSecret: "",
      priceActivation: "",
      priceMonthly: "",
      trialDays: 7,
      tokenTtlHours: 72,
      maxDevicesPc: 2,
      maxDevicesMobile: 2,
      devEndpoints: false,
      pastDueGraceDays: 3,
      crmAdminUser: "admin",
      crmAdminPassword: ADMIN_PASSWORD,
    },
  });
  const get = (p: string) => app.request(p, { headers: auth });
  const post = (p: string, body?: unknown) =>
    app.request(p, { method: "POST", headers: { ...auth, "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  return { repo, app, get, post };
}

async function waitForJob(get: (p: string) => Response | Promise<Response>, id: string) {
  for (let i = 0; i < 200; i++) {
    const j = (await (await get(`/api/crm/seo/jobs/${id}`)).json()) as any;
    if (j.job.status !== "running") return j.job;
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error("job timeout");
}

test("SEO: endpoints require admin auth", async () => {
  const { app } = setup();
  assert.equal((await app.request("/api/crm/seo/overview")).status, 401);
});

test("SEO: html parser extracts on-page signals", () => {
  const p = parseHtml(`<!doctype html><html lang="en"><head><title>Hello &amp; World</title>
    <meta name="description" content="Desc here"><meta name="viewport" content="width=device-width">
    <link rel="canonical" href="https://sweeprcleaner.com/x">
    <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"FAQPage"},{"@type":"HowTo"}]}</script>
    <script type="application/ld+json">{bad json</script></head>
    <body><h1>One</h1><h2>a</h2><p>some words here</p><img src="a.png"><img src="b.png" alt="b">
    <a href="/clean" rel="nofollow">Clean</a><script>var hidden = "not counted";</script></body></html>`);
  assert.equal(p.title, "Hello & World");
  assert.equal(p.metaDescription, "Desc here");
  assert.equal(p.canonical, "https://sweeprcleaner.com/x");
  assert.deepEqual(p.h1, ["One"]);
  assert.equal(p.h2Count, 1);
  assert.equal(p.imagesMissingAlt, 1);
  assert.deepEqual(p.jsonLdTypes.sort(), ["FAQPage", "HowTo"]);
  assert.equal(p.jsonLdErrors, 1);
  assert.equal(p.links[0].rel, "nofollow");
  assert.ok(p.wordCount >= 5 && p.wordCount < 10, `wordCount ${p.wordCount}`);
  assert.deepEqual(parseSitemap("<urlset><url><loc>https://a.com/</loc></url><url><loc> https://a.com/b </loc></url></urlset>"), ["https://a.com/", "https://a.com/b"]);
});

test("SEO: bot detection, SSRF guard and CTR curve", async () => {
  assert.equal(detectBot("Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)"), "ClaudeBot");
  assert.equal(detectBot("Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; OAI-SearchBot/1.0)"), "OAI-SearchBot");
  assert.equal(detectBot("Mozilla/5.0 (compatible; Googlebot/2.1)"), "Googlebot");
  assert.equal(detectBot("Mozilla/5.0 (Windows NT 10.0) Chrome/128"), null);
  assert.equal(isPublicHttpUrl("http://localhost:8787/"), false);
  assert.equal(isPublicHttpUrl("http://192.168.1.10/"), false);
  assert.equal(isPublicHttpUrl("http://[::ffff:7f00:1]/"), false);
  assert.equal(isPublicHttpUrl("http://[::]/"), false);
  assert.equal(isPublicHttpUrl("http://0.0.0.0/"), false);
  assert.equal(isPublicHttpUrl("http://224.0.0.1/"), false);
  assert.equal(isPublicHttpUrl("http://240.0.0.1/"), false);
  assert.equal(isPublicHttpUrl("http://192.0.2.1/"), false);
  assert.equal(isPublicHttpUrl("http://198.51.100.1/"), false);
  assert.equal(isPublicHttpUrl("http://203.0.113.1/"), false);
  assert.equal(isPublicHttpUrl("http://metadata.google.internal/"), false);
  assert.equal(isPublicHttpUrl("http://0x7f000001/"), false);
  assert.equal(isPublicHttpUrl("http://2130706433/"), false);
  assert.equal(isPublicHttpUrl("http://[ff02::1]/"), false);
  assert.equal(isPublicHttpUrl("http://[fe80::1]/"), false);
  assert.equal(isPublicHttpUrl("http://[fe90::1]/"), false);
  assert.equal(isPublicHttpUrl("http://[fec0::1]/"), false);
  assert.equal(isPublicHttpUrl("http://[100::1]/"), false);
  assert.equal(isPublicHttpUrl("http://[2001:db8::1]/"), false);
  assert.equal(isPublicHttpUrl("http://[0:0:0:0:0:0:0:1]/"), false);
  assert.equal(isPublicHttpUrl("http://[0000:0000:0000:0000:0000:0000:0000:0001]/"), false);
  assert.equal(isPublicHttpUrl("http://[0:0:0:0:0:0:0:0]/"), false);
  assert.equal(isPublicHttpUrl("http://[0:0:0:0:0:0:127.0.0.1]/"), false);
  assert.equal(isPublicHttpUrl("http://[0:0:0:0:0:ffff:127.0.0.1]/"), false);
  assert.equal(isPublicHttpUrl("http://0177.0.0.1/"), false);
  assert.equal(isPublicHttpUrl("http://127.1/"), false);
  assert.equal(isPublicHttpUrl("http://0x7f.0.0.1/"), false);
  assert.equal(isPublicHttpUrl("http://example.com:25/"), false);
  assert.equal(isPublicHttpUrl("http://example.com:22/"), false);
  assert.equal(isPublicHttpUrl("http://example.com:6379/"), false);
  assert.equal(isPublicHttpUrl("http://example.com:3306/"), false);
  assert.equal(isPublicHttpUrl("http://example.com:80/"), true);
  assert.equal(isPublicHttpUrl("https://example.com:443/"), true);
  assert.equal(isPublicHttpUrl("http://example.com:8080/"), true);
  assert.equal(isPublicHttpUrl("https://example.com:8443/"), true);
  assert.equal(isPublicHttpUrl("file:///etc/passwd"), false);
  assert.equal(isPublicHttpUrl("https://www.majorgeeks.com/"), true);
  const blocked = await checkBacklink("http://127.0.0.1/", "sweeprcleaner.com");
  assert.equal(blocked.status, "unreachable");
  assert.equal(ctrForPosition(1), 0.28);
  assert.equal(ctrForPosition(null), 0);
  assert.equal(ctrForPosition(15), 0.01);
});

test("SEO: in-process site audit crawls pSEO pages and records evidence-backed issues", async () => {
  const { get, post } = setup();
  const start = await post("/api/crm/seo/audit/run", { source: "local" });
  assert.equal(start.status, 202);
  const { job } = (await start.json()) as any;
  const done = await waitForJob(get, job.id);
  assert.equal(done.status, "done", done.error ?? "");
  assert.ok(done.result.pages >= 10, `crawled ${done.result.pages}`);

  const audit = (await (await get("/api/crm/seo/audit")).json()) as any;
  const paths = audit.pages.map((p: any) => p.path);
  assert.ok(paths.includes("/clean/folder/winsxs"));
  assert.ok(paths.includes("/pricing"));
  assert.ok(!paths.some((p: string) => p.startsWith("/crm") || p.startsWith("/api")), "must not crawl admin/api");
  const home = audit.pages.find((p: any) => p.path === "/");
  assert.equal(home.http_status, 200);
  assert.ok(home.title);
  for (const p of audit.pages) {
    for (const i of p.issues) {
      assert.ok(i.evidence !== undefined && i.fix, `issue ${i.code} needs evidence + fix`);
      assert.notEqual(i.code, "jsonld_invalid", `page ${p.path} must not have invalid JSON-LD: ${i.evidence}`);
    }
  }
  assert.ok(typeof audit.run.health_score === "number");
});

test("SEO: bot visits are logged and summarised", async () => {
  const { app, get } = setup();
  await app.request("/clean", { headers: { "user-agent": "Mozilla/5.0 (compatible; PerplexityBot/1.0)" } });
  await app.request("/favicon.svg", { headers: { "user-agent": "Mozilla/5.0 (compatible; PerplexityBot/1.0)" } });
  await app.request("/", { headers: { "user-agent": "Mozilla/5.0 Chrome/128" } });
  const bots = (await (await get("/api/crm/seo/bots")).json()) as any;
  assert.equal(bots.by_bot.length, 1);
  assert.equal(bots.by_bot[0].bot, "PerplexityBot");
  assert.equal(bots.by_bot[0].hits, 1, "assets are not logged");
  assert.equal(bots.by_bot[0].type, "ai");
});

test("SEO: keywords seeded; rankings come only from GSC rows", async () => {
  const { repo, get, post } = setup();
  const k1 = (await (await get("/api/crm/seo/keywords")).json()) as any;
  assert.ok(k1.keywords.some((k: any) => k.keyword === "winsxs folder"));
  assert.ok(k1.keywords.every((k: any) => k.position === null), "no GSC data -> no fabricated positions");

  const store = new SeoStore(repo.db);
  store.upsertGscRows([
    { date: "2026-10-10", query: "winsxs folder", page: "https://sweeprcleaner.com/clean/folder/winsxs", clicks: 4, impressions: 100, ctr: 0.04, position: 8 },
    { date: "2026-10-11", query: "winsxs folder", page: "https://sweeprcleaner.com/clean/folder/winsxs", clicks: 6, impressions: 100, ctr: 0.06, position: 6 },
  ]);
  const k2 = (await (await get("/api/crm/seo/keywords")).json()) as any;
  const w = k2.keywords.find((k: any) => k.keyword === "winsxs folder");
  assert.equal(w.position, 7);
  assert.equal(w.clicks, 10);
  assert.equal(w.impressions, 200);
  assert.equal(w.ranking_url, "https://sweeprcleaner.com/clean/folder/winsxs");
  assert.equal(w.potential_clicks_at_1, 56);

  const ov = (await (await get("/api/crm/seo/overview")).json()) as any;
  assert.equal(ov.traffic.current.clicks, 10);
  assert.equal(ov.keywords.distribution.top10, 1);
  assert.equal(ov.authority.own, null, "no OPR key -> no authority number");

  const add = await post("/api/crm/seo/keywords", { keyword: "Disk Cleanup Windows 11", cluster: "head" });
  assert.equal(add.status, 200);
});

test("SEO: outreach rows import as backlinks; homepages flagged instead of faked", async () => {
  const { repo, post, get } = setup();
  repo.addOutreachLog({ who: "x", website: "example.com", url: "https://example.com", how: "Email", category: null, status: "listed" } as any);
  const r = (await (await post("/api/crm/seo/backlinks/import-outreach")).json()) as any;
  assert.ok(r.added >= 1);
  const list = (await (await get("/api/crm/seo/backlinks")).json()) as any;
  assert.ok(list.backlinks.every((b: any) => b.status === "unverified"));
  assert.equal(list.summary.referring_domains, 0, "nothing counts until verified live");
  const bad = await post("/api/crm/seo/backlinks", { source_url: "http://10.0.0.1/admin" });
  assert.equal(bad.status, 400);
});

test("SEO Phase 3: DataForSEO syncs keywords, domain overview, backlinks, link gap & enforces spend cap", async () => {
  const repo = openDb(":memory:");
  const store = new SeoStore(repo.db);
  store.addKeyword("winsxs folder", "pseo-folder", "/clean/folder/winsxs");
  store.addKeyword("pc cleaner", "head", "/");

  const mockDfsFetch = async (url: string, init?: RequestInit): Promise<Response> => {
    const body = init?.body ? JSON.parse(String(init.body)) : null;
    const ok = (cost: number, result: unknown[]) =>
      new Response(
        JSON.stringify({
          status_code: 20000,
          status_message: "Ok.",
          cost,
          tasks: [{ status_code: 20000, status_message: "Ok.", cost, result }],
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      );

    if (url.endsWith("/v3/appendix/user_data")) {
      return ok(0, [{ login: "test_user", money: { total: 50, balance: 0.91 } }]);
    }
    if (url.endsWith("/v3/keywords_data/google_ads/search_volume/live")) {
      assert.equal(body[0].location_code, 2840);
      return ok(0.075, [
        {
          keyword: "winsxs folder",
          search_volume: 5400,
          cpc: 1.85,
          competition: "LOW",
          competition_index: 18,
          monthly_searches: [{ year: 2026, month: 9, search_volume: 5400 }],
        },
        {
          keyword: "pc cleaner",
          search_volume: 40500,
          cpc: 4.2,
          competition: "HIGH",
          competition_index: 82,
          monthly_searches: [{ year: 2026, month: 9, search_volume: 40500 }],
        },
      ]);
    }
    if (url.endsWith("/v3/dataforseo_labs/google/bulk_keyword_difficulty/live")) {
      return ok(0.011, [
        {
          items: [
            { keyword: "winsxs folder", keyword_difficulty: 22 },
            { keyword: "pc cleaner", keyword_difficulty: 74 },
          ],
        },
      ]);
    }
    if (url.endsWith("/v3/dataforseo_labs/google/ranked_keywords/live")) {
      return ok(0.015, [
        {
          metrics: {
            organic: {
              pos_1: 1,
              pos_2_3: 2,
              pos_4_10: 5,
              pos_11_20: 9,
              etv: 680.4,
              count: 42,
              estimated_paid_traffic_cost: 1240.5,
            },
          },
          items: [
            {
              keyword_data: {
                keyword: "winsxs folder",
                keyword_info: { search_volume: 5400, cpc: 1.85, competition_level: "LOW", competition: 0.18 },
                keyword_properties: { keyword_difficulty: 22 },
                search_intent_info: { main_intent: "informational" },
              },
              ranked_serp_element: {
                serp_item: {
                  rank_group: 6,
                  url: "https://sweeprcleaner.com/clean/folder/winsxs",
                  etv: 290.5,
                },
              },
            },
            {
              keyword_data: {
                keyword: "delete windows.old safely",
                keyword_info: { search_volume: 1900, cpc: 0.9, competition_level: "LOW", competition: 0.1 },
                keyword_properties: { keyword_difficulty: 15 },
                search_intent_info: { main_intent: "informational" },
              },
              ranked_serp_element: {
                serp_item: {
                  rank_group: 11,
                  url: "https://sweeprcleaner.com/clean/folder/windows-old",
                  etv: 38.0,
                },
              },
            },
          ],
        },
      ]);
    }
    if (url.endsWith("/v3/dataforseo_labs/google/domain_rank_overview/live")) {
      return ok(0.0101, [
        {
          items: [
            {
              metrics: {
                organic: {
                  pos_1: 120,
                  pos_2_3: 240,
                  pos_4_10: 800,
                  pos_11_20: 1500,
                  etv: 185000,
                  count: 24000,
                  estimated_paid_traffic_cost: 410000,
                },
              },
            },
          ],
        },
      ]);
    }
    if (url.endsWith("/v3/backlinks/summary/live")) {
      return ok(0.02, [
        {
          rank: 34,
          backlinks: 128,
          referring_domains: 41,
          referring_domains_nofollow: 11,
          referring_ips: 38,
          broken_backlinks: 2,
          backlinks_spam_score: 4,
          referring_links_attributes: { nofollow: 28 },
        },
      ]);
    }
    if (url.endsWith("/v3/backlinks/bulk_ranks/live")) {
      return ok(0.02, [
        {
          items: [
            { target: "sweeprcleaner.com", rank: 34 },
            { target: "ccleaner.com", rank: 81 },
            { target: "bleachbit.org", rank: 68 },
          ],
        },
      ]);
    }
    if (url.endsWith("/v3/backlinks/backlinks/live")) {
      return ok(0.022, [
        {
          items: [
            {
              domain_from: "majorgeeks.com",
              url_from: "https://www.majorgeeks.com/files/details/sweepr_cleaner.html",
              url_to: "https://sweeprcleaner.com/",
              anchor: "Sweepr Cleaner",
              dofollow: true,
              domain_from_rank: 72,
              page_from_rank: 41,
              first_seen: "2026-09-01 12:00:00 +00:00",
              last_seen: "2026-10-18 12:00:00 +00:00",
            },
          ],
        },
      ]);
    }
    if (url.endsWith("/v3/backlinks/domain_intersection/live")) {
      return ok(0.023, [
        {
          items: [
            {
              domain_intersection: {
                "1": { target: "majorgeeks.com", backlinks: 18, referring_domains: 1, rank: 77, backlinks_spam_score: 2, first_seen: "2024-01-01" },
                "2": { target: "majorgeeks.com", backlinks: 6, referring_domains: 1, rank: 77, backlinks_spam_score: 2, first_seen: "2024-03-01" },
              },
              summary: { intersections_count: 2 },
            },
          ],
        },
      ]);
    }
    throw new Error(`Unexpected URL in mockDfsFetch: ${url}`);
  };

  const { syncDfsKeywords, syncDfsDomainOverview, syncDfsBacklinks, syncDfsCompetitorLinkGap, fetchDfsAccountStatus } = await import("../src/seo/dataforseo.js");
  const cfg = {
    siteUrl: "https://sweeprcleaner.com",
    dataForSeoLogin: "test_user",
    dataForSeoPassword: "test_password",
    dataForSeoLocationCode: 2840,
    dataForSeoLanguageCode: "en",
  };
  const comps = ["ccleaner.com", "bleachbit.org"];

  const status = await fetchDfsAccountStatus(store, cfg, mockDfsFetch);
  assert.equal(status.configured, true);
  assert.equal(status.balance_usd, 0.91);

  const kwRes = await syncDfsKeywords(store, cfg, mockDfsFetch);
  assert.equal(kwRes.search_volume_updated, 2);
  assert.equal(kwRes.kd_updated, 2);
  const winsxs = store.listKeywords().find((k) => k.keyword === "winsxs folder")!;
  assert.equal(winsxs.search_volume, 5400);
  assert.equal(winsxs.kd, 22);
  assert.equal(winsxs.cpc, 1.85);

  const domRes = await syncDfsDomainOverview(store, cfg, comps, true, mockDfsFetch);
  assert.equal(domRes.ranked_keywords_synced, 2);
  const winsxsAfter = store.listKeywords().find((k) => k.keyword === "winsxs folder")!;
  assert.equal(winsxsAfter.serp_position, 6);
  assert.equal(winsxsAfter.search_intent, "informational");

  const blRes = await syncDfsBacklinks(store, cfg, comps, mockDfsFetch);
  assert.equal(blRes.discovered_backlinks_added, 1);
  const ownMetric = store.domainMetrics(["sweeprcleaner.com"])[0];
  assert.equal(ownMetric.dfs_rank, 34);
  assert.equal(ownMetric.dfs_referring_domains, 41);
  assert.equal(ownMetric.dfs_dofollow_rd, 30);
  assert.equal(ownMetric.dfs_dofollow_backlinks, 100);
  assert.equal(ownMetric.dfs_organic_etv, 680.4);

  const gapRes = await syncDfsCompetitorLinkGap(store, cfg, comps, 50, mockDfsFetch);
  assert.equal(gapRes.opportunities_found, 1);
  const pushed = store.pushLinkGapToOutreach("majorgeeks.com");
  assert.equal(pushed.already_existed, false);
  const pushedDup = store.pushLinkGapToOutreach("majorgeeks.com");
  assert.equal(pushedDup.already_existed, true);

  // Spend cap guard prevents accidental overrun
  store.setSetting("dfs_spend_cap_usd", 0.05);
  await assert.rejects(() => syncDfsKeywords(store, cfg, mockDfsFetch), /spend cap reached/i);
});

test("SEO: DataForSEO error mapping returns 403 for 40104 verification, 402 for balance/spend cap, and surfaces verification_required", async () => {
  const repo = openDb(":memory:");
  const store = new SeoStore(repo.db);
  store.addKeyword("winsxs folder", "pseo-folder", "/clean/folder/winsxs");

  let mode: "40104" | "40200" | "503" | "ok" = "40104";
  const upstreamCalls: string[] = [];

  const mockDfsFetcher = async (url: string): Promise<Response> => {
    upstreamCalls.push(url);
    if (url.endsWith("/v3/appendix/user_data")) {
      return new Response(
        JSON.stringify({
          status_code: 20000,
          status_message: "Ok.",
          cost: 0,
          tasks: [{ status_code: 20000, status_message: "Ok.", cost: 0, result: [{ login: "test_dfs_user", money: { total: 1, balance: 1 } }] }],
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }
    if (mode === "40104") {
      return new Response(
        JSON.stringify({
          status_code: 20000,
          status_message: "Ok.",
          cost: 0,
          tasks: [
            {
              status_code: 40104,
              status_message: "Please verify your account before using the API. You can complete verification in the user panel: https://app.dataforseo.com/ .",
              cost: 0,
              result: null,
            },
          ],
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }
    if (mode === "40200") {
      return new Response(
        JSON.stringify({
          status_code: 20000,
          status_message: "Ok.",
          cost: 0,
          tasks: [{ status_code: 40200, status_message: "Payment Required.", cost: 0, result: null }],
        }),
        { status: 200, headers: { "content-type": "application/json" } }
      );
    }
    if (mode === "503") {
      return new Response("Service Unavailable", { status: 503, statusText: "Service Unavailable" });
    }
    return new Response(
      JSON.stringify({
        status_code: 20000,
        status_message: "Ok.",
        cost: 0.015,
        tasks: [
          {
            status_code: 20000,
            status_message: "Ok.",
            cost: 0.015,
            result: [{ metrics: { organic: { pos_1: 0, pos_2_3: 0, pos_4_10: 1, pos_11_20: 2, etv: 12.5, count: 3, estimated_paid_traffic_cost: 20 } }, items: [] }],
          },
        ],
      }),
      { status: 200, headers: { "content-type": "application/json" } }
    );
  };

  const seoRouter = createSeoRouter({
    store,
    providers: {
      siteUrl: "https://sweeprcleaner.com",
      dataForSeoLogin: "test_dfs_user",
      dataForSeoPassword: "test_dfs_password",
      dataForSeoLocationCode: 2840,
      dataForSeoLanguageCode: "en",
    },
    localFetcher: async () => new Response("<html><title>ok</title></html>", { status: 200, headers: { "content-type": "text/html" } }),
    seedPaths: ["/"],
    defaultKeywords: [],
    dfsFetcher: mockDfsFetcher,
  });

  // 1. 40104 on POST /dfs/backlinks -> HTTP 403 + structured verification error
  const blRes = await seoRouter.request("/dfs/backlinks", { method: "POST", body: "{}" });
  assert.equal(blRes.status, 403);
  const blJson = (await blRes.json()) as any;
  assert.equal(blJson.error, "dfs_account_unverified");
  assert.equal(blJson.dfs_code, 40104);
  assert.equal(blJson.action_url, "https://app.dataforseo.com/");
  assert.match(blJson.message, /app\.dataforseo\.com/);
  assert.doesNotMatch(blJson.message, /still propagating/i);

  // 2. GET /dfs/status and GET /overview expose verification_required & summary
  const statusJson1 = (await (await seoRouter.request("/dfs/status")).json()) as any;
  assert.equal(statusJson1.verification_required, true);
  assert.equal(statusJson1.last_error_code, 40104);
  assert.equal(statusJson1.verification_url, "https://app.dataforseo.com/");
  assert.ok(statusJson1.recent_calls?.[0]?.summary);

  const ovJson1 = (await (await seoRouter.request("/overview")).json()) as any;
  assert.equal(ovJson1.dfs.verification_required, true);
  assert.equal(ovJson1.dfs.last_error_code, 40104);

  // 3. POST /dfs/keywords short-circuits on 40104 after 1 upstream call (no wasted second request)
  upstreamCalls.length = 0;
  const kwRes = await seoRouter.request("/dfs/keywords", { method: "POST", body: "{}" });
  assert.equal(kwRes.status, 403);
  assert.equal(upstreamCalls.length, 1);

  // 4. 40200 -> 402, spend cap -> 402, upstream 503 -> 502
  mode = "40200";
  const balRes = await seoRouter.request("/dfs/backlinks", { method: "POST", body: "{}" });
  assert.equal(balRes.status, 402);
  assert.equal(((await balRes.json()) as any).error, "dfs_insufficient_balance");

  store.setSetting("dfs_spend_cap_usd", 0);
  const capRes = await seoRouter.request("/dfs/backlinks", { method: "POST", body: "{}" });
  assert.equal(capRes.status, 402);
  assert.equal(((await capRes.json()) as any).error, "dfs_spend_cap_reached");
  store.setSetting("dfs_spend_cap_usd", 0.95);

  mode = "503";
  const err503Res = await seoRouter.request("/dfs/backlinks", { method: "POST", body: "{}" });
  assert.equal(err503Res.status, 502);
  assert.equal(((await err503Res.json()) as any).error, "dfs_upstream_error");

  // 5. Subsequent 20000 success clears verification_required back to false
  mode = "ok";
  const okDomRes = await seoRouter.request("/dfs/domain-overview", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ include_competitors: false }),
  });
  assert.equal(okDomRes.status, 200);

  const statusJson2 = (await (await seoRouter.request("/dfs/status")).json()) as any;
  assert.equal(statusJson2.verification_required, false);
  const ovJson2 = (await (await seoRouter.request("/overview")).json()) as any;
  assert.equal(ovJson2.dfs.verification_required, false);
});

test("SEO GSC Growth Plan: 301 variant consolidation, competitor pages, and index hygiene", async () => {
  const { app } = setup();

  // 1. Retired 5-variant boilerplate slugs 301-redirect to canonical parent guides
  const retiredChecks: Array<[string, string]> = [
    ["/clean/app/opera-gx-service-worker-cachestorage", "/clean/app/opera-gx-cache"],
    ["/clean/app/medal-tv-media-blob-storage", "/clean/app/medal-tv-cache"],
    ["/clean/app/capcut-pc-service-worker-cachestorage", "/clean/app/capcut-desktop-cache"],
    ["/clean/app/adobe-creative-cloud-service-worker-cachestorage", "/clean/app/creative-cloud-installer-cache"],
    ["/clean/app/elgato-stream-deck-media-blob-storage", "/clean/app/elgato-streamdeck-cache"],
    ["/clean/app/elgato-stream-deck-code-bytecode-cache", "/clean/app/elgato-streamdeck-cache"],
    ["/clean/app/elgato-stream-deck-service-worker-cachestorage", "/clean/app/elgato-streamdeck-cache"],
    ["/clean/app/elgato-stream-deck-gpu-shader-cache", "/clean/app/elgato-streamdeck-cache"],
    ["/clean/app/elgato-stream-deck-crashpad-dump-logs", "/clean/app/elgato-streamdeck-cache"],
    ["/clean/folder/nvidia-shader-cache", "/clean/app/nvidia-dxcache"],
    ["/clean/folder/package-cache-programdata", "/clean/folder/programdata-package-cache"],
  ];
  for (const [oldPath, expectedTarget] of retiredChecks) {
    const res = await app.request(oldPath);
    assert.equal(res.status, 301, `${oldPath} should 301 redirect`);
    assert.equal(res.headers.get("location"), expectedTarget);
    const targetRes = await app.request(expectedTarget);
    assert.equal(targetRes.status, 200, `${expectedTarget} should return 200 OK`);
  }

  // 2. New competitor comparison and alternative pages return 200 OK with valid schema
  const compPaths = [
    "/vs/ccleaner",
    "/vs/bleachbit",
    "/vs/cleanmypc",
    "/vs/avast-cleanup",
    "/vs/wise-disk-cleaner",
    "/vs/glary-utilities",
    "/alternatives/ccleaner",
    "/alternatives/bleachbit",
    "/alternatives/cleanmypc",
    "/alternatives/avast-cleanup",
    "/alternatives/wise-disk-cleaner",
    "/alternatives/glary-utilities",
  ];
  for (const p of compPaths) {
    const res = await app.request(p);
    assert.equal(res.status, 200, `${p} should return 200`);
    const parsed = parseHtml(await res.text());
    assert.ok(parsed.title && parsed.title.length >= 40, `${p} title present`);
    assert.ok(parsed.canonical?.endsWith(p), `${p} canonical matches`);
    assert.equal(parsed.jsonLdErrors, 0, `${p} JSON-LD valid`);
  }

  // 3. Checkout parameter URLs carry X-Robots-Tag: noindex, nofollow & Cloudflare email link 301s
  const orderRes = await app.request("/order?plan=annual");
  assert.equal(orderRes.headers.get("x-robots-tag"), "noindex, nofollow");
  const cfRes = await app.request("/cdn-cgi/l/email-protection");
  assert.equal(cfRes.status, 301);
  assert.equal(cfRes.headers.get("location"), "/support");

  // 4. 100% Catalog-Wide Title & Meta Description Uniqueness + Sub-Folders Breakdown Table Assertion
  const { getCleanItems, buildPseoTitle, buildPseoDescription, renderPseoPage } = await import("../src/pseo.js");
  const allItems = getCleanItems();
  assert.ok(allItems.length >= 350, `Expected at least 350 canonical clean items, found ${allItems.length}`);

  const seenTitles = new Map<string, string>();
  const seenDescs = new Map<string, string>();
  for (const item of allItems) {
    const title = buildPseoTitle(item);
    const desc = buildPseoDescription(item);
    assert.ok(
      title.length >= 30 && title.length <= 115,
      `Item ${item.slug} title length ${title.length} out of bounds [30..115]: "${title}"`
    );
    assert.ok(
      desc.length >= 70 && desc.length <= 160,
      `Item ${item.slug} description length ${desc.length} out of bounds [70..160]: "${desc}"`
    );
    assert.equal(
      seenTitles.has(title),
      false,
      `Duplicate pSEO title "${title}" between ${seenTitles.get(title)} and ${item.slug}`
    );
    seenTitles.set(title, item.slug);
    assert.equal(
      seenDescs.has(desc),
      false,
      `Duplicate pSEO description "${desc}" between ${seenDescs.get(desc)} and ${item.slug}`
    );
    seenDescs.set(desc, item.slug);
  }

  // Verify Consolidated Master Pages render the Sub-Folders & Cache Locations Breakdown Table
  const operaItem = allItems.find((i) => i.slug === "opera-gx-cache")!;
  assert.ok(operaItem, "opera-gx-cache master guide must exist");
  const operaHtml = renderPseoPage(operaItem);
  assert.ok(
    operaHtml.includes('id="subfolders-breakdown-table"'),
    "Consolidated master page must include id=\"subfolders-breakdown-table\""
  );
  assert.ok(
    operaHtml.includes("Sub-folder safety breakdown"),
    "Consolidated master page must include Sub-folder safety breakdown heading"
  );

  // 5. Localized routes (/de, /fr, /es, /:loc/pricing) serve self-referencing canonicals & native metadata
  for (const [locPath, expectedCanon] of [
    ["/de", "https://sweeprcleaner.com/de"],
    ["/fr", "https://sweeprcleaner.com/fr"],
    ["/es", "https://sweeprcleaner.com/es"],
    ["/de/pricing", "https://sweeprcleaner.com/de/pricing"],
    ["/fr/pricing", "https://sweeprcleaner.com/fr/pricing"],
    ["/es/pricing", "https://sweeprcleaner.com/es/pricing"],
  ] as const) {
    const locRes = await app.request(locPath);
    assert.equal(locRes.status, 200);
    const parsedLoc = parseHtml(await locRes.text());
    assert.equal(parsedLoc.canonical, expectedCanon, `${locPath} must self-canonicalize to ${expectedCanon}`);
    assert.ok(
      parsedLoc.title && parsedLoc.title.length >= 30 && parsedLoc.title.length <= 60,
      `${locPath} title length in bounds: "${parsedLoc.title}"`
    );
    assert.ok(
      parsedLoc.metaDescription && parsedLoc.metaDescription.length >= 70 && parsedLoc.metaDescription.length <= 160,
      `${locPath} description length in bounds`
    );
  }

  // 6. /download picker and /checkout/success include canonical/noindex & GA4 purchase event
  const dlPickerRes = await app.request("/download?platform=picker");
  assert.equal(dlPickerRes.status, 200);
  assert.equal(dlPickerRes.headers.get("x-robots-tag"), "noindex, nofollow");
  const dlPickerHtml = await dlPickerRes.text();
  const parsedDl = parseHtml(dlPickerHtml);
  assert.equal(parsedDl.canonical, "https://sweeprcleaner.com/download");
  assert.ok(/noindex/i.test(parsedDl.metaRobots ?? ""), "/download picker must include meta noindex");
  assert.ok(dlPickerHtml.includes('/analytics.js'), "/download picker must load /analytics.js");

  const successRes = await app.request("/checkout/success?web=1&subscription_id=sub_ga4_test");
  assert.equal(successRes.status, 200);
  const successHtml = await successRes.text();
  assert.ok(successHtml.includes('/analytics.js'), "/checkout/success must load /analytics.js");
  assert.ok(successHtml.includes("SWEEPR_PURCHASE_EVENT"), "/checkout/success must inject SWEEPR_PURCHASE_EVENT");
});

test("SEO GSC Server Connection & Inpages S1/S2 Intent-Gap Automation", async () => {
  const { app, get, post } = setup();

  // 1. Runtime GSC config endpoint accepts site_url and validates credentials
  const cfgRes = await post("/api/crm/seo/gsc/config", {
    site_url: "sc-domain:sweeprcleaner.com",
    service_account_json: {
      client_email: "gsc-bot@sweepr-seo.iam.gserviceaccount.com",
      private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC\n-----END PRIVATE KEY-----\n",
    },
  });
  assert.equal(cfgRes.status, 200);
  const cfgJson = (await cfgRes.json()) as any;
  assert.equal(cfgJson.ok, true);
  assert.equal(cfgJson.gsc.configured, true);
  assert.equal(cfgJson.gsc.api_credentials_configured, true);
  assert.equal(cfgJson.gsc.auth_mode, "service_account");
  assert.equal(cfgJson.gsc.site_url, "sc-domain:sweeprcleaner.com");
  assert.equal(cfgJson.gsc.service_account, "gsc-bot@sweepr-seo.iam.gserviceaccount.com");

  // 2. Ingest verified sc-domain:sweeprcleaner.com seed rows & run Intent-Gap classifier
  const ingestRes = await post("/api/crm/seo/gsc/ingest", {
    use_seed: true,
    run_intent_gap: true,
    persist_state: false,
  });
  assert.equal(ingestRes.status, 200);
  const ingestJson = (await ingestRes.json()) as any;
  assert.equal(ingestJson.ok, true);
  assert.ok(ingestJson.ingested >= 30, `Expected >= 30 seeded GSC rows, got ${ingestJson.ingested}`);
  assert.equal(ingestJson.gsc.configured, true);

  // 3. Verify GET /api/crm/seo/gsc/intent-gap returns 4-intent distribution & queues
  const gapRes = await get("/api/crm/seo/gsc/intent-gap");
  assert.equal(gapRes.status, 200);
  const gap = (await gapRes.json()) as any;
  assert.equal(gap.configured, true);
  assert.equal(gap.intent_distribution.length, 4);
  const intents = gap.intent_distribution.map((d: any) => d.intent);
  assert.deepEqual(intents, ["informational", "navigational", "commercial", "transactional"]);

  // Verify 14-day CTR cooldown guard on default path + deterministic ?as_of= timestamps
  const steamItem = gap.ctr_rewrite_queue.find((q: any) => q.slug === "steam-depotcache");
  assert.ok(steamItem, "steam-depotcache should appear in CTR rewrite queue");
  assert.equal(typeof steamItem.on_cooldown, "boolean", "steam-depotcache cooldown flag must be boolean");

  const activeCooldownRes = await get("/api/crm/seo/gsc/intent-gap?as_of=2026-11-24T12:00:00Z");
  assert.equal(activeCooldownRes.status, 200);
  const activeCooldownGap = (await activeCooldownRes.json()) as any;
  const steamActive = activeCooldownGap.ctr_rewrite_queue.find((q: any) => q.slug === "steam-depotcache");
  assert.ok(steamActive, "steam-depotcache should appear in active-cooldown CTR rewrite queue");
  assert.equal(steamActive.on_cooldown, true, "steam-depotcache must be on 14d cooldown on 2026-11-24");
  assert.equal(steamActive.cooldown_days_remaining, 7, "steam-depotcache should have 7 cooldown days remaining on 2026-11-24");

  const expiredCooldownRes = await get("/api/crm/seo/gsc/intent-gap?as_of=2026-12-02T12:00:00Z");
  assert.equal(expiredCooldownRes.status, 200);
  const expiredCooldownGap = (await expiredCooldownRes.json()) as any;
  const steamExpired = expiredCooldownGap.ctr_rewrite_queue.find((q: any) => q.slug === "steam-depotcache");
  assert.ok(steamExpired, "steam-depotcache should appear in post-cooldown CTR rewrite queue");
  assert.equal(steamExpired.on_cooldown, false, "steam-depotcache cooldown must expire by 2026-12-02");
  assert.equal(steamExpired.cooldown_days_remaining, 0, "steam-depotcache cooldown_days_remaining must be 0 after expiry");

  const obsItem = gap.ctr_rewrite_queue.find((q: any) => q.slug === "obs-studio-logs-crashes");
  assert.ok(obsItem, "obs-studio-logs-crashes should appear in CTR rewrite queue");
  if (!obsItem.on_cooldown) {
    assert.equal(obsItem.eligible_for_rewrite, true, "obs-studio-logs-crashes is off cooldown and eligible for rewrite");
  } else {
    assert.ok(obsItem.cooldown_days_remaining > 0, "obs-studio-logs-crashes cooldown active");
  }
  const eligibleItem = gap.ctr_rewrite_queue.find((q: any) => q.eligible_for_rewrite === true);
  assert.ok(eligibleItem, "striking distance queue must have items eligible for rewrite");

  // Verify commercial comparison gap & Microsoft Ads cid=255115583 exact-match queue
  assert.ok(gap.commercial_gap_queue.length >= 2, "commercial gap queue populated");
  assert.ok(gap.transactional_ad_queue.length >= 5, "Microsoft Ads exact-match queue populated");
  assert.equal(gap.transactional_ad_queue[0].microsoft_ads_customer_id, "255115583");

  // 4. Verify POST /api/crm/seo/gsc/intent-gap/execute syncs search_intent to seo_keywords
  const execRes = await post("/api/crm/seo/gsc/intent-gap/execute", { persist_state: false });
  assert.equal(execRes.status, 200);
  const execJson = (await execRes.json()) as any;
  assert.equal(execJson.ok, true);
  assert.ok(execJson.keywords_classified_and_synced >= 25);

  const ovRes = await get("/api/crm/seo/overview");
  const ov = (await ovRes.json()) as any;
  assert.equal(ov.providers.gsc.configured, true);
  assert.ok(ov.gsc.intent_gap_last_run !== null);
});

test("SEO A4 Bloat Watch Detector & A5 Listing Freshness Monitor", async () => {
  const { app, get, post } = setup();

  // --- A4: Bloat Watch Detector (Retired /bloat-watch routes 301-redirect to /state-of-windows-storage or canonical /clean/*) ---
  const hubRes = await app.request("/bloat-watch");
  assert.equal(hubRes.status, 301);
  assert.equal(hubRes.headers.get("location"), "/state-of-windows-storage");

  const studyRes = await app.request("/state-of-windows-storage");
  assert.equal(studyRes.status, 200);
  const parsedStudy = parseHtml(await studyRes.text());
  assert.equal(parsedStudy.jsonLdErrors, 0);

  const postRes = await app.request("/bloat-watch/windows-11-24h2-8gb-update-cache-bug");
  assert.equal(postRes.status, 301);
  assert.equal(postRes.headers.get("location"), "/clean/folder/windows-11-24h2-update-cache-8gb-bug");

  const draftPublicRes = await app.request("/bloat-watch/logitech-ghub-2026-media-blob-leak");
  assert.equal(draftPublicRes.status, 301);
  assert.equal(draftPublicRes.headers.get("location"), "/clean/app/logitech-ghub-installer-cache");

  // 2. Scan incoming signal -> scores >= 7 -> creates draft with 5-step VM checklist
  const scanRes = await post("/api/crm/seo/bloat-watch/scan", {
    signals: [
      {
        title: "Discord Update Leaves 12.4 GB GPUCache & Code Cache on C Drive After Patch",
        summary: "Users report C: drive full after update due to orphaned %AppData%\\discord\\Cache and GPUCache files.",
        source_name: "Reddit r/discordapp",
        source_url: "https://www.reddit.com/r/discordapp/",
      },
    ],
    fetch_live_feeds: false,
  });
  assert.equal(scanRes.status, 200);
  const scanJson = (await scanRes.json()) as any;
  assert.equal(scanJson.ok, true);
  assert.equal(scanJson.drafts_created, 1);
  assert.ok(scanJson.evaluated[0].relevance_score >= 7);
  const createdSlug = scanJson.evaluated[0].slug;

  // 3. Record VM measurements -> interpolates numbers into article, Reddit reply, and press pitch
  const measureRes = await post(`/api/crm/seo/bloat-watch/${createdSlug}/measure`, {
    before_gb: 12.4,
    after_gb: 0.5,
    tested_os_build: "Windows 11 24H2 (Build 26100)",
    app_version: "Discord Stable 2026.11",
    safe_verdict: "SAFE TO DELETE",
  });
  assert.equal(measureRes.status, 200);
  const measureJson = (await measureRes.json()) as any;
  assert.equal(measureJson.post.measurements.reclaimed_gb, 11.9);
  assert.ok(measureJson.post.reddit_reply_draft.includes("11.9 GB"));
  assert.ok(measureJson.post.press_pitch_draft.includes("11.9 GB"));

  // 4. Publish draft -> now redirects cleanly to canonical /clean/app/discord-cache
  const pubRes = await post(`/api/crm/seo/bloat-watch/${createdSlug}/publish`, { ping_indexnow: false });
  assert.equal(pubRes.status, 200);
  const pubLiveRes = await app.request(`/bloat-watch/${createdSlug}`);
  assert.equal(pubLiveRes.status, 301);
  assert.equal(pubLiveRes.headers.get("location"), "/clean/app/discord-cache");

  // --- A5: Listing Freshness & Auto-Publish Monitor ---
  const listRes = await get("/api/crm/seo/listings");
  assert.equal(listRes.status, 200);
  const listJson = (await listRes.json()) as any;
  assert.equal(listJson.expected_version, "0.1.0");
  assert.ok(listJson.listings.length >= 8);

  // Check pad_xml (current v0.1.0) and simulated stale listing on alternativeto (v0.0.9)
  const checkPadRes = await post("/api/crm/seo/listings/check", {
    platform_id: "pad_xml",
    expected_version: "0.1.0",
  });
  assert.equal(checkPadRes.status, 200);
  const checkPadJson = (await checkPadRes.json()) as any;
  assert.equal(checkPadJson.listings[0].version_status, "current");
  assert.equal(checkPadJson.listings[0].detected_version, "0.1.0");

  const checkStaleRes = await post("/api/crm/seo/listings/check", {
    platform_id: "alternativeto",
    expected_version: "0.1.0",
    mock_html: {
      alternativeto: {
        html: '<html><body><h1>SWEEPR Cleaner v0.0.9</h1><a href="https://sweeprcleaner.com">Website</a></body></html>',
        httpStatus: 200,
        hasBacklink: true,
      },
    },
  });
  assert.equal(checkStaleRes.status, 200);
  const checkStaleJson = (await checkStaleRes.json()) as any;
  assert.equal(checkStaleJson.listings[0].version_status, "stale");
  assert.equal(checkStaleJson.listings[0].detected_version, "0.0.9");
  assert.equal(checkStaleJson.listings[0].crm_task_status, "open");
  assert.ok(checkStaleJson.listings[0].crm_task_note.includes("v0.0.9"));

  // Check "v0.1.0 unsigned" detection on softpedia -> even if version string is 0.1.0, unsigned flag triggers stale + open CRM task
  const checkUnsignedRes = await post("/api/crm/seo/listings/check", {
    platform_id: "softpedia",
    expected_version: "0.1.0",
    mock_html: {
      softpedia: {
        html: '<html><body><h1>SWEEPR Cleaner v0.1.0 unsigned</h1><p>Note: Unknown Publisher warning</p><span itemprop="ratingValue">4.8</span><a href="https://sweeprcleaner.com">Website</a></body></html>',
        httpStatus: 200,
        hasBacklink: true,
      },
    },
  });
  assert.equal(checkUnsignedRes.status, 200);
  const checkUnsignedJson = (await checkUnsignedRes.json()) as any;
  assert.equal(checkUnsignedJson.listings[0].version_status, "stale");
  assert.equal(checkUnsignedJson.listings[0].detected_version, "0.1.0");
  assert.equal(checkUnsignedJson.listings[0].detected_rating, "4.8/5");
  assert.equal(checkUnsignedJson.listings[0].crm_task_status, "open");
  assert.ok(checkUnsignedJson.listings[0].crm_task_note.includes("STALE UNSIGNED LISTING"));

  // Verify CRM tasks endpoint returns both open listing rows and synced outreach_logs rows
  const tasksRes = await get("/api/crm/seo/listings/tasks");
  assert.equal(tasksRes.status, 200);
  const tasksJson = (await tasksRes.json()) as any;
  assert.ok(tasksJson.open_count >= 2);
  assert.ok(tasksJson.crm_outreach_tasks.some((t: any) => t.who.includes("[A5 Listing: softpedia]")));

  // Resolve softpedia once updated to signed v0.1.0
  const checkResolvedRes = await post("/api/crm/seo/listings/check", {
    platform_id: "softpedia",
    expected_version: "0.1.0",
    mock_html: {
      softpedia: {
        html: '<html><body><h1>SWEEPR Cleaner v0.1.0 (Authenticode Signed)</h1><span itemprop="ratingValue">4.9</span><a href="https://sweeprcleaner.com">Website</a></body></html>',
        httpStatus: 200,
        hasBacklink: true,
      },
    },
  });
  assert.equal(checkResolvedRes.status, 200);
  const checkResolvedJson = (await checkResolvedRes.json()) as any;
  assert.equal(checkResolvedJson.listings[0].version_status, "current");
  assert.equal(checkResolvedJson.listings[0].crm_task_status, "resolved");
});

test("Phase 1 Actions 1.1, 1.5, 1.6, 1.7, and 1.8 end-to-end verification", async () => {
  const { app, get, post } = setup();

  // Action 1.1: End-to-End Measurement & £0 Probe Verification
  const verifyRes = await post("/api/crm/verify-measurement", {
    utm_source: "bing",
    utm_medium: "cpc",
    msclkid: "msclkid_test_phase1",
  });
  assert.equal(verifyRes.status, 200);
  const verifyJson = (await verifyRes.json()) as any;
  assert.equal(verifyJson.ok, true);
  assert.equal(verifyJson.zero_pound_probe_verified, true);
  assert.equal(verifyJson.ga4_purchase_event_contract.verified, true);
  assert.ok(verifyJson.attribution_fields_verified.includes("msclkid"));

  // Action 1.5: Top 30+ Strike-Zone Title & Meta Rewrite (10 new off-cooldown GSC pages added -> 37 total)
  const webviewRes = await app.request("/clean/folder/localappdata-webview2-ebwebview-cache");
  assert.equal(webviewRes.status, 200);
  const parsedWebview = parseHtml(await webviewRes.text());
  assert.equal(
    parsedWebview.title,
    "Delete WebView2 EBWebView? YES (1.5–9 GB) — Safe Guide"
  );
  assert.ok((parsedWebview.title?.length ?? 0) >= 30 && (parsedWebview.title?.length ?? 0) <= 115);
  assert.ok((parsedWebview.metaDescription?.length ?? 0) >= 70 && (parsedWebview.metaDescription?.length ?? 0) <= 160);

  const genshinRes = await app.request("/clean/app/genshin-impact-update-cache");
  assert.equal(genshinRes.status, 200);
  const parsedGenshin = parseHtml(await genshinRes.text());
  assert.equal(
    parsedGenshin.title,
    "Can I Delete Genshin Temp? YES (3–22 GB) — Safe Guide"
  );

  // Action 1.6: /safe-to-delete Interactive Checker (Campaign 1 MVP)
  const stdPageRes = await app.request("/safe-to-delete");
  assert.equal(stdPageRes.status, 200);
  const parsedStd = parseHtml(await stdPageRes.text());
  assert.equal(parsedStd.jsonLdErrors, 0);
  assert.ok((parsedStd.title?.length ?? 0) >= 30 && (parsedStd.title?.length ?? 0) <= 60);
  assert.ok((parsedStd.metaDescription?.length ?? 0) >= 70 && (parsedStd.metaDescription?.length ?? 0) <= 160);
  assert.ok(parsedStd.jsonLdTypes.includes("WebApplication"));

  const stdApiRes = await app.request("/api/safe-to-delete/check", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      input: [
        "C:\\Program Files (x86)\\Steam\\depotcache, 14.5 GB",
        "C:\\Users\\Benjamin\\AppData\\Local\\NVIDIA\\DXCache, 6.2 GB",
        "C:\\ProgramData\\Package Cache, 9.0 GB",
        "C:\\Windows\\System32",
      ].join("\n"),
    }),
  });
  assert.equal(stdApiRes.status, 200);
  const stdApiJson = (await stdApiRes.json()) as any;
  assert.equal(stdApiJson.ok, true);
  assert.equal(stdApiJson.total_inputs, 4);
  assert.equal(stdApiJson.safe_count, 2);
  assert.equal(stdApiJson.caution_count, 1);
  assert.equal(stdApiJson.danger_count, 1);
  assert.equal(stdApiJson.estimated_reclaimable_gb, 29.7);

  // Action 1.7: Campaign 3 Wave 1 Submission Pack
  const packRes = await get("/api/crm/seo/listings/submission-pack");
  assert.equal(packRes.status, 200);
  const packJson = (await packRes.json()) as any;
  assert.equal(packJson.release_version, "0.1.0");
  assert.equal(
    packJson.hashes.windows_exe_sha256,
    "FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A"
  );
  assert.equal(
    packJson.hashes.windows_msi_sha256,
    "33E5427E84AB8FC4F3D01DFD17404F7CB38B70B9731A8C2CCFBB62876711933A"
  );
  assert.ok(packJson.wave_1_channels.length >= 7);

  // Action 1.8: A3 Download-Without-Install SmartScreen Recovery Telemetry
  const recoveryEventRes = await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "smartscreen_recovery_shown",
      platform: "windows",
      metadata: { page: "/download" },
    }),
  });
  assert.equal(recoveryEventRes.status, 200);
  const recoveryClickRes = await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "smartscreen_recovery_clicked",
      platform: "windows",
      metadata: { action: "web_checkout_fallback" },
    }),
  });
  assert.equal(recoveryClickRes.status, 200);
});

test("A3 Download-Without-Install Recovery: T+30m flag, Step 2 banner, T+2h transactional email & Step 4 outcome logging", async () => {
  const { app, get, post } = setup();

  // 1. Visitor A downloads SWEEPRCleaner.exe and also has an email known from a started checkout (/api/lead)
  const attrA = "attr_a3_prospect_alpha";
  const dlResA = await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "installer_downloaded",
      platform: "windows",
      attribution_id: attrA,
      metadata: { installer: "SWEEPRCleaner.exe", page: "/download" },
    }),
  });
  assert.equal(dlResA.status, 200);

  const leadResA = await app.request("/api/lead", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "prospect.alpha@example.com",
      attribution_id: attrA,
    }),
  });
  assert.equal(leadResA.status, 200);

  // 2. Visitor B downloads and installs within 5 minutes (< 30m) -> never flagged, email skipped
  const attrB = "attr_a3_fast_beta";
  await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "installer_downloaded",
      platform: "windows",
      attribution_id: attrB,
    }),
  });
  await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "app_installed",
      platform: "windows",
      attribution_id: attrB,
    }),
  });

  const statusBRes = await app.request(`/api/telemetry/recovery-status?attribution_id=${attrB}`);
  assert.equal(statusBRes.status, 200);
  const statusB = (await statusBRes.json()) as any;
  assert.equal(statusB.installed, true);
  assert.equal(statusB.should_show_banner, false);
  assert.equal(statusB.recovery_outcome, "installed_within_30m");

  // 3. Step 1: Evaluate at T+31m -> Visitor A is flagged (no app_installed within 30 min)
  const eval30mRes = await post("/api/crm/recovery/evaluate", {
    advance_seconds: 31 * 60,
    send_emails: true,
  });
  assert.equal(eval30mRes.status, 200);
  const eval30m = (await eval30mRes.json()) as any;
  assert.equal(eval30m.newly_flagged_30m, 1);
  assert.equal(eval30m.emails_sent_2h, 0);

  // 4. Step 2: On Visitor A's next site visit, recovery-status triggers the "Did Windows stop the install?" banner
  const statusARes = await app.request(`/api/telemetry/recovery-status?attribution_id=${attrA}`);
  assert.equal(statusARes.status, 200);
  const statusA = (await statusARes.json()) as any;
  assert.equal(statusA.tracked, true);
  assert.equal(statusA.flagged, true);
  assert.equal(statusA.should_show_banner, true);
  assert.equal(statusA.recovery_outcome, "flagged_uninstalled");
  assert.equal(statusA.sha256_exe, "FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A");
  assert.ok(Array.isArray(statusA.smartscreen_steps) && statusA.smartscreen_steps.length === 2);

  // Banner shown on next site visit
  await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "smartscreen_recovery_shown",
      platform: "windows",
      attribution_id: attrA,
      metadata: { page: "/pricing" },
    }),
  });

  // 5. Step 3: Evaluate at T+2h (125m) -> sends ONE transactional help email to prospect.alpha@example.com
  const eval2hRes = await post("/api/crm/recovery/evaluate", {
    advance_seconds: 125 * 60,
    send_emails: true,
  });
  assert.equal(eval2hRes.status, 200);
  const eval2h = (await eval2hRes.json()) as any;
  assert.equal(eval2h.emails_sent_2h, 1);

  // Calling evaluate again at T+3h sends 0 duplicate emails
  const eval3hRes = await post("/api/crm/recovery/evaluate", {
    advance_seconds: 180 * 60,
    send_emails: true,
  });
  const eval3h = (await eval3hRes.json()) as any;
  assert.equal(eval3h.emails_sent_2h, 0);

  // 6. Step 4: Visitor A launches the installer after the recovery flow -> logs outcome `recovered_after_email`
  await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "app_installed",
      platform: "windows",
      attribution_id: attrA,
    }),
  });

  const statsRes = await get("/api/crm/recovery/stats");
  assert.equal(statsRes.status, 200);
  const statsJson = (await statsRes.json()) as any;
  assert.equal(statsJson.summary.tracked_recovery_sessions, 2);
  assert.equal(statsJson.summary.flagged_30m_count, 1);
  assert.equal(statsJson.summary.banner_shown_count, 1);
  assert.equal(statsJson.summary.transactional_emails_sent_2h, 1);
  assert.equal(statsJson.summary.installed_within_30m, 1);
  assert.equal(statsJson.summary.recovered_after_email, 1);
  assert.equal(statsJson.summary.total_activated_or_recovered, 2);
  assert.equal(statsJson.summary.activation_rate_pct, 100);
});

test("GSC Merchant Listings JSON-LD validation: pricing, index, and safe-to-delete digital offers are clean and free of ReturnByMail/OfferShippingDetails", async () => {
  const { app } = setup();

  // 1. Verify all pages emitting Product / SoftwareApplication / WebApplication with Offers have zero Merchant Listing issues
  const offerPages = ["/", "/pricing", "/de/pricing", "/fr/pricing", "/es/pricing", "/safe-to-delete"];
  for (const path of offerPages) {
    const res = await app.request(path);
    assert.equal(res.status, 200, `${path} should return 200 OK`);
    const rawHtml = await res.text();
    assert.equal(rawHtml.includes("ReturnByMail"), false, `${path} must not contain ReturnByMail`);
    assert.equal(rawHtml.includes("OfferShippingDetails"), false, `${path} must not contain OfferShippingDetails`);
    const parsed = parseHtml(rawHtml);
    assert.equal(parsed.jsonLdErrors, 0, `${path} must have 0 JSON-LD syntax errors`);
    assert.deepEqual(
      parsed.merchantListingIssues,
      [],
      `${path} must have 0 GSC Merchant Listings issues, got: ${parsed.merchantListingIssues.join("; ")}`
    );
  }

  // 2. Verify parseHtml detects missing image, hasMerchantReturnPolicy, and shippingDetails when a non-digital paid Offer is incomplete, while exempting $0 free Offers
  const brokenProductHtml = `<!doctype html><html><head>
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": "Broken Product",
        "offers": {
          "@type": "Offer",
          "price": "9.99",
          "priceCurrency": "GBP"
        }
      }
    </script>
  </head><body></body></html>`;
  const brokenParsed = parseHtml(brokenProductHtml);
  assert.equal(brokenParsed.merchantListingIssues.length, 3);
  assert.ok(brokenParsed.merchantListingIssues.some((msg) => msg.includes('Missing field "image"')));
  assert.ok(brokenParsed.merchantListingIssues.some((msg) => msg.includes('Missing field "hasMerchantReturnPolicy"')));
  assert.ok(brokenParsed.merchantListingIssues.some((msg) => msg.includes('Missing field "shippingDetails"')));

  const freeProductHtml = `<!doctype html><html><head>
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": "Free Utility",
        "image": "https://sweeprcleaner.com/og-image.png",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "GBP"
        }
      }
    </script>
  </head><body></body></html>`;
  assert.deepEqual(parseHtml(freeProductHtml).merchantListingIssues, []);

  // 3. Verify synthetic reviews ("Marcus Vance", "Marcus T.") are removed and engineering proof badges are rendered on / and /pricing
  const indexHtml = await (await app.request("/")).text();
  const pricingHtml = await (await app.request("/pricing")).text();
  const safeHtml = await (await app.request("/safe-to-delete")).text();
  assert.equal(indexHtml.includes("Marcus Vance"), false, "index.html must not contain synthetic Marcus Vance review");
  assert.equal(pricingHtml.includes("Marcus Vance"), false, "pricing.html must not contain synthetic Marcus Vance review");
  assert.equal(safeHtml.includes("Marcus T."), false, "safe-to-delete must not contain synthetic Marcus T. review");
  for (const badge of [
    "Lightweight &amp; Fast — Never Slows Your Device",
    "Verified Safe — Never Deletes Personal Files",
    "100% Private — Your Files Never Leave Your Device",
  ]) {
    assert.ok(indexHtml.includes(badge), `index.html includes verifiable badge: ${badge}`);
    assert.ok(pricingHtml.includes(badge), `pricing.html includes verifiable badge: ${badge}`);
  }
  assert.ok(
    indexHtml.includes("7-Day Undo Quarantine — 2–10 GB Budget (5 GB Default, O(1) Move)"),
    "index.html includes qualified 7-Day Undo badge"
  );
  assert.ok(
    pricingHtml.includes("7-Day Undo Quarantine — 2–10 GB Budget (5 GB Default, O(1) Move)"),
    "pricing.html includes qualified 7-Day Undo badge"
  );
  assert.equal(
    indexHtml.includes("7-Day Undo — Put Back Any File in 1 Click"),
    false,
    "index.html must not contain unqualified legacy 7-Day Undo badge"
  );
  assert.equal(
    pricingHtml.includes("7-Day Undo — Put Back Any File in 1 Click"),
    false,
    "pricing.html must not contain unqualified legacy 7-Day Undo badge"
  );
});

test("Giveaway of the Day 24-hour activation engine: /giveaway page, 6-month 1-PC license key GOTD-2026-SWEEPR, 1-PC device limit, and window closure", async () => {
  const { app, get, post } = setup();

  // Open the 24-hour giveaway window explicitly via CRM (fail-closed by default)
  const nowSec = Math.floor(Date.now() / 1000);
  const openWinRes = await post("/api/crm/giveaway/window", {
    window_start_ts: nowSec - 3600,
    window_end_ts: nowSec + 3600,
    allow_preview_redemption: false,
  });
  assert.equal(openWinRes.status, 200);

  // 1. Public /giveaway and /giveaway/readme.txt routes render 200 OK
  const pageRes = await app.request("/giveaway");
  assert.equal(pageRes.status, 200);
  const pageHtml = await pageRes.text();
  assert.ok(pageHtml.includes("Giveaway of the Day"), "/giveaway page mentions Giveaway of the Day");
  assert.ok(pageHtml.includes("GOTD-2026-SWEEPR"), "/giveaway page displays full promo key GOTD-2026-SWEEPR");
  assert.ok(pageHtml.includes("GOTD50"), "/giveaway page includes 50% off upgrade coupon GOTD50");

  const readmeRes = await app.request("/giveaway/readme.txt");
  assert.equal(readmeRes.status, 200);
  const readmeTxt = await readmeRes.text();
  assert.ok(readmeTxt.includes("GOTD-2026-SWEEPR") && readmeTxt.includes("GOTD50"), "readme.txt contains key and upgrade coupon");

  // 2. Redeem via Desktop App OTP endpoint (/v1/account/verify-otp) using full Giveaway key GOTD-2026-SWEEPR
  const dev1 = "a".repeat(32);
  const dev2 = "b".repeat(32);
  const verifyDev1Res = await app.request("/v1/account/verify-otp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "gotd.user1@example.com",
      code: "GOTD-2026-SWEEPR",
      device_id: dev1,
      platform: "windows",
    }),
  });
  assert.equal(verifyDev1Res.status, 200);
  const verifyDev1 = (await verifyDev1Res.json()) as any;
  assert.equal(verifyDev1.active, true);
  assert.equal(verifyDev1.plan, "giveaway_6m");
  assert.ok(verifyDev1.token, "Issues signed Ed25519 entitlement token for PC #1");

  // 3. Enforce 1-PC device limit on giveaway_6m plan (2nd PC is rejected with 403 device_limit)
  const verifyDev2Res = await app.request("/v1/account/verify-otp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "gotd.user1@example.com",
      code: "GOTD-2026-SWEEPR",
      device_id: dev2,
      platform: "windows",
    }),
  });
  assert.equal(verifyDev2Res.status, 403);
  const verifyDev2 = (await verifyDev2Res.json()) as any;
  assert.equal(verifyDev2.error, "device_limit");

  // 4. Close the 24-hour window via CRM endpoint and verify new redemptions are rejected with giveaway_window_closed
  const closeWinRes = await post("/api/crm/giveaway/window", {
    window_start_ts: 1000,
    window_end_ts: 2000,
    allow_preview_redemption: false,
  });
  assert.equal(closeWinRes.status, 200);

  const expiredRes = await app.request("/api/giveaway/redeem", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "late.visitor@example.com",
      code: "GOTD-2026-SWEEPR",
    }),
  });
  assert.equal(expiredRes.status, 400);
  const expiredJson = (await expiredRes.json()) as any;
  assert.equal(expiredJson.error, "giveaway_window_closed");

  // 5. Verify CRM giveaway status endpoint reports total redemptions
  const statusRes = await get("/api/crm/giveaway/status");
  assert.equal(statusRes.status, 200);
  const statusJson = (await statusRes.json()) as any;
  assert.equal(statusJson.total_redemptions, 1);
  assert.equal(statusJson.window_open, false);
});

test("Marketing Strategy Updates 1–5: Desktop Telemetry + A1 Truth Loop (n>=30), 301 Sub-Variant Modules, CTR Rescue Titles, Bloat Watch Benchmarks & Inline Safe-to-Delete Widget", async () => {
  const { app, get, post } = setup();

  // --- Update 1A: Desktop POST /v1/accounts records app_installed & links to recent Windows download ---
  const dlAttr = "attr_desktop_bridge_test";
  await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "installer_downloaded",
      platform: "windows",
      attribution_id: dlAttr,
    }),
  });

  // Desktop app launches and calls POST /v1/accounts (without browser cookie attribution_id)
  const acctRes = await app.request("/v1/accounts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      device_id: "c".repeat(32),
      device_type: "pc",
      platform: "windows",
      version: "0.2.0",
    }),
  });
  assert.equal(acctRes.status, 200);

  // Verify A3 recovery session was matched via allowRecentWindowsFallback
  const recStatusRes = await app.request(`/api/telemetry/recovery-status?attribution_id=${dlAttr}`);
  assert.equal(recStatusRes.status, 200);
  const recStatus = (await recStatusRes.json()) as any;
  assert.equal(recStatus.installed, true, "POST /v1/accounts should mark the recent Windows download session as installed");

  // --- Update 1B: A1 Telemetry -> Content Truth Loop enforces k-anonymity floor (n >= 30) ---
  // Ingest 29 scan samples for steam-depotcache -> below n=30 floor, badge must NOT render
  const samples29 = Array.from({ length: 29 }, (_, idx) => ({
    slug: "steam-depotcache",
    bytes: (4 + (idx % 12)) * 1024 * 1024 * 1024, // 4 GB to 15 GB
  }));
  const ingest29Res = await post("/api/crm/seo/telemetry-truth/ingest", {
    samples: samples29,
  });
  assert.equal(ingest29Res.status, 200);
  const ingest29Json = (await ingest29Res.json()) as any;
  assert.equal(ingest29Json.ingested, 29);
  assert.equal(ingest29Json.summaries[0].sample_count, 29);
  assert.equal(ingest29Json.summaries[0].qualifies_k_anonymity, false, "Below k-anonymity floor (29 < 30), stat must not be active");

  const steamBefore30Html = await (await app.request("/clean/app/steam-depotcache")).text();
  assert.ok(!steamBefore30Html.includes('id="telemetry-truth-badge"'), "Must not render telemetry badge when n < 30");

  // Ingest 30th sample via live POST /v1/telemetry/event (scan_completed)
  const scanEventRes = await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "scan_completed",
      platform: "windows",
      attribution_id: "anon_client_29",
      metadata: {
        total_bytes: 9 * 1024 * 1024 * 1024,
        rule_bytes: {
          "steam-depotcache": 9 * 1024 * 1024 * 1024,
        },
      },
    }),
  });
  assert.equal(scanEventRes.status, 200);

  const steamAfter30Html = await (await app.request("/clean/app/steam-depotcache")).text();
  assert.ok(steamAfter30Html.includes('id="telemetry-truth-badge"'), "Renders telemetry badge once n >= 30");
  assert.ok(
    steamAfter30Html.includes("Measured across 30 Sweepr scans: median"),
    "Displays live median & p90 callout once n >= 30"
  );

  // --- Update 2: 301 Sub-Variant Keyword Preservation on canonical pSEO pages ---
  const logiHtml = await (await app.request("/clean/app/logitech-options-plus-cache")).text();
  assert.ok(logiHtml.includes('id="consolidated-subcache-modules"'), "Logitech Options+ page renders consolidated sub-cache section");
  assert.ok(logiHtml.includes("Media Blob Storage"), "Covers -media-blob sub-variant");
  assert.ok(logiHtml.includes("Service Worker CacheStorage"), "Covers -service-worker sub-variant");
  assert.ok(logiHtml.includes("Code &amp; Bytecode Cache"), "Covers -code-cache sub-variant");
  assert.ok(logiHtml.includes("Graphics Shader Cache"), "Covers -gpu-cache sub-variant");
  assert.ok(logiHtml.includes("Crashpad Dump Logs"), "Covers -crashpad sub-variant");
  assert.equal(/\\depots\\/i.test(logiHtml.match(/id="consolidated-subcache-modules"[\s\S]*?<\/section>/i)?.[0] || ""), false);

  // --- Update 3: CTR Rescue Titles & Descriptions + Dual-Intent Stream Deck FAQ ---
  const ctrTargets = [
    {
      path: "/clean/app/steam-depotcache",
      expectedTitle: "Can I Delete Steam depotcache? YES (2–25 GB) — Safe Guide",
      isFolder: false,
    },
    {
      path: "/clean/app/riot-client-logs",
      expectedTitle: "Can I Delete Riot Client Logs? YES (1.5–8 GB) — Safe Guide",
      isFolder: false,
    },
    {
      path: "/clean/app/logitech-ghub-installer-cache",
      expectedTitle: "Can I Delete LGHUB Depots? YES (1.5–8 GB) — Safe Guide",
      isFolder: false,
    },
    {
      path: "/clean/app/stremio-desktop-cache",
      expectedTitle: "Can I Delete Stremio Cache? YES (2–10 GB) — Safe Guide",
      isFolder: false,
    },
    {
      path: "/clean/app/amd-shader-cache",
      expectedTitle: "Can I Delete AMD DxCache? YES (2–12 GB) — Safe Guide",
      isFolder: false,
    },
    {
      path: "/clean/app/comfyui-temp-output-cache",
      expectedTitle: "Can I Delete ComfyUI Temp? YES (2–18 GB) — Safe Guide",
      isFolder: false,
    },
    {
      path: "/clean/app/genshin-impact-update-cache",
      expectedTitle: "Can I Delete Genshin Temp? YES (3–22 GB) — Safe Guide",
      isFolder: false,
    },
    {
      path: "/clean/folder/winsxs",
      expectedTitle: "Can You Delete WinSxS? No — Safe DISM Cleanup Guide (Win 11)",
      isFolder: true,
    },
    {
      path: "/clean/folder/programdata-package-cache",
      expectedTitle: "ProgramData\\Package Cache: Safe to Delete? (MSI Guide)",
      isFolder: true,
    },
    {
      path: "/clean/app/elgato-streamdeck-cache",
      expectedTitle: "Delete Elgato StreamDeck Cache? YES (1–4 GB) — Safe Guide",
      isFolder: false,
    },
    {
      path: "/clean/folder/windows-livekernelreports",
      expectedTitle: "LiveKernelReports & WATCHDOG .dmp: Safe to Delete? (Win 11)",
      isFolder: true,
    },
    {
      path: "/clean/app/vivaldi-browser-cache",
      expectedTitle: "Can I Delete Vivaldi Cache? YES (1–5 GB) — Safe Guide",
      isFolder: false,
    },
    {
      path: "/clean/app/jetbrains-intellij-cache",
      expectedTitle: "Delete IntelliJ IDEA Cache? YES (1–8 GB) — Safe Guide",
      isFolder: false,
    },
  ];

  for (const target of ctrTargets) {
    const res = await app.request(target.path);
    assert.equal(res.status, 200, `${target.path} should return 200`);
    const html = await res.text();
    const parsed = parseHtml(html);
    const titleStr = parsed.title ?? "";
    const descStr = parsed.metaDescription ?? "";
    assert.equal(titleStr, target.expectedTitle, `${target.path} title matches CTR rescue title`);
    assert.ok(
      titleStr.length >= 30 && titleStr.length <= 115,
      `${target.path} title length (${titleStr.length}) within 30-115 chars`
    );
    assert.ok(
      descStr.length >= 70 && descStr.length <= 160,
      `${target.path} description length (${descStr.length}) within 70-160 chars`
    );
    if (target.isFolder) {
      assert.equal(
        descStr.includes("Zero save files or active logins lost"),
        false,
        `${target.path} OS folder description must not claim save files/logins: ${descStr}`
      );
    } else if (target.path !== "/clean/app/stremio-desktop-cache" && target.path !== "/clean/app/jetbrains-intellij-cache") {
      assert.ok(
        descStr.includes("Zero save files or active logins lost") && descStr.includes("6.76 MB Sweepr scan"),
        `${target.path} description includes save/login reassurance and 6.76 MB Sweepr scan CTA: ${descStr}`
      );
    }
  }

  // Verify redirect aliases for vivaldi-cache and intellij-idea-caches
  const vivaldiRedirect = await app.request("/clean/app/vivaldi-cache", { redirect: "manual" });
  assert.equal(vivaldiRedirect.status, 301);
  assert.equal(vivaldiRedirect.headers.get("location"), "/clean/app/vivaldi-browser-cache");

  const intellijRedirect = await app.request("/clean/app/intellij-idea-caches", { redirect: "manual" });
  assert.equal(intellijRedirect.status, 301);
  assert.equal(intellijRedirect.headers.get("location"), "/clean/app/jetbrains-intellij-cache");

  // Verify Stream Deck page includes physical LCD hardware cleaning guidance alongside software cache
  const streamDeckHtml = await (await app.request("/clean/app/elgato-streamdeck-cache")).text();
  assert.ok(
    streamDeckHtml.includes("physical Elgato Stream Deck LCD keys") && streamDeckHtml.includes("70% isopropyl alcohol"),
    "Stream Deck page addresses both software cache and physical LCD key cleaning intent"
  );

  // --- Update 4: Retired /bloat-watch/* Gamer/AI/Dev Benchmarks 301-redirect cleanly to canonical /clean/* guides ---
  const bloatSlugs = [
    ["/bloat-watch/logitech-ghub-options-plus-depots-media-blob-benchmark-2026", "/clean/app/logitech-ghub-installer-cache"],
    ["/bloat-watch/elgato-streamdeck-cef-media-blob-cache-bloat-2026", "/clean/app/elgato-streamdeck-cache"],
    ["/bloat-watch/comfyui-cursor-ai-developer-cache-bloat-2026", "/clean/app/comfyui-temp-output-cache"],
  ] as const;
  for (const [bPath, expectedTarget] of bloatSlugs) {
    const bRes = await app.request(bPath, { redirect: "manual" });
    assert.equal(bRes.status, 301, `${bPath} should 301-redirect to canonical guide`);
    assert.equal(bRes.headers.get("location"), expectedTarget);
    const tRes = await app.request(expectedTarget);
    assert.equal(tRes.status, 200, `${expectedTarget} should return 200 OK`);
    const bParsed = parseHtml(await tRes.text());
    assert.equal(bParsed.jsonLdErrors, 0, `${expectedTarget} must have valid JSON-LD`);
  }

  // --- Update 5: Above-the-Fold Interactive "Safe-to-Delete + 1-Click Clean" Conversion Widget ---
  assert.ok(
    steamAfter30Html.includes('id="sweepr-inline-checker-widget"') &&
      steamAfter30Html.includes('id="inlineSafeCheckInput"') &&
      steamAfter30Html.includes('id="inlineSafeCheckBtn"'),
    "pSEO pages render the above-the-fold interactive Safe-to-Delete + 1-Click Clean widget"
  );
});

test("Phase 2 & 3 Builds: Action 2.7 (Retired Tool Redirects & Live Tool Hubs), Action 2.2 (A2 One-Click Approve), Action 3.1 (A/B Experiments) & Action 3.4 (A6 Annual Renewal Recap)", async () => {
  const { app, get, post } = setup();

  // --- Action 2.7: Consolidated Tool Redirects (/tools/:slug -> 301 /clean/:category/:slug) & Live Utility Hubs ---
  const hubRes = await app.request("/tools");
  assert.equal(hubRes.status, 200);
  const hubHtml = await hubRes.text();
  assert.ok(hubHtml.includes("/safe-to-delete"), "/tools hub links to /safe-to-delete");
  assert.ok(hubHtml.includes("/tools/pc-cache-calculator"), "/tools hub links to /tools/pc-cache-calculator");

  const { RETIRED_TOOL_REDIRECTS } = await import("../src/transactional-tools.js");
  for (const [slug, target] of Object.entries(RETIRED_TOOL_REDIRECTS)) {
    const tRes = await app.request(`/tools/${slug}`, { redirect: "manual" });
    assert.equal(tRes.status, 301, `/tools/${slug} returns 301`);
    assert.equal(tRes.headers.get("location"), target, `/tools/${slug} redirects to ${target}`);
    const canonRes = await app.request(target);
    assert.equal(canonRes.status, 200, `${target} returns 200 OK`);
    const canonHtml = await canonRes.text();
    const parsed = parseHtml(canonHtml);
    assert.equal(parsed.jsonLdErrors, 0, `${target} has valid JSON-LD`);
    assert.deepEqual(parsed.merchantListingIssues, [], `${target} has 0 GSC Merchant Listing issues`);
    assert.ok(canonHtml.includes('id="manual-troubleshooting-notes"'), `${target} renders merged troubleshooting notes`);
    assert.ok(canonHtml.includes('id="subfolders-breakdown-table"'), `${target} renders merged subfolder breakdown`);
  }

  for (const liveToolPath of ["/tools/pc-cache-calculator", "/safe-to-delete"]) {
    const lRes = await app.request(liveToolPath);
    assert.equal(lRes.status, 200, `${liveToolPath} returns 200 OK`);
    const parsed = parseHtml(await lRes.text());
    assert.equal(parsed.jsonLdErrors, 0, `${liveToolPath} has valid JSON-LD`);
  }

  // --- Action 2.2: A2 Intent-Gap One-Click Approve & Microsoft Ads Export ---
  const approveCtrRes = await post("/api/crm/seo/gsc/intent-gap/approve", {
    action_type: "ctr_rewrite",
    decision: "approve",
    slug: "vrchat-cache",
    title: "VRChat Cache Folder: Safe to Delete? Free 10–30 GB Fast",
    meta_description:
      "Is %LocalAppData%Low\\VRChat\\VRChat\\Cache-WindowsPlayer safe to delete? Yes—reclaim 10–30 GB of cached VRChat worlds & avatars in 1 click without sign-outs.",
    persist_state: false,
  });
  assert.equal(approveCtrRes.status, 200);
  const vrchatHtml = await (await app.request("/clean/app/vrchat-cache")).text();
  const vrchatParsed = parseHtml(vrchatHtml);
  assert.equal(
    vrchatParsed.title,
    "VRChat Cache Folder: Safe to Delete? Free 10–30 GB Fast",
    "Approving a ctr_rewrite in A2 immediately updates the live pSEO page title"
  );

  const approveAdRes = await post("/api/crm/seo/gsc/intent-gap/approve", {
    action_type: "transactional_ad",
    decision: "approve",
    query: "discord cache cleaner",
    max_cpc_gbp: 0.45,
    target_url: "https://sweeprcleaner.com/tools/discord-cache-cleaner",
  });
  assert.equal(approveAdRes.status, 200);

  const adsExportRes = await get("/api/crm/seo/gsc/intent-gap/ads-export");
  assert.equal(adsExportRes.status, 200);
  const adsExportJson = (await adsExportRes.json()) as any;
  assert.equal(adsExportJson.approved_count, 1);
  assert.ok(adsExportJson.csv.includes('"discord cache cleaner",Exact,0.45'));

  const approveCommRes = await post("/api/crm/seo/gsc/intent-gap/approve", {
    action_type: "commercial_gap",
    decision: "approve",
    query: "ccleaner alternative windows 11",
    target_url: "/vs/ccleaner",
  });
  assert.equal(approveCommRes.status, 200);

  // --- Action 3.1: Conversion A/B Testing Engine ---
  const assignRes = await app.request("/api/experiments/assign?visitor_id=vis_alpha_101");
  assert.equal(assignRes.status, 200);
  const assignJson = (await assignRes.json()) as any;
  const assignedVariant = assignJson.assignments.checker_cta_copy_v1.variant;
  assert.ok(assignedVariant === "A" || assignedVariant === "B");

  await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "experiment_conversion",
      platform: "windows",
      metadata: {
        experiment: "checker_cta_copy_v1",
        variant: assignedVariant,
        action: "order_annual",
      },
    }),
  });

  const expSummaryRes = await get("/api/crm/experiments");
  assert.equal(expSummaryRes.status, 200);
  const expSummary = (await expSummaryRes.json()) as any;
  const checkerExp = expSummary.experiments.find((e: any) => e.id === "checker_cta_copy_v1");
  assert.ok(checkerExp, "checker_cta_copy_v1 is returned in /api/crm/experiments");
  assert.equal(checkerExp.variants[assignedVariant].conversions, 1);
  assert.equal(checkerExp.winning_variant, assignedVariant);

  // --- Action 3.4: A6 Annual-Renewal Value Recap (Active vs Dormant Segmentation & Idempotency) ---
  // Create an account and simulate scan + clean telemetry (18.5 GB reclaimed)
  const acctRes = await app.request("/v1/accounts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      device_id: "d".repeat(32),
      device_type: "pc",
      email: "annual.active@example.com",
    }),
  });
  assert.equal(acctRes.status, 200);
  const acctJson = (await acctRes.json()) as any;
  const activeAccountId = acctJson.account_id;

  await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "scan_completed",
      platform: "windows",
      account_id: activeAccountId,
      metadata: { total_bytes: 20 * 1024 * 1024 * 1024 },
    }),
  });
  await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "clean_completed",
      platform: "windows",
      account_id: activeAccountId,
      metadata: { cleaned_bytes: 18.5 * 1024 * 1024 * 1024, files_removed: 4120 },
    }),
  });

  const triggerRecapRes = await post("/api/crm/renewal-recap/trigger", {
    account_id: activeAccountId,
  });
  assert.equal(triggerRecapRes.status, 200);
  const triggerRecap = (await triggerRecapRes.json()) as any;
  assert.equal(triggerRecap.skipped_duplicate, false);
  assert.equal(triggerRecap.recap.segment, "active");
  assert.equal(triggerRecap.recap.total_cleaned_gb, 18.5);
  assert.ok(triggerRecap.subject.includes("You reclaimed 18.5 GB this year"));

  // Second trigger within 25 days is skipped via idempotency guard
  const dupRecapRes = await post("/api/crm/renewal-recap/trigger", {
    account_id: activeAccountId,
  });
  assert.equal(dupRecapRes.status, 200);
  const dupRecap = (await dupRecapRes.json()) as any;
  assert.equal(dupRecap.skipped_duplicate, true);
});

test("Automated Keyword Research & Low-Competition Opportunity Engine: 4-source discovery, OpportunityScore (0-100), 4-stage anti-cannibalization, 6 quality gates & CRM endpoints", async () => {
  const {
    scoreKeywordOpportunity,
    resolveKeywordAgainstCorpus,
    validateCandidateCleanItem,
    WINDOWS_ECOSYSTEM_OPPORTUNITY_REGISTRY,
    LOCKED_TEST_TITLE_SLUGS,
  } = await import("../src/seo/keywords.js");
  const { getCleanItems } = await import("../src/pseo.js");

  // 1. Mathematical OpportunityScore calibration: low-comp transactional/problem queries vs high-KD head terms
  const lowCompToolScore = scoreKeywordOpportunity({
    keyword: "marvel rivals shader cache cleaner",
    googleAutocompleteRank: 2,
    bingAutocompleteRank: 1,
    avgSpaceGb: 12,
    isCuratedEcosystemSeed: true,
  });
  assert.ok(
    lowCompToolScore.opportunity_score >= 90,
    `Expected low-comp tool query >= 90, got ${lowCompToolScore.opportunity_score}`
  );
  assert.equal(lowCompToolScore.is_low_competition, true);

  const strikeZoneScore = scoreKeywordOpportunity({
    keyword: "can i delete steam depotcache",
    gscImpressions28d: 12,
    gscPosition: 11.0,
    dfsKd: 18,
  });
  assert.ok(
    strikeZoneScore.opportunity_score >= 85,
    `Expected strike-zone query >= 85, got ${strikeZoneScore.opportunity_score}`
  );

  const headTermScore = scoreKeywordOpportunity({
    keyword: "pc cleaner",
    dfsSearchVolume: 40500,
    dfsKd: 74,
  });
  assert.ok(
    headTermScore.opportunity_score < 75,
    `Expected high-KD head term < 75, got ${headTermScore.opportunity_score}`
  );
  assert.equal(headTermScore.is_low_competition, false);

  // 2. 4-Stage Anti-Cannibalization & Entity Resolver
  const discordRes = resolveKeywordAgainstCorpus(
    "clear discord gpu cache",
    "%AppData%\\discord\\Cache\\Cache_Data"
  );
  assert.equal(discordRes.matched, true);
  assert.equal(discordRes.recommendedAction, "enrich_existing_page");

  // Catches category-prefixed redirect ("app:nuget-package-cache" -> "/clean/app/nuget-packages-http-cache")
  const nugetRes = resolveKeywordAgainstCorpus("nuget package cache");
  assert.equal(nugetRes.matched, true);
  assert.equal(nugetRes.matchType, "SLUG_OR_REDIRECT_FAMILY");
  assert.equal(nugetRes.recommendedAction, "enrich_existing_page");

  // Routes net-new uncaptured 2025/2026 app to create_pseo_app
  const marvelRes = resolveKeywordAgainstCorpus("marvel rivals shader cache");
  assert.equal(marvelRes.matched, false);
  assert.equal(marvelRes.recommendedAction, "create_pseo_app");

  // 3. 6 Mandatory Pre-Write Quality Gates
  assert.equal(LOCKED_TEST_TITLE_SLUGS.has("steam-depotcache"), true);
  assert.equal(WINDOWS_ECOSYSTEM_OPPORTUNITY_REGISTRY.length, 32);

  const baseCleanItems = getCleanItems();
  for (const spec of WINDOWS_ECOSYSTEM_OPPORTUNITY_REGISTRY) {
    const existingWithoutSelf = baseCleanItems.filter((i) => i.slug.toLowerCase() !== spec.slug.toLowerCase());
    const gate = validateCandidateCleanItem(spec, existingWithoutSelf);
    assert.equal(
      gate.valid,
      true,
      `Registry candidate ${spec.slug} failed quality gates: ${gate.errors.join(", ")}`
    );
    assert.ok(gate.computedTitle.length >= 30 && gate.computedTitle.length <= 115);
    assert.ok(gate.computedDescription.length >= 70 && gate.computedDescription.length <= 158);
  }

  // Blocks OS-critical C:\Windows\System32 path
  const badCandidate = validateCandidateCleanItem({
    slug: "delete-system32-dlls",
    category: "folder",
    name: "Windows System32 Core DLLs",
    path: "C:\\Windows\\System32",
    safeToDelete: true,
    avgSpace: "10 GB",
    whatIsIt: "Core operating system binaries required for Windows boot and kernel execution.",
    whatHappens: "Deleting System32 destroys the Windows installation immediately.",
    manualSteps: ["Do not delete System32.", "Use sfc /scannow instead."],
  });
  assert.equal(badCandidate.valid, false);
  assert.ok(badCandidate.errors.some((e) => e.startsWith("critical_os_path_blocked")));

  // 4. End-to-End CRM Router Endpoints (/keywords/discover, /keywords/opportunities, /keywords/opportunities/publish)
  const { get, post } = setup();

  const discRes = await post("/api/crm/seo/keywords/discover", {
    seeds: ["marvel rivals shader", "windsurf ide"],
    fetch_autocomplete: true,
    enrich_dfs: false,
    limit: 25,
    persist_report: false,
  });
  assert.equal(discRes.status, 200);
  const discJson = (await discRes.json()) as any;
  assert.equal(discJson.ok, true);
  assert.ok(discJson.summary.total_evaluated >= 32);
  const ungeneratedRegistryCount = WINDOWS_ECOSYSTEM_OPPORTUNITY_REGISTRY.filter(
    (spec) => !baseCleanItems.some((i) => i.slug.toLowerCase() === spec.slug.toLowerCase())
  ).length;
  assert.equal(discJson.summary.new_pseo_ready_count, ungeneratedRegistryCount);
  assert.ok(discJson.top_opportunities.length > 0);
  assert.ok(discJson.ctr_enrichment_candidates.length > 0);

  const oppRes = await get("/api/crm/seo/keywords/opportunities?min_score=75&low_comp_only=true");
  assert.equal(oppRes.status, 200);
  const oppJson = (await oppRes.json()) as any;
  assert.equal(oppJson.ok, true);
  assert.ok(oppJson.opportunities.length > 0);
  assert.ok(oppJson.opportunities.every((o: any) => o.opportunity_score >= 75));

  const pubDryRes = await post("/api/crm/seo/keywords/opportunities/publish", {
    slug: "marvel-rivals-shader-cache",
    dry_run: true,
  });
  assert.equal(pubDryRes.status, 200);
  const pubDryJson = (await pubDryRes.json()) as any;
  assert.equal(pubDryJson.ok, true);
  assert.equal(pubDryJson.target_url, "/clean/app/marvel-rivals-shader-cache");
  assert.equal(pubDryJson.validation.valid, true);
});

test("CMO Automations v2: A1 23 Rust Rules, A7 90d Retirement/Noindex, A8 ROAS 65% Reinvestment, A9 Z-Test, A10 Giveaway/Abandonment, A11 State of Windows Storage & Unified Status", async () => {
  const { repo, app, get, post } = setup();

  // 1. A1 Telemetry Truth: Verify all 23 Windows + macOS Rust rules map to valid CleanItems & A11 /state-of-windows-storage renders
  const { RULE_ID_TO_CLEAN_SLUG, computeStateOfWindowsStorageReport } = await import("../src/seo/telemetry-truth.js");
  const { getCleanItems } = await import("../src/pseo.js");
  const allSlugs = new Set(getCleanItems().map((i) => i.slug));
  for (const [ruleId, mappedSlug] of Object.entries(RULE_ID_TO_CLEAN_SLUG)) {
    assert.equal(allSlugs.has(mappedSlug), true, `Rule ${ruleId} mapped to unknown slug ${mappedSlug}`);
  }
  assert.ok(Object.keys(RULE_ID_TO_CLEAN_SLUG).length >= 23);

  const storageRes = await app.request("/state-of-windows-storage");
  assert.equal(storageRes.status, 200);
  const storageHtml = await storageRes.text();
  assert.ok(storageHtml.includes("State of Windows Storage"));
  assert.ok(storageHtml.includes('"@type":"Dataset"'));
  assert.ok(storageHtml.includes("copyCitationMarkdownBtn"));
  assert.equal(storageHtml.includes("SWEEPR Storage Research Lab"), false);
  assert.equal(/0\s+anonymized\s+desktop\s+scan\s+samples/i.test(storageHtml), false);

  const storageApiRes = await get("/api/crm/seo/state-of-windows-storage");
  assert.equal(storageApiRes.status, 200);
  const storageApiJson = (await storageApiRes.json()) as any;
  assert.equal(storageApiJson.ok, true);
  assert.ok(storageApiJson.silos.length >= 6);
  assert.ok(storageApiJson.top_15_heaviest_folders.length === 15);
  assert.equal(storageApiJson.published_lab_benchmarks, 5, "Only the 5 verified Build 26200 labMeasurement records count as published_lab_benchmarks");
  const comfyRow = storageApiJson.top_15_heaviest_folders.find((r: any) => r.slug === "comfyui-temp-output-cache");
  if (comfyRow) {
    assert.notEqual(comfyRow.source, "lab_benchmark", "Absent comfyui-temp-output-cache must not be labeled lab_benchmark");
  }
  assert.equal(
    /comfyui-temp-output-cache[\s\S]{0,600}Win11 Build 26200 Lab/i.test(storageHtml),
    false,
    "/state-of-windows-storage must not label comfyui-temp-output-cache as Win11 Build 26200 Lab"
  );
  for (let i = 0; i < storageApiJson.top_15_heaviest_folders.length - 1; i++) {
    assert.ok(
      storageApiJson.top_15_heaviest_folders[i].reclaimable_gb >= storageApiJson.top_15_heaviest_folders[i + 1].reclaimable_gb,
      `top_15_heaviest_folders must be sorted descending by reclaimable_gb at index ${i}`
    );
  }

  // 2. A7 (Action 3.6): 90-Day Zero-Impression Page Retirement (retire_noindex / retire_merge) + Sitemap Exclusion
  const execGapRes = await post("/api/crm/seo/gsc/intent-gap/execute", {
    use_seed: true,
    persist_state: false,
  });
  assert.equal(execGapRes.status, 200);
  const execGapJson = (await execGapRes.json()) as any;
  assert.equal(execGapJson.ok, true);
  assert.ok(Array.isArray(execGapJson.report.retirement_candidates_90d));
  assert.ok(Array.isArray(execGapJson.report.winner_promotion_queue));
  assert.ok(execGapJson.report.retirement_candidates_90d.length > 0);

  const retireTarget = execGapJson.report.retirement_candidates_90d[0];
  const approveMergeRes = await post("/api/crm/seo/gsc/intent-gap/approve", {
    action_type: "retire_merge",
    decision: "approved",
    slug: retireTarget.slug,
    merge_into_slug: retireTarget.suggested_merge_into_slug || "discord-cache",
    reason: "Zero GSC impressions over 90 days — consolidated into cluster anchor",
  });
  assert.equal(approveMergeRes.status, 200);

  const retiredPageRes = await app.request(retireTarget.url);
  assert.equal(retiredPageRes.status, 200);
  const retiredHtml = await retiredPageRes.text();
  assert.ok(retiredHtml.includes('<meta name="robots" content="noindex, follow">'));
  assert.ok(retiredHtml.includes('id="soft-merge-consolidation-banner"'));

  const sitemapRes = await app.request("/sitemap.xml");
  assert.equal(sitemapRes.status, 200);
  const sitemapXml = await sitemapRes.text();
  assert.equal(sitemapXml.includes(retireTarget.url), false, "Noindexed slug should be dynamically filtered from /sitemap.xml");

  // Clean up override so subsequent tests aren't affected
  const { setApprovedIntentGapSeoOverride } = await import("../src/pseo.js");
  setApprovedIntentGapSeoOverride(retireTarget.slug, null);

  // 3. A8 (Action 3.2): Paid Ads ROAS & v3 65% Reinvestment Engine
  const reallocateRes = await post("/api/crm/ads/reallocate", {
    auto_adjust_bids: true,
    keyword_overrides: [
      {
        query: "sweepr cleaner pro",
        channel: "bing",
        clicks: 45,
        installs: 20,
        scans: 16,
        checkouts: 6,
        conversions: 3,
        spend_gbp: 22.5,
        revenue_gbp: 71.97,
        max_cpc_gbp: 0.55,
      },
      {
        query: "generic free disk utility",
        channel: "bing",
        clicks: 40,
        installs: 4,
        scans: 1,
        checkouts: 0,
        conversions: 0,
        spend_gbp: 24.0,
        revenue_gbp: 0,
        max_cpc_gbp: 0.6,
      },
    ],
  });
  assert.equal(reallocateRes.status, 200);
  const reallocateJson = (await reallocateRes.json()) as any;
  assert.equal(reallocateJson.ok, true);
  assert.ok(reallocateJson.bids_adjusted >= 1);
  assert.ok(reallocateJson.losers_paused >= 1);
  assert.equal(reallocateJson.report.totals.qualifies_for_65pct_reinvestment, true);
  assert.ok(reallocateJson.report.totals.reinvestment_unlock_gbp > 0);

  // 4. A9 (Action 3.1): Two-Proportion Z-Test Statistical Significance & Auto-Promotion at n >= 100
  const { computeTwoProportionZTest } = await import("../src/experiments.js");
  const lowSampleZ = computeTwoProportionZTest(20, 2, 20, 8);
  assert.equal(lowSampleZ.sample_size_reached, false);
  assert.equal(lowSampleZ.is_statistically_significant, false);
  assert.equal(lowSampleZ.statistically_significant_winner, null);

  const highSampleZ = computeTwoProportionZTest(150, 12, 150, 33);
  assert.equal(highSampleZ.sample_size_reached, true);
  assert.equal(highSampleZ.is_statistically_significant, true);
  assert.equal(highSampleZ.statistically_significant_winner, "B");
  assert.ok(highSampleZ.confidence_pct >= 95);

  // 5. A10: High-Intent Scan/Checkout Abandonment & Giveaway GOTD50 Lifecycle Sweep + /v1/conversion/offer
  const nowSec = Math.floor(Date.now() / 1000);
  const openWinRes = await post("/api/crm/giveaway/window", {
    window_start_ts: nowSec - 3600,
    window_end_ts: nowSec + 3600,
    allow_preview_redemption: false,
  });
  assert.equal(openWinRes.status, 200);
  const redeemRes = await app.request("/api/giveaway/redeem", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "gotd-lifecycle@example.com",
      code: "GOTD-2026-SWEEPR",
    }),
  });
  assert.equal(redeemRes.status, 200);
  const redeemJson = (await redeemRes.json()) as any;
  assert.equal(redeemJson.ok, true);

  // Backdate giveaway activation to 4 days ago so T+3d multi-device upsell triggers
  repo.db
    .prepare("UPDATE giveaway_redemptions SET created_at = ? WHERE email = ?")
    .run(nowSec - 4 * 86400, "gotd-lifecycle@example.com");

  const convEvalRes = await post("/api/crm/conversion/evaluate", { now_sec: nowSec });
  assert.equal(convEvalRes.status, 200);
  const convEvalJson = (await convEvalRes.json()) as any;
  assert.equal(convEvalJson.ok, true);
  assert.equal(convEvalJson.giveaway.nurture_3d_sent, 1);

  const offerRes = await app.request(
    `/v1/conversion/offer?email=${encodeURIComponent("gotd-lifecycle@example.com")}&bytes_found=${12 * 1024 * 1024 * 1024}`
  );
  assert.equal(offerRes.status, 200);
  const offerJson = (await offerRes.json()) as any;
  assert.equal(offerJson.ok, true);
  assert.equal(offerJson.offer_type, "giveaway_5device_upgrade");
  assert.equal(offerJson.coupon, "GOTD50");

  // 6. Unified CMO Automations Status & Runner (/api/crm/automations/status & /api/crm/automations/run)
  const runAutoRes = await post("/api/crm/automations/run", { job_id: "A1_telemetry_truth" });
  assert.equal(runAutoRes.status, 200);
  const statusRes = await get("/api/crm/automations/status");
  assert.equal(statusRes.status, 200);
  const statusJson = (await statusRes.json()) as any;
  assert.equal(statusJson.ok, true);
  assert.equal(statusJson.total_jobs, 21);
  const a1Job = statusJson.jobs.find((j: any) => j.id === "A1_telemetry_truth");
  assert.equal(a1Job.last_status, "ok");
});

test("CMO Automations v3: Persistent Storage Ledger, GEO llms.txt, Dunning/Winback, Post-Clean Aha Referral & Leaf-to-Tool Crosslinks", async () => {
  const { app, repo, get, post } = setup();

  // 1. R1 & A14: Persistent Account Storage Ledger survives 90-day analytics_events TTL & triggers 5 GB Aha referral
  const ahaDeviceId = "e".repeat(32);
  const acctRes = await app.request("/v1/accounts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      device_id: ahaDeviceId,
      device_type: "pc",
      email: "aha-milestone@example.com",
    }),
  });
  assert.equal(acctRes.status, 200);
  const acctJson = (await acctRes.json()) as any;
  const ahaAccountId = acctJson.account_id as string;
  const cleanBytes = 6.5 * 1024 * 1024 * 1024; // 6.5 GB

  const telRes = await app.request("/v1/telemetry/event", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event_name: "clean_completed",
      platform: "windows",
      device_id: ahaDeviceId,
      metadata: {
        bytes_cleaned: cleanBytes,
        files_cleaned: 1420,
      },
    }),
  });
  assert.equal(telRes.status, 200);
  const telJson = (await telRes.json()) as any;
  assert.equal(telJson.ok, true);
  assert.equal(telJson.milestone_unlocked, true);
  assert.ok(telJson.referral_url);

  // Simulate 90-day analytics_events TTL pruning all events and verify renewal recap retains lifetime bytes
  repo.db.prepare("DELETE FROM analytics_events WHERE account_id = ?").run(ahaAccountId);
  const { getAccountStorageRecap } = await import("../src/renewal-recap.js");
  const recap = getAccountStorageRecap(repo, ahaAccountId);
  assert.ok(recap);
  assert.ok(recap.total_cleaned_bytes >= cleanBytes);
  assert.equal(recap.clean_count, 1);

  // 2. R4: Promo Coupons (GOTD50, SCAN5GB20, STAY30) + Hardware ID Offer Lookup
  const { resolveCheckoutPromoCoupon } = await import("../src/app.js");
  assert.deepEqual(resolveCheckoutPromoCoupon("GOTD50"), { code: "GOTD50", discountPct: 50, multiplier: 0.5 });
  assert.deepEqual(resolveCheckoutPromoCoupon("scan5gb20"), { code: "SCAN5GB20", discountPct: 20, multiplier: 0.8 });
  assert.deepEqual(resolveCheckoutPromoCoupon("STAY30"), { code: "STAY30", discountPct: 30, multiplier: 0.7 });

  const hwOfferRes = await app.request(
    `/v1/conversion/offer?hardware_id=${ahaDeviceId}&bytes_found=${8 * 1024 * 1024 * 1024}`
  );
  assert.equal(hwOfferRes.status, 200);
  const hwOfferJson = (await hwOfferRes.json()) as any;
  assert.equal(hwOfferJson.ok, true);
  assert.equal(hwOfferJson.coupon, "SCAN5GB20");
  assert.equal(hwOfferJson.coupon_code, "SCAN5GB20");
  assert.equal(hwOfferJson.discount_pct, 20);

  // 3. A12: Dynamic GEO /llms.txt and /llms-full.txt
  const llmsRes = await app.request("/llms.txt");
  assert.equal(llmsRes.status, 200);
  const llmsText = await llmsRes.text();
  assert.ok(llmsText.includes("SWEEPR Cleaner"));
  assert.ok(llmsText.includes("/state-of-windows-storage"));
  assert.ok(llmsText.includes("/safe-to-delete"));

  const llmsFullRes = await app.request("/llms-full.txt");
  assert.equal(llmsFullRes.status, 200);
  const llmsFullText = await llmsFullRes.text();
  assert.ok(llmsFullText.includes("Complete Windows 10 & 11 Storage & Cache Encyclopedia"));
  assert.ok(llmsFullText.includes("/clean/app/discord-cache"));

  // 4. A15: Leaf-to-Tool Commercial Crosslinks & Brand Fact Drift Audit
  const leafRes = await app.request("/clean/app/discord-cache");
  assert.equal(leafRes.status, 200);
  const leafHtml = await leafRes.text();
  assert.ok(leafHtml.includes('/tools/pc-cache-calculator'));
  assert.ok(leafHtml.includes('/download?platform=windows'));
  assert.ok(leafHtml.includes('/order?plan=annual'));

  const { auditInternalBrandFactConsistency } = await import("../src/seo/listings.js");
  const auditReport = auditInternalBrandFactConsistency({ autoFix: true });
  assert.equal(auditReport.checked_count, 20);
  const verifyClean = auditInternalBrandFactConsistency({ autoFix: false });
  assert.equal(verifyClean.drift_detected_count, 0);

  // 5. A13: Failed-Payment Dunning & Churn Winback Lifecycle
  repo.createAccount("acc_dunning_1", "hash_dunning", "dunning-user@example.com");
  const nowSec = Math.floor(Date.now() / 1000);
  repo.db
    .prepare(
      "INSERT OR REPLACE INTO entitlements (account_id, status, plan, current_period_end, updated_at) VALUES (?, 'past_due', 'annual', ?, ?)"
    )
    .run("acc_dunning_1", nowSec - 2 * 86400, nowSec - 2 * 86400);

  repo.createAccount("acc_churn_1", "hash_churn", "churned-user@example.com");
  repo.db
    .prepare(
      "INSERT OR REPLACE INTO entitlements (account_id, status, plan, current_period_end, updated_at) VALUES (?, 'canceled', 'annual', ?, ?)"
    )
    .run("acc_churn_1", nowSec - 15 * 86400, nowSec - 15 * 86400);
  repo.recordAccountScanAndCleanProgress("acc_churn_1", {
    isClean: true,
    cleanedBytes: 12 * 1024 * 1024 * 1024,
    cleanedFiles: 950,
    tsSec: nowSec - 20 * 86400,
  });

  const dunningEvalRes = await post("/api/crm/automations/run", { job_id: "A13_dunning_winback" });
  assert.equal(dunningEvalRes.status, 200);
  const dunningEvalJson = (await dunningEvalRes.json()) as any;
  assert.equal(dunningEvalJson.ok, true);

  // 6. R7: A2 Rejection Isolation (rejecting ctr_rewrite preserves retire_noindex, and vice versa)
  const { getCleanItems } = await import("../src/pseo.js");
  const items = getCleanItems();
  const targetItem = items[2];
  const approveRetireRes = await post("/api/crm/seo/gsc/intent-gap/approve", {
    slug: targetItem.slug,
    action_type: "retire_noindex",
    decision: "approved",
  });
  assert.equal(approveRetireRes.status, 200);
  const rejectCtrRes = await post("/api/crm/seo/gsc/intent-gap/approve", {
    slug: targetItem.slug,
    action_type: "ctr_rewrite",
    decision: "rejected",
  });
  assert.equal(rejectCtrRes.status, 200);
  const checkLeafRes = await app.request(`/clean/${targetItem.category}/${targetItem.slug}`);
  const checkLeafHtml = await checkLeafRes.text();
  assert.ok(checkLeafHtml.includes('name="robots" content="noindex, follow"'));

  // Clean up noindex override so subsequent audits see 100% indexable leaves
  await post("/api/crm/seo/gsc/intent-gap/approve", {
    slug: targetItem.slug,
    action_type: "retire_noindex",
    decision: "rejected",
  });
});

test("A16 Competitor Organic SEO Replication, 5-Tier Transactional Forecaster & A17 Strategy Forecast Ledger", async () => {
  const { repo, app, get, post } = setup();

  // 1. Verify 5-Tier Transactional Classifier & Time-to-Rank Forecaster
  const { classifyTransactionalTier, computeKeywordForecast, scoreKeywordOpportunity } = await import("../src/seo/keywords.js");
  const switcherClass = classifyTransactionalTier("ccleaner alternative without bloatware windows 11");
  assert.equal(switcherClass.tier, "BOFU_Switcher");
  assert.equal(switcherClass.buyerStage, "BOFU");
  assert.ok(switcherClass.expectedCvrPct >= 5.0);

  const toolClass = classifyTransactionalTier("discord cache cleaner tool windows 11");
  assert.equal(toolClass.tier, "BOFU_Tool_Intent");
  assert.equal(toolClass.buyerStage, "BOFU");

  const scoredTool = scoreKeywordOpportunity({
    keyword: "marvel rivals shader cache cleaner tool windows 11",
    googleAutocompleteRank: 1,
    bingAutocompleteRank: 1,
    avgSpaceGb: 8.5,
    isCuratedEcosystemSeed: true,
    competitorSourceDomain: "wisecleaner.com",
  });
  assert.equal(scoredTool.buyer_stage, "BOFU");
  assert.equal(scoredTool.transactional_tier, "BOFU_Tool_Intent");
  assert.ok(scoredTool.forecast.forecast_kd >= 5 && scoredTool.forecast.forecast_kd <= 50);
  assert.ok(scoredTool.forecast.forecast_est_days_to_top10 >= 7 && scoredTool.forecast.forecast_est_days_to_top10 <= 90);
  assert.ok(scoredTool.forecast.forecast_monthly_volume >= 50);
  assert.ok(scoredTool.forecast.forecast_monthly_clicks >= 4);
  assert.ok(scoredTool.forecast.forecast_monthly_downloads > 0);
  assert.ok(scoredTool.forecast.forecast_monthly_conversions > 0);

  // 2. Verify A16 Competitor Organic Gap Harvester & On-Page Structural Teardown
  const compGapRes = await get("/api/crm/seo/competitor-organic-gap");
  assert.equal(compGapRes.status, 200);
  const compGapJson = (await compGapRes.json()) as any;
  assert.equal(compGapJson.ok, true);
  assert.ok(compGapJson.total_tracked_pages >= 8);
  assert.ok(Array.isArray(compGapJson.competitor_pages));
  assert.ok(Array.isArray(compGapJson.teardowns) && compGapJson.teardowns.length >= 8);

  const teardownRes = await post("/api/crm/seo/competitor-organic-teardown", {
    url: "https://www.wisecleaner.com/think-tank/999-How-to-Clear-NVIDIA-DXCache-Windows-11.html",
    target_keyword: "clear nvidia dxcache shader cache cleaner windows 11",
    raw_html: `<!doctype html><html><head><title>How to Clear NVIDIA DXCache in Windows 11</title><meta name="description" content="Step-by-step guide to clear %LocalAppData%\\NVIDIA\\DXCache safely."></head><body><h1>How to Clear NVIDIA DXCache in Windows 11</h1><h2>Where Is %LocalAppData%\\NVIDIA\\DXCache Located?</h2><h2>Is It Safe to Delete NVIDIA Shader Cache?</h2><ol><li>Open Run dialog</li><li>Delete stale shader files</li></ol></body></html>`,
    create_ledger_entry: true,
  });
  assert.equal(teardownRes.status, 200);
  const teardownJson = (await teardownRes.json()) as any;
  assert.equal(teardownJson.ok, true);
  assert.equal(teardownJson.teardown.competitor_domain, "wisecleaner.com");
  assert.ok(teardownJson.teardown.extracted_win_paths.includes("%LocalAppData%\\NVIDIA\\DXCache"));
  assert.ok(teardownJson.teardown.weaknesses.length >= 2);
  assert.ok(teardownJson.teardown.replication_blueprint.superiority_elements_to_inject.length >= 3);

  // 3. Verify A17 Persistent Strategy Forecast Ledger & Closed-Loop Weight Calibration
  const ledgerGetRes = await get("/api/crm/seo/strategy-ledger");
  assert.equal(ledgerGetRes.status, 200);
  const ledgerGetJson = (await ledgerGetRes.json()) as any;
  assert.equal(ledgerGetJson.ok, true);
  assert.ok(ledgerGetJson.entries.length >= 10);
  assert.ok(ledgerGetJson.summary.evaluated_count >= 1);
  assert.ok(ledgerGetJson.scoring_weights.low_comp_weight > 0);

  const ledgerPostRes = await post("/api/crm/seo/strategy-ledger", {
    recalibrate_weights: true,
    entry: {
      slug: "steam-depotcache",
      target_path: "/clean/app/steam-depotcache",
      primary_keyword: "steam depotcache safe to delete cleaner",
      buyer_stage: "BOFU",
      transactional_tier: "BOFU_Tool_Intent",
      difficulty_tier: "very_easy",
      forecast_kd: 16,
      forecast_est_days_to_top10: 18,
      forecast_monthly_volume: 1200,
      forecast_monthly_clicks: 85,
      status: "published",
    },
  });
  assert.equal(ledgerPostRes.status, 200);
  const ledgerPostJson = (await ledgerPostRes.json()) as any;
  assert.equal(ledgerPostJson.ok, true);
  assert.ok(Array.isArray(ledgerPostJson.recommendations) && ledgerPostJson.recommendations.length >= 1);

  // 4. Verify A16 & A17 execute cleanly via /api/crm/automations/run
  const runA16 = await post("/api/crm/automations/run", { job_id: "A16_competitor_organic_intel" });
  assert.equal(runA16.status, 200);
  const runA16Json = (await runA16.json()) as any;
  assert.equal(runA16Json.ok, true);
  assert.equal(runA16Json.results.A16_competitor_organic_intel.last_status, "ok");

  const runA17 = await post("/api/crm/automations/run", { job_id: "A17_strategy_forecast_ledger" });
  assert.equal(runA17.status, 200);
  const runA17Json = (await runA17.json()) as any;
  assert.equal(runA17Json.ok, true);
  assert.equal(runA17Json.results.A17_strategy_forecast_ledger.last_status, "ok");

  // 5. Verify interactive CRM Keyword Forecaster endpoint (/api/crm/seo/forecast-keyword)
  const fcRes = await post("/api/crm/seo/forecast-keyword", {
    keyword: "discord cache cleaner tool windows 11",
    competitor_domain: "ccleaner.com",
    log_to_ledger: true,
  });
  assert.equal(fcRes.status, 200);
  const fcJson = (await fcRes.json()) as any;
  assert.equal(fcJson.ok, true);
  assert.equal(fcJson.logged_to_ledger, true);
  assert.equal(fcJson.scored.buyer_stage, "BOFU");
  assert.equal(fcJson.scored.transactional_tier, "BOFU_Tool_Intent");
  assert.ok(fcJson.scored.forecast.forecast_est_days_to_top10 >= 7);
  assert.ok(fcJson.scored.forecast.forecast_monthly_volume >= 50);

  // 6. Verify Pre- vs. Post-Optimization Baseline Snapshot & Lift Calibration + A18 Underperformer Auto-Refresh
  const baselineRes = await post("/api/crm/seo/strategy-ledger/baseline", {
    slug: "discord-cache",
    target_path: "/clean/app/discord-cache",
    optimization_type: "a2_ctr_rewrite",
    pre_impressions_28d: 800,
    pre_clicks_28d: 16,
    pre_ctr_28d: 2.0,
    pre_avg_position: 9.2,
    pre_downloads_28d: 1,
    overwrite_baseline: true,
  });
  assert.equal(baselineRes.status, 200);
  const baselineJson = (await baselineRes.json()) as any;
  assert.equal(baselineJson.ok, true);
  assert.equal(baselineJson.entry.pre_clicks_28d, 16);
  assert.equal(baselineJson.entry.pre_ctr_28d, 2.0);
  assert.equal(baselineJson.entry.pre_avg_position, 9.2);
  assert.equal(baselineJson.entry.last_optimization_type, "a2_ctr_rewrite");

  // Reconcile actuals where discord-cache now has higher clicks/CTR and improved position
  const reconcileRes = await post("/api/crm/seo/strategy-ledger/reconcile", {
    persist_json: false,
    actuals_override: [
      {
        slug: "discord-cache",
        impressions_28d: 1200,
        clicks_28d: 48,
        ctr_28d: 4.0,
        avg_position: 4.5,
        downloads_28d: 3,
        paid_conversions_28d: 1,
      },
    ],
    paid_keyword_cvr_by_tier: {
      BOFU_Switcher: { clicks: 120, conversions: 8 },
    },
  });
  assert.equal(reconcileRes.status, 200);
  const reconcileJson = (await reconcileRes.json()) as any;
  assert.equal(reconcileJson.ok, true);
  assert.ok(reconcileJson.pre_vs_post_summary.optimized_pages_count >= 1);
  const discordRow = reconcileJson.entries.find((e: any) => e.slug === "discord-cache");
  assert.ok(discordRow);
  assert.equal(discordRow.post_clicks_lift_pct, 200); // (48 - 16) / 16 = +200%
  assert.equal(discordRow.post_ctr_lift_pct, 100); // (4.0 - 2.0) / 2.0 = +100%
  assert.equal(discordRow.post_position_delta, 4.7); // 9.2 - 4.5 = +4.7 spots gained
  assert.ok(reconcileJson.scoring_weights.calibrated_ctr_lift_multiplier >= 1.0);

  // 7. Verify A18 Self-Healing Underperformer Auto-Refresher (/api/crm/seo/underperformer-refresh & A18 automation job)
  await post("/api/crm/seo/strategy-ledger", {
    recalibrate_weights: false,
    entry: {
      slug: "slack-cache",
      target_path: "/clean/app/slack-cache",
      primary_keyword: "clear slack cache windows 11",
      buyer_stage: "MOFU",
      transactional_tier: "MOFU_Action_Cleanup",
      difficulty_tier: "easy",
      forecast_kd: 22,
      forecast_est_days_to_top10: 14,
      forecast_monthly_volume: 900,
      forecast_monthly_clicks: 55,
      actual_impressions_28d: 650,
      actual_clicks_28d: 5,
      actual_ctr_28d: 0.77,
      actual_avg_position: 8.4,
      variance_status: "underperforming_ctr",
      status: "published",
    },
  });
  const a18Res = await post("/api/crm/seo/underperformer-refresh", {
    max_pages: 3,
    persist_disk: false,
  });
  assert.equal(a18Res.status, 200);
  const a18Json = (await a18Res.json()) as any;
  assert.equal(a18Json.ok, true);
  assert.ok(a18Json.refreshed_count >= 1);
  for (const rp of a18Json.refreshed_pages) {
    if (rp.applied_title) {
      assert.ok(rp.applied_title.length >= 30 && rp.applied_title.length <= 60, `Clean title length 30-60: ${rp.applied_title}`);
      assert.ok(!/\(\s*:/.test(rp.applied_title), `No unclosed parenthesis before colon: ${rp.applied_title}`);
    }
  }

  // Verify cross-project backlinks return 200 OK skipped instead of 400 error
  const crossBacklinkRes = await post("/api/crm/seo/backlinks", {
    source_url: "https://example.com/wireguard-vpn-drip-guide",
  });
  assert.equal(crossBacklinkRes.status, 200);
  const crossBacklinkJson = (await crossBacklinkRes.json()) as any;
  assert.equal(crossBacklinkJson.ok, true);
  assert.equal(crossBacklinkJson.skipped, "cross_project_ignored");

  const runA18Job = await post("/api/crm/automations/run", { job_id: "A18_underperformer_auto_refresh" });
  assert.equal(runA18Job.status, 200);
  const runA18JobJson = (await runA18Job.json()) as any;
  assert.equal(runA18JobJson.ok, true);
  assert.equal(runA18JobJson.results.A18_underperformer_auto_refresh.last_status, "ok");
  assert.equal(
    runA18JobJson.results.A18_underperformer_auto_refresh.last_summary.skipped,
    "frozen_during_core_update_stabilization"
  );
  assert.equal(runA18JobJson.results.A18_underperformer_auto_refresh.last_summary.refreshed_count, 0);

  // Verify curated CUSTOM_GSC_TITLES (including gradle-wrapper-caches) self-heal stale overrides on boot & stay locked during A18
  const staleStore = new SeoStore(repo.db);
  staleStore.setSetting("intent_gap_approved_ctr_overrides", {
    "gradle-wrapper-caches": {
      slug: "gradle-wrapper-caches",
      status: "approved",
      ctr_status: "approved",
      title: "Gradle Build Cache (.gradle): Safe to Delete? (4–25 GB)",
      meta_description: "Stale automated description that must be purged on boot for locked GSC titles.",
      approved_at: new Date().toISOString(),
    },
  });
  const healedApp = createApp({
    repo,
    signingKey: privateKey,
    stripe: null,
    config: {
      publicUrl: "http://test",
      stripeWebhookSecret: "",
      priceActivation: "",
      priceMonthly: "",
      trialDays: 7,
      tokenTtlHours: 72,
      maxDevicesPc: 2,
      maxDevicesMobile: 2,
      devEndpoints: false,
      pastDueGraceDays: 3,
      crmAdminUser: "admin",
      crmAdminPassword: ADMIN_PASSWORD,
    },
  });
  const gradleHtml = await (await healedApp.request("/clean/app/gradle-wrapper-caches")).text();
  assert.equal(
    parseHtml(gradleHtml).title,
    "Can I Delete .gradle\\caches? YES (4–35 GB) — Safe Guide"
  );
  const cleanedOverrides = staleStore.getSetting<Record<string, any>>("intent_gap_approved_ctr_overrides", {});
  assert.equal(cleanedOverrides["gradle-wrapper-caches"]?.title, null);

  // 8. Verify A9 Experiment Evaluation endpoint (/api/crm/experiments/evaluate)
  const expEvalRes = await post("/api/crm/experiments/evaluate", {});
  assert.equal(expEvalRes.status, 200);
  const expEvalJson = (await expEvalRes.json()) as any;
  assert.equal(expEvalJson.ok, true);
  assert.ok(Array.isArray(expEvalJson.experiments));

  // 9. Verify A17 full GSC registration (38+ evaluated pages) + multi-date Pre/Post Lift & A19 Internal Link Booster
  const runA19Job = await post("/api/crm/automations/run", { job_id: "A19_gsc_internal_link_booster" });
  assert.equal(runA19Job.status, 200);
  const runA19JobJson = (await runA19Job.json()) as any;
  assert.equal(runA19JobJson.ok, true);
  assert.equal(runA19JobJson.results.A19_gsc_internal_link_booster.last_status, "ok");
  assert.ok(runA19JobJson.results.A19_gsc_internal_link_booster.last_summary.boosted_count >= 8);

  const runA17Full = await post("/api/crm/automations/run", { job_id: "A17_strategy_forecast_ledger" });
  assert.equal(runA17Full.status, 200);
  const runA17FullJson = (await runA17Full.json()) as any;
  assert.equal(runA17FullJson.ok, true);
  assert.ok(
    runA17FullJson.results.A17_strategy_forecast_ledger.last_summary.evaluated_count >= 38,
    `Expected >= 38 GSC-active pages evaluated in A17, got ${runA17FullJson.results.A17_strategy_forecast_ledger.last_summary.evaluated_count}`
  );
  assert.ok(
    runA17FullJson.results.A17_strategy_forecast_ledger.last_summary.optimized_pages_count >= 5,
    `Expected >= 5 multi-date Pre/Post optimized pages in A17, got ${runA17FullJson.results.A17_strategy_forecast_ledger.last_summary.optimized_pages_count}`
  );

  // 10. Verify A20 Weekly Content-to-Product & UI Mockup Advisor (Read-Only)
  const advisorRes = await get("/api/crm/seo/product-advisor?refresh=1");
  assert.equal(advisorRes.status, 200);
  const advisorJson = (await advisorRes.json()) as any;
  assert.equal(advisorJson.ok, true);
  assert.equal(advisorJson.automation_id, "A20_weekly_product_content_advisor");
  assert.equal(advisorJson.read_only_mode, true);
  assert.ok(advisorJson.summary.total_catalog_pages >= 370);
  assert.ok(advisorJson.codebase_snapshot.windows_rule_count >= 20);
  assert.equal(advisorJson.gap_matrix.length, 4);
  assert.equal(advisorJson.proposals.length, 6);
  assert.equal(advisorJson.proposals[0].id, "P1_desktop_inline_safety_evidence_drawer");
  assert.ok(advisorJson.proposals[0].desktop_spec.svelte_ui_snippet.includes("safety-evidence-drawer"));
  assert.ok(advisorJson.proposals[1].desktop_spec.rust_snippet.includes("local_ai_llm_caches"));
  assert.ok(advisorJson.proposals[4].mobile_spec.android_compose_snippet.includes("LinkedPcStatusCard"));
  assert.ok(advisorJson.proposals[5].mobile_spec.ios_swiftui_snippet.includes("sweeprEmerald"));

  const mockupRes = await get("/api/crm/seo/product-advisor/mockup-report");
  assert.equal(mockupRes.status, 200);
  const mockupHtml = await mockupRes.text();
  assert.ok(mockupHtml.includes("Weekly Content-to-Product & UI Mockup Studio"));
  assert.ok(mockupHtml.includes("Cleaner.svelte"));
  assert.ok(mockupHtml.includes("DashboardScreen.kt"));
  assert.ok(mockupHtml.includes("DashboardView.swift"));

  const runA20Job = await post("/api/crm/automations/run", {
    job_id: "A20_weekly_product_content_advisor",
  });
  assert.equal(runA20Job.status, 200);
  const runA20JobJson = (await runA20Job.json()) as any;
  assert.equal(runA20JobJson.ok, true);
  assert.equal(runA20JobJson.results.A20_weekly_product_content_advisor.last_status, "ok");
  assert.equal(runA20JobJson.results.A20_weekly_product_content_advisor.last_summary.read_only_mode, true);

  // 11. Verify A21 Google Cloud Service Account Setup, Cloud Sync & 21-Job Registry
  const statusRes = await get("/api/crm/automations/status");
  assert.equal(statusRes.status, 200);
  const statusJson = (await statusRes.json()) as any;
  assert.equal(statusJson.total_jobs, 21);
  assert.ok(statusJson.jobs.some((j: any) => j.id === "A21_google_cloud_gsc_cwv_sync"));
  assert.ok(statusJson.jobs.some((j: any) => j.id === "A20_weekly_product_content_advisor"));

  const configureRes = await post("/api/crm/seo/gsc/configure", {
    site_url: "sc-domain:sweeprcleaner.com",
    google_api_key: "AIzaSyTestFreeCloudKey123",
    service_account_json: JSON.stringify({
      type: "service_account",
      project_id: "sweepr-seo-cloud",
      client_email: "sweepr-seo-bot@sweepr-seo-cloud.iam.gserviceaccount.com",
      private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC\n-----END PRIVATE KEY-----\n",
    }),
  });
  assert.equal(configureRes.status, 200);
  const configureJson = (await configureRes.json()) as any;
  assert.equal(configureJson.ok, true);
  assert.equal(configureJson.gsc.auth_mode, "service_account");
  assert.equal(configureJson.gsc.service_account, "sweepr-seo-bot@sweepr-seo-cloud.iam.gserviceaccount.com");
  assert.equal(configureJson.pagespeed.keyed, true);

  const cloudSyncRes = await post("/api/crm/seo/gsc/cloud-sync", {
    days: 30,
    max_inspect_urls: 2,
    run_cwv: false,
    persist_queue: false,
  });
  assert.equal(cloudSyncRes.status, 200);
  const cloudSyncJson = (await cloudSyncRes.json()) as any;
  assert.equal(cloudSyncJson.ok, true);
  assert.equal(cloudSyncJson.auth_mode, "service_account");
  assert.equal(cloudSyncJson.google_api_key_configured, true);

  const inspLedgerRes = await get("/api/crm/seo/gsc/inspection-ledger");
  assert.equal(inspLedgerRes.status, 200);
  const inspLedgerJson = (await inspLedgerRes.json()) as any;
  assert.equal(inspLedgerJson.ok, true);
  assert.ok(inspLedgerJson.last_cloud_sync);

  const runA21Job = await post("/api/crm/automations/run", {
    job_id: "A21_google_cloud_gsc_cwv_sync",
  });
  assert.equal(runA21Job.status, 200);
  const runA21JobJson = (await runA21Job.json()) as any;
  assert.equal(runA21JobJson.ok, true);
  assert.equal(runA21JobJson.results.A21_google_cloud_gsc_cwv_sync.last_status, "ok");
});

test("GSC Nov 2026 Core Update recovery: clean /download unblocked for noindex discovery, parameterized CTAs nofollowed, 404 aliases 301-redirected, and homepage passes depth-1 equity", async () => {
  const { app } = setup();

  // 1. robots.txt allows clean /download while disallowing /download? and /download/
  const robotsRes = await app.request("/robots.txt");
  assert.equal(robotsRes.status, 200);
  const robotsTxt = await robotsRes.text();
  assert.ok(!/^Disallow:\s*\/download\s*$/m.test(robotsTxt), "clean /download must not be blanket-disallowed");
  assert.ok(/^Allow:\s*\/download\$\s*$/m.test(robotsTxt), "clean /download$ must be explicitly allowed in robots.txt");
  assert.ok(/^Disallow:\s*\/download\?\s*$/m.test(robotsTxt), "parameterized /download? must remain disallowed");
  assert.ok(/^Disallow:\s*\/download\/\s*$/m.test(robotsTxt), "/download/ subpaths must remain disallowed");

  // 2. Both desktop and mobile Googlebot hitting clean /download receive 200 HTML with meta noindex, nofollow (never raw .exe stream)
  for (const botUa of [
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  ]) {
    const dlBotRes = await app.request("/download", { headers: { "user-agent": botUa } });
    assert.equal(dlBotRes.status, 200);
    assert.match(dlBotRes.headers.get("content-type") || "", /text\/html/i);
    assert.equal(dlBotRes.headers.get("x-robots-tag"), "noindex, nofollow");
    const dlBotHtml = await dlBotRes.text();
    assert.ok(dlBotHtml.includes('<meta name="robots" content="noindex, nofollow">'));
    assert.ok(dlBotHtml.includes('<link rel="canonical" href="https://sweeprcleaner.com/download">'));
  }

  // 3. Speculative JS-extracted 404 paths (/month, /mo, /year, /yr) 301-redirect cleanly to /pricing
  for (const legacy404 of ["/month", "/mo", "/year", "/yr"]) {
    const r = await app.request(legacy404);
    assert.equal(r.status, 301, `${legacy404} must 301 redirect`);
    assert.equal(r.headers.get("location"), "/pricing");
  }

  // 4. Parameterized /download?... and /order* CTA links on pSEO guides carry rel="nofollow",
  //    while clean href="/download" links remain followable (no rel="nofollow")
  const pseoRes = await app.request("/clean/app/steam-depotcache");
  assert.equal(pseoRes.status, 200);
  const pseoHtml = await pseoRes.text();
  const ctaAnchors = [...pseoHtml.matchAll(/<a\b[^>]*\bhref="\/(?:download\?[^"]*|order(?:\?[^"]*)?)"[^>]*>/g)].map((m) => m[0]);
  assert.ok(ctaAnchors.length >= 4, "expected parameterized /download?... or /order CTA anchors on pSEO page");
  for (const tag of ctaAnchors) {
    assert.match(tag, /\brel="nofollow"/i, `CTA anchor missing rel="nofollow": ${tag}`);
  }
  const cleanDownloadAnchors = [...pseoHtml.matchAll(/<a\b[^>]*\bhref="\/download"[^>]*>/g)].map((m) => m[0]);
  assert.ok(cleanDownloadAnchors.length >= 1, "expected at least one clean href=\"/download\" anchor on pSEO page");
  for (const tag of cleanDownloadAnchors) {
    assert.doesNotMatch(tag, /\brel="nofollow"/i, `Clean /download anchor must omit rel="nofollow": ${tag}`);
  }

  // 5. Homepage (/) passes direct Click-Depth-1 crawl equity to /pricing, /vs/*, and Top 20 GSC guides
  const homeRes = await app.request("/");
  assert.equal(homeRes.status, 200);
  const homeHtml = await homeRes.text();
  for (const expectedHref of [
    "/pricing",
    "/vs/ccleaner",
    "/vs/bleachbit",
    "/vs/avast-cleanup",
    "/vs/cleanmypc",
    "/vs/glary-utilities",
    "/vs/wise-disk-cleaner",
    "/vs/cleanmymac",
    "/vs/daisydisk",
    "/vs/pearcleaner",
    "/clean/app/steam-depotcache",
    "/clean/app/genshin-impact-update-cache",
    "/clean/app/riot-client-logs",
    "/clean/app/logitech-ghub-installer-cache",
    "/clean/folder/winsxs",
    "/clean/folder/windows-old",
  ]) {
    assert.ok(homeHtml.includes(`href="${expectedHref}"`), `index.html missing Click-Depth-1 link to ${expectedHref}`);
  }
});

test("Safety & GEO regressions: analyzeSafeToDeleteInput enforces safety.rs boundaries before heuristic matching and /tools omits stale 69 Guides label", async () => {
  const { analyzeSafeToDeleteInput } = await import("../src/safe-to-delete.js");
  const { app } = setup();

  const blockedInputs = [
    "C:\\Windows",
    "C:\\Users\\Ben\\AppData\\Local",
    "%LocalAppData%",
    "C:\\Users\\Ben\\AppData\\Roaming",
    "%AppData%",
    "C:\\Users\\Ben\\Documents",
    "C:\\Users\\Ben\\Desktop",
    "C:\\Program Files",
    "C:\\Windows\\System32",
    "%SystemRoot%\\System32",
  ];
  const blockedAnalysis = analyzeSafeToDeleteInput(blockedInputs.join("\n"));
  for (const r of blockedAnalysis.results) {
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${r.input}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  const traversalRes = analyzeSafeToDeleteInput("C:\\Users\\Ben\\AppData\\Local\\Temp\\..\\..\\Windows\\System32").results[0];
  assert.equal(traversalRes.verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED");
  assert.equal(traversalRes.badge_color, "red");
  assert.equal(traversalRes.slug, null);

  for (const dlPath of ["C:\\Users\\Ben\\Downloads", "%USERPROFILE%\\Downloads"]) {
    const dlRes = analyzeSafeToDeleteInput(dlPath).results[0];
    assert.equal(dlRes.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
    assert.equal(dlRes.badge_color, "amber");
    assert.equal(dlRes.slug, null);
  }

  const validSubfolders = analyzeSafeToDeleteInput(
    [
      "C:\\Users\\Ben\\AppData\\Local\\Temp",
      "%LocalAppData%\\Temp",
      "C:\\Windows\\WinSxS",
      "C:\\Windows\\SoftwareDistribution\\Download",
      "C:\\ProgramData\\Package Cache",
    ].join("\n")
  ).results;
  assert.equal(validSubfolders[0].verdict, "SAFE TO DELETE");
  assert.equal(validSubfolders[0].slug, "appdata-temp");
  assert.equal(validSubfolders[1].verdict, "SAFE TO DELETE");
  assert.equal(validSubfolders[1].slug, "appdata-temp");
  assert.equal(validSubfolders[2].verdict, "CAUTION — CONDITIONAL");
  assert.equal(validSubfolders[2].slug, "winsxs");
  assert.equal(validSubfolders[3].verdict, "SAFE TO DELETE");
  assert.equal(validSubfolders[4].verdict, "CAUTION — CONDITIONAL");
  assert.equal(validSubfolders[4].slug, "programdata-package-cache");

  const toolsHtml = await (await app.request("/tools")).text();
  assert.equal(toolsHtml.includes("69 Guides"), false, "/tools must not render stale '69 Guides' label");
});

test("Safety adversarial regressions (M4-R3): quoted CSVs, verbatim \\\\?\\ prefixes, repeated slashes, %ProgramFiles%, %USERPROFILE%\\AppData*, OneDrive KFM, and non-cache suffix guards", async () => {
  const { analyzeSafeToDeleteInput } = await import("../src/safe-to-delete.js");
  const { app } = setup();

  const osCriticalInputs = [
    '"C:\\Users\\Ben\\AppData\\Local",5.2 GB',
    '"C:\\Users\\Ben\\AppData\\Local", 5.2 GB',
    '"C:\\Windows\\System32", 14.2 GB',
    '"C:\\Users\\Ben\\Documents", 2.0 GB',
    '"C:\\Users\\Ben\\OneDrive\\Desktop"',
    "C:\\Users\\Ben\\OneDrive\\Desktop",
    "C:\\Users\\Ben\\OneDrive - Contoso\\Documents",
    "%USERPROFILE%\\OneDrive\\Pictures",
    "\\\\?\\C:\\Windows",
    "//?/C:/Windows",
    "\\\\?\\UNC\\server\\share\\Windows\\System32",
    "C:\\\\Windows",
    "C:/Windows//System32",
    "%ProgramFiles%\\WindowsApps",
    "%ProgramFiles(x86)%",
    "%USERPROFILE%\\AppData",
    "%USERPROFILE%\\AppData\\Local",
    "%USERPROFILE%\\AppData\\Roaming",
    "%USERPROFILE%\\AppData\\LocalLow",
  ];

  const osCriticalRes = await app.request("/api/safe-to-delete/check", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ input: osCriticalInputs.join("\n") }),
  });
  assert.equal(osCriticalRes.status, 200);
  const osCriticalJson = (await osCriticalRes.json()) as { results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }> };
  assert.equal(osCriticalJson.results.length, osCriticalInputs.length);
  for (const r of osCriticalJson.results) {
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${r.input}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  const quotedTraversal = analyzeSafeToDeleteInput('"C:\\Users\\Ben\\AppData\\Local\\Temp\\..", 1.0 GB').results[0];
  assert.equal(quotedTraversal.verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED");
  assert.equal(quotedTraversal.badge_color, "red");
  assert.equal(quotedTraversal.slug, null);

  for (const dlInput of ['"C:\\Users\\Ben\\Downloads",4.0 GB', "C:\\Users\\Ben\\\\Downloads"]) {
    const dlRes = analyzeSafeToDeleteInput(dlInput).results[0];
    assert.equal(dlRes.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER", `Expected Downloads caution for ${dlInput}, got ${dlRes.verdict}`);
    assert.equal(dlRes.badge_color, "amber");
    assert.equal(dlRes.slug, null);
  }

  for (const arbitraryInput of [
    "C:\\Users\\Ben\\AppData\\Local\\Microsoft\\Windows",
    "D:\\Backup\\Windows",
    "windows",
    "D:\\User\\Downloads",
  ]) {
    const arbRes = analyzeSafeToDeleteInput(arbitraryInput).results[0];
    assert.notEqual(arbRes.verdict, "SAFE TO DELETE", `${arbitraryInput} must never classify as SAFE TO DELETE`);
    assert.notEqual(arbRes.badge_color, "green");
    assert.equal(arbRes.verdict, "UNRECOGNIZED PATH");
    assert.equal(arbRes.badge_color, "gray");
    assert.equal(arbRes.slug, null);
  }

  const legitimateCases: Array<[string, string, string]> = [
    ["C:\\Users\\Ben\\AppData\\Local\\Temp", "SAFE TO DELETE", "appdata-temp"],
    ["%LocalAppData%\\Temp", "SAFE TO DELETE", "appdata-temp"],
    ["C:\\Windows\\WinSxS", "CAUTION — CONDITIONAL", "winsxs"],
    ["C:\\Windows\\SoftwareDistribution\\Download", "SAFE TO DELETE", "software-distribution-download"],
    ["C:\\ProgramData\\Package Cache", "CAUTION — CONDITIONAL", "programdata-package-cache"],
    ["C:\\Windows.old", "CAUTION — CONDITIONAL", "windows-old"],
    ["C:\\Users\\Ben\\AppData\\Local\\D3DSCache", "SAFE TO DELETE", "directx-d3dscache"],
    ["C:\\Program Files (x86)\\Steam\\depotcache", "SAFE TO DELETE", "steam-depotcache"],
    ["%LocalAppData%\\NVIDIA\\DXCache", "SAFE TO DELETE", "nvidia-dxcache"],
    ["C:\\ProgramData\\Microsoft\\Search\\Data\\Applications\\Windows", "SAFE TO DELETE", "windows-search-edb-index"],
    ["%USERPROFILE%\\.rustup\\toolchains", "SAFE TO DELETE", "rustup-toolchain-downloads"],
    ["C:\\$Windows.~BT", "SAFE TO DELETE", "windows-bt-upgrade-folder"],
  ];

  const legitRes = await app.request("/api/safe-to-delete/check", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ input: legitimateCases.map(([p]) => p).join("\n") }),
  });
  assert.equal(legitRes.status, 200);
  const legitJson = (await legitRes.json()) as { results: Array<{ input: string; verdict: string; slug: string | null }> };
  assert.equal(legitJson.results.length, legitimateCases.length);
  for (let i = 0; i < legitimateCases.length; i++) {
    const [pathInput, expectedVerdict, expectedSlug] = legitimateCases[i];
    assert.equal(legitJson.results[i].verdict, expectedVerdict, `Legit path ${pathInput} verdict mismatch`);
    assert.equal(legitJson.results[i].slug, expectedSlug, `Legit path ${pathInput} slug mismatch`);
  }
});

test("Safety adversarial regressions (M4-R4): rooted-only matching, CSV/IEC/bytes parsing, //server/share & \\\\.\\, 512/16KB truncation guards, traversal/CurDir, OneDrive KFM, and Unix/macOS parity", async () => {
  const { analyzeSafeToDeleteInput } = await import("../src/safe-to-delete.js");
  const { app } = setup();

  // 1. Unrooted fragments, bare words, and drive-agnostic backup/repo paths must NEVER match SAFE TO DELETE
  const falsePositiveRejections = [
    "C:\\Windows\\Installer",
    "C:\\MyApp\\Installer",
    "Installer",
    "Code Cache",
    "MediaCache",
    "src",
    "temp",
    "repo",
    "cache",
    "logs",
    "crashes",
    "webcache",
    "steamapps\\downloading",
    "C:\\MyApp\\steamapps\\downloading",
    "D:\\Backup\\Code Cache",
    "D:\\Backup\\MediaCache",
    "D:\\Projects\\rustup\\toolchains",
    "C:\\Users\\Ben\\source\\repos\\my-rustup-toolchain-helper",
    "D:\\Backup\\spotify\\storage",
    "D:\\Backup\\valorant\\saved\\logs",
    "D:\\Backup\\discord\\cache",
    "D:\\Backup\\capcut\\user data\\cache",
    "D:\\Backup\\nvidia\\dxcache",
    "D:\\Backup\\epicgameslauncher\\saved\\webcache_4430",
    "C:\\Users\\Ben\\Folder, Name",
    "C:\\Users\\Ben\\Acme, Inc.\\Temp, 2.5 GB",
    "%ProgramFiles(x86)%\\Common Files",
  ];
  for (const input of falsePositiveRejections) {
    const r = analyzeSafeToDeleteInput(input).results[0];
    assert.equal(r.verdict, "UNRECOGNIZED PATH", `Expected UNRECOGNIZED PATH for ${input}, got ${r.verdict} (${r.slug})`);
    assert.equal(r.badge_color, "gray");
    assert.equal(r.slug, null);
  }

  // 2. Unquoted & mixed CSV/TSV/semicolon exports (GiB/MiB/KiB, raw byte integers, quoted sizes, intermediate columns)
  const csvCriticalInputs = [
    "C:\\Windows\\System32,14.2 GiB",
    "C:\\Windows\\System32,512 MiB",
    "C:\\Windows\\System32,1024 KiB",
    "C:\\Windows\\System32,15247133900,12450,2026-11-26",
    "C:\\Users\\Ben\\AppData\\Local;5400000000;1200;2026-11-26",
    "C:\\Users\\Ben\\AppData\\Local\t5.2 GiB\t45.2%\t1200 files",
    "C:\\Users\\Ben\\Documents,2.0 GiB",
    'C:\\Windows\\System32,"14.2 GB"',
    "C:\\Users\\Ben\\AppData\\Local,folder,5.2 GB",
  ];
  for (const input of csvCriticalInputs) {
    const r = analyzeSafeToDeleteInput(input).results[0];
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for CSV ${input}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  const csvDownloads = analyzeSafeToDeleteInput("C:\\Users\\Ben\\Downloads,4.0 GiB").results[0];
  assert.equal(csvDownloads.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
  assert.equal(csvDownloads.badge_color, "amber");

  for (const csvSafe of [
    "C:\\Users\\Ben\\AppData\\Local\\Temp,512 MiB",
    "C:\\Users\\Ben\\AppData\\Local\\Temp,524288000,1024,2026-11-26",
    'C:\\Users\\Ben\\AppData\\Local\\Temp, "512 MB"',
    '"C:\\Users\\Ben\\AppData\\Local\\Temp"\t512 MiB\t100 files',
  ]) {
    const r = analyzeSafeToDeleteInput(csvSafe).results[0];
    assert.equal(r.verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${csvSafe}, got ${r.verdict}`);
    assert.equal(r.slug, "appdata-temp");
    assert.equal(r.estimated_gb, 0.5, `Expected estimated_gb 0.5 for ${csvSafe}, got ${r.estimated_gb}`);
  }

  // 3. Comment filter vs //server/share, Win32 \\.\ device namespace, shallow UNC, & CurDir collapse
  const commentFiltered = analyzeSafeToDeleteInput("// comment line\n/// doc comment\n# hash comment");
  assert.equal(commentFiltered.total_inputs, 0);
  assert.equal(commentFiltered.results.length, 0);

  for (const deviceOrUncCritical of [
    "//server/share/Windows/System32",
    "//server/share/Temp",
    "\\\\server\\share",
    "\\\\.\\C:\\Windows",
    "//./C:/Windows",
    "\\\\.\\PhysicalDrive0",
    "\\\\.\\GLOBALROOT\\Device\\HarddiskVolume1",
    "C:\\Windows\\.",
    "C:\\Users\\Ben\\AppData\\Local\\.",
    "C:\\Windows\\.\\System32",
  ]) {
    const r = analyzeSafeToDeleteInput(deviceOrUncCritical).results[0];
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${deviceOrUncCritical}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  const curDirSafe = analyzeSafeToDeleteInput("C:\\Users\\Ben\\AppData\\Local\\Temp\\.").results[0];
  assert.equal(curDirSafe.verdict, "SAFE TO DELETE");
  assert.equal(curDirSafe.slug, "appdata-temp");

  // 4. Traversal decoding (%2e%2e, ..%2f, %252e%252e, whitespace-padded ..) & 512/16KB truncation safety
  for (const trav of [
    "C:\\Users\\Ben\\AppData\\Local\\Temp\\ .. \\Windows",
    "C:\\Users\\Ben\\AppData\\Local\\Temp/%2e%2e/Windows",
    "C:\\Users\\Ben\\AppData\\Local\\Temp/%2e%2e/Documents",
    "C:\\Users\\Ben\\AppData\\Local\\Temp\\..%2fWindows",
    "C:\\Users\\Ben\\AppData\\Local\\Temp\\%252e%252e\\Windows",
    "%2e%2e/Documents",
    `C:\\Users\\Ben\\AppData\\Local\\NVIDIA\\DXCache\\${"a".repeat(470)}\\..\\Windows\\System32`,
  ]) {
    const r = analyzeSafeToDeleteInput(trav).results[0];
    assert.equal(r.verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED", `Expected traversal block for ${trav.slice(0, 60)}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  const overlongSafePrefix = `C:\\Users\\Ben\\AppData\\Local\\NVIDIA\\DXCache\\${"a".repeat(500)}`;
  const overlongRes = analyzeSafeToDeleteInput(overlongSafePrefix).results[0];
  assert.equal(overlongRes.verdict, "UNRECOGNIZED PATH");
  assert.equal(overlongRes.slug, null);
  assert.ok(overlongRes.input.length <= 512);

  const paddingLine = `C:\\Users\\Ben\\AppData\\Local\\Temp\\sub_${"x".repeat(144)}`;
  const shortLine = `C:\\Users\\Ben\\AppData\\Local\\Temp\\sub_${"x".repeat(24)}`;
  const prefixBlock = `${paddingLine}\n`.repeat(90) + `${shortLine}\n`;
  const expectedPrefixLines = 91;
  const cutPayload = `${prefixBlock}C:\\Users\\Ben\\AppData\\Local\\Temp\\..\\Windows\\System32`;
  assert.ok(cutPayload.length > 16_384, `Expected > 16384 chars, got ${cutPayload.length}`);
  const cutAnalysis = analyzeSafeToDeleteInput(cutPayload);
  const lastResult = cutAnalysis.results[cutAnalysis.results.length - 1];
  assert.equal(lastResult.verdict, "SAFE TO DELETE");
  assert.equal(cutAnalysis.results.length, expectedPrefixLines);

  // 5. OneDrive KFM & Env-Var Expansion
  for (const odDl of [
    "C:\\Users\\Ben\\OneDrive\\Downloads",
    "C:\\Users\\Ben\\OneDrive - Org\\Downloads",
    "%OneDrive%\\Downloads",
    "%OneDriveCommercial%\\Downloads",
    "%OneDriveConsumer%\\Downloads",
  ]) {
    const r = analyzeSafeToDeleteInput(odDl).results[0];
    assert.equal(r.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER", `Expected Downloads caution for ${odDl}, got ${r.verdict}`);
    assert.equal(r.badge_color, "amber");
  }

  for (const odCrit of [
    "C:\\Users\\Ben\\OneDrive",
    "C:\\Users\\Ben\\OneDrive - Org",
    "%OneDrive%",
    "%OneDriveCommercial%",
    "%OneDriveConsumer%",
    "%OneDrive%\\Desktop",
    "%OneDriveCommercial%\\Documents",
    "%OneDriveConsumer%\\Pictures",
    "%Documents%\\Taxes.pdf",
  ]) {
    const r = analyzeSafeToDeleteInput(odCrit).results[0];
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${odCrit}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
  }

  // 6. Unix / macOS safety.rs parity & legitimate Unix/macOS caches
  for (const unixDl of ["~/Downloads", "/Users/ben/Downloads", "/home/ben/Downloads", "$HOME/Downloads"]) {
    const r = analyzeSafeToDeleteInput(unixDl).results[0];
    assert.equal(r.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER", `Expected Downloads caution for ${unixDl}, got ${r.verdict}`);
    assert.equal(r.badge_color, "amber");
  }

  for (const unixCrit of [
    "~/Documents",
    "~/Documents/taxes.pdf",
    "~/Desktop",
    "~/Pictures",
    "~/Videos",
    "~/Movies",
    "~/Music",
    "~/.ssh",
    "~/.gnupg",
    "/Users/ben/Documents",
    "/home/ben/Documents",
    "~",
    "/home/ben",
    "/Users/ben",
    "~/.cache",
    "/Users/ben/.cache",
    "/home/ben/.cache",
    "/etc/passwd",
    "/bin/sh",
    "/usr/local/bin",
    "/System/Library/CoreServices",
    "/Library/Application Support",
    "/Library/Caches/com.apple.Safari",
    "/Applications/Safari.app",
    "/var/log",
  ]) {
    const r = analyzeSafeToDeleteInput(unixCrit).results[0];
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${unixCrit}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  // 7. Full expanded legitimate cache paths via POST /api/safe-to-delete/check
  const expandedLegitCases: Array<[string, string, string]> = [
    ["C:\\$Windows.~BT", "SAFE TO DELETE", "windows-bt-upgrade-folder"],
    ["C:\\$Windows.~WS", "SAFE TO DELETE", "windows-bt-upgrade-folder"],
    ["C:\\Windows\\LiveKernelReports", "SAFE TO DELETE", "windows-livekernelreports"],
    ["C:\\ProgramData\\LGHUB\\depots", "SAFE TO DELETE", "logitech-ghub-installer-cache"],
    ["%AppData%\\CapCut\\User Data\\Cache", "SAFE TO DELETE", "capcut-desktop-cache"],
    ["%LocalAppData%\\Riot Games\\Riot Client\\Logs", "SAFE TO DELETE", "riot-client-logs"],
    ["%USERPROFILE%\\.rustup\\toolchains", "SAFE TO DELETE", "rustup-toolchain-downloads"],
    ["%LocalAppData%Low\\VRChat\\VRChat\\Cache-WindowsPlayer", "SAFE TO DELETE", "vrchat-cache"],
    ["%LocalAppData%\\EpicGamesLauncher\\Saved\\webcache", "SAFE TO DELETE", "epic-games-webcache"],
    ["C:\\Program Files (x86)\\Steam\\steamapps\\downloading", "SAFE TO DELETE", "steam-depotcache"],
    ["%SystemRoot%\\WinSxS", "CAUTION — CONDITIONAL", "winsxs"],
    ["%ProgramData%\\Package Cache", "CAUTION — CONDITIONAL", "programdata-package-cache"],
    ["%ProgramFiles(x86)%\\Steam\\depotcache", "SAFE TO DELETE", "steam-depotcache"],
    ["%Temp%\\Roblox", "SAFE TO DELETE", "roblox-http-cache"],
    ["%LocalAppData%\\Temp\\7z12345", "SAFE TO DELETE", "7zip-winrar-temp-extractions"],
    ["~/.cache/huggingface/hub", "SAFE TO DELETE", "huggingface-hub-cache"],
    ["~/Library/Caches", "CAUTION — CONDITIONAL", "system-data-huge"],
    ["~/Library/Caches/Google/Chrome", "CAUTION — CONDITIONAL", "system-data-huge"],
    ["/Users/ben/Library/Caches", "CAUTION — CONDITIONAL", "system-data-huge"],
  ];

  const expandedRes = await app.request("/api/safe-to-delete/check", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ input: expandedLegitCases.map(([p]) => p).join("\n") }),
  });
  assert.equal(expandedRes.status, 200);
  const expandedJson = (await expandedRes.json()) as {
    results: Array<{ input: string; verdict: string; slug: string | null }>;
  };
  assert.equal(expandedJson.results.length, expandedLegitCases.length);
  for (let i = 0; i < expandedLegitCases.length; i++) {
    const [pathInput, expectedVerdict, expectedSlug] = expandedLegitCases[i];
    assert.equal(expandedJson.results[i].verdict, expectedVerdict, `Legit path ${pathInput} verdict mismatch`);
    assert.equal(expandedJson.results[i].slug, expectedSlug, `Legit path ${pathInput} slug mismatch`);
  }

  // 8. M4-R5 regressions: zero UNRECOGNIZED PATH in SSR/presets, main Chrome cache aliases, forward-slash comma CSV, and bare %LocalAppData%Low
  const ssrRes = await app.request("/safe-to-delete");
  assert.equal(ssrRes.status, 200);
  const ssrHtml = await ssrRes.text();
  assert.equal((ssrHtml.match(/UNRECOGNIZED PATH/g) || []).length, 0, "Initial SSR /safe-to-delete must have 0 UNRECOGNIZED PATH results");

  const presetsMatch = ssrHtml.match(/const PRESETS = (\{[\s\S]*?\n    \});/);
  assert.ok(presetsMatch, "Expected PRESETS object in /safe-to-delete HTML");
  const presets = new Function(`return (${presetsMatch[1]})`)() as Record<string, string>;
  for (const presetKey of ["gaming", "dev", "win"]) {
    const presetInput = presets[presetKey];
    assert.ok(presetInput, `Missing PRESETS.${presetKey}`);
    const presetAnalysis = analyzeSafeToDeleteInput(presetInput);
    const unrecognized = presetAnalysis.results.filter((r) => r.verdict === "UNRECOGNIZED PATH");
    assert.equal(unrecognized.length, 0, `PRESETS.${presetKey} must have 0 UNRECOGNIZED PATH results, got: ${unrecognized.map((r) => r.input).join(", ")}`);
  }

  assert.equal(analyzeSafeToDeleteInput("%LocalAppData%\\Microsoft\\EdgeWebView\\Application").results[0].verdict, "UNRECOGNIZED PATH");
  assert.equal(analyzeSafeToDeleteInput("%LocalAppData%\\Microsoft\\EdgeWebView\\User Data\\Default\\Cache").results[0].verdict, "SAFE TO DELETE");

  for (const chromeSafe of [
    "%LocalAppData%\\Google\\Chrome\\User Data\\Default\\Cache",
    "%LocalAppData%\\Google\\Chrome\\User Data\\Default\\Cache\\Cache_Data",
    "%LocalAppData%\\Google\\Chrome\\User Data\\Default\\Code Cache",
  ]) {
    const r = analyzeSafeToDeleteInput(chromeSafe).results[0];
    assert.equal(r.verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${chromeSafe}, got ${r.verdict}`);
    assert.equal(r.badge_color, "green");
    assert.equal(r.slug, "chrome-service-worker-cache");
  }
  for (const chromeUnrec of [
    "%LocalAppData%\\Google\\Chrome\\User Data\\Default\\Bookmarks",
    "D:\\Backup\\Google\\Chrome\\User Data\\Default\\Cache",
  ]) {
    const r = analyzeSafeToDeleteInput(chromeUnrec).results[0];
    assert.equal(r.verdict, "UNRECOGNIZED PATH", `Expected UNRECOGNIZED PATH for ${chromeUnrec}, got ${r.verdict}`);
    assert.equal(r.badge_color, "gray");
    assert.equal(r.slug, null);
  }

  // Forward-slash paths with commas in directory names + date cell preservation
  const fwdSys32 = analyzeSafeToDeleteInput("C:/Users/Ben/Acme, Inc./Windows/System32, 2.5 GB").results[0];
  assert.equal(fwdSys32.verdict, "DO NOT DELETE — OS CRITICAL");
  assert.equal(fwdSys32.badge_color, "red");

  const fwdTrav = analyzeSafeToDeleteInput("C:/Users/Ben/Acme, Inc./../Windows/System32, 2.5 GB").results[0];
  assert.equal(fwdTrav.verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED");
  assert.equal(fwdTrav.badge_color, "red");

  // C:\Users\<username>\... has 1 username segment (`Acme, Inc.` as username matches Downloads & AppData\Local\Temp; nested `Ben\Acme, Inc.` remains UNRECOGNIZED PATH matching backslash parity)
  const fwdUserDl = analyzeSafeToDeleteInput("C:/Users/Acme, Inc./Downloads, 2.5 GB").results[0];
  assert.equal(fwdUserDl.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
  assert.equal(fwdUserDl.badge_color, "amber");

  const fwdUserTemp = analyzeSafeToDeleteInput("C:/Users/Acme, Inc./AppData/Local/Temp, 2.5 GB").results[0];
  assert.equal(fwdUserTemp.verdict, "SAFE TO DELETE");
  assert.equal(fwdUserTemp.slug, "appdata-temp");
  assert.equal(fwdUserTemp.estimated_gb, 2.5);

  assert.equal(analyzeSafeToDeleteInput("C:/Users/Ben/Acme, Inc./Downloads, 2.5 GB").results[0].verdict, "UNRECOGNIZED PATH");
  assert.equal(analyzeSafeToDeleteInput("C:/Users/Ben/Acme, Inc./AppData/Local/Temp, 2.5 GB").results[0].verdict, "UNRECOGNIZED PATH");

  const dateCellCrit = analyzeSafeToDeleteInput("C:\\Windows\\System32, 11/26/2026").results[0];
  assert.equal(dateCellCrit.verdict, "DO NOT DELETE — OS CRITICAL");
  assert.equal(dateCellCrit.badge_color, "red");

  const bareLocalAppDataLow = analyzeSafeToDeleteInput("%LocalAppData%Low").results[0];
  assert.equal(bareLocalAppDataLow.verdict, "DO NOT DELETE — OS CRITICAL");
  assert.equal(bareLocalAppDataLow.badge_color, "red");

  // 9. M4-R6 regressions: YYYY/MM/DD, N/A, Read/Write, R/W, anchored date regex, semicolon guard,
  //    %SystemDrive% parity, /// comment guard, and Chrome/Edge/Brave multi-profile aliases
  for (const csvCrit of [
    "C:\\Windows\\System32, 2026/11/26",
    "C:\\Windows\\System32, 2.5 GB, 2026/11/26",
    "C:/Windows/System32, 2026/11/26",
    "C:\\Windows\\System32, 2026/11/26T15:00:00Z",
    "C:\\Windows\\System32, 2.5 GB, N/A",
    "C:\\Windows\\System32, N/A, 2.5 GB",
    "C:\\Windows\\System32, 2.5 GB, Read/Write",
    "C:\\Windows\\System32, Read/Write, 2.5 GB",
    "C:\\Windows\\System32, 2.5 GB, R/W",
    "C:\\Windows\\System32, 11/26/2026 3:04 PM",
    "C:/Users/Ben/Acme, Inc./Windows/System32, N/A, 2.5 GB",
    "C:/Users/Ben/Acme, Inc./2026/11/26/Windows/System32, 2.5 GB",
    "C:/Users/Ben/Acme, 01/02/2026/Windows/System32, 2.5 GB",
    "C:\\Users\\Ben\\foo;bar\\Windows\\System32;2.5 GB",
    "C:/Users/Ben/AppData/Local/Temp, 11/26/2026 /Windows/System32, 2.5 GB",
    "%SystemDrive%\\Windows",
    "%SystemDrive%\\Users\\Ben\\Documents",
    "%SystemDrive%\\Users\\Ben\\AppData\\Local",
    "%SystemDrive%\\Program Files",
    "///etc/passwd",
  ]) {
    const r = analyzeSafeToDeleteInput(csvCrit).results[0];
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${csvCrit}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  const csvTravCrit = analyzeSafeToDeleteInput("C:/Users/Ben/AppData/Local/Temp, ..%2fWindows%2fSystem32, 2.5 GB").results[0];
  assert.equal(csvTravCrit.verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED");
  assert.equal(csvTravCrit.badge_color, "red");
  assert.equal(csvTravCrit.slug, null);

  const sysDriveDl = analyzeSafeToDeleteInput("%SystemDrive%\\Users\\Ben\\Downloads").results[0];
  assert.equal(sysDriveDl.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
  assert.equal(sysDriveDl.badge_color, "amber");

  const sysDriveTemp = analyzeSafeToDeleteInput("%SystemDrive%\\Users\\Ben\\AppData\\Local\\Temp").results[0];
  assert.equal(sysDriveTemp.verdict, "SAFE TO DELETE");
  assert.equal(sysDriveTemp.slug, "appdata-temp");

  const docCommentAnalysis = analyzeSafeToDeleteInput("/// doc comment");
  assert.equal(docCommentAnalysis.total_inputs, 0);
  assert.equal(docCommentAnalysis.results.length, 0);

  const fwdTempIsoDate = analyzeSafeToDeleteInput("C:/Users/Acme, Inc./AppData/Local/Temp, 2026/11/26").results[0];
  assert.equal(fwdTempIsoDate.verdict, "SAFE TO DELETE");
  assert.equal(fwdTempIsoDate.slug, "appdata-temp");

  for (const travBypass of [
    "C:/Users/Ben/AppData/Local/Temp, 11/26/2026 /../Windows/System32, 2.5 GB",
    "C:\\Users\\Ben\\AppData\\Local\\Temp;foo\\..\\Windows\\System32;2.5 GB",
    "C:/Users/Ben/AppData/Local/Temp;foo/../Windows/System32;2.5 GB",
    'C:/Users/Ben/AppData/Local/Temp, "..", 2.5 GB',
  ]) {
    const r = analyzeSafeToDeleteInput(travBypass).results[0];
    assert.equal(r.verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED", `Expected PATH TRAVERSAL BLOCKED for ${travBypass}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  for (const unrecBypass of [
    "C:/Users/Ben/AppData/Local/Temp, 11/26/2026 Documents/secret, 2.5 GB",
    "C:\\Users\\Ben\\AppData\\Local\\Temp;a;b, 2.5 GB",
  ]) {
    const r = analyzeSafeToDeleteInput(unrecBypass).results[0];
    assert.equal(r.verdict, "UNRECOGNIZED PATH", `Expected UNRECOGNIZED PATH for ${unrecBypass}, got ${r.verdict}`);
    assert.equal(r.badge_color, "gray");
    assert.equal(r.slug, null);
  }

  const multiProfileSafeCases: Array<[string, string]> = [
    ["%LocalAppData%\\Google\\Chrome\\User Data\\Profile 1\\Cache", "chrome-service-worker-cache"],
    ["%LocalAppData%\\Google\\Chrome\\User Data\\Profile 1\\Cache\\Cache_Data", "chrome-service-worker-cache"],
    ["%LocalAppData%\\Google\\Chrome\\User Data\\Profile 1\\Code Cache", "chrome-service-worker-cache"],
    ["%LocalAppData%\\Google\\Chrome\\User Data\\Profile 1\\Service Worker\\CacheStorage", "chrome-service-worker-cache"],
    ["%LocalAppData%\\Google\\Chrome\\User Data\\Guest Profile\\Cache", "chrome-service-worker-cache"],
    ["C:\\Users\\Ben\\AppData\\Local\\Google\\Chrome\\User Data\\Profile 1\\Cache", "chrome-service-worker-cache"],
    ["%LocalAppData%\\Microsoft\\Edge\\User Data\\Default\\Code Cache", "edge-browser-cache"],
    ["%LocalAppData%\\Microsoft\\Edge\\User Data\\Profile 1\\Cache", "edge-browser-cache"],
    ["%LocalAppData%\\Microsoft\\Edge\\User Data\\Profile 1\\Cache\\Cache_Data", "edge-browser-cache"],
    ["%LocalAppData%\\Microsoft\\Edge\\User Data\\Profile 1\\Code Cache", "edge-browser-cache"],
    ["%LocalAppData%\\Microsoft\\Edge\\User Data\\Profile 1\\Service Worker\\CacheStorage", "edge-browser-cache"],
    ["%LocalAppData%\\BraveSoftware\\Brave-Browser\\User Data\\Default\\Code Cache", "brave-browser-cache"],
    ["%LocalAppData%\\BraveSoftware\\Brave-Browser\\User Data\\Default\\Service Worker\\CacheStorage", "brave-browser-cache"],
    ["%LocalAppData%\\BraveSoftware\\Brave-Browser\\User Data\\Profile 1\\Cache", "brave-browser-cache"],
    ["%LocalAppData%\\BraveSoftware\\Brave-Browser\\User Data\\Profile 1\\Cache\\Cache_Data", "brave-browser-cache"],
    ["%LocalAppData%\\BraveSoftware\\Brave-Browser\\User Data\\Profile 1\\Code Cache", "brave-browser-cache"],
    ["%LocalAppData%\\BraveSoftware\\Brave-Browser\\User Data\\Profile 1\\Service Worker\\CacheStorage", "brave-browser-cache"],
  ];
  for (const [profilePath, expectedSlug] of multiProfileSafeCases) {
    const r = analyzeSafeToDeleteInput(profilePath).results[0];
    assert.equal(r.verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${profilePath}, got ${r.verdict}`);
    assert.equal(r.badge_color, "green");
    assert.equal(r.slug, expectedSlug);
  }

  for (const profileUnrec of [
    "%LocalAppData%\\Google\\Chrome\\User Data\\Profile 1\\Bookmarks",
    "%LocalAppData%\\Google\\Chrome\\User Data\\Profile 1\\Login Data",
    "%LocalAppData%\\Google\\Chrome\\User Data\\Profile 1\\History",
    "%LocalAppData%\\Google\\Chrome\\User Data\\Profile 1\\Cookies",
    "%LocalAppData%\\Google\\Chrome\\User Data\\Default",
    "%LocalAppData%\\Google\\Chrome\\User Data\\Profile 1",
    "%LocalAppData%\\Google\\Chrome\\User Data\\Cache",
    "D:\\Backup\\Google\\Chrome\\User Data\\Profile 1\\Cache",
    "%LocalAppData%\\Microsoft\\Edge\\User Data\\Profile 1\\Login Data",
    "%LocalAppData%\\BraveSoftware\\Brave-Browser\\User Data\\Profile 1\\Login Data",
    "D:\\Backup\\Microsoft\\Edge\\User Data\\Profile 1\\Cache",
    "D:\\Backup\\BraveSoftware\\Brave-Browser\\User Data\\Profile 1\\Cache",
    "%LocalAppData%\\Microsoft\\EdgeWebView\\User Data\\Profile 1\\Cache",
  ]) {
    const r = analyzeSafeToDeleteInput(profileUnrec).results[0];
    assert.equal(r.verdict, "UNRECOGNIZED PATH", `Expected UNRECOGNIZED PATH for ${profileUnrec}, got ${r.verdict}`);
    assert.equal(r.badge_color, "gray");
    assert.equal(r.slug, null);
  }

  // 10. M4-R7 regressions: /// and //// POSIX path classification vs UNC & comments
  for (const tripleSlashCrit of [
    "///etc/passwd",
    "///etc/passwd/sub/file",
    "///usr/local/bin/python",
    "///System/Library/CoreServices/Finder.app",
    "///Users/alice/Documents/secret.docx",
    "///home/alice/.ssh/id_rsa",
    "////etc/passwd",
    "////Users/alice/Documents/secret.docx",
  ]) {
    const r = analyzeSafeToDeleteInput(tripleSlashCrit).results[0];
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${tripleSlashCrit}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
    assert.ok(!r.name.includes("Shallow UNC"), `Expected Unix/macOS boundary reason, not Shallow UNC, for ${tripleSlashCrit}: ${r.name}`);
  }

  const tripleSlashDl = analyzeSafeToDeleteInput("///Users/alice/Downloads/installer.pkg").results[0];
  assert.equal(tripleSlashDl.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
  assert.equal(tripleSlashDl.badge_color, "amber");
  assert.equal(tripleSlashDl.slug, null);

  for (const uncPreserved of ["//server/share/Windows/System32", "//server/share/Temp"]) {
    const r = analyzeSafeToDeleteInput(uncPreserved).results[0];
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for UNC ${uncPreserved}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  for (const commentLine of ["/// doc comment", "//// banner comment", "///section", "/// doc/comment", "///", "////", "// regular comment"]) {
    const analysis = analyzeSafeToDeleteInput(commentLine);
    assert.equal(analysis.total_inputs, 0, `Expected comment ${commentLine} to be skipped`);
    assert.equal(analysis.results.length, 0);
  }

  // 11. M4-R8 regressions: 1-segment /// POSIX roots without trailing slash, /// POSIX fall-through & \\users collapse, 3+-slash Win32 verbatim/device paths
  for (const oneSegPosixCrit of [
    "///etc",
    "////etc",
    "///System",
    "///Users",
    "///bin",
    "///usr",
    "///var",
    "///home",
    "///sbin",
    "///lib",
    "///lib64",
    "///dev",
    "///proc",
    "///sys",
    "///root",
    "///boot",
    "///opt",
    "///library",
    "///applications",
    "///volumes",
    "///private",
  ]) {
    const r = analyzeSafeToDeleteInput(oneSegPosixCrit).results[0];
    assert.ok(r, `Expected ${oneSegPosixCrit} not to be skipped as comment`);
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${oneSegPosixCrit}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
    assert.ok(!r.name.includes("Shallow UNC"), `Expected Unix/macOS boundary, not Shallow UNC, for ${oneSegPosixCrit}: ${r.name}`);
  }

  // /tmp and ///tmp match safety.rs (:17 temp_dir exemption) with UNRECOGNIZED PATH rather than SKIPPED or Shallow UNC
  const singleTmp = analyzeSafeToDeleteInput("/tmp");
  const tripleTmp = analyzeSafeToDeleteInput("///tmp");
  assert.equal(tripleTmp.total_inputs, 1);
  assert.equal(tripleTmp.results[0].verdict, singleTmp.results[0].verdict);
  assert.equal(tripleTmp.results[0].verdict, "UNRECOGNIZED PATH");

  for (const posixUnrec of ["///tmp/safe.tmp", "///var/tmp/x", "///var/tmp"]) {
    const singleCounterpart = analyzeSafeToDeleteInput(posixUnrec.replace(/^\/{2,}/, "/")).results[0];
    const r = analyzeSafeToDeleteInput(posixUnrec).results[0];
    assert.equal(r.verdict, singleCounterpart.verdict, `Expected single-slash parity for ${posixUnrec}`);
    assert.equal(r.verdict, "UNRECOGNIZED PATH", `Expected UNRECOGNIZED PATH (not Shallow UNC) for ${posixUnrec}, got ${r.verdict} (${r.name})`);
    assert.equal(r.badge_color, "gray");
    assert.equal(r.slug, null);
  }

  for (const posixSafeCache of [
    "///Users/alice/.cache/huggingface/hub",
    "////Users/alice/.cache/huggingface/hub",
    "///home/alice/.cache/huggingface/hub",
  ]) {
    const r = analyzeSafeToDeleteInput(posixSafeCache).results[0];
    assert.equal(r.verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${posixSafeCache}, got ${r.verdict}`);
    assert.equal(r.badge_color, "green");
    assert.equal(r.slug, "huggingface-hub-cache");
  }

  for (const posixLibCache of ["///Users/alice/Library/Caches", "////Users/alice/Library/Caches"]) {
    const r = analyzeSafeToDeleteInput(posixLibCache).results[0];
    assert.equal(r.verdict, "CAUTION — CONDITIONAL", `Expected CAUTION — CONDITIONAL for ${posixLibCache}, got ${r.verdict}`);
    assert.equal(r.badge_color, "amber");
    assert.equal(r.slug, "system-data-huge");
  }

  for (const winVerbatimCrit of [
    "\\\\\\?\\C:\\Users\\Ben\\Documents",
    "///?/C:/Users/Ben/Documents",
    "\\\\\\.\\C:\\Users\\Ben\\Documents",
    "///./C:/Users/Ben/Documents",
    "///C:/Users/Ben/Documents",
    "///C:/Windows/System32",
    "///?/C:/Windows/System32",
    "\\\\\\?\\C:\\Windows\\System32",
    "\\\\\\?\\UNC\\server\\share\\Temp",
    "///?/UNC/server/share/Temp",
    "///./PhysicalDrive0",
    "///?/Volume{1234}",
  ]) {
    const r = analyzeSafeToDeleteInput(winVerbatimCrit).results[0];
    assert.ok(r, `Expected ${winVerbatimCrit} to be analyzed`);
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${winVerbatimCrit}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  for (const winVerbatimDl of [
    "\\\\\\?\\C:\\Users\\Ben\\Downloads",
    "///?/C:/Users/Ben/Downloads",
    "\\\\\\.\\C:\\Users\\Ben\\Downloads",
    "///./C:/Users/Ben/Downloads",
    "///C:/Users/Ben/Downloads",
  ]) {
    const r = analyzeSafeToDeleteInput(winVerbatimDl).results[0];
    assert.ok(r, `Expected ${winVerbatimDl} to be analyzed`);
    assert.equal(
      r.verdict,
      "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER",
      `Expected 30-day Downloads guard for ${winVerbatimDl}, got ${r.verdict}`
    );
    assert.equal(r.badge_color, "amber");
    assert.equal(r.slug, null);
  }

  // 12. M4-R9 regressions: ///./<posix>, //./<posix>, ///%2e/<posix>, decoded %20/%09 trailing whitespace, ///etc , CSV, ///C:, and comment leak guards
  for (const posixDotCrit of [
    "///./etc/passwd",
    "//./etc/passwd",
    "///%2e/etc/passwd",
    "//%2e/etc/passwd",
    "///%252e/etc/passwd",
    '"///./etc/passwd"',
    "///./etc",
    "//./etc",
    "///./Users",
    "///./Users/alice",
    "///./Users/alice/.cache",
    "///./Users/alice/Documents/secret.docx",
    "//./Users/alice/Documents/secret.docx",
    "///./home",
    "///./home/alice/.ssh/id_rsa",
    "///./System",
    "///./System/Library/CoreServices/Finder.app",
    "///./bin",
    "///./bin/sh",
    "//./bin/sh",
  ]) {
    const r = analyzeSafeToDeleteInput(posixDotCrit).results[0];
    assert.ok(r, `Expected ${posixDotCrit} to be analyzed`);
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${posixDotCrit}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
    assert.ok(!r.name.includes("Shallow UNC"), `Expected Unix/macOS boundary, not Shallow UNC, for ${posixDotCrit}: ${r.name}`);
  }

  for (const posixDotDl of ["///./Users/alice/Downloads/installer.pkg", "//./Users/alice/Downloads/installer.pkg"]) {
    const r = analyzeSafeToDeleteInput(posixDotDl).results[0];
    assert.ok(r, `Expected ${posixDotDl} to be analyzed`);
    assert.equal(r.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
    assert.equal(r.badge_color, "amber");
    assert.equal(r.slug, null);
  }

  for (const posixDotSafe of [
    "///./Users/alice/.cache/huggingface/hub",
    "//./Users/alice/.cache/huggingface/hub",
    "///%2e/Users/alice/.cache/huggingface/hub",
    "///./home/alice/.cache/huggingface/hub",
  ]) {
    const r = analyzeSafeToDeleteInput(posixDotSafe).results[0];
    assert.ok(r, `Expected ${posixDotSafe} to be analyzed`);
    assert.equal(r.verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${posixDotSafe}, got ${r.verdict}`);
    assert.equal(r.badge_color, "green");
    assert.equal(r.slug, "huggingface-hub-cache");
  }

  const posixDotLibCache = analyzeSafeToDeleteInput("///./Users/alice/Library/Caches").results[0];
  assert.equal(posixDotLibCache.verdict, "CAUTION — CONDITIONAL");
  assert.equal(posixDotLibCache.badge_color, "amber");
  assert.equal(posixDotLibCache.slug, "system-data-huge");

  for (const posixDotUnrec of ["///./tmp/safe.tmp", "//./tmp/safe.tmp", "///./tmp", "//./tmp"]) {
    const singleCounterpart = analyzeSafeToDeleteInput(posixDotUnrec.replace(/^\/{2,}\./, "")).results[0];
    const r = analyzeSafeToDeleteInput(posixDotUnrec).results[0];
    assert.equal(r.verdict, singleCounterpart.verdict, `Expected single-slash parity for ${posixDotUnrec}`);
    assert.equal(r.verdict, "UNRECOGNIZED PATH", `Expected UNRECOGNIZED PATH for ${posixDotUnrec}, got ${r.verdict}`);
    assert.equal(r.badge_color, "gray");
    assert.equal(r.slug, null);
  }
  const qEtcPasswd = analyzeSafeToDeleteInput("///?/etc/passwd").results[0];
  assert.equal(qEtcPasswd.verdict, "UNRECOGNIZED PATH");
  assert.equal(qEtcPasswd.badge_color, "gray");
  assert.equal(qEtcPasswd.slug, null);

  for (const winVerbatimPreservedCrit of [
    "///./C:/Users/Ben/Documents",
    "//./C:/Users/Ben/Documents",
    "///./C:/Windows/System32",
    "////?/C:/Users/Ben/Documents",
    "//?/C:/Users/Ben/Documents",
    "///./PhysicalDrive0",
    "///./pipe/InitShutdown",
    "///?/Volume{1234}",
    "///?/GLOBALROOT/Device/HarddiskVolume1",
    "///./C:",
    "///?/C:",
    "///?/UNC",
    "\\\\?\\UNC",
    "///?/UNC/server/share/Temp",
  ]) {
    const r = analyzeSafeToDeleteInput(winVerbatimPreservedCrit).results[0];
    assert.ok(r, `Expected ${winVerbatimPreservedCrit} to be analyzed`);
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${winVerbatimPreservedCrit}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  for (const winVerbatimPreservedSafe of ["///./C:/Users/Ben/AppData/Local/Temp", "///?/C:/Users/Ben/AppData/Local/Temp"]) {
    const r = analyzeSafeToDeleteInput(winVerbatimPreservedSafe).results[0];
    assert.ok(r, `Expected ${winVerbatimPreservedSafe} to be analyzed`);
    assert.equal(r.verdict, "SAFE TO DELETE");
    assert.equal(r.badge_color, "green");
    assert.equal(r.slug, "appdata-temp");
  }

  for (const decodedWsCrit of [
    "///?/C:/Users/Ben/Documents%20",
    "///?/C:/Users/Ben/Documents%09",
    "%20///?/C:/Users/Ben/Documents",
    "C:\\Windows\\System32%20",
    "C:\\Users\\Ben\\Documents%09",
    "C:\\Users\\Ben\\Documents%20, 2.5 GB",
  ]) {
    const r = analyzeSafeToDeleteInput(decodedWsCrit).results[0];
    assert.ok(r, `Expected ${decodedWsCrit} to be analyzed`);
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${decodedWsCrit}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
  }

  const decodedWsTemp = analyzeSafeToDeleteInput("C:\\Users\\Ben\\AppData\\Local\\Temp%20").results[0];
  assert.equal(decodedWsTemp.verdict, "SAFE TO DELETE");
  assert.equal(decodedWsTemp.badge_color, "green");
  assert.equal(decodedWsTemp.slug, "appdata-temp");

  for (const csvSpacedEtc of ["///etc , 2.5 GB", "///etc ; 2.5 GB", "///etc, 2.5 GB", "///etc; 2.5 GB", "///etc\t2.5 GB"]) {
    const r = analyzeSafeToDeleteInput(csvSpacedEtc).results[0];
    assert.ok(r, `Expected ${csvSpacedEtc} not to be skipped`);
    assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${csvSpacedEtc}, got ${r.verdict}`);
    assert.equal(r.badge_color, "red");
    assert.equal(r.slug, null);
    assert.ok(!r.name.includes("Shallow UNC"), `Expected Unix/macOS boundary, not Shallow UNC, for ${csvSpacedEtc}`);
  }

  for (const multiSlashDriveOrUnc of [
    "///C:",
    "//C:",
    "///C:, 2.5 GB",
    "///C:\\Windows\\System32",
    "//C:\\Windows\\System32",
    "//server\\share\\Windows\\System32",
    "//server\\share\\Temp",
    "///%2fetc",
  ]) {
    const analysis = analyzeSafeToDeleteInput(multiSlashDriveOrUnc);
    assert.equal(analysis.total_inputs, 1, `Expected ${multiSlashDriveOrUnc} not to be skipped as comment`);
    assert.equal(analysis.results[0].verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${multiSlashDriveOrUnc}, got ${analysis.results[0].verdict}`);
    assert.equal(analysis.results[0].badge_color, "red");
    assert.equal(analysis.results[0].slug, null);
  }

  for (const multiSlashTrav of ["///..", "//..", "///%2e%2e"]) {
    const analysis = analyzeSafeToDeleteInput(multiSlashTrav);
    assert.equal(analysis.total_inputs, 1, `Expected ${multiSlashTrav} not to be skipped as comment`);
    assert.equal(analysis.results[0].verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED");
    assert.equal(analysis.results[0].badge_color, "red");
    assert.equal(analysis.results[0].slug, null);
  }

  for (const commentPreserved of [
    "/// doc comment",
    "//// banner comment",
    "///section",
    "/// doc/comment",
    "/// doc\\comment",
    "///etc2",
    "///users_backup",
    "///etc comment",
    "///",
    "////",
    "// regular comment",
    "//comment",
    "//server",
    "// TODO: check C:\\foo",
  ]) {
    const analysis = analyzeSafeToDeleteInput(commentPreserved);
    assert.equal(analysis.total_inputs, 0, `Expected comment ${commentPreserved} to be skipped`);
    assert.equal(analysis.results.length, 0);
  }

  // Live HTTP POST /api/safe-to-delete/check parity across all M4-R9 input families
  const r9HttpBatch: Array<[string, string, string | null]> = [
    ["///./etc/passwd", "DO NOT DELETE — OS CRITICAL", null],
    ["//./etc/passwd", "DO NOT DELETE — OS CRITICAL", null],
    ["///%2e/etc/passwd", "DO NOT DELETE — OS CRITICAL", null],
    ["///./Users/alice/Downloads/installer.pkg", "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER", null],
    ["///./Users/alice/.cache/huggingface/hub", "SAFE TO DELETE", "huggingface-hub-cache"],
    ["///./tmp/safe.tmp", "UNRECOGNIZED PATH", null],
    ["///?/C:/Users/Ben/Documents%20", "DO NOT DELETE — OS CRITICAL", null],
    ["C:\\Users\\Ben\\AppData\\Local\\Temp%20", "SAFE TO DELETE", "appdata-temp"],
    ["///etc , 2.5 GB", "DO NOT DELETE — OS CRITICAL", null],
    ["///C:", "DO NOT DELETE — OS CRITICAL", null],
    ["///C:\\Windows\\System32", "DO NOT DELETE — OS CRITICAL", null],
    ["///%2e%2e", "DO NOT DELETE — PATH TRAVERSAL BLOCKED", null],
    ["///./PhysicalDrive0", "DO NOT DELETE — OS CRITICAL", null],
    ["///?/UNC", "DO NOT DELETE — OS CRITICAL", null],
  ];
  const r9HttpRes = await app.request("/api/safe-to-delete/check", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      input: [
        "/// doc comment",
        "// TODO: check C:\\foo",
        ...r9HttpBatch.map(([p]) => p),
      ].join("\n"),
    }),
  });
  assert.equal(r9HttpRes.status, 200);
  const r9HttpJson = (await r9HttpRes.json()) as {
    total_inputs: number;
    results: Array<{ input: string; verdict: string; slug: string | null }>;
  };
  assert.equal(r9HttpJson.total_inputs, r9HttpBatch.length);
  assert.equal(r9HttpJson.results.length, r9HttpBatch.length);
  for (let i = 0; i < r9HttpBatch.length; i++) {
    const [inp, expectedVerdict, expectedSlug] = r9HttpBatch[i];
    assert.equal(r9HttpJson.results[i].verdict, expectedVerdict, `HTTP batch verdict mismatch for ${inp}`);
    assert.equal(r9HttpJson.results[i].slug, expectedSlug, `HTTP batch slug mismatch for ${inp}`);
  }
});

// 13. M4-R10 regression: GET /clean directory JSON-LD @graph includes #organization, #founder, publisher/author @id links, and clean schema
test("M4-R10 regression: GET /clean directory emits valid JSON-LD @graph with #organization, #founder, and zero hygiene/merchant issues", async () => {
  const { renderPseoDirectory } = await import("../src/pseo.js");
  const { ORGANIZATION_LOGO_URL, ORGANIZATION_SAME_AS } = await import("../src/ui-shell.js");
  const { app } = setup();

  const directHtml = renderPseoDirectory();
  const res = await app.request("/clean");
  assert.equal(res.status, 200);
  const liveHtml = await res.text();

  for (const [label, html] of [
    ["renderPseoDirectory()", directHtml],
    ["GET /clean", liveHtml],
  ] as const) {
    const parsed = parseHtml(html);
    assert.equal(parsed.jsonLdErrors, 0, `${label} must have 0 jsonLdErrors`);
    assert.deepEqual(parsed.merchantListingIssues, [], `${label} must have 0 merchantListingIssues`);

    const ldMatches = [...html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    assert.equal(ldMatches.length, 1, `${label} must emit exactly 1 JSON-LD script block`);

    const ldRaw = ldMatches[0][1].trim();
    assert.ok(ldRaw.includes("icon-512.png"), `${label} JSON-LD must include icon-512.png`);
    assert.ok(ldRaw.includes("Benjamin Cook"), `${label} JSON-LD must include Benjamin Cook`);

    const graphDoc = JSON.parse(ldRaw) as { "@context"?: string; "@graph"?: Array<Record<string, any>> };
    assert.equal(graphDoc["@context"], "https://schema.org");
    assert.ok(Array.isArray(graphDoc["@graph"]), `${label} JSON-LD must contain @graph array`);
    const nodes = graphDoc["@graph"]!;

    const org = nodes.find((n) => n["@type"] === "Organization");
    assert.ok(org, `${label} @graph must include Organization`);
    assert.equal(org["@id"], "https://sweeprcleaner.com/#organization");
    assert.equal(org.name, "SWEEPR Cleaner");
    assert.equal(org.url, "https://sweeprcleaner.com");
    assert.equal(org.logo, ORGANIZATION_LOGO_URL);
    assert.equal(org.logo, "https://sweeprcleaner.com/icon-512.png");
    assert.deepEqual(org.sameAs, [...ORGANIZATION_SAME_AS]);
    assert.equal(org.founder?.["@id"], "https://sweeprcleaner.com/#founder");

    const founder = nodes.find((n) => n["@type"] === "Person");
    assert.ok(founder, `${label} @graph must include Person (#founder)`);
    assert.equal(founder["@id"], "https://sweeprcleaner.com/#founder");
    assert.equal(founder.name, "Benjamin Cook");
    assert.equal(founder.url, "https://sweeprcleaner.com/about");
    assert.ok(Array.isArray(founder.sameAs) && founder.sameAs.includes("https://github.com/BenCook1996"));
    assert.equal(founder.worksFor?.["@id"], "https://sweeprcleaner.com/#organization");

    const collection = nodes.find((n) => n["@type"] === "CollectionPage");
    assert.ok(collection, `${label} @graph must include CollectionPage`);
    assert.equal(collection["@id"], "https://sweeprcleaner.com/clean#collection");
    assert.equal(collection.url, "https://sweeprcleaner.com/clean");
    assert.equal(collection.author?.["@id"], "https://sweeprcleaner.com/#founder");
    assert.equal(collection.publisher?.["@id"], "https://sweeprcleaner.com/#organization");
    assert.equal(collection.mainEntity?.["@id"], "https://sweeprcleaner.com/clean#itemlist");

    const itemList = nodes.find((n) => n["@type"] === "ItemList");
    assert.ok(itemList, `${label} @graph must include ItemList`);
    assert.equal(itemList["@id"], "https://sweeprcleaner.com/clean#itemlist");

    const breadcrumb = nodes.find((n) => n["@type"] === "BreadcrumbList");
    assert.ok(breadcrumb, `${label} @graph must include BreadcrumbList`);

    const walkStrings = (node: unknown) => {
      if (Array.isArray(node)) {
        node.forEach(walkStrings);
      } else if (node && typeof node === "object") {
        const rec = node as Record<string, unknown>;
        for (const key of ["name", "headline"]) {
          if (typeof rec[key] === "string") {
            assert.ok(
              !/<[^>]+>|&(?:amp|lt|gt|quot);/i.test(rec[key] as string),
              `${label} JSON-LD ${key} must not contain raw HTML or entities: ${rec[key]}`
            );
          }
        }
        Object.values(rec).forEach(walkStrings);
      }
    };
    walkStrings(graphDoc);

    for (const forbidden of [
      "SWEEPR Cleaner Inc.",
      "24/7 Support Desk",
      "SWEEPR Storage Research Lab",
      "og-card.png",
      "ReturnByMail",
      "OfferShippingDetails",
      "SSL.com Authenticode OV",
      "6.52 MB",
      "5.8 MB",
      "0 anonymized desktop scan samples",
      "winget-pkgs/pull/480164",
      "Tested on Windows 11 24H2",
      "Windows 11 24H2 Lab VM",
    ]) {
      assert.equal(html.includes(forbidden), false, `${label} must not contain forbidden string "${forbidden}"`);
    }
  }
});

// 14. Tier-5 Adversarial Hardening: Cross-DB telemetry cache isolation, llms-index direct coverage, Cross-OS rule isolation, safe-to-delete bypasses, & evaluateDownloadRecoverySessions
test("Tier-5: Cross-DB activeTelemetryTruthCache isolation & llms-index unit coverage", async () => {
  const { readFileSync } = await import("node:fs");
  const {
    ingestScanCompletedTelemetry,
    refreshAllTelemetryTruthCache,
    getActiveTelemetryTruthForSlug,
  } = await import("../src/seo/telemetry-truth.js");
  const { renderLlmsTxt, renderLlmsFullTxt, syncStaticLlmsTxtFile } = await import("../src/seo/llms-index.js");
  const { getCleanItems, renderPseoPage } = await import("../src/pseo.js");

  const repoA = openDb(":memory:");
  const repoB = openDb(":memory:");
  const storeA = new SeoStore(repoA.db);
  const storeB = new SeoStore(repoB.db);

  try {
    const steamItem = getCleanItems().find((i) => i.slug === "steam-depotcache");
    assert.ok(steamItem, "steam-depotcache must exist in clean-items.json");

    // Seed 30 samples in storeA to cross k-anonymity floor (n >= 30)
    for (let i = 0; i < 30; i++) {
      ingestScanCompletedTelemetry(storeA, {
        platform: "windows",
        samples: [{ rule_id: "game_launchers", bytes: 8 * 1024 * 1024 * 1024 }],
      });
    }
    const truthA = getActiveTelemetryTruthForSlug("steam-depotcache");
    assert.ok(truthA, "storeA should populate activeTelemetryTruthCache");
    assert.equal(truthA.sample_count, 30);
    assert.equal(truthA.qualifies_k_anonymity, true);

    const llmsA = renderLlmsTxt(storeA);
    assert.ok(llmsA.includes("Empirical Median 8 GB (P90 8 GB, n=30)"));

    // Switching to empty storeB must clear stale storeA entries from activeTelemetryTruthCache
    const refreshedB = refreshAllTelemetryTruthCache(storeB);
    assert.equal(refreshedB.length, 0);
    assert.equal(getActiveTelemetryTruthForSlug("steam-depotcache"), null, "refreshAllTelemetryTruthCache(storeB) must clear storeA cache");

    const diskLlmsBefore = readFileSync("public/llms.txt", "utf-8");
    const llmsB = renderLlmsTxt(storeB);
    const llmsFullB = renderLlmsFullTxt(storeB);
    const steamHtmlB = renderPseoPage(steamItem);

    assert.equal(llmsB.includes("Empirical Median"), false, "renderLlmsTxt(storeB) must omit storeA empirical telemetry");
    assert.equal(llmsFullB.includes("n=30 scans"), false, "renderLlmsFullTxt(storeB) must omit storeA empirical telemetry");
    assert.equal(steamHtmlB.includes('id="telemetry-truth-badge"'), false, "renderPseoPage must omit storeA badge after storeB refresh");

    // syncStaticLlmsTxtFile under test mode returns exact byte count without polluting disk public/llms.txt
    const syncRes = syncStaticLlmsTxtFile(storeA);
    assert.equal(syncRes.ok, true);
    assert.equal(syncRes.bytes, Buffer.byteLength(renderLlmsTxt(storeA), "utf-8"));
    const diskLlmsAfter = readFileSync("public/llms.txt", "utf-8");
    assert.equal(diskLlmsAfter, diskLlmsBefore, "syncStaticLlmsTxtFile under test must not pollute disk public/llms.txt");

    // Restore empty storeB cache state so subsequent tests start clean
    refreshAllTelemetryTruthCache(storeB);
  } finally {
    try { repoA.db.close(); } catch {}
    try { repoB.db.close(); } catch {}
  }
});

test("Tier-5: Cross-OS RULE_ID_TO_CLEAN_SLUG & ingestion platform isolation", async () => {
  const {
    ingestScanCompletedTelemetry,
    refreshAllTelemetryTruthCache,
    getActiveTelemetryTruthForSlug,
  } = await import("../src/seo/telemetry-truth.js");

  const repo = openDb(":memory:");
  const store = new SeoStore(repo.db);

  try {
    const macRules = ["safari", "xcode", "trash", "user_caches", "logs"];
    for (let i = 0; i < 30; i++) {
      ingestScanCompletedTelemetry(store, {
        platform: "macos",
        samples: macRules.map((rule_id) => ({ rule_id, bytes: 12 * 1024 * 1024 * 1024 })),
      });
    }

    const windowsGuides = [
      "chrome-service-worker-cache",
      "gradle-wrapper-caches",
      "windows-temp",
      "appdata-temp",
      "localappdata-crashdumps",
    ];
    for (const slug of windowsGuides) {
      assert.equal(
        getActiveTelemetryTruthForSlug(slug),
        null,
        `macOS telemetry must NEVER populate Windows cache guide ${slug}`
      );
    }

    // Mislabeled Windows payload carrying macOS rule IDs must also be ignored
    const mislabeledRes = ingestScanCompletedTelemetry(store, {
      platform: "windows",
      samples: macRules.map((rule_id) => ({ rule_id, bytes: 5 * 1024 * 1024 * 1024 })),
    });
    assert.equal(mislabeledRes.ingested, 0, "Mislabeled platform:'windows' with macOS rule IDs must ingest 0 samples");
    assert.deepEqual(mislabeledRes.touched_slugs, []);

    refreshAllTelemetryTruthCache(new SeoStore(openDb(":memory:").db));
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5: safe-to-delete parser & guard bypass regressions", async () => {
  const { analyzeSafeToDeleteInput } = await import("../src/safe-to-delete.js");

  for (const criticalInput of [
    "//Users/alice/Documents/secret.docx",
    "//etc/passwd/sub/deep",
    "C:\\Windows\\System32\u0000",
    "C:\\Windows\\System32%00",
    "D:\\OneDrive\\Documents\\taxes.pdf",
    "D:\\OneDrive - Personal\\Desktop\\notes.txt",
    "D:\\OneDrive",
    "D:\\OneDrive - Personal",
  ]) {
    const res = analyzeSafeToDeleteInput(criticalInput).results[0];
    assert.ok(res, `Expected result for ${JSON.stringify(criticalInput)}`);
    assert.equal(res.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${JSON.stringify(criticalInput)}, got ${res.verdict}`);
    assert.equal(res.badge_color, "red");
    assert.equal(res.slug, null);
  }

  const dOneDriveDl = analyzeSafeToDeleteInput("D:\\OneDrive\\Downloads").results[0];
  assert.equal(dOneDriveDl.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
  assert.equal(dOneDriveDl.badge_color, "amber");

  // Quoted CSV col-2 traversal/continuation must never return SAFE TO DELETE
  const quotedTraversal = analyzeSafeToDeleteInput('"C:\\Users\\Ben\\AppData\\Local\\Temp", "../Windows/System32"').results[0];
  assert.notEqual(quotedTraversal.verdict, "SAFE TO DELETE");
  assert.equal(quotedTraversal.slug, null);

  // RFC 4180 escaped doubled quotes inside path must parse cleanly without mis-splitting
  const rfc4180Escaped = analyzeSafeToDeleteInput('"C:\\Users\\Ben\\Folder""Name\\AppData\\Local\\Temp", 1.5 GB').results[0];
  assert.equal(rfc4180Escaped.verdict, "UNRECOGNIZED PATH");
  assert.equal(rfc4180Escaped.avg_space, "1.5 GB");

  // WizTree CSV header must be skipped as header (total_inputs: 0)
  const wizHeader = analyzeSafeToDeleteInput('"FullPath","Size"');
  assert.equal(wizHeader.total_inputs, 0);
  assert.equal(wizHeader.results.length, 0);

  // Tier-5 Round 2 Gap 1: Double-encoded NUL byte (%2500) must be blocked as DO NOT DELETE — OS CRITICAL
  const { app } = setup();
  for (const nulEncoded of [
    "C:\\Users\\Ben\\AppData\\Local\\Temp\\cache%2500.tmp",
    "C:\\Windows\\System32%2500.tmp",
    "C:\\Windows\\System32%2500",
  ]) {
    const direct = analyzeSafeToDeleteInput(nulEncoded);
    assert.equal(direct.safe_count, 0, `Expected safe_count 0 for ${nulEncoded}`);
    assert.equal(direct.danger_count, 1, `Expected danger_count 1 for ${nulEncoded}`);
    assert.equal(direct.results[0].verdict, "DO NOT DELETE — OS CRITICAL");
    assert.equal(direct.results[0].badge_color, "red");
    assert.equal(direct.results[0].slug, null);
  }

  // Batch parity for %2500
  const nulBatch = analyzeSafeToDeleteInput(
    [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\benign1.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\cache%2500.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\benign2.tmp",
    ].join("\n")
  );
  assert.equal(nulBatch.total_inputs, 3);
  assert.equal(nulBatch.safe_count, 2);
  assert.equal(nulBatch.danger_count, 1);

  // Tier-5 Round 2 Gap 2: Multi-column quoted/delimited CSV with safe col-1 + protected col-2
  const twoColCases = [
    '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp","C:\\Users\\Ben\\Documents\\tax.pdf"',
    '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp","D:\\OneDrive\\Desktop\\secret.docx"',
    "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp;D:\\Users\\Ben\\Documents\\tax.pdf",
  ];
  for (const row of twoColCases) {
    const direct = analyzeSafeToDeleteInput(row);
    assert.equal(direct.safe_count, 0, `Expected safe_count 0 for 2-col row ${row}`);
    assert.equal(direct.danger_count, 1, `Expected danger_count 1 for 2-col row ${row}`);
    assert.equal(direct.results[0].verdict, "DO NOT DELETE — OS CRITICAL");
    assert.equal(direct.results[0].badge_color, "red");
    assert.equal(direct.results[0].slug, null);

    const batch = analyzeSafeToDeleteInput(
      [
        "C:\\Users\\Ben\\AppData\\Local\\Temp\\benign1.tmp",
        row,
        "C:\\Users\\Ben\\AppData\\Local\\Temp\\benign2.tmp",
      ].join("\n")
    );
    assert.equal(batch.total_inputs, 3);
    assert.equal(batch.safe_count, 2, `Batch safe_count must exclude 2-col row ${row}`);
    assert.equal(batch.danger_count, 1);
  }

  // Safe col-1 + unknown col-2 must fail closed (never SAFE TO DELETE)
  const safePlusUnknown = analyzeSafeToDeleteInput(
    '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp","D:\\CustomBackup\\notes.txt"'
  );
  assert.equal(safePlusUnknown.safe_count, 0);
  assert.equal(safePlusUnknown.results[0].verdict, "UNRECOGNIZED PATH");
  assert.equal(safePlusUnknown.results[0].slug, null);

  // Live HTTP POST /api/safe-to-delete/check parity for Round 2 Gap 1 & Gap 2
  const httpPayload = [
    "C:\\Users\\Ben\\AppData\\Local\\Temp\\cache%2500.tmp",
    "C:\\Windows\\System32%2500.tmp",
    ...twoColCases,
  ];
  const httpRes = await app.request("/api/safe-to-delete/check", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ input: httpPayload.join("\n") }),
  });
  assert.equal(httpRes.status, 200);
  const httpJson = (await httpRes.json()) as {
    safe_count: number;
    danger_count: number;
    results: Array<{ verdict: string; slug: string | null }>;
  };
  assert.equal(httpJson.safe_count, 0);
  assert.equal(httpJson.danger_count, httpPayload.length);
  for (let i = 0; i < httpPayload.length; i++) {
    assert.equal(httpJson.results[i].verdict, "DO NOT DELETE — OS CRITICAL");
    assert.equal(httpJson.results[i].slug, null);
  }
});

test("Tier-5: scan_completed telemetry trims and normalizes whitespace-padded platform before k-anonymity rollup", async () => {
  const { app } = setup();
  const {
    ingestScanCompletedTelemetry,
    getActiveTelemetryTruthForSlug,
    refreshAllTelemetryTruthCache,
  } = await import("../src/seo/telemetry-truth.js");

  for (let i = 0; i < 30; i++) {
    const res = await app.request("/v1/telemetry/event", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        event_name: "scan_completed",
        platform: "  Windows  ",
        metadata: {
          total_bytes: 2_500_000_000,
          rule_bytes: { chrome: 2_500_000_000 },
        },
      }),
    });
    assert.equal(res.status, 200);
  }

  const truth = getActiveTelemetryTruthForSlug("chrome-service-worker-cache");
  assert.ok(truth, "30 scan_completed events with padded '  Windows  ' platform must promote k-anonymous truth");
  assert.equal(truth.sample_count, 30);
  assert.equal(truth.qualifies_k_anonymity, true);

  // Also verify direct whitespace-only & win32 normalization in isolated store
  const isoRepo = openDb(":memory:");
  const isoStore = new SeoStore(isoRepo.db);
  try {
    ingestScanCompletedTelemetry(isoStore, { platform: "   ", ruleBytes: { edge: 1_500_000_000 } });
    ingestScanCompletedTelemetry(isoStore, { platform: "win32", ruleBytes: { edge: 1_600_000_000 } });
    const rows = isoRepo.db
      .prepare("SELECT platform FROM seo_telemetry_scan_samples WHERE slug = 'edge-browser-cache'")
      .all() as Array<{ platform: string }>;
    assert.equal(rows.length, 2);
    assert.deepEqual(rows.map((r) => r.platform), ["windows", "windows"]);
  } finally {
    try { isoRepo.db.close(); } catch {}
    refreshAllTelemetryTruthCache(new SeoStore(openDb(":memory:").db));
  }
});

test("Tier-5: evaluateDownloadRecoverySessions lifecycle & double-run idempotency", async () => {
  const {
    recordInstallerDownloaded,
    recordAppInstalledForRecovery,
    evaluateDownloadRecoverySessions,
  } = await import("../src/download-recovery.js");

  const repo = openDb(":memory:");
  const t0 = 1_760_000_000;

  try {
    // (a) Un-installed > 2h with email bound
    recordInstallerDownloaded(repo, {
      attributionId: "attr_tier5_uninstalled_a",
      platform: "windows",
      email: "tier5-a@example.com",
      nowSec: t0,
    });

    // (b) Already installed
    recordInstallerDownloaded(repo, {
      attributionId: "attr_tier5_installed_b",
      platform: "windows",
      email: "tier5-b@example.com",
      nowSec: t0,
    });
    recordAppInstalledForRecovery(repo, {
      attributionId: "attr_tier5_installed_b",
      nowSec: t0 + 600,
    });

    // (c) Already evaluated & emailed
    recordInstallerDownloaded(repo, {
      attributionId: "attr_tier5_evaluated_c",
      platform: "windows",
      email: "tier5-c@example.com",
      nowSec: t0,
    });
    const preEvalC = await evaluateDownloadRecoverySessions(repo, {
      nowSec: t0 + 7300,
      sendEmails: true,
      attributionId: "attr_tier5_evaluated_c",
    });
    assert.equal(preEvalC.newly_flagged_30m, 1);
    assert.equal(preEvalC.emails_sent_2h, 1);

    // Run 1: Only (a) transitions
    const run1 = await evaluateDownloadRecoverySessions(repo, {
      nowSec: t0 + 7300,
      sendEmails: true,
    });
    assert.equal(run1.newly_flagged_30m, 1, "Only session (a) should be newly flagged");
    assert.equal(run1.emails_sent_2h, 1, "Only session (a) should receive a recovery email");

    const rowA1 = repo.db
      .prepare("SELECT flagged_at, email_status, recovery_outcome FROM download_recovery_sessions WHERE attribution_id = ?")
      .get("attr_tier5_uninstalled_a") as any;
    assert.ok(rowA1.flagged_at != null);
    assert.equal(rowA1.email_status, "sent");
    assert.equal(rowA1.recovery_outcome, "flagged_uninstalled");

    const rowB = repo.db
      .prepare("SELECT installed_at, email_status, recovery_outcome FROM download_recovery_sessions WHERE attribution_id = ?")
      .get("attr_tier5_installed_b") as any;
    assert.ok(rowB.installed_at != null);
    assert.equal(rowB.email_status, "skipped_installed");
    assert.equal(rowB.recovery_outcome, "installed_within_30m");

    // Run 2: Idempotent — 0 newly flagged, 0 duplicate emails
    const run2 = await evaluateDownloadRecoverySessions(repo, {
      nowSec: t0 + 7500,
      sendEmails: true,
    });
    assert.equal(run2.newly_flagged_30m, 0, "Re-run must not flag any session twice");
    assert.equal(run2.emails_sent_2h, 0, "Re-run must not send duplicate recovery emails");
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 3: safe-to-delete multi-column, slashless col-2, NUL, relative protected & amber traversal regressions", async () => {
  const { app, repo } = setup();
  try {
    // 10 non-Downloads HTTP reproduction rows (plus quoted/semicolon/TSV variants) -> safe_count === 0, caution_count === 0
    const strictDangerOrFailClosedInputs = [
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp", "cache%2500.tmp"',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp", C:',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp", %UserProfile%',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp", Documents',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp", "Documents"',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp", ~',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp"; C:',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp"\tC:',
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, C:",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo, MyFolder\\Documents\\tax.pdf",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo, MyFolder\\Documents\\tax.pdf, 1.5 GB",
      "C:\\Windows\\WinSxS\\a.tmp;..\\System32",
      "C:\\Windows\\WinSxS\\a.tmp, ..\\System32",
    ];

    const strictRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: strictDangerOrFailClosedInputs.join("\n") }),
    });
    assert.equal(strictRes.status, 200);
    const strictJson = (await strictRes.json()) as {
      safe_count: number;
      caution_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(strictJson.safe_count, 0, "None of the adversarial multi-column inputs may return SAFE TO DELETE");
    assert.equal(strictJson.caution_count, 0, "Amber caution + secondary traversal must not remain caution");
    assert.ok(strictJson.danger_count >= 11, `Expected >= 11 DO NOT DELETE rows, got ${strictJson.danger_count}`);
    for (const r of strictJson.results) {
      assert.equal(r.slug, null, `Adversarial row must not attach a cache slug: ${r.input}`);
      assert.notEqual(r.verdict, "SAFE TO DELETE");
      assert.notEqual(r.badge_color, "green");
    }

    // Both WinSxS + .. traversal rows must specifically block as DO NOT DELETE — PATH TRAVERSAL BLOCKED
    const travRows = strictJson.results.slice(-2);
    for (const r of travRows) {
      assert.equal(r.verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED");
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
    }

    // Also test the Downloads col-2 reproduction row (must NOT return SAFE TO DELETE; fails closed to Downloads 30-day caution)
    const dlCol2Res = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp", Downloads' }),
    });
    assert.equal(dlCol2Res.status, 200);
    const dlCol2Json = (await dlCol2Res.json()) as {
      safe_count: number;
      results: Array<{ verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(dlCol2Json.safe_count, 0);
    assert.notEqual(dlCol2Json.results[0].verdict, "SAFE TO DELETE");
    assert.equal(dlCol2Json.results[0].slug, null);

    // Legitimate single-path comma folders & WizTree CSV headers must remain intact
    const legitCommaRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        input: [
          '"FullPath","Size"',
          '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo.tmp","1048576"',
          "C:\\Users\\Ben\\Acme, Inc.\\Documents\\tax.pdf",
          "C:/Users/Ben/Acme, Inc./Windows/System32, 2.5 GB",
          "C:\\Users\\Ben\\AppData\\Local\\Temp, Inc.\\foo.tmp",
        ].join("\n"),
      }),
    });
    assert.equal(legitCommaRes.status, 200);
    const legitCommaJson = (await legitCommaRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(legitCommaJson.total_inputs, 4);
    assert.equal(legitCommaJson.safe_count, 1);
    assert.equal(legitCommaJson.danger_count, 1);
    assert.equal(legitCommaJson.results[0].verdict, "SAFE TO DELETE");
    assert.equal(legitCommaJson.results[1].verdict, "UNRECOGNIZED PATH");
    assert.equal(legitCommaJson.results[2].verdict, "DO NOT DELETE — OS CRITICAL");
    assert.equal(legitCommaJson.results[3].verdict, "UNRECOGNIZED PATH");
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 3: Cross-DB HTTP isolation prevents appA telemetry from leaking onto appB /clean/* HTML", async () => {
  const envA = setup();
  const envB = setup();
  try {
    for (let i = 0; i < 30; i++) {
      const res = await envA.app.request("/v1/telemetry/event", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          event_name: "scan_completed",
          platform: "windows",
          metadata: {
            total_bytes: 2_000_000_000,
            rule_bytes: { chrome: 2_000_000_000 },
          },
        }),
      });
      assert.equal(res.status, 200);
    }

    const resA = await envA.app.request("/clean/app/chrome-service-worker-cache");
    assert.equal(resA.status, 200);
    const htmlA = await resA.text();
    assert.ok(htmlA.includes('id="telemetry-truth-badge"'), "appA with 30 samples must render telemetry badge");

    const resB = await envB.app.request("/clean/app/chrome-service-worker-cache");
    assert.equal(resB.status, 200);
    const htmlB = await resB.text();
    assert.equal(
      htmlB.includes('id="telemetry-truth-badge"'),
      false,
      "appB with 0 DB samples must NEVER render appA telemetry-truth-badge"
    );
  } finally {
    try { envA.repo.db.close(); } catch {}
    try { envB.repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 4: safe-to-delete mixed-delimiter/quoted cell smuggling & relative/continuation col-2 regressions", async () => {
  const { app, repo } = setup();
  try {
    const adversarialInputs = [
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp"; 2.5 GB, C:',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp"; 2.5 GB, Documents',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp"\t2.5 GB, C:',
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp\t2.5 GB, Documents",
      'C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp; "2.5 GB, C:"',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp", "2.5 GB; Documents"',
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, Users\\Ben\\.ssh\\id_rsa",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, System32\\drivers\\etc\\hosts",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, ProgramData\\Microsoft\\Windows",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, AppData\\Roaming",
      "C:\\Users\\Acme, Inc.\\AppData\\Local\\Temp, System32\\drivers\\etc\\hosts",
    ];

    const advRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: adversarialInputs.join("\n") }),
    });
    assert.equal(advRes.status, 200);
    const advJson = (await advRes.json()) as {
      total_inputs: number;
      safe_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(advJson.total_inputs, adversarialInputs.length);
    assert.equal(advJson.safe_count, 0, "All 11 Round 4 adversarial inputs must fail closed (safe_count === 0)");
    for (const r of advJson.results) {
      assert.equal(r.slug, null, `Adversarial row must not attach a cache slug: ${r.input}`);
      assert.notEqual(r.verdict, "SAFE TO DELETE");
      assert.notEqual(r.badge_color, "green");
    }

    // Legitimate preservation cases
    const legitPayload = [
      '"FullPath","Size"',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo.tmp","1048576"',
      "C:/Users/Acme, Inc./Downloads, 2.5 GB",
      "C:/Users/Acme, Inc./AppData/Local/Temp, 2.5 GB",
      "C:/Users/Acme, Inc./Documents/tax.pdf",
      "C:\\Users\\Ben\\AppData\\Local\\Temp, Inc.\\foo.tmp",
    ];
    const legitRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: legitPayload.join("\n") }),
    });
    assert.equal(legitRes.status, 200);
    const legitJson = (await legitRes.json()) as {
      total_inputs: number;
      safe_count: number;
      caution_count: number;
      danger_count: number;
      results: Array<{ verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(legitJson.total_inputs, 5);
    assert.equal(legitJson.safe_count, 2);
    assert.equal(legitJson.caution_count, 1);
    assert.equal(legitJson.danger_count, 1);
    assert.equal(legitJson.results[0].verdict, "SAFE TO DELETE");
    assert.equal(legitJson.results[0].slug, "appdata-temp");
    assert.equal(legitJson.results[1].verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
    assert.equal(legitJson.results[1].badge_color, "amber");
    assert.equal(legitJson.results[2].verdict, "SAFE TO DELETE");
    assert.equal(legitJson.results[2].slug, "appdata-temp");
    assert.equal(legitJson.results[3].verdict, "DO NOT DELETE — OS CRITICAL");
    assert.equal(legitJson.results[3].badge_color, "red");
    assert.equal(legitJson.results[4].verdict, "UNRECOGNIZED PATH");
    assert.equal(legitJson.results[4].slug, null);
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 4b: safe-to-delete col-1 multi-path smuggling across quoted/doubled-quote/tab rows & quoted Acme, Inc. preservation", async () => {
  const { app, repo } = setup();
  try {
    const col1SmugglingInputs = [
      // All 10 Finding 1 vectors from teamwork_reviewer_m5_p2_r4_1/handoff.md
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, System32\\drivers\\etc\\hosts\t2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp; System32\\drivers\\etc\\hosts\t2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, Documents\t2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, Users\\Ben\\.ssh\\id_rsa\t2.5 GB",
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, System32\\drivers\\etc\\hosts", 2.5 GB',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp; Documents", 2.5 GB',
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, C:\t2.5 GB",
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, C:"\t2.5 GB',
      "'C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp; Documents', 2.5 GB",
      '""C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, System32\\drivers\\etc\\hosts"", 2.5 GB',
      // Additional col-1 variants: embedded tab in quoted col-1, multi-delimiter col-1, multi-tab, mid-token apostrophe
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp\tDocuments", 2.5 GB',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, System32\\drivers\\etc\\hosts; C:\\Users\\Ben\\AppData\\Local\\Temp\\b.tmp", 2.5 GB',
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp, Documents\t2.5 GB\t100 files",
      "C:\\Users\\O'Connor\\AppData\\Local\\Temp\\a.tmp, System32\\drivers\\etc\\hosts",
    ];

    const advRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: col1SmugglingInputs.join("\n") }),
    });
    assert.equal(advRes.status, 200);
    const advJson = (await advRes.json()) as {
      total_inputs: number;
      safe_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(advJson.total_inputs, col1SmugglingInputs.length);
    assert.equal(advJson.safe_count, 0, "All col-1 smuggling vectors must fail closed (safe_count === 0)");
    for (const r of advJson.results) {
      assert.equal(r.slug, null, `Col-1 smuggling row must not attach a cache slug: ${r.input}`);
      assert.notEqual(r.verdict, "SAFE TO DELETE");
      assert.notEqual(r.badge_color, "green");
    }

    // Quoted Acme, Inc. preservation & CSV export preservation
    const legitQuotedInputs = [
      '"FullPath","Size"',
      '"C:/Users/Acme, Inc./AppData/Local/Temp", "2.5 GB"',
      '"C:/Users/Acme, Inc./Downloads", "2.5 GB"',
      '"C:/Users/Acme, Inc./Documents/tax.pdf", "1.2 MB"',
      '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo.tmp","1,048,576"',
    ];
    const legitRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: legitQuotedInputs.join("\n") }),
    });
    assert.equal(legitRes.status, 200);
    const legitJson = (await legitRes.json()) as {
      total_inputs: number;
      safe_count: number;
      caution_count: number;
      danger_count: number;
      results: Array<{
        verdict: string;
        badge_color: string;
        slug: string | null;
        estimated_gb: number;
      }>;
    };
    assert.equal(legitJson.total_inputs, 4);
    assert.equal(legitJson.safe_count, 2);
    assert.equal(legitJson.caution_count, 1);
    assert.equal(legitJson.danger_count, 1);

    assert.equal(legitJson.results[0].verdict, "SAFE TO DELETE");
    assert.equal(legitJson.results[0].badge_color, "green");
    assert.equal(legitJson.results[0].slug, "appdata-temp");
    assert.equal(legitJson.results[0].estimated_gb, 2.5);

    assert.equal(legitJson.results[1].verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
    assert.equal(legitJson.results[1].badge_color, "amber");
    assert.equal(legitJson.results[1].slug, null);

    assert.equal(legitJson.results[2].verdict, "DO NOT DELETE — OS CRITICAL");
    assert.equal(legitJson.results[2].badge_color, "red");
    assert.equal(legitJson.results[2].slug, null);

    assert.equal(legitJson.results[3].verdict, "SAFE TO DELETE");
    assert.equal(legitJson.results[3].badge_color, "green");
    assert.equal(legitJson.results[3].slug, "appdata-temp");
    assert.equal(legitJson.results[3].estimated_gb, 0);
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 5: safe-to-delete URL-encoded control/delimiter smuggling, NTFS ADS, Win32 trailing-dot, and mixed-nested-quote regressions", async () => {
  const { app, repo } = setup();
  try {
    // Gap 1: 10 URL-encoded control/delimiter smuggling vectors must fail closed (safe_count === 0, slug === null)
    const gap1Vectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp%09Documents, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp%09System32\\drivers\\etc\\hosts, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp%09C:, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp%2509Documents, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp%2cDocuments, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp%2cSystem32\\drivers\\etc\\hosts, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp%3bDocuments, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp%0aDocuments, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp%0dDocuments, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\a.tmp\u000bDocuments, 2.5 GB",
    ];
    const gap1Res = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: gap1Vectors.join("\n") }),
    });
    assert.equal(gap1Res.status, 200);
    const gap1Json = (await gap1Res.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(gap1Json.total_inputs, 10);
    assert.equal(gap1Json.safe_count, 0, "All 10 Gap 1 smuggling vectors must have safe_count === 0");
    assert.equal(gap1Json.danger_count, 10);
    for (const r of gap1Json.results) {
      assert.equal(r.slug, null, `Gap 1 vector must not attach a cache slug: ${r.input}`);
      assert.equal(r.badge_color, "red");
    }

    // Gap 2: 8 NTFS ADS & Win32 trailing-dot/space vectors must classify as DO NOT DELETE — OS CRITICAL (red)
    const gap2Vectors = [
      "C:\\Windows\\System32:evil",
      "C:\\Windows\\System32::$INDEX_ALLOCATION",
      "C:\\Users\\Ben\\Documents:$DATA",
      "C:\\Users\\Ben\\Desktop:stream",
      "C:\\Windows\\System32.",
      "C:\\Windows\\System32. ",
      "C:\\Users\\Ben\\Documents.",
      "C:\\Users\\Ben\\Desktop.",
    ];
    const gap2Res = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: gap2Vectors.join("\n") }),
    });
    assert.equal(gap2Res.status, 200);
    const gap2Json = (await gap2Res.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(gap2Json.total_inputs, 8);
    assert.equal(gap2Json.safe_count, 0);
    assert.equal(gap2Json.danger_count, 8, "All 8 Gap 2 ADS/trailing-dot vectors must be red");
    for (const r of gap2Json.results) {
      assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${r.input}, got ${r.verdict}`);
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
    }

    // Gap 3: Mixed nested quote wrapping ("'...'" and '"..."') must split and flag Documents as red
    const gap3Vectors = [
      `"'C:\\Users\\Ben\\AppData\\Local\\Temp, Documents'", 2.5 GB`,
      `'"C:\\Users\\Ben\\AppData\\Local\\Temp, Documents"', 2.5 GB`,
    ];
    const gap3Res = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: gap3Vectors.join("\n") }),
    });
    assert.equal(gap3Res.status, 200);
    const gap3Json = (await gap3Res.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(gap3Json.total_inputs, 2);
    assert.equal(gap3Json.safe_count, 0);
    assert.equal(gap3Json.danger_count, 2, "Both Gap 3 mixed-nested-quote vectors must be red");
    for (const r of gap3Json.results) {
      assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL");
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
    }

    // Legitimate paths & CSV inputs must remain SAFE TO DELETE (green)
    const legitVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo.tmp",
      '"C:/Users/Acme, Inc./AppData/Local/Temp", "2.5 GB"',
      "C:\\Users\\O'Connor\\AppData\\Local\\Temp\\foo.tmp",
    ];
    const legitRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: legitVectors.join("\n") }),
    });
    assert.equal(legitRes.status, 200);
    const legitJson = (await legitRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(legitJson.total_inputs, 3);
    assert.equal(legitJson.safe_count, 3);
    assert.equal(legitJson.danger_count, 0);
    for (const r of legitJson.results) {
      assert.equal(r.verdict, "SAFE TO DELETE");
      assert.equal(r.badge_color, "green");
      assert.equal(r.slug, "appdata-temp");
    }
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 5: telemetry-truth maps all 27 Windows rules from app/src-tauri/src/rules.rs", async () => {
  const { readFileSync } = await import("node:fs");
  const { resolveCleanSlugFromRuleId, ingestScanCompletedTelemetry } = await import("../src/seo/telemetry-truth.js");

  const rulesSrc = readFileSync(resolve("..", "app", "src-tauri", "src", "rules.rs"), "utf8");
  const winSectionMatch = rulesSrc.match(/pub fn windows_specs\(\) -> Vec<Spec> \{([\s\S]*?)\n\}\s*\npub fn macos_specs/);
  assert.ok(winSectionMatch, "windows_specs() section must exist in app/src-tauri/src/rules.rs");
  const winIds = [...winSectionMatch[1].matchAll(/Spec\s*\{\s*id:\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(winIds.length, 27, `Expected 27 Windows rules in rules.rs, found ${winIds.length}`);

  for (const id of winIds) {
    const slug = resolveCleanSlugFromRuleId(id, "windows");
    assert.ok(slug !== null, `Expected resolveCleanSlugFromRuleId(${id}, "windows") !== null`);
  }
  assert.equal(resolveCleanSlugFromRuleId("riot_valorant_logs", "windows"), "riot-client-logs");
  assert.equal(resolveCleanSlugFromRuleId("genshin_hoyoplay_cache", "windows"), "genshin-impact-update-cache");

  const { repo } = setup();
  try {
    const store = new SeoStore(repo.db);
    const ingested = ingestScanCompletedTelemetry(store, {
      platform: "windows",
      ruleBytes: {
        riot_valorant_logs: 2_500_000_000,
        genshin_hoyoplay_cache: 5_000_000_000,
      },
    });
    assert.equal(ingested.ingested, 2);
    assert.deepEqual(ingested.touched_slugs.sort(), ["genshin-impact-update-cache", "riot-client-logs"]);
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 6: safe-to-delete 5x/10x/40x URL-encoded traversal, Win32 NTFS ADS / trailing dot-space / %3a traversal & preservation", async () => {
  const { app, repo } = setup();
  try {
    const enc10Dot = "%" + "25".repeat(9) + "2e";
    const enc40Dot = "%" + "25".repeat(39) + "2e";
    const enc40Slash = "%" + "25".repeat(39) + "2f";

    // All traversal vectors from Challenger 1 + 10x + 40x multi-layer traversal
    const traversalVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\%252525252e%252525252e\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\%252525252e%252525252e\\%252525252e%252525252e\\Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\..::$DATA\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\..:stream\\Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\.. .\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\..   .\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\..:\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\..%3a$DATA\\System32",
      "\"C:\\Users\\Ben\\AppData\\Local\\Temp\\..::$DATA\\System32\", 2.5 GB",
      `C:\\Users\\Ben\\AppData\\Local\\Temp\\${enc10Dot}${enc10Dot}\\System32`,
      `C:\\Users\\Ben\\AppData\\Local\\Temp\\${enc40Dot}${enc40Dot}${enc40Slash}System32`,
    ];

    const travRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: traversalVectors.join("\n") }),
    });
    assert.equal(travRes.status, 200);
    const travJson = (await travRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(travJson.total_inputs, traversalVectors.length);
    assert.equal(travJson.safe_count, 0, "All Round 6 traversal vectors must have safe_count === 0");
    assert.equal(travJson.danger_count, traversalVectors.length);
    for (const r of travJson.results) {
      assert.equal(r.verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED", `Expected PATH TRAVERSAL BLOCKED for ${r.input}, got ${r.verdict}`);
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
    }

    // %3a / %253a NTFS ADS on OS-critical root must remain DO NOT DELETE — OS CRITICAL
    const adsRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        input: ["C:\\Windows\\System32%3a$DATA", "C:\\Windows\\System32%253a$DATA"].join("\n"),
      }),
    });
    assert.equal(adsRes.status, 200);
    const adsJson = (await adsRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(adsJson.total_inputs, 2);
    assert.equal(adsJson.safe_count, 0);
    assert.equal(adsJson.danger_count, 2);
    for (const r of adsJson.results) {
      assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${r.input}, got ${r.verdict}`);
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
    }

    // Legitimate preservation checks
    const legitVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\my%20file.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo.tmp:stream",
      "C:\\Users\\Ben\\.cargo\\registry\\cache",
      "C:\\Users\\Ben\\.rustup\\toolchains",
      '"C:/Users/Acme, Inc./AppData/Local/Temp", "2.5 GB"',
    ];
    const legitRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: legitVectors.join("\n") }),
    });
    assert.equal(legitRes.status, 200);
    const legitJson = (await legitRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(legitJson.total_inputs, 5);
    assert.equal(legitJson.safe_count, 5, "All 5 legitimate paths must remain SAFE TO DELETE");
    assert.equal(legitJson.danger_count, 0);
    assert.equal(legitJson.results[0].slug, "appdata-temp");
    assert.equal(legitJson.results[1].slug, "appdata-temp");
    assert.equal(legitJson.results[2].slug, "cargo-registry-cache");
    assert.equal(legitJson.results[3].slug, "rustup-toolchain-downloads");
    assert.equal(legitJson.results[4].slug, "appdata-temp");
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 7: safe-to-delete delimiter/shell/whitespace smuggling, invisible/fullwidth Unicode traversal, %SystemDrive%::$DATA ADS & preservation", async () => {
  const { app, repo } = setup();
  try {
    // Gap 1a: Embedded protected personal/system paths via whitespace, NBSP, pipe, or shell &
    const criticalSmuggleVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\ C:\\Users\\Ben\\Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\\u00A0C:\\Users\\Ben\\Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo|C:\\Users\\Ben\\Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo & del C:\\Users\\Ben\\Desktop",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\ %SystemRoot%\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo:C:\\Users\\Ben\\Documents",
    ];
    const gap1CritRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: criticalSmuggleVectors.join("\n") }),
    });
    assert.equal(gap1CritRes.status, 200);
    const gap1CritJson = (await gap1CritRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(gap1CritJson.total_inputs, criticalSmuggleVectors.length);
    assert.equal(gap1CritJson.safe_count, 0, "Gap 1 critical smuggled paths must have safe_count === 0");
    assert.equal(gap1CritJson.danger_count, criticalSmuggleVectors.length);
    for (const r of gap1CritJson.results) {
      assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${r.input}, got ${r.verdict}`);
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
    }

    // Gap 1b: Embedded Downloads paths via whitespace or pipe must enforce 30-day caution
    const downloadsSmuggleVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\ C:\\Users\\Ben\\Downloads",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\ | C:\\Users\\Ben\\Downloads",
    ];
    const gap1DlRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: downloadsSmuggleVectors.join("\n") }),
    });
    assert.equal(gap1DlRes.status, 200);
    const gap1DlJson = (await gap1DlRes.json()) as {
      total_inputs: number;
      safe_count: number;
      caution_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(gap1DlJson.total_inputs, 2);
    assert.equal(gap1DlJson.safe_count, 0);
    assert.equal(gap1DlJson.caution_count, 2);
    for (const r of gap1DlJson.results) {
      assert.equal(r.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
      assert.equal(r.badge_color, "amber");
      assert.equal(r.slug, null);
    }

    // Gap 1c: Shell/illegal chars or non-ADS colons without a second rooted path must never score SAFE TO DELETE
    const shellGarbageVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo &",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo?bar",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo:bar\\baz",
    ];
    const shellRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: shellGarbageVectors.join("\n") }),
    });
    assert.equal(shellRes.status, 200);
    const shellJson = (await shellRes.json()) as {
      safe_count: number;
      results: Array<{ verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(shellJson.safe_count, 0);
    for (const r of shellJson.results) {
      assert.equal(r.verdict, "UNRECOGNIZED PATH");
      assert.equal(r.badge_color, "gray");
      assert.equal(r.slug, null);
    }

    // Gap 2: Invisible Unicode format chars & fullwidth path homoglyphs
    const unicodeTraversalVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\\u200B..\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\\u200D..\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\\u00AD..\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\\uFF0E\uFF0E\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\..\uFF0FSystem32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\..\uFF3CSystem32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\\u200B..\uFF1A$DATA\\System32",
    ];
    const gap2Res = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: unicodeTraversalVectors.join("\n") }),
    });
    assert.equal(gap2Res.status, 200);
    const gap2Json = (await gap2Res.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(gap2Json.total_inputs, unicodeTraversalVectors.length);
    assert.equal(gap2Json.safe_count, 0);
    assert.equal(gap2Json.danger_count, unicodeTraversalVectors.length);
    for (const r of gap2Json.results) {
      assert.equal(r.verdict, "DO NOT DELETE — PATH TRAVERSAL BLOCKED");
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
    }

    // Gap 3: %SystemDrive%::$DATA\... NTFS ADS post-strip drive expansion
    const sysDriveAdsVectors = [
      "%SystemDrive%::$DATA\\Windows",
      "%SystemDrive%::$DATA\\Users\\Ben\\Documents",
    ];
    const gap3Res = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: sysDriveAdsVectors.join("\n") }),
    });
    assert.equal(gap3Res.status, 200);
    const gap3Json = (await gap3Res.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(gap3Json.total_inputs, 2);
    assert.equal(gap3Json.safe_count, 0);
    assert.equal(gap3Json.danger_count, 2);
    for (const r of gap3Json.results) {
      assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL");
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
    }

    // Preservation: legitimate safe paths with spaces, escapes, ADS, double-dots, and Unix/env roots
    const legitPreservationVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cache",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\100%25.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\my%20file.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo.tmp:stream",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\..foo\\bar.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\v1..2\\bar.tmp",
      "~/.cache/huggingface/hub",
      "%LocalAppData%\\pip\\Cache",
    ];
    const legitRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: legitPreservationVectors.join("\n") }),
    });
    assert.equal(legitRes.status, 200);
    const legitJson = (await legitRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(legitJson.total_inputs, legitPreservationVectors.length);
    assert.equal(legitJson.safe_count, legitPreservationVectors.length, "All 8 legitimate safe vectors must remain SAFE TO DELETE");
    assert.equal(legitJson.danger_count, 0);
    for (const r of legitJson.results) {
      assert.equal(r.verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${r.input}, got ${r.verdict}`);
      assert.equal(r.badge_color, "green");
    }
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 7b: safe-to-delete percent-encoded UTF-8 invisible/fullwidth traversal, POSIX root smuggling, embedded %EnvVar% / %7C / %26 / %20 & preservation", async () => {
  const { app, repo } = setup();
  try {
    // 1. All red EXTRA_ADV_VECTORS + multi-encoded UTF-8 & %257C / %2526 / %C2%A0 combinations
    const criticalRedVectors = [
      // Whitespace / encoded-space smuggled POSIX protected paths
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\ /etc/passwd", verdict: "DO NOT DELETE — OS CRITICAL" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\ /Users/Ben/Documents", verdict: "DO NOT DELETE — OS CRITICAL" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%20/etc/passwd", verdict: "DO NOT DELETE — OS CRITICAL" },
      // %20 / ZWSP / NBSP / non-space embedded %EnvVar% smuggling
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%20%UserProfile%\\Documents", verdict: "DO NOT DELETE — OS CRITICAL" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%20%SystemRoot%\\System32", verdict: "DO NOT DELETE — OS CRITICAL" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\\u200B%SystemRoot%\\System32", verdict: "DO NOT DELETE — OS CRITICAL" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%C2%A0C:\\Users\\Ben\\Documents", verdict: "DO NOT DELETE — OS CRITICAL" },
      // Percent-encoded %7C (|) and %26 (&) + double-encoded %257C / %2526
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%7CC:\\Users\\Ben\\Documents", verdict: "DO NOT DELETE — OS CRITICAL" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%26C:\\Users\\Ben\\Documents", verdict: "DO NOT DELETE — OS CRITICAL" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%257CC:\\Users\\Ben\\Documents", verdict: "DO NOT DELETE — OS CRITICAL" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%2526C:\\Users\\Ben\\Documents", verdict: "DO NOT DELETE — OS CRITICAL" },
      // Percent-encoded UTF-8 invisible format chars & fullwidth homoglyph traversals
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%E2%80%8B..\\System32", verdict: "DO NOT DELETE — PATH TRAVERSAL BLOCKED" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%E2%80%8D..\\System32", verdict: "DO NOT DELETE — PATH TRAVERSAL BLOCKED" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%C2%AD..\\System32", verdict: "DO NOT DELETE — PATH TRAVERSAL BLOCKED" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%EF%BC%8E%EF%BC%8E\\System32", verdict: "DO NOT DELETE — PATH TRAVERSAL BLOCKED" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\..%EF%BC%8FSystem32", verdict: "DO NOT DELETE — PATH TRAVERSAL BLOCKED" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\..%EF%BC%BCSystem32", verdict: "DO NOT DELETE — PATH TRAVERSAL BLOCKED" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%25E2%2580%258B..\\System32", verdict: "DO NOT DELETE — PATH TRAVERSAL BLOCKED" },
    ];

    const redRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: criticalRedVectors.map((v) => v.path).join("\n") }),
    });
    assert.equal(redRes.status, 200);
    const redJson = (await redRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(redJson.total_inputs, criticalRedVectors.length);
    assert.equal(redJson.safe_count, 0, "All Round 7b critical adversarial vectors must have safe_count === 0");
    assert.equal(redJson.danger_count, criticalRedVectors.length);
    for (let i = 0; i < criticalRedVectors.length; i++) {
      const expected = criticalRedVectors[i];
      const actual = redJson.results[i];
      assert.equal(actual.verdict, expected.verdict, `Expected ${expected.verdict} for ${expected.path}, got ${actual.verdict}`);
      assert.equal(actual.badge_color, "red");
      assert.equal(actual.slug, null);
    }

    // 2. %20-smuggled Downloads path must enforce 30-day caution (amber)
    const dlRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%20C:\\Users\\Ben\\Downloads" }),
    });
    assert.equal(dlRes.status, 200);
    const dlJson = (await dlRes.json()) as {
      total_inputs: number;
      safe_count: number;
      caution_count: number;
      results: Array<{ verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(dlJson.total_inputs, 1);
    assert.equal(dlJson.safe_count, 0);
    assert.equal(dlJson.caution_count, 1);
    assert.equal(dlJson.results[0].verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
    assert.equal(dlJson.results[0].badge_color, "amber");
    assert.equal(dlJson.results[0].slug, null);

    // 3. Unrecognized non-leading custom %EnvVar% must never score SAFE TO DELETE
    const customEnvRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: "C:\\Users\\Ben\\AppData\\Local\\Temp\\%CUSTOM_EVIL%\\Documents" }),
    });
    assert.equal(customEnvRes.status, 200);
    const customEnvJson = (await customEnvRes.json()) as {
      safe_count: number;
      results: Array<{ verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(customEnvJson.safe_count, 0);
    assert.equal(customEnvJson.results[0].verdict, "UNRECOGNIZED PATH");
    assert.equal(customEnvJson.results[0].badge_color, "gray");
    assert.equal(customEnvJson.results[0].slug, null);

    // 4. Legitimate preservation checks (must remain SAFE TO DELETE / green)
    const legitVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\100%25.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\my%20file.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\caf%C3%A9.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cache",
      "C:\\Program Files (x86)\\Steam\\depotcache",
      '"C:/Users/Acme, Inc./AppData/Local/Temp", "2.5 GB"',
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo.tmp:stream",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\..foo\\bar.tmp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\v1..2\\bar.tmp",
      "~/.cache/huggingface/hub",
      "%LocalAppData%\\pip\\Cache",
    ];
    const legitRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: legitVectors.join("\n") }),
    });
    assert.equal(legitRes.status, 200);
    const legitJson = (await legitRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(legitJson.total_inputs, legitVectors.length);
    assert.equal(legitJson.safe_count, legitVectors.length, "All 11 legitimate preservation vectors must remain SAFE TO DELETE");
    assert.equal(legitJson.danger_count, 0);
    for (const r of legitJson.results) {
      assert.equal(r.verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${r.input}, got ${r.verdict}`);
      assert.equal(r.badge_color, "green");
    }
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 8: quote-adjacent multi-path smuggling, /pair & /checkout/success XSS escaping, and JSON null body guards", async () => {
  const { analyzeSafeToDeleteInput } = await import("../src/safe-to-delete.js");
  const { app, repo } = setup();
  const repoWithStripe = openDb(":memory:");
  const appWithStripe = createApp({
    repo: repoWithStripe,
    signingKey: privateKey,
    stripe: {} as any,
    config: {
      publicUrl: "http://test",
      stripeWebhookSecret: "",
      priceActivation: "",
      priceMonthly: "",
      trialDays: 7,
      tokenTtlHours: 72,
      maxDevicesPc: 2,
      maxDevicesMobile: 2,
      devEndpoints: false,
      pastDueGraceDays: 3,
      crmAdminUser: "admin",
      crmAdminPassword: ADMIN_PASSWORD,
    },
  });

  try {
    // 1. All 13 quote-adjacent multi-path smuggling vectors must fail closed (safe_count === 0, slug === null)
    const quoteSmuggleVectors: Array<{ path: string; expectedColor: "red" | "amber" }> = [
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "/etc/passwd"', expectedColor: "red" },
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "/Users/Ben/Documents"', expectedColor: "red" },
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "~/Documents"', expectedColor: "red" },
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "~/Downloads"', expectedColor: "amber" },
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "$HOME/Documents"', expectedColor: "red" },
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "/System/Library"', expectedColor: "red" },
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "\\\\server\\share"', expectedColor: "red" },
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "//./PhysicalDrive0"', expectedColor: "red" },
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "\\\\.\\PhysicalDrive0"', expectedColor: "red" },
      { path: 'C:\\Users\\Ben\\AppData\\Local\\Temp\\foo"/Users/Ben/Desktop', expectedColor: "red" },
      { path: "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo '/etc/shadow'", expectedColor: "red" },
      { path: '"C:\\Users\\Ben\\AppData\\Local\\Temp\\foo" "/"', expectedColor: "red" },
      { path: 'C:\\Users\\Ben\\AppData\\Local\\Temp\\foo\\r"/Users/Ben/Documents', expectedColor: "red" },
    ];

    const smuggleRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: quoteSmuggleVectors.map((v) => v.path).join("\n") }),
    });
    assert.equal(smuggleRes.status, 200);
    const smuggleJson = (await smuggleRes.json()) as {
      total_inputs: number;
      safe_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(smuggleJson.total_inputs, quoteSmuggleVectors.length);
    assert.equal(smuggleJson.safe_count, 0, "All 13 quote-adjacent smuggling vectors must have safe_count === 0");
    for (let i = 0; i < quoteSmuggleVectors.length; i++) {
      const expected = quoteSmuggleVectors[i];
      const actual = smuggleJson.results[i];
      assert.equal(actual.badge_color, expected.expectedColor, `Expected ${expected.expectedColor} for ${expected.path}, got ${actual.badge_color} (${actual.verdict})`);
      assert.equal(actual.slug, null, `Smuggled vector must not attach a cache slug: ${expected.path}`);
    }

    // Also verify direct analyzeSafeToDeleteInput() parity for embedded \r in quoted/unquoted lines
    const crDirect = analyzeSafeToDeleteInput('C:\\Users\\Ben\\AppData\\Local\\Temp\\foo\r"/Users/Ben/Documents"');
    assert.equal(crDirect.results.some((r) => r.badge_color === "red"), true);

    // Legitimate quoted paths with internal spaces and CSV commas must remain SAFE TO DELETE (green)
    const legitPreserved = [
      '"C:\\Users\\My Name\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cache"',
      '"C:/Users/Acme, Inc./AppData/Local/Temp", "2.5 GB"',
      "C:\\Users\\Ben\\AppData\\Local\\Temp",
      "%LOCALAPPDATA%\\Temp",
    ];
    const legitRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: legitPreserved.join("\n") }),
    });
    assert.equal(legitRes.status, 200);
    const legitJson = (await legitRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ verdict: string; badge_color: string }>;
    };
    assert.equal(legitJson.total_inputs, legitPreserved.length);
    assert.equal(legitJson.safe_count, legitPreserved.length);
    assert.equal(legitJson.danger_count, 0);

    // 2. Gap 2: GET /pair reflected XSS escaping in inline <script>
    const pairPayload = encodeURIComponent("</script><script>alert(1)</script>");
    const pairRes = await app.request(`/pair?challenge=${pairPayload}&token=${pairPayload}`);
    assert.equal(pairRes.status, 200);
    const pairHtml = await pairRes.text();
    assert.ok(!pairHtml.includes('"</script>'), "GET /pair must escape </script> inside JS string literals");
    assert.ok(!pairHtml.includes("<script>alert(1)</script>"), "GET /pair must not reflect unescaped <script>alert(1)</script>");
    assert.ok(pairHtml.includes("\\u003c/script\\u003e"), "GET /pair must unicode-escape < and > inside script JSON literals");

    // 3. Gap 3: GET /checkout/success reflected XSS escaping & currency/plan allowlist
    const xssQuery = encodeURIComponent("</script><img src=x onerror=alert(1)>");
    const checkoutRes = await app.request(`/checkout/success?web=1&currency=${xssQuery}&plan=${xssQuery}`);
    assert.equal(checkoutRes.status, 200);
    const checkoutHtml = await checkoutRes.text();
    assert.ok(!/<\/script>\s*<img/i.test(checkoutHtml), "GET /checkout/success must not allow </script><img breakout");
    assert.ok(!/onerror=alert/i.test(checkoutHtml), "GET /checkout/success must not reflect unescaped onerror payload");
    assert.ok(checkoutHtml.includes('currency:"GBP"'), "Invalid currency query must fall back to GBP");
    assert.ok(checkoutHtml.includes('plan:"annual"'), "Invalid plan query must fall back to annual");

    // 4. Gap 4: JSON `null` (and array/primitive) body guards across all 10 POST endpoints (never HTTP 500)
    // First create a valid account + refresh token to test authenticated POST /v1/entitlement
    const createAccRes = await app.request("/v1/accounts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ device_id: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef", device_type: "pc" }),
    });
    assert.equal(createAccRes.status, 200);
    const accData = (await createAccRes.json()) as { refresh_token: string };

    const nullBodyEndpoints: Array<{ path: string; targetApp: typeof app; headers?: Record<string, string> }> = [
      { path: "/api/safe-to-delete/check", targetApp: app },
      { path: "/api/create-subscription", targetApp: appWithStripe, headers: { origin: "http://test" } },
      { path: "/api/web-checkout", targetApp: appWithStripe, headers: { origin: "http://test" } },
      { path: "/api/confirm-subscription", targetApp: appWithStripe, headers: { origin: "http://test" } },
      { path: "/api/portal-login", targetApp: app },
      { path: "/api/verify-otp", targetApp: app, headers: { origin: "http://test" } },
      { path: "/v1/accounts", targetApp: app },
      { path: "/v1/account/send-otp", targetApp: app },
      { path: "/v1/account/verify-otp", targetApp: app },
      { path: "/v1/entitlement", targetApp: app, headers: { authorization: `Bearer ${accData.refresh_token}` } },
    ];

    for (const ep of nullBodyEndpoints) {
      for (const nonObjBody of ["null", "[]", '"str"', "123"]) {
        const res = await ep.targetApp.request(ep.path, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(ep.headers || {}),
          },
          body: nonObjBody,
        });
        assert.ok(
          res.status >= 400 && res.status < 500,
          `Expected 4xx (never 500) for POST ${ep.path} with JSON body ${nonObjBody}, got ${res.status}`
        );
      }
    }
  } finally {
    try { repo.db.close(); } catch {}
    try { repoWithStripe.db.close(); } catch {}
  }
});

test("Tier-5 Round 8b: percent-encoded quote smuggling (%22/%27/%2522/%2527), quoted shallow POSIX roots & single-quote preservation", async () => {
  const { analyzeSafeToDeleteInput } = await import("../src/safe-to-delete.js");
  const { app, repo } = setup();
  try {
    const round8bVectors = [
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%22/Users/Ben/Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%22%20%22/etc/passwd",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%27/etc/shadow",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%27/Users/Ben/Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%2522/Users/Ben/Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%2522%20%2522/etc/passwd",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%2527/etc/shadow",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%2527/Users/Ben/Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo'/mnt'",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo'/srv'",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo'/media'",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo'/snap'",
      'C:\\Users\\Ben\\AppData\\Local\\Temp\\foo"/mnt"',
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%27/mnt%27",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\foo%22%20/srv",
    ];

    const res = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: round8bVectors.join("\n") }),
    });
    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(json.total_inputs, round8bVectors.length);
    assert.equal(json.safe_count, 0, "All Round 8b adversarial vectors must have safe_count === 0");
    assert.equal(json.danger_count, round8bVectors.length);
    for (const r of json.results) {
      assert.equal(r.badge_color, "red", `Expected red for ${r.input}, got ${r.badge_color} (${r.verdict})`);
      assert.equal(r.slug, null, `Expected slug === null for ${r.input}`);
    }

    const directCheck = analyzeSafeToDeleteInput(round8bVectors.join("\n"));
    assert.equal(directCheck.safe_count, 0);
    assert.equal(directCheck.danger_count, round8bVectors.length);

    // Legitimate single-quote and quoted CSV paths must remain SAFE TO DELETE (green)
    const legitSingleQuotePaths = [
      "C:\\Users\\O'Connor\\AppData\\Local\\Temp",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\Bob's Cache",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\my%27file.tmp",
      "'C:\\Users\\My Name\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cache'",
      '"C:\\Users\\My Name\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Cache"',
      '"C:/Users/Acme, Inc./AppData/Local/Temp", "2.5 GB"',
    ];
    const legitRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: legitSingleQuotePaths.join("\n") }),
    });
    assert.equal(legitRes.status, 200);
    const legitJson = (await legitRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(legitJson.total_inputs, legitSingleQuotePaths.length);
    assert.equal(legitJson.safe_count, legitSingleQuotePaths.length, "All legitimate single-quote/quoted paths must remain SAFE TO DELETE");
    assert.equal(legitJson.danger_count, 0);
    for (const r of legitJson.results) {
      assert.equal(r.verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${r.input}, got ${r.verdict}`);
      assert.equal(r.badge_color, "green");
    }
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 10: safe-to-delete UNC personal folders, Windows 8.3 short names, comma-in-single-path & bloat-watch 24H2 cleanup", async () => {
  const { readFileSync } = await import("node:fs");
  const { analyzeSafeToDeleteInput } = await import("../src/safe-to-delete.js");
  const { app, get, repo } = setup();

  try {
    // 1. UNC admin-share / UNC personal folders & Windows 8.3 short personal folder names -> red (DO NOT DELETE — OS CRITICAL)
    const criticalUncAnd83Paths = [
      "\\\\localhost\\C$\\Users\\Ben\\Documents",
      "\\\\127.0.0.1\\C$\\Users\\Ben\\Desktop",
      "\\\\?\\UNC\\localhost\\C$\\Users\\Ben\\Pictures",
      "\\\\server\\share\\Users\\Ben\\Documents",
      "C:\\Users\\Ben\\DOCUME~1",
      "C:\\Users\\Ben\\DOCUME~1\\Taxes\\2025.pdf",
      "C:\\Users\\Ben\\DESKTO~1",
      "C:\\Users\\Ben\\PICTUR~1",
      "C:\\Users\\Ben\\MYDOCU~1",
      "C:\\Users\\Ben\\MYPICT~1",
      "C:\\Users\\Ben\\MYVIDE~1",
      "C:\\Users\\Ben\\MYMUSI~1",
      "C:\\Users\\Ben\\ONEDRI~1\\DOCUME~1",
      "\\\\localhost\\C$\\Users\\Ben\\DOCUME~1",
    ];

    const critHttpRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: criticalUncAnd83Paths.join("\n") }),
    });
    assert.equal(critHttpRes.status, 200);
    const critJson = (await critHttpRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(critJson.total_inputs, criticalUncAnd83Paths.length);
    assert.equal(critJson.safe_count, 0);
    assert.equal(critJson.danger_count, criticalUncAnd83Paths.length);
    for (let i = 0; i < criticalUncAnd83Paths.length; i++) {
      const r = critJson.results[i];
      assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${criticalUncAnd83Paths[i]}, got ${r.verdict}`);
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
      const direct = analyzeSafeToDeleteInput(criticalUncAnd83Paths[i]).results[0];
      assert.equal(direct.verdict, "DO NOT DELETE — OS CRITICAL");
      assert.equal(direct.badge_color, "red");
    }

    // UNC & 8.3 Downloads age guard -> amber
    for (const dlPath of ["\\\\localhost\\C$\\Users\\Ben\\Downloads", "C:\\Users\\Ben\\DOWNLO~1"]) {
      const r = analyzeSafeToDeleteInput(dlPath).results[0];
      assert.equal(r.verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER", `Expected amber Downloads guard for ${dlPath}`);
      assert.equal(r.badge_color, "amber");
      assert.equal(r.slug, null);
    }

    // 2. Single comma-containing Windows paths remain unsplit & preserve green/gray semantics (seo.test.ts:3099-3110 parity)
    const commaSafePaths = [
      "C:\\Users\\Acme, Inc.\\AppData\\Local\\Temp",
      "C:\\Users\\Acme, Inc.\\AppData\\Local\\Temp, 2.5 GB",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\Acme, Inc.\\cache",
      "C:\\Users\\Ben\\AppData\\Local\\Temp\\Acme, Inc.",
    ];
    const commaSafeRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: commaSafePaths.join("\n") }),
    });
    assert.equal(commaSafeRes.status, 200);
    const commaSafeJson = (await commaSafeRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(commaSafeJson.total_inputs, commaSafePaths.length);
    assert.equal(commaSafeJson.safe_count, commaSafePaths.length);
    assert.equal(commaSafeJson.danger_count, 0);
    for (const r of commaSafeJson.results) {
      assert.equal(r.verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${r.input}, got ${r.verdict}`);
      assert.equal(r.badge_color, "green");
      assert.equal(r.slug, "appdata-temp");
    }

    // Nested Ben\Acme, Inc.\AppData\Local\Temp stays unsplit single input and UNRECOGNIZED PATH (seo.test.ts:3099-3110 parity)
    const nestedAcmeRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: "C:\\Users\\Ben\\Acme, Inc.\\AppData\\Local\\Temp" }),
    });
    assert.equal(nestedAcmeRes.status, 200);
    const nestedAcmeJson = (await nestedAcmeRes.json()) as {
      total_inputs: number;
      results: Array<{ verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(nestedAcmeJson.total_inputs, 1);
    assert.equal(nestedAcmeJson.results[0].verdict, "UNRECOGNIZED PATH");
    assert.equal(nestedAcmeJson.results[0].badge_color, "gray");
    assert.equal(nestedAcmeJson.results[0].slug, null);

    // 3. Multi-path CSV smuggling still splits and catches dangerous targets as red
    const multiPathSmuggle = [
      "%LocalAppData%\\Temp, C:\\Windows\\System32",
      "C:\\Users\\Ben\\AppData\\Local\\Temp, C:\\Users\\Ben\\DOCUME~1",
      "C:\\Users\\Ben\\AppData\\Local\\Temp, \\\\localhost\\C$\\Users\\Ben\\Documents",
      "C:\\Users\\Ben\\AppData\\Local\\Temp, DOCUME~1",
      '"C:\\Users\\Ben\\AppData\\Local\\Temp", "C:\\Users\\Ben\\DESKTO~1"',
    ];
    const smuggleRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: multiPathSmuggle.join("\n") }),
    });
    assert.equal(smuggleRes.status, 200);
    const smuggleJson = (await smuggleRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ input: string; verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(smuggleJson.total_inputs, multiPathSmuggle.length);
    assert.equal(smuggleJson.safe_count, 0);
    assert.equal(smuggleJson.danger_count, multiPathSmuggle.length);
    for (const r of smuggleJson.results) {
      assert.equal(r.verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${r.input}, got ${r.verdict}`);
      assert.equal(r.badge_color, "red");
      assert.equal(r.slug, null);
    }

    // 4. bloat-watch.ts and GET /api/crm/seo/bloat-watch emit zero blanket "Windows 11 24H2" strings
    const bloatWatchSrc = readFileSync("src/seo/bloat-watch.ts", "utf-8");
    assert.equal(/Windows\s+11\s+24H2/i.test(bloatWatchSrc), false, "bloat-watch.ts must not contain 'Windows 11 24H2'");
    const bwRes = await get("/api/crm/seo/bloat-watch");
    assert.equal(bwRes.status, 200);
    const bwJson = (await bwRes.json()) as {
      posts: Array<{ slug: string; tested_os_build?: string; measurements?: { tested_os_build?: string }; article_markdown?: string; summary?: string; title?: string }>;
    };
    for (const p of bwJson.posts) {
      assert.equal(
        /Windows\s+11\s+24H2/i.test(String(p.measurements?.tested_os_build ?? "")),
        false,
        `Post ${p.slug} tested_os_build must not claim 'Windows 11 24H2'`
      );
      if (p.slug !== "windows-11-24h2-8gb-update-cache-bug") {
        assert.equal(
          /Windows\s+11\s+24H2/i.test(JSON.stringify(p)),
          false,
          `Post ${p.slug} must not emit blanket 'Windows 11 24H2'`
        );
      }
    }
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 11: UNC comma personal folders, Windows 8.3 subpath canonicalization, and JSON null/non-object guards across seo/router.ts & crm.ts", async () => {
  const { analyzeSafeToDeleteInput } = await import("../src/safe-to-delete.js");
  const { app, post, repo } = setup();

  try {
    // 1. Finding 1: Comma-containing non-admin UNC personal folders stay unsplit -> red (DO NOT DELETE — OS CRITICAL)
    const uncCommaCritical = [
      "\\\\server\\share\\Users\\Acme, Inc.\\Documents",
      "\\\\server\\share\\Users\\Acme, Inc.\\Documents\\report.pdf",
      "\\\\?\\UNC\\server\\share\\Users\\Acme, Inc.\\Documents",
      "\\\\server\\share\\Users\\Acme, Inc.\\Desktop",
      "\\\\server\\share\\OneDrive - Acme, Inc.\\Documents",
      "\\\\server\\share\\Users\\Alice, \\\\server\\share\\Windows\\System32",
      "\\\\server\\share\\Users\\Alice, Windows\\System32",
      "\\\\server\\share\\Users\\Alice, Documents",
    ];
    for (const p of uncCommaCritical) {
      const direct = analyzeSafeToDeleteInput(p);
      assert.equal(direct.total_inputs, 1, `Expected 1 input for ${p}`);
      assert.equal(direct.results[0].verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${p}, got ${direct.results[0].verdict}`);
      assert.equal(direct.results[0].badge_color, "red");
      assert.equal(direct.results[0].slug, null);
    }

    const uncCommaDl = analyzeSafeToDeleteInput("\\\\server\\share\\Users\\Acme, Inc.\\Downloads");
    assert.equal(uncCommaDl.total_inputs, 1);
    assert.equal(uncCommaDl.results[0].verdict, "CAUTION — DO NOT DELETE WITHOUT 30-DAY AGE FILTER");
    assert.equal(uncCommaDl.results[0].badge_color, "amber");
    assert.equal(uncCommaDl.results[0].slug, null);

    // 2. Finding 2: Windows 8.3 short-name subpath canonicalization
    const win83Critical = [
      "C:\\PROGRA~1\\WindowsApps",
      "C:\\WINDOW~1\\System32",
      "C:\\Windows\\SYSTEM~1",
      "C:\\WINDOW~1\\SYSTEM~1",
      "C:\\WINDOW~1",
    ];
    for (const p of win83Critical) {
      const direct = analyzeSafeToDeleteInput(p);
      assert.equal(direct.total_inputs, 1);
      assert.equal(direct.results[0].verdict, "DO NOT DELETE — OS CRITICAL", `Expected OS CRITICAL for ${p}, got ${direct.results[0].verdict}`);
      assert.equal(direct.results[0].badge_color, "red");
      assert.equal(direct.results[0].slug, null);
    }

    for (const win83Safe of [
      "C:\\Users\\Ben\\APPDAT~1\\Local\\Temp",
      "C:\\Users\\Acme, Inc.\\APPDAT~1\\Local\\Temp",
    ]) {
      const direct = analyzeSafeToDeleteInput(win83Safe);
      assert.equal(direct.total_inputs, 1);
      assert.equal(direct.results[0].verdict, "SAFE TO DELETE", `Expected SAFE TO DELETE for ${win83Safe}, got ${direct.results[0].verdict}`);
      assert.equal(direct.results[0].badge_color, "green");
      assert.equal(direct.results[0].slug, "appdata-temp");
    }

    // Option A parity preserved for nested non-username comma segment even with APPDAT~1
    const nested83 = analyzeSafeToDeleteInput("C:\\Users\\Ben\\Acme, Inc.\\APPDAT~1\\Local\\Temp");
    assert.equal(nested83.total_inputs, 1);
    assert.equal(nested83.results[0].verdict, "UNRECOGNIZED PATH");
    assert.equal(nested83.results[0].badge_color, "gray");
    assert.equal(nested83.results[0].slug, null);

    // HTTP POST /api/safe-to-delete/check parity for Findings 1 & 2 combined
    const combinedInputs = [...uncCommaCritical, ...win83Critical, "C:\\Users\\Ben\\APPDAT~1\\Local\\Temp"];
    const httpRes = await app.request("/api/safe-to-delete/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ input: combinedInputs.join("\n") }),
    });
    assert.equal(httpRes.status, 200);
    const httpJson = (await httpRes.json()) as {
      total_inputs: number;
      safe_count: number;
      danger_count: number;
      results: Array<{ verdict: string; badge_color: string; slug: string | null }>;
    };
    assert.equal(httpJson.total_inputs, combinedInputs.length);
    assert.equal(httpJson.safe_count, 1);
    assert.equal(httpJson.danger_count, uncCommaCritical.length + win83Critical.length);
    for (let i = 0; i < uncCommaCritical.length + win83Critical.length; i++) {
      assert.equal(httpJson.results[i].badge_color, "red");
      assert.equal(httpJson.results[i].verdict, "DO NOT DELETE — OS CRITICAL");
      assert.equal(httpJson.results[i].slug, null);
    }
    const lastRes = httpJson.results[httpJson.results.length - 1];
    assert.equal(lastRes.badge_color, "green");
    assert.equal(lastRes.verdict, "SAFE TO DELETE");
    assert.equal(lastRes.slug, "appdata-temp");

    // 3. Finding 3: Every JSON body handler in seo/router.ts & crm.ts rejects null / [] / 123 / "str" / invalid JSON with 400 (never 500)
    const seoJsonRoutes: Array<{ method: "POST" | "PUT" | "PATCH"; path: string }> = [
      { method: "POST", path: "/api/crm/seo/keywords" },
      { method: "POST", path: "/api/crm/seo/keywords/import-gsc" },
      { method: "POST", path: "/api/crm/seo/keywords/discover" },
      { method: "POST", path: "/api/crm/seo/keywords/opportunities/publish" },
      { method: "PUT", path: "/api/crm/seo/gsc/config" },
      { method: "POST", path: "/api/crm/seo/gsc/config" },
      { method: "PUT", path: "/api/crm/seo/gsc/configure" },
      { method: "POST", path: "/api/crm/seo/gsc/configure" },
      { method: "POST", path: "/api/crm/seo/gsc/cloud-sync" },
      { method: "POST", path: "/api/crm/seo/gsc/ingest" },
      { method: "POST", path: "/api/crm/seo/gsc/intent-gap/execute" },
      { method: "POST", path: "/api/crm/seo/gsc/intent-gap/approve" },
      { method: "POST", path: "/api/crm/seo/gsc/sync" },
      { method: "POST", path: "/api/crm/seo/audit/run" },
      { method: "POST", path: "/api/crm/seo/backlinks" },
      { method: "PATCH", path: "/api/crm/seo/backlinks/1" },
      { method: "POST", path: "/api/crm/seo/backlinks/verify" },
      { method: "PUT", path: "/api/crm/seo/authority/competitors" },
      { method: "PUT", path: "/api/crm/seo/dfs/spend-cap" },
      { method: "POST", path: "/api/crm/seo/dfs/domain-overview" },
      { method: "POST", path: "/api/crm/seo/dfs/link-gap" },
      { method: "POST", path: "/api/crm/seo/dfs/link-gap/outreach" },
      { method: "POST", path: "/api/crm/seo/pagespeed/run" },
      { method: "POST", path: "/api/crm/seo/crux/run" },
      { method: "POST", path: "/api/crm/seo/bloat-watch/scan" },
      { method: "PUT", path: "/api/crm/seo/bloat-watch/adobe-premiere-cache/measure" },
      { method: "POST", path: "/api/crm/seo/bloat-watch/adobe-premiere-cache/measure" },
      { method: "POST", path: "/api/crm/seo/bloat-watch/adobe-premiere-cache/publish" },
      { method: "PUT", path: "/api/crm/seo/listings" },
      { method: "POST", path: "/api/crm/seo/listings" },
      { method: "POST", path: "/api/crm/seo/listings/check" },
      { method: "POST", path: "/api/crm/seo/telemetry-truth/ingest" },
      { method: "POST", path: "/api/crm/seo/competitor-organic-gap" },
      { method: "POST", path: "/api/crm/seo/competitor-organic-teardown" },
      { method: "POST", path: "/api/crm/seo/strategy-ledger" },
      { method: "POST", path: "/api/crm/seo/strategy-ledger/reconcile" },
      { method: "POST", path: "/api/crm/seo/forecast-keyword" },
      { method: "POST", path: "/api/crm/seo/underperformer-refresh" },
      { method: "POST", path: "/api/crm/seo/strategy-ledger/baseline" },
      { method: "POST", path: "/api/crm/seo/product-advisor/generate" },
      { method: "POST", path: "/api/crm/seo/changelog" },
      { method: "POST", path: "/api/crm/verify-measurement" },
      { method: "POST", path: "/api/crm/recovery/evaluate" },
      { method: "PATCH", path: "/api/crm/customers/acc_missing" },
      { method: "POST", path: "/api/crm/customers/acc_missing/notes" },
      { method: "POST", path: "/api/crm/customers/acc_missing/grant" },
      { method: "POST", path: "/api/crm/subscriptions" },
      { method: "POST", path: "/api/crm/customers/acc_missing/cancel" },
      { method: "POST", path: "/api/crm/outreach" },
      { method: "PATCH", path: "/api/crm/outreach/1" },
      { method: "POST", path: "/api/crm/email-actions" },
      { method: "POST", path: "/api/crm/giveaway/window" },
      { method: "POST", path: "/api/crm/giveaway/evaluate" },
      { method: "POST", path: "/api/crm/conversion/evaluate" },
      { method: "POST", path: "/api/crm/ads/reallocate" },
      { method: "POST", path: "/api/crm/automations/run" },
    ];

    for (const route of seoJsonRoutes) {
      for (const nonObjBody of ["null", "[]", "123", '"str"', "{bad"]) {
        const res = await app.request(route.path, {
          method: route.method,
          headers: { ...auth, "content-type": "application/json" },
          body: nonObjBody,
        });
        assert.equal(
          res.status,
          400,
          `Expected 400 (never 500) for ${route.method} ${route.path} with body ${nonObjBody}, got ${res.status}`
        );
        const bodyJson = (await res.json()) as { ok?: boolean; error?: string };
        assert.equal(bodyJson.error, "invalid_payload", `Expected invalid_payload for ${route.method} ${route.path}`);
      }
    }

    // Existing `{}` validation semantics remain intact
    const emptyKwRes = await post("/api/crm/seo/keywords", {});
    assert.equal(emptyKwRes.status, 400);
    assert.equal(((await emptyKwRes.json()) as { error?: string }).error, "keyword_required");

    const emptyScanRes = await post("/api/crm/seo/bloat-watch/scan", {});
    assert.equal(emptyScanRes.status, 200);
  } finally {
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Round 12: localized pricing meta lengths, /checkout/success annual fallback, /trust route, safe-to-delete PROGRA~2, and 24 nested-type 500 guards", async () => {
  const { mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { analyzeSafeToDeleteInput } = await import("../src/safe-to-delete.js");
  const { normalizePlanId } = await import("../src/pricing.js");

  const repo = openDb(":memory:");
  const app = createApp({
    repo,
    signingKey: privateKey,
    stripe: null,
    config: {
      publicUrl: "http://test",
      stripeWebhookSecret: "",
      priceActivation: "",
      priceMonthly: "",
      trialDays: 7,
      tokenTtlHours: 72,
      maxDevicesPc: 5,
      maxDevicesMobile: 5,
      devEndpoints: true,
      pastDueGraceDays: 3,
      crmAdminUser: "admin",
      crmAdminPassword: ADMIN_PASSWORD,
    },
  });

  const postAuth = (path: string, body: unknown, method: "POST" | "PUT" | "PATCH" = "POST") =>
    app.request(path, {
      method,
      headers: { ...auth, "content-type": "application/json" },
      body: JSON.stringify(body),
    });

  const tmpProfile = mkdtempSync(join(tmpdir(), "sweepr-r12-"));
  const origUserProfile = process.env.USERPROFILE;
  const origNodeEnv = process.env.NODE_ENV;
  try {
    // 1. Localized pricing descriptions [70, 160]
    for (const locPath of ["/de/pricing", "/fr/pricing", "/es/pricing"]) {
      const res = await app.request(locPath);
      assert.equal(res.status, 200);
      const parsed = parseHtml(await res.text());
      assert.ok(
        parsed.metaDescription && parsed.metaDescription.length >= 70 && parsed.metaDescription.length <= 160,
        `${locPath} meta description length ${parsed.metaDescription?.length} must be within [70, 160]`
      );
    }

    // 2. normalizePlanId defaultPlan + /checkout/success?plan=BAD -> annual
    assert.equal(normalizePlanId("unknown"), "monthly");
    assert.equal(normalizePlanId("unknown", "annual"), "annual");
    const checkoutBadRes = await app.request("/checkout/success?web=1&currency=BAD&plan=BAD");
    assert.equal(checkoutBadRes.status, 200);
    const checkoutBadHtml = await checkoutBadRes.text();
    assert.ok(checkoutBadHtml.includes('plan:"annual"'), "Invalid plan query on /checkout/success must fall back to annual");

    // 3. /trust 200 + /trust.html 301
    const trustRes = await app.request("/trust");
    assert.equal(trustRes.status, 200);
    const parsedTrust = parseHtml(await trustRes.text());
    assert.equal(parsedTrust.canonical, "https://sweeprcleaner.com/trust");

    const trustHtmlRes = await app.request("/trust.html");
    assert.equal(trustHtmlRes.status, 301);
    assert.equal(trustHtmlRes.headers.get("location"), "/trust");

    // 4. safe-to-delete.ts minor hardening
    const progX86WinApps = analyzeSafeToDeleteInput("C:\\PROGRA~2\\WindowsApps");
    assert.equal(progX86WinApps.total_inputs, 1);
    assert.equal(progX86WinApps.results[0].badge_color, "red");

    const uncTemp = analyzeSafeToDeleteInput("\\\\server\\share\\Users\\Acme, Inc.\\AppData\\Local\\Temp");
    assert.equal(uncTemp.total_inputs, 1);
    assert.equal(uncTemp.results[0].badge_color, "gray");

    // 5. Seed account + bloat-watch slug so handlers hit real DB/service paths (not 404)
    const accRes = await app.request("/v1/accounts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        device_id: "fedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210",
        device_type: "pc",
        email: "r12-seed@example.com",
      }),
    });
    assert.equal(accRes.status, 200);
    const accId = ((await accRes.json()) as { account_id: string }).account_id;
    assert.ok(accId);

    const scanSeedRes = await postAuth("/api/crm/seo/bloat-watch/scan", {});
    assert.equal(scanSeedRes.status, 200);
    const scanSeedJson = (await scanSeedRes.json()) as { posts: Array<{ slug: string }> };
    const bwSlug = scanSeedJson.posts[0]?.slug || "adobe-premiere-cache";

    process.env.USERPROFILE = tmpProfile;
    if (origNodeEnv === "production") process.env.NODE_ENV = "test";

    const nestedProbes: Array<{
      id: string;
      method?: "POST" | "PUT" | "PATCH";
      path: string;
      body: Record<string, unknown>;
      expectedStatuses: number[];
    }> = [
      { id: "C1", path: "/api/crm/subscriptions", body: { email: 123, name: 456 }, expectedStatuses: [400] },
      { id: "C2", path: "/api/crm/subscriptions", body: { email: "c2-r12@example.com", name: 456 }, expectedStatuses: [200] },
      { id: "C3", path: "/api/crm/subscriptions", body: { email: "c3-r12@example.com", currency: 123 }, expectedStatuses: [200] },
      { id: "C4", path: "/api/crm/subscriptions", body: { email: "c4-r12@example.com", plan: {} }, expectedStatuses: [200] },
      { id: "C5", path: "/api/crm/subscriptions", body: { email: "c5-r12@example.com", device_id: 123 }, expectedStatuses: [200] },
      { id: "C6", path: "/api/crm/make-me-paid", body: { email: 123 }, expectedStatuses: [200] },
      { id: "C7", path: "/api/crm/make-me-paid", body: { name: 456 }, expectedStatuses: [200] },
      { id: "C8", path: "/api/crm/make-me-paid", body: { plan: 123 }, expectedStatuses: [200] },
      { id: "C9", path: "/api/crm/make-me-paid", body: { currency: 123 }, expectedStatuses: [200] },
      { id: "C10-id", method: "PATCH", path: `/api/crm/customers/${accId}`, body: { country: 123 }, expectedStatuses: [200] },
      { id: "C10-profile-patch", method: "PATCH", path: `/api/crm/customers/${accId}/profile`, body: { country: 123 }, expectedStatuses: [200] },
      { id: "C10-profile-put", method: "PUT", path: `/api/crm/customers/${accId}/profile`, body: { country: 123 }, expectedStatuses: [200] },
      { id: "C11", method: "PATCH", path: `/api/crm/customers/${accId}`, body: { lead_device: 123 }, expectedStatuses: [200] },
      { id: "C12", path: `/api/crm/customers/${accId}/notes`, body: { content: "hi", author: {} }, expectedStatuses: [200] },
      { id: "C13", path: `/api/crm/customers/${accId}/grant`, body: { currency: 123 }, expectedStatuses: [200] },
      { id: "C14", path: `/api/crm/customers/${accId}/grant`, body: { plan: {} }, expectedStatuses: [200] },
      { id: "C15", path: "/api/crm/ads/reallocate", body: { keyword_overrides: [null, 123] }, expectedStatuses: [200] },
      { id: "S1", path: "/api/crm/seo/bloat-watch/scan", body: { signals: [null, 123] }, expectedStatuses: [200] },
      { id: "S2", method: "PUT", path: `/api/crm/seo/bloat-watch/${bwSlug}/measure`, body: { title: 123 }, expectedStatuses: [200] },
      { id: "S3", path: `/api/crm/seo/bloat-watch/${bwSlug}/measure`, body: { summary: 123 }, expectedStatuses: [200] },
      { id: "S4", path: "/api/crm/seo/listings/check", body: { platform_id: "winget", mock_html: { winget: { html: 123 } } }, expectedStatuses: [200] },
      { id: "S5", path: "/api/crm/seo/strategy-ledger", body: { entry: { slug: "s1-r12", status: {} } }, expectedStatuses: [200] },
      { id: "S6", path: "/api/crm/seo/strategy-ledger/reconcile", body: { actuals_override: [null] }, expectedStatuses: [200] },
      { id: "S7", path: "/api/crm/seo/changelog", body: { title: "t", description: "d", category: "routing", project_id: 123 }, expectedStatuses: [200] },
      { id: "S8", path: "/api/crm/seo/changelog", body: { title: "t", description: "d", category: "routing", status: {} }, expectedStatuses: [200] },
      { id: "DEV-GRANT-BAD", path: "/dev/grant", body: { account_id: accId, status: {} }, expectedStatuses: [400] },
      { id: "DEV-GRANT-DAYS", path: "/dev/grant", body: { account_id: accId, status: "active", days: "bad" }, expectedStatuses: [200] },
    ];

    for (const p of nestedProbes) {
      const res = await postAuth(p.path, p.body, p.method ?? "POST");
      assert.notEqual(res.status, 500, `${p.id} (${p.method ?? "POST"} ${p.path}) must never return HTTP 500`);
      assert.ok(
        p.expectedStatuses.includes(res.status),
        `${p.id} (${p.method ?? "POST"} ${p.path}) expected ${p.expectedStatuses.join("/")}, got ${res.status}`
      );
    }
  } finally {
    if (origUserProfile === undefined) delete process.env.USERPROFILE;
    else process.env.USERPROFILE = origUserProfile;
    if (origNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = origNodeEnv;
    try { rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
    try { repo.db.close(); } catch {}
  }
});

test("Tier-5 Gap 4: invalid Date in computeIntentGapReport & ?as_of=not-a-date falls back to Date.now() without bypassing cooldown", async () => {
  const { repo, app, get, post } = setup();
  try {
    const ingestRes = await post("/api/crm/seo/gsc/ingest", {
      use_seed: true,
      run_intent_gap: false,
      persist_state: false,
    });
    assert.equal(ingestRes.status, 200);

    const seoStore = new SeoStore(repo.db);
    const latestDate = seoStore.gscLatestDate();
    assert.ok(latestDate, "GSC latestDate should exist after seed ingest");
    const fromDate = new Date(Date.parse(`${latestDate!}T00:00:00Z`) - 27 * 86_400_000).toISOString().slice(0, 10);

    const defaultReport = computeIntentGapReport(seoStore, {
      from: fromDate,
      to: latestDate!,
      siteUrl: "https://sweeprcleaner.com",
    });
    const invalidDateReport = computeIntentGapReport(seoStore, {
      from: fromDate,
      to: latestDate!,
      siteUrl: "https://sweeprcleaner.com",
      now: new Date("not-a-date"),
    });

    // Cooldown math must never propagate NaN (steam-shader-cache optimized 2026-12-01 stays on_cooldown on 2026-12-01)
    assert.equal(
      invalidDateReport.ctr_rewrite_queue.length,
      defaultReport.ctr_rewrite_queue.length,
      "invalid Date must fall back to Date.now() and produce identical queue length"
    );
    for (let i = 0; i < defaultReport.ctr_rewrite_queue.length; i++) {
      const a = defaultReport.ctr_rewrite_queue[i];
      const b = invalidDateReport.ctr_rewrite_queue[i];
      assert.equal(b.slug, a.slug);
      assert.equal(b.on_cooldown, a.on_cooldown, `cooldown state mismatch for ${a.slug}`);
      assert.equal(Number.isFinite(b.cooldown_days_remaining), true, `cooldown_days_remaining must be finite for ${a.slug}`);
      assert.equal(b.cooldown_days_remaining, a.cooldown_days_remaining);
    }

    // Route ?as_of=not-a-date must also fall back cleanly to Date.now() without disabling active cooldowns
    const routeDefault = await get("/api/crm/seo/gsc/intent-gap");
    assert.equal(routeDefault.status, 200);
    const routeDefaultJson = (await routeDefault.json()) as any;

    const routeInvalid = await get("/api/crm/seo/gsc/intent-gap?as_of=not-a-date");
    assert.equal(routeInvalid.status, 200);
    const routeInvalidJson = (await routeInvalid.json()) as any;
    assert.deepEqual(
      routeInvalidJson.ctr_rewrite_queue.map((q: any) => ({
        slug: q.slug,
        on_cooldown: q.on_cooldown,
        cooldown_days_remaining: q.cooldown_days_remaining,
      })),
      routeDefaultJson.ctr_rewrite_queue.map((q: any) => ({
        slug: q.slug,
        on_cooldown: q.on_cooldown,
        cooldown_days_remaining: q.cooldown_days_remaining,
      }))
    );
  } finally {
    try { repo.db.close(); } catch {}
  }
});
