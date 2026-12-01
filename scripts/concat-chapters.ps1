[CmdletBinding()]
param(
  [Parameter(Mandatory=$true)][string]$InputDirectory,
  [Parameter(Mandatory=$true)][string]$OutputFile
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$dir = Resolve-Path (Join-Path $root $InputDirectory) -ErrorAction Stop
$out = [System.IO.Path]::GetFullPath((Join-Path $root $OutputFile))
$files = Get-ChildItem -Path $dir -Filter '*.mp4' -File | Sort-Object Name
if ($files.Count -lt 2) { throw 'Put at least two chapter MP4 files in the input directory.' }
foreach ($f in $files) { & (Join-Path $PSScriptRoot 'validate-60fps.ps1') -VideoPath $f.FullName }
$list = Join-Path $dir 'concat-list.txt'
$lines = $files | ForEach-Object { "file '$($_.FullName.Replace("'", "'\''"))'" }
[System.IO.File]::WriteAllLines($list, $lines, [System.Text.UTF8Encoding]::new($false))
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $out) | Out-Null
ffmpeg -y -f concat -safe 0 -i $list -c:v libx264 -preset medium -crf 18 -r 60 -pix_fmt yuv420p -c:a aac -b:a 256k -ar 48000 -ac 2 -movflags +faststart $out
if ($LASTEXITCODE -ne 0) { throw 'FFmpeg concat failed.' }
& (Join-Path $PSScriptRoot 'validate-60fps.ps1') -VideoPath $out
Write-Host "Master created: $out" -ForegroundColor Green
