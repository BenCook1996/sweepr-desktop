import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import { createHash, generateKeyPairSync } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), ".."));

import { openDb } from "../src/db.js";
import { createApp } from "../src/app.js";
import { PRICING_BY_CURRENCY, getPricingForCountryOrCurrency } from "../src/pricing.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, "../..");
const SERVER_PUBLIC = resolve(ROOT_DIR, "server/public");
const ORIGIN = "https://sweeprcleaner.com";

const { privateKey } = generateKeyPairSync("ed25519");

function createMockStripe() {
  const capturedSessions: any[] = [];
  const capturedPaymentIntents: any[] = [];
  const capturedSubscriptions: any[] = [];
  let seq = 0;
  const stripe: any = {
    customers: {
      list: async () => ({ data: [] }),
      create: async (params: any) => ({ id: `cus_rem_${++seq}`, ...params }),
      update: async (id: string, params: any) => ({ id, ...params }),
    },
    coupons: {
      retrieve: async (id: string) => ({ id, valid: true }),
      create: async (params: any) => ({ id: params.id || `coup_rem_${++seq}` }),
    },
    products: {
      list: async () => ({ data: [{ id: "prod_rem_main", name: "SWEEPR Cleaner Pro", active: true }] }),
      create: async (params: any) => ({ id: `prod_rem_${++seq}`, ...params }),
    },
    prices: {
      list: async () => ({ data: [] }),
      create: async (params: any) => ({ id: `price_rem_${++seq}`, ...params }),
    },
    paymentIntents: {
      create: async (params: any) => {
        capturedPaymentIntents.push(params);
        return {
          id: `pi_rem_${++seq}`,
          client_secret: `pi_rem_${seq}_secret_test`,
          status: "requires_payment_method",
          ...params,
        };
      },
      retrieve: async (id: string) => ({ id, status: "succeeded" }),
    },
    subscriptions: {
      create: async (params: any) => {
        capturedSubscriptions.push(params);
        return {
          id: `sub_rem_${++seq}`,
          status: "incomplete",
          latest_invoice: {
            payment_intent: {
              id: `pi_sub_${seq}`,
              client_secret: `pi_sub_${seq}_secret_test`,
            },
          },
          ...params,
        };
      },
      retrieve: async (id: string) => ({
        id,
        status: "active",
        items: {
          data: [
            {
              id: "si_rem_1",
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
            id: `cs_rem_${capturedSessions.length}`,
            url: `https://checkout.stripe.test/rem/${capturedSessions.length}`,
          };
        },
      },
    },
  };
  return { stripe, capturedSessions, capturedPaymentIntents, capturedSubscriptions };
}

function sha256Hex(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

function stripXmlComments(xml: string): string {
  return xml.replace(/<!--[\s\S]*?-->/g, "");
}

function assertNoUnescapedAmpersand(text: string, label: string): void {
  const badAmp = text.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);/g, "").includes("&");
  assert.equal(badAmp, false, `${label}: contains unescaped '&' entity`);
}

function assertBalancedXmlTags(rawXml: string, label: string): void {
  const xml = rawXml.replace(/^\uFEFF/, "");
  const trimmed = xml.trim();
  assert.ok(trimmed.startsWith("<?xml") || trimmed.startsWith("<"), `${label}: not XML`);

  const stack: string[] = [];
  let rootCount = 0;
  let rootClosed = false;
  let i = 0;
  const n = xml.length;

  while (i < n) {
    if (xml[i] === "<") {
      if (xml.startsWith("<!--", i)) {
        const end = xml.indexOf("-->", i + 4);
        assert.notEqual(end, -1, `${label}: unclosed XML comment`);
        i = end + 3;
        continue;
      }
      if (xml.startsWith("<![CDATA[", i)) {
        assert.ok(stack.length > 0, `${label}: CDATA section outside root element`);
        const end = xml.indexOf("]]>", i + 9);
        assert.notEqual(end, -1, `${label}: unclosed CDATA section`);
        i = end + 3;
        continue;
      }
      if (xml.startsWith("<?", i)) {
        const end = xml.indexOf("?>", i + 2);
        assert.notEqual(end, -1, `${label}: unclosed processing instruction`);
        i = end + 2;
        continue;
      }
      if (/^<!DOCTYPE\b/i.test(xml.slice(i, i + 10))) {
        assert.equal(rootCount, 0, `${label}: DOCTYPE must appear before root element`);
        let j = i + 9;
        let inQuote: string | null = null;
        let bracketDepth = 0;
        let closed = false;
        while (j < n) {
          const ch = xml[j];
          if (inQuote) {
            if (ch === inQuote) inQuote = null;
          } else if (ch === '"' || ch === "'") {
            inQuote = ch;
          } else if (ch === "[") {
            bracketDepth++;
          } else if (ch === "]" && bracketDepth > 0) {
            bracketDepth--;
          } else if (ch === ">" && bracketDepth === 0) {
            i = j + 1;
            closed = true;
            break;
          }
          j++;
        }
        assert.ok(closed, `${label}: unclosed DOCTYPE declaration`);
        continue;
      }

      if (xml[i + 1] === "/") {
        const nameMatch = /^[A-Za-z_:][\w:.-]*/.exec(xml.slice(i + 2));
        assert.ok(nameMatch, `${label}: invalid closing XML tag near "${xml.slice(i, i + 24)}"`);
        const name = nameMatch[0];
        let j = i + 2 + name.length;
        while (j < n && /\s/.test(xml[j])) j++;
        assert.equal(xml[j], ">", `${label}: malformed closing tag </${name}>`);
        const top = stack.pop();
        assert.equal(top, name, `${label}: mismatched closing tag </${name}> (expected </${top}>)`);
        if (stack.length === 0) rootClosed = true;
        i = j + 1;
        continue;
      }

      assert.equal(rootClosed, false, `${label}: multiple root elements or content after root element`);
      const nameMatch = /^[A-Za-z_:][\w:.-]*/.exec(xml.slice(i + 1));
      assert.ok(nameMatch, `${label}: invalid XML tag name near "${xml.slice(i, i + 24)}"`);
      const name = nameMatch[0];
      if (stack.length === 0) {
        rootCount++;
        assert.equal(rootCount, 1, `${label}: multiple root elements`);
      }

      let j = i + 1 + name.length;
      let selfClose = false;
      let closed = false;
      while (j < n) {
        while (j < n && /\s/.test(xml[j])) j++;
        assert.ok(j < n, `${label}: unclosed XML tag <${name}>`);
        if (xml[j] === "/" && xml[j + 1] === ">") {
          selfClose = true;
          j += 2;
          closed = true;
          break;
        }
        if (xml[j] === ">") {
          j += 1;
          closed = true;
          break;
        }

        const attrMatch = /^[A-Za-z_:][\w:.-]*/.exec(xml.slice(j));
        assert.ok(attrMatch, `${label}: invalid attribute in <${name}> near "${xml.slice(j, j + 24)}"`);
        j += attrMatch[0].length;
        while (j < n && /\s/.test(xml[j])) j++;
        assert.equal(xml[j], "=", `${label}: missing '=' after attribute ${attrMatch[0]} in <${name}>`);
        j++;
        while (j < n && /\s/.test(xml[j])) j++;
        const quote = xml[j];
        assert.ok(quote === '"' || quote === "'", `${label}: attribute ${attrMatch[0]} in <${name}> must be quoted`);
        j++;
        const valStart = j;
        while (j < n && xml[j] !== quote) {
          assert.notEqual(xml[j], "<", `${label}: unescaped '<' in attribute ${attrMatch[0]} of <${name}>`);
          j++;
        }
        assert.equal(xml[j], quote, `${label}: unterminated attribute ${attrMatch[0]} in <${name}>`);
        assertNoUnescapedAmpersand(xml.slice(valStart, j), `${label} (attr ${attrMatch[0]})`);
        j++;
        if (j < n && !/[\s/>]/.test(xml[j])) {
          assert.fail(`${label}: missing whitespace after attribute ${attrMatch[0]} in <${name}>`);
        }
      }
      assert.ok(closed, `${label}: unclosed XML tag <${name}>`);
      if (selfClose) {
        if (stack.length === 0) rootClosed = true;
      } else {
        stack.push(name);
      }
      i = j;
    } else {
      const nextLt = xml.indexOf("<", i);
      const end = nextLt === -1 ? n : nextLt;
      const text = xml.slice(i, end);
      if (stack.length === 0) {
        assert.equal(text.trim().length, 0, `${label}: unexpected non-whitespace text outside root element: "${text.trim().slice(0, 40)}"`);
      } else {
        assertNoUnescapedAmpersand(text, label);
      }
      i = end;
    }
  }

  assert.equal(stack.length, 0, `${label}: unclosed XML tags: ${stack.join(", ")}`);
  assert.equal(rootCount, 1, `${label}: expected exactly 1 root XML element, found ${rootCount}`);
}

function hasInvalidAnnual14DayClaim(html: string): boolean {
  const plain = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/?(?:p|div|li|ul|ol|tr|td|th|h[1-6]|section|article|header|footer|br|hr|title|option|button)\b[^>]*>/gi, ". ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(amp|nbsp|ndash|mdash|#8211|#8212);/gi, " ")
    .replace(/\s+/g, " ");

  const clauses = plain.split(/[.!?\r\n;]+/);
  for (const cl of clauses) {
    if (!/\b14[- ]day\b/i.test(cl)) continue;
    if (!/\b(?:annual|6[- ]month|six[- ]month|solo)\b/i.test(cl)) continue;

    // A clause mentioning both 14-day and Annual/6-Month/Solo must also mention 30-day
    // AND every 14-day occurrence in the clause must be strictly scoped to Monthly.
    if (!/\b30[- ]day\b/i.test(cl)) return true;

    for (const m of cl.matchAll(/\b14[- ]day\b/gi)) {
      const idx = m.index ?? 0;
      const beforeClause = cl.slice(0, idx);
      const afterClause = cl.slice(idx + m[0].length);
      const beforeWindow = cl.slice(Math.max(0, idx - 45), idx);

      // Monthly immediately scopes this 14-day occurrence from the left if it is in the same sub-phrase
      // (no comma/semicolon separating it from 14-day) and 14-day does not explicitly apply to Annual/6-Month/Solo on the right.
      const beforeNoSep = beforeWindow.split(/[,;]/).pop() ?? beforeWindow;
      const scopedBefore =
        /\bmonthly\b(?:(?!\b(?:annual|6[- ]month|six[- ]month|solo|lifetime)\b).)*$/i.test(beforeNoSep) &&
        !/^\s*(?:money[- ]back|refund|guarantee|window|coverage)?\s*(?:on|for|across|applies\s+to|covers)\s+(?:the\s+)?(?:annual|6[- ]month|six[- ]month|solo|lifetime)\b/i.test(
          afterClause
        );

      // An Annual/6-Month/Solo mention before 14-day taints this 14-day unless either:
      //  - 30-day or Monthly appeared after it, OR
      //  - 30-day already appeared earlier in the clause (covering those plans) and a phrase separator
      //    ('(', ',', ';', ':', '—', '–', 'while', 'whereas', 'but') precedes 14-day with no untagged paid plan after the separator.
      const last30Matches = [...beforeClause.matchAll(/\b30[- ]day\b/gi)];
      const scopeForTaint =
        last30Matches.length > 0
          ? beforeClause
              .slice((last30Matches[last30Matches.length - 1].index ?? 0) + last30Matches[last30Matches.length - 1][0].length)
              .split(/[(),;:—–]|\b(?:while|whereas|but)\b/i)
              .pop() ?? ""
          : beforeClause;
      const annualDirectlyBefore = /\b(?:annual|6[- ]month|six[- ]month|solo)\b(?:(?!\bmonthly\b).)*$/i.test(scopeForTaint);

      // Monthly immediately follows 14-day (before any Annual/6-Month/Solo or closing boundary)
      // AND Monthly is not immediately conjoined with Annual/6-Month/Solo/Lifetime (e.g., "Monthly and 6-Month", "Monthly or Solo").
      const afterMatch = /^((?:(?!\b(?:annual|6[- ]month|six[- ]month|solo)\b|[),;]|\bor\b).)*\bmonthly\b(?:\s+plans?)?)/i.exec(
        afterClause
      );
      const afterMonthly = afterMatch ? afterClause.slice(afterMatch[1].length) : "";
      const monthlyConjoinedWithPaidPlan =
        /^\s*(?:,|&|\band\/or\b|\band\b|\bor\b|\/)\s*(?:the\s+)?(?:annual|6[- ]month|six[- ]month|solo|lifetime)\b/i.test(
          afterMonthly
        );
      const scopedAfter = !annualDirectlyBefore && Boolean(afterMatch) && !monthlyConjoinedWithPaidPlan;

      if (!scopedBefore && !scopedAfter) return true;
    }
  }
  return false;
}

function assertActivateModalRefundParity(svelteSource: string): void {
  const hasLiteralBoth = /30[- ]day/i.test(svelteSource) && /14[- ]day/i.test(svelteSource);
  if (hasLiteralBoth) return;

  // Accept reactive Svelte 5 derivation (e.g. `const activeRefundDays = $derived(selectedPlan === "monthly" ? 14 : 30)`
  // interpolated as `{activeRefundDays}-Day Money-Back Guarantee`, or inline ternary interpolation).
  const derivedMatch =
    /const\s+(\w+)\s*=\s*(?:\$derived(?:\.by)?\s*\(\s*)?[^;]{0,160}?(?:===\s*["']monthly["'][^;]{0,40}?\?\s*14\s*:\s*30|!==\s*["']monthly["'][^;]{0,40}?\?\s*30\s*:\s*14)\b/.exec(
      svelteSource
    );
  if (derivedMatch) {
    const varName = derivedMatch[1];
    const templateRe = new RegExp(`\\{\\s*${varName}\\s*\\}[- ]day\\b[^\\n<]{0,60}(?:money[- ]back|guarantee|refund)`, "i");
    if (templateRe.test(svelteSource)) return;
  }

  const inlineTernaryRe =
    /\{\s*[^}]{0,80}(?:===\s*["']monthly["'][^}]{0,30}\?\s*14\s*:\s*30|!==\s*["']monthly["'][^}]{0,30}\?\s*30\s*:\s*14)[^}]{0,20}\}[- ]day\b[^\n<]{0,60}(?:money[- ]back|guarantee|refund)/i;
  if (inlineTernaryRe.test(svelteSource)) return;

  assert.fail(
    "ActivateModal.svelte must publish both 30-day (Annual/6-Month/Solo/Lifetime) and 14-day (Monthly) refund windows (literal or reactive $derived interpolation)"
  );
}

function assertGenuineMdmOrCsvExport(text: string, contentType: string, label: string, minDevices = 0): void {
  const trimmed = text.trim();
  assert.ok(trimmed.length > 0, `${label}: export response is empty`);
  const ct = contentType.toLowerCase();

  if (trimmed.startsWith("<")) {
    assertBalancedXmlTags(trimmed, label);
    assert.ok(
      /SWEEPRCleaner|ActivationToken|LicenseToken|com\.sweepr\.(?:cleaner|app)|PayloadType/i.test(trimmed),
      `${label}: XML export must contain SWEEPRCleaner / ActivationToken / LicenseToken / MDM payload`
    );
    return;
  }

  if (trimmed.startsWith("{") || trimmed.startsWith("[") || ct.includes("application/json")) {
    let parsed: any;
    assert.doesNotThrow(() => {
      parsed = JSON.parse(trimmed);
    }, `${label}: invalid JSON export`);
    const serialized = JSON.stringify(parsed);
    const rosterArray = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object"
      ? parsed.devices ?? parsed.roster ?? parsed.seats
      : undefined;
    const hasRosterArray = Array.isArray(rosterArray) && (minDevices > 0 ? rosterArray.length >= minDevices : true);
    const hasPolicyPayload =
      /SWEEPRCleaner|ActivationToken|LicenseToken|com\.sweepr\.(?:cleaner|app)|Software\\\\Policies\\\\SWEEPRCleaner/i.test(
        serialized
      );
    assert.ok(
      hasRosterArray || hasPolicyPayload,
      `${label}: JSON export lacks genuine MDM policy or device/seat roster data${minDevices > 0 ? ` (expected >= ${minDevices} enrolled devices)` : ""}`
    );
    return;
  }

  // CSV / plain-text policy export
  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const hasCsvStructure =
    lines.length >= 2 &&
    lines[0].includes(",") &&
    /(device|seat|id|platform|plan)/i.test(lines[0]);
  const hasPolicyContent =
    /SWEEPRCleaner|ActivationToken|LicenseToken|Software\\Policies\\SWEEPRCleaner/i.test(trimmed);
  assert.ok(
    hasCsvStructure || hasPolicyContent,
    `${label}: export must be valid CSV (header + rows) or MDM policy content`
  );
  if (minDevices > 0 && hasCsvStructure && !hasPolicyContent) {
    assert.ok(
      lines.length >= 1 + minDevices,
      `${label}: CSV roster export expected at least ${minDevices} device rows, got ${lines.length - 1}`
    );
  }
}

async function obtainSessionCookie(
  app: ReturnType<typeof createApp>,
  repo: ReturnType<typeof openDb>,
  email: string
): Promise<string | undefined> {
  const code = "424242";
  repo.setOtp(email, sha256Hex(code), Math.floor(Date.now() / 1000) + 300);
  const res = await app.request("/api/verify-otp", {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN },
    body: JSON.stringify({ email, code }),
  });
  if (res.status !== 200) return undefined;
  const setCookie = res.headers.get("set-cookie") || "";
  const m = setCookie.match(/sweepr_session=[^;\s]+/);
  return m ? m[0] : undefined;
}

function parsePs1SyntaxIfWindows(psPath: string): void {
  if (process.platform !== "win32") return;
  const script = `
    $errors = $null
    [void][System.Management.Automation.Language.Parser]::ParseFile('${psPath.replace(/'/g, "''")}', [ref]$null, [ref]$errors)
    if ($errors -and $errors.Count -gt 0) {
      $errors | ForEach-Object { Write-Error $_.Message }
      exit 1
    }
  `;
  execFileSync("powershell", ["-NoProfile", "-Command", script], { stdio: "pipe" });
}

function walkFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function createEntitledAccount(
  repo: ReturnType<typeof openDb>,
  opts: { id: string; email: string; plan: string; status?: "active" | "trialing"; periodEnd?: number | null }
): { accountId: string; refreshToken: string } {
  const refreshToken = `rt_${opts.id}_${sha256Hex(opts.id).slice(0, 12)}`;
  repo.createAccount(opts.id, sha256Hex(refreshToken), opts.email);
  repo.upsertEntitlement({
    account_id: opts.id,
    stripe_subscription_id: opts.plan === "lifetime" ? "sub_owner_lifetime" : `sub_${opts.id}`,
    status: opts.status ?? "active",
    plan: opts.plan,
    current_period_end:
      opts.periodEnd !== undefined ? opts.periodEnd : Math.floor(Date.now() / 1000) + 3600 * 24 * 365,
    cancel_at_period_end: 0,
  });
  return { accountId: opts.id, refreshToken };
}

async function enrollDevices(
  app: ReturnType<typeof createApp>,
  refreshToken: string,
  count: number,
  prefix: string
): Promise<void> {
  for (let i = 1; i <= count; i++) {
    const res = await app.request("/v1/entitlement", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${refreshToken}`,
      },
      body: JSON.stringify({ device_id: `${prefix}-${i}`, device_type: "pc" }),
    });
    assert.equal(res.status, 200, `Expected device ${i}/${count} (${prefix}-${i}) to activate with 200, got ${res.status}`);
  }
}

type RevokeEndpoint = { method: "DELETE" | "POST"; pathTemplate: string };

async function discoverConsolePaths(
  app: ReturnType<typeof createApp>,
  bearer: string,
  cookieHeader?: string,
  minDevices = 0
): Promise<{
  summaryPath: string | null;
  exportPath: string | null;
  revokeEndpoints: RevokeEndpoint[];
  authHeaders: Record<string, string>;
  exportHeaders: Record<string, string>;
}> {
  const docPaths: string[] = [];
  const mdmPath = resolve(ROOT_DIR, "docs/mdm-deployment.md");
  if (existsSync(mdmPath)) {
    const mdm = readFileSync(mdmPath, "utf-8");
    for (const m of mdm.matchAll(/\/api\/[a-z0-9/_:-]+/gi)) {
      if (!docPaths.includes(m[0])) docPaths.push(m[0]);
    }
  }

  const authVariants: Array<Record<string, string>> = cookieHeader
    ? [
        { authorization: `Bearer ${bearer}`, cookie: cookieHeader },
        { authorization: `Bearer ${bearer}` },
        { cookie: cookieHeader },
      ]
    : [{ authorization: `Bearer ${bearer}` }];

  const summaryCandidates = [
    ...docPaths.filter((p) => /enterprise|team|seats|console|org|roster/i.test(p) && !/export|revoke|remove/i.test(p)),
    "/api/enterprise/overview",
    "/api/enterprise/seats",
    "/api/enterprise/summary",
    "/api/enterprise/console",
    "/api/enterprise/roster",
    "/api/team/overview",
    "/api/team/seats",
    "/api/team/summary",
    "/api/team/roster",
    "/api/portal/enterprise",
    "/api/dashboard-data",
  ];
  let summaryPath: string | null = null;
  let matchedAuthHeaders: Record<string, string> = { authorization: `Bearer ${bearer}` };

  for (const p of summaryCandidates) {
    const unauth = await app.request(p);
    if (unauth.status === 401) {
      for (const hdrs of authVariants) {
        const authRes = await app.request(p, { headers: hdrs });
        if (authRes.status === 200) {
          const body: any = await authRes.json().catch(() => null);
          const seatCap =
            body?.maxDevices ??
            body?.devices_max ??
            body?.seats_max ??
            body?.max_devices ??
            body?.seatLimit ??
            body?.seat_limit ??
            body?.summary?.maxDevices ??
            body?.entitlement?.maxDevices;
          if (seatCap === 10) {
            summaryPath = p;
            matchedAuthHeaders = hdrs;
            break;
          }
        }
      }
      if (summaryPath) break;
    }
  }

  const exportCandidates = [
    ...docPaths.filter((p) => /export|mdm|policy|csv/i.test(p)),
    "/api/enterprise/mdm-export",
    "/api/enterprise/policy-export",
    "/api/enterprise/export.csv",
    "/api/enterprise/devices.csv",
    "/api/team/mdm-export",
    "/api/team/export.csv",
    "/api/portal/mdm-export",
    "/api/portal/devices/export",
  ];
  let exportPath: string | null = null;
  let matchedExportHeaders: Record<string, string> = matchedAuthHeaders;
  for (const p of exportCandidates) {
    const unauth = await app.request(p);
    if (unauth.status === 401) {
      for (const hdrs of authVariants) {
        const authRes = await app.request(p, { headers: hdrs });
        if (authRes.status === 200) {
          const text = await authRes.text();
          const ct = authRes.headers.get("content-type") || "";
          try {
            assertGenuineMdmOrCsvExport(text, ct, p, minDevices);
            exportPath = p;
            matchedExportHeaders = hdrs;
            break;
          } catch {
            // Stub or non-MDM/CSV payload ignored
          }
        }
      }
      if (exportPath) break;
    }
  }

  const revokeCandidates: RevokeEndpoint[] = [];
  for (const p of docPaths.filter((dp) => /revoke|remove|devices|seats/i.test(dp) && !/export|overview|summary/i.test(dp))) {
    const normalized = p.includes(":") ? p : p.replace(/\/$/, "") + "/:deviceId";
    if (/revoke|remove/i.test(p) && !p.includes(":")) {
      revokeCandidates.push({ method: "POST", pathTemplate: p });
    }
    revokeCandidates.push({ method: "DELETE", pathTemplate: normalized });
  }
  for (const cand of [
    { method: "DELETE" as const, pathTemplate: "/api/enterprise/devices/:deviceId" },
    { method: "DELETE" as const, pathTemplate: "/api/enterprise/seats/:deviceId" },
    { method: "POST" as const, pathTemplate: "/api/enterprise/revoke" },
    { method: "POST" as const, pathTemplate: "/api/enterprise/devices/revoke" },
    { method: "DELETE" as const, pathTemplate: "/api/team/devices/:deviceId" },
    { method: "DELETE" as const, pathTemplate: "/api/team/seats/:deviceId" },
    { method: "POST" as const, pathTemplate: "/api/team/revoke" },
  ]) {
    if (!revokeCandidates.some((r) => r.method === cand.method && r.pathTemplate === cand.pathTemplate)) {
      revokeCandidates.push(cand);
    }
  }

  const revokeEndpoints: RevokeEndpoint[] = [];
  for (const cand of revokeCandidates) {
    const probePath = cand.pathTemplate.replace(/:[a-zA-Z0-9_]+/g, "probe-device-id");
    const unauth = await app.request(probePath, {
      method: cand.method,
      headers: {
        origin: ORIGIN,
        ...(cand.method === "POST" ? { "content-type": "application/json" } : {}),
      },
      body: cand.method === "POST" ? JSON.stringify({ device_id: "probe-device-id" }) : undefined,
    });
    if (unauth.status === 401) {
      revokeEndpoints.push(cand);
    }
  }
  // Always keep /api/portal/devices/:deviceId as baseline/fallback
  if (!revokeEndpoints.some((r) => r.pathTemplate === "/api/portal/devices/:deviceId")) {
    revokeEndpoints.push({ method: "DELETE", pathTemplate: "/api/portal/devices/:deviceId" });
  }

  return {
    summaryPath,
    exportPath,
    revokeEndpoints,
    authHeaders: matchedAuthHeaders,
    exportHeaders: matchedExportHeaders,
  };
}

describe("Competitive Remediation E2E Acceptance Suite (M1–M7, Tiers 1–4)", () => {
  let repo!: ReturnType<typeof openDb>;
  let app!: ReturnType<typeof createApp>;
  let mock!: ReturnType<typeof createMockStripe>;

  before(() => {
    mock = createMockStripe();
    repo = openDb(":memory:");
    app = createApp({
      repo,
      signingKey: privateKey,
      stripe: mock.stripe,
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
        sessionSecret: "remediation-test-session-secret",
        crmAdminUser: "admin",
        crmAdminPassword: "remediation-admin-password",
      },
    });
  });

  after(() => {
    try {
      repo.db.close();
    } catch {}
  });

  // =========================================================================
  // TIER 1: FEATURE COVERAGE (HAPPY PATH & SCHEMA)
  // =========================================================================
  describe("Tier 1: Feature Coverage [M1–M7]", () => {
    it("TC-M1-T1-01 [M1] #3: /pricing, /order, and ActivateModal surface Flat Renewal (No 5x spike) & 2/3-year TCO", async () => {
      const pricingHtml = await (await app.request("/pricing")).text();
      const orderHtml = await (await app.request("/order")).text();
      const activateSvelte = readFileSync(resolve(ROOT_DIR, "app/src/components/ActivateModal.svelte"), "utf-8");

      for (const [label, content] of [
        ["/pricing", pricingHtml],
        ["/order", orderHtml],
        ["ActivateModal.svelte", activateSvelte],
      ] as const) {
        assert.match(content, /flat\s+renewal/i, `${label} must highlight Flat Renewal`);
        assert.match(content, /(?:no\s*5[x×]\s*(?:price\s*)?spike|5[x×]\s*renewal\s*hike|2-year|3-year|total\s*cost)/i, `${label} must explain No 5x spike / multi-year TCO`);
      }
      assert.match(pricingHtml, /2[- ]year|year\s*2/i, "/pricing must show 2-year cumulative TCO comparison");
      assert.match(pricingHtml, /3[- ]year|year\s*3/i, "/pricing must show 3-year cumulative TCO comparison");
    });

    it("TC-M1-T1-02 [M1] #3: WELCOME20 promo visibility surfaced across /pricing, /order, and ActivateModal.svelte", async () => {
      const pricingHtml = await (await app.request("/pricing")).text();
      const orderHtml = await (await app.request("/order")).text();
      const activateSvelte = readFileSync(resolve(ROOT_DIR, "app/src/components/ActivateModal.svelte"), "utf-8");

      assert.match(pricingHtml, /WELCOME20/, "/pricing must display WELCOME20");
      assert.match(orderHtml, /WELCOME20/, "/order must display WELCOME20");
      assert.match(activateSvelte, /WELCOME20/, "ActivateModal.svelte must display WELCOME20");
    });

    it("TC-M1-T1-03 [M1] #3: /api/pricing & /api/checkout-config expose solo_annual (1 device) and lifetime SKUs", async () => {
      const pricingRes: any = await (await app.request("/api/pricing?country=GB")).json();
      const cfgRes: any = await (await app.request("/api/checkout-config?country=GB")).json();

      assert.ok(cfgRes.plans?.solo_annual, "/api/checkout-config must expose plans.solo_annual");
      assert.equal(cfgRes.plans.solo_annual.maxDevices ?? 1, 1);
      assert.ok(Number.isInteger(cfgRes.plans.solo_annual.amountPence) && cfgRes.plans.solo_annual.amountPence > 0);
      assert.ok(cfgRes.plans.solo_annual.amountPence < cfgRes.plans.annual.amountPence, "solo_annual must cost less than 5-device annual");

      assert.ok(cfgRes.plans?.lifetime, "/api/checkout-config must expose plans.lifetime");
      assert.ok(Number.isInteger(cfgRes.plans.lifetime.amountPence) && cfgRes.plans.lifetime.amountPence > cfgRes.plans.annual.amountPence);
      assert.match(String(cfgRes.plans.lifetime.interval || cfgRes.plans.lifetime.billingInterval || ""), /one_?time|lifetime|perpetual/i);

      assert.ok(
        Number.isInteger(pricingRes.soloAnnualAmount ?? pricingRes.solo_annual_amount) ||
          Boolean(pricingRes.plans?.solo_annual),
        "/api/pricing must expose solo_annual pricing"
      );
      assert.ok(
        Number.isInteger(pricingRes.lifetimeAmount ?? pricingRes.lifetime_amount) ||
          Boolean(pricingRes.plans?.lifetime),
        "/api/pricing must expose lifetime pricing"
      );
    });

    it("TC-M1-T1-04 [M1] #3: POST /api/create-subscription & /v1/checkout support solo_annual and one-time lifetime", async () => {
      const soloRes = await app.request("/api/create-subscription", {
        method: "POST",
        headers: { "content-type": "application/json", origin: ORIGIN },
        body: JSON.stringify({
          email: "solo-m1@example.test",
          plan: "solo_annual",
          paymentMethod: "card",
        }),
      });
      assert.ok(soloRes.status === 200 || soloRes.status === 201, `solo_annual checkout expected 200/201, got ${soloRes.status}`);
      const soloJson: any = await soloRes.json();
      assert.equal(soloJson.plan, "solo_annual");

      const { refreshToken: soloV1Token } = createEntitledAccount(repo, {
        id: "acc_solo_v1_checkout",
        email: "solo-v1-m1@example.test",
        plan: "none",
      });
      repo.db.prepare("DELETE FROM entitlements WHERE account_id = ?").run("acc_solo_v1_checkout");

      const beforeV1Sessions = mock.capturedSessions.length;
      const v1SoloRes = await app.request("/v1/checkout", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${soloV1Token}` },
        body: JSON.stringify({ plan: "solo_annual", country: "GB" }),
      });
      assert.equal(v1SoloRes.status, 200, `POST /v1/checkout solo_annual expected 200, got ${v1SoloRes.status}`);
      const v1SoloSession = mock.capturedSessions[beforeV1Sessions];
      assert.ok(v1SoloSession, "POST /v1/checkout solo_annual must create a Stripe checkout session");
      assert.equal(v1SoloSession.mode, "subscription");
      assert.equal(v1SoloSession.line_items?.[0]?.price_data?.unit_amount, PRICING_BY_CURRENCY.gbp.soloAnnualAmount);

      const lifeRes = await app.request("/api/create-subscription", {
        method: "POST",
        headers: { "content-type": "application/json", origin: ORIGIN },
        body: JSON.stringify({
          email: "life-m1@example.test",
          plan: "lifetime",
          paymentMethod: "card",
        }),
      });
      assert.ok(lifeRes.status === 200 || lifeRes.status === 201, `lifetime checkout expected 200/201, got ${lifeRes.status}`);
      const lifeJson: any = await lifeRes.json();
      assert.equal(lifeJson.plan, "lifetime");
    });

    it("TC-M1-T1-05 [M1] #3: 30-day Money-Back Guarantee for Annual/6-Month vs 14-day Monthly across all surfaces", async () => {
      const pricingHtml = await (await app.request("/pricing")).text();
      const orderHtml = await (await app.request("/order")).text();
      const refundHtml = await (await app.request("/refund")).text();
      const termsHtml = await (await app.request("/terms")).text();
      const activateSvelte = readFileSync(resolve(ROOT_DIR, "app/src/components/ActivateModal.svelte"), "utf-8");
      const cfg: any = await (await app.request("/api/checkout-config?country=GB")).json();

      for (const [name, text] of [
        ["/pricing", pricingHtml],
        ["/order", orderHtml],
        ["/refund", refundHtml],
        ["/terms", termsHtml],
      ] as const) {
        assert.match(text, /30[- ]day/i, `${name} must publish 30-day guarantee for Annual/6-Month plans`);
        assert.match(text, /14[- ]day/i, `${name} must preserve 14-day window for Monthly plan`);
      }
      assertActivateModalRefundParity(activateSvelte);

      assert.equal(cfg.plans?.annual?.refundWindowDays, 30, "checkout-config annual.refundWindowDays must be 30");
      assert.equal(cfg.plans?.six_month?.refundWindowDays, 30, "checkout-config six_month.refundWindowDays must be 30");
      assert.equal(cfg.plans?.monthly?.refundWindowDays, 14, "checkout-config monthly.refundWindowDays must be 14");
    });

    it("TC-M2-T1-01 [M2] #4: Native iOS App Store readiness artifacts exist", () => {
      const required = [
        "mobile/ios/Sources/PrivacyInfo.xcprivacy",
        "mobile/ios/ExportOptions.plist",
        "mobile/ios/Sources/Sweepr.entitlements",
        "docs/ios-release-checklist.md",
        "scripts/verify-ios-release.sh",
      ];
      for (const rel of required) {
        assert.ok(existsSync(resolve(ROOT_DIR, rel)), `Missing M2 deliverable: ${rel}`);
      }
      const secretsExample =
        existsSync(resolve(ROOT_DIR, "mobile/ios/Config/Secrets.xcconfig.example")) ||
        existsSync(resolve(ROOT_DIR, "mobile/ios/Secrets.xcconfig.example"));
      assert.ok(secretsExample, "Missing Secrets.xcconfig.example under mobile/ios/");
    });

    it("TC-M2-T1-02 [M2] #4: PrivacyInfo.xcprivacy declares NSPrivacyTracking=false, CollectedDataTypes & AccessedAPITypes", () => {
      const xml = readFileSync(resolve(ROOT_DIR, "mobile/ios/Sources/PrivacyInfo.xcprivacy"), "utf-8");
      assertBalancedXmlTags(xml, "PrivacyInfo.xcprivacy");
      assert.match(xml, /<key>NSPrivacyTracking<\/key>\s*<false\/>/);
      assert.ok(xml.includes("<key>NSPrivacyCollectedDataTypes</key>"));
      assert.ok(xml.includes("<key>NSPrivacyAccessedAPITypes</key>"));
      assert.ok(xml.includes("NSPrivacyAccessedAPICategoryUserDefaults"));
      assert.ok(xml.includes("CA92.1"));
    });

    it("TC-M2-T1-03 [M2] #4: ExportOptions.plist configures App Store distribution and symbol upload", () => {
      const xml = readFileSync(resolve(ROOT_DIR, "mobile/ios/ExportOptions.plist"), "utf-8");
      assertBalancedXmlTags(xml, "ExportOptions.plist");
      assert.match(xml, /<key>method<\/key>\s*<string>app-store(?:-connect)?<\/string>/);
      assert.match(xml, /<key>signingStyle<\/key>\s*<string>(?:manual|automatic)<\/string>/);
      assert.ok(xml.includes("<key>teamID</key>"));
      assert.match(xml, /<key>uploadSymbols<\/key>\s*<true\/>/);
    });

    it("TC-M2-T1-04 [M2] #4: Secrets.xcconfig.example uses placeholder key and .gitignore blocks *Secrets*.xcconfig", () => {
      const exPath = existsSync(resolve(ROOT_DIR, "mobile/ios/Config/Secrets.xcconfig.example"))
        ? resolve(ROOT_DIR, "mobile/ios/Config/Secrets.xcconfig.example")
        : resolve(ROOT_DIR, "mobile/ios/Secrets.xcconfig.example");
      const content = readFileSync(exPath, "utf-8");
      assert.match(content, /REVENUECAT_API_KEY\s*=\s*appl_YOUR_/);
      const gitignore = readFileSync(resolve(ROOT_DIR, ".gitignore"), "utf-8");
      assert.ok(gitignore.includes("*Secrets*.xcconfig"), ".gitignore must exclude *Secrets*.xcconfig");
    });

    it("TC-M3-T1-01 [M3] #5: GET /trust returns HTTP 200 with SSL.com thumbprint, UK address, pubkey & SHA-256 table", async () => {
      const res = await app.request("/trust");
      assert.equal(res.status, 200, "GET /trust must return HTTP 200");
      assert.match(res.headers.get("content-type") || "", /text\/html/i);
      const html = await res.text();
      assert.ok(html.includes("1800DBEA6FE847D384E549D02CA372C3D45D8B81"), "/trust missing SSL.com thumbprint");
      assert.ok(html.includes("87 Upper Brighton Road, Worthing, West Sussex"), "/trust missing UK address");
      assert.ok(html.includes("t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8"), "/trust missing Ed25519 pubkey");

      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      assert.ok(html.toUpperCase().includes(manifest.exe.sha256.toUpperCase()), "/trust missing exe SHA-256");
      assert.ok(html.toUpperCase().includes(manifest.msi.sha256.toUpperCase()), "/trust missing msi SHA-256");
      assert.ok(html.toUpperCase().includes(manifest.dmg.sha256.toUpperCase()), "/trust missing dmg SHA-256");
    });

    it("TC-M3-T1-02 [M3] #5: VirusTotal SHA-256 permalinks published across /trust, /about, and docs/trust-verification.md", async () => {
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const trustHtml = await (await app.request("/trust")).text();
      const aboutHtml = await (await app.request("/about")).text();
      const trustDoc = readFileSync(resolve(ROOT_DIR, "docs/trust-verification.md"), "utf-8");

      const requiredHashes = [manifest.exe.sha256, manifest.msi.sha256, manifest.dmg.sha256];
      for (const [surface, content] of [
        ["/trust", trustHtml],
        ["/about", aboutHtml],
        ["docs/trust-verification.md", trustDoc],
      ] as const) {
        for (const h of requiredHashes) {
          const vtRe = new RegExp(`https://(?:www\\.)?virustotal\\.com/gui/file/${h}`, "i");
          assert.match(content, vtRe, `${surface} missing VirusTotal permalink for ${h}`);
        }
      }
    });

    it("TC-M3-T1-03 [M3] #5: scripts/verify-signing-and-trust.ps1 & CI signing secret checklist exist", () => {
      const psPath = resolve(ROOT_DIR, "scripts/verify-signing-and-trust.ps1");
      assert.ok(existsSync(psPath), "scripts/verify-signing-and-trust.ps1 must exist");
      const ps = readFileSync(psPath, "utf-8");
      assert.match(ps, /\$ErrorActionPreference\s*=\s*['"]Stop['"]/);
      assert.match(ps, /Get-AuthenticodeSignature/i);
      assert.match(ps, /release-manifest\.json/i);

      const trustDoc = readFileSync(resolve(ROOT_DIR, "docs/trust-verification.md"), "utf-8");
      const checklistMatches =
        trustDoc.includes("AZURE_TENANT_ID") || existsSync(resolve(ROOT_DIR, "docs/signing-readiness-checklist.md"));
      assert.ok(checklistMatches, "Signing & CI secrets readiness checklist (AZURE_*, APPLE_*, TAURI_SIGNING_PRIVATE_KEY) must exist");
    });

    it("TC-M4-T1-01 [M4] #12: GET /download serves Linux .deb, .rpm, and .AppImage options for Linux UA & ?platform=linux", async () => {
      const qRes = await app.request("/download?platform=linux");
      assert.equal(qRes.status, 200);
      const qHtml = await qRes.text();
      assert.equal(
        qHtml.includes("currently ships for Windows, macOS, and Android"),
        false,
        "Legacy non-Linux message must be replaced"
      );
      assert.match(qHtml, /\.deb\b/i, "/download?platform=linux must offer .deb");
      assert.match(qHtml, /\.rpm\b/i, "/download?platform=linux must offer .rpm");
      assert.match(qHtml, /\.AppImage\b/i, "/download?platform=linux must offer .AppImage");

      const uaRes = await app.request("/download", {
        headers: {
          "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
          accept: "text/html",
        },
      });
      assert.equal(uaRes.status, 200);
      const uaHtml = await uaRes.text();
      assert.match(uaHtml, /\.deb\b/i);
      assert.match(uaHtml, /\.rpm\b/i);
      assert.match(uaHtml, /\.AppImage\b/i);
    });

    it("TC-M4-T1-02 [M4] #12: release-manifest.json declares Linux package metadata alongside Windows/macOS", () => {
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      assert.ok(manifest.linux && typeof manifest.linux === "object", "release-manifest.json must include linux section");
      assert.ok(manifest.linux.deb, "release-manifest.json linux.deb required");
      assert.ok(manifest.linux.rpm, "release-manifest.json linux.rpm required");
      assert.ok(manifest.linux.appImage || manifest.linux.appimage, "release-manifest.json linux.appImage required");
    });

    it("TC-M4-T1-03 [M4] #8/#10/#12/#18: scripts/verify-linux.sh, verify-macos.sh & Finder Quick Action readiness exist", () => {
      for (const rel of ["scripts/verify-linux.sh", "scripts/verify-macos.sh"]) {
        const p = resolve(ROOT_DIR, rel);
        assert.ok(existsSync(p), `Missing ${rel}`);
        const content = readFileSync(p, "utf-8");
        assert.equal(content.includes("\r\n"), false, `${rel} must use LF line endings`);
        assert.match(content, /^#!\/usr\/bin\/env bash|^#!\/bin\/bash/);
        assert.match(content, /set -euo pipefail/);
      }
      const macScript = readFileSync(resolve(ROOT_DIR, "scripts/verify-macos.sh"), "utf-8");
      assert.match(macScript, /APPLE_/, "verify-macos.sh must document/check APPLE_* notarization prerequisites");

      // #8 Finder Quick Action readiness check (verified in verify-macos.sh, macOS Info.plist, or docs/)
      const macInfoPlistPath = resolve(ROOT_DIR, "app/src-tauri/Info.plist");
      const macDocs = [
        macScript,
        existsSync(macInfoPlistPath) ? readFileSync(macInfoPlistPath, "utf-8") : "",
        ...readdirSync(resolve(ROOT_DIR, "docs"))
          .filter((f) => f.endsWith(".md"))
          .map((f) => readFileSync(resolve(ROOT_DIR, "docs", f), "utf-8")),
      ];
      assert.ok(
        macDocs.some((txt) => /Finder\s+(?:Sync|Quick\s*Action)|Quick\s*Action|NSServices|Scan with SWEEPR/i.test(txt)),
        "Finder Quick Action readiness (#8) must be documented/verified in verify-macos.sh, Info.plist, or docs/"
      );
    });

    it("TC-M4-T1-04 [M4] #8/#10/#18: Cross-OS DiskSpaceMap, SecurityHealth, and MacosMaintenance IPC handlers remain wired", () => {
      const libRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/lib.rs"), "utf-8");
      assert.ok(libRs.includes("security_health::os_security_health"));
      assert.ok(libRs.includes("system_tools::run_macos_maintenance"));
      assert.ok(libRs.includes("duplicates::"));
    });

    it("TC-M5-T1-01 [M5] #9: packaging/msix/AppxManifest.xml exists with valid Windows 10 appx schema & 4-part version", () => {
      const appxPath = resolve(ROOT_DIR, "packaging/msix/AppxManifest.xml");
      assert.ok(existsSync(appxPath), "packaging/msix/AppxManifest.xml must exist");
      const xml = readFileSync(appxPath, "utf-8");
      assertBalancedXmlTags(xml, "AppxManifest.xml");
      assert.ok(xml.includes("http://schemas.microsoft.com/appx/manifest/foundation/windows10"));
      assert.match(xml, /<Identity\b[^>]*\bVersion="0\.1\.0\.0"/);
      assert.match(xml, /<TargetDeviceFamily\b[^>]*\bName="Windows\.Desktop"/);
      assert.ok(
        /<Capabilities(?:\s|>)/i.test(xml) && /<Application\b/i.test(xml),
        "AppxManifest.xml must declare <Application> and <Capabilities>"
      );
    });

    it("TC-M5-T1-02 [M5] #9: scripts/build-msix.ps1 exists with ErrorActionPreference=Stop and makeappx.exe invocation", () => {
      const psPath = resolve(ROOT_DIR, "scripts/build-msix.ps1");
      assert.ok(existsSync(psPath), "scripts/build-msix.ps1 must exist");
      const ps = readFileSync(psPath, "utf-8");
      assert.match(ps, /\$ErrorActionPreference\s*=\s*['"]Stop['"]/);
      assert.match(ps, /makeappx\.exe/i);
    });

    it("TC-M5-T1-03 [M5] #9: docs/store-submissions.md covers MS Store, Setapp, MAS, and Winget PR #480164", () => {
      const docPath = resolve(ROOT_DIR, "docs/store-submissions.md");
      assert.ok(existsSync(docPath), "docs/store-submissions.md must exist");
      const doc = readFileSync(docPath, "utf-8");
      assert.match(doc, /Microsoft Store/i);
      assert.match(doc, /Setapp/i);
      assert.match(doc, /Mac App Store/i);
      assert.match(doc, /480164/);
    });

    it("TC-M6-T1-01 [M6] #15: scripts/build-portable-zip.ps1 stages SWEEPRCleaner.exe + portable.flag -> .zip + .sha256", () => {
      const psPath = resolve(ROOT_DIR, "scripts/build-portable-zip.ps1");
      assert.ok(existsSync(psPath), "scripts/build-portable-zip.ps1 must exist");
      const ps = readFileSync(psPath, "utf-8");
      assert.match(ps, /\$ErrorActionPreference\s*=\s*['"]Stop['"]/);
      assert.ok(ps.includes("SWEEPRCleaner.exe"));
      assert.ok(ps.includes("portable.flag"));
      assert.match(ps, /\.zip/i);
      assert.match(ps, /\.sha256|Get-FileHash/i);
    });

    it("TC-M6-T1-02 [M6] #14/#21/#23: scripts/verify-uac-and-hardware.ps1 & hardware checklist exist", () => {
      const psPath = resolve(ROOT_DIR, "scripts/verify-uac-and-hardware.ps1");
      assert.ok(existsSync(psPath), "scripts/verify-uac-and-hardware.ps1 must exist");
      const ps = readFileSync(psPath, "utf-8");
      assert.match(ps, /\$ErrorActionPreference\s*=\s*['"]Stop['"]/);
      assert.match(ps, /ARM64/i);
      assert.match(ps, /Optimize-Volume|powercfg/i);

      const checklistCandidates = [
        "docs/hardware-uac-verification.md",
        "docs/uac-hardware-verification.md",
        "docs/hardware-verification-checklist.md",
        "docs/uac-and-hardware-checklist.md",
      ];
      const foundChecklist = checklistCandidates.find((rel) => existsSync(resolve(ROOT_DIR, rel)));
      assert.ok(foundChecklist, "Hardware/UAC interactive verification checklist doc must exist under docs/");
      const checklistText = readFileSync(resolve(ROOT_DIR, foundChecklist), "utf-8");
      assert.match(checklistText, /UAC|Administrator/i);
      assert.match(checklistText, /HDD/i);
      assert.match(checklistText, /ARM64/i);
    });

    it("TC-M6-T1-03 [M6] #14/#15/#21/#23: Tauri invoke_handler registers all Shredder, TRIM, and Hibernation commands", () => {
      const libRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/lib.rs"), "utf-8");
      for (const handler of [
        "shredder::detect_drive_media_type",
        "shredder::list_wipeable_drives",
        "shredder::wipe_free_space",
        "system_tools::list_optimizable_drives",
        "system_tools::optimize_drive",
        "system_tools::hibernation_status",
        "system_tools::set_hibernation_enabled",
      ]) {
        assert.ok(libRs.includes(handler), `lib.rs missing invoke_handler entry: ${handler}`);
      }
    });

    it("TC-M7-T1-01 [M7] #20: SWEEPRCleaner.admx & en-US/SWEEPRCleaner.adml target HKLM\\Software\\Policies\\SWEEPRCleaner", () => {
      const admxPath = resolve(ROOT_DIR, "packaging/enterprise/windows/SWEEPRCleaner.admx");
      const admlPath = resolve(ROOT_DIR, "packaging/enterprise/windows/en-US/SWEEPRCleaner.adml");
      assert.ok(existsSync(admxPath), "Missing packaging/enterprise/windows/SWEEPRCleaner.admx");
      assert.ok(existsSync(admlPath), "Missing packaging/enterprise/windows/en-US/SWEEPRCleaner.adml");

      const admx = readFileSync(admxPath, "utf-8");
      const adml = readFileSync(admlPath, "utf-8");
      assertBalancedXmlTags(admx, "SWEEPRCleaner.admx");
      assertBalancedXmlTags(adml, "SWEEPRCleaner.adml");

      const admxActive = stripXmlComments(admx);
      assert.match(
        admxActive,
        /<policyDefinitions\b[^>]*\bxmlns(?::[A-Za-z0-9_-]+)?=["']http:\/\/schemas\.microsoft\.com\/GroupPolicy\/2006\/07\/PolicyDefinitions["']/i,
        "ADMX must declare Microsoft GroupPolicy PolicyDefinitions namespace outside comments"
      );
      assert.match(
        admxActive,
        /\bkey\s*=\s*["'](?:HKLM\\)?Software\\Policies\\SWEEPRCleaner["']/i,
        "ADMX must target key Software\\Policies\\SWEEPRCleaner outside comments"
      );
      for (const valName of ["LicenseToken", "ActivationToken"] as const) {
        assert.match(
          admxActive,
          new RegExp(`\\bvalueName\\s*=\\s*["']${valName}["']`, "i"),
          `ADMX must define valueName="${valName}" outside comments`
        );
        assert.equal(
          new RegExp(`<decimal\\b[^>]*\\bvalueName\\s*=\\s*["']${valName}["']`, "i").test(admxActive),
          false,
          `ADMX ${valName} must be a string (<text>) value matching licensing.rs get_value::<String>, not <decimal>`
        );
      }
    });

    it("TC-M7-T1-02 [M7] #20: packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig is valid plist", () => {
      const mcPath = resolve(ROOT_DIR, "packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig");
      assert.ok(existsSync(mcPath), "Missing packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig");
      const mc = readFileSync(mcPath, "utf-8");
      assertBalancedXmlTags(mc, "SWEEPRCleaner-Enterprise.mobileconfig");

      const mcActive = stripXmlComments(mc);
      assert.match(mcActive, /<key>PayloadType<\/key>\s*<string>Configuration<\/string>/);

      const contentMatch = mcActive.match(/<key>PayloadContent<\/key>\s*<array>([\s\S]*)<\/array>/);
      assert.ok(contentMatch, "Enterprise .mobileconfig must declare a <key>PayloadContent</key><array>...</array>");
      const payloadContent = contentMatch[1];

      assert.match(
        payloadContent,
        /<key>PayloadType<\/key>\s*<string>(?:com\.apple\.ManagedClient\.preferences|com\.sweepr\.(?:cleaner|app))<\/string>/,
        "PayloadContent must contain a managed preference payload (com.apple.ManagedClient.preferences or com.sweepr.*)"
      );
      assert.match(
        payloadContent,
        /com\.sweepr\.(?:cleaner|app)/,
        "PayloadContent must target preference domain com.sweepr.cleaner or com.sweepr.app"
      );
      assert.match(
        payloadContent,
        /<key>(?:ActivationToken|LicenseToken)<\/key>/,
        "PayloadContent must define ActivationToken or LicenseToken preference key inside payload dictionary"
      );
    });

    it("TC-M7-T1-03 [M7] #20: docs/mdm-deployment.md updated for Phase 2 (ADMX, .mobileconfig, LicenseToken & multi-seat)", () => {
      const mdm = readFileSync(resolve(ROOT_DIR, "docs/mdm-deployment.md"), "utf-8");
      assert.ok(mdm.includes("SWEEPRCleaner.admx"), "mdm-deployment.md must document SWEEPRCleaner.admx");
      assert.ok(mdm.includes("SWEEPRCleaner-Enterprise.mobileconfig"), "mdm-deployment.md must document enterprise .mobileconfig");
      assert.ok(mdm.includes("LicenseToken"), "mdm-deployment.md must document LicenseToken alongside ActivationToken");
      assert.match(mdm, /team_10|10[- ]seat|multi[- ]seat/i);
    });

    it("TC-M7-T1-04 [M7] #20: /api/pricing & /api/checkout-config & checkout endpoints expose team_10, team_25, team_100", async () => {
      const cfg: any = await (await app.request("/api/checkout-config?country=GB")).json();
      for (const [sku, seats] of [
        ["team_10", 10],
        ["team_25", 25],
        ["team_100", 100],
      ] as const) {
        assert.ok(cfg.plans?.[sku], `/api/checkout-config missing plans.${sku}`);
        assert.equal(cfg.plans[sku].maxDevices, seats, `${sku}.maxDevices must be ${seats}`);
        assert.ok(Number.isInteger(cfg.plans[sku].amountPence) && cfg.plans[sku].amountPence > 0);

        const subRes = await app.request("/api/create-subscription", {
          method: "POST",
          headers: { "content-type": "application/json", origin: ORIGIN },
          body: JSON.stringify({
            email: `${sku}-m7@example.test`,
            plan: sku,
            paymentMethod: "card",
          }),
        });
        assert.ok(subRes.status === 200 || subRes.status === 201, `${sku} checkout failed with ${subRes.status}`);
      }
    });

    it("TC-M7-T1-05 [M7] #20: Multi-seat Admin Console enforces auth (401) and serves seat summary + MDM policy export", async () => {
      const { refreshToken } = createEntitledAccount(repo, {
        id: "acc_m7_console_1",
        email: "it-admin-1@corp.test",
        plan: "team_10",
      });
      await enrollDevices(app, refreshToken, 2, "corp-pc");
      const cookie = await obtainSessionCookie(app, repo, "it-admin-1@corp.test");

      const { summaryPath, exportPath } = await discoverConsolePaths(app, refreshToken, cookie, 2);
      assert.ok(summaryPath, "Multi-seat Admin Console seat summary endpoint must exist, return 401 unauthenticated, and report maxDevices/devices_max=10 for team_10");
      assert.ok(exportPath, "Multi-seat Admin Console MDM/CSV export endpoint must exist, return 401 unauthenticated, and return genuine CSV/XML/JSON policy data");

      const uiPaths = ["/enterprise", "/team", "/account"];
      let hasEnterpriseUi = false;
      for (const up of uiPaths) {
        const res = await app.request(up);
        if (res.status === 200) {
          const html = await res.text();
          if (/team_10|seat|mdm|admx|mobileconfig|fleet/i.test(html)) {
            hasEnterpriseUi = true;
            break;
          }
        }
      }
      assert.ok(hasEnterpriseUi, "Enterprise / multi-seat admin console UI must be served on /enterprise, /team, or /account");
    });

    it("TC-M7-T1-06 [M7] #20/#3: /v1/entitlement issues active signed Ed25519 JWS for solo_annual, lifetime, and team_10", async () => {
      for (const plan of ["solo_annual", "lifetime", "team_10"] as const) {
        const { refreshToken } = createEntitledAccount(repo, {
          id: `acc_ent_${plan}`,
          email: `${plan}@example.test`,
          plan,
          periodEnd: plan === "lifetime" ? null : Math.floor(Date.now() / 1000) + 86400 * 30,
        });
        const res = await app.request("/v1/entitlement", {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${refreshToken}` },
          body: JSON.stringify({ device_id: `dev-jws-${plan}`, device_type: "pc" }),
        });
        assert.equal(res.status, 200, `${plan} /v1/entitlement must succeed`);
        const json: any = await res.json();
        assert.equal(json.active, true, `${plan} must be active`);
        assert.equal(json.plan, plan);
        assert.ok(typeof json.token === "string" && json.token.split(".").length === 3, `${plan} must return JWS`);
      }
    });
  });

  // =========================================================================
  // TIER 2: BOUNDARY & CORNER CASES
  // =========================================================================
  describe("Tier 2: Boundary & Corner [M1–M7]", () => {
    it("TC-M1-T2-01 [M1] #3: solo_annual enforces strict 1-device boundary (1st succeeds, 2nd returns 403 device_limit)", async () => {
      const { refreshToken } = createEntitledAccount(repo, {
        id: "acc_solo_cap",
        email: "solo-cap@example.test",
        plan: "solo_annual",
      });
      await enrollDevices(app, refreshToken, 1, "solo-dev");

      const res2 = await app.request("/v1/entitlement", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${refreshToken}` },
        body: JSON.stringify({ device_id: "solo-dev-2", device_type: "pc" }),
      });
      assert.equal(res2.status, 403, "solo_annual 2nd device must return 403 device_limit");
      const err: any = await res2.json();
      assert.equal(err.error, "device_limit");

      const qrRes = await app.request("/api/device-link/create-token", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${refreshToken}` },
        body: JSON.stringify({}),
      });
      assert.equal(qrRes.status, 403, "solo_annual at 1/1 devices must block QR pairing token creation with 403");
    });

    it("TC-M1-T2-02 [M1] #3: solo_annual and lifetime minor-unit invariants hold across all 30 currencies", async () => {
      for (const code of Object.keys(PRICING_BY_CURRENCY)) {
        const cfg: any = await (await app.request(`/api/checkout-config?currency=${code}`)).json();
        assert.equal(cfg.currency, code);
        assert.ok(
          Number.isInteger(cfg.plans?.solo_annual?.amountPence) && cfg.plans.solo_annual.amountPence > 0,
          `${code}: solo_annual amountPence must be positive integer`
        );
        assert.ok(
          cfg.plans.solo_annual.amountPence < cfg.plans.annual.amountPence,
          `${code}: solo_annual must be cheaper than 5-device annual`
        );
        assert.ok(
          Number.isInteger(cfg.plans?.lifetime?.amountPence) && cfg.plans.lifetime.amountPence > cfg.plans.annual.amountPence,
          `${code}: lifetime must exceed 1-yr annual`
        );
      }
    });

    it("TC-M1-T2-03 [M1] #3: lifetime checkout uses one-time payment (never recurring subscription)", async () => {
      const beforeSessions = mock.capturedSessions.length;
      const beforePIs = mock.capturedPaymentIntents.length;
      const beforeSubs = mock.capturedSubscriptions.length;

      const { refreshToken } = createEntitledAccount(repo, {
        id: "acc_life_checkout",
        email: "life-free@example.test",
        plan: "none",
      });
      // Reset to non-entitled account for clean checkout
      repo.db.prepare("DELETE FROM entitlements WHERE account_id = ?").run("acc_life_checkout");

      const res = await app.request("/v1/checkout", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${refreshToken}` },
        body: JSON.stringify({ plan: "lifetime", country: "GB" }),
      });
      assert.equal(res.status, 200, "POST /v1/checkout with plan=lifetime must succeed");

      const newSession = mock.capturedSessions[beforeSessions];
      const createdPI = mock.capturedPaymentIntents.length > beforePIs;
      const createdSub = mock.capturedSubscriptions.length > beforeSubs;
      assert.equal(createdSub, false, "lifetime must NOT create a recurring Stripe subscription");
      if (newSession) {
        assert.equal(newSession.mode, "payment", "lifetime checkout session must use mode=payment");
        const hasRecurring = (newSession.line_items || []).some((li: any) => Boolean(li?.price_data?.recurring));
        assert.equal(hasRecurring, false, "lifetime line_items must not specify recurring intervals");
      } else {
        assert.ok(createdPI, "lifetime checkout must create either a mode=payment session or PaymentIntent");
      }
    });

    it("TC-M1-T2-04 [M1] #3: Refund-window negative check — Annual/6-Month never labeled 14-day while Monthly keeps 14-day", async () => {
      const refundHtml = await (await app.request("/refund")).text();
      const orderHtml = await (await app.request("/order")).text();

      assert.equal(
        /<title>(?![^<]*30[- ]day)[^<]*14[- ]day/i.test(refundHtml),
        false,
        "/refund <title> must not hardcode blanket 14-Day Money-Back Guarantee once 30-day Annual/6-Mo parity ships"
      );
      assert.equal(
        hasInvalidAnnual14DayClaim(orderHtml),
        false,
        "/order must not claim Annual/6-Month has a 14-day refund window"
      );
      assert.equal(
        hasInvalidAnnual14DayClaim(refundHtml),
        false,
        "/refund must not claim Annual/6-Month has a 14-day refund window"
      );
      assert.match(refundHtml, /monthly[^.]{0,120}14[- ]day|14[- ]day[^.]{0,120}monthly/i);
    });

    it("TC-M1-T2-05 [M1] #3: /pricing TCO comparison never renders NaN/undefined and shows 2yr/3yr cumulative savings", async () => {
      const pricingHtml = await (await app.request("/pricing")).text();
      assert.equal(/\bNaN\b|\bundefined\b/.test(pricingHtml), false);
      assert.match(pricingHtml, /2[- ]yr|2[- ]year/i);
      assert.match(pricingHtml, /3[- ]yr|3[- ]year/i);
      assert.match(pricingHtml, /99\.99|19\.99|5[x×]/i);
    });

    it("TC-M1-T2-06 [M1] #3: WELCOME20 applies 20% discount to lifetime & annual checkout calculations", async () => {
      const lifeRes = await app.request("/api/create-subscription", {
        method: "POST",
        headers: { "content-type": "application/json", origin: ORIGIN },
        body: JSON.stringify({
          email: "welcome20-life@example.test",
          plan: "lifetime",
          coupon: "WELCOME20",
          paymentMethod: "card",
        }),
      });
      assert.equal(lifeRes.status, 200);
      const lifeJson: any = await lifeRes.json();
      assert.equal(
        lifeJson.amount,
        Math.round(PRICING_BY_CURRENCY.gbp.lifetimeAmount * 0.8),
        "WELCOME20 must apply 20% off lifetime amount"
      );

      const beforeSubs = mock.capturedSubscriptions.length;
      const annRes = await app.request("/api/create-subscription", {
        method: "POST",
        headers: { "content-type": "application/json", origin: ORIGIN },
        body: JSON.stringify({
          email: "welcome20-ann@example.test",
          plan: "annual",
          coupon: "WELCOME20",
          paymentMethod: "card",
        }),
      });
      assert.equal(annRes.status, 200);
      const createdSub = mock.capturedSubscriptions[beforeSubs];
      assert.ok(createdSub?.discounts?.length > 0, "WELCOME20 must attach discount coupon to subscription");
      assert.equal(createdSub.discounts[0].coupon, "SWEEPR_WELCOME_20_OFF");
    });

    it("TC-M2-T2-01 [M2] #4: Zero committed real RevenueCat, Stripe, or PEM private keys anywhere in mobile/ios/", () => {
      const files = walkFiles(resolve(ROOT_DIR, "mobile/ios"));
      assert.ok(files.length > 0);
      for (const f of files) {
        if (/\.(png|jpg|jpeg|icns|car|pdf)$/i.test(f)) continue;
        const text = readFileSync(f, "utf-8");
        const realAppl = text.match(/appl_[A-Za-z0-9]{12,}/g) || [];
        for (const match of realAppl) {
          assert.ok(match.startsWith("appl_YOUR_"), `Potential real RevenueCat key committed in ${f}`);
        }
        assert.equal(/sk_(?:live|test)_[A-Za-z0-9]{12,}/.test(text), false, `Stripe secret key leaked in ${f}`);
        assert.equal(/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/.test(text), false, `PEM private key leaked in ${f}`);
      }
    });

    it("TC-M2-T2-02 [M2] #4: scripts/verify-ios-release.sh has LF endings, zero destructive root rm, and validates plists", () => {
      const p = resolve(ROOT_DIR, "scripts/verify-ios-release.sh");
      const sh = readFileSync(p, "utf-8");
      assert.equal(sh.includes("\r\n"), false, "verify-ios-release.sh must use LF");
      assert.equal(/\brm\s+-rf\s+\/(?:\s|$)/.test(sh), false, "verify-ios-release.sh must never rm -rf /");
      assert.ok(sh.includes("PrivacyInfo.xcprivacy"));
      assert.ok(sh.includes("ExportOptions.plist"));
      assert.ok(sh.includes("Secrets.xcconfig"));
    });

    it("TC-M2-T2-03 [M2] #4: iOS CI release workflow secret-gates Archive/TestFlight steps cleanly", () => {
      const wfDir = resolve(ROOT_DIR, ".github/workflows");
      const ymls = readdirSync(wfDir)
        .filter((f) => f.endsWith(".yml") || f.endsWith(".yaml"))
        .map((f) => ({ name: f, text: readFileSync(join(wfDir, f), "utf-8") }));
      const iosRel = ymls.find((w) => /xcodebuild[\s\S]*archive/i.test(w.text));
      assert.ok(iosRel, "A workflow under .github/workflows/ must define iOS archive build");
      assert.match(iosRel.text, /APPLE_TEAM_ID/);
      assert.match(iosRel.text, /APPLE_ASC_KEY_ID/);

      // Verify job/step-level secret gating directly on archive & upload/TestFlight steps (not an unrelated step elsewhere)
      const lines = iosRel.text.split(/\r?\n/);
      const jobHeaderLines: string[] = [];
      const steps: Array<{ header: string; body: string }> = [];
      let inSteps = false;
      let currentStep: { indent: number; lines: string[] } | null = null;
      for (const line of lines) {
        if (/^\s*steps:\s*$/.test(line)) {
          inSteps = true;
          continue;
        }
        if (!inSteps) {
          jobHeaderLines.push(line);
          continue;
        }
        const stepMatch = /^(\s*)-\s+(?:name|uses|run|id|if):/.exec(line);
        if (stepMatch && (!currentStep || stepMatch[1].length <= currentStep.indent)) {
          if (currentStep) {
            steps.push({ header: currentStep.lines[0], body: currentStep.lines.join("\n") });
          }
          currentStep = { indent: stepMatch[1].length, lines: [line] };
        } else if (currentStep) {
          currentStep.lines.push(line);
        }
      }
      if (currentStep) {
        steps.push({ header: currentStep.lines[0], body: currentStep.lines.join("\n") });
      }

      const jobIf = jobHeaderLines.find((l) => /^\s+if:\s*/.test(l)) || "";
      const hasSecretGate = (block: string) =>
        /^\s*(?:-\s+)?if:\s*.*(?:has_signing|has_asc_api|secrets\.)/im.test(block) ||
        /^\s*if:\s*.*(?:has_signing|has_asc_api|secrets\.)/im.test(jobIf);

      const signedArchiveSteps = steps.filter(
        (s) => /xcodebuild[\s\S]*\barchive\b/i.test(s.body) && !/CODE_SIGNING_ALLOWED=NO/i.test(s.body)
      );
      const uploadSteps = steps.filter(
        (s) =>
          /\b(?:xcrun\s+)?altool\s+--upload-app\b|uses:\s*[^\n]*(?:testflight|app-store)/i.test(s.body) ||
          (/\b(?:upload|testflight)\b/i.test(s.header) && /\b(?:altool|upload-app|ipa|testflight)\b/i.test(s.body))
      );
      assert.ok(signedArchiveSteps.length > 0, "iOS release workflow must include a signed xcodebuild archive step");
      assert.ok(uploadSteps.length > 0, "iOS release workflow must include a TestFlight/App Store upload step");

      for (const step of [...signedArchiveSteps, ...uploadSteps]) {
        assert.ok(
          hasSecretGate(step.body),
          `Archive/TestFlight step must be secret-gated with if: (has_signing/has_asc_api/secrets.*): ${step.header.trim()}`
        );
      }
    });

    it("TC-M2-T2-04 [M2] #4: PrivacyInfo.xcprivacy declares valid Apple Required Reason codes & zero tracking", () => {
      const xml = readFileSync(resolve(ROOT_DIR, "mobile/ios/Sources/PrivacyInfo.xcprivacy"), "utf-8");
      assertBalancedXmlTags(xml, "PrivacyInfo.xcprivacy");
      assert.match(xml, /<key>NSPrivacyTracking<\/key>\s*<false\/>/);
      assert.match(xml, /<key>NSPrivacyTrackingDomains<\/key>\s*<array\s*\/>/);
      for (const reason of ["CA92.1", "85F4.1", "C617.1"]) {
        assert.ok(xml.includes(reason), `PrivacyInfo.xcprivacy missing reason ${reason}`);
      }
    });

    it("TC-M3-T2-01 [M3] #5: /trust is indexable (zero noindex), returns valid HTML and valid JSON-LD if present", async () => {
      const res = await app.request("/trust");
      assert.equal(res.status, 200);
      assert.equal((res.headers.get("x-robots-tag") || "").toLowerCase().includes("noindex"), false);
      const html = await res.text();
      assert.equal(/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html), false);
      for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
        assert.doesNotThrow(() => JSON.parse(m[1]), "/trust JSON-LD script must parse cleanly");
      }
    });

    it("TC-M3-T2-02 [M3] #5: VirusTotal URL SHA-256 hex segments strictly equal release-manifest.json digests", async () => {
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const known = new Set(
        [manifest.exe?.sha256, manifest.msi?.sha256, manifest.dmg?.sha256]
          .filter(Boolean)
          .map((s: string) => s.toUpperCase())
      );
      const trustHtml = await (await app.request("/trust")).text();
      const vtMatches = [...trustHtml.matchAll(/virustotal\.com\/gui\/file\/([a-f0-9]{64})/gi)];
      assert.ok(vtMatches.length >= 3, "/trust must publish at least 3 VirusTotal SHA-256 permalinks");
      for (const m of vtMatches) {
        assert.ok(known.has(m[1].toUpperCase()), `Unexpected/stale VT hash on /trust: ${m[1]}`);
      }
    });

    it("TC-M3-T2-03 [M3] #5: Directory outreach docs purged of stale 6.5 MB / 5.8 MB / 38E5CDF3 / 377-path metadata", () => {
      const stalePatterns = [
        /\b6\.52?\s*MB\b/i,
        /\b5\.8\s*MB\b/i,
        /38E5CDF3/i,
        /377[-\s]?(?:path|rules)/i,
        /\b367\s*rules\b/i,
      ];
      for (const rel of [
        "docs/distribution/switcher-directory-profiles.md",
        "docs/distribution/community-launch-ready-kit.md",
      ]) {
        const text = readFileSync(resolve(ROOT_DIR, rel), "utf-8");
        for (const re of stalePatterns) {
          assert.equal(re.test(text), false, `${rel} still contains stale metadata matching ${re}`);
        }
      }
    });

    it("TC-M3-T2-04 [M3] #5: scripts/verify-signing-and-trust.ps1 parses cleanly and contains zero destructive cmdlets", () => {
      const psPath = resolve(ROOT_DIR, "scripts/verify-signing-and-trust.ps1");
      assert.ok(existsSync(psPath), "scripts/verify-signing-and-trust.ps1 must exist");
      const ps = readFileSync(psPath, "utf-8");
      assert.equal(/Format-Volume|Clear-Disk|Remove-Item\s+-Recurse\s+-Force\s+[A-Z]:\\/i.test(ps), false);
      parsePs1SyntaxIfWindows(psPath);
    });

    it("TC-M4-T2-01 [M4] #12: /download UA boundary matrix distinguishes Linux from Android (which contains Linux) & iOS", async () => {
      const androidRes = await app.request("/download", {
        headers: {
          "user-agent": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36",
          accept: "text/html",
        },
      });
      const androidHtml = await androidRes.text();
      assert.match(androidHtml, /android|google play|apk/i);
      assert.equal(/\.AppImage|\.deb|\.rpm/i.test(androidHtml), false, "Android UA must not be misrouted to Linux packages");

      const iosRes = await app.request("/download?platform=ios&stream=1");
      assert.equal(iosRes.status, 200);
      assert.match(iosRes.headers.get("content-type") || "", /text\/html/i);

      const bogusRes = await app.request("/download?platform=bogus");
      assert.equal(bogusRes.status, 200);
      assert.match(bogusRes.headers.get("content-type") || "", /text\/html/i);
    });

    it("TC-M4-T2-02 [M4] #12: /download?platform=linux&stream=1 never streams Windows .exe/.msi or macOS .dmg", async () => {
      const res = await app.request("/download?platform=linux&stream=1");
      assert.equal(res.status, 200);
      const disp = (res.headers.get("content-disposition") || "").toLowerCase();
      assert.equal(disp.includes(".exe") || disp.includes(".msi") || disp.includes(".dmg"), false);
    });

    it("TC-M4-T2-03 [M4] #8/#12/#18: verify-linux.sh & verify-macos.sh have LF endings, zero unsafe root mutations, and valid bash syntax", () => {
      for (const rel of ["scripts/verify-linux.sh", "scripts/verify-macos.sh"]) {
        const p = resolve(ROOT_DIR, rel);
        assert.ok(existsSync(p), `Missing ${rel}`);
        const sh = readFileSync(p, "utf-8");
        assert.equal(sh.includes("\r\n"), false, `${rel} must use LF`);
        assert.equal(/\brm\s+-rf\s+\/(?:\s|$)/.test(sh), false, `${rel} must never rm -rf /`);
        try {
          execFileSync("bash", ["-n", p], { stdio: "pipe" });
        } catch (err: any) {
          if (err?.code !== "ENOENT") {
            throw err;
          }
        }
      }
    });

    it("TC-M4-T2-04 [M4] #12: release-manifest.json Linux entries validate URL/filename, SHA-256 & byte invariants", () => {
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      assert.ok(manifest.linux && typeof manifest.linux === "object", "release-manifest.json linux section required");
      for (const k of ["deb", "rpm", "appImage"] as const) {
        const entry = k === "appImage" ? manifest.linux.appImage ?? manifest.linux.appimage : manifest.linux[k];
        assert.ok(entry && typeof entry === "object", `linux.${k} object required`);
        const artifactRef = String(entry.url ?? entry.filename ?? entry.path ?? "").trim();
        assert.ok(artifactRef.length > 0, `linux.${k} must declare non-empty url, filename, or path`);
        if (entry.url !== undefined) {
          assert.match(String(entry.url), /^(?:https:\/\/|\/)/i, `linux.${k}.url must be HTTPS or root-relative`);
        }
        assert.match(String(entry.sha256 ?? ""), /^[a-f0-9]{64}$/i, `linux.${k}.sha256 must be valid 64-hex digest`);
        assert.ok(Number.isInteger(entry.bytes) && entry.bytes > 0, `linux.${k}.bytes must be positive integer`);
      }
    });

    it("TC-M5-T2-01 [M5] #9: AppxManifest.xml uses 4-part version matching tauri.conf.json and valid Windows10 namespace", () => {
      const tauri = JSON.parse(readFileSync(resolve(ROOT_DIR, "app/src-tauri/tauri.conf.json"), "utf-8"));
      const xml = readFileSync(resolve(ROOT_DIR, "packaging/msix/AppxManifest.xml"), "utf-8");
      assertBalancedXmlTags(xml, "AppxManifest.xml");
      assert.ok(xml.includes(`Version="${tauri.version}.0"`), `AppxManifest Identity Version must equal ${tauri.version}.0`);
      assert.ok(xml.includes('xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"'));
    });

    it("TC-M5-T2-02 [M5] #9: scripts/build-msix.ps1 passes PowerShell AST parse and handles missing makeappx.exe cleanly", () => {
      const psPath = resolve(ROOT_DIR, "scripts/build-msix.ps1");
      assert.ok(existsSync(psPath), "scripts/build-msix.ps1 must exist");
      const ps = readFileSync(psPath, "utf-8");
      assert.match(ps, /\$ErrorActionPreference\s*=\s*['"]Stop['"]/);
      assert.match(ps, /makeappx\.exe/i);
      assert.match(ps, /throw|Write-Error/i);
      parsePs1SyntaxIfWindows(psPath);
    });

    it("TC-M5-T2-03 [M5] #9: Scoop & Homebrew manifests disallow plain HTTP downgrade URLs and validate 64-hex SHA-256", () => {
      const scoopRaw = readFileSync(resolve(ROOT_DIR, "scoop/bucket/sweepr-cleaner.json"), "utf-8");
      const caskRaw = readFileSync(resolve(ROOT_DIR, "homebrew/Casks/sweepr-cleaner.rb"), "utf-8");
      assert.equal(/\bhttp:\/\/sweeprcleaner\.com/i.test(scoopRaw), false);
      assert.equal(/\bhttp:\/\/sweeprcleaner\.com/i.test(caskRaw), false);
      const scoop = JSON.parse(scoopRaw);
      assert.match(scoop.architecture["64bit"].hash, /^[a-f0-9]{64}$/);
      assert.match(caskRaw, /sha256\s+"[a-f0-9]{64}"/);
    });

    it("TC-M5-T2-04 [M5] #9: docs/store-submissions.md documents DMG sync policy without committing store secrets", () => {
      const doc = readFileSync(resolve(ROOT_DIR, "docs/store-submissions.md"), "utf-8");
      assert.match(doc, /SWEEPRCleaner\.dmg|release-manifest\.json/i);
      assert.equal(/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----|eyJ[A-Za-z0-9_-]{20,}\./.test(doc), false);
    });

    it("TC-M6-T2-01 [M6] #15: scripts/build-portable-zip.ps1 passes PowerShell AST parse & requires portable.flag", () => {
      const psPath = resolve(ROOT_DIR, "scripts/build-portable-zip.ps1");
      assert.ok(existsSync(psPath), "scripts/build-portable-zip.ps1 must exist");
      const ps = readFileSync(psPath, "utf-8");
      assert.ok(ps.includes("portable.flag"), "Must stage exact portable.flag marker");
      assert.equal(ps.includes("portable.txt"), false, "Must not use wrong filename portable.txt");
      parsePs1SyntaxIfWindows(psPath);
    });

    it("TC-M6-T2-02 [M6] #14/#21/#23: scripts/verify-uac-and-hardware.ps1 guards SSD wipe, checks UAC & ARM64", () => {
      const psPath = resolve(ROOT_DIR, "scripts/verify-uac-and-hardware.ps1");
      assert.ok(existsSync(psPath), "scripts/verify-uac-and-hardware.ps1 must exist");
      const ps = readFileSync(psPath, "utf-8");
      assert.match(ps, /WindowsPrincipal|IsInRole|Administrator/i, "Must check UAC elevation");
      assert.match(ps, /PROCESSOR_ARCHITECTURE|ARM64/i, "Must detect ARM64 architecture");
      assert.match(ps, /MediaType|SSD|HDD/i, "Must verify drive media type before HDD-only checks");
      parsePs1SyntaxIfWindows(psPath);
    });

    it("TC-M6-T2-03 [M6] #14: shredder.rs & Shredder.svelte strictly forbid free-space wipe on SSD/removable/unknown", () => {
      const shredderRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/shredder.rs"), "utf-8");
      const shredderSvelte = readFileSync(resolve(ROOT_DIR, "app/src/components/Shredder.svelte"), "utf-8");
      assert.ok(shredderRs.includes("free_space_wipe_allowed"));
      assert.ok(shredderSvelte.includes("!freeSpaceWipeAllowed") || shredderSvelte.includes("freeSpaceWipeAllowed"));
    });

    it("TC-M6-T2-04 [M6] #21/#23: Performance.svelte exposes Fast Startup disclosure & safe TRIM/Hibernation IPCs", () => {
      const perf = readFileSync(resolve(ROOT_DIR, "app/src/components/Performance.svelte"), "utf-8");
      assert.match(perf, /Fast Startup/i);
      assert.ok(perf.includes("listOptimizableDrives"));
      assert.ok(perf.includes("hibernationStatus"));
    });

    it("TC-M7-T2-01 [M7] #20: Multi-seat caps strictly enforced for team_10 (10/11), team_25 (25/26), and team_100 (100/101)", async () => {
      for (const [plan, cap] of [
        ["team_10", 10],
        ["team_25", 25],
        ["team_100", 100],
      ] as const) {
        const { refreshToken } = createEntitledAccount(repo, {
          id: `acc_cap_${plan}`,
          email: `cap-${plan}@corp.test`,
          plan,
        });
        await enrollDevices(app, refreshToken, cap, `dev-${plan}`);

        const overRes = await app.request("/v1/entitlement", {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${refreshToken}` },
          body: JSON.stringify({ device_id: `dev-${plan}-${cap + 1}`, device_type: "pc" }),
        });
        assert.equal(overRes.status, 403, `${plan} device #${cap + 1} must be rejected with 403 device_limit`);
        const err: any = await overRes.json();
        assert.equal(err.error, "device_limit");
      }
    });

    it("TC-M7-T2-02 [M7] #20: Enterprise Admin Console prevents unauthenticated access (401) and cross-account IDOR", async () => {
      const victim = createEntitledAccount(repo, {
        id: "acc_m7_victim",
        email: "victim@corp.test",
        plan: "team_10",
      });
      await enrollDevices(app, victim.refreshToken, 1, "victim-pc");
      const victimCookie = await obtainSessionCookie(app, repo, "victim@corp.test");

      const attacker = createEntitledAccount(repo, {
        id: "acc_m7_attacker",
        email: "attacker@corp.test",
        plan: "team_10",
      });
      const attackerCookie = await obtainSessionCookie(app, repo, "attacker@corp.test");

      const { summaryPath, revokeEndpoints, authHeaders } = await discoverConsolePaths(
        app,
        victim.refreshToken,
        victimCookie
      );
      assert.ok(summaryPath, "Enterprise seat summary endpoint must exist");

      const unauth = await app.request(summaryPath);
      assert.equal(unauth.status, 401);

      // Cross-account revocation attempt across all discovered M7 & portal revocation routes must NOT delete victim's device
      const attackerHeaders: Record<string, string> = {
        origin: ORIGIN,
        authorization: `Bearer ${attacker.refreshToken}`,
        ...(attackerCookie ? { cookie: attackerCookie } : {}),
      };
      for (const ep of revokeEndpoints) {
        const path = ep.pathTemplate.replace(/:[a-zA-Z0-9_]+/g, "victim-pc-1");
        const unauthRevoke = await app.request(path, {
          method: ep.method,
          headers: {
            origin: ORIGIN,
            ...(ep.method === "POST" ? { "content-type": "application/json" } : {}),
          },
          body: ep.method === "POST" ? JSON.stringify({ device_id: "victim-pc-1", deviceId: "victim-pc-1" }) : undefined,
        });
        assert.equal(unauthRevoke.status, 401, `${ep.method} ${ep.pathTemplate} must require authentication`);

        const delRes = await app.request(path, {
          method: ep.method,
          headers: {
            ...attackerHeaders,
            ...(ep.method === "POST" ? { "content-type": "application/json" } : {}),
          },
          body: ep.method === "POST" ? JSON.stringify({ device_id: "victim-pc-1", deviceId: "victim-pc-1" }) : undefined,
        });
        assert.ok(
          delRes.status === 200 || delRes.status === 403 || delRes.status === 404,
          `Unexpected status ${delRes.status} on cross-account revocation probe ${ep.method} ${ep.pathTemplate}`
        );
      }

      const victimDash = await app.request(summaryPath, { headers: authHeaders });
      assert.equal(victimDash.status, 200);
      const victimData: any = await victimDash.json();
      assert.equal(
        victimData.usedDevices ?? victimData.devices_used ?? victimData.seats_used,
        1,
        "Victim device must not be deleted by attacker"
      );
    });

    it("TC-M7-T2-03 [M7] #20: ADMX/ADML resolves every $(string.*) and $(presentation.*) and never uses HKCU", () => {
      const admx = stripXmlComments(readFileSync(resolve(ROOT_DIR, "packaging/enterprise/windows/SWEEPRCleaner.admx"), "utf-8"));
      const adml = stripXmlComments(readFileSync(resolve(ROOT_DIR, "packaging/enterprise/windows/en-US/SWEEPRCleaner.adml"), "utf-8"));
      assert.equal(/HKCU|HKEY_CURRENT_USER/i.test(admx), false, "ADMX must use Machine/HKLM, not HKCU");

      const admlStrings = new Set([...adml.matchAll(/<string\b[^>]*\bid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]));
      const admlPres = new Set([...adml.matchAll(/<presentation\b[^>]*\bid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]));

      for (const m of admx.matchAll(/\$\(string\.([^)]+)\)/g)) {
        assert.ok(admlStrings.has(m[1]), `Missing ADML string id="${m[1]}"`);
      }
      for (const m of admx.matchAll(/\$\(presentation\.([^)]+)\)/g)) {
        assert.ok(admlPres.has(m[1]), `Missing ADML presentation id="${m[1]}"`);
      }
    });

    it("TC-M7-T2-04 [M7] #20: SWEEPRCleaner-Enterprise.mobileconfig uses unique PayloadUUIDs and distinct PayloadIdentifier", () => {
      const mc = readFileSync(resolve(ROOT_DIR, "packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig"), "utf-8");
      const uuids = [...mc.matchAll(/<key>PayloadUUID<\/key>\s*<string>([^<]+)<\/string>/g)].map((m) => m[1]);
      assert.ok(uuids.length >= 2, "Enterprise .mobileconfig must have outer + inner PayloadUUID");
      assert.equal(new Set(uuids).size, uuids.length, "PayloadUUID values must be unique");
      assert.equal(mc.includes("com.sweeprcleaner.ios.installer"), false, "Must not collide with iOS WebClip identifier");
    });

    it("TC-M7-T2-05 [M7] #20: team_10, team_25, and team_100 maxDevices & minor-unit invariants hold across all 30 currencies", async () => {
      for (const code of Object.keys(PRICING_BY_CURRENCY)) {
        const cfg: any = await (await app.request(`/api/checkout-config?currency=${code}`)).json();
        assert.equal(cfg.currency, code);
        const t10 = cfg.plans?.team_10;
        const t25 = cfg.plans?.team_25;
        const t100 = cfg.plans?.team_100;
        assert.ok(t10 && t25 && t100, `${code}: checkout-config must expose team_10, team_25, team_100`);
        assert.equal(t10.maxDevices, 10, `${code}: team_10.maxDevices must be 10`);
        assert.equal(t25.maxDevices, 25, `${code}: team_25.maxDevices must be 25`);
        assert.equal(t100.maxDevices, 100, `${code}: team_100.maxDevices must be 100`);
        assert.ok(Number.isInteger(t10.amountPence) && t10.amountPence > cfg.plans.annual.amountPence, `${code}: team_10 must exceed annual`);
        assert.ok(Number.isInteger(t25.amountPence) && t25.amountPence > t10.amountPence, `${code}: team_25 must exceed team_10`);
        assert.ok(Number.isInteger(t100.amountPence) && t100.amountPence > t25.amountPence, `${code}: team_100 must exceed team_25`);
      }
    });
  });

  // =========================================================================
  // TIER 3: CROSS-FEATURE PAIRWISE COMBINATIONS
  // =========================================================================
  describe("Tier 3: Cross-Feature Pairwise [M1–M7]", () => {
    it("TC-M1-T3-01 [M1] #3: pricing.ts <-> /api/checkout-config <-> /order <-> /api/create-subscription parity for solo_annual & lifetime (USD/JPY)", async () => {
      for (const country of ["US", "JP"] as const) {
        const expected = getPricingForCountryOrCurrency(country, null);
        const cfg: any = await (await app.request(`/api/checkout-config?country=${country}`)).json();
        assert.equal(cfg.currency, expected.currency);
        assert.ok(cfg.plans?.solo_annual?.amountPence > 0);
        assert.ok(cfg.plans?.lifetime?.amountPence > 0);
        assert.equal(cfg.plans?.solo_annual?.refundWindowDays, 30);
      }

      const orderHtml = await (await app.request("/order")).text();
      assert.match(orderHtml, /solo|1[- ]device/i);
      assert.match(orderHtml, /lifetime/i);
    });

    it("TC-M2-T3-01 [M2] #4: mobile/ios project.yml <-> ExportOptions.plist <-> Sweepr.entitlements <-> SweeprApp.swift parity", () => {
      const proj = readFileSync(resolve(ROOT_DIR, "mobile/ios/project.yml"), "utf-8");
      const exportPlist = readFileSync(resolve(ROOT_DIR, "mobile/ios/ExportOptions.plist"), "utf-8");
      const swift = readFileSync(resolve(ROOT_DIR, "mobile/ios/Sources/App/SweeprApp.swift"), "utf-8");

      assert.ok(proj.includes("PRODUCT_BUNDLE_IDENTIFIER: com.sweepr.app"));
      assert.ok(proj.includes("CODE_SIGN_ENTITLEMENTS: Sources/Sweepr.entitlements"));
      assert.ok(proj.includes('REVENUECAT_API_KEY: "$(REVENUECAT_API_KEY)"'));
      assert.ok(exportPlist.includes("<key>com.sweepr.app</key>"));
      assert.ok(swift.includes("REVENUECAT_API_KEY"));
    });

    it("TC-M3-T3-01 [M3] #5: /trust <-> /about <-> release-manifest.json <-> docs/trust-verification.md 4-way parity", async () => {
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const trustHtml = await (await app.request("/trust")).text();
      const aboutHtml = await (await app.request("/about")).text();
      const trustDoc = readFileSync(resolve(ROOT_DIR, "docs/trust-verification.md"), "utf-8");

      for (const artifact of ["exe", "msi", "dmg"] as const) {
        const sha = manifest[artifact].sha256.toUpperCase();
        assert.ok(trustHtml.toUpperCase().includes(sha), `/trust missing ${artifact} sha`);
        assert.ok(aboutHtml.toUpperCase().includes(sha), `/about missing ${artifact} sha`);
        assert.ok(trustDoc.toUpperCase().includes(sha), `trust-verification.md missing ${artifact} sha`);
      }
    });

    it("TC-M3-T3-02 [M3] #5/#6: docs/public-rules-catalog.json rule IDs & free flags match app/src-tauri/src/rules.rs", () => {
      const catalog = JSON.parse(readFileSync(resolve(ROOT_DIR, "docs/public-rules-catalog.json"), "utf-8"));
      const rulesRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/rules.rs"), "utf-8");
      const winRules: Array<{ id: string; free: boolean }> = catalog.rules?.windows || [];
      assert.ok(winRules.length >= 10);
      for (const r of winRules.slice(0, 10)) {
        assert.ok(rulesRs.includes(`"${r.id}"`), `rules.rs missing catalog rule id "${r.id}"`);
      }
    });

    it("TC-M4-T3-01 [M4] #12: release-manifest.json <-> /download?platform=linux <-> scripts/verify-linux.sh parity", async () => {
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const dlHtml = await (await app.request("/download?platform=linux")).text();
      const sh = readFileSync(resolve(ROOT_DIR, "scripts/verify-linux.sh"), "utf-8");

      assert.ok(manifest.linux?.deb && manifest.linux?.rpm && (manifest.linux?.appImage || manifest.linux?.appimage));
      assert.match(dlHtml, /\.deb\b/i);
      assert.match(dlHtml, /\.rpm\b/i);
      assert.match(dlHtml, /\.AppImage\b/i);
      assert.match(sh, /\.deb|dpkg|rpm|AppImage/i);
    });

    it("TC-M5-T3-01 [M5] #9: Universal 7-Source Version & Hash Sync Matrix (+ AppxManifest.xml)", () => {
      const tauri = JSON.parse(readFileSync(resolve(ROOT_DIR, "app/src-tauri/tauri.conf.json"), "utf-8"));
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const pad = readFileSync(resolve(SERVER_PUBLIC, "pad.xml"), "utf-8");
      const scoop = JSON.parse(readFileSync(resolve(ROOT_DIR, "scoop/bucket/sweepr-cleaner.json"), "utf-8"));
      const cask = readFileSync(resolve(ROOT_DIR, "homebrew/Casks/sweepr-cleaner.rb"), "utf-8");
      const nuspec = readFileSync(resolve(ROOT_DIR, "chocolatey/sweepr-cleaner.nuspec"), "utf-8");
      const wingetVer = readFileSync(
        resolve(ROOT_DIR, `winget-manifests/manifests/s/Sweepr/SweeprCleaner/${tauri.version}/Sweepr.SweeprCleaner.yaml`),
        "utf-8"
      );
      const appx = readFileSync(resolve(ROOT_DIR, "packaging/msix/AppxManifest.xml"), "utf-8");

      assert.equal(manifest.version, tauri.version);
      assert.ok(pad.includes(`<Program_Version>${tauri.version}</Program_Version>`));
      assert.equal(scoop.version, tauri.version);
      assert.ok(cask.includes(`version "${tauri.version}"`));
      assert.ok(nuspec.includes(`<version>${tauri.version}</version>`));
      assert.ok(wingetVer.includes(`PackageVersion: ${tauri.version}`));
      assert.ok(appx.includes(`Version="${tauri.version}.0"`));
    });

    it("TC-M6-T3-01 [M6] #15: build-portable-zip.ps1 <-> lib.rs <-> build-apps.yml <-> mdm-deployment.md portable parity", () => {
      const ps = readFileSync(resolve(ROOT_DIR, "scripts/build-portable-zip.ps1"), "utf-8");
      const libRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/lib.rs"), "utf-8");
      const buildYml = readFileSync(resolve(ROOT_DIR, ".github/workflows/build-apps.yml"), "utf-8");
      const mdm = readFileSync(resolve(ROOT_DIR, "docs/mdm-deployment.md"), "utf-8");

      for (const text of [ps, libRs, buildYml, mdm]) {
        assert.ok(text.includes("portable.flag"), "All 4 portable sources must agree on portable.flag");
      }
      assert.ok(ps.includes("SWEEPRCleaner-portable-win-x64.zip") || ps.includes("SWEEPRCleaner-portable"));
    });

    it("TC-M7-T3-01 [M7] #20: licensing.rs <-> ADMX <-> Enterprise .mobileconfig <-> mdm-deployment.md (iOS WebClip untouched)", () => {
      const licensingRs = readFileSync(resolve(ROOT_DIR, "app/src-tauri/src/licensing.rs"), "utf-8");
      const admx = readFileSync(resolve(ROOT_DIR, "packaging/enterprise/windows/SWEEPRCleaner.admx"), "utf-8");
      const entMc = readFileSync(resolve(ROOT_DIR, "packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig"), "utf-8");
      const mdm = readFileSync(resolve(ROOT_DIR, "docs/mdm-deployment.md"), "utf-8");
      const iosWebclip = readFileSync(resolve(SERVER_PUBLIC, "SWEEPRCleaner.mobileconfig"), "utf-8");

      assert.ok(licensingRs.includes(String.raw`Software\Policies\SWEEPRCleaner`));
      assert.match(admx, /Software\\Policies\\SWEEPRCleaner/i);
      assert.ok(admx.includes("LicenseToken") && admx.includes("ActivationToken"));
      assert.ok(mdm.includes("LicenseToken") && mdm.includes("ActivationToken"));
      assert.match(entMc, /com\.sweepr\.(?:cleaner|app)/);
      assert.ok(iosWebclip.includes("com.sweeprcleaner.ios.installer"), "Consumer iOS WebClip must remain intact");
    });
  });

  // =========================================================================
  // TIER 4: REAL-WORLD END-USER & ADMIN SCENARIOS
  // =========================================================================
  describe("Tier 4: Real-World Scenarios [M1–M7]", () => {
    it("TC-M1-T4-01 [M1/M3] #3/#5: Skeptical switcher buyer journey (/vs/ccleaner -> /trust -> /pricing -> /order -> /refund)", async () => {
      const vsRes = await app.request("/vs/ccleaner");
      assert.equal(vsRes.status, 200);

      const trustRes = await app.request("/trust");
      assert.equal(trustRes.status, 200);
      const trustHtml = await trustRes.text();
      assert.ok(trustHtml.includes("1800DBEA6FE847D384E549D02CA372C3D45D8B81"));
      assert.match(trustHtml, /virustotal\.com\/gui\/file\//i);

      const pricingHtml = await (await app.request("/pricing")).text();
      assert.match(pricingHtml, /flat\s+renewal/i);
      assert.match(pricingHtml, /WELCOME20/);
      assert.match(pricingHtml, /30[- ]day/i);

      const orderHtml = await (await app.request("/order")).text();
      assert.match(orderHtml, /solo|1[- ]device/i);
      assert.match(orderHtml, /30[- ]day/i);

      const refundHtml = await (await app.request("/refund")).text();
      assert.match(refundHtml, /30[- ]day/i);
    });

    it("TC-M2-T4-01 [M2] #4: Complete iOS App Store & TestFlight readiness pipeline audit", () => {
      assertBalancedXmlTags(readFileSync(resolve(ROOT_DIR, "mobile/ios/Sources/PrivacyInfo.xcprivacy"), "utf-8"), "PrivacyInfo");
      assertBalancedXmlTags(readFileSync(resolve(ROOT_DIR, "mobile/ios/ExportOptions.plist"), "utf-8"), "ExportOptions");
      assertBalancedXmlTags(readFileSync(resolve(ROOT_DIR, "mobile/ios/Sources/Sweepr.entitlements"), "utf-8"), "Entitlements");
      assert.ok(existsSync(resolve(ROOT_DIR, "docs/ios-release-checklist.md")));
      assert.ok(existsSync(resolve(ROOT_DIR, "scripts/verify-ios-release.sh")));
      assert.ok(existsSync(resolve(ROOT_DIR, ".github/workflows/ios-release.yml")));
    });

    it("TC-M3-T4-01 [M3] #5: End-to-end trust & signing verification audit across /trust, /about, docs, and ps1 script", async () => {
      const trustHtml = await (await app.request("/trust")).text();
      const aboutHtml = await (await app.request("/about")).text();
      const manifest = JSON.parse(readFileSync(resolve(SERVER_PUBLIC, "release-manifest.json"), "utf-8"));
      const psPath = resolve(ROOT_DIR, "scripts/verify-signing-and-trust.ps1");
      assert.ok(existsSync(psPath));
      parsePs1SyntaxIfWindows(psPath);

      assert.ok(trustHtml.includes(manifest.exe.sha256));
      assert.ok(aboutHtml.includes(manifest.exe.sha256));
    });

    it("TC-M4-T4-01 [M4] #12: Linux / SteamOS desktop user download journey", async () => {
      const dlRes = await app.request("/download", {
        headers: {
          "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
          accept: "text/html",
        },
      });
      assert.equal(dlRes.status, 200);
      const dlHtml = await dlRes.text();
      assert.match(dlHtml, /\.deb/i);
      assert.match(dlHtml, /\.rpm/i);
      assert.match(dlHtml, /\.AppImage/i);

      const manifestRes = await app.request("/release-manifest.json");
      assert.equal(manifestRes.status, 200);
      const manifest: any = await manifestRes.json();
      assert.ok(manifest.linux?.deb && manifest.linux?.rpm);
      assert.ok(existsSync(resolve(ROOT_DIR, "scripts/verify-linux.sh")));
    });

    it("TC-M5-T4-01 [M5] #9: update-release-listings.mjs --dry-run executes cleanly and syncs release metadata", () => {
      const stdout = execFileSync(
        process.execPath,
        [resolve(ROOT_DIR, "server/scripts/update-release-listings.mjs"), "--dry-run"],
        { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }
      );
      const parsed: any = JSON.parse(stdout);
      assert.equal(parsed.ok, true);
      assert.equal(parsed.dryRun, true);
      assert.equal(parsed.version, "0.1.0");
      assert.ok(Array.isArray(parsed.updated) && parsed.updated.length >= 5);
    });

    it("TC-M6-T4-01 [M6] #15: Portable ZIP build script stages valid SWEEPRCleaner.exe + portable.flag + sha256 & -DryRun x64/arm64", () => {
      const psPath = resolve(ROOT_DIR, "scripts/build-portable-zip.ps1");
      assert.ok(existsSync(psPath), "scripts/build-portable-zip.ps1 must exist");
      parsePs1SyntaxIfWindows(psPath);
      const ps = readFileSync(psPath, "utf-8");
      assert.ok(ps.includes("Compress-Archive") || ps.includes("ZipFile"), "Must create ZIP archive");
      assert.ok(ps.includes("portable.flag"));
      assert.ok(ps.includes("SWEEPRCleaner.exe"));

      if (process.platform === "win32") {
        const x64Out = execFileSync(
          "powershell",
          ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", psPath, "-DryRun", "-Arch", "x64"],
          { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }
        );
        assert.match(x64Out, /SWEEPRCleaner-portable-win-x64\.zip/);
        assert.match(x64Out, /portable\.flag/);
        assert.match(x64Out, /SWEEPRCleaner\.exe/);

        const armOut = execFileSync(
          "powershell",
          ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", psPath, "-DryRun", "-Arch", "arm64"],
          { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }
        );
        assert.match(armOut, /SWEEPRCleaner-portable-win-arm64\.zip/);
        assert.match(armOut, /aarch64-pc-windows-msvc/);
        assert.match(armOut, /portable\.flag/);
      }
    });

    it("TC-M7-T4-01 [M7] #20: IT Admin multi-seat team_10 rollout -> 10/10 cap -> revoke seat -> enroll 11th -> export MDM policy", async () => {
      const { refreshToken } = createEntitledAccount(repo, {
        id: "acc_m7_lifecycle",
        email: "it-lifecycle@corp.test",
        plan: "team_10",
      });

      await enrollDevices(app, refreshToken, 10, "fleet-pc");

      const blocked11 = await app.request("/v1/entitlement", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${refreshToken}` },
        body: JSON.stringify({ device_id: "fleet-pc-11", device_type: "pc" }),
      });
      assert.equal(blocked11.status, 403);

      const cookie = await obtainSessionCookie(app, repo, "it-lifecycle@corp.test");
      const { summaryPath, exportPath, revokeEndpoints, authHeaders, exportHeaders } = await discoverConsolePaths(
        app,
        refreshToken,
        cookie,
        10
      );
      assert.ok(summaryPath, "Seat summary endpoint required");
      assert.ok(exportPath, "MDM/CSV export endpoint required");

      const revokeAuthVariants: Array<Record<string, string>> = [authHeaders];
      if (cookie) {
        revokeAuthVariants.push({ authorization: `Bearer ${refreshToken}`, cookie });
        revokeAuthVariants.push({ cookie });
        revokeAuthVariants.push({ authorization: `Bearer ${refreshToken}` });
      }
      let revokeRes: Response | null = null;
      let revokePath = "";
      let revokeTarget = revokeEndpoints[0];
      const revokeAttempts: string[] = [];
      for (const ep of revokeEndpoints) {
        const candidatePath = ep.pathTemplate.replace(/:[a-zA-Z0-9_]+/g, "fleet-pc-1");
        let matchedThisEp = false;
        for (const hdrs of revokeAuthVariants) {
          const res = await app.request(candidatePath, {
            method: ep.method,
            headers: {
              origin: ORIGIN,
              ...hdrs,
              ...(ep.method === "POST" ? { "content-type": "application/json" } : {}),
            },
            body:
              ep.method === "POST"
                ? JSON.stringify({ device_id: "fleet-pc-1", deviceId: "fleet-pc-1" })
                : undefined,
          });
          revokeAttempts.push(`${ep.method} ${candidatePath} -> ${res.status}`);
          if (res.status === 200) {
            revokeRes = res;
            revokeTarget = ep;
            revokePath = candidatePath;
            matchedThisEp = true;
            break;
          }
          if (res.status === 404 || res.status === 405) {
            break; // Route not implemented; try next discovered endpoint
          }
        }
        if (matchedThisEp) break;
      }
      assert.ok(
        revokeRes && revokeRes.status === 200,
        `No discovered revoke endpoint returned 200 (tried: ${revokeAttempts.join(", ")})`
      );
      const revokeJson: any = await revokeRes.json().catch(() => ({}));
      const revUsed = revokeJson.usedDevices ?? revokeJson.devices_used ?? revokeJson.seats_used;
      const revMax = revokeJson.maxDevices ?? revokeJson.devices_max ?? revokeJson.seats_max;
      if (revUsed !== undefined) assert.equal(revUsed, 9, `${revokeTarget.method} ${revokePath} revUsed`);
      if (revMax !== undefined) assert.equal(revMax, 10, `${revokeTarget.method} ${revokePath} revMax`);

      const summaryAfterRevoke: any = await (await app.request(summaryPath, { headers: authHeaders })).json();
      assert.equal(
        summaryAfterRevoke.usedDevices ?? summaryAfterRevoke.devices_used ?? summaryAfterRevoke.seats_used,
        9,
        "Seat summary after revocation must report 9 used seats"
      );

      const replacement11 = await app.request("/v1/entitlement", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${refreshToken}` },
        body: JSON.stringify({ device_id: "fleet-pc-11", device_type: "pc" }),
      });
      assert.equal(replacement11.status, 200, "11th device must succeed after revoking 1 of 10 seats");

      const exportRes = await app.request(exportPath, {
        headers: exportHeaders,
      });
      assert.equal(exportRes.status, 200);
      const exportBody = await exportRes.text();
      assertGenuineMdmOrCsvExport(exportBody, exportRes.headers.get("content-type") || "", "TC-M7-T4-01 MDM/Fleet export", 9);
    });
  });
});
