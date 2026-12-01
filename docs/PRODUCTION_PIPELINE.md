# Production pipeline — 20–30 minute documentary

## Why chapter rendering

A 20-minute 60 FPS video contains 72,000 frames; a 30-minute video contains 108,000. Render chapters independently so a failure or edit does not require rebuilding the whole episode. Start with a 30–60 s pilot, then scale.

## Folder layout per episode

```text
episodes/<slug>/
  STORYLINES.md
  SCRIPT.md
  FACT-CHECK.md
  STORYBOARD.md
  ASSET-REQUESTS.json
  APPROVED-ASSETS.json
  STYLE.md
  SOUND.md
  CREDITS.txt
  chapters/
    01-opening/
      index.html
      compositions/
      assets/
      REVIEW.md
    02-context/
    03-evidence/
  renders/
    01-opening.mp4
    02-context.mp4
  final.mp4
  REVIEW.md
```

## Scene model

Every storyboard row needs:

- scene id, chapter id, start/end, duration;
- exact narration segment;
- on-screen copy (not a rewritten version of a verified claim);
- visual concept and material class;
- assets and their sources/licences;
- composition type (diagram, data chart, dot map, technical drawing, document, archive footage, reconstruction);
- camera move, transition, motion, SFX and music behavior;
- whether values are real, estimated or illustrative.

## Production gates

1. **Research gate:** no unsupported claims in the script.
2. **Narration gate:** pronunciation and pacing checked; transcript with word-level timestamps where available.
3. **Storyboard gate:** no render until the shot sequence tells a coherent story.
4. **Image gate:** create per-scene asset requests only where genuine images help; review contact sheets and source item pages; approve/download with rights sidecars.
5. **Pilot gate:** 30–60 sec at 60 FPS; inspect video and contact sheet.
6. **Chapter gate:** render one chapter at a time; run `hyperframes check --json --snapshots` and review the result.
7. **Audio gate:** sound cue list, licence check, loudness measurement and human listening.
8. **Master gate:** concatenate; validate resolution/FPS/duration/audio; inspect opening, chapter joins and ending.

## Recommended pacing

Use narrative density, not a fixed cut timer. A scene should stay long enough to read; change the visual when the idea changes, the evidence changes or the narration advances. A single diagram can evolve for 10–25 seconds if the visual is changing meaningfully. Avoid a new scene every sentence when the same diagram can carry the logic.

## Render performance

- First iteration: `--quality draft`, 1 worker.
- Final individual: `--fps 60 --quality high`, 1 worker initially. Daily three-video batch: 2 workers on each independent 4-vCPU runner.
- Keep project folders and cache on SSD when possible.
- Avoid 3D/particle-heavy scenes on older CPUs/GPUs; use SVG and CSS transforms.
- If a chapter fails, rerun the batch workflow; successful chapters are cached independently. The assembly stage uses `scripts/assemble-episode.mjs` and does not re-render chapters.
- Never interpolate source video without noting it; vector animations should be natively rendered at 60 FPS.

## Audio pass

Use `Barty-Bart/motion-graphics` → `sound-effects` for cue building and its CC0 SFX set. The skill can use librosa to inspect beat alignment and uses FFmpeg to mix. Keep SFX sparse and purposeful. Record every selected sound and the music licence. Listen to five critical timestamps on headphones and one common speaker; numerical checks do not replace listening.
