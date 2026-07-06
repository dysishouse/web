#!/usr/bin/env python3
"""Scan images/about and write data/about-images.json for the about page carousel."""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ABOUT_DIR = ROOT / 'images' / 'about'
OUT_FILE = ROOT / 'data' / 'about-images.json'
EXTS = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}


def main():
    if not ABOUT_DIR.is_dir():
        ABOUT_DIR.mkdir(parents=True, exist_ok=True)

    images = sorted(
        f.name for f in ABOUT_DIR.iterdir()
        if f.is_file() and f.suffix.lower() in EXTS
    )

    OUT_FILE.parent.mkdir(exist_ok=True)
    OUT_FILE.write_text(json.dumps(images, indent=2) + '\n')
    print(f'Wrote {len(images)} image(s) to {OUT_FILE.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
