[CmdletBinding()]
param([Parameter(Mandatory=$true)][string]$Slug)
$ErrorActionPreference = 'Stop'
if ($Slug -notmatch '^[a-z0-9]+(?:-[a-z0-9]+)*$') { throw 'Use lowercase letters, numbers and hyphens only.' }
$root = Split-Path -Parent $PSScriptRoot
$dest = Join-Path $root "episodes/$Slug"
if (Test-Path $dest) { throw "Episode already exists: $dest" }
New-Item -ItemType Directory -Force -Path $dest | Out-Null
Copy-Item (Join-Path $root 'project-template/*') $dest -Recurse
New-Item -ItemType Directory -Force -Path "$dest/chapters","$dest/renders","$dest/assets/audio" | Out-Null
@('# Storylines', '', 'Three genuinely different documentary approaches. Select one before rendering.') | Set-Content "$dest/STORYLINES.md"
@('# Script', '', 'Write narration only after research and fact-checking.') | Set-Content "$dest/SCRIPT.md"
@('# Fact check', '', '| Claim | Evidence/source | Status | Notes |', '|---|---|---|---|') | Set-Content "$dest/FACT-CHECK.md"
@('# Storyboard', '', '| Scene | Chapter | Start | End | Narration | Visual | Material class | Source | Motion/Sound |', '|---|---|---:|---:|---|---|---|---|---|') | Set-Content "$dest/STORYBOARD.md"
Write-Host "Episode scaffold created: $dest" -ForegroundColor Green
