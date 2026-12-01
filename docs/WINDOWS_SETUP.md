# Windows setup

## Required

- Node.js 22.19+ (HyperFrames CLI requirement in its current docs).
- Git for Windows.
- FFmpeg and ffprobe in PATH.
- Python 3.10+ for Barty sound-effects skill dependencies and image tooling.
- Pillow is installed by `scripts/bootstrap.ps1` for image previews/contact sheets and still preparation.
- Claude Code.

## Install commands

Run in PowerShell (administrator may be needed for winget installations):

```powershell
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Git.Git -e
winget install --id Gyan.FFmpeg.Shared -e
winget install --id Python.Python.3.12 -e
```

Close and reopen PowerShell after installation. Verify:

```powershell
node --version
npm --version
git --version
ffmpeg -version
ffprobe -version
python --version
```

If a package ID changes, use the vendor's current installation page instead of downloading a random mirror. The bootstrap script reports missing tools and does not silently install software.

## Optional: publish this project to your private GitHub

Install GitHub CLI and sign in once:

```powershell
winget install --id GitHub.cli -e
gh auth login
gh auth status
```

Then, from the project root, run `scripts\publish-to-github.ps1`. It creates `claude-docufilm-60fps` as a private repository by default and pushes the files, including the two local reference MP4s. Do not use `-Public` for this package unless you have redistribution rights for the reference videos.

## Install skills

```powershell
npx skills add heygen-com/hyperframes
npx skills add Barty-Bart/motion-graphics
```

Select at least HyperFrames core/CLI/registry/media-use and the Barty `sound-effects` skill. The local `documentary-image-retrieval` skill is already included in `.claude/skills/`. Add `motion-broll` if the episode needs speech-timed motion cutaways. Keep external skills in Claude's skill directory, not committed into this repository unless their full licences are preserved.

## Start Claude

```powershell
claude
```

Then say: `Leia CLAUDE.md e siga o workflow deste repositório. Não comece o episódio inteiro: faça análise, roteiro, fact-check, storyboard, procure imagens reais necessárias com o downloader, e um piloto.`
