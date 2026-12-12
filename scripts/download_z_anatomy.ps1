$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$Cache = Join-Path $Root ".cache\z-anatomy"
$Archive = Join-Path $Cache "Z-Anatomy.zip"
$Extracted = Join-Path $Cache "source"
$Url = "https://raw.githubusercontent.com/Z-Anatomy/Models-of-human-anatomy/master/Z-Anatomy.zip"
$ExpectedSha256 = "E029688545627BD0214B269E1063143ABB580AAD72B2C2445D6D8A9A0D9DA736"

New-Item -ItemType Directory -Force -Path $Cache | Out-Null

if (-not (Test-Path $Archive)) {
    Write-Host "Downloading the official Z-Anatomy source archive (~87 MB)..."
    Invoke-WebRequest -Uri $Url -OutFile $Archive
} else {
    Write-Host "Using the existing Z-Anatomy archive cache."
}

$ActualSha256 = (Get-FileHash -Path $Archive -Algorithm SHA256).Hash.ToUpperInvariant()
if ($ActualSha256 -ne $ExpectedSha256) {
    Remove-Item -Force $Archive
    throw "Z-Anatomy archive checksum mismatch. The file was removed; do not extract it."
}

if (-not (Test-Path $Extracted)) {
    New-Item -ItemType Directory -Force -Path $Extracted | Out-Null
    Expand-Archive -Path $Archive -DestinationPath $Extracted -Force
}

$Blend = Get-ChildItem -Path $Extracted -Filter "Startup.blend" -File -Recurse |
    Select-Object -First 1 -ExpandProperty FullName

if (-not $Blend) {
    throw "Startup.blend was not found after extraction."
}

Write-Host ""
Write-Host "Verified Z-Anatomy source:"
Write-Host $Blend
Write-Host ""
Write-Host "Next: run scripts/inspect_z_anatomy.py against this file."
