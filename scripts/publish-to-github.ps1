[CmdletBinding()]
param([string]$RepositoryName = 'claude-docufilm-60fps', [switch]$Public)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) { throw 'GitHub CLI not found. Install from https://cli.github.com/ and run gh auth login.' }
gh auth status
if ($LASTEXITCODE -ne 0) { throw 'Authenticate first with: gh auth login' }
if (-not (Test-Path '.git')) { git init }
git branch -M main
git add .
$head = git rev-parse --verify HEAD 2>$null
if ($LASTEXITCODE -ne 0) {
  if (-not (git config user.name)) { git config user.name (Read-Host 'Git author name') }
  if (-not (git config user.email)) { git config user.email (Read-Host 'Git author email') }
  git commit -m 'Initial Claude DocuFilm 60 FPS production kit'
}
# Private by default because this repo includes user-supplied reference videos.
$visibility = if ($Public) { '--public' } else { '--private' }
Write-Host "Creating GitHub repository '$RepositoryName' ($visibility)..." -ForegroundColor Cyan
gh repo create $RepositoryName $visibility --source . --remote origin --push
if ($LASTEXITCODE -ne 0) { throw 'Repository creation/push failed. Check whether the remote name already exists or the GitHub account is connected.' }
Write-Host "GitHub repository created and pushed: $RepositoryName" -ForegroundColor Green
gh repo view $RepositoryName --json url -q .url
