[CmdletBinding()]
param(
  [Parameter(Mandatory=$true)][string]$ProjectPath,
  [string]$OutputPath = '',
  [ValidateSet('draft','looks','delivery','high')][string]$Quality = 'delivery',
  [ValidateRange(1,8)][int]$Workers = 1
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$project = Resolve-Path (Join-Path $root $ProjectPath) -ErrorAction Stop
if (-not $OutputPath) { $OutputPath = Join-Path $project 'renders/pilot-60fps.mp4' }
$out = [System.IO.Path]::GetFullPath($OutputPath)
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $out) | Out-Null
Push-Location $project
try {
  npx hyperframes lint
  if ($LASTEXITCODE -ne 0) { throw 'HyperFrames lint failed.' }
  npx hyperframes check --json
  if ($LASTEXITCODE -ne 0) { throw 'HyperFrames check failed. Fix all errors before rendering.' }
  npx hyperframes snapshot --review
  if ($LASTEXITCODE -ne 0) { throw 'HyperFrames snapshot review failed.' }
  npx hyperframes render --fps 60 --quality $Quality --workers $Workers --output $out
  if ($LASTEXITCODE -ne 0) { throw 'HyperFrames render failed.' }
} finally { Pop-Location }
& (Join-Path $PSScriptRoot 'validate-60fps.ps1') -VideoPath $out
