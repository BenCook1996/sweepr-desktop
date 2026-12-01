# SWEEPR Cleaner — Hardware, UAC & Signing Verification Guide

**Scope:** Checklists F & G (`#14` HDD Shredder, `#15` Portable ZIP & Windows ARM64, `#17` Windows Code Signing, `#21` Drive Optimize / TRIM, `#23` Hibernation Toggle)  
**Helper Scripts:** `scripts/build-portable-zip.ps1`, `scripts/verify-uac-and-hardware.ps1`, `scripts/sign-windows.ps1`  
**Canonical Release Metadata:** `https://sweeprcleaner.com/release-manifest.json`  
**Trust & Checksum Guide:** `docs/trust-verification.md`  

---

## 1. Current Environment Blocker Status Matrix

| Item | Feature | Automated Local Status | Remaining External / Hardware Blocker | Verification Script / Action |
| --- | --- | --- | --- | --- |
| `#14` | HDD Free-Space Zeroing (`shredder.rs`, `Shredder.svelte`) | Rust unit tests pass (drive classification, 3-pass/0-byte overwrite, 1 MiB chunked zeroing, cancel, unwind cleanup, disk-full detection). | Host has `XINCUU-512GB` SATA SSD only — **no fixed physical rotational `HDD`** (`MediaType=HDD`, `BusType!=USB`) attached. | Attach physical HDD and run `verify-uac-and-hardware.ps1 -HddPath "<Drive>:\Test"` + `Shredder.svelte` GUI test. |
| `#15` | Portable Mode & ZIP (`lib.rs`, `cli.rs`, `build-portable-zip.ps1`) | `build-portable-zip.ps1 -SkipBuild -VerifySmoke` passes on `win-x64` (`SWEEPRCleaner.exe` + `portable.flag` + `README-PORTABLE.txt`, `portable_data\` isolation verified). | **Windows 11 ARM64** physical/VM hardware (`Snapdragon X` / `Parallels ARM64`) and `aarch64-pc-windows-msvc` target + **physical USB flash drive** manual GUI check. | Run ARM64 CI build (`.github/workflows/build-apps.yml`) + test ZIP on USB drive & ARM64 Windows 11. |
| `#15` / `#17` | Code Signing & Installer Toolchain (`sign-windows.ps1`, `build-apps.yml`) | `sign-windows.ps1` and `azure/artifact-signing-action@v1` workflow configured; `signtool.exe` (`10.0.26100.0`) detected locally. | Local host missing `makensis.exe`, WiX (`wix`/`candle`), and local SSL.com cert token; GitHub Actions missing `AZURE_*` and `TAURI_SIGNING_PRIVATE_KEY` secrets. | Install NSIS + WiX locally and populate repository secrets for CI. |
| `#21` | Windows Drive Optimize / TRIM (`system_tools.rs`, `Performance.svelte`) | Unit tests (`parse_windows_drive_letter`, `build_drive_optimize_spec`, `classify_optimizable_drive`, `should_retry_with_uac`) pass; un-elevated `Optimize-Volume` returns exit `1`. | Requires **interactive elevated UAC approval** (`Verb = 'runas'`). | Run elevated `verify-uac-and-hardware.ps1 -RunPrivilegedChecks` + `Performance.svelte` UAC approve & cancel checks. |
| `#23` | One-Click Hibernation Toggle (`system_tools.rs`, `Performance.svelte`) | `parse_powercfg_a_output`, `evaluate_hibernation_state`, `inspect_hiberfil_size_via_read_dir`, and `powercfg /a` baseline verified. | Requires **interactive elevated UAC approval** (`powercfg /hibernate off/on`). | Run elevated `verify-uac-and-hardware.ps1 -RunPrivilegedChecks` + `Performance.svelte` toggle & restore check. |

---

## 2. `#15` Portable ZIP Build, Checksums & USB Isolation (Checklist G)

### 2.1 Build & Smoke-Test Portable ZIP Locally

```powershell
# Full build + ZIP + SHA-256 + automated CLI portable_data\ smoke check:
.\scripts\build-portable-zip.ps1 -VerifySmoke

# Package existing release binary without rebuilding frontend/Rust:
.\scripts\build-portable-zip.ps1 -SkipBuild -VerifySmoke

# Preview staging paths without writing files:
.\scripts\build-portable-zip.ps1 -SkipBuild -DryRun
```

Outputs in `dist/`:
- `dist\SWEEPRCleaner-portable-win-x64.zip` containing:
  1. `SWEEPRCleaner.exe` *(compiled from `sweepr.exe` in `app/src-tauri/Cargo.toml`, matching `.github/workflows/build-apps.yml`)*
  2. `portable.flag` *(0-byte marker file)*
  3. `README-PORTABLE.txt`
- `dist\SWEEPRCleaner-portable-win-x64.zip.sha256` *(uppercase 64-char hex + `*filename`, UTF-8 without BOM)*

### 2.2 WebView2 & Storage Isolation Verification (USB / Secondary Drive)

1. Run the automated non-elevated isolation check:
   ```powershell
   .\scripts\verify-uac-and-hardware.ps1 -RunPortableSmoke
   ```
2. For manual USB / secondary-drive GUI verification (Checklist G2):
   - Extract `SWEEPRCleaner-portable-win-x64.zip` onto a USB drive (e.g. `E:\SWEEPRCleaner\`).
   - Confirm `portable.flag` sits beside `SWEEPRCleaner.exe`.
   - Record timestamps of `%APPDATA%\com.sweepr.cleaner` and `%LOCALAPPDATA%\com.sweepr.cleaner` (or verify they do not exist / remain unchanged).
   - Launch `E:\SWEEPRCleaner\SWEEPRCleaner.exe`, change a UI preference, and run a free scan/clean.
   - Verify all Rust state (`ui_preferences.json`, `quarantine/`, `custom_rules.json`, `logs`) is written strictly inside `E:\SWEEPRCleaner\portable_data\`.
   - Verify WebView2 browser profile files (`EBWebView\`) are written inside `E:\SWEEPRCleaner\portable_data\EBWebView\` (via the `WEBVIEW2_USER_DATA_FOLDER` startup hook in `app/src-tauri/src/lib.rs` when unset).

> **Note:** On Windows, `app/src-tauri/src/main.rs` compiles release builds with `windows_subsystem = "windows"`. When scripting headless CLI runs from PowerShell, always use `Start-Process -Wait -PassThru -RedirectStandardOutput ...` rather than bare `& .\SWEEPRCleaner.exe` so PowerShell waits for completion and captures `AttachConsole`/stdout JSON cleanly.

---

## 3. `#21` & `#23` Interactive Elevated UAC Verification (Checklist F4)

### 3.1 Automated Elevated Script (Restores Original State)

Open an **elevated** PowerShell window (*Run as Administrator*) and run:

```powershell
# Preview exact commands without modifying system state:
.\scripts\verify-uac-and-hardware.ps1 -RunPrivilegedChecks -DryRun -DriveLetter C

# Execute #21 (TRIM/Defrag) and #23 (hibernate off -> verify -> hibernate on -> restore original state):
.\scripts\verify-uac-and-hardware.ps1 -RunPrivilegedChecks -DriveLetter C
```

### 3.2 Interactive GUI Walkthrough (`Performance.svelte`)

1. Launch SWEEPR Cleaner **non-elevated** (as a normal user) with an active Pro license, and navigate to **Performance**.
2. **`#21` Drive Optimization:**
   - Verify fixed SSDs show `Run TRIM` (`retrim`), fixed HDDs show `Defragment` (`defrag`), and removable USB/SD drives are disabled (`Skipped`).
   - Click **Run TRIM** on `C:` and **Cancel** the Windows UAC prompt -> confirm the UI displays `"Administrator permission was cancelled."` without crashing or sticking in a busy state.
   - Click **Run TRIM** again and **Approve** UAC -> confirm `Optimize-Volume -DriveLetter C -ReTrim` succeeds and displays `"TRIM optimization completed for SSD C:."`.
3. **`#23` Hibernation Toggle:**
   - Note the initial `hiberfil.sys` size and Fast Startup notice in the UI.
   - Toggle Hibernation **Off** and **Cancel** UAC -> confirm the switch reverts cleanly and shows `"Administrator permission was cancelled."`.
   - Toggle Hibernation **Off** and **Approve** UAC -> confirm `C:\hiberfil.sys` is removed and UI shows `0 B reserved`.
   - Toggle Hibernation **On** and **Approve** UAC -> confirm `C:\hiberfil.sys` and Fast Startup status restore cleanly.

---

## 4. `#14` Physical Rotational HDD Verification (Checklist F3)

1. Attach an internal/external **fixed** rotational HDD (`sysinfo::DiskKind::HDD`, `!is_removable`; note that USB-attached enclosures may report `BusType = USB` / `is_removable = true` and will be intentionally blocked by `shredder.rs`!).
2. Validate the drive via PowerShell before testing:
   ```powershell
   .\scripts\verify-uac-and-hardware.ps1 -HddPath "D:\WipeTest"
   ```
3. In the desktop app (**Privacy -> File Shredder** / `Shredder.svelte`):
   - Verify SSD/NVMe (`C:`) and USB flash drives show `free_space_wipe_allowed = false` with the wear-leveling block reason.
   - Select the verified HDD volume (`D:\`), click **Zero HDD Free Space**, confirm the two-step prompt, and observe live progress (`shredder://wipe-progress`).
   - Test mid-run **Cancel** (`cancel_wipe_free_space`) and verify no `.sweepr_free_wipe_*.tmp` file remains in `D:\`.

---

## 5. `#15` Windows ARM64 Verification (Checklist F2)

1. **GitHub Actions CI Matrix:** `.github/workflows/build-apps.yml` includes `win-arm64` (`rust_target: aarch64-pc-windows-msvc`), producing `SWEEPRCleaner-portable-win-arm64.zip` (and `SWEEPRCleaner-arm64.exe` / `Sweepr_Setup-arm64.msi` when `AZURE_CLIENT_ID` is configured).
2. **Local Cross-Compile (on x64 Windows):**
   ```powershell
   rustup target add aarch64-pc-windows-msvc
   .\scripts\build-portable-zip.ps1 -Arch arm64
   ```
3. **Device Test (Snapdragon X / Parallels ARM64 Windows 11):**
   - Extract `SWEEPRCleaner-portable-win-arm64.zip`, confirm native ARM64 execution in Task Manager (`Architecture: Arm64`), and run `.\scripts\verify-uac-and-hardware.ps1 -RunPortableSmoke -BinaryPath ".\SWEEPRCleaner.exe"`.

---

## 6. `#15` & `#17` Code Signing, Installer Toolchain & CI Secrets (Checklists F1 & C2)

### 6.1 Required GitHub Actions Repository Secrets

| Secret Name | Purpose | Consumer |
| --- | --- | --- |
| `AZURE_TENANT_ID` | Azure Entra tenant for Artifact Signing | `.github/workflows/build-apps.yml` (`azure/artifact-signing-action@v1`) |
| `AZURE_CLIENT_ID` | App registration client ID (enables `azure-check`) | `build-apps.yml`, `scripts/sign-windows.ps1` |
| `AZURE_CLIENT_SECRET` | Service principal secret (`sweepr-signing` / `sweepr-prod-profile`) | `build-apps.yml` |
| `SWEEPR_CERT_THUMBPRINT` | SSL.com certificate SHA-1 thumbprint (`1800DBEA6FE847D384E549D02CA372C3D45D8B81`) | `scripts/sign-windows.ps1` |
| `TAURI_SIGNING_PRIVATE_KEY` | Ed25519 private key for `.sig` auto-update sidecars | `tauri-apps/tauri-action` |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Passphrase for `TAURI_SIGNING_PRIVATE_KEY` | `tauri-apps/tauri-action` |

### 6.2 Local Windows Installer & Signing Prerequisites (`#17`)

To rebuild and sign `SWEEPRCleaner.exe` (NSIS) and `Sweepr_Setup.msi` (WiX) locally:
1. Install **Windows 10/11 SDK** (provides `signtool.exe`), **NSIS 3.x** (`makensis.exe`), and **WiX Toolset** (`wix.exe` / `candle.exe` + `light.exe`).
2. Verify toolchain & env readiness without exposing secret values:
   ```powershell
   .\scripts\verify-uac-and-hardware.ps1 -DryRun
   ```
3. Build signed installers via Tauri (`npm run tauri build` in `app/`), verify signatures (`.\scripts\sign-windows.ps1 -VerifyOnly`), and refresh `server/public/release-manifest.json` + `docs/trust-verification.md` checksums (`node server/scripts/update-release-listings.mjs`).
