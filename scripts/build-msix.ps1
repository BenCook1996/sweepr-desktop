<#
.SYNOPSIS
    Validates, stages, and packs SWEEPR Cleaner into a Windows MSIX package using Windows Kits 10 makeappx.exe.

.EXAMPLE
    .\scripts\build-msix.ps1 -VerifyOnly
    .\scripts\build-msix.ps1
    .\scripts\build-msix.ps1 -Arch arm64 -ExePath "app\src-tauri\target\aarch64-pc-windows-msvc\release\sweepr.exe" -VerifyOnly
    .\scripts\build-msix.ps1 -Publisher "CN=Benjamin Cook, O=Benjamin Cook, L=Worthing, C=GB" -Sign
#>
[CmdletBinding()]
param(
    [ValidateSet("x64", "arm64")]
    [string]$Arch = "x64",
    [string]$ExePath = "",
    [string]$OutputPath = "",
    [string]$ManifestPath = "packaging\msix\AppxManifest.xml",
    [string]$Version = "",
    [string]$Publisher = "",
    [string]$PackageName = "",
    [switch]$VerifyOnly,
    [switch]$Sign
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot

function Resolve-RepoPath([string]$PathValue) {
    if ([System.IO.Path]::IsPathRooted($PathValue)) {
        return [System.IO.Path]::GetFullPath($PathValue)
    }
    return [System.IO.Path]::GetFullPath((Join-Path $RepoRoot $PathValue))
}

function ConvertTo-MsixQuadVersion([string]$RawVersion) {
    $cleaned = $RawVersion.Trim().TrimStart("v", "V")
    if ($cleaned -match '^(\d+)\.(\d+)\.(\d+)$') {
        return "$($Matches[1]).$($Matches[2]).$($Matches[3]).0"
    }
    if ($cleaned -match '^(\d+)\.(\d+)\.(\d+)\.(\d+)$') {
        return $cleaned
    }
    throw "Invalid MSIX version '$RawVersion'. Expected 'X.Y.Z' or 4-part quad 'X.Y.Z.W'."
}

function Find-MakeAppx {
    $kitRoot = "${env:ProgramFiles(x86)}\Windows Kits\10\bin"
    if (Test-Path $kitRoot) {
        $all = @(
            Get-ChildItem -Path $kitRoot -Filter "makeappx.exe" -Recurse -ErrorAction SilentlyContinue
        )
        $preferred = @(
            $all |
                Where-Object { $_.FullName -match "10\.0\.26100\.0\\x64\\makeappx\.exe$" } |
                Select-Object -ExpandProperty FullName
        )
        if ($preferred.Count -gt 0) {
            return $preferred[0]
        }
        $x64 = @(
            $all |
                Where-Object { $_.FullName -match "\\x64\\makeappx\.exe$" } |
                Sort-Object FullName -Descending |
                Select-Object -ExpandProperty FullName
        )
        if ($x64.Count -gt 0) {
            return $x64[0]
        }
        $arm64 = @(
            $all |
                Where-Object { $_.FullName -match "\\arm64\\makeappx\.exe$" } |
                Sort-Object FullName -Descending |
                Select-Object -ExpandProperty FullName
        )
        if ($arm64.Count -gt 0) {
            return $arm64[0]
        }
    }

    $cmd = Get-Command makeappx.exe -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source) {
        return $cmd.Source
    }
    return $null
}

function Find-WinRtXsdDir([string]$MakeAppxExePath) {
    $includeRoot = "${env:ProgramFiles(x86)}\Windows Kits\10\Include"
    if (-not (Test-Path $includeRoot)) {
        return $null
    }
    if ($MakeAppxExePath -match "\\bin\\([^\\]+)\\") {
        $sdkVer = $Matches[1]
        $matching = Join-Path $includeRoot "$sdkVer\winrt"
        if (Test-Path (Join-Path $matching "FoundationManifestSchema.xsd")) {
            return $matching
        }
    }
    $candidates = @(
        Get-ChildItem -Path $includeRoot -Directory -ErrorAction SilentlyContinue |
            Sort-Object Name -Descending |
            ForEach-Object { Join-Path $_.FullName "winrt" } |
            Where-Object { Test-Path (Join-Path $_ "FoundationManifestSchema.xsd") }
    )
    if ($candidates.Count -gt 0) {
        return $candidates[0]
    }
    return $null
}

function New-MsixXmlSchemaSet([string]$XsdDir) {
    $utf8NoBom = [System.Text.UTF8Encoding]::new($false)
    $requiredSeeds = @(
        "FoundationManifestSchema.xsd",
        "UapManifestSchema.xsd",
        "AppxManifestTypes.xsd",
        "DesktopManifestSchema_v6.xsd"
    )
    foreach ($xsdName in $requiredSeeds) {
        $xsdFull = Join-Path $XsdDir $xsdName
        if (-not (Test-Path -Path $xsdFull -PathType Leaf)) {
            throw "Expected Windows Kits XSD schema missing: $xsdFull"
        }
    }

    $excludedLegacy = @(
        "AppxManifestSchema.xsd",
        "AppxManifestSchema2010_v2.xsd",
        "AppxManifestSchema2013.xsd",
        "BundleManifestSchema2013.xsd",
        "BundleManifestSchema2016.xsd",
        "BundleManifestSchema2017.xsd",
        "BundleManifestSchema2018.xsd",
        "BundleManifestSchema2019.xsd",
        "BlockMapSchema.xsd",
        "PackagingLayoutSchema.xsd",
        "AppxContentGroupMapSchema.xsd",
        "SourceContentGroupMapSchema.xsd"
    )
    $byNs = @{}
    foreach ($f in (Get-ChildItem -Path $XsdDir -Filter "*.xsd" -File)) {
        if ($f.Name -in $excludedLegacy) { continue }
        $xsdDoc = [xml][System.IO.File]::ReadAllText($f.FullName, $utf8NoBom)
        $tns = $xsdDoc.DocumentElement.targetNamespace
        if (-not [string]::IsNullOrWhiteSpace($tns) -and -not $byNs.ContainsKey($tns)) {
            $byNs[$tns] = $f.FullName
        }
    }

    $visited = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
    $queue = [System.Collections.Generic.Queue[string]]::new()
    foreach ($seed in $requiredSeeds) {
        $queue.Enqueue((Join-Path $XsdDir $seed))
    }

    while ($queue.Count -gt 0) {
        $cur = $queue.Dequeue()
        if (-not $visited.Add($cur)) { continue }
        $x = [xml][System.IO.File]::ReadAllText($cur, $utf8NoBom)
        $nsm = New-Object System.Xml.XmlNamespaceManager($x.NameTable)
        $nsm.AddNamespace("xs", "http://www.w3.org/2001/XMLSchema")
        foreach ($imp in $x.SelectNodes("//xs:import", $nsm)) {
            $impNs = $imp.GetAttribute("namespace")
            if ($impNs -and $byNs.ContainsKey($impNs)) {
                $queue.Enqueue($byNs[$impNs])
            }
        }
        $prefixToNs = @{}
        foreach ($attr in $x.DocumentElement.Attributes) {
            if ($attr.Prefix -eq "xmlns") {
                $prefixToNs[$attr.LocalName] = $attr.Value
            }
        }
        foreach ($node in $x.SelectNodes("//*[@ref or @type or @base or @substitutionGroup]")) {
            foreach ($attrName in @("ref", "type", "base", "substitutionGroup")) {
                $val = $node.GetAttribute($attrName)
                if ($val -match '^([^:]+):(.+)$') {
                    $nsUri = $prefixToNs[$Matches[1]]
                    if ($nsUri -and $byNs.ContainsKey($nsUri)) {
                        $queue.Enqueue($byNs[$nsUri])
                    }
                }
            }
        }
    }

    $schemaSet = New-Object System.Xml.Schema.XmlSchemaSet
    $schemaSet.XmlResolver = $null
    foreach ($xsdPath in $visited) {
        $sr = New-Object System.IO.StringReader([System.IO.File]::ReadAllText($xsdPath, $utf8NoBom))
        try {
            $schemaObj = [System.Xml.Schema.XmlSchema]::Read($sr, $null)
            [void]$schemaSet.Add($schemaObj)
        } finally {
            $sr.Dispose()
        }
    }

    # Windows Kits Include\winrt omits internal restricted/capabilities XSDs referenced by WinRT imports;
    # provide minimal schema definitions for any unshipped namespaces so XmlSchemaSet.Compile() enforces full structure.
    $companionStubs = @(
        @{
            Namespace = "http://schemas.microsoft.com/appx/2014/phone/manifest"
            Xsd = @'
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" targetNamespace="http://schemas.microsoft.com/appx/2014/phone/manifest" elementFormDefault="qualified">
  <xs:element name="PhoneIdentity"><xs:complexType><xs:attribute name="PhoneProductId" type="xs:string" use="required"/><xs:attribute name="PhonePublisherId" type="xs:string" use="required"/></xs:complexType></xs:element>
</xs:schema>
'@
        },
        @{
            Namespace = "http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities/3"
            Xsd = @'
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" targetNamespace="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities/3" elementFormDefault="qualified">
  <xs:attributeGroup name="DdeExecAttributes"/>
  <xs:element name="MigrationProgIds"><xs:complexType><xs:sequence><xs:any minOccurs="0" maxOccurs="unbounded" processContents="lax"/></xs:sequence></xs:complexType></xs:element>
</xs:schema>
'@
        },
        @{
            Namespace = "http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities/6"
            Xsd = @'
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" targetNamespace="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities/6" elementFormDefault="qualified">
  <xs:element name="ModificationPackage"><xs:complexType><xs:attribute name="Name" type="xs:string" use="required"/><xs:attribute name="Publisher" type="xs:string" use="optional"/></xs:complexType></xs:element>
</xs:schema>
'@
        },
        @{
            Namespace = "http://schemas.microsoft.com/appx/manifest/foundation/windows10/windowscapabilities/3"
            Xsd = @'
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" targetNamespace="http://schemas.microsoft.com/appx/manifest/foundation/windows10/windowscapabilities/3" elementFormDefault="qualified">
  <xs:attributeGroup name="InprocMediaCodecAttributes"/>
</xs:schema>
'@
        },
        @{
            Namespace = "http://schemas.microsoft.com/appx/manifest/mediacodec/windows10"
            Xsd = @'
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" targetNamespace="http://schemas.microsoft.com/appx/manifest/mediacodec/windows10" elementFormDefault="qualified">
  <xs:attribute name="CodecType" type="xs:string"/>
</xs:schema>
'@
        },
        @{
            Namespace = "http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities"
            Xsd = @'
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:f="http://schemas.microsoft.com/appx/manifest/foundation/windows10" targetNamespace="http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities" elementFormDefault="qualified">
  <xs:import namespace="http://schemas.microsoft.com/appx/manifest/foundation/windows10"/>
  <xs:element name="Capability" substitutionGroup="f:CapabilityChoice">
    <xs:complexType><xs:attribute name="Name" type="xs:string" use="required"/></xs:complexType>
  </xs:element>
</xs:schema>
'@
        }
    )

    foreach ($stub in $companionStubs) {
        if (-not $byNs.ContainsKey($stub.Namespace)) {
            $sr = New-Object System.IO.StringReader($stub.Xsd)
            try {
                $schemaObj = [System.Xml.Schema.XmlSchema]::Read($sr, $null)
                [void]$schemaSet.Add($schemaObj)
            } finally {
                $sr.Dispose()
            }
        }
    }

    $schemaSet.Compile()
    return $schemaSet
}

function Assert-MsixManifestSchema([string]$XmlText, [System.Xml.Schema.XmlSchemaSet]$SchemaSet, [string]$Label) {
    $errors = [System.Collections.Generic.List[string]]::new()
    $warnings = [System.Collections.Generic.List[string]]::new()
    $handler = [System.Xml.Schema.ValidationEventHandler]{
        param($sender, $e)
        $lineInfo = if ($e.Exception) { "Line $($e.Exception.LineNumber), Col $($e.Exception.LinePosition): " } else { "" }
        $msg = "[$($e.Severity)] $lineInfo$($e.Message)"
        if ($e.Severity -eq [System.Xml.Schema.XmlSeverityType]::Error) {
            $errors.Add($msg)
        } else {
            $warnings.Add($msg)
        }
    }

    $readerSettings = New-Object System.Xml.XmlReaderSettings
    $readerSettings.ValidationType = [System.Xml.ValidationType]::Schema
    $readerSettings.Schemas = $SchemaSet
    $readerSettings.ValidationFlags = [System.Xml.Schema.XmlSchemaValidationFlags]::ReportValidationWarnings
    $readerSettings.add_ValidationEventHandler($handler)

    $sr = New-Object System.IO.StringReader($XmlText)
    try {
        $xr = [System.Xml.XmlReader]::Create($sr, $readerSettings)
        try {
            while ($xr.Read()) {}
        } finally {
            $xr.Dispose()
        }
    } finally {
        $sr.Dispose()
    }

    if ($errors.Count -gt 0 -or $warnings.Count -gt 0) {
        $allIssues = @($errors) + @($warnings)
        throw "XSD schema validation failed for $Label ($($errors.Count) error(s), $($warnings.Count) warning(s)):`n  $($allIssues -join "`n  ")"
    }
}

function Assert-NotInstallerBinary([string]$CandidatePath) {
    $full = [System.IO.Path]::GetFullPath($CandidatePath)
    $fileName = [System.IO.Path]::GetFileName($full)
    if ($full -match '\.msi$' -or
        $fileName -match '(?i)(^|[-_.])setup([-_.].*)?\.exe$' -or
        $full -match '(?i)\\server\\public\\' -or
        $full -match '(?i)\\bundle\\(nsis|msi)\\') {
        throw "Refusing to package installer artifact inside MSIX: '$full'. Provide the compiled desktop app executable (app/src-tauri/target/[<target>/]release/{SWEEPRCleaner.exe,sweepr.exe})."
    }

    $verInfo = (Get-Item -Path $full).VersionInfo
    if ($verInfo -and $verInfo.FileDescription -and ($verInfo.FileDescription -match '(?i)\b(setup|installer)\b')) {
        throw "Refusing to package binary '$full' because FileDescription ('$($verInfo.FileDescription)') indicates an installer rather than the standalone desktop executable."
    }
}

function Resolve-DesktopBinary([string]$ExplicitPath, [string]$TargetArch) {
    if (-not [string]::IsNullOrWhiteSpace($ExplicitPath)) {
        $resolved = Resolve-RepoPath $ExplicitPath
        if (-not (Test-Path -Path $resolved -PathType Leaf)) {
            throw "Specified -ExePath not found: $resolved"
        }
        Assert-NotInstallerBinary -CandidatePath $resolved
        return $resolved
    }

    $candidates = if ($TargetArch -eq "arm64") {
        @(
            "app\src-tauri\target\aarch64-pc-windows-msvc\release\SWEEPRCleaner.exe",
            "app\src-tauri\target\aarch64-pc-windows-msvc\release\sweepr.exe"
        )
    } else {
        @(
            "app\src-tauri\target\release\SWEEPRCleaner.exe",
            "app\src-tauri\target\release\sweepr.exe",
            "app\src-tauri\target\x86_64-pc-windows-msvc\release\SWEEPRCleaner.exe",
            "app\src-tauri\target\x86_64-pc-windows-msvc\release\sweepr.exe"
        )
    }

    foreach ($rel in $candidates) {
        $full = Resolve-RepoPath $rel
        if (Test-Path -Path $full -PathType Leaf) {
            Assert-NotInstallerBinary -CandidatePath $full
            return $full
        }
    }

    return $null
}

# 1. Read Tauri version & resolve target quad version
$Utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$TauriConfPath = Resolve-RepoPath "app\src-tauri\tauri.conf.json"
if (-not (Test-Path $TauriConfPath)) {
    throw "Missing app/src-tauri/tauri.conf.json at $TauriConfPath"
}
$TauriConfRaw = [System.IO.File]::ReadAllText($TauriConfPath, $Utf8NoBom).TrimStart([char]0xFEFF)
$TauriConf = $TauriConfRaw | ConvertFrom-Json
if ([string]::IsNullOrWhiteSpace([string]$TauriConf.version)) {
    throw "app/src-tauri/tauri.conf.json does not define a valid 'version' field."
}
$TauriVersion = ([string]$TauriConf.version).Trim()
$ExpectedQuadFromTauri = ConvertTo-MsixQuadVersion $TauriVersion
$ExplicitVersionProvided = -not [string]::IsNullOrWhiteSpace($Version)
$TargetQuadVersion = if ($ExplicitVersionProvided) { ConvertTo-MsixQuadVersion $Version } else { $ExpectedQuadFromTauri }
$VersionShort = if ($TargetQuadVersion -match '^(\d+\.\d+\.\d+)\.0$') { $Matches[1] } else { $TargetQuadVersion }

if ([string]::IsNullOrWhiteSpace($OutputPath)) {
    $OutputPath = Resolve-RepoPath ("dist\SWEEPRCleaner_{0}_{1}.msix" -f $VersionShort, $Arch)
} else {
    $OutputPath = Resolve-RepoPath $OutputPath
}

$ResolvedManifestPath = Resolve-RepoPath $ManifestPath
if (-not (Test-Path -Path $ResolvedManifestPath -PathType Leaf)) {
    throw "MSIX AppxManifest.xml not found: $ResolvedManifestPath"
}

# 2. Discover Windows Kits 10 makeappx.exe and compile WinRT XmlSchemaSet
$MakeAppxExe = Find-MakeAppx
if (-not $MakeAppxExe) {
    throw "makeappx.exe not found under '${env:ProgramFiles(x86)}\Windows Kits\10\bin' or PATH. Install Windows 10/11 SDK."
}

$WinRtXsdDir = Find-WinRtXsdDir -MakeAppxExePath $MakeAppxExe
if (-not $WinRtXsdDir) {
    throw "Windows Kits WinRT XSD directory not found under '${env:ProgramFiles(x86)}\Windows Kits\10\Include\*\winrt'."
}
$MsixSchemaSet = New-MsixXmlSchemaSet -XsdDir $WinRtXsdDir

# 3. Parse and validate AppxManifest.xml (UTF-8 no-BOM + XmlSchemaSet)
$SourceManifestRaw = [System.IO.File]::ReadAllText($ResolvedManifestPath, $Utf8NoBom).TrimStart([char]0xFEFF)
[xml]$ManifestXml = $SourceManifestRaw
Assert-MsixManifestSchema -XmlText $SourceManifestRaw -SchemaSet $MsixSchemaSet -Label $ResolvedManifestPath
$NsMgr = New-Object System.Xml.XmlNamespaceManager($ManifestXml.NameTable)
$NsMgr.AddNamespace("f", "http://schemas.microsoft.com/appx/manifest/foundation/windows10")
$NsMgr.AddNamespace("uap", "http://schemas.microsoft.com/appx/manifest/uap/windows10")
$NsMgr.AddNamespace("rescap", "http://schemas.microsoft.com/appx/manifest/foundation/windows10/restrictedcapabilities")
$NsMgr.AddNamespace("desktop6", "http://schemas.microsoft.com/appx/manifest/desktop/windows10/6")

$RootPkg = $ManifestXml.SelectSingleNode("/f:Package", $NsMgr)
if (-not $RootPkg) {
    throw "AppxManifest.xml root <Package> must use namespace 'http://schemas.microsoft.com/appx/manifest/foundation/windows10'."
}

$IdentityNode = $ManifestXml.SelectSingleNode("/f:Package/f:Identity", $NsMgr)
if (-not $IdentityNode) { throw "AppxManifest.xml missing <Identity> element." }

if (-not $ExplicitVersionProvided) {
    $ManifestVer = $IdentityNode.GetAttribute("Version")
    if ($ManifestVer -ne $ExpectedQuadFromTauri) {
        throw "Version mismatch: AppxManifest.xml Identity/@Version is '$ManifestVer', but app/src-tauri/tauri.conf.json expects '$ExpectedQuadFromTauri'."
    }
}

# Apply optional staging overrides via XML DOM
$IdentityNode.SetAttribute("Version", $TargetQuadVersion)
$IdentityNode.SetAttribute("ProcessorArchitecture", $Arch)
if (-not [string]::IsNullOrWhiteSpace($PackageName)) {
    $IdentityNode.SetAttribute("Name", $PackageName.Trim())
}
if (-not [string]::IsNullOrWhiteSpace($Publisher)) {
    $IdentityNode.SetAttribute("Publisher", $Publisher.Trim())
}

$PkgNameVal = $IdentityNode.GetAttribute("Name")
$PkgPubVal = $IdentityNode.GetAttribute("Publisher")
$PkgVerVal = $IdentityNode.GetAttribute("Version")
$PkgArchVal = $IdentityNode.GetAttribute("ProcessorArchitecture")

# Validate ST_PackageName, ST_Publisher_2010_v2, ST_VersionQuad constraints from AppxManifestTypes.xsd
if ($PkgNameVal -notmatch '^[-.A-Za-z0-9]{3,50}$') {
    throw "Identity/@Name '$PkgNameVal' violates ST_PackageName (must be 3-50 chars of [-.A-Za-z0-9])."
}
if ($PkgPubVal -notmatch '^(CN|L|O|OU|E|C|S|STREET|T|G|I|SN|DC|SERIALNUMBER|Description|PostalCode|POBox|Phone|X21Address|dnQualifier|OID\.[0-9.]+)=') {
    throw "Identity/@Publisher '$PkgPubVal' violates ST_Publisher_2010_v2 X.500 distinguished name format."
}
if ($PkgVerVal -notmatch '^\d+\.\d+\.\d+\.\d+$') {
    throw "Identity/@Version '$PkgVerVal' violates ST_VersionQuad format."
}
if ($PkgArchVal -notin @("x64", "arm64", "x86", "neutral", "arm")) {
    throw "Identity/@ProcessorArchitecture '$PkgArchVal' is invalid."
}

$PropsLogoNode = $ManifestXml.SelectSingleNode("/f:Package/f:Properties/f:Logo", $NsMgr)
$PropsDisplayNode = $ManifestXml.SelectSingleNode("/f:Package/f:Properties/f:DisplayName", $NsMgr)
$PropsPubDisplayNode = $ManifestXml.SelectSingleNode("/f:Package/f:Properties/f:PublisherDisplayName", $NsMgr)
if (-not $PropsDisplayNode -or [string]::IsNullOrWhiteSpace($PropsDisplayNode.InnerText)) { throw "AppxManifest.xml missing <Properties>/<DisplayName>." }
if (-not $PropsPubDisplayNode -or [string]::IsNullOrWhiteSpace($PropsPubDisplayNode.InnerText)) { throw "AppxManifest.xml missing <Properties>/<PublisherDisplayName>." }
if (-not $PropsLogoNode -or [string]::IsNullOrWhiteSpace($PropsLogoNode.InnerText)) { throw "AppxManifest.xml missing <Properties>/<Logo>." }

$TdfNode = $ManifestXml.SelectSingleNode("/f:Package/f:Dependencies/f:TargetDeviceFamily[@Name='Windows.Desktop']", $NsMgr)
if (-not $TdfNode) { throw "AppxManifest.xml missing <Dependencies>/<TargetDeviceFamily Name='Windows.Desktop' />." }

$AppNode = $ManifestXml.SelectSingleNode("/f:Package/f:Applications/f:Application[@Executable='SWEEPRCleaner.exe']", $NsMgr)
if (-not $AppNode) { throw "AppxManifest.xml missing <Application Executable='SWEEPRCleaner.exe' />." }
if ($AppNode.GetAttribute("EntryPoint") -ne "Windows.FullTrustApplication") {
    throw "AppxManifest.xml <Application> EntryPoint must be 'Windows.FullTrustApplication'."
}

$VisualNode = $AppNode.SelectSingleNode("uap:VisualElements", $NsMgr)
if (-not $VisualNode) { throw "AppxManifest.xml <Application> missing <uap:VisualElements>." }

$RunFullTrustNode = $ManifestXml.SelectSingleNode("/f:Package/f:Capabilities/rescap:Capability[@Name='runFullTrust']", $NsMgr)
if (-not $RunFullTrustNode) { throw "AppxManifest.xml missing <rescap:Capability Name='runFullTrust' />." }

# 4. Validate required icons & pixel dimensions
$IconsSourceDir = Resolve-RepoPath "app\src-tauri\icons"
$IconSpecs = @(
    @{ ManifestAttr = $PropsLogoNode.InnerText.Trim(); File = "StoreLogo.png"; Width = 50; Height = 50 },
    @{ ManifestAttr = $VisualNode.GetAttribute("Square44x44Logo"); File = "Square44x44Logo.png"; Width = 44; Height = 44 },
    @{ ManifestAttr = $VisualNode.GetAttribute("Square150x150Logo"); File = "Square150x150Logo.png"; Width = 150; Height = 150 }
)

$DefaultTileNode = $VisualNode.SelectSingleNode("uap:DefaultTile", $NsMgr)
if ($DefaultTileNode) {
    $sq71 = $DefaultTileNode.GetAttribute("Square71x71Logo")
    $sq310 = $DefaultTileNode.GetAttribute("Square310x310Logo")
    $wide = $DefaultTileNode.GetAttribute("Wide310x150Logo")
    if (-not [string]::IsNullOrWhiteSpace($sq310) -and [string]::IsNullOrWhiteSpace($wide)) {
        throw "AppxManifest.xml <uap:DefaultTile> specifies Square310x310Logo without Wide310x150Logo (disallowed by makeappx.exe error 80080204)."
    }
    if (-not [string]::IsNullOrWhiteSpace($sq71)) {
        $IconSpecs += @{ ManifestAttr = $sq71; File = "Square71x71Logo.png"; Width = 71; Height = 71 }
    }
    if (-not [string]::IsNullOrWhiteSpace($sq310)) {
        $IconSpecs += @{ ManifestAttr = $sq310; File = "Square310x310Logo.png"; Width = 310; Height = 310 }
    }
    if (-not [string]::IsNullOrWhiteSpace($wide)) {
        $IconSpecs += @{ ManifestAttr = $wide; File = "Wide310x150Logo.png"; Width = 310; Height = 150 }
    }
}

Add-Type -AssemblyName System.Drawing
$VerifiedIcons = @()
foreach ($spec in $IconSpecs) {
    $srcIcon = Join-Path $IconsSourceDir $spec.File
    if (-not (Test-Path -Path $srcIcon -PathType Leaf)) {
        throw "Required MSIX icon missing: $srcIcon (referenced as '$($spec.ManifestAttr)')"
    }
    $img = [System.Drawing.Image]::FromFile($srcIcon)
    try {
        if ($img.Width -ne $spec.Width -or $img.Height -ne $spec.Height) {
            throw "Icon '$srcIcon' has dimensions $($img.Width)x$($img.Height); expected $($spec.Width)x$($spec.Height)."
        }
        $VerifiedIcons += [PSCustomObject]@{
            File   = $spec.File
            Source = $srcIcon
            Target = $spec.ManifestAttr
            Size   = "$($img.Width)x$($img.Height)"
        }
    } finally {
        $img.Dispose()
    }
}

# 5. Resolve desktop executable (explicitly rejecting NSIS/WiX installers)
$ResolvedExe = Resolve-DesktopBinary -ExplicitPath $ExePath -TargetArch $Arch
if (-not $ResolvedExe) {
    throw "Compiled SWEEPR desktop binary (SWEEPRCleaner.exe or sweepr.exe) not found for arch '$Arch'. Build app/src-tauri first or pass -ExePath."
}

# 6. Stage AppxManifest.xml, Assets\*.png, and SWEEPRCleaner.exe into temp staging directory
$StageDir = Join-Path ([System.IO.Path]::GetTempPath()) ("sweepr-msix-stage-" + [Guid]::NewGuid().ToString("N"))
$AssetsStageDir = Join-Path $StageDir "Assets"
New-Item -ItemType Directory -Path $AssetsStageDir -Force | Out-Null

try {
    $StagedManifestPath = Join-Path $StageDir "AppxManifest.xml"
    $XmlSettings = New-Object System.Xml.XmlWriterSettings
    $XmlSettings.Encoding = $Utf8NoBom
    $XmlSettings.Indent = $true
    $XmlWriter = [System.Xml.XmlWriter]::Create($StagedManifestPath, $XmlSettings)
    try {
        $ManifestXml.Save($XmlWriter)
    } finally {
        $XmlWriter.Dispose()
    }
    $StagedManifestText = [System.IO.File]::ReadAllText($StagedManifestPath, $Utf8NoBom)
    Assert-MsixManifestSchema -XmlText $StagedManifestText -SchemaSet $MsixSchemaSet -Label $StagedManifestPath

    foreach ($icon in $VerifiedIcons) {
        $destRel = $icon.Target -replace '/', '\'
        $destFull = Join-Path $StageDir $destRel
        $destParent = Split-Path -Parent $destFull
        if (-not (Test-Path $destParent)) {
            New-Item -ItemType Directory -Path $destParent -Force | Out-Null
        }
        Copy-Item -Path $icon.Source -Destination $destFull -Force
    }

    $StagedExe = Join-Path $StageDir "SWEEPRCleaner.exe"
    Copy-Item -Path $ResolvedExe -Destination $StagedExe -Force

    $SidecarDll = Join-Path (Split-Path -Parent $ResolvedExe) "WebView2Loader.dll"
    if (Test-Path -Path $SidecarDll -PathType Leaf) {
        Copy-Item -Path $SidecarDll -Destination (Join-Path $StageDir "WebView2Loader.dll") -Force
    }

    $ExeBytes = (Get-Item $StagedExe).Length

    if ($VerifyOnly) {
        Write-Host "`n[VERIFY-ONLY] SWEEPR Cleaner MSIX Verification Passed" -ForegroundColor Green
        Write-Host "  MakeAppx        : $MakeAppxExe" -ForegroundColor Gray
        Write-Host "  WinRT XSD Dir   : $WinRtXsdDir" -ForegroundColor Gray
        Write-Host "  XSD Validation  : Passed ($($MsixSchemaSet.Count) compiled schemas)" -ForegroundColor Gray
        Write-Host "  Manifest        : $ResolvedManifestPath" -ForegroundColor Gray
        Write-Host "  Identity        : Name=$PkgNameVal, Version=$PkgVerVal, Arch=$PkgArchVal" -ForegroundColor Gray
        Write-Host "  Publisher       : $PkgPubVal" -ForegroundColor Gray
        Write-Host "  Tauri Version   : $TauriVersion (quad $ExpectedQuadFromTauri)" -ForegroundColor Gray
        Write-Host "  Desktop Binary  : $ResolvedExe ($ExeBytes bytes -> staged as SWEEPRCleaner.exe)" -ForegroundColor Gray
        foreach ($icon in $VerifiedIcons) {
            Write-Host "  Asset           : $($icon.Target) ($($icon.Size))" -ForegroundColor Gray
        }
        Write-Host "  Planned Output  : $OutputPath (not written in -VerifyOnly mode)" -ForegroundColor Gray
        exit 0
    }

    $OutParent = Split-Path -Parent $OutputPath
    if (-not [string]::IsNullOrWhiteSpace($OutParent) -and -not (Test-Path $OutParent)) {
        New-Item -ItemType Directory -Path $OutParent -Force | Out-Null
    }

    Write-Host "`nPacking MSIX via makeappx.exe..." -ForegroundColor Cyan
    Write-Host "  MakeAppx : $MakeAppxExe" -ForegroundColor Gray
    Write-Host "  Staging  : $StageDir" -ForegroundColor Gray
    Write-Host "  Output   : $OutputPath" -ForegroundColor Gray

    & $MakeAppxExe pack /d $StageDir /p $OutputPath /o
    if ($LASTEXITCODE -ne 0 -or -not (Test-Path -Path $OutputPath -PathType Leaf)) {
        throw "makeappx.exe pack failed with exit code $LASTEXITCODE"
    }

    if ($Sign) {
        $SignScript = Resolve-RepoPath "scripts\sign-windows.ps1"
        if (-not (Test-Path $SignScript)) {
            throw "Signing script not found: $SignScript"
        }
        if ($PkgPubVal -eq "CN=00000000-0000-0000-0000-000000000000") {
            Write-Warning "Signing MSIX with placeholder Publisher 'CN=00000000-0000-0000-0000-000000000000' will fail signtool unless -Publisher matches your certificate Subject."
        }
        Write-Host "Signing MSIX package via scripts/sign-windows.ps1..." -ForegroundColor Yellow
        & $SignScript -File $OutputPath
        if ($LASTEXITCODE -ne 0) {
            throw "scripts/sign-windows.ps1 failed on $OutputPath with exit code $LASTEXITCODE"
        }
    }

    $MsixBytes = (Get-Item $OutputPath).Length
    $MsixHash = (Get-FileHash -Path $OutputPath -Algorithm SHA256).Hash.ToUpperInvariant()
    $MsixFileName = [System.IO.Path]::GetFileName($OutputPath)
    $Sha256Path = "$OutputPath.sha256"
    [System.IO.File]::WriteAllText($Sha256Path, "$MsixHash *$MsixFileName`n", [System.Text.UTF8Encoding]::new($false))

    Write-Host "`nMSIX package built successfully:" -ForegroundColor Green
    Write-Host "  MSIX    : $OutputPath ($MsixBytes bytes)" -ForegroundColor Gray
    Write-Host "  SHA-256 : $MsixHash" -ForegroundColor Gray
    Write-Host "  Sidecar : $Sha256Path" -ForegroundColor Gray
} finally {
    if (Test-Path $StageDir) {
        Remove-Item -Path $StageDir -Recurse -Force -ErrorAction SilentlyContinue
    }
}
