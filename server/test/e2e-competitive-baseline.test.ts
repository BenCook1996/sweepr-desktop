import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), ".."));

import { openDb } from "../src/db.js";
import { createApp } from "../src/app.js";
import {
  PRICING_BY_CURRENCY,
  formatCurrencyAmount,
  getPricingForCountryOrCurrency,
} from "../src/pricing.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, "../..");
const SERVER_PUBLIC = resolve(ROOT_DIR, "server/public");

const { privateKey } = generateKeyPairSync("ed25519");

function createMockStripe() {
  const capturedSessions: any[] = [];
  const stripe: any = {
    customers: {
      list: async () => ({ data: [] }),
      create: async (params: any) => ({ id: "cus_bl_1", ...params }),
      update: async (id: string, params: any) => ({ id, ...params }),
    },
    coupons: {
      retrieve: async (id: string) => ({ id, valid: true }),
      create: async (params: any) => ({ id: params.id || "coup_bl" }),
    },
    products: {
      list: async () => ({ data: [{ id: "prod_bl_main", name: "SWEEPR Cleaner Pro", active: true }] }),
      create: async (params: any) => ({ id: "prod_bl_created", ...params }),
    },
    subscriptions: {
      retrieve: async (id: string) => ({
        id,
        status: "active",
        items: {
          data: [
            {
              id: "si_bl_1",
              price: { currency: "gbp", recurring: { interval: "year", interval_count: 1 } },
            },
          ],
        },
      }),
      update: async (id: string) => ({ id, status: "active" }),
      cancel: async (id: string) => ({ id, status: "canceled" }),
    },
    checkout: {
      sessions: {
        create: async (params: any) => {
          capturedSessions.push(params);
          return {
            id: `cs_bl_${capturedSessions.length}`,
            url: `https://checkout.stripe.test/bl/${capturedSessions.length}`,
          };
        },
      },
    },
  };
  return { stripe, capturedSessions };
}

function sha256Upper(filePath: string): string {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex").toUpperCase();
}

describe("Competitive Baseline Regression Suite (Tiers 1–4)", () => {
  let repo!: ReturnType<typeof openDb>;
  let app!: ReturnType<typeof createApp>;

  before(() => {
    const { stripe } = createMockStripe();
    repo = openDb(":memory:");
    app = createApp({
      repo,
      signingKey: privateKey,
      stripe,
      config: {
        publicUrl: "https://sweeprcleaner.com",
        stripeWebhookSecret: "",
        priceActivation: "",
        priceMonthly: "",
        trialDays: 7,
        tokenTtlHours: 72,
        maxDevicesPc: 5,
        maxDevicesMobile: 5,
        devEndpoints: false,
        pastDueGraceDays: 3,
        sessionSecret: "baseline-test-session-secret",
        crmAdminUser: "admin",
        crmAdminPassword: "baseline-admin-password",
      },
    });
  });

  after(() => {
    try {
      repo.db.close();
    } catch {}
  });

  describe("Tier 1: Feature Coverage [BASELINE]", () => {
    it("TC-BL-T1-01 [BASELINE] #3: 30-currency catalog defines positive integer minor units for monthly, sixMonth, and annual", () => {
      const currencies = Object.keys(PRICING_BY_CURRENCY);
      assert.equal(currencies.length, 30, `Expected 30 currencies in PRICING_BY_CURRENCY, got ${currencies.length}`);

      for (const code of currencies) {
        const tier = PRICING_BY_CURRENCY[code];
        assert.ok(Number.isInteger(tier.monthlyAmount) && tier.monthlyAmount > 0, `${code} monthlyAmount invalid`);
        assert.ok(Number.isInteger(tier.sixMonthAmount) && tier.sixMonthAmount > 0, `${code} sixMonthAmount invalid`);
        assert.ok(Number.isInteger(tier.annualAmount) && tier.annualAmount > 0, `${code} annualAmount invalid`);
        assert.ok(Number.isInteger(tier.introMonthlyAmount) && tier.introMonthlyAmount > 0, `${code} introMonthlyAmount invalid`);
        assert.ok(tier.annualAmount < tier.monthlyAmount * 12, `${code} annual should save vs 12x monthly`);
        assert.ok(tier.sixMonthAmount < tier.monthlyAmount * 6, `${code} sixMonth should save vs 6x monthly`);
      }
    });

    it("TC-BL-T1-02 [BASELINE] #3: /api/pricing & /api/checkout-config resolve GBP default and localized overrides", async () => {
      const resDefault = await app.request("/api/pricing");
      assert.equal(resDefault.status, 200);
      const bodyDefault: any = await resDefault.json();
      assert.equal(bodyDefault.currency, "gbp");
      assert.equal(bodyDefault.annualAmount, PRICING_BY_CURRENCY.gbp.annualAmount);

      for (const [country, expectedCurrency] of [
        ["US", "usd"],
        ["DE", "eur"],
        ["JP", "jpy"],
        ["SE", "sek"],
      ] as const) {
        const res = await app.request(`/api/checkout-config?country=${country}`);
        assert.equal(res.status, 200);
        const cfg: any = await res.json();
        assert.equal(cfg.currency, expectedCurrency);
        assert.ok(cfg.plans?.annual?.amountPence > 0);
        assert.ok(cfg.plans?.six_month?.amountPence > 0);
        assert.ok(cfg.plans?.monthly?.amountPence > 0);
      }
    });

    it("TC-BL-T1-03 [BASELINE] #3: /pricing, /order, /refund, /terms return 200 and ActivateModal baseline consistency holds", async () => {
      for (const route of ["/pricing", "/order", "/refund", "/terms"]) {
        const res = await app.request(route);
        assert.equal(res.status, 200, `${route} must return HTTP 200`);
        const html = await res.text();
        assert.ok(html.length > 500, `${route} returned unexpectedly short HTML`);
      }

      const activateSvelte = readFileSync(resolve(ROOT_DIR, "app/src/components/ActivateModal.svelte"), "utf-8");
      assert.match(activateSvelte, /monthly/);
      assert.match(activateSvelte, /six_month/);
      assert.match(activateSvelte, /annual/);
      assert.match(activateSvelte, /5\s+(?:PCs|devices|Devices)/i);
    });

    it("TC-BL-T1-04 [BASELINE] #5: /about returns 200 with UK address, SSL.com thumbprint, and trust-verification pubkey", async () => {
      const res = await app.request("/about");
      assert.equal(res.status, 200);
      const html = await res.text();
      assert.ok(html.includes("87 Upper Brighton Road, Worthing, West Sussex"), "/about missing UK address");
      assert.ok(html.includes("1800DBEA6FE847D384E549D02CA372C3D45D8B81"), "/about missing SSL.com thumbprint");

      const trustDoc = readFileSync(resolve(ROOT_DIR, "docs/trust-verification.md"), "utf-8");
      assert.ok(trustDoc.includes("1800DBEA6FE847D384E549D02CA372C3D45D8B81"), "trust-verification.md missing thumbprint");
      assert.ok(trustDoc.includes("t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8"), "trust-verification.md missing DEFAULT_PUBKEY_B64");
    });

    it("TC-BL-T1-05 [BASELINE] #5/#6: docs/public-rules-catalog.json parses cleanly with telemetry_default_enabled=false", () => {
      const catalogPath = resolve(ROOT_DIR, "docs/public-rules-catalog.json");
      assert.ok(existsSync(catalogPath), "docs/public-rules-catalog.json must exist");
      const catalog = JSON.parse(readFileSync(catalogPath, "utf-8"));
      assert.equal(catalog.schema_version, 1);
      assert.equal(catalog.telemetry_default_enabled, false);
      assert.ok(Array.isArray(catalog.rules?.windows) && catalog.rules.windows.length > 0);
      assert.ok(Array.isArray(catalog.rules?.macos) && catalog.rules.macos.length > 0);
    });

    it("TC-BL-T1-06 [BASELINE] #8/#10/#18: Cross-OS DiskSpaceMap, SecurityHealth, and MacosMaintenanceTask IPC contracts exist", () => {
      const diskMap = readFileSync(resolve(ROOT_DIR, "app/src/components/DiskSpaceMap.svelte"), "utf-8");
      const duplicatesRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/duplicates.rs"), "utf-8");
      assert.ok(diskMap.includes("folder_tree") && diskMap.includes("onDrillScan"));
      assert.ok(duplicatesRs.includes("parse_diskutil_apfs_purgeable"));
      assert.ok(duplicatesRs.includes("parse_tmutil_local_snapshots"));

      const privacySvelte = readFileSync(resolve(ROOT_DIR, "app/src/components/Privacy.svelte"), "utf-8");
      const secHealthRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/security_health.rs"), "utf-8");
      assert.ok(privacySvelte.includes("osSecurityHealth"));
      assert.ok(secHealthRs.includes("pub fn os_security_health") || secHealthRs.includes("fn os_security_health"));

      const perfSvelte = readFileSync(resolve(ROOT_DIR, "app/src/components/Performance.svelte"), "utf-8");
      const sysToolsRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/system_tools.rs"), "utf-8");
      assert.ok(sysToolsRs.includes("enum MacosMaintenanceTask"));
      assert.ok(perfSvelte.includes("runMacosTask") || perfSvelte.includes("macosTask"));
    });

    it("TC-BL-T1-07 [BASELINE] #9: Scoop, Homebrew, pad.xml, release-manifest.json, and tauri.conf.json share version 0.1.0", () => {
      const tauriConf = JSON.parse(readFileSync(resolve(ROOT_DIR, "app/src-tauri/tauri.conf.json"), "utf-8"));
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const scoop = JSON.parse(readFileSync(resolve(ROOT_DIR, "scoop/bucket/sweepr-cleaner.json"), "utf-8"));
      const cask = readFileSync(resolve(ROOT_DIR, "homebrew/Casks/sweepr-cleaner.rb"), "utf-8");
      const padXml = readFileSync(resolve(SERVER_PUBLIC, "pad.xml"), "utf-8");

      assert.equal(tauriConf.version, "0.1.0");
      assert.equal(manifest.version, tauriConf.version);
      assert.equal(scoop.version, tauriConf.version);
      assert.match(cask, /version\s+"0\.1\.0"/);
      assert.ok(padXml.includes(`<Program_Version>${tauriConf.version}</Program_Version>`));
    });

    it("TC-BL-T1-08 [BASELINE] #14/#15/#21/#23: Shredder SSD guard, portable.flag/--portable, TRIM & Hibernation contracts intact", () => {
      const shredderRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/shredder.rs"), "utf-8");
      const shredderSvelte = readFileSync(resolve(ROOT_DIR, "app/src/components/Shredder.svelte"), "utf-8");
      assert.ok(shredderRs.includes("classify_drive_media") && shredderRs.includes("DiskKind::HDD"));
      assert.ok(shredderSvelte.includes("freeSpaceWipeAllowed"));

      const libRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/lib.rs"), "utf-8");
      assert.ok(libRs.includes("portable.flag") && libRs.includes("--portable") && libRs.includes("portable_data"));

      const sysToolsRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/system_tools.rs"), "utf-8");
      const apiTs = readFileSync(resolve(ROOT_DIR, "app/src/lib/api.ts"), "utf-8");
      const perfSvelte = readFileSync(resolve(ROOT_DIR, "app/src/components/Performance.svelte"), "utf-8");
      for (const cmd of ["list_optimizable_drives", "optimize_drive", "hibernation_status", "set_hibernation_enabled"]) {
        assert.ok(sysToolsRs.includes(cmd), `system_tools.rs missing ${cmd}`);
        assert.ok(apiTs.includes(cmd), `api.ts missing ${cmd}`);
      }
      assert.ok(perfSvelte.includes("optimizableDrives") && perfSvelte.includes("hibernation"));
    });

    it("TC-BL-T1-09 [BASELINE] #20 Phase 1: licensing.rs registry policy, mdm-deployment.md, and iOS WebClip .mobileconfig intact", () => {
      const licensingRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/licensing.rs"), "utf-8");
      assert.ok(licensingRs.includes(String.raw`Software\Policies\SWEEPRCleaner`));
      assert.ok(licensingRs.includes(`"LicenseToken"`) && licensingRs.includes(`"ActivationToken"`));

      const mdmDoc = readFileSync(resolve(ROOT_DIR, "docs/mdm-deployment.md"), "utf-8");
      assert.ok(mdmDoc.includes("Sweepr_Setup.msi") && mdmDoc.includes("/qn /norestart"));
      assert.ok(mdmDoc.includes(String.raw`HKLM\SOFTWARE\Policies\SWEEPRCleaner`));

      const webclip = readFileSync(resolve(SERVER_PUBLIC, "SWEEPRCleaner.mobileconfig"), "utf-8");
      assert.ok(webclip.includes("com.sweeprcleaner.ios.installer"));
      assert.ok(webclip.includes("com.apple.webClip.managed"));
    });

    it("TC-BL-T1-10 [BASELINE] #12: /download routes Windows, macOS, Android, and iOS UAs safely", async () => {
      const winRes = await app.request("/download", {
        headers: {
          "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
          accept: "text/html",
        },
      });
      assert.equal(winRes.status, 200);

      const macRes = await app.request("/download", {
        headers: {
          "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 Safari/605.1.15",
          accept: "text/html",
        },
      });
      assert.equal(macRes.status, 200);

      const androidRes = await app.request("/download", {
        headers: {
          "user-agent": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36",
          accept: "text/html",
        },
      });
      assert.equal(androidRes.status, 200);
      const androidHtml = await androidRes.text();
      assert.match(androidHtml, /android|google play|apk/i);

      const iosStreamRes = await app.request("/download?platform=ios&stream=1", {
        headers: {
          "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
        },
      });
      assert.equal(iosStreamRes.status, 200);
      assert.match(iosStreamRes.headers.get("content-type") || "", /text\/html/i);
    });
  });

  describe("Tier 2: Boundary & Corner [BASELINE]", () => {
    it("TC-BL-T2-01 [BASELINE] #3: Zero-decimal (JPY, KRW) and suffix (SEK, CZK, PLN) currency formatting invariants hold", () => {
      for (const code of ["jpy", "krw"] as const) {
        const tier = PRICING_BY_CURRENCY[code];
        assert.equal(tier.zeroDecimal, true);
        const formatted = formatCurrencyAmount(tier, tier.annualAmount);
        assert.equal(formatted.includes("."), false, `${code} zero-decimal should not render fractional dot`);
      }

      for (const code of ["sek", "czk", "pln"] as const) {
        const tier = PRICING_BY_CURRENCY[code];
        assert.equal(tier.symbolPosition, "suffix");
        const formatted = formatCurrencyAmount(tier, tier.annualAmount);
        assert.ok(formatted.endsWith(tier.symbol), `${code} suffix symbol expected at end, got "${formatted}"`);
      }
    });

    it("TC-BL-T2-02 [BASELINE] #3: /v1/conversion/offer returns intro offer metadata without mutating base pricing", async () => {
      const res = await app.request("/v1/conversion/offer?hardware_id=hw_bl_test_1&bytes_found=6000000000");
      assert.equal(res.status, 200);
      const offer: any = await res.json();
      assert.ok(typeof offer === "object" && offer !== null);

      const pricingRes = await app.request("/api/pricing?currency=gbp");
      assert.equal(pricingRes.status, 200);
      const pricingBody: any = await pricingRes.json();
      assert.equal(pricingBody.annualAmount, PRICING_BY_CURRENCY.gbp.annualAmount);
    });

    it("TC-BL-T2-03 [BASELINE] #5: On-disk binaries match release-manifest.json byte counts and SHA-256 digests", () => {
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const checks = [
        { key: "exe", file: "SWEEPRCleaner.exe" },
        { key: "msi", file: "Sweepr_Setup.msi" },
        { key: "dmg", file: "SWEEPRCleaner.dmg" },
      ] as const;

      let checkedCount = 0;
      for (const { key, file } of checks) {
        const p = resolve(SERVER_PUBLIC, file);
        assert.ok(existsSync(p), `Missing release binary on disk: ${file}`);
        const actualBytes = readFileSync(p).length;
        const actualSha = sha256Upper(p);
        assert.equal(actualBytes, manifest[key].bytes, `${file} byte count mismatch`);
        assert.equal(actualSha, manifest[key].sha256.toUpperCase(), `${file} SHA-256 mismatch`);
        checkedCount++;
      }
      assert.equal(checkedCount, 3, "Expected all 3 release binaries (exe, msi, dmg) to be verified");
    });

    it("TC-BL-T2-04 [BASELINE] #9: Scoop & Homebrew manifests enforce HTTPS URLs and match release-manifest.json SHA-256s", () => {
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const scoop = JSON.parse(readFileSync(resolve(ROOT_DIR, "scoop/bucket/sweepr-cleaner.json"), "utf-8"));
      const cask = readFileSync(resolve(ROOT_DIR, "homebrew/Casks/sweepr-cleaner.rb"), "utf-8");

      assert.equal(scoop.architecture["64bit"].url, "https://sweeprcleaner.com/SWEEPRCleaner.exe");
      assert.equal(scoop.architecture["64bit"].hash.toUpperCase(), manifest.exe.sha256.toUpperCase());

      assert.ok(cask.includes('url "https://sweeprcleaner.com/SWEEPRCleaner.dmg"'));
      const caskSha = cask.match(/sha256\s+"([a-f0-9]{64})"/i);
      assert.ok(caskSha, "Homebrew cask must declare 64-hex sha256");
      assert.equal(caskSha[1].toUpperCase(), manifest.dmg.sha256.toUpperCase());
    });

    it("TC-BL-T2-05 [BASELINE] #14: shredder.rs classify_drive_media blocks SSD, removable, unknown, and unmatched mounts", () => {
      const shredderRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/shredder.rs"), "utf-8");
      assert.match(shredderRs, /if !matched_mount\s*\{[\s\S]*?false,\s*\r?\n\s*Some\(/);
      assert.match(shredderRs, /if is_removable\s*\{[\s\S]*?false,\s*\r?\n\s*Some\(/);
      assert.match(shredderRs, /DiskKind::SSD\s*=>\s*\(\s*true,[\s\S]*?false,\s*\r?\n\s*Some\(/);
      assert.match(shredderRs, /DiskKind::HDD\s*=>\s*\(\s*false,\s*"hdd",[\s\S]*?true,\s*\r?\n\s*None/);
    });

    it("TC-BL-T2-06 [BASELINE] #15: lib.rs resolve_data_dirs_with safely falls back when exe_dir is None", () => {
      const libRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/lib.rs"), "utf-8");
      assert.ok(libRs.includes("exe_dir.filter(|_| has_portable_flag_file || has_portable_cli_arg)"));
      assert.ok(libRs.includes("resolve_data_dirs_with(\n            None,\n            true,\n            true,"));
    });

    it("TC-BL-T2-07 [BASELINE] #20 Phase 1: Consumer 5-device pool allows devices 1–5 and rejects device 6 with 403 device_limit", async () => {
      const accId = "acc_bl_5dev_pool";
      const refreshTok = "tok_bl_5dev_pool";
      repo.createAccount(accId, createHash("sha256").update(refreshTok).digest("hex"), "bl-5dev@example.test");
      repo.upsertEntitlement({
        account_id: accId,
        stripe_subscription_id: "sub_bl_5dev",
        status: "active",
        plan: "annual",
        current_period_end: Math.floor(Date.now() / 1000) + 3600 * 24 * 30,
        cancel_at_period_end: 0,
      });

      for (let i = 1; i <= 5; i++) {
        const res = await app.request("/v1/entitlement", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${refreshTok}`,
          },
          body: JSON.stringify({ device_id: `dev-bl-5-${i}`, device_type: "pc" }),
        });
        assert.equal(res.status, 200, `Device ${i} should succeed under 5-device cap`);
      }

      const res6 = await app.request("/v1/entitlement", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${refreshTok}`,
        },
        body: JSON.stringify({ device_id: "dev-bl-5-6", device_type: "pc" }),
      });
      assert.equal(res6.status, 403);
      const err6: any = await res6.json();
      assert.equal(err6.error, "device_limit");
    });
  });

  describe("Tier 3: Cross-Feature Pairwise [BASELINE]", () => {
    it("TC-BL-T3-01 [BASELINE] #3: pricing.ts matches /api/pricing and /api/checkout-config 1:1 for US", async () => {
      const expected = getPricingForCountryOrCurrency("US", null);
      const apiPricing: any = await (await app.request("/api/pricing?country=US")).json();
      const apiCfg: any = await (await app.request("/api/checkout-config?country=US")).json();

      assert.equal(apiPricing.annualAmount, expected.annualAmount);
      assert.equal(apiPricing.sixMonthAmount, expected.sixMonthAmount);
      assert.equal(apiPricing.monthlyAmount, expected.monthlyAmount);
      assert.equal(apiCfg.plans.annual.amountPence, expected.annualAmount);
      assert.equal(apiCfg.plans.six_month.amountPence, expected.sixMonthAmount);
      assert.equal(apiCfg.plans.monthly.amountPence, expected.monthlyAmount);
    });

    it("TC-BL-T3-02 [BASELINE] #5/#9: release-manifest.json, about.html, trust-verification.md, and pad.xml match EXE/MSI metrics", () => {
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const aboutHtml = readFileSync(resolve(SERVER_PUBLIC, "about.html"), "utf-8");
      const trustDoc = readFileSync(resolve(ROOT_DIR, "docs/trust-verification.md"), "utf-8");
      const padXml = readFileSync(resolve(SERVER_PUBLIC, "pad.xml"), "utf-8");

      assert.ok(aboutHtml.includes(manifest.exe.sha256));
      assert.ok(aboutHtml.includes(manifest.msi.sha256));
      assert.ok(trustDoc.includes(manifest.exe.sha256));
      assert.ok(trustDoc.includes(manifest.msi.sha256));
      assert.ok(padXml.includes(`<File_Size_Bytes>${manifest.exe.bytes}</File_Size_Bytes>`));
    });

    it("TC-BL-T3-03 [BASELINE] #20/#15: mdm-deployment.md aligns with lib.rs portable_data and tauri.conf.json productName", () => {
      const mdmDoc = readFileSync(resolve(ROOT_DIR, "docs/mdm-deployment.md"), "utf-8");
      const tauriConf = JSON.parse(readFileSync(resolve(ROOT_DIR, "app/src-tauri/tauri.conf.json"), "utf-8"));
      assert.ok(mdmDoc.includes(`${tauriConf.productName}.exe`));
      assert.ok(mdmDoc.includes("portable_data"));
      assert.ok(mdmDoc.includes("portable.flag"));
    });
  });

  describe("Tier 4: Real-World Scenarios [BASELINE]", () => {
    it("TC-BL-T4-01 [BASELINE] #3: End-to-end consumer activation & QR pairing token lifecycle", async () => {
      const accId = "acc_bl_journey_1";
      const refreshTok = "tok_bl_journey_1";
      repo.createAccount(accId, createHash("sha256").update(refreshTok).digest("hex"), "bl-journey@example.test");
      repo.upsertEntitlement({
        account_id: accId,
        stripe_subscription_id: "sub_bl_journey",
        status: "active",
        plan: "annual",
        current_period_end: Math.floor(Date.now() / 1000) + 3600 * 24 * 30,
        cancel_at_period_end: 0,
      });

      const entRes = await app.request("/v1/entitlement", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${refreshTok}` },
        body: JSON.stringify({ device_id: "dev-bl-pc-1", device_type: "pc" }),
      });
      assert.equal(entRes.status, 200);
      const entJson: any = await entRes.json();
      assert.equal(entJson.active, true);
      assert.ok(typeof entJson.token === "string" && entJson.token.split(".").length === 3);

      const qrRes = await app.request("/api/device-link/create-token", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${refreshTok}` },
        body: JSON.stringify({}),
      });
      assert.equal(qrRes.status, 200);
      const qrJson: any = await qrRes.json();
      assert.equal(qrJson.ok, true);
      assert.match(qrJson.token, /^ptk_/);

      const redeemRes = await app.request("/api/device-link/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          token: qrJson.token,
          device_id: "dev-bl-mob-2",
          device_type: "mobile",
          platform: "ios",
          device_name: "Baseline iPhone",
        }),
      });
      assert.equal(redeemRes.status, 200);
      const redeemJson: any = await redeemRes.json();
      assert.equal(redeemJson.ok, true);
      assert.equal(redeemJson.active, true);
    });

    it("TC-BL-T4-02 [BASELINE] #5/#12: Visitor discovery crawl across /, /about, /download (win/mac/ios), /release-manifest.json", async () => {
      const requests: Array<{ path: string; ua?: string }> = [
        { path: "/" },
        { path: "/about" },
        { path: "/download?platform=windows" },
        { path: "/download?platform=mac" },
        { path: "/download?platform=ios" },
        { path: "/release-manifest.json" },
      ];
      for (const req of requests) {
        const res = await app.request(req.path, {
          headers: req.ua ? { "user-agent": req.ua } : undefined,
        });
        assert.equal(res.status, 200, `Expected 200 for ${req.path}`);
      }
    });
  });
});
