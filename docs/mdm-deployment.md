# SWEEPR Cleaner — Enterprise & MDM Deployment Guide (Phase 2)

**Windows Machine-Wide MSI:** `Sweepr_Setup.msi` (`https://sweeprcleaner.com/Sweepr_Setup.msi`)  
**Windows GPO Templates:** `packaging/enterprise/windows/SWEEPRCleaner.admx` & `packaging/enterprise/windows/en-US/SWEEPRCleaner.adml`  
**macOS Enterprise MDM Profile:** `packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig`  
**Multi-Seat Admin Console:** `https://sweeprcleaner.com/enterprise`  
**Canonical Checksum Source:** `https://sweeprcleaner.com/release-manifest.json`  
**Support:** support@sweeprcleaner.com  

---

## 1. Scope, Multi-Seat B2B Tiers & Admin Console

This guide covers **Phase-2 enterprise fleet deployment** for IT administrators managing Windows and macOS endpoints via Microsoft Intune, Active Directory Group Policy (GPO), Jamf Pro, Kandji, or RMM automation.

### 1.1 Multi-Seat B2B Plans

Alongside consumer plans (`solo_annual` for 1 device; `monthly`, `six_month`, `annual`, and `lifetime` for up to 5 devices), SWEEPR Cleaner offers volume **Multi-Seat B2B Annual Tiers**:

| Plan SKU | Included Seats (`maxDevices`) | Billing Interval | Refund Window | Target Fleet |
| --- | ---: | --- | ---: | --- |
| `team_10` | 10 seats | Annual | 30 days | Small IT teams, labs, agencies |
| `team_25` | 25 seats | Annual | 30 days | Mid-sized departments & MSPs |
| `team_100` | 100 seats | Annual | 30 days | Enterprise workgroups & managed fleets |

### 1.2 Multi-Seat Admin Console (`/enterprise`) & API Endpoints

Organization administrators manage seats, enrolled endpoints, and MDM deployment artifacts at **`/enterprise`** (authenticated with an Org Admin Key `org_adm_...` or the organization owner's portal session).

| Capability | Canonical Endpoint | Console Alias / Compatibility Endpoint | Auth |
| --- | --- | --- | --- |
| **Seat summary & device roster** | `GET /v1/org/summary` | `GET /api/enterprise/overview`, `GET /api/enterprise/seats` | Org Admin Key / Owner Session |
| **Pre-assign or label a seat** | `POST /v1/org/seats/assign` | `POST /api/enterprise/seats/assign` | Org Admin Key / Owner Session |
| **Revoke an enrolled device seat** | `DELETE /v1/org/seats/:deviceId` | `DELETE /api/enterprise/devices/:deviceId`, `POST /api/enterprise/devices/revoke` | Org Admin Key / Owner Session |
| **Generate multi-use MDM token (`ptk_org_...`)** | `POST /v1/org/mdm-tokens` | `DELETE /v1/org/mdm-tokens/:tokenId` (revoke) | Org Admin Key / Owner Session |
| **Export MDM policy bundle (ADMX / ADML / `.mobileconfig` / JSON)** | `GET /v1/org/export/mdm` | `GET /api/enterprise/mdm-export` | Org Admin Key / Owner Session |
| **Export CSV seat & device roster** | `GET /v1/org/export/csv` | `GET /api/enterprise/export.csv` | Org Admin Key / Owner Session |

> **Multi-Use Fleet Enrollment (`ptk_org_...`):**  
> Single-use portal pairing tokens (`ptk_...`) expire after 120 seconds and one redemption. For unattended Intune/GPO/Jamf fleet rollouts, generate a revocable multi-use **Organization MDM Token (`ptk_org_...`)** via `POST /v1/org/mdm-tokens` (or the `/enterprise` console). Each enrolled machine redeems the token against `/api/device-link/redeem` up to the organization's `seat_limit` (`10`, `25`, or `100`), and revoking a retired device via `DELETE /v1/org/seats/:deviceId` or `DELETE /api/enterprise/devices/:deviceId` immediately frees that seat for a replacement machine.

---

## 2. Silent Installer Deployment

### 2.1 Windows Silent MSI (`Sweepr_Setup.msi`)

`Sweepr_Setup.msi` installs machine-wide (`Scope: machine`) under `%ProgramFiles%\SWEEPRCleaner\`. Before deploying, verify the MSI SHA-256 against `https://sweeprcleaner.com/release-manifest.json` (see `docs/trust-verification.md`).

| Action | Command |
| --- | --- |
| **Silent install (no UI, no reboot)** | `msiexec.exe /i "Sweepr_Setup.msi" /qn /norestart` |
| **Silent install with verbose log** | `msiexec.exe /i "Sweepr_Setup.msi" /qn /norestart /L*v "%TEMP%\sweepr-install.log"` |
| **Passive progress bar only** | `msiexec.exe /i "Sweepr_Setup.msi" /qb /norestart` |
| **Silent uninstall (from MSI)** | `msiexec.exe /x "Sweepr_Setup.msi" /qn /norestart` |

#### Alternative Windows Installers & Binary Name Differences

- **Winget (machine/user silent):**
  ```powershell
  winget install --id Sweepr.SweeprCleaner --exact --silent --accept-package-agreements --accept-source-agreements
  ```
- **NSIS EXE (`SWEEPRCleaner.exe`, per-user):**
  ```cmd
  SWEEPRCleaner.exe /S
  ```
- **Executable filenames on disk:** Both `Sweepr_Setup.msi` and the NSIS installer (`SWEEPRCleaner.exe`) install the application binary as **`sweepr.exe`** (`%ProgramFiles%\SWEEPRCleaner\sweepr.exe` for MSI), whereas the standalone **Portable ZIP** packages the binary as **`SWEEPRCleaner.exe`** alongside `portable.flag`.

#### Silent Uninstall by Registry ProductCode

If the original `.msi` file is no longer cached locally, query the installed MSI ProductCode GUID:

```powershell
$app = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*" -ErrorAction SilentlyContinue |
  Where-Object { $_.DisplayName -like "SWEEPR*" -and $_.PSChildName -match '^\{[0-9A-Fa-f-]+\}$' } |
  Select-Object -First 1

if ($app) {
  Start-Process "msiexec.exe" -ArgumentList "/x $($app.PSChildName) /qn /norestart" -Wait
}
```

### 2.2 Headless CLI Token Activation (`--activate-token`) & Portable Mode (`--portable`)

For user-session login scripts, portable USB deployments, or RMM jobs running in the **target user's session**, SWEEPR Cleaner supports headless token redemption:

```cmd
"%ProgramFiles%\SWEEPRCleaner\sweepr.exe" --activate-token ptk_REPLACE_WITH_PORTAL_TOKEN
```

For portable ZIP deployments (writes credentials to `portable_data\` beside `SWEEPRCleaner.exe` when `--portable` or an adjacent `portable.flag` marker file is present):

```cmd
"D:\Tools\SWEEPRCleaner\SWEEPRCleaner.exe" --portable --activate-token ptk_REPLACE_WITH_PORTAL_TOKEN
```

> **Important `SYSTEM` vs. Interactive User `%AppData%` Caveat:**  
> Running `sweepr.exe --activate-token ...` (or `SWEEPRCleaner.exe --activate-token ...` from a non-portable script) directly inside an elevated Intune `SYSTEM` script writes sealed credentials (`account.json` / `entitlement.jws`) into the `SYSTEM` profile (`%SystemRoot%\System32\config\systemprofile\AppData\Roaming\com.sweepr.cleaner`) — **not** the signed-in user's `%AppData%`.  
> - Use **GPO / Intune ADMX policies (`HKLM\SOFTWARE\Policies\SWEEPRCleaner`)** when deploying via Intune `SYSTEM` or Active Directory Computer Configuration.  
> - Use **`--activate-token`** only when executing in the interactive user context (e.g., Intune User-context script / logon script) or with **`--portable`** / **`portable.flag`** for a self-contained portable directory (`portable_data\`).

---

## 3. Windows Group Policy (ADMX / ADML) & Intune Deployment

SWEEPR Cleaner ships official Windows Administrative Templates in the repository:

- **`packaging/enterprise/windows/SWEEPRCleaner.admx`** (Machine-scoped `PolicyDefinitions` XML)
- **`packaging/enterprise/windows/en-US/SWEEPRCleaner.adml`** (English US resource strings & presentations)

### 3.1 Supported Policy Values (`HKLM\SOFTWARE\Policies\SWEEPRCleaner`)

All policies target **`HKEY_LOCAL_MACHINE\SOFTWARE\Policies\SWEEPRCleaner`** (`class="Machine"` — never `HKCU`):

| Policy Value Name | Registry Type | Allowed Data / Range | Client Behavior |
| --- | --- | --- | --- |
| `LicenseToken` | `REG_SZ` | `ptk_org_...`, `ptk_...`, or Ed25519 JWS (`maxLength=4096`) | **Higher-precedence enterprise token.** Checked before `ActivationToken`; useful for pushing fleet-wide token overrides without replacing `ActivationToken`. |
| `ActivationToken` | `REG_SZ` | `ptk_org_...`, `ptk_...`, or Ed25519 JWS (`maxLength=4096`) | **Standard MDM activation token.** Automatically provisions the endpoint on startup when `LicenseToken` is absent. |
| `DisableTelemetry` | `REG_DWORD` | `1` (Enabled) / `0` (Disabled) | When `1`, locks **Zero-Telemetry / Offline Mode ON** (`telemetry_enabled = false`) and prevents local users from opting into crash or diagnostic telemetry in Settings. |
| `DisableUpdates` | `REG_DWORD` | `1` (Enabled) / `0` (Disabled) | When `1`, disables in-app update checks and self-installers so IT controls upgrades centrally via MSI/Intune/Winget. |
| `QuarantineBudgetGB` | `REG_DWORD` | `0` or `2`–`10` (integer GB) | `0` disables the 7-day Undo Quarantine and routes cleaned items to the OS Recycle Bin / Trash; `2`–`10` locks the Undo Quarantine disk cap to that GB limit. |
| `DisableScheduledClean` | `REG_DWORD` | `1` (Enabled) / `0` (Disabled) | When `1`, blocks users from enabling scheduled background cleaning and rejects `--scheduled-clean` runs. |

> **32-bit `REG_DWORD` Note:** `QuarantineBudgetGB` is configured in gigabytes (`0` or `2`–`10`) rather than bytes so every valid setting fits safely within a standard 32-bit Windows `REG_DWORD` without overflow.

### 3.2 Active Directory GPO Central Store Setup

1. **Copy ADMX/ADML to the Central Store:**
   - Copy `packaging/enterprise/windows/SWEEPRCleaner.admx` to:
     `\\<domain>\SYSVOL\<domain>\Policies\PolicyDefinitions\SWEEPRCleaner.admx`
     *(or `C:\Windows\PolicyDefinitions\` for local Group Policy testing).*
   - Copy `packaging/enterprise/windows/en-US/SWEEPRCleaner.adml` to:
     `\\<domain>\SYSVOL\<domain>\Policies\PolicyDefinitions\en-US\SWEEPRCleaner.adml`
     *(or `C:\Windows\PolicyDefinitions\en-US\`).*
2. **Deploy `Sweepr_Setup.msi` (Software Installation):**
   - Place `Sweepr_Setup.msi` on a read-accessible DFS/UNC share (e.g., `\\corp.local\NetLogon\Packages\Sweepr_Setup.msi`) with `Domain Computers` Read access.
   - Open Group Policy Management Editor → `Computer Configuration` → `Policies` → `Software Settings` → `Software installation` → `New` → `Package...` → select `Sweepr_Setup.msi` → **Assigned**.
3. **Configure SWEEPR Policies:**
   - In Group Policy Management Editor, navigate to:
     `Computer Configuration` → `Policies` → `Administrative Templates` → `SWEEPR Cleaner`.
   - Enable **Configure Activation Token** (or **Configure Enterprise License Token**) and paste your `ptk_org_...` MDM token from `/enterprise`.
   - Optionally enable **Lock Zero-Telemetry / Offline Diagnostic Mode**, **Disable In-App Self-Updates**, **Lock Undo Quarantine Storage Budget (GB)**, and **Disable Scheduled Background Cleaning**.
4. **Verify on Client:**
   ```cmd
   gpupdate /force
   reg query "HKLM\SOFTWARE\Policies\SWEEPRCleaner"
   ```

### 3.3 Microsoft Intune Deployment (LOB MSI + ADMX Import)

1. **Package & Assign App:**
   - Upload `Sweepr_Setup.msi` as a Line-of-Business (LOB) MSI app (or wrap in `.intunewin` Win32 package).
   - **Install Command:** `msiexec /i "Sweepr_Setup.msi" /qn /norestart`
   - **Uninstall Command:** `msiexec /x "{MSI-PRODUCT-CODE}" /qn /norestart`
   - **Install Behavior:** `System` (Device context).
   - **Detection Rule:** File exists at `C:\Program Files\SWEEPRCleaner\sweepr.exe` (note: MSI/NSIS install `sweepr.exe`; portable ZIP uses `SWEEPRCleaner.exe`).
2. **Import ADMX / ADML into Intune:**
   - Go to **Microsoft Intune admin center** → `Devices` → `Manage devices` → `Configuration` → **Import ADMX** tab → **Import**.
   - Upload **`packaging/enterprise/windows/SWEEPRCleaner.admx`** as the ADMX file and **`packaging/enterprise/windows/en-US/SWEEPRCleaner.adml`** as the ADML file (wait for `Available` status).
3. **Create Configuration Profile:**
   - Create a new profile: Platform **Windows 10 and later**, Profile type **Templates** → **Imported Administrative Templates (Preview)**.
   - Under **Computer Configuration** → **SWEEPR Cleaner**, configure `ActivationToken` (or `LicenseToken`), `DisableTelemetry`, `DisableUpdates`, `QuarantineBudgetGB`, and `DisableScheduledClean`.
4. **PowerShell Alternative (Proactive Remediation / Platform Script as `System`, 64-bit):**
   ```powershell
   $PolicyPath = "HKLM:\SOFTWARE\Policies\SWEEPRCleaner"
   if (-not (Test-Path $PolicyPath)) {
     New-Item -Path $PolicyPath -Force | Out-Null
   }
   New-ItemProperty -Path $PolicyPath -Name "ActivationToken" -Value "ptk_org_REPLACE_WITH_PORTAL_TOKEN" -PropertyType String -Force | Out-Null
   New-ItemProperty -Path $PolicyPath -Name "DisableTelemetry" -Value 1 -PropertyType DWord -Force | Out-Null
   New-ItemProperty -Path $PolicyPath -Name "DisableUpdates" -Value 1 -PropertyType DWord -Force | Out-Null
   New-ItemProperty -Path $PolicyPath -Name "QuarantineBudgetGB" -Value 5 -PropertyType DWord -Force | Out-Null
   New-ItemProperty -Path $PolicyPath -Name "DisableScheduledClean" -Value 0 -PropertyType DWord -Force | Out-Null
   ```

---

## 4. macOS MDM Deployment (`SWEEPRCleaner-Enterprise.mobileconfig`)

### 4.1 Important Distinction: Enterprise macOS Profile vs. Consumer iOS WebClip

| Artifact | Purpose & Platform | Payload Type | Target Identifier / Domain |
| --- | --- | --- | --- |
| **`packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig`** | **macOS Enterprise Desktop MDM** (Managed Preferences for Jamf Pro, Kandji, Intune) | `com.apple.ManagedClient.preferences` (`PayloadScope: System`) | `com.sweepr.cleaner` (primary) and `com.sweepr.app` (legacy compatibility) |
| `server/public/SWEEPRCleaner.mobileconfig` | Consumer iOS Safari Home Screen WebClip (`/SWEEPRCleaner.mobileconfig`) | `com.apple.webClip.managed` | `com.sweeprcleaner.ios.installer` (`https://sweeprcleaner.com/ios-app`) |

Do **not** deploy `server/public/SWEEPRCleaner.mobileconfig` to macOS endpoints; always use **`packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig`** (or download a pre-populated profile from `/v1/org/export/mdm` / `/api/enterprise/mdm-export`).

### 4.2 Supported macOS Managed Preference Keys

Under `Forced` → `mcx_preference_settings` for domain `com.sweepr.cleaner` (and legacy `com.sweepr.app`), SWEEPR Cleaner reads:

- `ActivationToken` (`string`) — `ptk_org_...`, `ptk_...`, or Ed25519 JWS.
- `LicenseToken` (`string`, optional higher-precedence override) — **omitted from the default sample `.mobileconfig` dictionary** so an unedited placeholder never shadows `ActivationToken`. Add `<key>LicenseToken</key><string>...</string>` only if you intentionally want to override `ActivationToken`.
- `DisableTelemetry` (`boolean`) — `true` locks Zero-Telemetry / Offline Mode ON.
- `DisableUpdates` (`boolean`) — `true` disables in-app self-update checks/installs.
- `QuarantineBudgetGB` (`integer`) — `0` routes cleaned files to OS Trash; `2`–`10` locks Undo Quarantine cap in GB.
- `DisableScheduledClean` (`boolean`) — `true` blocks scheduled background cleaning.

### 4.3 Deploying via Jamf Pro, Kandji, or Microsoft Intune

1. Edit `packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig` (or export from `/enterprise`) and replace `ptk_REPLACE_WITH_PORTAL_TOKEN` with your organization's `ptk_org_...` token.
2. Validate XML plist syntax before uploading:
   ```bash
   plutil -lint packaging/enterprise/macos/SWEEPRCleaner-Enterprise.mobileconfig
   ```
3. Upload to your MDM:
   - **Jamf Pro:** `Computers` → `Configuration Profiles` → `Upload` → select `SWEEPRCleaner-Enterprise.mobileconfig` (System level), scope to target Smart Computer Group, and save. *(Alternatively, upload a JSON schema / plist under `Application & Custom Settings` targeting preference domain `com.sweepr.cleaner`.)*
   - **Kandji:** `Library` → `Add New` → `Custom Profile` → upload `SWEEPRCleaner-Enterprise.mobileconfig` and assign to Blueprints.
   - **Microsoft Intune (macOS):** `Devices` → `macOS` → `Configuration` → `Create` → `Templates` → `Custom` → upload `SWEEPRCleaner-Enterprise.mobileconfig` with deployment channel **Device channel**.
4. **Verify on a Managed Mac:**
   ```bash
   sudo profiles status -type enrollment
   defaults read "/Library/Managed Preferences/com.sweepr.cleaner"
   # Expected output includes:
   #   ActivationToken = "ptk_org_...";
   #   DisableTelemetry = 1;
   #   DisableUpdates = 1;
   #   QuarantineBudgetGB = 5;
   #   DisableScheduledClean = 0;
   ```

---

## 5. Privacy, Zero-Telemetry & Outbound Network Transparency

- **Zero-Telemetry / Offline Mode:** SWEEPR Cleaner defaults to `telemetry_enabled: false`. Setting `DisableTelemetry = 1` (Windows GPO/Intune) or `DisableTelemetry = true` (macOS `.mobileconfig`) locks Zero-Telemetry ON so users cannot opt into diagnostics in Settings. No file names, browsing history, or personal data are collected.
- **Managed Update Control:** Setting `DisableUpdates = 1` / `true` prevents endpoints from polling `/v1/updates/latest.json` or spawning in-app installers when updates are managed by Intune, Jamf, Winget, or Chocolatey.
- **Expected Outbound Endpoints:** Only `https://sweeprcleaner.com` (HTTPS) is contacted for:
  - License pairing / organization MDM token redemption, device account registration & entitlement refresh (`/api/device-link/redeem`, `/v1/accounts`, `/v1/entitlement`)
  - Optional update / release-manifest checks when `DisableUpdates` is not enabled (`/v1/updates/latest.json`, `/release-manifest.json`)
- **Offline Ed25519 JWS Semantics:** Endpoints running fully air-gapped cannot refresh short-lived Ed25519 offline entitlements beyond the **72-hour offline grace window**.
