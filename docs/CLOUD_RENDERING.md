# Cloud rendering

The AI coding agent prepares the episode in its cloud workspace. A separate, reproducible runner performs the expensive frame rendering, so the agent's sandbox does not need to keep Chrome or FFmpeg running for hours.

## Recommended flow

1. Ask the cloud agent to create the episode under `episodes/<slug>/`, with one HyperFrames project per chapter.
2. Each renderable chapter must contain its own `index.html`, compositions and local assets. Shared assets belong in `episodes/<slug>/assets/`.
3. Commit and push the episode files to a branch. Do not commit generated MP4s.
4. In GitHub, open **Actions → Cloud render → Run workflow**. Select the branch, enter the episode path (for example `episodes/communism-5-minutes`) and choose `standard` for iteration or `high` for final output.
5. Download the `docufilm-<run>` artifact. It contains the individual chapter renders, `final.mp4`, visual audit JSON and review contact sheets.

The workflow runs on a GitHub-hosted Ubuntu runner, installs Node.js and FFmpeg, verifies Docker and renders with the pinned HyperFrames CLI in Docker mode. This execution environment is independent of Claude Web's coding sandbox.

## Incremental rendering

Run from a compatible Node/Docker/FFmpeg environment:

```bash
npm install
node scripts/render-pipeline.mjs --episode episodes/<slug> --quality standard --workers 1 --docker
```

Render a single chapter:

```bash
node scripts/render-pipeline.mjs --project episodes/<slug>/chapters/01-opening --quality draft --workers 1 --docker
```

The orchestrator writes `episodes/<slug>/.docufilm/render-cache.json` and `.docufilm/visual-review/<chapter>/`. It fingerprints each chapter's source, shared episode assets, global config, package manifest and render settings. A chapter is reused only when its fingerprint matches, the cache records a successful render and its MP4 passes `ffprobe` validation. Editing one chapter does not force untouched chapters to render again. A failed or interrupted chapter can be retried; completed chapters remain available.

Use `--force` to ignore cache or `--no-concat` to leave chapter files separate. Browser QC and review sheets are enabled by default; `--skip-check` and `--skip-visual-review` are diagnostic overrides only and must not be used for publication. For multiple chapters, the default run assembles `final.mp4`. The master uses stream-copy concatenation when possible and falls back to normalized H.264/AAC only when required.

GitHub Actions restores and saves the cache between runs. GitHub may evict caches when storage limits are reached; this affects speed, not correctness. Artifacts are retained for 14 days by this workflow.

## Performance defaults

- One render worker by default. Each worker starts a browser process; adding workers on a small VM may slow down or destabilize the render.
- `standard` for iterations; `high` for final delivery.
- Docker mode in CI for a consistent browser/runtime environment.
- Chapters run sequentially and are independently cached.
- The master is concatenated without re-encoding when streams are compatible.

## Limitations

- GitHub Actions is a cloud CPU runner, not a dedicated GPU render farm. It separates rendering from the agent sandbox and improves repeatability, but cannot guarantee a fixed render time.
- The episode source files and assets must be committed to the selected branch. Missing or inaccessible media cannot be synthesized by the runner.
- The workflow does not generate narration, purchase stock assets or perform human audio listening.
- Rendered MP4s are delivered as workflow artifacts, not committed into Git history.
- A `high` render may take substantially longer than a `draft` or `standard` render, especially for image-heavy chapters.
\n\n## Visual review gate\n\nEvery chapter runs `hyperframes check --json --snapshots --at-transitions --frame-check --safe-zone standard` and requires `browserSkipped=false`. Then it runs `hyperframes snapshot --review --json` and requires `review-beats.jpg` and `review-phone.jpg`; seam sheets are included when the chapter has cuts. The report files and contact sheets are uploaded in the artifact under `.docufilm/visual-review/`. Inspect these files and the actual MP4 before publication: passing automated checks is not a substitute for human review.\n