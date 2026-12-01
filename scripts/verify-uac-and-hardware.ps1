<#
.SYNOPSIS
    Pre-flight capability matrix and interactive UAC/hardware verification runner
    for SWEEPR Cleaner Checklists F & G (#14 HDD Shredder, #15 Portable/ARM64,
    #17 Signing Toolchain, #21 Drive Optimize/TRIM, #23 Hibernation Toggle).

.EXAMPLE
    .\scripts\verify-uac-and-hardware.ps1 -DryRun -RunPortableSmoke
    .\scripts\verify-uac-and-hardware.ps1 -RunPortableSmoke
    .\scripts\verify-uac-and-hardware.ps1 -RunPrivilegedChecks -DriveLetter C
    .\scripts\verify-uac-and-hardware.ps1 -HddPath "D:\WipeTest" -DryRun
#>
[CmdletBinding()]
param(
    [string]$BinaryPath = "",
    [string]$DriveLetter = "C",
    [string]$HddPath = "",
    [switch]$RunPortableSmoke,
    [switch]$RunPrivilegedChecks,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$NormalizedDrive = ($DriveLetter.Trim().TrimEnd('\', '/').TrimEnd(':')).ToUpperInvariant()
if ($NormalizedDrive -notmatch '^[A-Z]$') {
    throw "Invalid -DriveLetter '$DriveLetter'. Expected a single drive letter such as 'C'."
}

function Test-IsAdministrator {
    $Identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $Principal = [Security.Principal.WindowsPrincipal]$Identity
    return $Principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

function Find-SignTool {
    $KitRoot = "${env:ProgramFiles(x86)}\Windows Kits\10\bin"
    if (Test-Path $KitRoot) {
        $AllSignTools = @(Get-ChildItem -Path $KitRoot -Filter "signtool.exe" -Recurse -ErrorAction SilentlyContinue)
        $X64 = @($AllSignTools | Where-Object { $_.FullName -match "x64\\signtool\.exe$" } | Sort-Object FullName -Descending | Select-Object -ExpandProperty FullName)
        if ($X64.Count -gt 0) { return $X64[0] }
        $Arm64 = @($AllSignTools | Where-Object { $_.FullName -match "arm64\\signtool\.exe$" } | Sort-Object FullName -Descending | Select-Object -ExpandProperty FullName)
        if ($Arm64.Count -gt 0) { return $Arm64[0] }
    }
    $Cmd = Get-Command signtool.exe -ErrorAction SilentlyContinue
    if ($Cmd -and $Cmd.Source) { return $Cmd.Source }
    return $null
}

function Resolve-SweeprBinary([string]$ExplicitPath) {
    if (-not [string]::IsNullOrWhiteSpace($ExplicitPath)) {
        if (-not (Test-Path $ExplicitPath)) {
            throw "Specified -BinaryPath does not exist: $ExplicitPath"
        }
        return (Resolve-Path $ExplicitPath).Path
    }
    $Candidates = @(
        (Join-Path $RepoRoot "app\src-tauri\target\release\SWEEPRCleaner.exe"),
        (Join-Path $RepoRoot "app\src-tauri\target\release\sweepr.exe"),
        (Join-Path $RepoRoot "server\public\SWEEPRCleaner.exe"),
        (Join-Path ${env:ProgramFiles} "SWEEPRCleaner\sweepr.exe")
    )
    foreach ($C in $Candidates) {
        if (Test-Path $C) {
            return $C
        }
    }
    return $null
}

function Get-SecretPresence([string]$Name) {
    $Val = [Environment]::GetEnvironmentVariable($Name)
    if ([string]::IsNullOrWhiteSpace($Val)) { return "MISSING" }
    return "SET"
}

function Get-HiberfilInfo {
    $SysDrive = if ($env:SystemDrive) { $env:SystemDrive.TrimEnd('\', '/') } else { "C:" }
    $RootDir = "$SysDrive\"
    try {
        $Match = Get-ChildItem -Path $RootDir -Force -ErrorAction SilentlyContinue |
            Where-Object { $_.Name -ieq "hiberfil.sys" } |
            Select-Object -First 1
        if ($Match) {
            return [PSCustomObject]@{ Exists = $true; Bytes = [int64]$Match.Length; Path = $Match.FullName }
        }
    } catch {}
    return [PSCustomObject]@{ Exists = $false; Bytes = 0; Path = "$RootDir`hiberfil.sys" }
}

function Get-HibernationBaseline {
    $RegPowerPath = "HKLM:\SYSTEM\CurrentControlSet\Control\Power"
    $RegSessionPath = "HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Power"
    $HibernateEnabled = $null
    $HiberbootEnabled = $null
    try {
        $HibernateEnabled = (Get-ItemProperty -Path $RegPowerPath -Name "HibernateEnabled" -ErrorAction SilentlyContinue).HibernateEnabled
    } catch {}
    try {
        $HiberbootEnabled = (Get-ItemProperty -Path $RegSessionPath -Name "HiberbootEnabled" -ErrorAction SilentlyContinue).HiberbootEnabled
    } catch {}

    $PowerCfgRaw = ""
    try {
        $PowerCfgRaw = (& "$env:SystemRoot\System32\powercfg.exe" /a 2>&1 | Out-String)
    } catch {}
    $PowerCfgEnabled = $false
    if ($PowerCfgRaw -match '(?im)^\s*Hibernate\s*$') {
        $PowerCfgEnabled = $true
    }
    if ($PowerCfgRaw -match 'hibernation has not been enabled|hibernate has not been enabled|does not support hibernation') {
        $PowerCfgEnabled = $false
    }

    $HiberFile = Get-HiberfilInfo
    $IsEnabled = if ($null -ne $HibernateEnabled) {
        [int]$HibernateEnabled -ne 0
    } else {
        $PowerCfgEnabled
    }

    return [PSCustomObject]@{
        Enabled          = $IsEnabled
        HibernateEnabled = $HibernateEnabled
        HiberbootEnabled = $HiberbootEnabled
        PowerCfgEnabled  = $PowerCfgEnabled
        HiberfilExists   = $HiberFile.Exists
        HiberfilBytes    = $HiberFile.Bytes
        PowerCfgSummary  = ($PowerCfgRaw -split "`r?`n" | Where-Object { $_.Trim() -ne "" } | Select-Object -First 6) -join " | "
    }
}

Write-Host "=== SWEEPR Cleaner — UAC & Hardware Capability Matrix ===" -ForegroundColor Cyan
$IsAdmin = Test-IsAdministrator
$ResolvedBinary = Resolve-SweeprBinary -ExplicitPath $BinaryPath
$HostArch = $env:PROCESSOR_ARCHITECTURE
$RustTargets = @()
if (Get-Command rustup -ErrorAction SilentlyContinue) {
    $RustTargets = @(& rustup target list --installed 2>$null)
}
$HasArm64Target = $RustTargets -contains "aarch64-pc-windows-msvc"

Write-Host ("  Elevation (Admin) : {0}" -f $IsAdmin) -ForegroundColor $(if ($IsAdmin) { "Green" } else { "Yellow" })
Write-Host ("  Host Arch         : {0}" -f $HostArch) -ForegroundColor Gray
Write-Host ("  Rust Targets      : {0}" -f $(if ($RustTargets.Count -gt 0) { $RustTargets -join ", " } else { "<rustup unavailable>" })) -ForegroundColor Gray
Write-Host ("  ARM64 Target (#15): {0}" -f $(if ($HasArm64Target) { "INSTALLED" } else { "MISSING (run: rustup target add aarch64-pc-windows-msvc)" })) -ForegroundColor $(if ($HasArm64Target) { "Green" } else { "Yellow" })
Write-Host ("  Resolved Binary   : {0}" -f $(if ($ResolvedBinary) { $ResolvedBinary } else { "<not found>" })) -ForegroundColor Gray

# Disk & Volume Inventory (#14, #21)
$PhysicalDisks = @(Get-PhysicalDisk -ErrorAction SilentlyContinue)
$Volumes = @(Get-Volume -ErrorAction SilentlyContinue | Where-Object { $_.DriveLetter })
$FixedHddCount = @($PhysicalDisks | Where-Object { $_.MediaType -eq "HDD" -and $_.BusType -ne "USB" }).Count

Write-Host "`n--- Physical Disks & Volumes (#14 / #21) ---" -ForegroundColor Cyan
foreach ($Disk in $PhysicalDisks) {
    $SizeGb = [Math]::Round($Disk.Size / 1GB, 1)
    Write-Host ("  Disk #{0}: {1} | MediaType={2} | BusType={3} | Size={4} GB" -f $Disk.DeviceId, $Disk.FriendlyName, $Disk.MediaType, $Disk.BusType, $SizeGb) -ForegroundColor Gray
}
foreach ($Vol in ($Volumes | Sort-Object DriveLetter)) {
    $FreeGb = [Math]::Round($Vol.SizeRemaining / 1GB, 1)
    Write-Host ("  Volume {0}: [{1}] DriveType={2} FS={3} Free={4} GB" -f $Vol.DriveLetter, $Vol.FileSystemLabel, $Vol.DriveType, $Vol.FileSystem, $FreeGb) -ForegroundColor Gray
}
Write-Host ("  Fixed Rotational HDD (#14): {0}" -f $(if ($FixedHddCount -gt 0) { "AVAILABLE ($FixedHddCount)" } else { "BLOCKED (0 fixed HDDs attached)" })) -ForegroundColor $(if ($FixedHddCount -gt 0) { "Green" } else { "Yellow" })

# Toolchain & Secrets Readiness (#15, #17) — presence only, NEVER values
$SignToolPath = Find-SignTool
$MakensisCmd = Get-Command makensis.exe -ErrorAction SilentlyContinue
$WixCmd = Get-Command wix.exe -ErrorAction SilentlyContinue
$CandleCmd = Get-Command candle.exe -ErrorAction SilentlyContinue

Write-Host "`n--- Toolchain & Signing Readiness (#15 / #17) ---" -ForegroundColor Cyan
Write-Host ("  signtool.exe               : {0}" -f $(if ($SignToolPath) { $SignToolPath } else { "MISSING" })) -ForegroundColor $(if ($SignToolPath) { "Green" } else { "Yellow" })
Write-Host ("  makensis.exe (NSIS)        : {0}" -f $(if ($MakensisCmd) { $MakensisCmd.Source } else { "MISSING" })) -ForegroundColor $(if ($MakensisCmd) { "Green" } else { "Yellow" })
Write-Host ("  wix / candle (MSI)         : {0}" -f $(if ($WixCmd) { $WixCmd.Source } elseif ($CandleCmd) { $CandleCmd.Source } else { "MISSING" })) -ForegroundColor $(if ($WixCmd -or $CandleCmd) { "Green" } else { "Yellow" })
foreach ($SecretName in @("AZURE_TENANT_ID", "AZURE_CLIENT_ID", "AZURE_CLIENT_SECRET", "SWEEPR_CERT_THUMBPRINT", "TAURI_SIGNING_PRIVATE_KEY", "TAURI_SIGNING_PRIVATE_KEY_PASSWORD")) {
    $State = Get-SecretPresence -Name $SecretName
    Write-Host ("  {0,-35}: {1}" -f $SecretName, $State) -ForegroundColor $(if ($State -eq "SET") { "Green" } else { "Yellow" })
}

# Hibernation Baseline (#23)
$BaseHiber = Get-HibernationBaseline
Write-Host "`n--- Hibernation Baseline (#23) ---" -ForegroundColor Cyan
Write-Host ("  Enabled          : {0}" -f $BaseHiber.Enabled) -ForegroundColor Gray
Write-Host ("  HibernateEnabled : {0}" -f $BaseHiber.HibernateEnabled) -ForegroundColor Gray
Write-Host ("  HiberbootEnabled : {0}" -f $BaseHiber.HiberbootEnabled) -ForegroundColor Gray
Write-Host ("  hiberfil.sys     : Exists={0}, Bytes={1}" -f $BaseHiber.HiberfilExists, $BaseHiber.HiberfilBytes) -ForegroundColor Gray
Write-Host ("  powercfg /a      : {0}" -f $BaseHiber.PowerCfgSummary) -ForegroundColor Gray

# #14 Physical HDD Path Validation
if (-not [string]::IsNullOrWhiteSpace($HddPath)) {
    Write-Host "`n--- #14 Physical HDD Target Validation ($HddPath) ---" -ForegroundColor Cyan
    if ($HddPath -notmatch '^([A-Za-z]):') {
        throw "#14 validation failed: -HddPath must start with a Windows drive letter (e.g., D:\WipeTest)."
    }
    $HddLetter = $Matches[1].ToUpperInvariant()
    $Partition = Get-Partition -DriveLetter $HddLetter -ErrorAction SilentlyContinue
    if (-not $Partition) {
        throw "#14 validation failed: could not resolve partition for drive $HddLetter`:"
    }
    $DiskObj = $Partition | Get-Disk -ErrorAction SilentlyContinue
    $PhysObj = $PhysicalDisks | Where-Object { $_.DeviceId -eq [string]$DiskObj.Number } | Select-Object -First 1
    if (-not $PhysObj) {
        throw "#14 validation failed: could not match drive $HddLetter`: to a Get-PhysicalDisk entry."
    }
    if ($PhysObj.MediaType -ne "HDD" -or $PhysObj.BusType -eq "USB") {
        throw "#14 blocked (matches shredder.rs safety guard): $HddLetter`: is MediaType=$($PhysObj.MediaType), BusType=$($PhysObj.BusType). Physical fixed HDD (MediaType=HDD, BusType!=USB) is required."
    }
    Write-Host ("  [PASS] {0}: is verified fixed HDD (MediaType={1}, BusType={2}). Ready for Shredder.svelte -> Zero HDD Free Space test." -f $HddLetter, $PhysObj.MediaType, $PhysObj.BusType) -ForegroundColor Green
}

# #15 Portable Mode Smoke Check (non-elevated, isolated temp directory)
if ($RunPortableSmoke) {
    Write-Host "`n--- #15 Portable Mode Isolation Smoke Test ---" -ForegroundColor Cyan
    if (-not $ResolvedBinary) {
        throw "No SWEEPR binary found for -RunPortableSmoke. Build first or pass -BinaryPath."
    }
    $SmokeDir = Join-Path ([System.IO.Path]::GetTempPath()) ("sweepr-uac-portable-smoke-" + [Guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Path $SmokeDir -Force | Out-Null
    try {
        $TempExe = Join-Path $SmokeDir "SWEEPRCleaner.exe"
        Copy-Item -Path $ResolvedBinary -Destination $TempExe -Force
        [System.IO.File]::WriteAllBytes((Join-Path $SmokeDir "portable.flag"), [byte[]]@())

        $StdoutPath = Join-Path $SmokeDir "stdout.json"
        $StderrPath = Join-Path $SmokeDir "stderr.txt"
        $Proc = Start-Process -FilePath $TempExe `
            -ArgumentList @("--portable", "--scan", "--category", "temp", "--json") `
            -WorkingDirectory $SmokeDir `
            -Wait `
            -PassThru `
            -RedirectStandardOutput $StdoutPath `
            -RedirectStandardError $StderrPath

        if ($Proc.ExitCode -ne 0) {
            $ErrOut = if (Test-Path $StderrPath) { Get-Content $StderrPath -Raw } else { "" }
            throw "Portable smoke test exited $($Proc.ExitCode): $ErrOut"
        }

        $PortableDataDir = Join-Path $SmokeDir "portable_data"
        if (-not (Test-Path $PortableDataDir)) {
            throw "Portable smoke check failed: portable_data\ was not created beside $TempExe"
        }
        $JsonOut = (Get-Content -Path $StdoutPath -Raw) | ConvertFrom-Json
        if (-not $JsonOut.ok -or -not $JsonOut.portable -or ($JsonOut.data_dir -ne $PortableDataDir)) {
            throw "Portable smoke JSON mismatch: ok=$($JsonOut.ok), portable=$($JsonOut.portable), data_dir=$($JsonOut.data_dir)"
        }
        Write-Host ("  [PASS] Portable smoke passed (ExitCode=0, portable=true, data_dir={0})" -f $PortableDataDir) -ForegroundColor Green
    } finally {
        if (Test-Path $SmokeDir) {
            Remove-Item -Path $SmokeDir -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
}

# #21 & #23 Privileged Interactive / Elevated Checks
if ($RunPrivilegedChecks) {
    Write-Host "`n--- #21 & #23 Privileged Hardware/UAC Checks ---" -ForegroundColor Cyan
    $TargetPartition = Get-Partition -DriveLetter $NormalizedDrive -ErrorAction SilentlyContinue
    $TargetDisk = if ($TargetPartition) { $TargetPartition | Get-Disk -ErrorAction SilentlyContinue } else { $null }
    $TargetPhys = if ($TargetDisk) { $PhysicalDisks | Where-Object { $_.DeviceId -eq [string]$TargetDisk.Number } | Select-Object -First 1 } else { $null }
    $MediaType = if ($TargetPhys) { $TargetPhys.MediaType } else { "Unknown" }
    $BusType = if ($TargetPhys) { $TargetPhys.BusType } else { "Unknown" }

    if ($DryRun) {
        Write-Host ("  [DRY-RUN] #21 Target {0}: MediaType={1}, BusType={2}" -f $NormalizedDrive, $MediaType, $BusType) -ForegroundColor Yellow
        if ($MediaType -eq "SSD" -and $BusType -ne "USB") {
            Write-Host ("    Would run: Optimize-Volume -DriveLetter {0} -ReTrim -Verbose" -f $NormalizedDrive) -ForegroundColor Gray
        } elseif ($MediaType -eq "HDD" -and $BusType -ne "USB") {
            Write-Host ("    Would run: defrag.exe {0}: /O" -f $NormalizedDrive) -ForegroundColor Gray
        } else {
            Write-Host ("    Would skip: unsupported/removable media ({0}/{1})" -f $MediaType, $BusType) -ForegroundColor Gray
        }
        Write-Host ("  [DRY-RUN] #23 Hibernation toggle sequence (original Enabled={0}):" -f $BaseHiber.Enabled) -ForegroundColor Yellow
        Write-Host "    1. powercfg /hibernate off  (verify hiberfil.sys removed)" -ForegroundColor Gray
        Write-Host "    2. powercfg /hibernate on   (verify hiberfil.sys restored)" -ForegroundColor Gray
        Write-Host ("    3. finally: restore original state (Enabled={0})" -f $BaseHiber.Enabled) -ForegroundColor Gray
        exit 0
    }

    if (-not $IsAdmin) {
        throw "Refusing -RunPrivilegedChecks: current PowerShell session is not elevated. Re-run PowerShell as Administrator."
    }

    # #21 Drive Optimize
    if ($BusType -eq "USB" -or ($MediaType -ne "SSD" -and $MediaType -ne "HDD")) {
        throw "#21 refused: Drive $NormalizedDrive`: has MediaType=$MediaType, BusType=$BusType (must be fixed SSD or HDD)."
    }
    $OptStart = Get-Date
    if ($MediaType -eq "SSD") {
        Write-Host "Running #21 SSD TRIM: Optimize-Volume -DriveLetter $NormalizedDrive -ReTrim -Verbose" -ForegroundColor Cyan
        Optimize-Volume -DriveLetter $NormalizedDrive -ReTrim -Verbose
    } else {
        Write-Host "Running #21 HDD Defrag: defrag.exe $NormalizedDrive`: /O" -ForegroundColor Cyan
        & "$env:SystemRoot\System32\defrag.exe" "$($NormalizedDrive):" /O
        if ($LASTEXITCODE -ne 0) {
            throw "defrag.exe exited with code $LASTEXITCODE"
        }
    }
    $OptElapsed = [Math]::Round(((Get-Date) - $OptStart).TotalSeconds, 2)
    Write-Host ("  [PASS] #21 optimization completed in {0}s" -f $OptElapsed) -ForegroundColor Green

    # #23 Hibernation Toggle (always restores original $WasEnabled in finally)
    $WasEnabled = [bool]$BaseHiber.Enabled
    Write-Host ("Running #23 Hibernation toggle test (initial Enabled={0})..." -f $WasEnabled) -ForegroundColor Cyan
    try {
        & "$env:SystemRoot\System32\powercfg.exe" /hibernate off
        if ($LASTEXITCODE -ne 0) {
            throw "powercfg /hibernate off failed with exit code $LASTEXITCODE"
        }
        Start-Sleep -Milliseconds 500
        $OffState = Get-HibernationBaseline
        if ($OffState.Enabled -or $OffState.HiberfilExists) {
            throw "Expected hibernation disabled and hiberfil.sys removed after /hibernate off (Enabled=$($OffState.Enabled), HiberfilExists=$($OffState.HiberfilExists))"
        }
        Write-Host "  [PASS] /hibernate off verified (hiberfil.sys removed)" -ForegroundColor Green

        & "$env:SystemRoot\System32\powercfg.exe" /hibernate on
        if ($LASTEXITCODE -ne 0) {
            throw "powercfg /hibernate on failed with exit code $LASTEXITCODE"
        }
        Start-Sleep -Milliseconds 500
        $OnState = Get-HibernationBaseline
        if (-not $OnState.Enabled) {
            throw "Expected hibernation enabled after /hibernate on"
        }
        Write-Host ("  [PASS] /hibernate on verified (HiberfilBytes={0})" -f $OnState.HiberfilBytes) -ForegroundColor Green
    } finally {
        $RestoreArg = if ($WasEnabled) { "on" } else { "off" }
        Write-Host ("Restoring original hibernation state: powercfg /hibernate {0}" -f $RestoreArg) -ForegroundColor Gray
        & "$env:SystemRoot\System32\powercfg.exe" /hibernate $RestoreArg | Out-Null
    }
}

Write-Host "`nVerification pre-flight complete." -ForegroundColor Cyan
