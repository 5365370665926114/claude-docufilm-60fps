# Documentary image acquisition workflow

The references are motion-graphics explainers, not stock-footage montages. Most scenes should be authored with line-art, maps, diagrams, counters and charts. Download real stills only when the narration benefits from an identifiable real place, object, person, historical photograph, archive document, building, device or newspaper.

## Search sources

| Source | Key | Typical use | Rights handling |
|---|---|---|---|
| [Wikimedia Commons](https://commons.wikimedia.org/) | Not required | Historical photos, objects, portraits, buildings, maps | Read each file's extmetadata. The script automatically accepts a conservative subset (CC0/public domain/CC BY) and blocks NC/ND. ShareAlike needs manual review. |
| [Library of Congress](https://www.loc.gov/) | Not required | US historical photography, documents, maps and archives | Item-specific rights. Automatic clearance only when the metadata expressly says public domain/no known restrictions; otherwise manual review. |
| [Openverse](https://openverse.org/) | Anonymous API access available; rate-limited | Broad openly-licensed images from many providers | Search uses commercial-allowed filter. Openverse itself warns that licence metadata may be inaccurate; verify the source item page. |
| [NASA Image and Video Library](https://images.nasa.gov/) | Not required | Space, Earth, aerospace and NASA subject matter | Candidate only. NASA material is generally not subject to US copyright, but third-party works may be present. Review every item credit and the media guidance. |

Official references: [Openverse API](https://api.openverse.org/v1/), [Openverse licence accuracy note](https://docs.openverse.org/api/reference/made_with_ov.html), [Wikimedia Imageinfo](https://www.mediawiki.org/wiki/API:Imageinfo), [LOC JSON API](https://www.loc.gov/apis/json-and-yaml/), [NASA Images API](https://api.nasa.gov/), [NASA image/media guidance](https://www.nasa.gov/nasa-brand-center/images-and-media/).

## 1. Create image requests from the storyboard

Claude creates `episodes/<slug>/ASSET-REQUESTS.json`. Each request has a `scene_id`, precise search `query`, `visual_role`, narrative reason, preferred providers and things to avoid. Be specific: names, date range, country, device/object type and event. Search terms must describe the exact shot rather than the broad episode subject.

Start from `episodes/ASSET-REQUESTS.example.json`.

```powershell
python scripts/media_assets.py search-plan `
  --plan episodes/<slug>/ASSET-REQUESTS.json `
  --out episodes/<slug>/assets
```

For one scene:

```powershell
python scripts/media_assets.py search `
  --query "Apollo 11 mission control 1969 historical photograph" `
  --provider all --limit 8 `
  --out episodes/<slug>/assets/search/mission-control
```

The tool writes candidate JSON and contact sheets. It does not silently use the first search result. Look at the contact sheet and open the original provider page for the chosen file.

## 2. Approve exact images

Copy `episodes/APPROVED-ASSETS.example.json` to the episode's `APPROVED-ASSETS.json`. Add one row for every selected image. Use the exact `id` from the corresponding `candidates.json` and set `approved: true`.

Items marked `review_required` need a human to check the original source page and add both:

- `rights_reviewed_by_user: true`
- `rights_note`: a short statement of what the item page says and why the intended use is allowed.

Never override `not_approved` (NonCommercial/NoDerivatives). Unknown licence is not presumed safe. This is a workflow aid, not legal advice; the publisher remains responsible for rights and jurisdiction.

```powershell
python scripts/media_assets.py download-approved `
  --approvals episodes/<slug>/APPROVED-ASSETS.json `
  --assets-dir episodes/<slug>/assets/images
```

Each download gets a `.asset.json` sidecar with creator, source URL, licence, item ID, download URL, access/download time, dimensions and SHA-256. The tool also writes `ASSET-REGISTER.json` and `CREDITS.md`.

## 3. Prepare stills for animation

```powershell
python scripts/media_assets.py prepare `
  --input episodes/<slug>/assets/images/<scene-id>/<file>.jpg `
  --out episodes/<slug>/assets/images/<scene-id>/prepared
```

Creates both a 1920×1080 cover crop and a contained 1920×1080 frame. Original files remain untouched. Optional background removal needs the separate `rembg[cpu]` package and is opt-in:

```powershell
python -m pip install "rembg[cpu]"
python scripts/media_assets.py prepare --input <image> --out <folder> --remove-background
```

## 4. Use images editorially

- A real archive photo should establish evidence or place, not replace every motion-graphics scene.
- Do not use a contemporary image to illustrate a past event unless it is explicitly labelled as illustrative/current.
- Do not fabricate a document, logo, newspaper, screenshot, voting machine, uniform or archival photograph.
- Preserve source captions and date/context. Do not infer identity, emotions, intent or facts from a photograph alone.
- If a source is a document scan, preserve the full scan in assets and use crops only as visual excerpts; quote text only after checking the source.
- For maps, prefer geographic data (TopoJSON/GeoJSON) and draw the dot-map/outline in the project's style. A downloaded map screenshot is a reference, not the preferred final visual.
- Every final scene with a real image must include `asset_id` and `sourceUrl` in `STORYBOARD.md` and a matching sidecar in the asset register.
- Generated images and illustrative reconstructions must be labelled “Reconstrução ilustrativa” when there is any chance the viewer could mistake them for historical evidence.

## Notes on other libraries

Pexels is not configured as a default provider: its official API page currently says new API key issuance is paused. Do not scrape sites to work around their API or download controls. A provider can be added later only with a legitimate supported API and its current terms.
