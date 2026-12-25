#!/usr/bin/env python3
"""Validate the Doc 52 pilot atlases and rebuild their comparison sheet."""

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parent
RUNTIME = ROOT.parents[1] / 'src/v04/art/v05'
CELL = 256
MARGIN = 12
HEROES = ('knight_a_01', 'cleric_b_06', 'ranger_a_07')
MONSTERS = ('goblin_grunt_a_01', 'archdemon_vp_01', 'slime_intern_a_01')
CHAMPION = 'champion_paladin'
TREATMENTS = ('pa', 'pb')
POSES = ('idle', 'action')
HERO_SHEET = 'heroes_pilot.webp'
CHAMPION_SHEET = 'champion_pilot.webp'
CREAM = '#F8F1E3'


def entry(file, look, treatment, pose, cell, columns):
    asset_id = f'{treatment}_{look}' if pose == 'bust' else f'{treatment}_{look}_{pose}'
    return {
        'id': asset_id, 'file': file, 'treatment': treatment, 'look': look, 'pose': pose,
        'cell': cell, 'x': cell % columns * CELL, 'y': cell // columns * CELL,
        'width': CELL, 'height': CELL,
    }


def expected_manifest():
    heroes = [
        entry(HERO_SHEET, look, treatment, pose, row * 4 + column * 2 + frame, 4)
        for row, look in enumerate(HEROES)
        for column, treatment in enumerate(TREATMENTS)
        for frame, pose in enumerate(POSES)
    ]
    busts = [
        entry(CHAMPION_SHEET, CHAMPION, treatment, 'bust', cell, 2)
        for cell, treatment in enumerate(TREATMENTS)
    ]
    return {
        'schemaVersion': 1, 'library': 'character-pilot', 'facing': 'left',
        'baselineY': 225, 'frameWidth': CELL, 'frameHeight': CELL,
        'references': {'monsters': list(MONSTERS), 'heroes': list(HEROES), 'champion': CHAMPION},
        'entries': heroes + busts,
    }


def load_sheet(file, size):
    path = ROOT / file
    with Image.open(path) as image:
        assert image.format == 'WEBP' and image.mode == 'RGBA' and image.size == size, (
            file, image.format, image.mode, image.size,
        )
        assert not image.is_animated, (file, 'expected one atlas image')
        sheet = image.copy()
    data = path.read_bytes()
    offset = 12  # RIFF size and WEBP signature precede the first chunk.
    while offset + 8 <= len(data):
        kind = data[offset:offset + 4]
        if kind in (b'VP8 ', b'VP8L'):
            assert kind == b'VP8L', (file, 'expected lossless WebP')
            return sheet
        size = int.from_bytes(data[offset + 4:offset + 8], 'little')
        offset += 8 + size + size % 2
    raise AssertionError(f'{file}: missing image payload')


def cell_statistics(cell, asset_id, pose):
    alpha = cell.getchannel('A')
    bounds = alpha.getbbox()
    assert bounds is not None, (asset_id, 'empty cell')
    x0, y0, x1, y1 = bounds
    assert min(x0, y0, CELL - x1, CELL - y1) >= MARGIN, (asset_id, 'transparent margins', bounds)

    mask = np.asarray(alpha) > 128
    opaque_rows = np.flatnonzero(mask.any(axis=1))
    assert opaque_rows.size > 0, (asset_id, 'no pixels with alpha > 128')
    baseline = int(opaque_rows[-1])
    height = y1 - y0
    baseline_range, height_range = ((230, 242), (184, 205)) if pose == 'bust' else ((221, 229), (184, 195))
    assert baseline_range[0] <= baseline <= baseline_range[1], (asset_id, 'baseline', baseline)
    assert height_range[0] <= height <= height_range[1], (asset_id, 'height', height)

    inner = Image.fromarray(mask.astype('uint8') * 255).filter(ImageFilter.MinFilter(7))
    ring = mask & (np.asarray(inner) == 0)
    rgb = np.asarray(cell)[..., :3].astype('float32')
    maximum, minimum = rgb.max(axis=2), rgb.min(axis=2)
    saturation = (maximum - minimum) / np.maximum(maximum, 1)
    near_white = (maximum > 215) & (saturation < 0.14)
    edge_share = float(near_white[ring].mean())
    assert edge_share < 0.5, (asset_id, 'near-white 3 px rim', edge_share)

    hue = np.asarray(cell.convert('RGB').convert('HSV'))[..., 0].astype('float32') * 360 / 255
    gold = (hue >= 30) & (hue <= 56) & (saturation > 0.45) & (maximum > 255 * 0.6)
    saturated = mask & (saturation > 0.25)
    cool_colors = (hue >= 65) & (hue < 250)
    return {
        'height': height, 'baseline': baseline,
        'edge': edge_share, 'gold': float(gold[mask].mean()),
        'cool': float(cool_colors[saturated].mean()) if saturated.any() else 0.0,
    }


def runtime_idle(folder, look):
    path = RUNTIME / folder / f'{look}.webp'
    with Image.open(path) as image:
        height = image.height
        assert image.width == height * (1 if folder == 'portraits' else 2), (path, image.size)
        return image.convert('RGBA').crop((0, 0, height, height)).resize((CELL, CELL), Image.Resampling.LANCZOS)


def outlined(cell):
    behind = Image.new('RGBA', cell.size, '#FFFAF0')
    behind.putalpha(cell.getchannel('A').filter(ImageFilter.MaxFilter(19)))
    return Image.alpha_composite(behind, cell)


def write_comparison(cells):
    rows = [
        [runtime_idle('monsters', look) for look in MONSTERS],
        [runtime_idle('characters', look) for look in HEROES],
        [outlined(cells[f'pa_{look}_idle']) for look in HEROES],
        [outlined(cells[f'pb_{look}_idle']) for look in HEROES],
        [runtime_idle('portraits', CHAMPION)] + [outlined(cells[f'{treatment}_{CHAMPION}']) for treatment in TREATMENTS],
    ]
    row_height = 284
    sheet = Image.new('RGBA', (1600, row_height * len(rows)), CREAM)
    rules = ImageDraw.Draw(sheet)
    for row, sprites in enumerate(rows):
        if row:
            y = row * row_height
            rules.line((64, y, 1536, y), fill='#D7C6AD', width=2)
        for center, sprite in zip((320, 800, 1280), sprites):
            sheet.alpha_composite(sprite, (center - CELL // 2, row * row_height + (row_height - CELL) // 2))
    sheet.convert('RGB').save(ROOT / 'compare.webp', quality=82, method=6)


def main():
    actual = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    assert actual == expected_manifest(), 'manifest differs from Doc 52'
    sheets = {
        HERO_SHEET: load_sheet(HERO_SHEET, (4 * CELL, 3 * CELL)),
        CHAMPION_SHEET: load_sheet(CHAMPION_SHEET, (2 * CELL, CELL)),
    }
    cells, stats = {}, {}
    for spec in actual['entries']:
        asset_id, x, y = spec['id'], spec['x'], spec['y']
        cell = sheets[spec['file']].crop((x, y, x + CELL, y + CELL))
        cells[asset_id] = cell
        stats[asset_id] = cell_statistics(cell, asset_id, spec['pose'])
    for treatment in TREATMENTS:
        for hero in HEROES:
            heights = [stats[f'{treatment}_{hero}_{pose}']['height'] for pose in POSES]
            assert max(heights) <= min(heights) * 1.06, (treatment, hero, 'pose height', heights)
    write_comparison(cells)
    for asset_id, values in stats.items():
        cool = f", green/teal/blue {values['cool']:.1%} of saturated pixels" if asset_id.startswith('pa_') else ''
        print(f"{asset_id}: height {values['height']}, baseline {values['baseline']}, "
              f"near-white rim {values['edge']:.1%}, gold {values['gold']:.1%}{cool}", file=sys.stderr)
    print('PASS: 2 lossless RGBA atlases, 14 pilot IDs, 12 hero poses, 2 champion busts, and compare.webp.')


if __name__ == '__main__':
    main()
