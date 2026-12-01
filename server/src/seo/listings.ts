import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkBacklink, fetchPublicUrlSafe } from "./backlinks.js";
import type { SeoStore } from "./store.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PAD_XML_PATH = resolve(__dirname, "../../public/pad.xml");
const TAURI_CONF_PATH = resolve(__dirname, "../../../app/src-tauri/tauri.conf.json");

export interface DirectoryListingRow {
  platform_id: string;
  platform_name: string;
  listing_url: string;
  expected_version: string;
  detected_version: string | null;
  version_status: "current" | "stale" | "pending_submission" | "blocked" | "unverified" | "requires_payment";
  detected_rating: string | null;
  backlink_status: string;
  found_href: string | null;
  http_status: number | null;
  crm_task_status: "none" | "open" | "resolved";
  crm_task_note: string | null;
  last_checked_at: number | null;
  updated_at: number;
}

export const DEFAULT_DIRECTORY_LISTINGS: Array<{
  platform_id: string;
  platform_name: string;
  listing_url: string;
}> = [
  {
    platform_id: "pad_xml",
    platform_name: "Official PAD XML 4.0 Syndication Feed",
    listing_url: "https://sweeprcleaner.com/pad.xml",
  },
  {
    platform_id: "winget",
    platform_name: "Windows Package Manager (Sweepr.SweeprCleaner)",
    listing_url: "https://github.com/microsoft/winget-pkgs/tree/master/manifests/s/Sweepr/SweeprCleaner",
  },
  {
    platform_id: "scoop",
    platform_name: "Scoop Bucket (BenCook1996/scoop-sweepr)",
    listing_url: "https://github.com/BenCook1996/scoop-sweepr",
  },
  {
    platform_id: "github_release",
    platform_name: "GitHub Releases (sweepr-desktop v0.1.0)",
    listing_url: "https://github.com/BenCook1996/sweepr-desktop/releases/tag/v0.1.0",
  },
  {
    platform_id: "chocolatey",
    platform_name: "Chocolatey Community Repository",
    listing_url: "https://community.chocolatey.org/packages",
  },
  {
    platform_id: "microsoft_store",
    platform_name: "Microsoft Store (Windows 10/11)",
    listing_url: "https://apps.microsoft.com",
  },
  {
    platform_id: "majorgeeks",
    platform_name: "MajorGeeks System Utilities",
    listing_url: "https://www.majorgeeks.com",
  },
  {
    platform_id: "softpedia",
    platform_name: "Softpedia Windows System Cleaning",
    listing_url: "https://www.softpedia.com/user/submit.shtml",
  },
  {
    platform_id: "alternativeto",
    platform_name: "AlternativeTo (CCleaner & BleachBit Alternatives)",
    listing_url: "https://alternativeto.net/software/sweeprcleaner/",
  },
  {
    platform_id: "saashub",
    platform_name: "SaaSHub Software Directory",
    listing_url: "https://www.saashub.com/sweepr-cleaner",
  },
  {
    platform_id: "filehorse",
    platform_name: "FileHorse Windows Utilities",
    listing_url: "https://www.filehorse.com/contact/",
  },
  {
    platform_id: "sourceforge",
    platform_name: "SourceForge Software Directory",
    listing_url: "https://sourceforge.net/software/vendors/new",
  },
  {
    platform_id: "download3k",
    platform_name: "Download3K Software Directory",
    listing_url: "https://www.download3k.com/submit.php",
  },
  {
    platform_id: "soft112",
    platform_name: "Soft112 Software Directory",
    listing_url: "https://www.soft112.com/submit-software.html",
  },
  {
    platform_id: "downloadcrew",
    platform_name: "DownloadCrew Software Directory",
    listing_url: "https://www.downloadcrew.com/user/feedback",
  },
];

export function readCurrentReleaseVersion(): string {
  if (existsSync(PAD_XML_PATH)) {
    try {
      const xml = readFileSync(PAD_XML_PATH, "utf8");
      const m = xml.match(/<Program_Version>\s*([^<\s]+)\s*<\/Program_Version>/i);
      if (m?.[1]) return m[1].trim();
    } catch {
      /* fallback */
    }
  }
  if (existsSync(TAURI_CONF_PATH)) {
    try {
      const conf = JSON.parse(readFileSync(TAURI_CONF_PATH, "utf8")) as { version?: string };
      if (conf.version) return conf.version.trim();
    } catch {
      /* fallback */
    }
  }
  return "0.1.0";
}

export function extractVersionAndRatingFromHtml(html: string): {
  detected_version: string | null;
  detected_rating: string | null;
  has_unsigned_flag: boolean;
} {
  if (typeof html !== "string") {
    return { detected_version: null, detected_rating: null, has_unsigned_flag: false };
  }
  let detectedVersion: string | null = null;
  let detectedRating: string | null = null;

  // 1. Check PAD XML <Program_Version>
  const padMatch = html.match(/<Program_Version>\s*([0-9]+\.[0-9]+\.[0-9]+)\s*<\/Program_Version>/i);
  if (padMatch?.[1]) {
    detectedVersion = padMatch[1];
  }

  // 2. Check JSON-LD softwareVersion / ratingValue
  if (!detectedVersion) {
    const svMatch = html.match(/"softwareVersion"\s*:\s*"v?([0-9]+\.[0-9]+\.[0-9]+)"/i);
    if (svMatch?.[1]) detectedVersion = svMatch[1];
  }
  const ratingMatch =
    html.match(/"ratingValue"\s*:\s*"?([0-9]+(?:\.[0-9]+)?)"?/i) ||
    html.match(/itemprop=["']ratingValue["'][^>]*>\s*([0-9]+(?:\.[0-9]+)?)\s*</i) ||
    html.match(/([0-9]\.[0-9])\s*\/\s*5(?:\s*stars)?/i);
  if (ratingMatch?.[1]) {
    detectedRating = `${ratingMatch[1]}/5`;
  }

  // 3. Check visible version strings (only when HTML mentions Sweepr to avoid false matches like Bootstrap v5.3.1)
  if (!detectedVersion && /sweepr/i.test(html)) {
    const verMatch =
      html.match(/(?:version|release|sweepr(?:\s+cleaner)?)\s*[:\-]?\s*v?([0-9]+\.[0-9]+\.[0-9]+)/i) ||
      html.match(/\bv([0-9]+\.[0-9]+\.[0-9]+)\b/);
    if (verMatch?.[1]) detectedVersion = verMatch[1];
  }

  // 4. Detect stale "v0.1.0 unsigned" or "Unknown Publisher" warnings on directory pages
  const hasUnsignedFlag = /\b(?:v?[0-9]+\.[0-9]+\.[0-9]+\s+unsigned|unsigned\s+(?:binary|build|installer|version|executable)|unknown\s+publisher|unverified\s+publisher)\b/i.test(
    html
  );

  return {
    detected_version: detectedVersion,
    detected_rating: detectedRating,
    has_unsigned_flag: hasUnsignedFlag,
  };
}

export function ensureDirectoryListingsSeeded(store: SeoStore) {
  const expectedVersion = readCurrentReleaseVersion();
  const now = Math.floor(Date.now() / 1000);
  const stmt = store.db.prepare(`
    INSERT OR IGNORE INTO seo_directory_listings (
      platform_id, platform_name, listing_url, expected_version,
      version_status, backlink_status, crm_task_status, updated_at
    ) VALUES (?, ?, ?, ?, 'unverified', 'unverified', 'none', ?)
  `);
  for (const item of DEFAULT_DIRECTORY_LISTINGS) {
    stmt.run(item.platform_id, item.platform_name, item.listing_url, expectedVersion, now);
  }
  store.db
    .prepare("UPDATE seo_directory_listings SET expected_version = ? WHERE expected_version != ?")
    .run(expectedVersion, expectedVersion);
}

export function listDirectoryListings(store: SeoStore): DirectoryListingRow[] {
  ensureDirectoryListingsSeeded(store);
  return store.db
    .prepare("SELECT * FROM seo_directory_listings ORDER BY platform_id ASC")
    .all() as unknown as DirectoryListingRow[];
}

export function upsertDirectoryListing(
  store: SeoStore,
  input: {
    platform_id: string;
    platform_name?: string;
    listing_url: string;
    expected_version?: string;
    version_status?: DirectoryListingRow["version_status"];
    crm_task_status?: DirectoryListingRow["crm_task_status"];
    crm_task_note?: string | null;
  }
): DirectoryListingRow {
  ensureDirectoryListingsSeeded(store);
  const now = Math.floor(Date.now() / 1000);
  const expected = input.expected_version?.trim() || readCurrentReleaseVersion();
  const id = input.platform_id.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
  const name = input.platform_name?.trim() || id;
  const existing = store.db
    .prepare("SELECT * FROM seo_directory_listings WHERE platform_id = ?")
    .get(id) as DirectoryListingRow | undefined;

  const nextVersionStatus: DirectoryListingRow["version_status"] =
    input.version_status ?? existing?.version_status ?? "unverified";
  const nextTaskStatus: DirectoryListingRow["crm_task_status"] =
    input.crm_task_status ?? existing?.crm_task_status ?? "none";
  const nextTaskNote: string | null =
    input.crm_task_note !== undefined
      ? (input.crm_task_note ? input.crm_task_note.trim() : null)
      : (existing?.crm_task_note ?? null);
  const cleanUrl = input.listing_url.trim();

  store.db
    .prepare(
      `INSERT INTO seo_directory_listings (
         platform_id, platform_name, listing_url, expected_version,
         version_status, backlink_status, crm_task_status, crm_task_note, updated_at
       ) VALUES (?, ?, ?, ?, ?, 'unverified', ?, ?, ?)
       ON CONFLICT(platform_id) DO UPDATE SET
         platform_name = COALESCE(?, seo_directory_listings.platform_name),
         listing_url = excluded.listing_url,
         expected_version = excluded.expected_version,
         version_status = excluded.version_status,
         crm_task_status = excluded.crm_task_status,
         crm_task_note = excluded.crm_task_note,
         updated_at = excluded.updated_at`
    )
    .run(
      id,
      name,
      cleanUrl,
      expected,
      nextVersionStatus,
      nextTaskStatus,
      nextTaskNote,
      now,
      input.platform_name?.trim() || null
    );

  if (nextTaskStatus === "resolved") {
    try {
      const outStatus = nextVersionStatus === "requires_payment" ? "requires_payment" : "delivered";
      store.db
        .prepare("UPDATE outreach_logs SET status = ?, category = ? WHERE url = ? AND how = 'A5 Listing Freshness Monitor'")
        .run(outStatus, nextTaskNote, cleanUrl);
    } catch {
      /* ignore if outreach_logs schema differs */
    }
  }

  return store.db.prepare("SELECT * FROM seo_directory_listings WHERE platform_id = ?").get(id) as unknown as DirectoryListingRow;
}

export function isSubmissionOrRootListingUrl(rawUrl: string): boolean {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    const p = u.pathname || "/";
    if (host.endsWith("sweeprcleaner.com") && p === "/pad.xml") return false;
    if (host.includes("github.com") && /\/(?:pull|releases|scoop-sweepr|tree\/master\/manifests)\b/i.test(p)) return false;
    if (host.includes("community.chocolatey.org") && /^\/packages\/[^/]+/i.test(p)) return false;
    if (host.includes("form.asana.com")) return true;
    if (p === "/" || p === "") return true;
    return /\/(?:(?:pad_)?submit(?:-[a-z0-9_-]+)?|contact|vendors\/new|feedback)(?:[/?#.]|$)/i.test(p);
  } catch {
    return false;
  }
}

export async function checkDirectoryListings(
  store: SeoStore,
  opts: {
    targetDomain?: string;
    expectedVersion?: string;
    platformId?: string;
    customHtmlByPlatform?: Record<string, { html: string; httpStatus?: number; hasBacklink?: boolean; foundHref?: string }>;
  } = {}
) {
  ensureDirectoryListingsSeeded(store);
  const expectedVersion = opts.expectedVersion?.trim() || readCurrentReleaseVersion();
  const targetDomain = (opts.targetDomain || "sweeprcleaner.com").toLowerCase().replace(/^www\./, "");
  const all = listDirectoryListings(store).filter((r) => !opts.platformId || r.platform_id === opts.platformId);
  const now = Math.floor(Date.now() / 1000);

  const results: DirectoryListingRow[] = [];
  let staleCount = 0;
  let currentCount = 0;
  let tasksCreated = 0;

  for (const row of all) {
    const rawInjected = opts.customHtmlByPlatform?.[row.platform_id];
    const injected =
      rawInjected && typeof rawInjected === "object" && !Array.isArray(rawInjected) && typeof rawInjected.html === "string"
        ? rawInjected
        : undefined;
    if (!injected && row.version_status === "requires_payment" && row.crm_task_status === "resolved") {
      results.push(row);
      continue;
    }

    let detectedVersion: string | null = null;
    let detectedRating: string | null = null;
    let hasUnsignedFlag = false;
    let backlinkStatus = row.backlink_status;
    let foundHref: string | null = row.found_href;
    let httpStatus: number | null = row.http_status;

    if (injected) {
      const parsed = extractVersionAndRatingFromHtml(injected.html);
      detectedVersion = parsed.detected_version;
      detectedRating = parsed.detected_rating;
      hasUnsignedFlag = parsed.has_unsigned_flag;
      httpStatus = injected.httpStatus ?? 200;
      backlinkStatus = injected.hasBacklink ? "live" : "missing";
      foundHref = injected.foundHref ?? (injected.hasBacklink ? `https://${targetDomain}` : null);
    } else if (row.platform_id === "pad_xml" && existsSync(PAD_XML_PATH)) {
      const xml = readFileSync(PAD_XML_PATH, "utf8");
      const parsed = extractVersionAndRatingFromHtml(xml);
      detectedVersion = parsed.detected_version;
      hasUnsignedFlag = parsed.has_unsigned_flag;
      httpStatus = 200;
      backlinkStatus = xml.includes(targetDomain) ? "live" : "missing";
      foundHref = `https://${targetDomain}/SWEEPRCleaner.exe`;
    } else if (isSubmissionOrRootListingUrl(row.listing_url)) {
      backlinkStatus = "needs_listing_url";
      foundHref = null;
      httpStatus = row.http_status ?? null;
      detectedVersion = null;
      hasUnsignedFlag = false;
    } else {
      const bl = await checkBacklink(row.listing_url, targetDomain, 10000);
      backlinkStatus = bl.status;
      foundHref = bl.found_href;
      httpStatus = bl.http_status;
      if (backlinkStatus !== "needs_listing_url") {
        try {
          const { res } = await fetchPublicUrlSafe(row.listing_url, 8000, 3);
          if (res.ok) {
            const text = await res.text();
            const parsed = extractVersionAndRatingFromHtml(text);
            detectedVersion = parsed.detected_version;
            detectedRating = parsed.detected_rating;
            hasUnsignedFlag = parsed.has_unsigned_flag;
          }
        } catch {
          /* ignore fetch error */
        }
      }
    }

    let versionStatus: DirectoryListingRow["version_status"] = "unverified";
    let crmTaskStatus: DirectoryListingRow["crm_task_status"] = "none";
    let crmTaskNote: string | null = null;

    if (backlinkStatus === "blocked") {
      versionStatus = "blocked";
      crmTaskStatus = "open";
      crmTaskNote = `Verify ${row.platform_name} manually in browser (WAF challenge encountered) and confirm v${expectedVersion}.`;
    } else if (hasUnsignedFlag) {
      versionStatus = "stale";
      crmTaskStatus = "open";
      crmTaskNote = `STALE UNSIGNED LISTING on ${row.platform_name}: page still flags 'v${detectedVersion || expectedVersion} unsigned' / unknown publisher. Submit signed v${expectedVersion} installer and PAD XML (https://${targetDomain}/pad.xml).`;
      staleCount += 1;
      tasksCreated += 1;
    } else if (detectedVersion === expectedVersion) {
      versionStatus = "current";
      crmTaskStatus = "resolved";
      crmTaskNote = `${row.platform_name} is up to date on v${expectedVersion}.`;
      currentCount += 1;
    } else if (detectedVersion && detectedVersion !== expectedVersion) {
      versionStatus = "stale";
      crmTaskStatus = "open";
      crmTaskNote = `STALE VERSION on ${row.platform_name}: displaying v${detectedVersion} instead of v${expectedVersion}. Submit updated PAD XML (https://${targetDomain}/pad.xml) or signed installer.`;
      staleCount += 1;
      tasksCreated += 1;
    } else {
      versionStatus = "pending_submission";
      crmTaskStatus = "open";
      crmTaskNote =
        backlinkStatus === "needs_listing_url"
          ? `Submit SWEEPR Cleaner v${expectedVersion} to ${row.platform_name} using https://${targetDomain}/pad.xml and update listing_url to the deep product page.`
          : `Listing on ${row.platform_name} missing version string v${expectedVersion} or backlink (${backlinkStatus}).`;
      tasksCreated += 1;
    }

    store.db
      .prepare(
        `UPDATE seo_directory_listings SET
           expected_version = ?,
           detected_version = ?,
           version_status = ?,
           detected_rating = ?,
           backlink_status = ?,
           found_href = ?,
           http_status = ?,
           crm_task_status = ?,
           crm_task_note = ?,
           last_checked_at = ?,
           updated_at = ?
         WHERE platform_id = ?`
      )
      .run(
        expectedVersion,
        detectedVersion,
        versionStatus,
        detectedRating,
        backlinkStatus,
        foundHref,
        httpStatus,
        crmTaskStatus,
        crmTaskNote,
        now,
        now,
        row.platform_id
      );

    // Step 4: Sync stale / pending listings into outreach_logs as actionable CRM tasks (and resolve when current)
    try {
      const existingLog = store.db
        .prepare("SELECT id FROM outreach_logs WHERE url = ? AND how = 'A5 Listing Freshness Monitor' LIMIT 1")
        .get(row.listing_url) as { id: number } | undefined;
      if (crmTaskStatus === "open") {
        const outStatus = versionStatus === "stale" ? "stale_version" : "pending_submission";
        if (existingLog) {
          store.db
            .prepare("UPDATE outreach_logs SET status = ?, category = ?, reached_out_at = ? WHERE id = ?")
            .run(outStatus, crmTaskNote, now, existingLog.id);
        } else {
          store.db
            .prepare(
              `INSERT INTO outreach_logs (who, website, url, how, category, status, reached_out_at)
               VALUES (?, ?, ?, 'A5 Listing Freshness Monitor', ?, ?, ?)`
            )
            .run(`[A5 Listing: ${row.platform_id}] ${row.platform_name}`, new URL(row.listing_url).hostname, row.listing_url, crmTaskNote, outStatus, now);
        }
      } else if (versionStatus === "current" && existingLog) {
        store.db
          .prepare("UPDATE outreach_logs SET status = 'delivered', category = ? WHERE id = ?")
          .run(crmTaskNote, existingLog.id);
      }
    } catch {
      /* ignore if outreach_logs schema differs */
    }

    results.push({
      ...row,
      expected_version: expectedVersion,
      detected_version: detectedVersion,
      version_status: versionStatus,
      detected_rating: detectedRating,
      backlink_status: backlinkStatus,
      found_href: foundHref,
      http_status: httpStatus,
      crm_task_status: crmTaskStatus,
      crm_task_note: crmTaskNote,
      last_checked_at: now,
      updated_at: now,
    });
  }

  return {
    checked: results.length,
    expected_version: expectedVersion,
    current_count: currentCount,
    stale_count: staleCount,
    open_crm_tasks: tasksCreated,
    listings: results,
  };
}

export function listListingCrmTasks(store: SeoStore) {
  const listings = listDirectoryListings(store);
  const openTasks = listings.filter((l) => l.crm_task_status === "open");
  let outreachTasks: Array<Record<string, unknown>> = [];
  try {
    outreachTasks = store.db
      .prepare("SELECT * FROM outreach_logs WHERE how = 'A5 Listing Freshness Monitor' ORDER BY reached_out_at DESC")
      .all() as Array<Record<string, unknown>>;
  } catch {
    /* ignore */
  }
  return {
    expected_version: readCurrentReleaseVersion(),
    open_count: openTasks.length,
    stale_count: openTasks.filter((t) => t.version_status === "stale").length,
    pending_submission_count: openTasks.filter((t) => t.version_status === "pending_submission").length,
    tasks: openTasks,
    crm_outreach_tasks: outreachTasks,
  };
}

export function getDirectorySubmissionPack(store: SeoStore) {
  const version = readCurrentReleaseVersion();
  const listings = listDirectoryListings(store);
  let sha256Exe = "FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A";
  let sha256Msi = "33E5427E84AB8FC4F3D01DFD17404F7CB38B70B9731A8C2CCFBB62876711933A";
  const releaseManifestPath = resolve(__dirname, "../../public/release-manifest.json");
  if (existsSync(releaseManifestPath)) {
    try {
      const rm = JSON.parse(readFileSync(releaseManifestPath, "utf8")) as {
        exe?: { sha256?: string };
        msi?: { sha256?: string };
      };
      if (rm?.exe?.sha256 && /^[A-F0-9]{64}$/i.test(rm.exe.sha256)) sha256Exe = rm.exe.sha256.toUpperCase();
      if (rm?.msi?.sha256 && /^[A-F0-9]{64}$/i.test(rm.msi.sha256)) sha256Msi = rm.msi.sha256.toUpperCase();
    } catch {
      /* fallback */
    }
  }

  return {
    release_version: version,
    pad_xml_url: "https://sweeprcleaner.com/pad.xml",
    installer_urls: {
      windows_exe: "https://sweeprcleaner.com/SWEEPRCleaner.exe",
      windows_msi: "https://sweeprcleaner.com/Sweepr_Setup.msi",
      macos_dmg: "https://sweeprcleaner.com/SWEEPRCleaner.dmg",
      android_apk: "https://sweeprcleaner.com/SWEEPRCleaner.apk",
    },
    hashes: {
      windows_exe_sha256: sha256Exe,
      windows_msi_sha256: sha256Msi,
      product_code: "{07521DB8-EE40-4826-A28D-E29EC366DFBE}",
    },
    canonical_copy: {
      title_short: "SWEEPR Cleaner",
      tagline_80: "Privacy-first 6.76 MB native Rust disk cleaner with 7-day Undo Quarantine.",
      description_250:
        "SWEEPR Cleaner is a 6.76 MB native Rust & Tauri v2 disk cleaner for Windows 11/10 (x64), macOS, Android, and iOS (Safari web companion / TestFlight beta). Zero-Telemetry Offline Mode is on by default (opt-in anonymized diagnostics only).",
      categories: ["System Utilities", "Disk Cleaners", "PC Optimization", "Privacy & Security"],
      competitor_alternatives: ["CCleaner", "BleachBit", "CleanMyPC", "Wise Disk Cleaner", "Avast Cleanup", "Glary Utilities"],
    },
    wave_1_channels: [
      {
        platform_id: "winget",
        name: "Windows Package Manager (Winget)",
        manifest_dir: `winget-manifests/manifests/s/Sweepr/SweeprCleaner/${version}/`,
        command: `wingetcreate update Sweepr.SweeprCleaner --version ${version} --urls https://sweeprcleaner.com/SWEEPRCleaner.exe https://sweeprcleaner.com/Sweepr_Setup.msi --token $WINGET_TOKEN --submit`,
        submission_url: "https://github.com/microsoft/winget-pkgs/pulls",
      },
      {
        platform_id: "chocolatey",
        name: "Chocolatey Community Repository",
        manifest_dir: "chocolatey/",
        command: `choco pack chocolatey/sweepr-cleaner.nuspec && choco push sweepr-cleaner.${version}.nupkg --source https://push.chocolatey.org/`,
        submission_url: "https://community.chocolatey.org/packages/sweepr-cleaner",
      },
      {
        platform_id: "microsoft_wdsi",
        name: "Microsoft Security Intelligence (WDSI SmartScreen File Submission)",
        submission_url: "https://www.microsoft.com/en-us/wdsi/filesubmission",
        instructions:
          "Submit SWEEPRCleaner.exe and Sweepr_Setup.msi as Software Developer -> Incorrectly detected as PUA/SmartScreen unknown publisher alongside SSL.com Individual Validation (IV) Authenticode certificate (CN=Benjamin Cook, thumbprint 1800DBEA6FE847D384E549D02CA372C3D45D8B81, ticket #151810941).",
      },
      {
        platform_id: "softpedia",
        name: "Softpedia Windows System Utilities (PAD XML Import)",
        submission_url: "https://www.softpedia.com/user/pad_submit.shtml",
        pad_feed: "https://sweeprcleaner.com/pad.xml",
      },
      {
        platform_id: "alternativeto",
        name: "AlternativeTo (CCleaner & BleachBit Alternatives)",
        submission_url: "https://alternativeto.net/software/sweepr-cleaner/about/",
        target_alternatives: ["ccleaner", "bleachbit", "cleanmypc", "wise-disk-cleaner"],
      },
      {
        platform_id: "saashub",
        name: "SaaSHub Software Directory",
        submission_url: "https://www.saashub.com/sweepr-cleaner-alternatives",
      },
      {
        platform_id: "majorgeeks",
        name: "MajorGeeks Drive Cleaners",
        submission_url: "https://www.majorgeeks.com/content/page/aboutcontact_us.html",
        pad_feed: "https://sweeprcleaner.com/pad.xml",
      },
    ],
    tracked_listings: listings,
  };
}

/**
 * A15: Audits and optionally auto-normalizes internal `/vs/*.html`, `/alternatives/*.html`, and `/llms.txt`
 * against canonical brand facts (6.76 MB binary size, 5-device license, 365+ verified guides).
 */
export function auditInternalBrandFactConsistency(opts: { autoFix?: boolean; totalGuides?: number } = {}) {
  const publicDir = resolve(__dirname, "../../public");
  const totalGuides = opts.totalGuides ?? 365;
  const subdirs = ["vs", "alternatives"];
  const checkedFiles: Array<{
    path: string;
    had_drift: boolean;
    fixed: boolean;
    drift_reasons: string[];
  }> = [];

  for (const dir of subdirs) {
    const absDir = resolve(publicDir, dir);
    if (!existsSync(absDir)) continue;
    for (const file of readdirSync(absDir)) {
      if (!file.endsWith(".html")) continue;
      const absFile = resolve(absDir, file);
      const raw = readFileSync(absFile, "utf8");
      const reasons: string[] = [];
      if (/12\s*MB\s*[-–]\s*14\s*MB/i.test(raw)) reasons.push("stale_12_14mb_binary_size");
      if (/<\s*15\s*MB\s+download/i.test(raw)) reasons.push("stale_15mb_download_claim");
      if (/\b40\+\s*Guides\b/i.test(raw)) reasons.push("stale_40_guides_count");
      if (/up to 3 Desktop PCs/i.test(raw)) reasons.push("stale_3_pc_device_limit");

      let fixed = false;
      if (reasons.length > 0 && opts.autoFix) {
        const updated = raw
          .replace(/~?\s*12\s*MB\s*[-–]\s*14\s*MB/gi, "6.76 MB")
          .replace(/<\s*15\s*MB\s+download/gi, "6.76 MB native Rust download")
          .replace(/under\s+15\s*MB/gi, "under 7 MB (6.76 MB)")
          .replace(/\b40\+\s*Guides\b/gi, `${totalGuides}+ Guides`)
          .replace(/up to 3 Desktop PCs/gi, "up to 5 Devices");
        if (updated !== raw) {
          try {
            writeFileSync(absFile, updated, "utf8");
            fixed = true;
          } catch {
            fixed = false;
          }
        }
      }

      checkedFiles.push({
        path: `/${dir}/${file.replace(/\.html$/i, "")}`,
        had_drift: reasons.length > 0,
        fixed,
        drift_reasons: reasons,
      });
    }
  }

  return {
    checked_count: checkedFiles.length,
    drift_detected_count: checkedFiles.filter((f) => f.had_drift).length,
    auto_fixed_count: checkedFiles.filter((f) => f.fixed).length,
    files: checkedFiles,
  };
}

