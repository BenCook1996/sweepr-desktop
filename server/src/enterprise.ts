import { Hono, type Context } from "hono";
import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";
import type { Entitlement, OrganizationRecord, Repo } from "./db.js";
import { getMaxDevicesForPlan, isTeamPlanId } from "./pricing.js";
import { createRateLimiter, isSameOriginRequest, normalizeEmail, safeEqual } from "./security.js";
import { randomToken, sha256 } from "./tokens.js";

const ORG_SESSION_COOKIE = "sweepr_org_session";
const DEVICE_RE = /^([a-f0-9]{64}|[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}|and_[a-zA-Z0-9_-]{8,64}|[a-zA-Z0-9_-]{8,128})$/;

export interface EnterpriseRouterDeps {
  repo: Repo;
  config: {
    publicUrl: string;
    pastDueGraceDays: number;
    maxDevicesPc: number;
    trustProxy?: boolean;
  };
  sessionSecret: string;
  isHttps: boolean;
  now: () => number;
  sessionAccountId: (c: Context) => Promise<string | null>;
  clientIp: (c: Context) => string;
  isEntitled: (e: Entitlement | undefined, nowSec: number, graceDays: number) => boolean;
}

export function escapeXml(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function formatCsvCell(v: unknown): string {
  let s = String(v ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR/LF) at cell start
  if (/^[\t\r\n ]*[=+\-@]/.test(s) || /^[\t\r\n]/.test(s)) {
    s = `'${s}`;
  }
  // Also neutralize embedded line-start formula triggers for non-RFC4180/line-oriented CSV parsers
  s = s.replace(/\n([\t ]*[=+\-@])/g, "\n'$1");
  if (/[",\n\r']/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function buildOrgAdmxXml(org: OrganizationRecord): string {
  const safeOrgComment = escapeXml(org.name).replace(/--/g, "- -");
  return `<?xml version="1.0" encoding="utf-8"?>
<!-- SWEEPR Cleaner Enterprise GPO Template for ${safeOrgComment} (${escapeXml(org.id)}) -->
<policyDefinitions xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" revision="1.0" schemaVersion="1.0" xmlns="http://schemas.microsoft.com/GroupPolicy/2006/07/PolicyDefinitions">
  <policyNamespaces>
    <target prefix="sweepr" namespace="SWEEPRCleaner.Policies.SWEEPRCleaner" />
    <using prefix="windows" namespace="Microsoft.Policies.Windows" />
  </policyNamespaces>
  <resources minRequiredRevision="1.0" />
  <supportedOn>
    <definitions>
      <definition name="SUPPORTED_Windows10" displayName="$(string.SUPPORTED_Windows10)" />
    </definitions>
  </supportedOn>
  <categories>
    <category name="SWEEPRCleaner" displayName="$(string.Cat_SWEEPRCleaner)" />
  </categories>
  <policies>
    <policy name="ActivationToken" class="Machine" displayName="$(string.Pol_ActivationToken)" explainText="$(string.Pol_ActivationToken_Help)" presentation="$(presentation.Pres_ActivationToken)" key="SOFTWARE\\Policies\\SWEEPRCleaner">
      <parentCategory ref="SWEEPRCleaner" />
      <supportedOn ref="SUPPORTED_Windows10" />
      <elements>
        <text id="ActivationToken_Text" valueName="ActivationToken" required="true" maxLength="4096" />
      </elements>
    </policy>
    <policy name="LicenseToken" class="Machine" displayName="$(string.Pol_LicenseToken)" explainText="$(string.Pol_LicenseToken_Help)" presentation="$(presentation.Pres_LicenseToken)" key="SOFTWARE\\Policies\\SWEEPRCleaner">
      <parentCategory ref="SWEEPRCleaner" />
      <supportedOn ref="SUPPORTED_Windows10" />
      <elements>
        <text id="LicenseToken_Text" valueName="LicenseToken" required="true" maxLength="4096" />
      </elements>
    </policy>
    <policy name="DisableTelemetry" class="Machine" displayName="$(string.Pol_DisableTelemetry)" explainText="$(string.Pol_DisableTelemetry_Help)" key="SOFTWARE\\Policies\\SWEEPRCleaner" valueName="DisableTelemetry">
      <parentCategory ref="SWEEPRCleaner" />
      <supportedOn ref="SUPPORTED_Windows10" />
      <enabledValue><decimal value="1" /></enabledValue>
      <disabledValue><decimal value="0" /></disabledValue>
    </policy>
    <policy name="DisableUpdates" class="Machine" displayName="$(string.Pol_DisableUpdates)" explainText="$(string.Pol_DisableUpdates_Help)" key="SOFTWARE\\Policies\\SWEEPRCleaner" valueName="DisableUpdates">
      <parentCategory ref="SWEEPRCleaner" />
      <supportedOn ref="SUPPORTED_Windows10" />
      <enabledValue><decimal value="1" /></enabledValue>
      <disabledValue><decimal value="0" /></disabledValue>
    </policy>
    <policy name="QuarantineBudgetGB" class="Machine" displayName="$(string.Pol_QuarantineBudgetGB)" explainText="$(string.Pol_QuarantineBudgetGB_Help)" presentation="$(presentation.Pres_QuarantineBudgetGB)" key="SOFTWARE\\Policies\\SWEEPRCleaner">
      <parentCategory ref="SWEEPRCleaner" />
      <supportedOn ref="SUPPORTED_Windows10" />
      <elements>
        <decimal id="QuarantineBudgetGB_Dec" valueName="QuarantineBudgetGB" minValue="0" maxValue="10" required="true" />
      </elements>
    </policy>
    <policy name="DisableScheduledClean" class="Machine" displayName="$(string.Pol_DisableScheduledClean)" explainText="$(string.Pol_DisableScheduledClean_Help)" key="SOFTWARE\\Policies\\SWEEPRCleaner" valueName="DisableScheduledClean">
      <parentCategory ref="SWEEPRCleaner" />
      <supportedOn ref="SUPPORTED_Windows10" />
      <enabledValue><decimal value="1" /></enabledValue>
      <disabledValue><decimal value="0" /></disabledValue>
    </policy>
  </policies>
</policyDefinitions>
`;
}

function buildOrgAdmlXml(org: OrganizationRecord, tokenValue: string): string {
  const safeOrgName = escapeXml(org.name);
  const safeToken = escapeXml(tokenValue);
  return `<?xml version="1.0" encoding="utf-8"?>
<policyDefinitionResources xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" revision="1.0" schemaVersion="1.0" xmlns="http://schemas.microsoft.com/GroupPolicy/2006/07/PolicyDefinitions">
  <displayName>SWEEPR Cleaner Group Policy Templates (${safeOrgName})</displayName>
  <description>Enterprise policy definitions for ${safeOrgName} (HKLM\\SOFTWARE\\Policies\\SWEEPRCleaner).</description>
  <resources>
    <stringTable>
      <string id="SUPPORTED_Windows10">Windows 10 / 11 (x64 or ARM64)</string>
      <string id="Cat_SWEEPRCleaner">SWEEPR Cleaner</string>
      <string id="Pol_ActivationToken">Configure Activation Token (MDM Pairing / Enterprise Token)</string>
      <string id="Pol_ActivationToken_Help">Provisions a machine-wide SWEEPR Cleaner activation token (e.g. ${safeToken}) under HKLM\\SOFTWARE\\Policies\\SWEEPRCleaner\\ActivationToken.</string>
      <string id="Pol_LicenseToken">Configure Enterprise License Token (Higher-Precedence Override)</string>
      <string id="Pol_LicenseToken_Help">Provisions a higher-precedence enterprise license token under HKLM\\SOFTWARE\\Policies\\SWEEPRCleaner\\LicenseToken.</string>
      <string id="Pol_DisableTelemetry">Lock Zero-Telemetry / Offline Diagnostic Mode</string>
      <string id="Pol_DisableTelemetry_Help">Locks SWEEPR Cleaner into Zero-Telemetry / Offline Mode (recommended: ${org.telemetry_locked_off ? "1" : "0"}).</string>
      <string id="Pol_DisableUpdates">Disable In-App Self-Updates</string>
      <string id="Pol_DisableUpdates_Help">Prevents in-app self-update checks on centrally managed endpoints (recommended: ${org.updates_disabled ? "1" : "0"}).</string>
      <string id="Pol_QuarantineBudgetGB">Lock Undo Quarantine Storage Budget (GB)</string>
      <string id="Pol_QuarantineBudgetGB_Help">Locks the 7-day Undo Quarantine disk budget in GB (0 disables; 2-10 GB cap; org default: ${Number(org.quarantine_budget_gb ?? 5)}).</string>
      <string id="Pol_DisableScheduledClean">Disable Scheduled Background Cleaning</string>
      <string id="Pol_DisableScheduledClean_Help">Blocks users from enabling scheduled background cleaning (org setting: ${org.scheduled_clean_disabled ? "1" : "0"}).</string>
    </stringTable>
    <presentationTable>
      <presentation id="Pres_ActivationToken">
        <textBox refId="ActivationToken_Text">
          <label>Activation Token (ptk_org_..., ptk_..., or Ed25519 JWS):</label>${safeToken ? `\n          <defaultValue>${safeToken}</defaultValue>` : ""}
        </textBox>
      </presentation>
      <presentation id="Pres_LicenseToken">
        <textBox refId="LicenseToken_Text">
          <label>Enterprise License Token (Higher Precedence; JWS or ptk_org_...):</label>
        </textBox>
      </presentation>
      <presentation id="Pres_QuarantineBudgetGB">
        <decimalTextBox refId="QuarantineBudgetGB_Dec" defaultValue="${Number(org.quarantine_budget_gb ?? 5)}" spinStep="1">Quarantine Storage Budget in GB (0 = OS Recycle Bin, 2-10 = GB cap):</decimalTextBox>
      </presentation>
    </presentationTable>
  </resources>
</policyDefinitionResources>
`;
}

function buildOrgMobileconfigXml(org: OrganizationRecord, tokenValue: string): string {
  const safeOrgName = escapeXml(org.name);
  const safeOrgId = escapeXml(org.id.replace(/[^a-zA-Z0-9.-]/g, "-"));
  const safeToken = escapeXml(tokenValue);
  const disableTelemetryBool = org.telemetry_locked_off ? "<true/>" : "<false/>";
  const disableUpdatesBool = org.updates_disabled ? "<true/>" : "<false/>";
  const disableScheduledBool = org.scheduled_clean_disabled ? "<true/>" : "<false/>";
  const quarantineBudgetGb = Number.isFinite(org.quarantine_budget_gb)
    ? Math.max(0, Math.min(10, Math.round(org.quarantine_budget_gb)))
    : 5;

  const prefDict = `<dict>
                <key>ActivationToken</key>
                <string>${safeToken}</string>
                <key>DisableScheduledClean</key>
                ${disableScheduledBool}
                <key>DisableTelemetry</key>
                ${disableTelemetryBool}
                <key>DisableUpdates</key>
                ${disableUpdatesBool}
                <key>QuarantineBudgetGB</key>
                <integer>${quarantineBudgetGb}</integer>
              </dict>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>PayloadContent</key>
      <dict>
        <key>com.sweepr.cleaner</key>
        <dict>
          <key>Forced</key>
          <array>
            <dict>
              <key>mcx_preference_settings</key>
              ${prefDict}
            </dict>
          </array>
        </dict>
        <key>com.sweepr.app</key>
        <dict>
          <key>Forced</key>
          <array>
            <dict>
              <key>mcx_preference_settings</key>
              ${prefDict}
            </dict>
          </array>
        </dict>
      </dict>
      <key>PayloadDescription</key>
      <string>Enforces enterprise license activation and managed policy settings for SWEEPR Cleaner Desktop (${safeOrgName}).</string>
      <key>PayloadDisplayName</key>
      <string>SWEEPR Cleaner Managed Preferences (${safeOrgName})</string>
      <key>PayloadEnabled</key>
      <true/>
      <key>PayloadIdentifier</key>
      <string>com.sweepr.cleaner.enterprise.${safeOrgId}.preferences</string>
      <key>PayloadType</key>
      <string>com.apple.ManagedClient.preferences</string>
      <key>PayloadUUID</key>
      <string>5A98009C-E741-4B72-AE6B-D8B604127EB0</string>
      <key>PayloadVersion</key>
      <integer>1</integer>
    </dict>
  </array>
  <key>PayloadDescription</key>
  <string>Configures enterprise license activation and endpoint policy controls for ${safeOrgName} on managed macOS devices.</string>
  <key>PayloadDisplayName</key>
  <string>SWEEPR Cleaner Enterprise (${safeOrgName})</string>
  <key>PayloadIdentifier</key>
  <string>com.sweepr.cleaner.enterprise.${safeOrgId}.profile</string>
  <key>PayloadOrganization</key>
  <string>${safeOrgName}</string>
  <key>PayloadRemovalDisallowed</key>
  <false/>
  <key>PayloadScope</key>
  <string>System</string>
  <key>PayloadType</key>
  <string>Configuration</string>
  <key>PayloadUUID</key>
  <string>4E8BC484-1C08-46FF-95B5-D12FF8B84B07</string>
  <key>PayloadVersion</key>
  <integer>1</integer>
</dict>
</plist>
`;
}

export function createEnterpriseRouter(deps: EnterpriseRouterDeps) {
  const { repo, config, sessionSecret, isHttps, now, sessionAccountId, clientIp, isEntitled } = deps;
  const router = new Hono();
  const limitOrgAuth = createRateLimiter(20, 15 * 60 * 1000);
  const limitOrgWrite = createRateLimiter(120, 10 * 60 * 1000);

  type OrgAuthResult =
    | { ok: true; org: OrganizationRecord; authMethod: "org_key" | "org_cookie" | "bearer" | "portal_cookie" }
    | { ok: false; status: 401 | 403; error: string };

  async function resolveOrgAuth(c: Context): Promise<OrgAuthResult> {
    const xAdminKey = (c.req.header("x-org-admin-token") ?? "").trim();
    const authHeader = (c.req.header("authorization") ?? "").trim();
    const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    // 1. Explicit Org Admin Key (X-Org-Admin-Token or Authorization: Bearer org_adm_...)
    const rawOrgKey = xAdminKey || (bearer.startsWith("org_adm_") ? bearer : "");
    if (rawOrgKey) {
      const verified = repo.verifyOrgAdminToken(rawOrgKey);
      if (!verified) {
        return { ok: false, status: 401, error: "invalid_admin_key" };
      }
      return { ok: true, org: verified.org, authMethod: "org_key" };
    }

    // 2. Primary Account Bearer token (strictly reject managed device tokens!)
    if (bearer) {
      const bearerHash = sha256(bearer);
      if (repo.deviceTokenOwner(bearerHash)) {
        return { ok: false, status: 403, error: "device_token_forbidden" };
      }
      const account = repo.accountByTokenHash(bearerHash);
      if (!account) {
        return { ok: false, status: 401, error: "unauthorized" };
      }
      const ent = repo.entitlement(account.id);
      let org = repo.organizationByOwner(account.id);
      if (!org) {
        if (!ent || !isTeamPlanId(ent.plan)) {
          return { ok: false, status: 403, error: "enterprise_plan_required" };
        }
        org = repo.ensureOrganizationForAccount(account.id, {
          plan: ent.plan,
          name: account.company || account.name || undefined,
        });
      } else if (ent && isTeamPlanId(ent.plan) && ent.plan !== org.plan) {
        org = repo.ensureOrganizationForAccount(account.id, { plan: ent.plan });
      }
      return { ok: true, org, authMethod: "bearer" };
    }

    // 3. Signed HTTP-only sweepr_org_session cookie
    const orgSessRaw = await getSignedCookie(c, sessionSecret, ORG_SESSION_COOKIE);
    if (typeof orgSessRaw === "string" && orgSessRaw.length > 0) {
      const parts = orgSessRaw.split(".");
      if (parts.length === 4) {
        const [orgId, tokenId, expStr, hashPrefix] = parts;
        const expSec = Number(expStr);
        if (orgId && tokenId && Number.isFinite(expSec) && expSec > now()) {
          const org = repo.organizationById(orgId);
          const tokenRecord = repo.orgAdminTokenById(orgId, tokenId);
          if (
            org &&
            tokenRecord &&
            !tokenRecord.revoked &&
            safeEqual(tokenRecord.token_hash.slice(0, 16), hashPrefix)
          ) {
            return { ok: true, org, authMethod: "org_cookie" };
          }
        }
      }
    }

    // 4. Customer Portal signed sweepr_session cookie
    const portalAccId = await sessionAccountId(c);
    if (portalAccId) {
      const account = repo.accountById(portalAccId);
      if (account) {
        const ent = repo.entitlement(account.id);
        let org = repo.organizationByOwner(account.id);
        if (!org) {
          if (!ent || !isTeamPlanId(ent.plan)) {
            return { ok: false, status: 403, error: "enterprise_plan_required" };
          }
          org = repo.ensureOrganizationForAccount(account.id, {
            plan: ent.plan,
            name: account.company || account.name || undefined,
          });
        } else if (ent && isTeamPlanId(ent.plan) && ent.plan !== org.plan) {
          org = repo.ensureOrganizationForAccount(account.id, { plan: ent.plan });
        }
        return { ok: true, org, authMethod: "portal_cookie" };
      }
    }

    return { ok: false, status: 401, error: "unauthorized" };
  }

  async function requireOrgAdmin(
    c: Context,
    isMutation = false
  ): Promise<{ ok: true; org: OrganizationRecord } | { ok: false; response: Response }> {
    const res = await resolveOrgAuth(c);
    if (!res.ok) {
      return { ok: false, response: c.json({ ok: false, error: res.error }, res.status) };
    }
    if (isMutation) {
      const hasCookie = Boolean(c.req.header("cookie"));
      if (res.authMethod === "org_cookie" || res.authMethod === "portal_cookie" || hasCookie) {
        if (!isSameOriginRequest(c, config.publicUrl, config.trustProxy)) {
          return { ok: false, response: c.json({ ok: false, error: "forbidden_origin" }, 403) };
        }
      }
    }
    const ent = repo.entitlement(res.org.owner_account_id);
    const syncedOrg =
      ent && isTeamPlanId(ent.plan) && ent.plan !== res.org.plan
        ? repo.ensureOrganizationForAccount(res.org.owner_account_id, { plan: ent.plan })
        : res.org;
    return { ok: true, org: syncedOrg };
  }

  function buildOrgSummaryPayload(org: OrganizationRecord) {
    const ent = repo.entitlement(org.owner_account_id);
    const devices = repo.listOrgDevices(org.owner_account_id);
    const seatMax = isTeamPlanId(ent?.plan) ? getMaxDevicesForPlan(ent?.plan, org.seat_limit) : org.seat_limit;
    const seatsUsed = devices.length;
    const active = isEntitled(ent, now(), config.pastDueGraceDays);
    return {
      ok: true,
      organization: {
        id: org.id,
        owner_account_id: org.owner_account_id,
        name: org.name,
        domain: org.domain,
        plan: org.plan,
        seat_limit: seatMax,
        telemetry_locked_off: Boolean(org.telemetry_locked_off),
        updates_disabled: Boolean(org.updates_disabled),
        quarantine_budget_gb: Number(org.quarantine_budget_gb ?? 5),
        scheduled_clean_disabled: Boolean(org.scheduled_clean_disabled),
        created_at: org.created_at,
        updated_at: org.updated_at,
      },
      billing: {
        active,
        status: ent?.status ?? "none",
        plan: ent?.plan ?? org.plan,
        current_period_end: ent?.current_period_end ?? null,
        cancel_at_period_end: Boolean(ent?.cancel_at_period_end),
      },
      seats_used: seatsUsed,
      seats_max: seatMax,
      usedDevices: seatsUsed,
      maxDevices: seatMax,
      devices_used: seatsUsed,
      devices_max: seatMax,
      seatLimit: seatMax,
      devices,
      mdm_tokens: repo.listOrgMdmTokens(org.id),
      admin_keys: repo.listOrgAdminTokens(org.id),
    };
  }

  async function readJsonObj(c: Context): Promise<Record<string, any> | null> {
    const raw = await c.req.json().catch(() => null);
    return raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, any>) : null;
  }

  // ---------- Org Auth Endpoints ----------

  router.post("/v1/org/auth/login", async (c) => {
    if (!limitOrgAuth.hit(clientIp(c))) {
      return c.json({ ok: false, error: "rate_limited" }, 429);
    }
    const hasBrowserCsrfSignal = Boolean(
      c.req.header("origin") ||
        c.req.header("cookie") ||
        c.req.header("sec-fetch-site") ||
        c.req.header("referer")
    );
    if (hasBrowserCsrfSignal && !isSameOriginRequest(c, config.publicUrl, config.trustProxy)) {
      return c.json({ ok: false, error: "forbidden_origin" }, 403);
    }
    const body = (await readJsonObj(c)) ?? {};
    const authHeader = (c.req.header("authorization") ?? "").trim();
    const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    const rawKey = String(body.token ?? body.admin_key ?? body.key ?? bearer ?? "").trim();
    const verified = repo.verifyOrgAdminToken(rawKey);
    if (!verified) {
      return c.json({ ok: false, error: "invalid_admin_key" }, 401);
    }

    const expSec = now() + 86400 * 7;
    const hashPrefix = verified.tokenRecord.token_hash.slice(0, 16);
    await setSignedCookie(
      c,
      ORG_SESSION_COOKIE,
      `${verified.org.id}.${verified.tokenRecord.id}.${expSec}.${hashPrefix}`,
      sessionSecret,
      {
        path: "/",
        httpOnly: true,
        sameSite: "Lax",
        secure: isHttps,
        maxAge: 86400 * 7,
      }
    );

    return c.json(buildOrgSummaryPayload(verified.org));
  });

  router.post("/v1/org/auth/logout", (c) => {
    if (c.req.header("cookie") && !isSameOriginRequest(c, config.publicUrl, config.trustProxy)) {
      return c.json({ ok: false, error: "forbidden_origin" }, 403);
    }
    deleteCookie(c, ORG_SESSION_COOKIE, { path: "/", secure: isHttps, httpOnly: true, sameSite: "Lax" });
    return c.json({ ok: true });
  });

  // ---------- Org Summary & Settings ----------

  const handleSummary = async (c: Context) => {
    const auth = await requireOrgAdmin(c, false);
    if (!auth.ok) return auth.response;
    return c.json(buildOrgSummaryPayload(auth.org));
  };

  router.get("/v1/org/summary", handleSummary);
  router.get("/api/enterprise/overview", handleSummary);
  router.get("/api/enterprise/seats", handleSummary);

  router.patch("/v1/org/settings", async (c) => {
    const auth = await requireOrgAdmin(c, true);
    if (!auth.ok) return auth.response;
    if (!limitOrgWrite.hit(auth.org.id)) return c.json({ ok: false, error: "rate_limited" }, 429);
    const body = await readJsonObj(c);
    if (!body) return c.json({ ok: false, error: "invalid_body" }, 400);

    const updated = repo.updateOrganizationSettings(auth.org.id, {
      ...(typeof body.name === "string" ? { name: body.name } : {}),
      ...(body.domain === null || typeof body.domain === "string" ? { domain: body.domain } : {}),
      ...(typeof body.telemetry_locked_off === "boolean" ? { telemetry_locked_off: body.telemetry_locked_off } : {}),
      ...(typeof body.updates_disabled === "boolean" ? { updates_disabled: body.updates_disabled } : {}),
      ...(typeof body.quarantine_budget_gb === "number" ? { quarantine_budget_gb: body.quarantine_budget_gb } : {}),
      ...(typeof body.scheduled_clean_disabled === "boolean"
        ? { scheduled_clean_disabled: body.scheduled_clean_disabled }
        : {}),
    });
    return c.json(buildOrgSummaryPayload(updated ?? auth.org));
  });

  // ---------- Org Admin Key Management ----------

  router.post("/v1/org/admin-keys", async (c) => {
    const auth = await requireOrgAdmin(c, true);
    if (!auth.ok) return auth.response;
    if (!limitOrgWrite.hit(auth.org.id)) return c.json({ ok: false, error: "rate_limited" }, 429);
    const body = (await readJsonObj(c)) ?? {};
    const label = typeof body.label === "string" ? body.label : "Rotated Admin Key";
    const created = repo.createOrgAdminToken(auth.org.id, label);
    repo.addActivity({
      account_id: auth.org.owner_account_id,
      type: "org_admin_key_created",
      title: "Org Admin Key Created",
      description: `Issued Org Admin Key (${created.record.token_prefix}...)`,
      actor: "org_admin",
      metadata: { org_id: auth.org.id, key_id: created.record.id },
    });
    return c.json({
      ok: true,
      id: created.record.id,
      token: created.rawKey,
      token_prefix: created.record.token_prefix,
      label: created.record.label,
      created_at: created.record.created_at,
      admin_keys: repo.listOrgAdminTokens(auth.org.id),
    });
  });

  router.delete("/v1/org/admin-keys/:keyId", async (c) => {
    const auth = await requireOrgAdmin(c, true);
    if (!auth.ok) return auth.response;
    const keyId = String(c.req.param("keyId") ?? "").trim();
    if (!keyId) return c.json({ ok: false, error: "missing_key_id" }, 400);
    const revoked = repo.revokeOrgAdminToken(auth.org.id, keyId);
    if (!revoked) return c.json({ ok: false, error: "admin_key_not_found" }, 404);
    repo.addActivity({
      account_id: auth.org.owner_account_id,
      type: "org_admin_key_revoked",
      title: "Org Admin Key Revoked",
      description: `Revoked Org Admin Key ${keyId}`,
      actor: "org_admin",
      metadata: { org_id: auth.org.id, key_id: keyId },
    });
    return c.json({ ok: true, revoked_id: keyId, admin_keys: repo.listOrgAdminTokens(auth.org.id) });
  });

  // ---------- Seat Assignment & Device Revocation ----------

  const handleAssignSeat = async (c: Context) => {
    const auth = await requireOrgAdmin(c, true);
    if (!auth.ok) return auth.response;
    if (!limitOrgWrite.hit(auth.org.id)) return c.json({ ok: false, error: "rate_limited" }, 429);
    const ent = repo.entitlement(auth.org.owner_account_id);
    if (!ent || !isEntitled(ent, now(), config.pastDueGraceDays)) {
      return c.json({ ok: false, error: "subscription_inactive" }, 402);
    }
    const body = await readJsonObj(c);
    if (!body) return c.json({ ok: false, error: "invalid_body" }, 400);

    const rawDeviceId = typeof body.device_id === "string" ? body.device_id.trim() : "";
    const deviceId = rawDeviceId || `seat_${randomToken(12)}`;
    if (!DEVICE_RE.test(deviceId)) {
      return c.json({ ok: false, error: "invalid_device_id" }, 400);
    }

    const rawEmail = body.assigned_email ?? body.email;
    let assignedEmail: string | null = null;
    if (rawEmail !== undefined && rawEmail !== null && String(rawEmail).trim() !== "") {
      assignedEmail = normalizeEmail(rawEmail);
      if (!assignedEmail) return c.json({ ok: false, error: "invalid_email" }, 400);
    }

    const seatLabel =
      typeof (body.seat_label ?? body.label) === "string"
        ? String(body.seat_label ?? body.label).trim().slice(0, 80) || null
        : null;
    const deviceType = body.device_type === "mobile" ? "mobile" : "pc";
    const deviceName = typeof body.device_name === "string" ? body.device_name : null;
    const platform = typeof body.platform === "string" ? body.platform : null;

    const seatMax = isTeamPlanId(ent.plan) ? getMaxDevicesForPlan(ent.plan, auth.org.seat_limit) : auth.org.seat_limit;

    const result = repo.assignOrgSeat(auth.org.owner_account_id, {
      deviceId,
      seatLimit: seatMax,
      assignedEmail,
      seatLabel,
      deviceType,
      deviceName,
      platform,
    });
    if (!result.ok) {
      const devices = repo.listOrgDevices(auth.org.owner_account_id);
      return c.json(
        {
          ok: false,
          error: result.error,
          status: result.error,
          seats_used: devices.length,
          seats_max: seatMax,
          usedDevices: devices.length,
          maxDevices: seatMax,
        },
        result.error === "device_limit" ? 403 : 400
      );
    }

    const devices = repo.listOrgDevices(auth.org.owner_account_id);
    return c.json({
      ok: true,
      device: result.device,
      seats_used: devices.length,
      seats_max: seatMax,
      usedDevices: devices.length,
      maxDevices: seatMax,
      devices_used: devices.length,
      devices_max: seatMax,
      devices,
    });
  };

  router.post("/v1/org/seats/assign", handleAssignSeat);
  router.post("/api/enterprise/seats/assign", handleAssignSeat);

  const handleRevokeDevice = async (c: Context, deviceIdArg?: string) => {
    const auth = await requireOrgAdmin(c, true);
    if (!auth.ok) return auth.response;
    if (!limitOrgWrite.hit(auth.org.id)) return c.json({ ok: false, error: "rate_limited" }, 429);

    let deviceId = (deviceIdArg ?? "").trim();
    if (!deviceId) {
      const body = await readJsonObj(c);
      deviceId = String(body?.device_id ?? body?.deviceId ?? "").trim();
    }
    if (!deviceId) {
      return c.json({ ok: false, error: "missing_device_id" }, 400);
    }

    const removed = repo.removeOrgDevice(auth.org.owner_account_id, deviceId, "org_admin");
    if (!removed) {
      return c.json({ ok: false, error: "device_not_found" }, 404);
    }

    const ent = repo.entitlement(auth.org.owner_account_id);
    const seatMax = isTeamPlanId(ent?.plan) ? getMaxDevicesForPlan(ent?.plan, auth.org.seat_limit) : auth.org.seat_limit;
    const devices = repo.listOrgDevices(auth.org.owner_account_id);
    return c.json({
      ok: true,
      revoked_device_id: deviceId,
      seats_used: devices.length,
      seats_max: seatMax,
      usedDevices: devices.length,
      maxDevices: seatMax,
      devices_used: devices.length,
      devices_max: seatMax,
      devices,
    });
  };

  router.delete("/v1/org/seats/:deviceId", (c) => handleRevokeDevice(c, c.req.param("deviceId")));
  router.delete("/api/enterprise/devices/:deviceId", (c) => handleRevokeDevice(c, c.req.param("deviceId")));
  router.delete("/api/enterprise/seats/:deviceId", (c) => handleRevokeDevice(c, c.req.param("deviceId")));
  router.post("/api/enterprise/devices/revoke", (c) => handleRevokeDevice(c));

  // ---------- Multi-Use MDM Token Management ----------

  router.post("/v1/org/mdm-tokens", async (c) => {
    const auth = await requireOrgAdmin(c, true);
    if (!auth.ok) return auth.response;
    if (!limitOrgWrite.hit(auth.org.id)) return c.json({ ok: false, error: "rate_limited" }, 429);
    const ent = repo.entitlement(auth.org.owner_account_id);
    if (!ent || !isEntitled(ent, now(), config.pastDueGraceDays)) {
      return c.json({ ok: false, error: "subscription_inactive" }, 402);
    }
    const body = (await readJsonObj(c)) ?? {};
    const label = typeof body.label === "string" ? body.label : "Default Fleet Policy";
    const maxUses =
      body.max_uses !== undefined && body.max_uses !== null && Number.isFinite(Number(body.max_uses))
        ? Number(body.max_uses)
        : null;
    const ttlDays =
      body.ttl_days !== undefined && body.ttl_days !== null && Number.isFinite(Number(body.ttl_days))
        ? Number(body.ttl_days)
        : null;

    const created = repo.createOrgMdmToken(auth.org.id, { label, maxUses, ttlDays });
    repo.addActivity({
      account_id: auth.org.owner_account_id,
      type: "org_mdm_token_created",
      title: "MDM Deployment Token Generated",
      description: `Generated multi-use MDM token (${created.record.token_prefix}...)`,
      actor: "org_admin",
      metadata: { org_id: auth.org.id, token_id: created.record.id, label: created.record.label },
    });

    return c.json({
      ok: true,
      id: created.record.id,
      token: created.rawToken,
      token_prefix: created.record.token_prefix,
      label: created.record.label,
      max_uses: created.record.max_uses,
      uses_count: created.record.uses_count,
      expires_at: created.record.expires_at,
      created_at: created.record.created_at,
      mdm_tokens: repo.listOrgMdmTokens(auth.org.id),
    });
  });

  router.delete("/v1/org/mdm-tokens/:tokenId", async (c) => {
    const auth = await requireOrgAdmin(c, true);
    if (!auth.ok) return auth.response;
    const tokenId = String(c.req.param("tokenId") ?? "").trim();
    if (!tokenId) return c.json({ ok: false, error: "missing_token_id" }, 400);
    const revoked = repo.revokeOrgMdmToken(auth.org.id, tokenId);
    if (!revoked) return c.json({ ok: false, error: "mdm_token_not_found" }, 404);
    repo.addActivity({
      account_id: auth.org.owner_account_id,
      type: "org_mdm_token_revoked",
      title: "MDM Deployment Token Revoked",
      description: `Revoked MDM token ${tokenId}`,
      actor: "org_admin",
      metadata: { org_id: auth.org.id, token_id: tokenId },
    });
    return c.json({ ok: true, revoked_id: tokenId, mdm_tokens: repo.listOrgMdmTokens(auth.org.id) });
  });

  // ---------- CSV & MDM Policy Exports ----------

  const handleExportCsv = async (c: Context) => {
    const auth = await requireOrgAdmin(c, false);
    if (!auth.ok) return auth.response;
    const devices = repo.listOrgDevices(auth.org.owner_account_id);
    const header = "device_id,device_name,device_type,platform,assigned_email,seat_label,status,first_seen,last_seen";
    const rows = devices.map((d) =>
      [
        d.id,
        d.device_name || "",
        d.type || "pc",
        d.platform || "",
        d.assigned_email || "",
        d.seat_label || "",
        d.revoked ? "revoked" : "active",
        d.first_seen ? new Date(d.first_seen * 1000).toISOString() : "",
        d.last_seen ? new Date(d.last_seen * 1000).toISOString() : "",
      ]
        .map(formatCsvCell)
        .join(",")
    );
    const csv = [header, ...rows].join("\r\n") + "\r\n";
    c.header("Content-Type", "text/csv; charset=utf-8");
    c.header("Content-Disposition", 'attachment; filename="sweepr-enterprise-seats.csv"');
    c.header("Cache-Control", "private, no-store");
    return c.body(csv);
  };

  router.get("/v1/org/export/csv", handleExportCsv);
  router.get("/api/enterprise/export.csv", handleExportCsv);

  const handleExportMdm = async (c: Context) => {
    const auth = await requireOrgAdmin(c, false);
    if (!auth.ok) return auth.response;

    const format = String(c.req.query("format") ?? "").trim().toLowerCase();
    const rawTokenParam = String(c.req.query("token") ?? "").trim();
    const tokenValue =
      rawTokenParam && /^[A-Za-z0-9_.-]{8,256}$/.test(rawTokenParam)
        ? rawTokenParam
        : "ptk_REPLACE_WITH_PORTAL_TOKEN";

    const admxXml = buildOrgAdmxXml(auth.org);
    const admlXml = buildOrgAdmlXml(auth.org, tokenValue);
    const mobileconfigXml = buildOrgMobileconfigXml(auth.org, tokenValue);

    c.header("Cache-Control", "private, no-store");

    if (format === "admx") {
      c.header("Content-Type", "application/xml; charset=utf-8");
      c.header("Content-Disposition", 'attachment; filename="SWEEPRCleaner.admx"');
      return c.body(admxXml);
    }
    if (format === "adml") {
      c.header("Content-Type", "application/xml; charset=utf-8");
      c.header("Content-Disposition", 'attachment; filename="SWEEPRCleaner.adml"');
      return c.body(admlXml);
    }
    if (format === "mobileconfig") {
      c.header("Content-Type", "application/x-apple-aspen-config; charset=utf-8");
      c.header("Content-Disposition", 'attachment; filename="SWEEPRCleaner-Enterprise.mobileconfig"');
      return c.body(mobileconfigXml);
    }

    const summary = buildOrgSummaryPayload(auth.org);
    return c.json({
      ok: true,
      organization: summary.organization,
      seats_used: summary.seats_used,
      seats_max: summary.seats_max,
      usedDevices: summary.usedDevices,
      maxDevices: summary.maxDevices,
      devices: summary.devices,
      policy: {
        windows_registry_key: "HKLM\\SOFTWARE\\Policies\\SWEEPRCleaner",
        macos_preference_domain: "com.sweepr.cleaner",
        settings: {
          ActivationToken: tokenValue,
          DisableTelemetry: summary.organization.telemetry_locked_off ? 1 : 0,
          DisableUpdates: summary.organization.updates_disabled ? 1 : 0,
          QuarantineBudgetGB: summary.organization.quarantine_budget_gb,
          DisableScheduledClean: summary.organization.scheduled_clean_disabled ? 1 : 0,
        },
      },
      admx_xml: admxXml,
      adml_xml: admlXml,
      mobileconfig_xml: mobileconfigXml,
    });
  };

  router.get("/v1/org/export/mdm", handleExportMdm);
  router.get("/api/enterprise/mdm-export", handleExportMdm);

  return router;
}
