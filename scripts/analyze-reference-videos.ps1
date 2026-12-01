[CmdletBinding()]
param([string]$ReferenceDirectory = 'references/source-videos', [string]$OutputDirectory = 'references/generated-analysis')
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$ref = Join-Path $root $ReferenceDirectory
$out = Join-Path $root $OutputDirectory
New-Item -ItemType Directory -Force -Path $out | Out-Null
foreach ($file in Get-ChildItem $ref -Filter '*.mp4' -File) {
  $safe = [IO.Path]::GetFileNameWithoutExtension($file.Name) -replace '[^a-zA-Z0-9_-]','-'
  ffprobe -v error -show_entries format=duration:stream=codec_name,codec_type,width,height,r_frame_rate,avg_frame_rate,sample_rate,channels -of json $file.FullName | Set-Content -Encoding utf8 (Join-Path $out "$safe-metadata.json")
  if ($LASTEXITCODE -ne 0) { throw "ffprobe failed on $($file.Name)" }
  ffmpeg -y -i $file.FullName -vf "fps=1/30,scale=480:-1,tile=4x4" -frames:v 1 (Join-Path $out "$safe-contact-sheet.jpg")
}
Write-Host "Reference analysis assets saved to $out" -ForegroundColor Green
