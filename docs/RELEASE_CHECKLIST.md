# Release checklist

## Documentary and evidence
- [ ] Every factual claim in FACT-CHECK.md is supported by a credible/primary source.
- [ ] Estimates, allegations, reconstruction and illustrative values are explicitly labelled.
- [ ] Real archive/document footage is distinguished from reconstruction/AI illustration.
- [ ] Every external image, map, video, font, SFX and music file has a source and licence record.
- [ ] No unsupported metric or approximate value from the visual reference was reused as fact.
- [ ] No source MP4 or reference screenshot was accidentally inserted into the public export/description.

## Visual identity and defects
- [ ] Chapter follows docs/DIPLOMATA_VISUAL_LOCK.md and config/visual-style.json.
- [ ] HyperFrames check passes with browserSkipped=false.
- [ ] Layout, overflow, clipping, overlap, contrast, motion and console findings reviewed.
- [ ] review-beats.jpg inspected at full resolution.
- [ ] review-phone.jpg inspected at phone scale.
- [ ] Every review-seam-*.jpg inspected; no flashes, gaps or abrupt jumps.
- [ ] No text clipping, malformed glyphs, collisions, jitter, flicker or exposed canvas edges.
- [ ] Correct map, borders, portrait, date, labels and evidence are shown in the correct scene.
- [ ] Character uses only supplied approved poses and is not distorted.
- [ ] Chapter opening is story-led; no unwanted intro/logo bumper or black opening.

## Technical and audio
- [ ] Each chapter passes HyperFrames lint/check and visual snapshot review.
- [ ] Each chapter is 1920×1080 and true 60 FPS.
- [ ] MP4 master is H.264/yuv420p with AAC stereo 48 kHz.
- [ ] Chapter joins contain no black gaps, audio pops or abrupt music changes.
- [ ] Audio measured on final MP4; stereo and mono checked.
- [ ] Five critical timestamps listened to on headphones and common speakers.
- [ ] Final master duration and chapters match the intended script.
- [ ] REVIEW.md distinguishes automated measurements from human inspection.
