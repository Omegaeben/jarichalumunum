"""Run after changing a photo, the page, the styles or the script:

    pip install Pillow
    python3 tools/build.py

Turns every photo in photos/ into small WebP copies in assets/img/, then stamps
a new version so returning visitors get the update.
"""
import re
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/img"


def sizes(name):
    """(width, quality) pairs. Hero photos sit behind a dark tint, so they can be compressed harder."""
    if name.startswith("hero-"):
        return [(480, 24)] if name.endswith("-phone") else [(800, 42), (1200, 42), (1600, 42)]
    return [(320, 60), (480, 60), (640, 60), (800, 64)]


# Busy photos (bricks, leaves) come out heavy, so squeeze them until they fit. Bytes per width; hero photos are left alone.
LIMIT = {320: 15_000, 480: 28_000, 640: 44_000, 800: 68_000}


def convert(path):
    photo = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    for width, quality in sizes(path.stem):
        w = min(width, photo.width)
        small = photo.resize((w, round(photo.height * w / photo.width)), Image.LANCZOS)
        file = OUT / f"{path.stem}-{width}.webp"
        small.save(file, quality=quality, method=6)
        while not path.stem.startswith("hero-") and quality > 44 and file.stat().st_size > LIMIT[width]:
            quality -= 4
            small.save(file, quality=quality, method=6)


def stamp(name, pattern, new):
    file = ROOT / name
    text, count = re.subn(pattern, new, file.read_text("utf-8"))
    assert count, f"version not found in {name}"
    file.write_text(text, "utf-8")


OUT.mkdir(exist_ok=True)
with ThreadPoolExecutor() as pool:
    list(pool.map(convert, sorted((ROOT / "photos").glob("*.jpg"))))
version = time.strftime("%Y%m%d%H%M%S")
stamp("index.html", r'(style\.css|main\.js)(\?v=\d+)?"', rf'\1?v={version}"')
stamp("sw.js", r'const VERSION = "\d*"', f'const VERSION = "{version}"')
print("Built version", version)
