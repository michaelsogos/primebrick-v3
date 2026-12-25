# PrimeBrick installer bootstrap — Windows PowerShell.
# Usage: irm https://primebrick.dev/install.ps1 | iex
$ErrorActionPreference = "Stop"
$repo = "michaelsogos/primebrick-v3"
$asset = "primebrick-installer-windows-x64.exe"
$url = "https://github.com/$repo/releases/latest/download/$asset"
$tmp = Join-Path $env:TEMP "primebrick-installer.exe"
Write-Host "Downloading $asset..."
Invoke-WebRequest -Uri $url -OutFile $tmp -UseBasicParsing
& $tmp @args
