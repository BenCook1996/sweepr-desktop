# SWEEPR Cleaner — Cross-OS Hardware & CI Secret Verification Guide

**Scope:** `#8` (Disk Space Map, APFS Purgeable/Snapshots & Finder Quick Action), `#10` (OS Security Health Check), `#12` (Linux Support & SteamOS), `#18` (macOS System Maintenance Helpers), and `R3` (External-Secret & Hardware Blocker Checklists)  
**Helper Scripts:** `scripts/verify-macos.sh` (LF-only), `scripts/verify-linux.sh` (LF-only)  
**CI Workflows:** `.github/workflows/build-apps.yml`, `.github/workflows/ios-release.yml`, `.github/workflows/ci.yml`  
**Related Guides:** `docs/ci-signing-checklist.md`, `docs/store-submissions.md`, `docs/hardware-uac-verification.md`

---

## 1. Current Environment Blocker Status Matrix (`R3`)

| Item | Capability | Verified Locally (Windows x64) | External / Hardware / Secret Blocker | Verification Script / Action |
| --- | --- | --- | --- | --- |
| `#8` | Disk Space Map, APFS Purgeable & Snapshots, Finder Quick Action (`duplicates.rs`, `DiskSpaceMap.svelte`) | `build_disk_tree`, `parse_diskutil_apfs_purgeable`, `parse_tmutil_local_snapshots` (incl. `Non-purgeable`, comma bytes, `0 B`, `KB`/`KiB`..`TB`/`TiB`, `com.apple.os.update-*`) pass `cargo test --lib`; `DiskSpaceMap.svelte` & `Duplicates.svelte` pass `tsc` & Tier-5 guards. | **No physical Mac host** for live `diskutil info /`, `tmutil listlocalsnapshots /`, APFS UI card, or macOS Finder Quick Action / Automator `--scan-dir` launch. | Run `./scripts/verify-macos.sh` on macOS + interactive GUI check in §3. |
| `#10` | OS Security Health Check (`security_health.rs`, `Privacy.svelte`) | macOS (`spctl`, `XProtect` `Info.plist`, `socketfilterfw`, `LaunchAgents`) and Linux (`ufw`, `ufw.conf` + `firewalld` precedence, `stdout+stderr` capture, `.desktop` autostart) parser & `build_security_health_report` tests pass `cargo test --lib`; `Privacy.svelte` re-entrancy guard verified. | **No physical Mac or Linux/SteamOS host** for live `spctl`, `socketfilterfw`, XProtect bundle, `ufw`, or `firewall-cmd --state` execution. | Run `./scripts/verify-macos.sh` on macOS and `./scripts/verify-linux.sh` on Linux/SteamOS. |
| `#12` | Linux Desktop Support & SteamOS (`rules.rs`, `uninstaller.rs`, `Apps.svelte`, `Performance.svelte`) | All 20 `linux_specs()`, Flatpak/Snap/`dpkg`/`rpm`/`pacman` parsers, remnant validation, and UI visibility/read-only startup guards pass `cargo test --lib` & Tier-5 UI guards. | **No physical Linux or SteamOS host** to install/launch `.deb`, `.rpm`, `.AppImage`, or test live Flatpak/Snap/`pkexec` uninstall & Mesa/Proton caches. | Run `./scripts/verify-linux.sh` on Ubuntu/Fedora/SteamOS + interactive checklist in §4. |
| `#18` | macOS Maintenance Helpers (`system_tools.rs`, `Performance.svelte`) | `parse_macos_maintenance_task`, `build_macos_maintenance_spec`, `format_macos_maintenance_result` pass `cargo test --lib`; `Performance.svelte` OS copy & button guards pass `tsc` & Tier-5 UI guards. | **No physical Mac host** for live `mdutil -E /`, `lsregister`, `dscacheutil -flushcache` + `killall -HUP mDNSResponder`, or Apple Developer ID signing & notarization. | Run `./scripts/verify-macos.sh --run-maintenance` on macOS + GUI walkthrough in §3. |
| `R3` | CI Release Signing, Notarization & Manifest Auto-Publish (`build-apps.yml`, `tauri.conf.json`) | Workflows & signing scripts audited; `APPLE_*` and `AZURE_*` gates inspected. | Missing GitHub Actions secrets (`APPLE_*`, `AZURE_*`, `TAURI_SIGNING_PRIVATE_KEY`) + `tauri.conf.json` / `build-apps.yml` pipeline issues documented in §2. | Configure secrets in GitHub Settings and resolve §2.2 pipeline items before cutting `v0.2.0`. |

---

## 2. CI Secrets & Release Pipeline Blockers (`R3`)

### 2.1 Required GitHub Actions Secrets (`BenCook1996/sweepr-desktop`)

Verify currently configured secrets from an authenticated shell:
```bash
gh auth status
gh secret list --repo BenCook1996/sweepr-desktop
```

1. **macOS Signing & Notarization (`.github/workflows/build-apps.yml:89-163`):**
   - `APPLE_SIGNING_IDENTITY` — e.g. `Developer ID Application: Benjamin Cook (<TEAMID>)`
   - `APPLE_CERTIFICATE_BASE64` — Base64 `.p12` Developer ID Application certificate
   - `APPLE_CERTIFICATE_PASSWORD` — `.p12` export passphrase
   - `APPLE_ID` — Apple ID email for `xcrun notarytool submit`
   - `APPLE_PASSWORD` — App-specific password for `notarytool`
   - `APPLE_TEAM_ID` — 10-character Apple Developer Team ID
   *(When `APPLE_SIGNING_IDENTITY` is absent, `build-apps.yml:135-137` falls back to ad-hoc `codesign --sign "-"` and skips `notarytool`/`stapler`, so Gatekeeper warns on downloaded DMGs.)*

2. **iOS App Store Connect & RevenueCat (`.github/workflows/ios-release.yml`):**
   - `APPLE_IOS_CERTIFICATE_BASE64`, `APPLE_IOS_CERTIFICATE_PASSWORD`, `APPLE_PROVISIONING_PROFILE_BASE64`, `APPLE_ASC_KEY_ID`, `APPLE_ASC_ISSUER_ID`, `APPLE_ASC_PRIVATE_KEY`, `REVENUECAT_API_KEY` (`appl_...`), `APPLE_TEAM_ID`.

3. **Windows Azure Artifact Signing & Tauri Updater (`.github/workflows/build-apps.yml:235-363`):**
   - `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`
   - `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` (matching compiled-in `DEFAULT_PUBKEY_B64` `t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8`)

### 2.2 Known CI Pipeline & `v0.1.0` Artifact Blockers
1. **`app/src-tauri/tauri.conf.json:37` `signCommand` vs `build-apps.yml` `azure-check`:**
   - `tauri.conf.json` unconditionally configures `bundle.windows.signCommand` to invoke `scripts/sign-windows.ps1`, which requires `SWEEPR_CERT_THUMBPRINT` / a local SSL.com cert.
   - Even though `.github/workflows/build-apps.yml:249` gates `azure/artifact-signing-action@v1` behind `steps.azure-check.outputs.enabled == 'true'`, `tauri-action` still invokes `tauri.conf.json`'s `signCommand` during `win-x64` & `win-arm64` bundling, causing those jobs to fail when neither `AZURE_*` nor a local SSL.com cert is present.
2. **`build-apps.yml:366` `publish-release-manifest` `needs: build-tauri`:**
   - Because `publish-release-manifest` waits for all 4 matrix jobs (`mac-universal`, `linux-x64`, `win-x64`, `win-arm64`) without `if: always()` (or partial artifact handling), a Windows signing failure prevents `linux-metadata.json` and `dmg-metadata.json` from being committed to `server/public/release-manifest.json`.
   - Note also `build-apps.yml:424` swallows `git push origin HEAD:main || true` errors.
3. **`v0.1.0` `SWEEPRCleaner.dmg` Hash Divergence:**
   - `server/public/SWEEPRCleaner.dmg` (`7,420,734` bytes, SHA-256 `88F3DF54147B629AFBC636274B215871871C8BB510BFFCC7095956E790EBE952`) matches `server/public/release-manifest.json`, `homebrew/Casks/sweepr-cleaner.rb`, and `docs/trust-verification.md`.
   - GitHub Release `v0.1.0` carries a CI-rebuilt DMG (`7,784,064` bytes, SHA-256 `e2e9a57e...`) uploaded by `build-apps.yml:182` (`gh release upload "v${TAURI_VERSION}" server/public/SWEEPRCleaner.dmg --clobber || true`). See `docs/store-submissions.md` §3.2 for remediation (`gh release upload v0.1.0 server/public/SWEEPRCleaner.dmg --clobber` or cutting signed/notarized `v0.2.0`).

### 2.3 Verified `v0.1.0` Linux Release Assets (Reference)
| Asset | Bytes | SHA-256 |
| --- | ---: | --- |
| `SWEEPRCleaner_0.1.0_amd64.deb` | `3994914` | `bb2f4fab80a87e391679171a76bcce557e6184b7fd4c847217f671cfebf6ed37` |
| `SWEEPRCleaner-0.1.0-1.x86_64.rpm` | `3995493` | `ad68f1e93069f588fbded9513c642274cf0b8bd383c3a90446f11eb8b24e2eac` |
| `SWEEPRCleaner_0.1.0_amd64.AppImage` | `82495992` | `02dcdddc7ba1e9fddaf20a4fc2de43674788846ef2f5a5ee37532467b21affe9` |

---

## 3. macOS Hardware Execution Checklist (`#8`, `#10`, `#18`)

### 3.1 Preflight Script
```bash
chmod +x scripts/verify-macos.sh
./scripts/verify-macos.sh
# Optional (also runs mdutil -s / and user/local lsregister refresh):
./scripts/verify-macos.sh --run-maintenance
```
Confirm:
- [ ] `cargo test --lib` passes all macOS tests (`duplicates`, `security_health`, `rules`, `uninstaller`, `system_tools`, `cli`).
- [ ] `diskutil info /` and `tmutil listlocalsnapshots /` output matches `Duplicates.svelte` APFS Space card.
- [ ] `spctl --status`, `socketfilterfw --getglobalstate`, and `XProtect` `Info.plist` version match **Privacy -> OS Security Health**.
- [ ] When validating a signed release DMG: `codesign --verify`, `spctl --assess`, and `xcrun stapler validate` succeed and `lipo -info` reports both `x86_64` and `arm64`.

### 3.2 Interactive GUI Walkthrough on macOS
1. **`#8` Disk Space Map & APFS (`Duplicates.svelte` / `DiskSpaceMap.svelte`):**
   - Open **Duplicates & Space -> Large Files & Disk Map**, scan `~`, switch between **Treemap** and **Sunburst**, click a folder to drill down, and verify **Reveal** opens **Finder**.
   - Verify the **APFS Purgeable Space & Local Snapshots** summary matches `diskutil info /` and `tmutil listlocalsnapshots /`.
   - **Finder Quick Action / Folder Launch (`--scan-dir`):** Run `open -a "SWEEPR Cleaner" --args --scan-dir "$HOME/Downloads"` (or configure a Finder Quick Action invoking `SWEEPRCleaner --scan-dir "$1"`) and confirm the app opens directly to the scanned folder.
   - Verify TCC **Full Disk Access** prompt (`Cleaner.svelte`) opens **System Settings -> Privacy & Security -> Full Disk Access** when `~/Library/Safari` / `~/.Trash` is blocked.
2. **`#10` OS Security Health (`Privacy.svelte`):**
   - Navigate to **Privacy -> OS Security Health**, click **Recheck**, and verify Gatekeeper, XProtect version, Application Firewall, and `LaunchAgents` audit match local system state with zero network calls.
3. **`#18` macOS System Maintenance (`Performance.svelte`):**
   - Verify **macOS System Maintenance** section renders (and Windows-only TRIM/Hibernation sections stay hidden).
   - Run **Rebuild LaunchServices** (`lsregister`) -> confirm success banner without UAC/admin prompt.
   - Run **Flush DNS Cache** and **Rebuild Spotlight Index** -> test both **Cancel** (confirms `"Administrator authorization was cancelled."`) and **Approve** in the macOS Touch ID / password dialog.

---

## 4. Linux & SteamOS Hardware Execution Checklist (`#10`, `#12`)

### 4.1 Preflight Script
```bash
chmod +x scripts/verify-linux.sh
./scripts/verify-linux.sh
# Or inspect downloaded release packages directly:
./scripts/verify-linux.sh \
  --deb ~/Downloads/SWEEPRCleaner_0.1.0_amd64.deb \
  --rpm ~/Downloads/SWEEPRCleaner-0.1.0-1.x86_64.rpm \
  --appimage ~/Downloads/SWEEPRCleaner_0.1.0_amd64.AppImage
```
Confirm:
- [ ] `sha256sum` matches §2.3 (`v0.1.0`) or `server/public/release-manifest.json`.
- [ ] `cargo test --lib` passes all Linux tests (`rules`, `uninstaller`, `security_health`, `duplicates`, `cli`).
- [ ] `ufw status` / `firewall-cmd --state` output matches **Privacy -> OS Security Health**.

### 4.2 Interactive Desktop & SteamOS Walkthrough
1. **Package Install & Launch (`#12`):**
   - **Debian/Ubuntu:** `sudo apt install ./SWEEPRCleaner_0.1.0_amd64.deb` -> launch from app menu and verify `sweepr --scan --dry-run --json` outputs valid JSON with `ok: true`.
   - **Fedora/RHEL:** `sudo dnf install ./SWEEPRCleaner-0.1.0-1.x86_64.rpm` -> launch cleanly on Wayland & X11.
   - **SteamOS / Universal:** `chmod +x SWEEPRCleaner_0.1.0_amd64.AppImage && ./SWEEPRCleaner_0.1.0_amd64.AppImage` (note: on distros without `libfuse2`, test with `APPIMAGE_EXTRACT_AND_RUN=1`).
2. **Cleaner & SteamOS Proton Rules (`Cleaner.svelte` / `rules.rs`):**
   - Run a **Scan** and verify Mesa (`~/.cache/mesa_shader_cache*`), RADV, Flatpak (`~/.var/app/*/cache`), Snap (`~/snap/*/*/.cache`), and Steam/Proton (`compatdata/*/pfx/.../{Temp,CrashDumps,D3DSCache}`) buckets enumerate safely without touching game saves.
3. **Uninstaller (`Apps.svelte` / `uninstaller.rs`):**
   - Verify Flatpak, Snap, `.desktop` / AppImage, and `dpkg`/`rpm`/`pacman` apps appear even when `estimated_size === 0`.
   - Uninstall a test AppImage (moves to Trash) and a test Flatpak (`flatpak uninstall`), and verify **Force Remove Leftovers** is never offered for `FLATPAK:`/`SNAP:`/`DESK*:` entries.
4. **Performance & Security Health (`Performance.svelte`, `Privacy.svelte`):**
   - Verify **Performance** shows Linux-specific RAM copy and **Read-only** startup badges (no failing toggle switch on `~/.config/autostart`).
   - Verify **Privacy -> OS Security Health** reports `UFW` or `firewalld` status (even if `ufw.conf` is `ENABLED=no` while `firewalld` is running, or `firewall-cmd --state` prints `not running` on stderr) and inspects `/etc/xdg/autostart` + `~/.config/autostart`.
