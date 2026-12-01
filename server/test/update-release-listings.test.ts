import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const SCRIPT_PATH = path.join(REPO_ROOT, "server/scripts/update-release-listings.mjs");

function copyIntoTemp(tempRoot: string, relPath: string) {
  const src = path.join(REPO_ROOT, relPath);
  const dst = path.join(tempRoot, relPath);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
  return dst;
}

test("Tier-5: update-release-listings.mjs computeReleaseSizeLabels falls back to 7.08 MB when dmgBytes is missing", async () => {
  const { computeReleaseSizeLabels } = (await import(pathToFileURL(SCRIPT_PATH).href)) as {
    computeReleaseSizeLabels: (opts: {
      exeBytes?: number;
      msiBytes?: number;
      dmgBytes?: number;
      apkBytes?: number;
    }) => { sizeMb: string; dmgSizeMb: string; msiSizeMb: string; apkSizeMb: string };
  };
  const missingDmg = computeReleaseSizeLabels({
    exeBytes: 7085912,
    msiBytes: 3993600,
    dmgBytes: undefined,
    apkBytes: undefined,
  });
  assert.equal(missingDmg.sizeMb, "6.76");
  assert.equal(missingDmg.dmgSizeMb, "7.08");
  assert.equal(missingDmg.msiSizeMb, "3.81");
  assert.equal(missingDmg.apkSizeMb, "3.23");

  const actualDmg = computeReleaseSizeLabels({
    exeBytes: 7085912,
    msiBytes: 3993600,
    dmgBytes: 7420734,
    apkBytes: 3383176,
  });
  assert.equal(actualDmg.dmgSizeMb, "7.08");
});

test("Tier-5: update-release-listings.mjs synchronizes temp fixture workspace & handles missing dmgInfo.bytes", () => {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "sweepr-release-listings-test-"));
  try {
    const filesToCopy = [
      "app/src-tauri/tauri.conf.json",
      "server/public/release-manifest.json",
      "server/public/pad.xml",
      "server/public/support.html",
      "chocolatey/sweepr-cleaner.nuspec",
      "chocolatey/tools/chocolateyInstall.ps1",
      "chocolatey/tools/VERIFICATION.txt",
      "winget-manifests/manifests/s/Sweepr/SweeprCleaner/0.1.0/Sweepr.SweeprCleaner.yaml",
      "winget-manifests/manifests/s/Sweepr/SweeprCleaner/0.1.0/Sweepr.SweeprCleaner.installer.yaml",
      "winget-manifests/manifests/s/Sweepr/SweeprCleaner/0.1.0/Sweepr.SweeprCleaner.locale.en-US.yaml",
      "scoop/bucket/sweepr-cleaner.json",
      "homebrew/Casks/sweepr-cleaner.rb",
      "README.md",
    ];
    for (const rel of filesToCopy) {
      copyIntoTemp(tempRoot, rel);
    }

    // Remove dmg from fixture manifest and omit SWEEPRCleaner.dmg to exercise missing-dmgInfo.bytes fallback path
    const manifestPath = path.join(tempRoot, "server/public/release-manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    delete manifest.dmg;
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n", "utf8");

    // Stage synthetic EXE & MSI binaries in temp workspace
    const exeBuf = Buffer.from("MZ-sweepr-test-exe-payload");
    const msiBuf = Buffer.from("MSI-sweepr-test-msi-payload");
    fs.writeFileSync(path.join(tempRoot, "server/public/SWEEPRCleaner.exe"), exeBuf);
    fs.writeFileSync(path.join(tempRoot, "server/public/Sweepr_Setup.msi"), msiBuf);
    const exeSha = crypto.createHash("sha256").update(exeBuf).digest("hex").toUpperCase();
    const msiSha = crypto.createHash("sha256").update(msiBuf).digest("hex").toUpperCase();

    const stdout = execFileSync(process.execPath, [SCRIPT_PATH, "--version=0.1.0"], {
      env: { ...process.env, SWEEPR_REPO_ROOT: tempRoot },
      encoding: "utf8",
    });
    const out = JSON.parse(stdout);
    assert.equal(out.ok, true);
    assert.equal(out.exe.bytes, exeBuf.length);
    assert.equal(out.exe.sha256, exeSha);
    assert.equal(out.msi.bytes, msiBuf.length);
    assert.equal(out.msi.sha256, msiSha);
    assert.equal(out.dmg, undefined, "Missing SWEEPRCleaner.dmg and manifest.dmg should omit dmg");

    const updatedManifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    assert.equal(updatedManifest.exe.sha256, exeSha);
    assert.equal(updatedManifest.msi.sha256, msiSha);

    const updatedScoop = JSON.parse(
      fs.readFileSync(path.join(tempRoot, "scoop/bucket/sweepr-cleaner.json"), "utf8")
    );
    assert.equal(updatedScoop.architecture["64bit"].hash, exeSha.toLowerCase());

    const updatedWingetInst = fs.readFileSync(
      path.join(tempRoot, "winget-manifests/manifests/s/Sweepr/SweeprCleaner/0.1.0/Sweepr.SweeprCleaner.installer.yaml"),
      "utf8"
    );
    assert.ok(updatedWingetInst.includes(exeSha));
    assert.ok(updatedWingetInst.includes(msiSha));

    const updatedPad = fs.readFileSync(path.join(tempRoot, "server/public/pad.xml"), "utf8");
    assert.ok(updatedPad.includes(`<File_Size_Bytes>${exeBuf.length}</File_Size_Bytes>`));
  } finally {
    fs.rmSync(tempRoot, { recursive: true, force: true });
  }
});
