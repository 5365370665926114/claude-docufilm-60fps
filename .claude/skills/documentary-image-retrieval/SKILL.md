---
name: documentary-image-retrieval
description: Find, review, download and document genuine documentary photos, archive images, objects and document scans for a chapter-based motion-graphics documentary.
---

# Documentary image retrieval

Read `docs/IMAGE_ACQUISITION.md`, `docs/IMAGE_ASSET_WORKFLOW.md` and `config/media-sources.json`.

## When to search

Search for a real image only when the scene needs a recognizable historical photograph, person, place, building, physical object, machine, newspaper or document. Do not search for photos to illustrate abstract data, statistics, processes or concepts that should be drawn as line-art, charts, maps or diagrams.

## Workflow

1. Produce `ASSET-REQUESTS.json` from the storyboard. One request per scene, with a precise query, `scene_id`, visual role, narrative reason, preferred provider order and avoid-list.
2. Run `python scripts/media_assets.py search-plan --plan episodes/<slug>/ASSET-REQUESTS.json --out episodes/<slug>/assets`.
3. Inspect each contact sheet. Select images by their actual content, time period, geographic fit, composition and documentary relevance. Do not automatically choose the first search result.
4. Open the original item page for every chosen asset. Verify that the visible subject is correct and inspect creator, exact rights statement, licence URL and restrictions.
5. Populate `APPROVED-ASSETS.json` with exact candidate IDs. Items marked `review_required` need `rights_reviewed_by_user: true` and a precise `rights_note`. Never override `not_approved`.
6. Run `python scripts/media_assets.py download-approved --approvals ... --assets-dir ...`.
7. Read the generated sidecars, `ASSET-REGISTER.json` and `CREDITS.md`. Only then use downloaded images in the composition.
8. Use `prepare` to create 1920×1080 cover/contain variants. Use optional `rembg[cpu]` only when a cutout is editorially useful.
9. Add `asset_id`, `sourceUrl`, creator and rights to the matching storyboard scene. Do not separate final image use from provenance.

## Visual discipline

Use photos sparingly as documentary evidence or visual anchors. Preserve the dark line-art style by applying restrained camera movement, mask reveals and careful crop/parallax rather than adding unrelated stock footage. Do not replace the custom dot maps, diagrams or charts with generic screenshots. Do not present modern/illustrative images as archival evidence. Clearly label AI imagery and reconstructions.
