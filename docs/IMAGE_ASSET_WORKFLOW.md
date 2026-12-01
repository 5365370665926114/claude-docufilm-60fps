# Claude operating instructions — image retrieval

Before building a documentary episode:

1. Read `docs/IMAGE_ACQUISITION.md` and `config/media-sources.json`.
2. For each storyboard scene, decide whether the correct visual is a genuine source image, a document, a map, or a custom motion graphic. Do not search for photographs for abstract statistics, percentages, concepts or processes that should be drawn.
3. Build `ASSET-REQUESTS.json` only for scenes that benefit from real imagery. Queries must identify the exact subject, time, geography and shot. Avoid generic queries such as “politics” or “technology”.
4. Run `search-plan`; inspect every contact sheet and selected item's original page. Prefer a strong primary archive image over a generic stock image.
5. Ask for confirmation only for rights items that the downloader explicitly marks `review_required`; do not block on public-domain/CC0/CC BY candidates where the source page is clear, but still keep the source page and attribution.
6. Create `APPROVED-ASSETS.json` using exact provider-prefixed IDs. Never guess a download URL or item ID.
7. Run `download-approved`. Review `ASSET-REGISTER.json` and `CREDITS.md`; no final image may be detached from its provenance sidecar.
8. Generate 1080p crops with `prepare` only after approval. Keep original assets unchanged. Background removal is optional and should be used for object cutouts, not for every image.
9. Use image movement sparingly: slow push-in, parallax across separate layers, mask reveal or a crop that follows the narration. Keep the documentary line-art visual language.
10. In `STORYBOARD.md`, label each image as real archive/photo/document, cite exact `sourceUrl`, `asset_id`, creator and rights. Do not pass off generated illustrations as archival source material.
