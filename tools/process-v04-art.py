#!/usr/bin/env python3
"""Turn ChatGPT's v0.4 source art (art-source/v04) into runtime WebP files (src/v04/art).
Characters -> 384 px, battle backgrounds -> 960x640, building backgrounds -> 640x960,
icon sheets sliced on their 256 px grid (empty cells skipped). Run: python3 -I tools/process-v04-art.py"""
from pathlib import Path
from PIL import Image
root = Path(__file__).resolve().parent.parent
src, out = root / 'art-source' / 'v04', root / 'src' / 'v04' / 'art'
def save(im, path, size):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.resize(size, Image.LANCZOS).save(path, 'WEBP', quality=86, method=6)
count = 0
for group in ('monsters', 'adventurers'):
    for f in sorted((src / group).glob('*.webp')):
        save(Image.open(f).convert('RGBA'), out / group / f.name, (384, 384)); count += 1
for f in sorted((src / 'backgrounds').glob('*.webp')):
    im = Image.open(f).convert('RGB')
    save(im, out / 'backgrounds' / f.name, (960, 640) if im.width > im.height else (640, 960)); count += 1
for f in sorted((src / 'icons').glob('*.webp')):
    sheet = Image.open(f).convert('RGBA'); cols, rows = sheet.width // 256, sheet.height // 256
    for cell in range(cols * rows):
        x, y = (cell % cols) * 256, (cell // cols) * 256
        tile = sheet.crop((x, y, x + 256, y + 256))
        if tile.getchannel('A').getbbox() is None: continue  # empty cell
        save(tile, out / 'icons' / f'{f.stem}-{cell}.webp', (128, 128)); count += 1
print(f'wrote {count} runtime images to {out.relative_to(root)}')
