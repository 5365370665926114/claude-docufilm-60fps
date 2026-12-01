[CmdletBinding()]
param([switch]$SkipSkills)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Check-Command([string]$Name, [string]$Hint) {
  $c = Get-Command $Name -ErrorAction SilentlyContinue
  if (-not $c) { Write-Host "[MISSING] $Name — $Hint" -ForegroundColor Yellow; return $false }
  Write-Host "[OK] $Name -> $($c.Source)" -ForegroundColor Green
  return $true
}

Write-Host 'Claude DocuFilm 60 FPS — Windows bootstrap' -ForegroundColor Cyan
$ok = $true
$ok = (Check-Command 'node' 'Install Node.js 22.19+ from https://nodejs.org/') -and $ok
$ok = (Check-Command 'npm' 'Install Node.js (npm is included).') -and $ok
$ok = (Check-Command 'git' 'Install Git for Windows.') -and $ok
$ok = (Check-Command 'ffmpeg' 'Install FFmpeg and add its bin folder to PATH.') -and $ok
$ok = (Check-Command 'ffprobe' 'Install FFmpeg; ffprobe should be beside ffmpeg.') -and $ok
$ok = (Check-Command 'python' 'Install Python 3.10+ and add it to PATH.') -and $ok
$ok = (Check-Command 'claude' 'Install Claude Code and sign in.') -and $ok
if (-not $ok) { Write-Host 'Install the missing tools, reopen PowerShell, then rerun this script.' -ForegroundColor Yellow; exit 1 }

$nodeText = (node --version).Trim().TrimStart('v')
try { $nodeVersion = [version]$nodeText } catch { $nodeVersion = [version]'0.0' }
if ($nodeVersion -lt [version]'22.19.0') { throw "HyperFrames currently needs Node.js 22.19+. Found $nodeText. Update Node.js and rerun." }

New-Item -ItemType Directory -Force -Path 'episodes','assets/audio/sfx','assets/audio/music','assets/footage','assets/images','assets/maps' | Out-Null
Write-Host 'Installing local JavaScript packages (GSAP, D3, Rough.js)...' -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) { throw 'npm install failed.' }
Write-Host 'Installing image tooling (Pillow) for contact sheets and 1080p image preparation...' -ForegroundColor Cyan
python -m pip install -r requirements-media.txt
if ($LASTEXITCODE -ne 0) { throw 'Python image dependencies installation failed.' }
if (-not $SkipSkills) {
  Write-Host ''
  Write-Host 'Installing upstream Claude skills. Follow prompts and select the skills listed in docs/WINDOWS_SETUP.md.' -ForegroundColor Cyan
  npx skills add heygen-com/hyperframes
  npx skills add Barty-Bart/motion-graphics
}
Write-Host ''
Write-Host 'Bootstrap checks complete. Open Claude Code in this folder and start by asking it to read CLAUDE.md.' -ForegroundColor Green
