# CI & Local Code Signing Readiness Checklist

This checklist covers all prerequisites for signing Windows (`.exe`, `.msi`), macOS (`.app`, `.dmg`), and Tauri auto-updater artifacts, plus re-running trust verification and submitting signed binaries to Microsoft WDSI and VirusTotal.

Verification script:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\verify-signing-and-trust.ps1
```

---

## 1. Local Windows Signing (`Sweepr_Setup.msi` & `SWEEPRCleaner.exe`)

Currently on disk for `v0.1.0`:
- `server/public/SWEEPRCleaner.exe` carries a valid SSL.com Individual Validation Authenticode signature (`1800DBEA6FE847D384E549D02CA372C3D45D8B81`).
- `server/public/Sweepr_Setup.msi` is verified on disk via SHA-256 (`release-manifest.json`) and its detached Ed25519 signature (`Sweepr_Setup.msi.sig`), and awaits Authenticode signing via either the local SSL.com token/store or CI Azure Artifact Signing.

To sign locally when the SSL.com certificate (`1800DBEA6FE847D384E549D02CA372C3D45D8B81`) is unlocked in `Cert:\CurrentUser\My` (or hardware token / eSigner):
1. Confirm certificate availability:
   ```powershell
   Get-ChildItem Cert:\CurrentUser\My, Cert:\LocalMachine\My | Where-Object { $_.Thumbprint -eq "1800DBEA6FE847D384E549D02CA372C3D45D8B81" }
   ```
2. Sign and verify both `.exe` and `.msi` + update `release-manifest.json` / `pad.xml` / package manifests:
   ```powershell
   .\scripts\sign-windows.ps1
   ```
3. Re-run trust verification:
   ```powershell
   .\scripts\verify-signing-and-trust.ps1
   ```

---

## 2. GitHub Actions CI Secrets (`BenCook1996/sweepr-desktop`)

Verify configured repository secrets from an authenticated online shell:
```powershell
gh secret list
.\scripts\verify-signing-and-trust.ps1 -CheckGitHubSecrets
```

**Live `gh secret list` Audit (`2026-11-30`):**
- **Configured (7 non-signing secrets):** `CHOCOLATEY_API_KEY`, `CRM_ADMIN_PASSWORD`, `GCP_SERVICE_ACCOUNT_JSON`, `GOOGLE_API_KEY`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `SWEEPR_LICENSE_PUBKEY`, `WINGET_TOKEN`
- **Missing (all signing, Apple & RevenueCat secrets below):** `AZURE_*`, `SWEEPR_CERT_THUMBPRINT`, `TAURI_SIGNING_PRIVATE_KEY*`, `APPLE_*`, `REVENUECAT_API_KEY`

### 2.1 Windows Azure Artifact Signing (`.github/workflows/build-apps.yml`)
Configured endpoint: `https://eus.codesigning.azure.net/` · Account: `sweepr-signing` · Profile: `sweepr-prod-profile` · Timestamp: `http://timestamp.acs.microsoft.com`.
- [ ] `AZURE_TENANT_ID` — Microsoft Entra tenant UUID
- [ ] `AZURE_CLIENT_ID` — Service principal App ID with `Artifact Signing Certificate Profile Signer` role
- [ ] `AZURE_CLIENT_SECRET` — Service principal secret
- [ ] `SWEEPR_CERT_THUMBPRINT` — Optional fallback local SSL.com thumbprint (`1800DBEA6FE847D384E549D02CA372C3D45D8B81`)

### 2.2 Tauri Auto-Updater Signing (`.sig` Sidecars)
Matches compiled-in `DEFAULT_PUBKEY_B64` (`t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8`):
- [ ] `TAURI_SIGNING_PRIVATE_KEY` — Base64/raw Ed25519 private key corresponding to `t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8`
- [ ] `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` — Key passphrase

### 2.3 Apple macOS Developer ID & Notarization (`.github/workflows/build-apps.yml`)
- [ ] `APPLE_SIGNING_IDENTITY` — e.g. `Developer ID Application: Benjamin Cook (TEAMID)`
- [ ] `APPLE_CERTIFICATE_BASE64` — Base64-encoded `.p12` Developer ID Application certificate
- [ ] `APPLE_CERTIFICATE_PASSWORD` — `.p12` export password
- [ ] `APPLE_ID` — Apple ID email used for `xcrun notarytool`
- [ ] `APPLE_PASSWORD` — App-specific password for `notarytool`
- [ ] `APPLE_TEAM_ID` — 10-character Apple Developer Team ID

### 2.4 Apple iOS App Store Connect & RevenueCat (`.github/workflows/ios-release.yml`)
- [ ] `APPLE_IOS_CERTIFICATE_BASE64` & `APPLE_IOS_CERTIFICATE_PASSWORD` — iOS Distribution `.p12`
- [ ] `APPLE_PROVISIONING_PROFILE_BASE64` — App Store Connect provisioning profile for `com.sweepr.app`
- [ ] `APPLE_ASC_KEY_ID`, `APPLE_ASC_ISSUER_ID`, `APPLE_ASC_PRIVATE_KEY` — App Store Connect API `.p8` key
- [ ] `REVENUECAT_API_KEY` — Public RevenueCat iOS SDK key (`appl_...`)

---

## 3. Triggering CI Release & Post-Sign Trust Loop

1. Trigger `.github/workflows/build-apps.yml` (push tag `v0.1.x` or `workflow_dispatch`) and confirm `azure/artifact-signing-action@v1` and macOS `xcrun notarytool submit` succeed.
2. Sync updated hashes into `server/public/release-manifest.json`, `server/public/pad.xml`, `server/public/trust.html`, `server/public/about.html`, and `docs/trust-verification.md` (via `server/scripts/update-release-listings.mjs`).
3. Run `.\scripts\verify-signing-and-trust.ps1` and confirm zero failures/warnings.
4. Submit signed `SWEEPRCleaner.exe` and `Sweepr_Setup.msi` to:
   - **Microsoft WDSI:** `https://www.microsoft.com/en-us/wdsi/filesubmission?persona=SoftwareDeveloper`
   - **VirusTotal:** Upload `.exe`, `.msi`, and `.dmg`, then verify the SHA-256 permalinks on `https://sweeprcleaner.com/trust`.
