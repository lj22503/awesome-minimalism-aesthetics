#!/usr/bin/env python3
"""Validate data/works.json against schema rules and build site/data.js.

Zero external dependencies — pure Python 3 stdlib only.
Usage:
    python3 scripts/build_site.py
    python3 scripts/build_site.py --check-only
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT / "data" / "works.json"
SCHEMA_PATH = ROOT / "schema" / "works.schema.json"
DESIGN_MD_DIR = ROOT / "design-md"
PREVIEWS_DIR = ROOT / "site" / "previews"
OUT_JS_PATH = ROOT / "site" / "data.js"
README_PATH = ROOT / "README.md"

HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")
ID_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
URL_RE = re.compile(r"^https?://\S+$")

REGIONS = {"Global", "Europe", "Japan", "China", "North America"}
CATEGORIES = {
    "Web Showcase",
    "Typography",
    "Editorial & Print",
    "Product & Industrial",
    "Chinese & Eastern",
    "Architecture & Space",
    "CSS Base",
    "Design System",
}
STYLES = {
    "Swiss Grid",
    "Japanese Ma",
    "Dieter Rams",
    "Editorial Print",
    "Brutalist Minimal",
    "Mono-Type",
    "Eastern Ink",
    "Classless Web",
}
TONES = {"light", "dark", "warm", "both"}
LAYERS = {"site_template", "source_library", "spec_tool"}
SCENE_GROUPS = {"写作与阅读", "个人 IP 与作品集", "产品与工具", "建筑与品牌器物"}
SLOT_IDS = {"hero", "bio", "proof", "essays", "timeline", "projects", "contact"}
SLOT_DENSITIES = {"sparse", "balanced", "compact"}
SLOT_DATA_KEYS = {"soul", "framework", "skills", "work", "timeline", "resources", "form", "contact", "name"}
SLOT_REQUIRED_KEYS = {"id", "variant", "density", "required", "dataKeys"}
REQUIRED_KEYS = {
    "id",
    "name",
    "url",
    "region",
    "category",
    "style",
    "tone",
    "palette",
    "fonts",
    "subtraction",
    "whyItWorks",
    "prompt",
    "tags",
}
OPTIONAL_KEYS = {
    "designMdPath",
    "layer",
    "subcategory",
    "writing_ref",
    "structure",
    "subtracted",
    "hook",
    "sceneGroup",
    "sceneTags",
    "slots",
}
PALETTE_KEYS = {"bg", "surface", "ink", "muted", "accent"}
FONT_KEYS = {"display", "body", "mono"}


def validate_works(works: list[dict]) -> list[str]:
    errors: list[str] = []
    if not isinstance(works, list) or not works:
        return ["data/works.json must be a non-empty JSON array."]

    seen_ids: set[str] = set()
    for idx, item in enumerate(works):
        prefix = f"[{idx}]"
        if not isinstance(item, dict):
            errors.append(f"{prefix} Entry must be an object.")
            continue

        item_id = item.get("id", "<missing>")
        prefix = f"[{idx}:{item_id}]"

        missing = REQUIRED_KEYS - item.keys()
        if missing:
            errors.append(f"{prefix} Missing keys: {sorted(missing)}")

        extra = item.keys() - REQUIRED_KEYS - OPTIONAL_KEYS
        if extra:
            errors.append(f"{prefix} Unexpected keys: {sorted(extra)}")

        if not isinstance(item.get("id"), str) or not ID_RE.match(item["id"]):
            errors.append(f"{prefix} Invalid id format.")
        elif item["id"] in seen_ids:
            errors.append(f"{prefix} Duplicate id: {item['id']}")
        else:
            seen_ids.add(item["id"])

        if not isinstance(item.get("url"), str) or not URL_RE.match(item["url"]):
            errors.append(f"{prefix} Invalid url: {item.get('url')!r}")

        if item.get("region") not in REGIONS:
            errors.append(f"{prefix} Invalid region: {item.get('region')!r}")

        if item.get("category") not in CATEGORIES:
            errors.append(f"{prefix} Invalid category: {item.get('category')!r}")

        if item.get("style") not in STYLES:
            errors.append(f"{prefix} Invalid style: {item.get('style')!r}")

        if item.get("tone") not in TONES:
            errors.append(f"{prefix} Invalid tone: {item.get('tone')!r}")

        if "layer" in item and item["layer"] not in LAYERS:
            errors.append(f"{prefix} Invalid layer: {item.get('layer')!r}")

        if "subcategory" in item and (not isinstance(item["subcategory"], str) or not item["subcategory"].strip()):
            errors.append(f"{prefix} Invalid subcategory: {item.get('subcategory')!r}")

        if "writing_ref" in item and not isinstance(item["writing_ref"], bool):
            errors.append(f"{prefix} writing_ref must be a boolean.")

        for text_key in ("structure", "subtracted", "hook"):
            if text_key in item and (not isinstance(item[text_key], str) or len(item[text_key].strip()) < 4):
                errors.append(f"{prefix} {text_key} must be a non-empty string (min 4 chars).")

        if "sceneGroup" in item and item["sceneGroup"] not in SCENE_GROUPS:
            errors.append(f"{prefix} Invalid sceneGroup: {item['sceneGroup']!r}")

        if "sceneTags" in item:
            st = item["sceneTags"]
            if not isinstance(st, list) or not st or not all(isinstance(t, str) and t.strip() for t in st):
                errors.append(f"{prefix} sceneTags must be a non-empty list of strings.")

        if "slots" in item:
            slots = item["slots"]
            if not isinstance(slots, list) or not slots:
                errors.append(f"{prefix} slots must be a non-empty list of objects.")
            else:
                for s_idx, slot in enumerate(slots):
                    sp = f"{prefix}.slots[{s_idx}]"
                    if not isinstance(slot, dict):
                        errors.append(f"{sp} Slot must be an object.")
                        continue
                    s_missing = SLOT_REQUIRED_KEYS - slot.keys()
                    s_extra = slot.keys() - SLOT_REQUIRED_KEYS
                    if s_missing:
                        errors.append(f"{sp} Missing keys: {sorted(s_missing)}")
                    if s_extra:
                        errors.append(f"{sp} Unexpected keys: {sorted(s_extra)}")
                    if slot.get("id") not in SLOT_IDS:
                        errors.append(f"{sp} Invalid slot id: {slot.get('id')!r}")
                    if not isinstance(slot.get("variant"), str) or not slot["variant"].strip():
                        errors.append(f"{sp} variant must be a non-empty string.")
                    if slot.get("density") not in SLOT_DENSITIES:
                        errors.append(f"{sp} Invalid density: {slot.get('density')!r}")
                    if not isinstance(slot.get("required"), bool):
                        errors.append(f"{sp} required must be a boolean.")
                    dks = slot.get("dataKeys")
                    if not isinstance(dks, list) or not dks or not all(isinstance(k, str) and k in SLOT_DATA_KEYS for k in dks):
                        errors.append(f"{sp} Invalid dataKeys: {dks!r}")

        palette = item.get("palette")
        if not isinstance(palette, dict) or set(palette.keys()) != PALETTE_KEYS:
            errors.append(f"{prefix} Palette must have exact keys {sorted(PALETTE_KEYS)}.")
        else:
            for k, v in palette.items():
                if not isinstance(v, str) or not HEX_RE.match(v):
                    errors.append(f"{prefix} Invalid hex color palette.{k}: {v!r}")

        fonts = item.get("fonts")
        if not isinstance(fonts, dict) or set(fonts.keys()) != FONT_KEYS:
            errors.append(f"{prefix} Fonts must have exact keys {sorted(FONT_KEYS)}.")
        else:
            for k, v in fonts.items():
                if not isinstance(v, str) or not v.strip():
                    errors.append(f"{prefix} Empty font value fonts.{k}.")

        tags = item.get("tags")
        if not isinstance(tags, list) or not tags or not all(isinstance(t, str) and t.strip() for t in tags):
            errors.append(f"{prefix} tags must be a non-empty list of strings.")

        md_path = item.get("designMdPath")
        if md_path is not None:
            target = ROOT / md_path
            if not target.is_file():
                errors.append(f"{prefix} Referenced designMdPath not found: {md_path}")

    return errors


def load_design_md_map() -> dict[str, str]:
    docs: dict[str, str] = {}
    if DESIGN_MD_DIR.is_dir():
        for path in sorted(DESIGN_MD_DIR.glob("*.md")):
            rel = f"design-md/{path.name}"
            docs[rel] = path.read_text(encoding="utf-8")
    return docs


def load_preview_image_map() -> dict[str, str]:
    previews: dict[str, str] = {}
    if PREVIEWS_DIR.is_dir():
        for path in sorted(PREVIEWS_DIR.glob("*.webp")):
            previews[path.stem] = f"previews/{path.name}"
    return previews


def inject_preview_images(works: list[dict], preview_map: dict[str, str]) -> tuple[list[dict], int]:
    enriched: list[dict] = []
    matched = 0
    for item in works:
        copy = dict(item)
        img_rel = preview_map.get(copy.get("id", ""))
        if img_rel:
            copy["preview_image"] = img_rel
            matched += 1
        enriched.append(copy)
    return enriched, matched


def count_layers(works: list[dict]) -> dict[str, int]:
    counts = {
        "site_template": 0,
        "source_library": 0,
        "spec_tool": 0,
        "writing_ref": 0,
    }
    for item in works:
        layer = item.get("layer")
        if layer in counts:
            counts[layer] += 1
        if item.get("writing_ref") is True:
            counts["writing_ref"] += 1
    return counts


def count_scene_groups(works: list[dict]) -> dict[str, int]:
    counts = {g: 0 for g in ("写作与阅读", "个人 IP 与作品集", "产品与工具", "建筑与品牌器物")}
    for item in works:
        g = item.get("sceneGroup")
        if g in counts:
            counts[g] += 1
    return counts


def update_readme_count_badge(count: int) -> bool:
    if not README_PATH.is_file():
        return False
    text = README_PATH.read_text(encoding="utf-8")
    updated = re.sub(
        r"(<!-- WORKS_COUNT_BADGE -->)(.*?)(<!-- /WORKS_COUNT_BADGE -->)",
        rf"\1![Works](https://img.shields.io/badge/works-{count}-111111?style=flat-square)\3",
        text,
        flags=re.DOTALL,
    )
    if updated != text:
        README_PATH.write_text(updated, encoding="utf-8")
        return True
    return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate works.json and build site/data.js")
    parser.add_argument("--check-only", action="store_true", help="Validate without writing files.")
    parser.add_argument("--update-badge", action="store_true", help="Update README works count badge.")
    args = parser.parse_args()

    if not DATA_PATH.is_file():
        print(f"ERROR: Missing {DATA_PATH}", file=sys.stderr)
        return 1

    # Ensure schema file itself is valid JSON
    if SCHEMA_PATH.is_file():
        json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))

    works = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    errors = validate_works(works)
    if errors:
        print("Validation failed:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    design_docs = load_design_md_map()
    preview_map = load_preview_image_map()
    enriched_works, preview_count = inject_preview_images(works, preview_map)
    layer_counts = count_layers(enriched_works)
    scene_group_counts = count_scene_groups(enriched_works)
    slot_blueprint_count = sum(1 for item in enriched_works if item.get("slots"))

    if args.check_only:
        print(
            f"OK: {len(works)} works validated "
            f"(site_template={layer_counts['site_template']}, "
            f"source_library={layer_counts['source_library']}, "
            f"spec_tool={layer_counts['spec_tool']}, "
            f"writing_ref={layer_counts['writing_ref']}), "
            f"{len(design_docs)} DESIGN.md files found, "
            f"{preview_count}/{len(preview_map)} preview screenshots matched."
        )
        return 0

    OUT_JS_PATH.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "generatedNote": "Auto-generated by scripts/build_site.py from data/works.json, design-md/*.md, and site/previews/*.webp.",
        "count": len(enriched_works),
        "previewCount": preview_count,
        "layerCounts": layer_counts,
        "sceneGroupCounts": scene_group_counts,
        "slotBlueprintCount": slot_blueprint_count,
        "works": enriched_works,
        "designDocs": design_docs,
    }
    js_content = (
        "// Auto-generated by scripts/build_site.py — do not edit manually.\n"
        f"window.AWESOME_MINIMALISM_DATA = {json.dumps(payload, ensure_ascii=False, indent=2)};\n"
    )
    OUT_JS_PATH.write_text(js_content, encoding="utf-8")

    badge_msg = ""
    if args.update_badge and update_readme_count_badge(len(enriched_works)):
        badge_msg = " (README badge updated)"

    print(
        f"Built {OUT_JS_PATH.relative_to(ROOT)} with {len(enriched_works)} works, "
        f"{preview_count} real preview screenshots, and {len(design_docs)} DESIGN.md guides{badge_msg}."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
