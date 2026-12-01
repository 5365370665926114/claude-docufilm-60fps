# Asset and licence policy

## No bulk copying of copyrighted assets

This project does not bundle third-party stock footage, licensed music or restricted SFX. Link to the asset source and fetch it into the episode only after the licence is checked. Preserve upstream copyright and licence files when a dependency is copied.

## Sound effects

- Start with the bundled CC0 set provided by the upstream `Barty-Bart/motion-graphics` `sound-effects` skill.
- CC0 assets can be used and redistributed under CC0, but retain the author's/source metadata anyway.
- Mixkit Free License allows SFX use within commercial video projects, including YouTube, but does **not** allow redistributing the source file by itself or inside a tool/template. The sound-effects skill therefore fetches those assets at runtime into the episode folder; never commit them into this toolkit.
- Freesound is not a single licence. Inspect the specific sound page. Prefer CC0. CC-BY requires attribution; CC-BY-NC is unsuitable for commercial/monetized work.
- Put every cue in `assets/audio/sfx/SFX_MANIFEST.csv` with title, creator, source URL, licence, download date, use case, filename and attribution requirements.

## Music

- Prefer user-owned tracks or YouTube Audio Library music cleared for the intended distribution.
- Mixkit music can be used only within the terms of its Free License; do not redistribute raw tracks or register them in Content ID. Confirm current license and allowed channel/use before each production.
- No track is “copyright free” merely because a blog or download page says so. Check the actual item licence.
- Avoid phonk by default; prefer restrained documentary ambience, minimal pulse, low drones and subtle percussive texture.

## Historical material and maps

Use `scripts/media_assets.py` and the provider adapters documented in `docs/IMAGE_ACQUISITION.md`. The tool searches Wikimedia Commons, Library of Congress, Openverse and NASA Image and Video Library. It is deliberately approval-based: inspect the exact source page before final use. The automatic filter blocks NonCommercial and NoDerivatives licences; ShareAlike and unknown/unclear rights require a human review note. This is not legal advice and provider metadata can be incomplete.

For every photograph, document, map, film clip or archival image, record:

- exact title and creator/institution;
- direct asset URL and item page URL;
- rights statement/licence and access date;
- source page, timecode/page number where the evidence appears;
- allowed uses and attribution line;
- whether the visual is a reconstruction, generated illustration or genuine archival material.

Do not label a generated image or reconstruction as an original document or real archive.

## User-provided references

The two reference MP4s in `references/source-videos/` are user-supplied. They are for this project's private analysis. Do not publish them or make this repository public unless the user confirms the rights to redistribute them.
