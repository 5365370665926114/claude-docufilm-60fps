---
name: reference-video-analysis
description: Analyse the local documentary reference videos, identify visual language and produce a source-grounded style report before building a new episode.
---

# Reference video analysis

1. Read `references/reference-manifest.json` and `docs/REFERENCE_ANALYSIS.md`.
2. Inspect all contact sheets. Use ffprobe for technical metadata and extract more frames where a transition or visual element is unclear.
3. Distinguish source-video facts (resolution/FPS/duration) from creative observations (line weights, palette, motion language).
4. Keep the new target at 1920×1080, 60 FPS even though the references are 640×360 at 30 FPS.
5. Update `docs/STYLE_GUIDE.md` only with observations actually visible in the references. Do not invent audio characteristics.
6. Do not publish, upload or distribute user-supplied reference videos.
7. Output `REFERENCE_NOTES.md` with examples by timecode, palette, visual components, transitions, camera movement and uncertainties.
