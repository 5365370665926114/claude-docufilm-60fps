# Image downloader command quick reference (Windows PowerShell)

```powershell
# Search one topic in all supported archives
python scripts/media_assets.py search --query "Norberto Bobbio portrait" --provider all --limit 8 --out episodes/teste/assets/search/bobbio

# Search every item from an episode plan
python scripts/media_assets.py search-plan --plan episodes/teste/ASSET-REQUESTS.json --out episodes/teste/assets

# Download a selected candidate whose rights status is already cleared
python scripts/media_assets.py download --manifest episodes/teste/assets/search/scene-01/candidates.json --id "commons:File:Exact_file_name.jpg" --scene-id scene-01 --assets-dir episodes/teste/assets/images

# For a result requiring human rights review, open the original item page first,
# then record the exact rights note. Prefer editing APPROVED-ASSETS.json and using
# download-approved so the decision stays in the project audit trail.

# Download multiple pre-approved picks
python scripts/media_assets.py download-approved --approvals episodes/teste/APPROVED-ASSETS.json --assets-dir episodes/teste/assets/images

# Make 16:9 1080p crop + letterboxed variant; optional rembg cutout
python scripts/media_assets.py prepare --input episodes/teste/assets/images/scene-01/photo.jpg --out episodes/teste/assets/images/scene-01/prepared
```
