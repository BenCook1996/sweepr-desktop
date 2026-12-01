<#
.SYNOPSIS
    Builds and packages SWEEPR Cleaner into a standalone Windows Portable ZIP archive
    with zero-byte portable.flag, README-PORTABLE.txt, and SHA-256 checksum sidecar.

.EXAMPLE
    .\scripts\build-portable-zip.ps1
    .\scripts\build-portable-zip.ps1 -SkipBuild -VerifySmoke
    .\scripts\build-portable-zip.ps1 -Arch arm64 -SkipBuild -DryRun
    .\scripts\build-portable-zip.ps1 -Sign -VerifySmoke
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [ValidateSet("x64", "arm64")]
    [string]$Arch = "x64",
    [string]$Version = "",
    [string]$OutputDir = "",
    [switch]$SkipBuild,
    [switch]$DryRun,
    [switch]$Sign,
    [switch]$VerifySmoke
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
$IsDryRun = $DryRun.IsPresent -or $WhatIfPreference

if ([string]::IsNullOrWhiteSpace($Version)) {
    $TauriConfPath = Join-Path $RepoRoot "app\src-tauri\tauri.conf.json"
    if (Test-Path $TauriConfPath) {
        $TauriConf = Get-Content -Path $TauriConfPath -Raw | ConvertFrom-Json
        if ($TauriConf.version) {
            $Version = [string]$TauriConf.version
        }
    }
    if ([string]::IsNullOrWhiteSpace($Version)) {
        $Version = "0.1.0"
    }
}

if ([string]::IsNullOrWhiteSpace($OutputDir)) {
    $OutputDir = Join-Path $RepoRoot "dist"
} elseif (-not [System.IO.Path]::IsPathRooted($OutputDir)) {
    $OutputDir = Join-Path $RepoRoot $OutputDir
}

$ArchLabel = if ($Arch -eq "arm64") { "win-arm64" } else { "win-x64" }
$RustTarget = if ($Arch -eq "arm64") { "aarch64-pc-windows-msvc" } else { "" }
$TargetReleaseDir = if ([string]::IsNullOrWhiteSpace($RustTarget)) {
    Join-Path $RepoRoot "app\src-tauri\target\release"
} else {
    Join-Path $RepoRoot ("app\src-tauri\target\{0}\release" -f $RustTarget)
}

function Resolve-ReleaseBinary([string]$ReleaseDir) {
    $Primary = Join-Path $ReleaseDir "SWEEPRCleaner.exe"
    if (Test-Path $Primary) {
        return $Primary
    }
    $Fallback = Join-Path $ReleaseDir "sweepr.exe"
    if (Test-Path $Fallback) {
        return $Fallback
    }
    return $null
}

$ZipFileName = "SWEEPRCleaner-portable-$ArchLabel.zip"
$ZipPath = Join-Path $OutputDir $ZipFileName
$Sha256Path = "$ZipPath.sha256"

if ($IsDryRun) {
    $ExistingExe = Resolve-ReleaseBinary -ReleaseDir $TargetReleaseDir
    $ResolvedDisplay = if ($ExistingExe) { $ExistingExe } else { "<built artifact in $TargetReleaseDir\{SWEEPRCleaner.exe|sweepr.exe}>" }

    Write-Host "`n[DRY-RUN] SWEEPR Cleaner Portable ZIP Plan" -ForegroundColor Cyan
    Write-Host "  Version         : $Version" -ForegroundColor Gray
    Write-Host "  Arch            : $Arch ($ArchLabel)" -ForegroundColor Gray
    Write-Host "  Rust Target     : $(if ($RustTarget) { $RustTarget } else { 'host default (x86_64-pc-windows-msvc)' })" -ForegroundColor Gray
    Write-Host "  SkipBuild       : $($SkipBuild.IsPresent)" -ForegroundColor Gray
    Write-Host "  Sign            : $($Sign.IsPresent)" -ForegroundColor Gray
    Write-Host "  VerifySmoke     : $($VerifySmoke.IsPresent)" -ForegroundColor Gray
    Write-Host "  Source Binary   : $ResolvedDisplay" -ForegroundColor Gray
    Write-Host "  Staged Contents : SWEEPRCleaner.exe, portable.flag (0 B), README-PORTABLE.txt" -ForegroundColor Gray
    Write-Host "  Output ZIP      : $ZipPath" -ForegroundColor Gray
    Write-Host "  Output SHA-256  : $Sha256Path" -ForegroundColor Gray
    exit 0
}

if (-not $SkipBuild) {
    if ($Arch -eq "arm64") {
        $InstalledTargets = & rustup target list --installed 2>&1
        if ($LASTEXITCODE -ne 0) {
            throw "rustup target list --installed failed (exit code $LASTEXITCODE)"
        }
        if (-not ($InstalledTargets -contains $RustTarget)) {
            throw "Rust target '$RustTarget' is not installed. Run: rustup target add $RustTarget"
        }
    }

    Write-Host "`nBuilding Svelte frontend (app/)..." -ForegroundColor Cyan
    Push-Location (Join-Path $RepoRoot "app")
    try {
        & npm run build
        if ($LASTEXITCODE -ne 0) {
            throw "npm run build failed with exit code $LASTEXITCODE"
        }
    } finally {
        Pop-Location
    }

    Write-Host "`nBuilding Tauri Rust binary (app/src-tauri/)..." -ForegroundColor Cyan
    Push-Location (Join-Path $RepoRoot "app\src-tauri")
    try {
        if ([string]::IsNullOrWhiteSpace($RustTarget)) {
            & cargo build --release
        } else {
            & cargo build --release --target $RustTarget
        }
        if ($LASTEXITCODE -ne 0) {
            throw "cargo build --release failed with exit code $LASTEXITCODE"
        }
    } finally {
        Pop-Location
    }
}

$ExeBin = Resolve-ReleaseBinary -ReleaseDir $TargetReleaseDir
if (-not $ExeBin) {
    throw "Expected Windows executable (SWEEPRCleaner.exe or sweepr.exe) not found in $TargetReleaseDir"
}
Write-Host "`nResolved release binary: $ExeBin" -ForegroundColor Cyan

if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
}

$StageDir = Join-Path ([System.IO.Path]::GetTempPath()) ("sweepr-portable-stage-" + [Guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $StageDir -Force | Out-Null

try {
    $StagedExe = Join-Path $StageDir "SWEEPRCleaner.exe"
    Copy-Item -Path $ExeBin -Destination $StagedExe -Force

    if ($Sign) {
        $SignScript = Join-Path $RepoRoot "scripts\sign-windows.ps1"
        if (-not (Test-Path $SignScript)) {
            throw "Signing script not found: $SignScript"
        }
        Write-Host "Signing staged portable executable..." -ForegroundColor Yellow
        & $SignScript -File $StagedExe
        if ($LASTEXITCODE -ne 0) {
            throw "scripts/sign-windows.ps1 failed with exit code $LASTEXITCODE"
        }
    }

    # Zero-byte portable marker file (matches .github/workflows/build-apps.yml)
    $PortableFlagPath = Join-Path $StageDir "portable.flag"
    [System.IO.File]::WriteAllBytes($PortableFlagPath, [byte[]]@())

    $ReadmeContent = @"
SWEEPR Cleaner v$Version ($ArchLabel) — Portable Edition
========================================================================

1. PORTABLE ISOLATION (portable.flag -> portable_data\)
   - This archive contains SWEEPRCleaner.exe (compiled from sweepr.exe in
     Cargo) and a zero-byte portable.flag file in the same directory.
   - Because portable.flag is present beside SWEEPRCleaner.exe, all settings,
     license data, quarantine, exclusions, custom rules, and crash logs are
     stored strictly in a local "portable_data\" folder next to the executable
     rather than %APPDATA% or %LOCALAPPDATA%.
   - Do not delete portable.flag unless you want SWEEPR Cleaner to revert to
     standard OS profile directories (or pass --portable on the command line).

2. HEADLESS CLI EXAMPLES
   - Non-destructive temp scan (JSON):
       SWEEPRCleaner.exe --portable --scan --category temp --json
   - Dry-run clean preview:
       SWEEPRCleaner.exe --portable --clean --dry-run --json
   - Headless device activation:
       SWEEPRCleaner.exe --portable --activate-token ptk_YOUR_TOKEN

3. WINDOWS WEBVIEW2 RUNTIME & PROFILE NOTES
   - SWEEPR Cleaner's desktop GUI requires Microsoft Edge WebView2 Evergreen
     Runtime (pre-installed on Windows 11 and most Windows 10 systems).
   - When launched in portable GUI mode, SWEEPR Cleaner sets
     WEBVIEW2_USER_DATA_FOLDER (if unset) to "portable_data\EBWebView" beside
     the executable so browser cache and localStorage remain self-contained.
     Note: older pre-release builds without that startup hook may write
     WebView2 cache to %LOCALAPPDATA%\com.sweepr.cleaner\EBWebView.

4. CHECKSUM & TRUST VERIFICATION
   - Verify the ZIP SHA-256 against $ZipFileName.sha256:
       Get-FileHash .\$ZipFileName -Algorithm SHA256
   - Official checksum manifest & trust guide:
       https://sweeprcleaner.com/trust
       https://sweeprcleaner.com/release-manifest.json
"@
    $ReadmePath = Join-Path $StageDir "README-PORTABLE.txt"
    [System.IO.File]::WriteAllText($ReadmePath, $ReadmeContent.Replace("`r`n", "`n").Replace("`n", "`r`n"), [System.Text.UTF8Encoding]::new($false))

    if ($PSCmdlet.ShouldProcess($ZipPath, "Compress portable ZIP package")) {
        if (Test-Path $ZipPath) {
            Remove-Item -Path $ZipPath -Force
        }
        Compress-Archive -Path (Join-Path $StageDir "*") -DestinationPath $ZipPath -Force
        $ZipBytes = (Get-Item $ZipPath).Length
        $Hash = (Get-FileHash -Path $ZipPath -Algorithm SHA256).Hash.ToUpperInvariant()
        [System.IO.File]::WriteAllText($Sha256Path, "$Hash *$ZipFileName`n", [System.Text.UTF8Encoding]::new($false))

        Write-Host "`nPortable ZIP created successfully:" -ForegroundColor Green
        Write-Host "  ZIP     : $ZipPath ($ZipBytes bytes)" -ForegroundColor Gray
        Write-Host "  SHA-256 : $Hash" -ForegroundColor Gray
        Write-Host "  Sidecar : $Sha256Path" -ForegroundColor Gray
    }
} finally {
    if (Test-Path $StageDir) {
        Remove-Item -Path $StageDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}

if ($VerifySmoke) {
    Write-Host "`nRunning portable ZIP extraction & isolation smoke test..." -ForegroundColor Cyan
    $SmokeDir = Join-Path ([System.IO.Path]::GetTempPath()) ("sweepr-portable-smoke-" + [Guid]::NewGuid().ToString("N"))
    New-Item -ItemType Directory -Path $SmokeDir -Force | Out-Null
    try {
        Expand-Archive -Path $ZipPath -DestinationPath $SmokeDir -Force

        $SmokeExe = Join-Path $SmokeDir "SWEEPRCleaner.exe"
        $SmokeFlag = Join-Path $SmokeDir "portable.flag"
        $SmokeReadme = Join-Path $SmokeDir "README-PORTABLE.txt"

        if (-not (Test-Path $SmokeExe)) { throw "Smoke check failed: SWEEPRCleaner.exe missing from ZIP" }
        if (-not (Test-Path $SmokeFlag)) { throw "Smoke check failed: portable.flag missing from ZIP" }
        if ((Get-Item $SmokeFlag).Length -ne 0) { throw "Smoke check failed: portable.flag is not zero bytes" }
        if (-not (Test-Path $SmokeReadme)) { throw "Smoke check failed: README-PORTABLE.txt missing from ZIP" }

        $HostArch = $env:PROCESSOR_ARCHITECTURE
        if ($Arch -eq "arm64" -and $HostArch -ne "ARM64") {
            Write-Warning "Skipping live execution of win-arm64 binary on $HostArch host; ZIP contents verified."
        } else {
            $StdoutPath = Join-Path $SmokeDir "smoke_stdout.json"
            $StderrPath = Join-Path $SmokeDir "smoke_stderr.txt"
            # main.rs sets windows_subsystem = "windows", so wait explicitly and capture redirected streams.
            $Proc = Start-Process -FilePath $SmokeExe `
                -ArgumentList @("--portable", "--scan", "--category", "temp", "--json") `
                -WorkingDirectory $SmokeDir `
                -Wait `
                -PassThru `
                -RedirectStandardOutput $StdoutPath `
                -RedirectStandardError $StderrPath

            if ($Proc.ExitCode -ne 0) {
                $ErrText = if (Test-Path $StderrPath) { Get-Content $StderrPath -Raw } else { "" }
                throw "Smoke test EXE exited with code $($Proc.ExitCode): $ErrText"
            }

            $PortableDataDir = Join-Path $SmokeDir "portable_data"
            if (-not (Test-Path $PortableDataDir)) {
                throw "Smoke check failed: portable_data directory was not created beside SWEEPRCleaner.exe"
            }

            $RawJson = Get-Content -Path $StdoutPath -Raw
            $Parsed = $RawJson | ConvertFrom-Json
            if (-not $Parsed.ok -or -not $Parsed.portable) {
                throw "Smoke check failed: CLI JSON did not report ok=true and portable=true"
            }
            if ($Parsed.data_dir -ne $PortableDataDir) {
                throw "Smoke check failed: expected data_dir '$PortableDataDir', got '$($Parsed.data_dir)'"
            }

            Write-Host "  [PASS] ExitCode=0, portable=true, data_dir=$PortableDataDir" -ForegroundColor Green
        }
    } finally {
        if (Test-Path $SmokeDir) {
            Remove-Item -Path $SmokeDir -Recurse -Force -ErrorAction SilentlyContinue
        }
    }
}
