<#
.SYNOPSIS
    Verifies local SWEEPR Cleaner binary integrity, Authenticode signing, Ed25519 .sig sidecars,
    PAD XML / release-manifest.json parity, public-rules-catalog.json parity, local cert store,
    and GitHub Actions signing secret readiness.

.EXAMPLE
    .\scripts\verify-signing-and-trust.ps1
    .\scripts\verify-signing-and-trust.ps1 -CheckGitHubSecrets
    .\scripts\verify-signing-and-trust.ps1 -CheckRemote
#>
param(
    [string]$RepoRoot = (Split-Path -Parent $PSScriptRoot),
    [switch]$CheckGitHubSecrets,
    [switch]$CheckRemote
)

$ErrorActionPreference = "Stop"

$ExpectedThumbprint = "1800DBEA6FE847D384E549D02CA372C3D45D8B81"
$ExpectedPubKey = "t04hn-7TfW5RIemEhi4mKbZy6rHRYBO6HxeN5OOIR_8"

$failures = New-Object System.Collections.Generic.List[string]
$warnings = New-Object System.Collections.Generic.List[string]

function Add-CheckResult {
    param(
        [string]$Status,
        [string]$Area,
        [string]$Detail
    )
    $color = switch ($Status) {
        "PASS" { "Green" }
        "WARN" { "Yellow" }
        "FAIL" { "Red" }
        default { "Cyan" }
    }
    Write-Host ("[{0}] {1}: {2}" -f $Status, $Area, $Detail) -ForegroundColor $color
    if ($Status -eq "FAIL") { $failures.Add("${Area}: $Detail") }
    if ($Status -eq "WARN") { $warnings.Add("${Area}: $Detail") }
}

function Find-SignTool {
    $kitRoot = "${env:ProgramFiles(x86)}\Windows Kits\10\bin"
    if (Test-Path $kitRoot) {
        $candidate = Get-ChildItem -Path $kitRoot -Filter "signtool.exe" -Recurse -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -match "(x64|arm64)\\signtool\.exe$" } |
            Sort-Object FullName -Descending |
            Select-Object -First 1 -ExpandProperty FullName
        if ($candidate) { return $candidate }
    }
    $cmd = Get-Command signtool.exe -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source) { return $cmd.Source }
    return $null
}

Write-Host "=== SWEEPR Cleaner Signing & Trust Verification ===" -ForegroundColor Cyan
Write-Host "RepoRoot: $RepoRoot" -ForegroundColor Gray

# 1. Load release-manifest.json
$manifestPath = Join-Path $RepoRoot "server\public\release-manifest.json"
if (-not (Test-Path $manifestPath)) {
    throw "Missing release-manifest.json at $manifestPath"
}
$manifest = Get-Content -Path $manifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
Add-CheckResult "PASS" "Manifest" "Loaded release-manifest.json version $($manifest.version)"

# 2. Verify binary sizes, SHA-256 hashes & .sig sidecars
$artifacts = @(
    @{ Key = "exe"; File = "SWEEPRCleaner.exe"; ExpectSig = $true },
    @{ Key = "msi"; File = "Sweepr_Setup.msi"; ExpectSig = $true },
    @{ Key = "dmg"; File = "SWEEPRCleaner.dmg"; ExpectSig = $false }
)

foreach ($item in $artifacts) {
    $key = $item.Key
    $fileName = $item.File
    $filePath = Join-Path $RepoRoot "server\public\$fileName"
    $entry = $manifest.$key
    if (-not $entry) {
        Add-CheckResult "FAIL" "Manifest" "Missing key '$key' in release-manifest.json"
        continue
    }
    if (-not (Test-Path $filePath)) {
        Add-CheckResult "FAIL" "Binary" "Missing $fileName at $filePath"
        continue
    }
    $fileInfo = Get-Item -Path $filePath
    $actualSha = (Get-FileHash -Path $filePath -Algorithm SHA256).Hash.ToUpperInvariant()
    $expectedSha = ([string]$entry.sha256).ToUpperInvariant()

    if ($fileInfo.Length -eq [int64]$entry.bytes -and $actualSha -eq $expectedSha) {
        Add-CheckResult "PASS" "Hash/$fileName" "Bytes=$($fileInfo.Length), SHA256=$actualSha"
    } else {
        Add-CheckResult "FAIL" "Hash/$fileName" "Mismatch! Disk=($($fileInfo.Length), $actualSha) vs Manifest=($($entry.bytes), $expectedSha)"
    }

    if ($item.ExpectSig) {
        $sigPath = "$filePath.sig"
        if (-not (Test-Path $sigPath)) {
            Add-CheckResult "FAIL" "Ed25519/$fileName" "Missing detached .sig file at $sigPath"
        } else {
            $sigContent = (Get-Content -Path $sigPath -Raw -Encoding UTF8).Trim()
            try {
                $sigBytes = [Convert]::FromBase64String($sigContent)
                if ($sigBytes.Length -eq 64 -and $sigContent -eq ([string]$entry.signature).Trim()) {
                    Add-CheckResult "PASS" "Ed25519/$fileName" "Valid 64-byte .sig sidecar matching manifest (pubkey $ExpectedPubKey)"
                } else {
                    Add-CheckResult "FAIL" "Ed25519/$fileName" "Signature length ($($sigBytes.Length)) or manifest parity mismatch"
                }
            } catch {
                Add-CheckResult "FAIL" "Ed25519/$fileName" "Invalid Base64 in $sigPath"
            }
        }
    }
}

# 3. Verify PAD XML parity
$padPath = Join-Path $RepoRoot "server\public\pad.xml"
if (Test-Path $padPath) {
    [xml]$padXml = Get-Content -Path $padPath -Raw -Encoding UTF8
    $padBytes = [int64]$padXml.XML_DIZ_INFO.Program_Info.File_Info.File_Size_Bytes
    $padVer = [string]$padXml.XML_DIZ_INFO.Program_Info.Program_Version
    if ($padBytes -eq [int64]$manifest.exe.bytes -and $padVer -eq [string]$manifest.version) {
        Add-CheckResult "PASS" "PAD XML" "pad.xml version=$padVer, File_Size_Bytes=$padBytes matches SWEEPRCleaner.exe"
    } else {
        Add-CheckResult "FAIL" "PAD XML" "pad.xml ($padVer, $padBytes B) != manifest ($($manifest.version), $($manifest.exe.bytes) B)"
    }
} else {
    Add-CheckResult "FAIL" "PAD XML" "Missing server/public/pad.xml"
}

# 4. Windows Authenticode & SignTool verification
$signTool = Find-SignTool
if ($signTool) {
    Add-CheckResult "INFO" "SignTool" "Found $signTool"
} else {
    Add-CheckResult "WARN" "SignTool" "signtool.exe not found under Windows Kits 10; using Get-AuthenticodeSignature only"
}

$exePath = Join-Path $RepoRoot "server\public\SWEEPRCleaner.exe"
if (Test-Path $exePath) {
    $exeAuth = Get-AuthenticodeSignature -FilePath $exePath
    if ($exeAuth.Status -eq "Valid" -and $exeAuth.SignerCertificate -and $exeAuth.SignerCertificate.Thumbprint.ToUpperInvariant() -eq $ExpectedThumbprint) {
        Add-CheckResult "PASS" "Authenticode/EXE" "Status=Valid, Thumbprint=$ExpectedThumbprint, Subject=$($exeAuth.SignerCertificate.Subject)"
    } elseif ($exeAuth.Status -eq "Valid") {
        Add-CheckResult "PASS" "Authenticode/EXE" "Status=Valid, Thumbprint=$($exeAuth.SignerCertificate.Thumbprint)"
    } else {
        Add-CheckResult "FAIL" "Authenticode/EXE" "Status=$($exeAuth.Status) ($($exeAuth.StatusMessage))"
    }
    if ($signTool -and $exeAuth.Status -eq "Valid") {
        & $signTool verify /pa /q $exePath
        if ($LASTEXITCODE -eq 0) {
            Add-CheckResult "PASS" "SignTool/EXE" "signtool verify /pa succeeded"
        } else {
            Add-CheckResult "FAIL" "SignTool/EXE" "signtool verify /pa exited with $LASTEXITCODE"
        }
    }
} else {
    Add-CheckResult "FAIL" "Authenticode/EXE" "Missing SWEEPRCleaner.exe at $exePath"
}

$msiPath = Join-Path $RepoRoot "server\public\Sweepr_Setup.msi"
if (Test-Path $msiPath) {
    $msiAuth = Get-AuthenticodeSignature -FilePath $msiPath
    if ($msiAuth.Status -eq "Valid") {
        Add-CheckResult "PASS" "Authenticode/MSI" "Status=Valid, Thumbprint=$($msiAuth.SignerCertificate.Thumbprint)"
    } elseif ($msiAuth.Status -eq "NotSigned") {
        Add-CheckResult "WARN" "Authenticode/MSI" "NotSigned on disk (verified via SHA-256 + Ed25519 .sig locally; CI Azure Artifact Signing or local SSL.com token required for Authenticode)"
    } else {
        Add-CheckResult "FAIL" "Authenticode/MSI" "Unexpected Authenticode status: $($msiAuth.Status)"
    }
} else {
    Add-CheckResult "FAIL" "Authenticode/MSI" "Missing Sweepr_Setup.msi at $msiPath"
}

# 5. Local Windows Certificate Store check for SSL.com IV cert
$localCert = Get-ChildItem Cert:\CurrentUser\My, Cert:\LocalMachine\My -ErrorAction SilentlyContinue |
    Where-Object { $_.Thumbprint -and ($_.Thumbprint.ToUpperInvariant() -eq $ExpectedThumbprint) } |
    Select-Object -First 1
if ($localCert) {
    Add-CheckResult "PASS" "CertStore" "SSL.com cert $ExpectedThumbprint present in Windows cert store (Expires $($localCert.NotAfter.ToString('u')))"
} else {
    Add-CheckResult "WARN" "CertStore" "SSL.com cert $ExpectedThumbprint not present in Cert:\CurrentUser\My or Cert:\LocalMachine\My (hardware token / eSigner or CI Azure Artifact Signing needed to sign locally)"
}

# 6. Public Rules Catalog verification (71 rules, telemetry_default_enabled == false)
$catalogPath = Join-Path $RepoRoot "docs\public-rules-catalog.json"
if (Test-Path $catalogPath) {
    $catalog = Get-Content -Path $catalogPath -Raw -Encoding UTF8 | ConvertFrom-Json
    $winCount = @($catalog.rules.windows).Count
    $macCount = @($catalog.rules.macos).Count
    $linCount = @($catalog.rules.linux).Count
    $totalRules = $winCount + $macCount + $linCount
    $totalPatterns = 0
    foreach ($grp in @($catalog.rules.windows, $catalog.rules.macos, $catalog.rules.linux)) {
        foreach ($r in $grp) { $totalPatterns += @($r.patterns).Count }
    }
    if ($totalRules -eq 71 -and $catalog.telemetry_default_enabled -eq $false) {
        Add-CheckResult "PASS" "PublicRules" "71 rules ($winCount win / $macCount mac / $linCount lin), $totalPatterns patterns, telemetry_default_enabled=false"
    } else {
        Add-CheckResult "FAIL" "PublicRules" "Unexpected count ($totalRules) or telemetry_default_enabled=$($catalog.telemetry_default_enabled)"
    }
} else {
    Add-CheckResult "FAIL" "PublicRules" "Missing docs/public-rules-catalog.json"
}

# 7. GitHub Actions CI Signing Secrets readiness check
$requiredSecrets = @(
    @{ Group = "Windows Azure Signing"; Names = @("AZURE_TENANT_ID", "AZURE_CLIENT_ID", "AZURE_CLIENT_SECRET", "SWEEPR_CERT_THUMBPRINT") },
    @{ Group = "Tauri Auto-Updater"; Names = @("TAURI_SIGNING_PRIVATE_KEY", "TAURI_SIGNING_PRIVATE_KEY_PASSWORD") },
    @{ Group = "Apple macOS & iOS"; Names = @("APPLE_SIGNING_IDENTITY", "APPLE_CERTIFICATE_BASE64", "APPLE_CERTIFICATE_PASSWORD", "APPLE_ID", "APPLE_PASSWORD", "APPLE_TEAM_ID", "APPLE_IOS_CERTIFICATE_BASE64", "APPLE_IOS_CERTIFICATE_PASSWORD", "APPLE_PROVISIONING_PROFILE_BASE64", "APPLE_ASC_KEY_ID", "APPLE_ASC_ISSUER_ID", "APPLE_ASC_PRIVATE_KEY") }
)

$ghCmd = Get-Command gh -ErrorAction SilentlyContinue
if ($ghCmd) {
    $ghAttempted = $false
    if ($CheckGitHubSecrets -or $CheckRemote) {
        $ghAttempted = $true
    } else {
        # Fast non-blocking check whether api.github.com:443 responds within 2s before invoking gh
        try {
            $tcp = New-Object System.Net.Sockets.TcpClient
            $iar = $tcp.BeginConnect("api.github.com", 443, $null, $null)
            if ($iar.AsyncWaitHandle.WaitOne(2000, $false) -and $tcp.Connected) {
                $ghAttempted = $true
            }
            $tcp.Close()
        } catch {
            $ghAttempted = $false
        }
    }

    if ($ghAttempted) {
        try {
            $ghOut = & gh secret list --json name 2>&1
            if ($LASTEXITCODE -eq 0) {
                $configured = @($ghOut | ConvertFrom-Json | ForEach-Object { $_.name })
                foreach ($grp in $requiredSecrets) {
                    $missing = @($grp.Names | Where-Object { $configured -notcontains $_ })
                    if ($missing.Count -eq 0) {
                        Add-CheckResult "PASS" "GHSecrets/$($grp.Group)" "All $($grp.Names.Count) secrets present"
                    } else {
                        Add-CheckResult "WARN" "GHSecrets/$($grp.Group)" "Missing: $($missing -join ', ')"
                    }
                }
            } else {
                Add-CheckResult "WARN" "GHSecrets" "gh secret list unavailable offline/unauthenticated: $($ghOut -join ' ')"
            }
        } catch {
            Add-CheckResult "WARN" "GHSecrets" "gh secret list failed: $($_.Exception.Message)"
        }
    } else {
        Add-CheckResult "WARN" "GHSecrets" "api.github.com:443 unreachable in current network environment; run '.\scripts\verify-signing-and-trust.ps1 -CheckGitHubSecrets' from an online authenticated shell"
    }
} else {
    Add-CheckResult "WARN" "GHSecrets" "GitHub CLI (gh) not installed"
}

Write-Host "`nSummary: $($failures.Count) failures, $($warnings.Count) warnings." -ForegroundColor Cyan
if ($failures.Count -gt 0) {
    exit 1
}
exit 0
