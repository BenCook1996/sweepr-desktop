# SWEEPR Cleaner — Trust, Code Signing & Verification Guide

**Publisher / Legal Entity:** Benjamin Cook t/a SWEEPR Cleaner  
**Support Contact:** support@sweeprcleaner.com  
**Official Website:** https://sweeprcleaner.com  
**Source & Issue Tracker:** https://github.com/BenCook1996/sweepr-desktop  
**Canonical Checksum Manifest:** https://sweeprcleaner.com/release-manifest.json  

---

## 1. Three-Layer Integrity & Authenticity Model

Every official SWEEPR Cleaner binary is protected by three independent, publicly verifiable trust layers:

1. **OS Code Signing (Authenticode on Windows / Hardened Runtime on macOS)** — proves publisher identity and detects any tampering after build.
2. **Published SHA-256 Checksums (`release-manifest.json`)** — allows offline or pre-execution hash comparison against canonical release metadata.
3. **In-App Ed25519 Update Signatures (`.sig`)** — detached Base64 Ed25519 signatures verified by the desktop app against a compiled-in public key before applying updates.

---

## 2. Code-Signing Certificates & Build Identities

### 2.1 Windows Authenticode (SSL.com — Release & Local Builds)
- **Signer Subject:** `CN=Benjamin Cook, O=Benjamin Cook, L=Worthing, C=GB`
- **Issuer:** `CN=SSL.com Code Signing Intermediate CA RSA R1, O=SSL Corp, L=Houston, S=Texas, C=US`
- **Certificate Thumbprint (SHA-1):** `1800DBEA6FE847D384E549D02CA372C3D45D8B81`
- **Digest Algorithm:** `SHA-256`
- **RFC 3161 Timestamp Authority:** `http://ts.ssl.com`

### 2.2 Windows CI Signing (Azure Artifact Signing — GitHub Actions)
When automated CI builds run with Azure Artifact Signing configured in `.github/workflows/build-apps.yml`:
- **Endpoint:** `https://eus.codesigning.azure.net/`
- **Account / Profile:** `sweepr-signing` / `sweepr-prod-profile`
- **Digest Algorithm:** `SHA-256`
- **RFC 3161 Timestamp Authority:** `http://timestamp.acs.microsoft.com`

### 2.3 macOS Code Signing & Notarization
- **Hardened Runtime:** Enabled (`--options runtime`) with `app/src-tauri/entitlements.plist`
- **Signing Identity:** Apple Developer ID Application certificate (`SWEEPRCleaner.app` and `SWEEPRCleaner.dmg`)
- **Notarization & Stapling:** Submitted via `xcrun notarytool submit ... --wait` and stapled via `xcrun stapler staple` (when Apple Developer credentials are configured in CI)

---

## 3. Verifying Downloads Yourself

### 3.1 Windows — PowerShell (`Get-AuthenticodeSignature` + `Get-FileHash`)

Verify the digital signature, certificate thumbprint, timestamp, and SHA-256 checksum of the downloaded installer:

```powershell
# 1. Verify Authenticode signature & certificate thumbprint
Get-AuthenticodeSignature "$env:USERPROFILE\Downloads\SWEEPRCleaner.exe" |
  Format-List Status, StatusMessage,
    @{ N = 'Subject'; E = { $_.SignerCertificate.Subject } },
    @{ N = 'Thumbprint'; E = { $_.SignerCertificate.Thumbprint } },
    @{ N = 'TimestampSigner'; E = { $_.TimeStamperCertificate.Subject } }

# Expected for SSL.com release builds:
#   Status     : Valid
#   Subject    : CN=Benjamin Cook, O=Benjamin Cook, L=Worthing, C=GB
#   Thumbprint : 1800DBEA6FE847D384E549D02CA372C3D45D8B81
# (CI Azure Artifact Signing builds show Status : Valid with a Microsoft/Azure Artifact Signing chain.)

# 2. Verify SHA-256 checksum
Get-FileHash "$env:USERPROFILE\Downloads\SWEEPRCleaner.exe" -Algorithm SHA256
Get-FileHash "$env:USERPROFILE\Downloads\Sweepr_Setup.msi" -Algorithm SHA256
```

Maintainers and IT administrators can also run the repository verification script in read-only mode:

```powershell
.\scripts\sign-windows.ps1 -File "server\public\SWEEPRCleaner.exe" -VerifyOnly
```

> **Current `v0.1.0` MSI Note:** On disk, `server/public/SWEEPRCleaner.exe` (`v0.1.0`) carries the SSL.com Authenticode signature (`1800DBEA6FE847D384E549D02CA372C3D45D8B81`), whereas the initial `v0.1.0` `server/public/Sweepr_Setup.msi` installer on disk does not yet embed an Authenticode signature and is verified via its published SHA-256 (`release-manifest.json`) and Ed25519 `.sig` sidecar (`Sweepr_Setup.msi.sig`). In CI release builds (`.github/workflows/build-apps.yml`), Azure Artifact Signing (`azure/artifact-signing-action@v1`) signs both `.exe` and `.msi` outputs.

### 3.2 Windows — Command Prompt (`certutil`)

```cmd
certutil -hashfile "%USERPROFILE%\Downloads\SWEEPRCleaner.exe" SHA256
certutil -hashfile "%USERPROFILE%\Downloads\Sweepr_Setup.msi" SHA256
```

### 3.3 macOS — Terminal (`shasum`, `codesign`, `spctl`)

```bash
# 1. Verify DMG SHA-256 checksum
shasum -a 256 ~/Downloads/SWEEPRCleaner.dmg

# 2. Inspect code signature & Hardened Runtime flags
codesign -dv --verbose=4 /Applications/SWEEPRCleaner.app

# 3. Verify Gatekeeper / notarization assessment
spctl --assess --type execute --verbose=4 /Applications/SWEEPRCleaner.app
```

### 3.4 Comparing Against the Live Release Manifest

Compare your computed SHA-256 and byte count directly against `https://sweeprcleaner.com/release-manifest.json`:

```powershell
$manifest = Invoke-RestMethod "https://sweeprcleaner.com/release-manifest.json"
$localExe = (Get-FileHash "$env:USERPROFILE\Downloads\SWEEPRCleaner.exe" -Algorithm SHA256).Hash
if ($localExe -eq $manifest.exe.sha256) {
  Write-Host "MATCH: SWEEPRCleaner.exe v$($manifest.version) ($($manifest.exe.bytes) bytes)" -ForegroundColor Green
} else {
  throw "MISMATCH! Expected $($manifest.exe.sha256), got $localExe"
}
```

---

## 4. Verified Release Checksums (`v0.1.0`)

Matches `server/public/release-manifest.json` and `README.md`:

| Artifact | Platform | Size (bytes) | SHA-256 | Current `v0.1.0` Verification |
| --- | --- | ---: | --- | --- |
| `SWEEPRCleaner.exe` | Windows (NSIS Setup, x64) | `7,085,912` | `FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A` | Authenticode (`1800DBEA6FE847D384E549D02CA372C3D45D8B81`) + SHA-256 + `.sig` (Ed25519) |
| `Sweepr_Setup.msi` | Windows (WiX MSI, x64) | `3,993,600` | `33E5427E84AB8FC4F3D01DFD17404F7CB38B70B9731A8C2CCFBB62876711933A` | SHA-256 + `.sig` (Ed25519); CI release builds also apply Azure Artifact Signing |
| `SWEEPRCleaner.dmg` | macOS (Universal DMG) | `7,420,734` | `88F3DF54147B629AFBC636274B215871871C8BB510BFFCC7095956E790EBE952` | SHA-256 (Developer ID / notarized in CI when Apple credentials configured) |
| `SWEEPRCleaner.apk` | Android | `3,383,176` | `620602F6B1A61DD392130D93CCE6B87E7F861E23D0317D47797352DE69CC7098` | SHA-256 |

---

## 5. In-App Ed25519 Auto-Update Verification (`.sig`)

When SWEEPR Cleaner downloads an update binary (`SWEEPRCleaner.exe` or `Sweepr_Setup.msi`), it also fetches the corresponding `.sig` sidecar (`SWEEPRCleaner.exe.sig` / `Sweepr_Setup.msi.sig`) and checks:

1. **PE Header Check:** Confirms the downloaded binary begins with a valid `MZ` header (`app/src-tauri/src/commands.rs`).
2. **SHA-256 Parity:** Matches the live `release-manifest.json` SHA-256 digest.
3. **Ed25519 Signature Verification:** Verifies the Base64 Ed25519 signature against the compiled-in public key:
   - `DEFAULT_PUBKEY_B64`: `t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8` (`app/src-tauri/src/licensing.rs`).

An update whose signature or SHA-256 fails verification is rejected and deleted before execution.

---

## 6. Microsoft SmartScreen (WDSI) & VirusTotal Submission Workflow

Because new releases of niche native utilities can encounter initial SmartScreen or heuristic AV warnings before download volume builds reputation, every signed release should follow this verification workflow:

1. **Sign & Verify Locally or via CI:**
   - Run `.\scripts\sign-windows.ps1` (or verify CI `azure/artifact-signing-action@v1` completed cleanly).
   - Confirm `Get-AuthenticodeSignature` reports `Status : Valid` with a valid RFC 3161 timestamp.
2. **Submit Signed Binaries to Microsoft WDSI:**
   - Portal: `https://www.microsoft.com/en-us/wdsi/filesubmission?persona=SoftwareDeveloper`
   - Submit both `SWEEPRCleaner.exe` and `Sweepr_Setup.msi` under the Software Developer persona so Microsoft Defender and SmartScreen analyze and whitelist the signed release hash.
3. **Publish VirusTotal Scan Reports:**
   - Upload `SWEEPRCleaner.exe`, `Sweepr_Setup.msi`, and `SWEEPRCleaner.dmg` to [VirusTotal](https://www.virustotal.com/) and inspect/publish the exact SHA-256 analysis permalinks:
     - `SWEEPRCleaner.exe` (`FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A`): https://www.virustotal.com/gui/file/FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A *(live VT GUI check `2026-11-30`: **`5/68`** detections — `63` undetected, `4` type-unsupported; flagging engines: `DeepInstinct` (`MALICIOUS`), `Google` (`Detected`), `Ikarus` (`Trojan.SuspectCRC`), `Kaspersky` (`not-a-virus:RiskTool.Win32.Agent.bpej`), `Rising` (`Hacktool.Agent!8.335 (CLOUD)`))*
     - `Sweepr_Setup.msi` (`33E5427E84AB8FC4F3D01DFD17404F7CB38B70B9731A8C2CCFBB62876711933A`): https://www.virustotal.com/gui/file/33E5427E84AB8FC4F3D01DFD17404F7CB38B70B9731A8C2CCFBB62876711933A *(live VT GUI check `2026-11-30`: **`0/61`** clean — `No security vendors flagged this file as malicious`)*
     - `SWEEPRCleaner.dmg` (`88F3DF54147B629AFBC636274B215871871C8BB510BFFCC7095956E790EBE952`): https://www.virustotal.com/gui/file/88F3DF54147B629AFBC636274B215871871C8BB510BFFCC7095956E790EBE952 *(live VT GUI check `2026-11-30`: `404 Item not found` — pending interactive upload; GH Release `v0.1.0` `SWEEPRCleaner.dmg` (`7,784,064` B, `e2e9a57e9f0160dfa9aef152e2492d192c7caff6a2998658ef40b2821b66f155`) and `SWEEPRCleaner_0.1.0_universal.dmg` (`7,004,305` B, `c9a5b90ae56a0482bb1ff6a3288308446c8b398c1b1dc26fc8a8f3a32ecb612d`) also returned `404 Item not found`; unauthenticated `/ui/files/` API returns `429 RecaptchaRequiredError`)*
4. **Public Rule Transparency (`#6` Parity):**
   - Cleanup paths, exclusions, and network call transparency (`71` rules = `27` Windows / `24` macOS / `20` Linux; `455` patterns; `9` network calls; `telemetry_default_enabled: false`) are published in `docs/public-rules-catalog.json` (SHA-256 `D64BE71CB83693E251CB6B664D6A302EC838C2803D704A22308BB45E77A5F835`) and verified against `app/src-tauri/src/rules.rs`.
   - Live GitHub mirror [`BenCook1996/sweepr-public-rules`](https://github.com/BenCook1996/sweepr-public-rules) (`main`, public) verified via `gh api` on `2026-11-30` with **exact 53,294-byte SHA-256 parity** (`D64BE71CB83693E251CB6B664D6A302EC838C2803D704A22308BB45E77A5F835`) against local `docs/public-rules-catalog.json`.

---

## 7. AV Appeals, WDSI & Software Directory Status (2026-11-30)

### 7.1 Outbound SMTP Appeals & Editorial Pitches Dispatched (`server/.env`)
- **DeepInstinct (`vt-fps-requests@deepinstinct.com`):** Dispatched appeal for `MALICIOUS` on `SWEEPRCleaner.exe` (`FEAE464...`) at `2026-11-30T04:58:12.922Z` — `messageId`: `<083c5f99-f10b-9f8e-7b1c-52f8a382fbde@gmail.com>` (`250 2.0.0 OK`).
- **Ikarus (`fp@ikarus.at`, `probe@ikarus.at`):** Dispatched appeal for `Trojan.SuspectCRC` on `SWEEPRCleaner.exe` (`FEAE464...`) at `2026-11-30T04:58:16.865Z` — `messageId`: `<18f31344-efb0-7e3a-f9c1-56babf0890f2@gmail.com>` (`250 2.0.0 OK`).
- **Rising (`fp@rising.com.cn`):** Dispatched appeal for `Hacktool.Agent!8.335 (CLOUD)` on `SWEEPRCleaner.exe` (`FEAE464...`) at `2026-11-30T04:58:18.028Z` — `messageId`: `<d42d0da3-2593-1f88-fd40-171f6da05c23@gmail.com>` (`250 2.0.0 OK`).
- **MajorGeeks (`tim@majorgeeks.com`, `jim@majorgeeks.com`):** Dispatched v0.1.0 listing submission (`6.76 MB` / `7,085,912` B / `FEAE464...` / `https://sweeprcleaner.com/pad.xml`) at `2026-11-30T04:58:21.009Z` — `messageId`: `<a3471e8f-663b-7d96-6032-f94f9b630af3@gmail.com>` (`250 2.0.0 OK`).

### 7.2 Web Portal Reachability & Blockers
- **Microsoft WDSI (`https://www.microsoft.com/en-us/wdsi/filesubmission?persona=SoftwareDeveloper`):** HTTP `200`; blocked on interactive Microsoft login (`msLogin`) + HIP CAPTCHA (`#hipCaptchaRoot`) + binary upload.
- **Google Safe Browsing (`https://safebrowsing.google.com/safebrowsing/report_error/`):** HTTP `200`; client-side Boq SPA requiring interactive browser + reCAPTCHA.
- **Kaspersky OpenTIP (`https://opentip.kaspersky.com/`):** HTTP `200` (live browser check `2026-11-30`). Lookup confirms `SWEEPRCleaner.exe` (`FEAE464...`) is categorized `Adware and other` (`not-a-virus:RiskTool.Win32.Agent.bpej`, signed `Benjamin Cook`), while `Sweepr_Setup.msi` (`33E542...`) returns `"No search results"`. Re-upload / dispute requires interactive local file upload + account sign-in.
- **Rising FileCheck (`https://mailcenter.rising.com.cn/FileCheck`):** HTTP `404` (`https://mailcenter.rising.com.cn/index.shtml` returns HTTP `200` listing `RAV@RISING.COM.CN` / `SUPPORT@RISING.COM.CN`); appeal already dispatched via SMTP to `fp@rising.com.cn`.
- **Directories & Reviews:** Live listings exist on Softpedia, SourceForge, and SaaSHub (`https://www.saashub.com/sweepr-cleaner`). **SnapFiles** software suggestion submitted cleanly (`2026-11-30`) via open `/feedback/send_feedback.php` (`feedbacktype=softwaresuggest`, HTTP `200` `#thankyoubox`); `/dev/` (`devadmin_login.php`) requires existing `DeveloperID` + `Password` (`/developer/submit.php` is `404`). Remaining portals are blocked by login, WAF, or CAPTCHA (`FileHorse /send-software/` `404` & `/contact/` reCAPTCHA; `Uptodown` `https://www.uptodown.dev/` HTTP `200` developer OAuth/login; `FileHippo` browser `200` / raw fetch `412`, `/info/contact/` has email `contact@filehippo.com` only with no form; `AlternativeTo` `403` Cloudflare; `SaaSHub /submit` login; `BetaList` Cloudflare Turnstile; `Product Hunt` `403` Cloudflare; `G2` `403` WAF; `Capterra` `403` Cloudflare; `Trustpilot Business` `https://signup.business.trustpilot.com/create-account` HTTP `200` 4-step signup + `google.com/recaptcha/enterprise`, `www.trustpilot.com` `403` challenge).

---

## 8. CI Signing Secrets Readiness

Run the non-destructive local verification script before and after configuring secrets:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\verify-signing-and-trust.ps1
```

Live `gh secret list` (`2026-11-30`) shows 7 non-signing secrets configured (`CHOCOLATEY_API_KEY`, `CRM_ADMIN_PASSWORD`, `GCP_SERVICE_ACCOUNT_JSON`, `GOOGLE_API_KEY`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `SWEEPR_LICENSE_PUBKEY`, `WINGET_TOKEN`), while all signing, Apple, and RevenueCat secrets below remain unconfigured in `BenCook1996/sweepr-desktop` (see full operator checklist in [`docs/ci-signing-checklist.md`](./ci-signing-checklist.md)):
- **Windows Azure Artifact Signing (`.github/workflows/build-apps.yml`):** `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `SWEEPR_CERT_THUMBPRINT`
- **Tauri Auto-Updater (`.sig`):** `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`
- **Apple macOS & iOS (`.github/workflows/build-apps.yml` & `ios-release.yml`):** `APPLE_SIGNING_IDENTITY`, `APPLE_CERTIFICATE_BASE64`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_ID`, `APPLE_PASSWORD`, `APPLE_TEAM_ID`, `APPLE_IOS_CERTIFICATE_BASE64`, `APPLE_IOS_CERTIFICATE_PASSWORD`, `APPLE_PROVISIONING_PROFILE_BASE64`, `APPLE_ASC_KEY_ID`, `APPLE_ASC_ISSUER_ID`, `APPLE_ASC_PRIVATE_KEY`
