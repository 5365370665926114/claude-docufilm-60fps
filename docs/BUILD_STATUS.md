# Build status

## Visual identity

- The primary visual authority is docs/DIPLOMATA_VISUAL_LOCK.md, based on the supplied Diplomata_Guerra_Fria ZIP: four storyboard sheets, 40 reference frames, scene descriptions, original character poses and demonstration source code.
- config/visual-style.json and docs/STYLE_GUIDE.md use the extracted navy/cyan/blue/white/yellow/red palette and grid.
- project-template now demonstrates the new visual language rather than the previous muted academic card layout.
- The visual reference package is not a factual source. Its approximate Cold War values and narration must be independently verified before reuse.

## Reusable motion components

- `src/components/diplomata-motion.js` provides deterministic `lineDraw`, `reveal`, `animateCounter`, `focusCamera`, `seededPoints` and `nodeDiagram` helpers. The component registry distinguishes implemented helpers from planned components.
- Unit tests cover timing, fixed seeds, explicit GSAP states and argument validation.

## Production and rendering

- scripts/render-pipeline.mjs renders each chapter independently, reuses valid unchanged chapters and resumes after failures.
- Cache fingerprints include chapter source, shared episode assets, global configuration, package manifests and render settings.
- Completed output is written to a temporary file and promoted only after ffprobe validates H.264, 1920×1080, 60 FPS and yuv420p.
- Browser-based visual QC is enabled by default: HyperFrames check must run (browserSkipped=false), and snapshot --review must create beat, seam and phone contact sheets.
- Review reports are saved to .docufilm/visual-review/<chapter>/ and included in cloud render artifacts.
- .github/workflows/render-cloud.yml runs one episode; .github/workflows/render-daily-batch.yml distributes up to 18 independent chapter jobs.
- HyperFrames CLI is pinned to 0.10.4. Node runner target is 22.19.0.

## Validation status

- Automated tests and workflow lint must pass on the current commit before merge.
- The template and visual style contract can be statically checked in CI.
- A CI pass does not prove that a full-length chapter renders or that its MP4 is visually perfect.
- No full 30-minute render, complete final-video watch-through or human approval is claimed until a real episode is rendered and reviewed.

## Remaining production gates

- A real script and its sourced fact-check/storyboard must exist in the selected episode folder.
- All required media and narration must be available locally to the runner.
- HyperFrames browser checks must pass for every chapter.
- The team must inspect review-beats.jpg, review-phone.jpg and all seam sheets, then review the final MP4 and listen to the audio.
- The 2-hour three-video throughput remains an unbenchmarked target, not a guarantee.
