# Build status

## Current cloud-first pipeline

- scripts/render-pipeline.mjs renders each episode chapter independently and sequentially.
- SHA-256 fingerprints include chapter source, shared episode assets, global configuration, package manifests and render settings.
- Completed chapters are reused only when the fingerprint matches and ffprobe validates the cached MP4.
- Failed chapters are marked in .docufilm/render-cache.json and can be retried without rerendering successful chapters.
- Render output is written to a temporary file and promoted only after validation.
- A single-chapter episode is copied to final.mp4 without re-encoding. Multi-chapter episodes use stream-copy concatenation when possible, with a normalized FFmpeg fallback.
- .github/workflows/render-cloud.yml runs one episode on a hosted Ubuntu runner in Docker mode. .github/workflows/render-daily-batch.yml distributes up to 18 chapters across independent runners.
- .github/workflows/test-render-pipeline.yml checks renderer/assembler syntax, unit tests and JSON configuration on changes to scripts or workflows.
- HyperFrames CLI is pinned to 0.10.4, with draft, standard and high quality presets.

## Three-video batch pipeline

- Added .github/workflows/render-daily-batch.yml: validates three episode folders and builds a matrix of up to 18 chapter jobs (up to six per episode).
- Chapter jobs run independently on hosted runners with two HyperFrames workers, native mode (without Docker), per-chapter cache restore/save and three-day MP4 artifacts.
- Added scripts/assemble-episode.mjs to download/validate completed chapter renders and assemble one final.mp4 per episode; it copies single-chapter masters or uses FFmpeg stream-copy with a normalized fallback.
- Added DAILY_BATCH_PROMPT.md and docs/DAILY_THROUGHPUT.md for preparing three episodes concurrently and launching the batch.
- Added assembler tests and expanded CI path filters to cover all scripts and workflows.

## Validation status

- GitHub Actions CI passed on main commit 0f2bd73376de06705deb49e78d1f4e93ec25eb02.
- CI ran actionlint 1.7.12 against all workflow files, Node syntax checks for both render scripts, renderer/assembler unit tests and JSON configuration validation.
- The daily batch workflow has passed static workflow validation, but has not yet been launched with three real episode folders.
- A full HyperFrames render has not been run from this editing environment.
- No real 30-minute output, end-to-end two-hour batch benchmark or human audio review is claimed.

## Existing project capabilities

- Documentary style guide and reference manifest/contact sheets.
- HyperFrames 1920x1080 / 60 FPS sample composition and deterministic GSAP timeline.
- PowerShell bootstrap, render, validation and chapter concatenation helpers for compatible Windows environments.
- Image acquisition CLI for Wikimedia Commons, Library of Congress, Openverse and NASA Image and Video Library.
- Candidate contact sheets, approval manifest workflow, rights sidecars, asset register, generated credits and 1080p image preparation.
- Optional background cutout workflow documented via rembg[cpu] (not installed by default).
- Existing Python unit tests for licence filtering and the download approval gate.

## Known limitations

- GitHub-hosted runners are CPU-based and do not guarantee a fixed render time. This moves rendering out of the AI agent sandbox; it is not a dedicated GPU render farm.
- The runner can render only assets and source files committed to the selected branch.
- Narration generation, paid media acquisition and human listening remain separate tasks.
- Rendered MP4s are delivered as workflow artifacts, not committed to Git history. The daily batch uses three-day artifact retention.
