#!/usr/bin/env python3
"""Validate the battle-scene library from Doc 56 and render contact sheets."""

import argparse
from itertools import combinations
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageStat


ROOT = Path(__file__).resolve().parent
WIDTH, HEIGHT = 1536, 1024
NEW_DUNGEONS = ('parking', 'callcentre', 'servers', 'hr', 'marketing', 'legal', 'executive')
BIOMES = ('basement', 'crypt', 'vault', 'sewer', 'foundry', 'tower', 'postal', 'kitchen') + NEW_DUNGEONS
KINDS = ('battle', 'boss_mini', 'boss_mid', 'boss_final')
CAMERAS = ('straight', 'straight', 'three_quarter', 'deep')
SIZE = WIDTH, HEIGHT
THUMBNAIL = 64, 43
FLOOR_LIMIT = .05
HORIZON_TOLERANCE = 24
THUMBNAIL_DIFFERENCE = 20
PAGE = '#F8F1E3'
INK = '#23304B'


def floor_density(image, y):
    """Share of strong luminance edges in the open central floor band."""
    luminance = np.asarray(image.convert('L'), dtype=np.int16)
    floor = luminance[y + 16:, WIDTH // 10:WIDTH - WIDTH // 10]
    shared = floor[:-1, :-1]
    delta = np.abs(floor[:-1, 1:] - shared) + np.abs(floor[1:, :-1] - shared)
    return float(np.mean(delta > 24))


def horizon_scores(image):
    """Mean vertical edge strength centered on each 25-row neighborhood."""
    luminance = np.asarray(image.convert('L').filter(ImageFilter.GaussianBlur(3)), dtype=np.int16)
    rows = np.abs(np.diff(luminance, axis=0)).mean(axis=1)
    return np.convolve(rows, np.full(25, 1 / 25), mode='same')


def dominant_horizon(image):
    return 560 + int(np.argmax(horizon_scores(image)[560:721]))


def thumbnail_difference(first, second):
    difference = ImageChops.difference(first, second)
    return sum(ImageStat.Stat(difference).mean) / 3


DEDICATED_V1_LEGACY = {
    ('basement', 'battle'),
    ('basement', 'boss_final'),
    ('basement', 'boss_mid'),
    ('basement', 'boss_mini'),
    ('crypt', 'battle'),
    ('crypt', 'boss_final'),
    ('crypt', 'boss_mid'),
    ('crypt', 'boss_mini'),
    ('foundry', 'battle'),
    ('foundry', 'boss_final'),
    ('foundry', 'boss_mid'),
    ('foundry', 'boss_mini'),
    ('kitchen', 'battle'),
    ('kitchen', 'boss_final'),
    ('kitchen', 'boss_mid'),
    ('kitchen', 'boss_mini'),
    ('postal', 'battle'),
    ('postal', 'boss_final'),
    ('postal', 'boss_mid'),
    ('postal', 'boss_mini'),
    ('sewer', 'battle'),
    ('sewer', 'boss_final'),
    ('sewer', 'boss_mid'),
    ('sewer', 'boss_mini'),
    ('tower', 'battle'),
    ('tower', 'boss_final'),
    ('tower', 'boss_mid'),
    ('tower', 'boss_mini'),
    ('vault', 'battle'),
    ('vault', 'boss_final'),
    ('vault', 'boss_mid'),
    ('vault', 'boss_mini'),
}


def expected_file(biome, kind, variant):
    if biome in NEW_DUNGEONS or variant != 1 or (biome, kind) in DEDICATED_V1_LEGACY:
        return f'{biome}-{kind}-v{variant}.webp', False
    return f'../{biome}/{kind}.webp', True


def check_entry(entry):
    biome, kind, variant = (entry[key] for key in ('biome', 'kind', 'variant'))
    assert biome in BIOMES and kind in KINDS and type(variant) is int and 1 <= variant <= 4, entry
    asset_id = f'{biome}-{kind}-v{variant}'
    assert entry['id'] == asset_id, (asset_id, 'id')
    file, existing = expected_file(biome, kind, variant)
    assert entry['file'] == file, (asset_id, 'file path')
    assert entry['existing'] is existing, (asset_id, 'existing')
    assert entry['camera'] == CAMERAS[variant - 1], (asset_id, 'camera')
    assert isinstance(entry['place'], str) and entry['place'].strip(), (asset_id, 'place')
    floor = entry['floorBand']
    y = floor['y']
    assert type(y) is int and 570 <= y <= 690 and y + floor['height'] == HEIGHT, (asset_id, 'floor band')
    assert floor['estimated'] is existing, (asset_id, 'estimated floor band')

    with Image.open(ROOT / entry['file']) as image:
        assert (image.format, image.mode, image.size) == ('WEBP', 'RGB', SIZE), (asset_id, 'WebP/RGB/size')
        assert not image.is_animated, (asset_id, 'animated stage')
        density = floor_density(image, y)
        assert density <= FLOOR_LIMIT, (asset_id, 'floor edge share', round(density, 4))
        peak = dominant_horizon(image)
        if abs(peak - y) > HORIZON_TOLERANCE and existing:
            print(f'NOTE: {asset_id} keeps the documented horizon estimate {y}; strongest band is {peak}.')
        else:
            assert abs(peak - y) <= HORIZON_TOLERANCE, (asset_id, 'horizon', y, peak)
        return image.resize(THUMBNAIL, Image.Resampling.LANCZOS), image.resize((384, 256), Image.Resampling.LANCZOS)


def gallery(path, rows):
    tile_width, tile_height = 384, 256
    caption_height = 23
    canvas = Image.new('RGB', (tile_width * 4, (tile_height + caption_height) * len(rows)), PAGE)
    draw = ImageDraw.Draw(canvas)
    for row, cells in enumerate(rows):
        y = row * (tile_height + caption_height)
        for column, (image, text) in enumerate(cells):
            x = column * tile_width
            canvas.paste(image, (x, y))
            draw.text((x + 8, y + tile_height + 5), text, fill=INK)
    canvas.save(path, quality=88, method=6)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--biome', choices=BIOMES, help='Check one delivered biome and regenerate its contact sheet')
    args = parser.parse_args()
    manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    assert manifest['schemaVersion'] == 1 and manifest['library'] == 'biome-stages', 'manifest header'
    assert (manifest['width'], manifest['height']) == SIZE, 'manifest size'
    entries = {entry['id']: entry for entry in manifest['entries']}
    assert entries and len(entries) == len(manifest['entries']), 'missing or duplicate IDs'
    present = {entry['biome'] for entry in entries.values()}
    assert present <= set(BIOMES), 'unknown biome'
    if args.biome:
        assert args.biome in present, f'{args.biome} is not delivered'
    expected_ids = {f'{biome}-{kind}-v{variant}' for biome in present for kind in KINDS for variant in range(1, 5)}
    assert set(entries) == expected_ids, 'every delivered biome needs all 16 slots'
    paths = {entry['file'] for entry in entries.values() if not entry['existing']}
    actual = {path.name for path in ROOT.glob('*.webp') if not path.name.startswith('contact_')}
    assert actual == paths, ('unexpected or missing new WebPs', sorted(actual ^ paths))

    finals = {}
    selected = [biome for biome in BIOMES if biome in present and (not args.biome or biome == args.biome)]
    for biome in selected:
        previews = {}
        for kind in KINDS:
            thumbs = []
            for variant in range(1, 5):
                entry = entries[f'{biome}-{kind}-v{variant}']
                thumb, preview = check_entry(entry)
                thumbs.append(thumb)
                previews[kind, variant] = preview, entry['place']
            for (i, first), (j, second) in combinations(enumerate(thumbs, start=1), 2):
                difference = thumbnail_difference(first, second)
                assert difference >= THUMBNAIL_DIFFERENCE, (biome, kind, f'v{i}/v{j}', 'near duplicate', round(difference, 2))
        rows = [[previews[kind, variant] for kind in KINDS] for variant in range(1, 5)]
        gallery(ROOT / f'contact_{biome}.webp', rows)
        finals[biome] = [previews['boss_final', variant] for variant in range(1, 5)]
    for biome in present.difference(finals):
        visuals = []
        for variant in range(1, 5):
            entry = entries[f'{biome}-boss_final-v{variant}']
            with Image.open(ROOT / entry['file']) as image:
                visuals.append((image.resize((384, 256), Image.Resampling.LANCZOS), entry['place']))
        finals[biome] = visuals
    gallery(ROOT / 'contact_all.webp', [[(image, f'{biome}: {place}') for image, place in finals[biome]]
                                        for biome in BIOMES if biome in finals])
    count = 16 * len(selected)
    print(f'PASS: {count} battle-stage slots across {len(selected)} biome(s), floor bands, open floors, horizons, and variant differences.')


if __name__ == '__main__':
    main()
