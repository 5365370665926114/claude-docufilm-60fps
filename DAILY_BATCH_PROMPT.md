# Prompt: create three 30-minute documentaries in one daily batch

You are working in the Claude DocuFilm 60 FPS repository. Read CLAUDE.md, docs/DAILY_THROUGHPUT.md, docs/CLOUD_RENDERING.md and all relevant production, style and rights guides first.

## Batch topics

Produce three separate documentaries in this batch:

1. VIDEO 1: [INSERT TOPIC]
2. VIDEO 2: [INSERT TOPIC]
3. VIDEO 3: [INSERT TOPIC]

Each must be approximately 30 minutes, in Brazilian Portuguese unless the user specifies otherwise, and must have its own original narrative angle. Do not reuse the same paragraphs, scenes or visual sequences between episodes.

## Parallel execution

Treat the three videos as independent production work streams. Use parallel/delegated agents where the current environment supports them: one responsible for each video, plus shared coordination for style, assets and quality control. Do not complete one entire episode before starting the next. If subagents are unavailable, keep three clearly separated work queues and alternate between them.

## Required output

Create these folders:

- episodes/video-01/
- episodes/video-02/
- episodes/video-03/

Each episode must contain:

- FACT-CHECK.md: claims, source URL, institution/author, publication/event date, and supporting passage.
- STORYLINES.md: selected narrative angle and alternatives.
- SCRIPT.md: natural narration in Portuguese, paced for approximately 30 minutes. Aim for roughly 3,900–4,500 spoken words, then verify against actual narration speed rather than padding.
- STORYBOARD.md: scene-by-scene plan with timing, narration, on-screen text, visual, source, asset and transition.
- ASSET-REQUESTS.json, approval records, rights sidecars, ASSET-REGISTER.json and credits.
- SOUND.md, REVIEW.md and CREDITS.txt.
- Six independent chapter projects under chapters/01-.../ through chapters/06-.../. Each must have a valid index.html, compositions, all local assets it references, and the exact audio for its chapter.

## Production constraints

- Follow the reference visual identity: dark cinematic background, fine vector line art, maps, timelines, diagrams, charts and selective archival photographs.
- Master output: 1920×1080, 16:9, 60 FPS, H.264, AAC stereo 48 kHz.
- Keep all animation deterministic by frame. No network fetches inside the render, no random unseeded values, no timers or infinite animation.
- Build reusable scene components and shared style tokens. Do not make 90 minutes of content look like duplicated slides.
- Prefer meaningful data graphics, document close-ups, map movements and evolving diagrams. Use photographs and footage only when they add evidence or context.
- Never invent facts, citations, archival images, quotations, statistics, licenses or audio.
- Do not silently substitute generated images for historical evidence.
- Ensure every chapter is self-contained and references media only within its own episode folder.
- Cache or reuse assets only when the file, source, license and context are genuinely appropriate to the episode.
- Do not place API keys, access tokens or credentials in the repository.

## Time and quality strategy

The goal is to prepare all three episodes concurrently and let GitHub Actions render up to 18 chapters in parallel. Do not waste time by rendering the full 90-minute batch inside the Claude Web sandbox. Create the full episode packages and push the changes to a branch first.

Before declaring the batch render-ready:
1. Confirm each episode has six renderable chapter index.html projects.
2. Confirm all referenced images, video, fonts, audio and JSON data exist inside the episode folder.
3. Confirm chapter durations add up to approximately 30 minutes.
4. Run hyperframes check --json --snapshots for every chapter where the environment allows.
5. Ensure the final narration/audio exists; do not create a fake silent placeholder and label it as a finished voice track.
6. Create a BATCH-REVIEW.md at the repository root with the three episode slugs, duration estimates, chapter counts, asset/rights status, missing dependencies and render readiness.

Do not claim the three MP4s are finished. The actual render is run separately through Actions → Daily batch render, using this input:

~~~json
["episodes/video-01","episodes/video-02","episodes/video-03"]
~~~

If a source, voice provider, asset or necessary permission is unavailable, document the exact blocker and complete the rest of the package. Do not stop after preparing only one episode.
