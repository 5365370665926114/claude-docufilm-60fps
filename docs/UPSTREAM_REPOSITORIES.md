# Upstream repository catalogue

The central project is the source of truth for the episode, style tokens, manifests and scripts. The following upstream projects remain separate dependencies; do not blindly copy their entire code or media into this repository. Install only what the episode needs and preserve each project's licence.

## Required core

| Priority | Repository | Purpose | How used |
|---|---|---|---|
| Required | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Main HTML/CSS/JS-to-video engine, timeline, checks, snapshots, media and render CLI. Supports 60 FPS explicitly. | `npx skills add heygen-com/hyperframes`; read `/hyperframes`, `/hyperframes-cli`, `/hyperframes-registry`, `/media-use`. |
| Required | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) | `sound-effects` skill with CC0 SFX library, cue pass, audio measurement; `motion-broll` for speech-timed visual cutaways. | `npx skills add Barty-Bart/motion-graphics`; select `sound-effects` and optionally `motion-broll`. |
| Required | [FFmpeg](https://github.com/FFmpeg/FFmpeg) | Encode, mux, normalize, concatenate chapters, extract reference frames and validate media. | Install FFmpeg + ffprobe and put both on PATH. Windows builds are listed at [gyan.dev/ffmpeg/builds](https://www.gyan.dev/ffmpeg/builds/). |

## Strongly recommended skills / workflow sources

| Repository | What to borrow | Notes |
|---|---|---|
| [DIY-Smart-Code/claude-video-starter](https://github.com/DIY-Smart-Code/claude-video-starter) | Storyboard-first workflow, locked art direction, flow explainer, contact-sheet review, TTS synchronization. | MIT; uses HyperFrames and is a useful pattern for long-form. Do not run a second engine pipeline needlessly. |
| [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills) | `reference-to-motion`, `vox-explainer`, `animated-chart`, `motion-effects`, `brand-intake`. | Use as a prompt/workflow catalogue; adapt to this repo's dark-line style. Check current upstream licence before vendoring. |
| [edenfunf/reelmimic](https://github.com/edenfunf/reelmimic) | Reference-video breakdown: pacing, shot length, transitions, framing, color and camera motion. | Useful for studying the input clips. Its README describes typical 30–60 s outputs; adapt in chapters for long-form. MIT according to its repository. |
| [vincentsch/explainroo](https://github.com/vincentsch/explainroo) | Alternate explainer renderer, word-synced drawings, `Rough.js`, charts, voice/TTS and media QA. | MIT. Optional alternative, not a dependency of the main HyperFrames pipeline. It offers a `midnight` look, but the project style guide here is the source of truth. |

## Code libraries for custom visuals

| Repository / package | Use |
|---|---|
| [greensock/GSAP](https://github.com/greensock/GSAP) / npm `gsap` | Timeline, easing, paths, counters, camera movement and transitions. |
| [d3/d3](https://github.com/d3/d3) / npm `d3` | Data scales, charts, projections, maps and dot fields. |
| [rough-stuff/rough](https://github.com/rough-stuff/rough) / npm `roughjs` | Optional hand-drawn look for selected reconstructions; use sparingly because the references are mostly clean line art. |
| [lucide-icons/lucide](https://github.com/lucide-icons/lucide) | Consistent outline icon set. |
| [topojson/topojson](https://github.com/topojson/topojson) | Compact map geometry for maps made from real geographic data. |
| [ManimCommunity/manim](https://github.com/ManimCommunity/manim) | Optional mathematical/scientific animation when SVG/GSAP is insufficient. Separate renderer; avoid unless required. |
| [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas) | Optional TypeScript animation engine; alternative to HyperFrames, not installed by default. |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | Official agent skills for Remotion scenes, maps, captions and rendering. Use only if deliberately choosing Remotion instead of HyperFrames for an episode. |

## Manual editing / sound finishing

| Repository | Use |
|---|---|
| [mifi/lossless-cut](https://github.com/mifi/lossless-cut) | Optional GUI for lossless trims and checks. Not required for automated chapter assembly. |
| [audacity/audacity](https://github.com/audacity/audacity) | Optional audio editor for manual listen, EQ, fades and repair. |

## SFX and music sources

- [Barty sound-effects skill](https://github.com/Barty-Bart/motion-graphics/tree/main/skills/sound-effects): bundled CC0 SFX plus runtime-only Mixkit items; its `LICENSES.md` records per-file provenance.
- [Mixkit SFX licence](https://mixkit.co/license/modal/sfxFree/): permits use in commercial projects and YouTube videos, but forbids redistribution of the standalone SFX files or inclusion in another tool/template.
- [Freesound FAQ](https://freesound.org/help/faq/): each sound has its own licence; use CC0 or comply with CC-BY attribution. Never use CC-BY-NC for monetized video.
- [YouTube Audio Library](https://support.google.com/youtube/answer/3376882): music/SFX for YouTube; inspect track-specific attribution requirements in YouTube Studio.

## Visual/archive sources

Use source-specific asset pages, not search thumbnails. Candidate sources: [Wikimedia Commons](https://commons.wikimedia.org/), [Internet Archive](https://archive.org/), [Library of Congress](https://www.loc.gov/), and licensed stock libraries. A host site's general terms do not automatically grant rights to every file. Record the exact item page and licence for every asset used.


## Image and archive search providers (used by the local downloader)

| Provider | What it contributes | Access / rights notes |
|---|---|---|
| [Wikimedia Commons API](https://commons.wikimedia.org/w/api.php) | Historical photos, objects, buildings, portraits, diagrams and maps. The downloader reads ImageInfo/extmetadata for author and licence. | No API key. Automatically blocks NC/ND; unknown and ShareAlike items need a manual review. |
| [Library of Congress JSON API](https://www.loc.gov/apis/json-and-yaml/) | Historical photographs, documents, maps, newspapers and archive material. | No API key. Only clear “no known restrictions” / public-domain statements are auto-cleared; all other items require review. |
| [Openverse API](https://api.openverse.org/v1/) | Broad index of Creative Commons/public-domain images from multiple providers. | Anonymous access available but rate-limited. Search filters for commercial-allowed material. Verify each original item page: Openverse disclaims licence accuracy. |
| [NASA Image and Video Library](https://images-api.nasa.gov/) | Space, aerospace, astronomy and Earth imagery. | No API key. Candidate results require checking credits and third-party content against NASA's media-use guidelines. |

The implementation lives in `scripts/media_assets.py`; workflows and source terms are documented in `docs/IMAGE_ACQUISITION.md`. Pexels is not wired in: its official API page currently reports new API-key issuance paused.
