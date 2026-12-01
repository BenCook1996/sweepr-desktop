# SWEEPR Cleaner — Store Submissions, Package Managers & Release Sync Guide

This guide documents the packaging pipelines, manifest parity status, submission checklists, and external blockers for distributing **SWEEPR Cleaner** across first-party ecosystem stores (**Microsoft Store**, **Setapp**, **Mac App Store**) and community package managers (**Winget**, **Chocolatey**, **Scoop**, **Homebrew**).

---

## 1. Microsoft Store (Partner Center)

SWEEPR Cleaner provides a native MSIX packaging pipeline (`packaging/msix/AppxManifest.xml` + `scripts/build-msix.ps1`) and can also be submitted via Partner Center's packaged Win32 installer flow (`SWEEPRCleaner.exe` / `Sweepr_Setup.msi`).

### 1.1 MSIX Build & Verification Pipeline
- **Manifest**: `packaging/msix/AppxManifest.xml` (Windows Kits 10 `10.0.26100.0` schema, `EntryPoint="Windows.FullTrustApplication"`, `Capabilities`: `internetClient` + `rescap:Capability Name="runFullTrust"`).
- **Tile & Store Assets**: Verified exact pixel dimensions in `app/src-tauri/icons/`:
  - `StoreLogo.png` (`50x50`)
  - `Square44x44Logo.png` (`44x44`)
  - `Square71x71Logo.png` (`71x71`)
  - `Square150x150Logo.png` (`150x150`)
  - *(Note: `Wide310x150Logo` and `Square310x310Logo` are intentionally omitted from `AppxManifest.xml` because `makeappx.exe` requires `Wide310x150Logo` whenever `Square310x310Logo` is declared, and no static `310x150` asset exists in `app/src-tauri/icons/`.)*
- **Build Commands** (requires compiled app binary `app/src-tauri/target/[<target>/]release/sweepr.exe` or `SWEEPRCleaner.exe`; `scripts/build-msix.ps1` explicitly rejects NSIS/WiX setup installers):
  ```powershell
  # Validate manifest XML/XSD, version sync with tauri.conf.json, icons, makeappx.exe & binary staging:
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build-msix.ps1 -VerifyOnly

  # Pack unsigned MSIX + .sha256 sidecar into dist\SWEEPRCleaner_0.1.0_x64.msix:
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build-msix.ps1

  # Pack and override Identity/@Name & Identity/@Publisher for local SSL.com sideload signing:
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts\build-msix.ps1 `
    -Publisher "CN=Benjamin Cook, O=Benjamin Cook, L=Worthing, C=GB" -Sign
  ```

### 1.2 Partner Center Configuration & Runtime Notes
1. **Reserve App Identity**: Reserve `SWEEPR Cleaner` in Microsoft Partner Center and replace the placeholders in `packaging/msix/AppxManifest.xml`:
   - `Identity/@Name` (`SweeprCleaner.SWEEPRCleaner` -> Partner Center **Package/Identity/Name**)
   - `Identity/@Publisher` (`CN=00000000-0000-0000-0000-000000000000` -> Partner Center **Package/Identity/Publisher**, `CN=<GUID>`)
   - Or pass `-PackageName` / `-Publisher` dynamically to `scripts/build-msix.ps1` during CI.
2. **`runFullTrust` Restricted Capability Justification**:
   - Partner Center requires written justification for `<rescap:Capability Name="runFullTrust" />`.
   - **Justification template**: *"SWEEPR Cleaner is a desktop disk hygiene and system maintenance utility that scans user-approved cache directories, runs Windows Disk Cleanup / DISM / SSD TRIM / hibernation diagnostics, and safely uninstalls Win32 applications via registry uninstall strings. These operations require standard desktop Win32 execution outside AppContainer."*
3. **MSIX Data Virtualization**:
   - In `app/src-tauri/src/lib.rs:202-223`, non-portable mode stores app state under `%APPDATA%\com.sweepr.cleaner` and `%LOCALAPPDATA%\com.sweepr.cleaner`.
   - Inside an MSIX container, Windows transparently redirects writes under `%APPDATA%` and `%LOCALAPPDATA%` to `%LOCALAPPDATA%\Packages\<PFN>\LocalCache\{Roaming,Local}\...`, which isolates user settings, quarantine, and license data cleanly per package without code changes.
4. **WebView2 Evergreen Runtime**:
   - `app/src-tauri/tauri.conf.json:41` configures `"webviewInstallMode": { "type": "downloadBootstrapper" }`. WebView2 Evergreen is pre-installed on Windows 11 and most Windows 10 (`>= 1809`) devices. Note in Store release notes / prerequisites that Microsoft Edge WebView2 Runtime is required.
5. **Windows App Certification Kit (WACK)**:
   - Before uploading, run WACK (`appcert.exe` via Windows SDK) against the signed `.msix` on a clean Windows 10/11 VM and verify zero certification errors.
6. **Alternative Partner Center Win32 Installer Option**:
   - Partner Center also supports traditional Win32 `.exe` / `.msi` submissions hosted on `https://sweeprcleaner.com/SWEEPRCleaner.exe` (`/S`) or `https://sweeprcleaner.com/Sweepr_Setup.msi` (`/qn`). Use MSIX for native Store auto-updates and clean uninstall, or Win32 submission if retaining the existing NSIS/WiX updater flow.

### 1.3 External Blockers (Microsoft Store)
- Active **Microsoft Partner Center Developer account** registration and Store app name reservation (provides the real `Identity/@Name` and `CN=<GUID>` `Identity/@Publisher`).
- Store submission screenshots, age rating questionnaire, and `runFullTrust` review approval.

---

## 2. Winget (`microsoft/winget-pkgs`) & `v0.2.0` Sync

### 2.1 Current `v0.1.0` Status
- **Local Manifest Validation**: `winget validate --manifest winget-manifests/manifests/s/Sweepr/SweeprCleaner/0.1.0` passes (`Manifest validation succeeded`).
- **Live Winget Catalog Verification**: Running `winget show Sweepr.SweeprCleaner --accept-source-agreements` confirms `0.1.0` is live in the public Winget catalog:
  - Package ID: `Sweepr.SweeprCleaner`
  - Version: `0.1.0`
  - Installer URL: `https://sweeprcleaner.com/SWEEPRCleaner.exe`
  - Installer SHA-256: `feae464ca121cf897d27916c632f4db8f84a87d4b79642403ad1b0e0f2bb706a`
- **PR `#480164` Live API Check Note**: On the local workstation shell, `gh auth status` failed (`The token in keyring is invalid` for `BenCook1996`) and outbound HTTPS to `api.github.com:443` timed out (`Connection timed out`), so live GitHub PR metadata for `microsoft/winget-pkgs#480164` could not be queried directly over REST; catalog publication was verified directly via `winget show Sweepr.SweeprCleaner`.

### 2.2 Pre-Submission & `v0.2.0` Automation Checklist
1. Before cutting `v0.2.0` (or updating `0.1.0`), run:
   ```powershell
   node server/scripts/update-release-listings.mjs --version=0.2.0
   winget validate --manifest winget-manifests\manifests\s\Sweepr\SweeprCleaner\0.2.0
   winget install --manifest winget-manifests\manifests\s\Sweepr\SweeprCleaner\0.2.0
   ```
2. Ensure GitHub Actions secret `WINGET_TOKEN` (fine-grained PAT with `public_repo` scope) is configured in repository settings so `.github/workflows/release-syndication.yml:89-117` automatically downloads `wingetcreate.exe` and submits:
   ```powershell
   ./wingetcreate.exe update Sweepr.SweeprCleaner --version "0.2.0" `
     --urls "https://sweeprcleaner.com/SWEEPRCleaner.exe" "https://sweeprcleaner.com/Sweepr_Setup.msi" `
     --token $env:WINGET_TOKEN --submit
   ```

---

## 3. Chocolatey, Scoop, Homebrew & `SWEEPRCleaner.dmg` `v0.1.0` Divergence

### 3.1 Verified `v0.1.0` Local Parity Matrix
All on-disk binaries in `server/public/`, app metadata (`app/package.json`, `app/src-tauri/Cargo.toml`, `app/src-tauri/tauri.conf.json`), package manifests, `server/public/release-manifest.json`, and `server/public/pad.xml` are mutually synchronized for `0.1.0`:

| Artifact / Target | Version | Size (Bytes) | SHA-256 | Source / Notes |
|---|---|---|---|---|
| `SWEEPRCleaner.exe` | `0.1.0` | `7,085,912` (`6.76 MiB`) | `FEAE464CA121CF897D27916C632F4DB8F84A87D4B79642403AD1B0E0F2BB706A` | `server/public/`, `winget-manifests/`, `chocolatey/`, `scoop/`, `pad.xml`, `release-manifest.json` |
| `Sweepr_Setup.msi` | `0.1.0` | `3,993,600` (`3.81 MiB`) | `33E5427E84AB8FC4F3D01DFD17404F7CB38B70B9731A8C2CCFBB62876711933A` | `server/public/`, `winget-manifests/`, `release-manifest.json` |
| `SWEEPRCleaner.dmg` | `0.1.0` | `7,420,734` (`7.08 MiB`) | `88F3DF54147B629AFBC636274B215871871C8BB510BFFCC7095956E790EBE952` | `server/public/`, `homebrew/Casks/sweepr-cleaner.rb`, `release-manifest.json` |
| `SWEEPRCleaner.apk` | `0.1.0` | `3,383,176` (`3.23 MiB`) | `620602F6B1A61DD392130D93CCE6B87E7F861E23D0317D47797352DE69CC7098` | `server/public/`, `README.md`, `about.html` |

### 3.2 `SWEEPRCleaner.dmg` `v0.1.0` Divergence Note & Remediation
- **Observed Divergence**:
  - `https://sweeprcleaner.com/SWEEPRCleaner.dmg` (`server/public/SWEEPRCleaner.dmg`), `server/public/release-manifest.json`, `homebrew/Casks/sweepr-cleaner.rb`, `server/public/about.html`, `docs/trust-verification.md`, and `server/test/e2e-p2-p3-acceptance.test.ts` all pin **`7,420,734` bytes** (`88F3DF54147B629AFBC636274B215871871C8BB510BFFCC7095956E790EBE952`).
  - GitHub Release `v0.1.0` previously received a CI-rebuilt `SWEEPRCleaner.dmg` (`7,784,064` bytes, SHA-256 `e2e9a57e...`) because `.github/workflows/build-apps.yml:182` executes `gh release upload "v${TAURI_VERSION}" server/public/SWEEPRCleaner.dmg --clobber || true` on `macos-latest` when triggered on `main`, and `.github/workflows/build-apps.yml:384-424` (`publish-release-manifest`) swallows `git push` failures with `|| true`.
- **Why Local `0.1.0` Was Preserved**: `homebrew/Casks/sweepr-cleaner.rb:5` downloads directly from `https://sweeprcleaner.com/SWEEPRCleaner.dmg` (not GitHub Releases), so keeping `88F3DF54...` keeps live Homebrew installs and `server/test/e2e-p2-p3-acceptance.test.ts` valid.
- **Maintainer Remediation Options** *(run after `gh auth refresh -h github.com`)*:
  - **Option A — Align GitHub Release `v0.1.0` immediately with `sweeprcleaner.com`**:
    ```bash
    gh release upload v0.1.0 server/public/SWEEPRCleaner.dmg --clobber
    ```
  - **Option B — Recommended for `v0.2.0` (Signed & Notarized DMG)**:
    1. Configure `APPLE_SIGNING_IDENTITY`, `APPLE_CERTIFICATE_BASE64`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_ID`, `APPLE_PASSWORD`, and `APPLE_TEAM_ID` secrets in GitHub Actions.
    2. Bump version to `0.2.0` (`app/package.json`, `app/src-tauri/Cargo.toml`, `app/src-tauri/tauri.conf.json`, `packaging/msix/AppxManifest.xml` -> `0.2.0.0`) and tag `v0.2.0`.
    3. Allow `.github/workflows/build-apps.yml` `publish-release-manifest` to commit the notarized artifacts + run `node server/scripts/update-release-listings.mjs --version=0.2.0`, then verify GitHub Release asset SHA-256 matches `server/public/release-manifest.json` and `homebrew/Casks/sweepr-cleaner.rb`.

### 3.3 Chocolatey, Scoop & Homebrew Submission Steps
- **Chocolatey**:
  ```powershell
  cd chocolatey
  choco pack sweepr-cleaner.nuspec
  choco install sweepr-cleaner -s . -y
  choco push "sweepr-cleaner.0.1.0.nupkg" --source https://push.chocolatey.org/ --api-key $env:CHOCOLATEY_API_KEY
  ```
  *(Automated in `.github/workflows/release-syndication.yml:119-145` once `CHOCOLATEY_API_KEY` is configured.)*
- **Scoop**: Publish `scoop/bucket/sweepr-cleaner.json` inside a public `sweepr-cleaner/scoop-bucket` GitHub repository under `bucket/sweepr-cleaner.json`, then test `scoop bucket add sweepr https://github.com/sweepr-cleaner/scoop-bucket` and `scoop install sweepr/sweepr-cleaner`.
- **Homebrew Cask**: On macOS, run `ruby -c homebrew/Casks/sweepr-cleaner.rb` and `brew audit --cask --strict homebrew/Casks/sweepr-cleaner.rb`, then publish to `sweepr-cleaner/homebrew-tap` (`brew tap sweepr-cleaner/tap && brew install --cask sweepr-cleaner`).

---

## 4. Setapp (macOS)

### 4.1 Technical Compatibility
- Unlike the Mac App Store, **Setapp does not require App Sandbox (`com.apple.security.app-sandbox`)**.
- SWEEPR Cleaner's macOS Hardened Runtime configuration (`app/src-tauri/tauri.conf.json:57` `"hardenedRuntime": true` and `app/src-tauri/entitlements.plist`) is compatible with Setapp distribution, allowing SWEEPR's full `macos_specs()` (`app/src-tauri/src/rules.rs:274-301`), `osascript` maintenance (`app/src-tauri/src/system_tools.rs:68-103`), security checks (`app/src-tauri/src/security_health.rs:921`), Disk Space Map (`app/src-tauri/src/duplicates.rs:243-332`), and `/Applications` uninstaller (`app/src-tauri/src/uninstaller.rs:302-325`) to operate normally.

### 4.2 Integration & Submission Checklist
1. **Setapp Partner Application**: Apply at Setapp Developer Portal showcasing SWEEPR Cleaner's 71-rule cache engine, 7-day undo quarantine, duplicate finder, Disk Space Map, and macOS Maintenance tools.
2. **Setapp SDK (`libSetapp` / Setapp Framework)**:
   - Bundle the Setapp Mac Framework in a dedicated `setapp` feature/build flag for the macOS Tauri target (`app/src-tauri/`).
   - Map Setapp active subscription verification (`SCSetappManager` / Setapp receipt) into `app/src-tauri/src/licensing.rs` as an authorized Pro entitlement.
3. **External Paywall & Link Suppression**:
   - Per Setapp review guidelines, suppress Stripe checkout links, `WELCOME20` promos, external license-key purchase prompts (`ActivateModal.svelte`), and self-update nags when built with the Setapp SDK flag.
4. **Developer ID Signing & Apple Notarization**:
   - Configure all 6 GitHub secrets used by `.github/workflows/build-apps.yml:92-97`:
     - `APPLE_SIGNING_IDENTITY` (`Developer ID Application: ...`)
     - `APPLE_CERTIFICATE_BASE64` & `APPLE_CERTIFICATE_PASSWORD`
     - `APPLE_ID`, `APPLE_PASSWORD` (app-specific password), `APPLE_TEAM_ID`
   - Verify `codesign --verify --deep --strict`, `xcrun notarytool submit --wait`, and `xcrun stapler staple` on a macOS build host.

### 4.3 External Blockers (Setapp)
- Setapp partner program approval & Setapp Developer SDK access.
- Apple Developer Program account + `Developer ID Application` certificate & notarization credentials (`APPLE_*`).
- Physical macOS / Xcode build host for `libSetapp` linking and `.app` notarization smoke tests.

---

## 5. Mac App Store (MAS)

### 5.1 App Sandbox Incompatibility Analysis
Apple requires `com.apple.security.app-sandbox = true` for every Mac App Store submission. Enabling App Sandbox blocks the majority of SWEEPR Cleaner's current macOS core (`app/src-tauri/entitlements.plist` intentionally omits `app-sandbox` today):

| Subsystem | Source Reference | Behavior Under `app-sandbox = true` |
|---|---|---|
| macOS Cache & Log Cleaning (`macos_specs()`) | `app/src-tauri/src/rules.rs:274-301` | **Blocked**: Sandboxed containers cannot enumerate or delete third-party `~/Library/Caches/*`, `~/Library/Application Support/*`, `~/Library/Logs`, `~/.Trash`, or Xcode `DerivedData` without explicit user folder grants. |
| Elevated macOS Maintenance (`osascript`) | `app/src-tauri/src/system_tools.rs:68-103` | **Blocked**: `osascript -e 'do shell script "/usr/bin/mdutil -E /" with administrator privileges'` and `dscacheutil` / `killall -HUP mDNSResponder` violate MAS sandboxing and App Review Guideline 2.5.2 / privilege escalation bans. |
| Security Health Inspection | `app/src-tauri/src/security_health.rs:921` | **Blocked/Restricted**: Invoking `/usr/libexec/ApplicationFirewall/socketfilterfw`, `spctl`, and reading `~/Library/LaunchAgents` outside the container fails sandbox checks. |
| App Uninstaller | `app/src-tauri/src/uninstaller.rs:302-325` | **Blocked**: Scanning `/Applications/*.app` and purging associated `~/Library/` leftovers outside the app's sandbox container is not permitted in MAS builds. |
| APFS / Time Machine Snapshot Inspection | `app/src-tauri/src/duplicates.rs:243-332` | **Restricted**: Direct CLI probing of `diskutil info /` and `tmutil listlocalsnapshots /` may fail or require user-selected folder bookmarks for directory traversal. |

### 5.2 Recommended Architecture: MAS Companion Edition vs Full DMG
Do **not** submit the full non-sandboxed desktop binary to App Store Connect (it will be rejected automatically for missing `com.apple.security.app-sandbox`). Instead:
1. **Keep Full Edition Outside MAS**: Distribute the full-power, notarized `SWEEPRCleaner.dmg` via `https://sweeprcleaner.com/download`, Homebrew Cask, and Setapp.
2. **Build a Scoped "MAS Companion Edition"** (separate build flavor/entitlements):
   - Add `com.apple.security.app-sandbox = true` and `com.apple.security.files.user-selected.read-write = true` (plus `com.apple.security.files.downloads.read-write = true` if justified).
   - Scope cleaning & analysis features to user-selected directories via `NSOpenPanel` + security-scoped bookmarks: **Disk Space Map**, **Duplicate File Finder**, **Old Downloads Cleanup**, and **Large File Finder**.
   - Disable `osascript` admin maintenance, `/Applications` uninstaller, and arbitrary `~/Library/Caches/*` rules in the MAS build flavor.
   - Replace external Stripe checkout links inside the MAS build with Apple **StoreKit 2 / RevenueCat IAP** (`com.sweepr.*`) per App Review Guideline 3.1.1.

### 5.3 External Blockers (Mac App Store)
- Active **Apple Developer Program** account (`Mac App Distribution` and `Mac Installer Distribution` certificates + App Store Connect provisioning profile).
- Dedicated MAS sandboxed target (`entitlements-mas.plist`), StoreKit/RevenueCat product IDs in App Store Connect, and App Review metadata.
- Physical macOS + Xcode 16+ host to archive (`.xcarchive`), validate, and upload via `xcrun altool` / Xcode Organizer.
