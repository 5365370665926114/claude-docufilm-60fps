#!/usr/bin/env python3
"""Search, review, download and prepare documentary still images with provenance.

Providers: Openverse, Wikimedia Commons, Library of Congress and NASA Image Library.
No API keys are required for the default providers. Every downloaded image receives
an adjacent JSON sidecar with source, creator, licence, review status and SHA-256.
"""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import mimetypes
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parents[1]
USER_AGENT = "ClaudeDocuFilmMediaFetcher/1.0 (documentary-production; contact: project-maintainer)"
MAX_DOWNLOAD_BYTES = 40 * 1024 * 1024
MAX_PREVIEW_BYTES = 3 * 1024 * 1024
PROVIDERS = ("openverse", "commons", "loc", "nasa")


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def safe_slug(value: str, limit: int = 64) -> str:
    value = re.sub(r"[^a-zA-Z0-9._-]+", "-", value.strip()).strip("-._")
    return (value or "asset")[:limit]


def strip_html(value: Any) -> str:
    if value is None:
        return ""
    value = re.sub(r"<[^>]+>", " ", str(value))
    return re.sub(r"\s+", " ", html.unescape(value)).strip()


def api_json(url: str, timeout: int = 25) -> Any:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        payload = response.read(12 * 1024 * 1024 + 1)
    if len(payload) > 12 * 1024 * 1024:
        raise RuntimeError("API response exceeded the 12 MB safety limit")
    data = json.loads(payload.decode("utf-8"))
    if not isinstance(data, (dict, list)):
        raise RuntimeError("API returned an unexpected JSON structure")
    return data


def classify_cc_license(license_name: str) -> tuple[str, str]:
    """Return (status, short explanation); conservative for monetized publishing."""
    raw = (license_name or "").strip().lower().replace(" ", "")
    if not raw:
        return "review_required", "The provider did not supply a clear licence label."
    if any(token in raw for token in ("by-nc", "nc-", "noncommercial", "non-commercial")):
        return "not_approved", "NonCommercial licence: excluded from monetized/commercial workflow."
    if any(token in raw for token in ("by-nd", "nd-", "noderivatives", "no-derivatives")):
        return "not_approved", "NoDerivatives licence: excluded from this editing workflow."
    if "cc0" in raw or "publicdomain" in raw or "public-domain" in raw or "pdmark" in raw or raw in {"pdm", "pd"}:
        return "cleared", "Public domain / CC0 label supplied by the source; verify the item page before publication."
    if raw.startswith("ccby") or raw.startswith("by") or "creativecommons.org/licenses/by/" in raw or raw.startswith("cc-by"):
        if "sa" in raw or "sharealike" in raw:
            return "review_required", "ShareAlike terms may impose obligations on adaptations; review before publication."
        return "cleared_with_attribution", "Attribution required; preserve the creator, source and licence in credits."
    return "review_required", "Licence type is not on the automatic allowlist. Check the original item page."


def normalize_item(**kwargs: Any) -> dict[str, Any]:
    item = {k: v for k, v in kwargs.items()}
    item.setdefault("rights_status", "review_required")
    item.setdefault("rights_note", "Review the exact item page and applicable licence before publication.")
    item.setdefault("searched_at", utc_now())
    return item


def search_openverse(query: str, limit: int) -> list[dict[str, Any]]:
    params = {
        "q": query,
        "page_size": min(max(limit, 1), 20),
        "page": 1,
        "license_type": "commercial",
        "filter_dead": "true",
        "mature": "false",
        "extension": "jpg,jpeg,png,webp",
    }
    url = "https://api.openverse.org/v1/images/?" + urllib.parse.urlencode(params)
    data = api_json(url)
    items = []
    for raw in data.get("results", []):
        lic = str(raw.get("license", ""))
        status, note = classify_cc_license(lic)
        items.append(normalize_item(
            id=f"openverse:{raw.get('id')}", provider="openverse",
            title=strip_html(raw.get("title")) or "Untitled image",
            creator=strip_html(raw.get("creator")) or "Creator not supplied",
            creator_url=raw.get("creator_url"),
            license=lic.upper() + (f" {raw.get('license_version')}" if raw.get("license_version") else ""),
            license_url=raw.get("license_url"),
            rights_status=status, rights_note=note,
            source_url=raw.get("foreign_landing_url") or raw.get("detail_url"),
            direct_url=raw.get("url"), thumbnail_url=raw.get("thumbnail"),
            attribution=strip_html(raw.get("attribution")),
            width=raw.get("width"), height=raw.get("height"),
            provider_record=raw.get("provider"), tags=[t.get("name") for t in raw.get("tags", [])[:20]],
            description="", date_created=None,
        ))
    return items


def search_commons(query: str, limit: int) -> list[dict[str, Any]]:
    params = {
        "action": "query", "format": "json", "formatversion": "2",
        "generator": "search", "gsrnamespace": "6", "gsrlimit": str(min(max(limit, 1), 20)),
        "gsrsearch": f"filetype:bitmap {query}",
        "prop": "imageinfo", "iiprop": "url|extmetadata", "iiurlwidth": "2200",
        "iiextmetadatalanguage": "en",
    }
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    data = api_json(url)
    pages = data.get("query", {}).get("pages", [])
    items = []
    for page in pages:
        info = (page.get("imageinfo") or [{}])[0]
        meta = info.get("extmetadata") or {}
        def field(name: str) -> str:
            return strip_html((meta.get(name) or {}).get("value"))
        lic = field("LicenseShortName") or field("UsageTerms")
        status, note = classify_cc_license(lic)
        description = field("ImageDescription")
        items.append(normalize_item(
            id=f"commons:{page.get('title')}", provider="commons",
            title=strip_html(page.get("title", "")).replace("File:", "") or "Untitled image",
            creator=field("Artist") or field("Credit") or "Creator not supplied",
            creator_url=None, license=lic or "Not stated", license_url=field("LicenseUrl") or info.get("descriptionurl"),
            rights_status=status, rights_note=note,
            source_url=info.get("descriptionurl"), direct_url=info.get("url"), thumbnail_url=info.get("thumburl") or info.get("url"),
            attribution=field("Credit") or field("Attribution"), width=info.get("width"), height=info.get("height"),
            description=description, date_created=field("DateTimeOriginal") or field("DateTime"),
            categories=page.get("categories", []),
        ))
    return items


def search_loc(query: str, limit: int) -> list[dict[str, Any]]:
    params = {"q": query, "fo": "json", "c": min(max(limit, 1), 20), "at": "results"}
    url = "https://www.loc.gov/photos/?" + urllib.parse.urlencode(params)
    data = api_json(url)
    items = []
    for raw in data.get("results", []):
        image_urls = raw.get("image_url") or []
        if isinstance(image_urls, str):
            image_urls = [image_urls]
        direct = None
        if image_urls:
            # Prefer the largest rendition in the ordered list.
            direct = image_urls[-1]
        if not direct:
            continue
        rights = " ".join(str(raw.get(k, "")) for k in ("rights", "rights_information", "rights_advisory", "rights_statement"))
        rights_low = rights.lower()
        if "no known restrictions on publication" in rights_low or "no known copyright restrictions" in rights_low or "public domain" in rights_low:
            status = "cleared"
            note = "Library of Congress rights statement indicates public domain/no known publication restrictions; retain the item page and re-check the statement."
        else:
            status = "review_required"
            note = "Library of Congress item needs individual rights review; do not use until its rights statement is confirmed."
        items.append(normalize_item(
            id=f"loc:{raw.get('id') or raw.get('item', raw.get('url', 'unknown'))}", provider="loc",
            title=strip_html(raw.get("title")) or "Untitled LOC item",
            creator=strip_html(raw.get("contributor") or raw.get("creator")) or "Creator not supplied",
            creator_url=None, license=strip_html(rights) or "No explicit rights statement supplied",
            license_url=raw.get("rights_url"), rights_status=status, rights_note=note,
            source_url=raw.get("url") or raw.get("id"), direct_url=direct,
            thumbnail_url=(image_urls[0] if image_urls else direct),
            attribution=strip_html(raw.get("contributor")) or "Library of Congress",
            width=None, height=None, description=strip_html(raw.get("description")),
            date_created=raw.get("date"), loc_id=raw.get("id"),
        ))
    return items


def search_nasa(query: str, limit: int) -> list[dict[str, Any]]:
    params = {"q": query, "media_type": "image", "page_size": min(max(limit, 1), 20)}
    url = "https://images-api.nasa.gov/search?" + urllib.parse.urlencode(params)
    data = api_json(url)
    items = []
    for raw in data.get("collection", {}).get("items", []):
        d = (raw.get("data") or [{}])[0]
        links = raw.get("links") or []
        thumb = next((x.get("href") for x in links if x.get("rel") == "preview"), None)
        nasa_id = d.get("nasa_id")
        if not nasa_id:
            continue
        items.append(normalize_item(
            id=f"nasa:{nasa_id}", provider="nasa", title=strip_html(d.get("title")) or "Untitled NASA image",
            creator=strip_html(d.get("photographer") or d.get("secondary_creator") or d.get("center")) or "NASA / creator not supplied",
            creator_url=None, license="NASA media policy; item-specific third-party rights must be checked",
            license_url="https://www.nasa.gov/nasa-brand-center/images-and-media/",
            rights_status="review_required",
            rights_note="NASA imagery is generally usable for factual/informational work, but some records contain third-party copyrighted material. Inspect the item credit and NASA media guidance before publication.",
            source_url=f"https://images.nasa.gov/details/{nasa_id}", direct_url=None, thumbnail_url=thumb,
            attribution=strip_html(d.get("photographer") or d.get("center") or "NASA"), width=None, height=None,
            description=strip_html(d.get("description")), date_created=d.get("date_created"), nasa_id=nasa_id,
            center=d.get("center"), keywords=d.get("keywords", []),
        ))
    return items


SEARCHERS = {"openverse": search_openverse, "commons": search_commons, "loc": search_loc, "nasa": search_nasa}


def search_provider(provider: str, query: str, limit: int) -> list[dict[str, Any]]:
    if provider not in SEARCHERS:
        raise ValueError(f"Unknown provider: {provider}")
    return SEARCHERS[provider](query, limit)


def fetch_nasa_original(item: dict[str, Any]) -> str:
    nasa_id = item.get("nasa_id") or item.get("id", "").split(":", 1)[-1]
    url = "https://images-api.nasa.gov/asset/" + urllib.parse.quote(nasa_id, safe="")
    data = api_json(url)
    raw_entries = data if isinstance(data, list) else data.get("collection", {}).get("items", data.get("items", []))
    candidates = []
    for entry in raw_entries:
        candidate = entry if isinstance(entry, str) else entry.get("href") if isinstance(entry, dict) else None
        if candidate and re.search(r"\.(jpg|jpeg|png|tif|tiff)(?:\?|$)", candidate, re.I):
            candidates.append(candidate)
    if not candidates:
        raise RuntimeError(f"NASA asset manifest did not contain a downloadable still for {nasa_id}")
    # NASA manifests normally expose original/large versions; avoid small thumbnails.
    candidates.sort(key=lambda x: ("~orig" in x.lower(), "~large" in x.lower(), "~medium" in x.lower()))
    return candidates[-1]


def read_url(url: str, max_bytes: int, accept: str = "image/*") -> tuple[bytes, str, str]:
    if not url or not url.startswith("https://"):
        raise RuntimeError("Only HTTPS media URLs are accepted")
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": accept})
    with urllib.request.urlopen(req, timeout=45) as response:
        final_url = response.geturl()
        if not final_url.startswith("https://"):
            raise RuntimeError("Download redirected to a non-HTTPS URL")
        data = response.read(max_bytes + 1)
        ctype = response.headers.get("Content-Type", "").split(";", 1)[0].lower()
    if len(data) > max_bytes:
        raise RuntimeError(f"File exceeds size limit ({max_bytes // (1024 * 1024)} MB)")
    if not ctype.startswith("image/") and ctype not in {"application/octet-stream", "binary/octet-stream"}:
        raise RuntimeError(f"Expected an image but server returned {ctype or 'unknown content type'}")
    return data, ctype, final_url


def image_extension(data: bytes, content_type: str, url: str) -> str:
    signatures = [
        (b"\xff\xd8\xff", ".jpg"), (b"\x89PNG\r\n\x1a\n", ".png"),
        (b"RIFF", ".webp"), (b"II*\x00", ".tif"), (b"MM\x00*", ".tif"),
    ]
    for sig, ext in signatures:
        if data.startswith(sig):
            if ext == ".webp" and data[8:12] != b"WEBP":
                continue
            return ext
    ext = mimetypes.guess_extension(content_type) or Path(urllib.parse.urlparse(url).path).suffix.lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp", ".tif", ".tiff"}:
        raise RuntimeError("Could not determine a supported image format from the file signature")
    return ".jpg" if ext == ".jpeg" else ext


def validate_image(path: Path) -> tuple[int | None, int | None]:
    try:
        from PIL import Image
    except ImportError:
        return None, None
    with Image.open(path) as image:
        image.verify()
    with Image.open(path) as image:
        width, height = image.size
        if width < 320 or height < 200:
            raise RuntimeError(f"Image is too small for documentary use ({width}×{height})")
        if width * height > 100_000_000:
            raise RuntimeError("Image exceeds the 100 megapixel safety limit")
        return width, height


def download_item(item: dict[str, Any], output_root: Path, scene_id: str,
                  rights_reviewed: bool = False, rights_note: str = "") -> dict[str, Any]:
    status = item.get("rights_status", "review_required")
    if status == "not_approved":
        raise RuntimeError(f"Asset rejected by rights filter: {item.get('rights_note', '')}")
    if status not in {"cleared", "cleared_with_attribution"} and not (rights_reviewed and rights_note.strip()):
        raise RuntimeError("Rights review required. Confirm the original item page, then add rights_reviewed_by_user=true and a non-empty rights_note to the approval record.")
    direct_url = item.get("direct_url")
    if item.get("provider") == "nasa" and not direct_url:
        direct_url = fetch_nasa_original(item)
    if not direct_url:
        raise RuntimeError("No direct image URL was supplied by the provider")
    data, ctype, final_url = read_url(direct_url, MAX_DOWNLOAD_BYTES)
    ext = image_extension(data, ctype, final_url)
    scene = safe_slug(scene_id)
    file_id = safe_slug(str(item.get("id", "image").split(":", 1)[-1]), 48)
    title = safe_slug(item.get("title", "image"), 50)
    folder = output_root / scene
    folder.mkdir(parents=True, exist_ok=True)
    target = folder / f"{file_id}-{title}{ext}"
    target.write_bytes(data)
    try:
        width, height = validate_image(target)
    except Exception:
        target.unlink(missing_ok=True)
        raise
    sha = hashlib.sha256(data).hexdigest()
    sidecar = {
        **item,
        "scene_id": scene_id,
        "downloaded_at": utc_now(),
        "downloaded_file": target.name,
        "relative_path": target.relative_to(PROJECT_ROOT).as_posix() if target.is_relative_to(PROJECT_ROOT) else target.as_posix(),
        "download_url_final": final_url,
        "content_type": ctype,
        "file_size_bytes": len(data),
        "sha256": sha,
        "image_width": width or item.get("width"),
        "image_height": height or item.get("height"),
        "rights_reviewed_by_user": bool(rights_reviewed),
        "rights_review_note": rights_note,
        "publication_status": "cleared_for_production" if status.startswith("cleared") or rights_reviewed else "not_cleared",
    }
    sidecar_path = target.with_suffix(target.suffix + ".asset.json")
    sidecar_path.write_text(json.dumps(sidecar, ensure_ascii=False, indent=2), encoding="utf-8")
    return sidecar


def save_contact_sheet(items: list[dict[str, Any]], preview_dir: Path, out_file: Path) -> None:
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        print("[INFO] Install Pillow to create contact sheets: python -m pip install -r requirements-media.txt")
        return
    cards = []
    for index, item in enumerate(items, start=1):
        url = item.get("thumbnail_url") or item.get("direct_url")
        if not url:
            continue
        try:
            data, _, _ = read_url(url, MAX_PREVIEW_BYTES)
            preview_path = preview_dir / f"{index:02d}-{safe_slug(item.get('id','image'))}.img"
            preview_path.write_bytes(data)
            im = Image.open(preview_path).convert("RGB")
            im.thumbnail((320, 180))
            cards.append((item, im.copy()))
        except Exception as exc:
            item["preview_error"] = str(exc)
    if not cards:
        return
    width, thumb_h, caption_h, cols = 360, 205, 100, 3
    rows = (len(cards) + cols - 1) // cols
    sheet = Image.new("RGB", (width * cols, (thumb_h + caption_h) * rows), (18, 21, 27))
    draw = ImageDraw.Draw(sheet)
    for i, (item, im) in enumerate(cards):
        x, y = (i % cols) * width, (i // cols) * (thumb_h + caption_h)
        im.thumbnail((width - 16, thumb_h - 16))
        sheet.paste(im, (x + (width-im.width)//2, y + 8))
        label = f"{i+1}. {item.get('provider')} | {item.get('rights_status')}"
        title = item.get("title", "")[:46].encode("latin-1", "replace").decode("latin-1")
        lic = f"{item.get('license','')[:42]}".encode("latin-1", "replace").decode("latin-1")
        draw.text((x + 8, y + thumb_h), label, fill=(115, 190, 255))
        draw.text((x + 8, y + thumb_h + 20), title, fill=(245, 245, 245))
        draw.text((x + 8, y + thumb_h + 42), lic, fill=(190, 195, 205))
        draw.text((x + 8, y + thumb_h + 64), safe_slug(item.get("id", ""), 50), fill=(150, 155, 165))
    out_file.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_file, quality=88)


def command_search(args: argparse.Namespace) -> None:
    selected = PROVIDERS if args.provider == "all" else (args.provider,)
    all_items: list[dict[str, Any]] = []
    for provider in selected:
        try:
            results = search_provider(provider, args.query, args.limit)
            all_items.extend(results)
            print(f"[{provider}] {len(results)} candidate(s)")
        except Exception as exc:
            print(f"[WARN] {provider}: {exc}", file=sys.stderr)
    # Keep images likely to work for commercial documentary use at the top.
    rank = {"cleared": 0, "cleared_with_attribution": 1, "review_required": 2, "not_approved": 3}
    all_items.sort(key=lambda x: (rank.get(x.get("rights_status"), 9), x.get("provider", ""), x.get("title", "")))
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    preview_dir = out_dir / "previews"
    preview_dir.mkdir(exist_ok=True)
    manifest = {
        "query": args.query, "created_at": utc_now(), "providers": list(selected),
        "commercial_workflow": True,
        "rights_policy": "Conservative automatic filtering; verify exact source page before publication.",
        "results": all_items,
    }
    manifest_path = out_dir / "candidates.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    save_contact_sheet(all_items[:min(len(all_items), 18)], preview_dir, out_dir / "contact-sheet.jpg")
    print(f"\nSaved: {manifest_path}")
    if (out_dir / "contact-sheet.jpg").exists():
        print(f"Contact sheet: {out_dir / 'contact-sheet.jpg'}")
    print("\nCandidates:")
    for item in all_items:
        print(f"- {item['id']} | {item['rights_status']} | {item.get('title','')[:72]} | {item.get('license','')}")
    print("\nDownload only selected IDs after checking the source page and the contact sheet.")


def command_search_plan(args: argparse.Namespace) -> None:
    plan_path = Path(args.plan).resolve()
    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    requests = plan.get("requests", plan if isinstance(plan, list) else [])
    base = Path(args.out).resolve()
    base.mkdir(parents=True, exist_ok=True)
    index = []
    for request in requests:
        scene_id = str(request.get("scene_id", "scene-unknown"))
        query = str(request.get("query", "")).strip()
        if not query:
            print(f"[SKIP] {scene_id}: missing query")
            continue
        providers = request.get("preferred_sources") or list(PROVIDERS)
        providers = [p for p in providers if p in PROVIDERS]
        folder = base / "search" / safe_slug(scene_id)
        folder.mkdir(parents=True, exist_ok=True)
        results = []
        for provider in providers:
            try:
                found = search_provider(provider, query, int(request.get("max_results_per_source", 5)))
                for item in found:
                    item["scene_id"] = scene_id
                    item["visual_role"] = request.get("visual_role", "documentary_photo")
                    item["narrative_reason"] = request.get("reason", "")
                results.extend(found)
                print(f"[{scene_id}][{provider}] {len(found)} candidate(s)")
            except Exception as exc:
                print(f"[WARN][{scene_id}][{provider}] {exc}", file=sys.stderr)
        results.sort(key=lambda x: ({"cleared": 0, "cleared_with_attribution": 1, "review_required": 2, "not_approved": 3}.get(x.get("rights_status"), 9), x.get("provider", "")))
        data = {"scene_id": scene_id, "request": request, "created_at": utc_now(), "results": results}
        mf = folder / "candidates.json"
        mf.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        save_contact_sheet(results[:18], folder / "previews", folder / "contact-sheet.jpg")
        index.append({"scene_id": scene_id, "query": query, "candidate_count": len(results), "manifest": str(mf), "contact_sheet": str(folder / "contact-sheet.jpg")})
    index_path = base / "SEARCH-INDEX.json"
    index_path.write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nSearch plan completed: {index_path}")
    print("Review each contact sheet; do not automatically pick the first result.")


def command_download(args: argparse.Namespace) -> None:
    manifest_path = Path(args.manifest).resolve()
    payload = json.loads(manifest_path.read_text(encoding="utf-8"))
    items = payload.get("results", [])
    wanted = [args.id]
    found = next((x for x in items if x.get("id") in wanted), None)
    if not found:
        raise SystemExit(f"ID {args.id!r} was not found in {manifest_path}")
    result = download_item(found, Path(args.assets_dir).resolve(), args.scene_id,
                           rights_reviewed=args.rights_reviewed,
                           rights_note=args.rights_note)
    print(json.dumps(result, ensure_ascii=False, indent=2))


def command_download_approved(args: argparse.Namespace) -> None:
    approvals_path = Path(args.approvals).resolve()
    approvals = json.loads(approvals_path.read_text(encoding="utf-8"))
    if isinstance(approvals, dict):
        approvals = approvals.get("approved", [])
    root = Path(args.assets_dir).resolve()
    downloaded = []
    for row in approvals:
        if row.get("approved") is not True:
            continue
        manifest_path = Path(row["manifest"]).resolve()
        payload = json.loads(manifest_path.read_text(encoding="utf-8"))
        candidates = payload.get("results", [])
        item = next((x for x in candidates if x.get("id") == row.get("id")), None)
        if item is None:
            raise RuntimeError(f"Approved ID {row.get('id')} not found in {manifest_path}")
        scene_id = row.get("scene_id") or item.get("scene_id") or "scene-unknown"
        result = download_item(item, root, scene_id,
                               rights_reviewed=bool(row.get("rights_reviewed_by_user")),
                               rights_note=str(row.get("rights_note", "")))
        downloaded.append(result)
        print(f"[OK] {scene_id}: {result['relative_path']}")
    if not downloaded:
        print("No approved images were downloaded. Set approved=true for selected items.")
        return
    register = root / "ASSET-REGISTER.json"
    previous = []
    if register.exists():
        try: previous = json.loads(register.read_text(encoding="utf-8"))
        except Exception: previous = []
    by_hash = {x.get("sha256"): x for x in previous if x.get("sha256")}
    for item in downloaded: by_hash[item["sha256"]] = item
    all_items = list(by_hash.values())
    register.write_text(json.dumps(all_items, ensure_ascii=False, indent=2), encoding="utf-8")
    credits = root / "CREDITS.md"
    lines = ["# Image and visual asset credits", "", "Verify each exact item page and its current terms before release.", ""]
    for item in all_items:
        lines.extend([
            f"## {item.get('title','Untitled')} — {item.get('scene_id','scene')}",
            f"- Creator: {item.get('creator','Not supplied')}",
            f"- Source: {item.get('source_url','Not supplied')}",
            f"- Licence / rights: {item.get('license','Not supplied')}",
            f"- Licence URL: {item.get('license_url') or 'Not supplied'}",
            f"- Status: {item.get('publication_status','not_cleared')}",
            f"- File: `{item.get('relative_path','')}`", "",
        ])
    credits.write_text("\n".join(lines), encoding="utf-8")
    print(f"\nSaved register: {register}\nSaved credits: {credits}")


def command_prepare(args: argparse.Namespace) -> None:
    try:
        from PIL import Image, ImageOps
    except ImportError as exc:
        raise SystemExit("Pillow is required. Run: python -m pip install -r requirements-media.txt") from exc
    source = Path(args.input).resolve()
    output = Path(args.out).resolve()
    output.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as im:
        im = ImageOps.exif_transpose(im).convert("RGB")
        # Exact 16:9 crop for scene backgrounds; keep original separately untouched.
        cover = ImageOps.fit(im, (1920, 1080), method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
        cover.save(output / "frame-1920x1080.jpg", quality=94, optimize=True)
        contain = Image.new("RGB", (1920, 1080), (7, 10, 16))
        fit = ImageOps.contain(im, (1920, 1080), method=Image.Resampling.LANCZOS)
        contain.paste(fit, ((1920-fit.width)//2, (1080-fit.height)//2))
        contain.save(output / "fit-1920x1080.jpg", quality=94, optimize=True)
    if args.remove_background:
        try:
            from rembg import remove
            with Image.open(source) as im:
                cutout = remove(im.convert("RGBA"))
                cutout.save(output / "cutout.png")
        except ImportError as exc:
            raise SystemExit("Optional background removal is not installed. Run: pip install rembg[cpu]") from exc
    print(f"Prepared image variants in {output}")


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Find and download documentary images with licence metadata.")
    sub = parser.add_subparsers(dest="command", required=True)
    search = sub.add_parser("search", help="Search open image archives and build a contact sheet")
    search.add_argument("--query", required=True)
    search.add_argument("--provider", choices=[*PROVIDERS, "all"], default="all")
    search.add_argument("--limit", type=int, default=8)
    search.add_argument("--out", required=True)
    search.set_defaults(func=command_search)
    plan = sub.add_parser("search-plan", help="Search every image request in ASSET-REQUESTS.json")
    plan.add_argument("--plan", required=True)
    plan.add_argument("--out", required=True)
    plan.set_defaults(func=command_search_plan)
    download = sub.add_parser("download", help="Download one reviewed candidate by ID")
    download.add_argument("--manifest", required=True)
    download.add_argument("--id", required=True)
    download.add_argument("--scene-id", required=True)
    download.add_argument("--assets-dir", default="assets/images")
    download.add_argument("--rights-reviewed", action="store_true")
    download.add_argument("--rights-note", default="")
    download.set_defaults(func=command_download)
    approved = sub.add_parser("download-approved", help="Download only items listed in an approved-assets.json file")
    approved.add_argument("--approvals", required=True)
    approved.add_argument("--assets-dir", required=True)
    approved.set_defaults(func=command_download_approved)
    prep = sub.add_parser("prepare", help="Create 1080p still variants and optional transparent cutout")
    prep.add_argument("--input", required=True)
    prep.add_argument("--out", required=True)
    prep.add_argument("--remove-background", action="store_true")
    prep.set_defaults(func=command_prepare)
    return parser


def main() -> int:
    args = build_parser().parse_args()
    try:
        args.func(args)
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError, RuntimeError, ValueError, KeyError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
