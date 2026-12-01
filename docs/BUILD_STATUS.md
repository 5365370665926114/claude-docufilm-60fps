# Build status\n\n## Cloud-first update — 2026-12-01\n\n- Added `scripts/render-pipeline.mjs`: deterministic per-chapter fingerprints, resumable status manifest, temporary output promotion, MP4 validation and optional master concatenation.\n- Added `.github/workflows/render-cloud.yml`: manual GitHub Actions render on an Ubuntu runner with Node.js, Docker and FFmpeg; results are uploaded as workflow artifacts.\n- Pinned the HyperFrames CLI to `0.10.4` and aligned quality presets with `draft`, `standard` and `high`.\n- Added `docs/CLOUD_RENDERING.md` and Node built-in tests for argument validation, chapter discovery and cache invalidation.\n\n## Checks performed for this update\n\n- `node --test scripts/tests/render-pipeline.test.mjs` — 5 tests passed.\n- `node --check scripts/render-pipeline.mjs` — syntax check performed.\n\n## Not performed in this update\n\n- A real HyperFrames render was not run from this editing environment.\n- The GitHub Actions workflow has not yet been executed in the repository account; the first run will verify the runner/Docker integration and produce the first actual render artifact.\n- No actual MP4 or human audio review is claimed.\n\n---\n\n Created in this package

- Documentary style guide and reference manifest for the two user-supplied MP4s.
- Contact sheets sampled across both references.
- HyperFrames 1920×1080 / 60 FPS sample composition and deterministic GSAP timeline.
- PowerShell bootstrap, chapter render, validation, concat and private GitHub publish scripts.
- Image acquisition CLI for Wikimedia Commons, Library of Congress, Openverse and NASA Image and Video Library.
- Candidate contact sheets, approval manifest workflow, rights sidecars, asset register, generated credits and 1080p image preparation.
- Optional background cutout workflow documented via `rembg[cpu]` (not installed by default).
- Unit tests for licence filtering and download approval gate.

## Checks performed in this build

- `python -m unittest discover -s scripts/tests -v` — 9 tests passed.
- `python -m py_compile scripts/media_assets.py`.
- `python scripts/media_assets.py --help`.

## Not performed here

- Live API calls from the downloader (provider endpoints may rate-limit; run them from the user's Windows computer).
- HyperFrames render / 60 FPS visual validation (requires the user's Node/FFmpeg setup and dependency install).
- GitHub remote repository creation/push. The connected GitHub actions can read/write files in existing repositories but do not expose a repository-creation operation in this session, and this container has no `gh` CLI login. `scripts/publish-to-github.ps1` creates the private remote on the user's PC after `gh auth login`.

## Safety defaults

- Repository publishing defaults to private because the source reference videos were supplied by the user.
- Pexels is not a default image provider because its official API page currently reports new API-key issuance paused.
- Unknown image rights and licences requiring extra obligations are not automatically approved.
