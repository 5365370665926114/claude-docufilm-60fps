# Daily throughput: 3 documentaries in parallel

## The target

- 3 finished documentaries per batch.
- 30 minutes each.
- 1920×1080, 60 FPS, H.264, AAC.
- Target wall-clock budget: 2 hours for preparation + render + assembly.

A 30-minute film contains 108,000 frames at 60 FPS. Three films contain 324,000 frames. Rendering them sequentially wastes the biggest available advantage: separate cloud machines.

## What the batch workflow does

Use .github/workflows/render-daily-batch.yml.

1. It validates exactly three episode folders in the selected branch.
2. It finds each episode's chapter projects and creates one matrix job per chapter.
3. It renders chapters independently on separate GitHub-hosted Ubuntu runners.
4. It restores a cache per chapter, so unchanged chapters can be reused on the next run.
5. It downloads the chapter artifacts and assembles one final.mp4 per episode.
6. It validates every chapter and master with ffprobe before publishing the artifacts.

Each episode may contain 1–6 renderable chapter projects. For three long documentaries, organize them into six chapters each (18 chapter jobs total). The matrix is capped at 18 jobs to leave room under the standard GitHub Free concurrency limit.

## Cloud resources and render settings

The repository is public. GitHub's standard runners for public repositories currently provide 4 vCPUs, 16 GB RAM and 14 GB SSD on ubuntu-latest; standard runner use is free and unlimited for public repositories. GitHub Free documents a maximum of 20 concurrent standard hosted jobs. See the official runner reference and Actions limits:

- https://docs.github.com/en/actions/reference/runners/github-hosted-runners
- https://docs.github.com/en/actions/reference/limits

The batch uses two HyperFrames workers per 4-vCPU VM. This is intentionally conservative: each worker launches a separate Chrome process and also competes with FFmpeg for CPU. The batch uses native runner mode rather than Docker mode to avoid Docker startup overhead and its lack of GPU access. HyperFrames documents Docker mode as more deterministic but slower to start and without GPU acceleration; native mode is appropriate for faster cloud iteration when the runtime is pinned:

- https://hyperframes.app/docs/3-guides/4-rendering

## How to launch the three-video batch

1. Create three episode folders in the same branch, for example:
   - episodes/video-01/
   - episodes/video-02/
   - episodes/video-03/
2. Put 1–6 chapter projects in each folder under chapters/<chapter-name>/index.html. Each chapter needs all local assets and audio it references.
3. Commit and push those episode folders to GitHub.
4. Open Actions → Daily batch render → Run workflow.
5. Paste the JSON array:
   ~~~json
   ["episodes/video-01","episodes/video-02","episodes/video-03"]
   ~~~
6. Choose standard, keep two workers, and start the workflow.
7. Download the three artifacts named final-<episode-slug>. Each contains that episode's final master and chapter renders.

The workflow keeps artifacts for three days. Render caches are stored separately by chapter and branch. A failed chapter can be retried without rerendering successful chapters.

## Preparing three episodes efficiently

Use DAILY_BATCH_PROMPT.md with three distinct topics. The agent should work on the three episode packages as independent work streams, using delegated agents where the environment supports them. Each episode should have six self-contained chapter projects so the render matrix can distribute the work.

Keep the visual system reusable: common typography, tokens, camera moves and scene components. Prefer meaningful reusable maps, timelines, charts and diagrams over one bespoke animation for every sentence. Use archival photographs only where they add real evidentiary value. Asset research, rights review, narration generation and human audio listening remain production tasks; the render workflow does not fabricate these steps.

## What is and is not guaranteed

This architecture makes the render stage parallel rather than sequential. It does not prove that three finished 30-minute documentaries will fit into two hours. Actual time depends on shot complexity, images, video footage, audio, browser capture speed, cache hits, queue times and artifact sizes.

The first real batch is the benchmark. Record:
- total workflow wall time;
- time spent waiting for runners;
- render time per chapter;
- frames per second captured by each runner;
- size of every MP4;
- failures and cache hits.

Only after one representative batch can the two-hour goal be confirmed. If the 60-FPS browser render remains the bottleneck, the next step is a GPU-capable render host or a hybrid pipeline that pre-renders simpler motion layers with FFmpeg. GitHub's GPU larger runners require a qualifying paid organization plan and incur additional costs; do not enable one without checking its price and permissions.

## Important distinction

The target is three finished videos, not merely three scripts. The agent must create fact-checked scripts, storyboards, assets and narration in parallel before the render matrix starts. This repository now parallelizes the rendering and assembly stages; it is not yet an unattended research, voice-generation and publishing platform.
