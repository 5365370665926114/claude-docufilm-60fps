# Build status

## Cloud-first update — 2026-12-01

- Added `scripts/render-pipeline.mjs`: deterministic per-chapter fingerprints, resumable status manifest, temporary output promotion, MP4 validation and optional master concatenation.
- Added `.github/workflows/render-cloud.yml`: manual GitHub Actions render on an Ubuntu runner with Node.js, Docker and FFmpeg; results are uploaded as workflow artifacts.
- Pinned the HyperFrames CLI to `0.10.4` and aligned quality presets with `draft`, `standard` and `high`.
- Added `docs/CLOUD_RENDERING.md` and Node built-in tests for argument validation, chapter discovery and cache invalidation.

## Checks performed for this update

- `node --test scripts/tests/render-pipeline.test.mjs` — 5 tests passed.
- `node --check scripts/render-pipeline.mjs` — syntax check performed.

## Not performed in this update

- A real HyperFrames render was not run from this editing environment.
- The GitHub Actions workflow has not yet been executed in the repository account; the first run will verify the runner/Docker integration and produce the first actual render artifact.
- No actual MP4 or human audio review is claimed.

---

 Created in this package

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
- A full HyperFrames render has not yet been completed in this editing environment.
- Cloud rendering is now wired through GitHub Actions; the workflow's first run is still required to verify the hosted runner and Docker integration.

## Safety defaults

- Repository publishing defaults to private because the source reference videos were supplied by the user.
- Pexels is not a default image provider because its official API page currently reports new API-key issuance paused.
- Unknown image rights and licences requiring extra obligations are not automatically approved.
