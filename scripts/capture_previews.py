import argparse
import io
import json
import re
from pathlib import Path
from urllib.parse import urlparse

from PIL import Image
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeout

ROOT = Path(__file__).resolve().parent.parent
WORKS_PATH = ROOT / "data" / "works.json"
OUT_DIR = ROOT / "site" / "previews"
VIEWPORT = {"width": 1280, "height": 800}
MAX_BYTES = 120 * 1024

SKIP_HOSTS = ("github.com", "gist.github.com", "gitlab.com", "npmjs.com")

LAYER_PRIORITY = {
    "site_template": 0,
    "source_library": 1,
    "spec_tool": 2,
}


def load_works(path: Path):
    data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(data, list):
        return data, data, None
    for key in ("works", "items", "entries"):
        if isinstance(data.get(key), list):
            return data, data[key], key
    raise ValueError("Unsupported works.json structure")


def prioritize_items(items: list[dict]) -> list[dict]:
    """Capture Layer 1 (site_template) entries first, preserving relative order."""
    return sorted(
        items,
        key=lambda item: LAYER_PRIORITY.get(str(item.get("layer", "")), 9),
    )


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9_-]+", "-", text.lower()).strip("-") or "site"


def save_compressed_webp(png_bytes: bytes, dest: Path, max_bytes: int = MAX_BYTES):
    img = Image.open(io.BytesIO(png_bytes)).convert("RGB")
    quality = 82
    while quality >= 46:
        buf = io.BytesIO()
        img.save(buf, format="WEBP", quality=quality, method=6)
        raw = buf.getvalue()
        if len(raw) <= max_bytes or quality <= 46:
            dest.write_bytes(raw)
            return len(raw), quality
        quality -= 8


def should_skip(url: str, include_repos: bool) -> bool:
    if not url or not url.startswith(("http://", "https://")):
        return True
    host = (urlparse(url).hostname or "").lower()
    if not include_repos and any(host == h or host.endswith("." + h) for h in SKIP_HOSTS):
        return True
    return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--overwrite", action="store_true")
    parser.add_argument("--write-json", action="store_true")
    parser.add_argument("--include-repos", action="store_true")
    parser.add_argument("--limit", type=int, default=0)
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    root_data, items, _ = load_works(WORKS_PATH)
    ordered_items = prioritize_items(items)

    captured, skipped, failed = 0, 0, 0
    processed = 0

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport=VIEWPORT,
            device_scale_factor=1,
            ignore_https_errors=True,
            user_agent=(
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
            ),
        )
        page = context.new_page()

        for item in ordered_items:
            if args.limit and processed >= args.limit:
                break
            url = item.get("url") or item.get("link") or ""
            item_id = slugify(str(item.get("id") or item.get("name") or item.get("title") or url))
            dest = OUT_DIR / f"{item_id}.webp"

            if should_skip(url, args.include_repos):
                skipped += 1
                continue
            if dest.exists() and not args.overwrite:
                if args.write_json:
                    item["preview_image"] = f"previews/{item_id}.webp"
                skipped += 1
                continue

            processed += 1
            layer_tag = item.get("layer") or "legacy"
            print(f"[capture:{layer_tag}] {item_id} -> {url}")
            try:
                try:
                    page.goto(url, wait_until="networkidle", timeout=18000)
                except PlaywrightTimeout:
                    page.goto(url, wait_until="domcontentloaded", timeout=18000)
                page.wait_for_timeout(1200)
                png = page.screenshot(type="png", full_page=False)
                size, q = save_compressed_webp(png, dest)
                if args.write_json:
                    item["preview_image"] = f"previews/{item_id}.webp"
                print(f"  ok: {dest.name} ({size // 1024} KB, q={q})")
                captured += 1
            except Exception as exc:
                print(f"  skip/fail: {exc}")
                failed += 1

        browser.close()

    if args.write_json:
        WORKS_PATH.write_text(
            json.dumps(root_data, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    print(f"\nDone: captured={captured}, skipped={skipped}, failed={failed}")


if __name__ == "__main__":
    main()
