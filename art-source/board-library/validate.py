#!/usr/bin/env python3
"""Validate the source assets from Doc 53 §8. Requires Pillow."""

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageStat


ROOT = Path(__file__).resolve().parent
BIOMES = ('foundry', 'basement', 'crypt', 'vault', 'sewer', 'tower', 'postal', 'kitchen', 'parking', 'callcentre', 'servers', 'hr', 'marketing', 'legal', 'executive')
KIT_IDS = ('lift_car', 'signpost', 'pennant', 'stanchions', 'cone', 'switch', 'lantern', 'chute')
BOSSROOMS = ('mini', 'mid', 'final')
SLABS = ('plain', 'worn', 'bridge', 'junction')
DECALS = ('rug', 'spill', 'scorch', 'arrow', 'grate', 'chalk', 'crack', 'papers')
STOP_KINDS = (
    'build', 'campfire', 'card_shrine', 'corridor', 'final', 'memo', 'mid', 'mini',
    'minion_room', 'path', 'shrine', 'start', 'trap', 'vault',
)
DIVISION_STOPS = {'postal': ('sorting', 'dead_letter'), 'kitchen': ('grill', 'walk_in')}


def entry(asset_id, file, kind, size, alpha, tile='none', **placement):
    width, height = size
    return {
        'id': asset_id, 'file': file, 'kind': kind, **placement,
        'width': width, 'height': height, 'alpha': alpha, 'tile': tile,
    }


def sheet_entries(file, kind, size, columns, ids):
    width, height = size
    return [
        entry(asset_id, file, kind, size, True, cell=cell, x=cell % columns * width, y=cell // columns * height)
        for cell, asset_id in enumerate(ids)
    ]


def expected_library(biomes, shared_kit):
    singles = []
    sheets = {}
    if shared_kit:
        singles = [
            entry('stand_base', 'kit/stand_base.webp', 'kit', (256, 96), True),
            entry('step_coin', 'kit/step_coin.webp', 'kit', (128, 128), True),
            entry('fog_sheet', 'kit/fog_sheet.webp', 'surface', (512, 512), False, 'xy'),
            entry('fog_peel', 'kit/fog_peel.webp', 'kit', (512, 512), True),
        ]
        file = 'kit/board_kit.webp'
        sheets[file] = ((1024, 512), sheet_entries(file, 'standup', (256, 256), 4, (f'kit_{key}' for key in KIT_IDS)))
    for biome in biomes:
        singles.extend((
            entry(f'{biome}_floor', f'{biome}/floor.webp', 'surface', (1024, 1024), False, 'xy'),
            entry(f'{biome}_landmark', f'{biome}/landmark.webp', 'standup', (768, 768), True),
        ))
        atlases = [
            ('bossrooms', 'bossroom', 'standup', 512, 3, 1, BOSSROOMS),
            ('slabs', 'slab', 'slab', 256, 4, 1, SLABS),
            ('dressing', 'prop', 'standup', 256, 4, 4, tuple(f'{i:02}' for i in range(12))),
            ('decals', 'decal', 'decal', 256, 4, 2, DECALS),
        ]
        if biome in DIVISION_STOPS:
            atlases.append(('stops', 'stop', 'slab', 256, 4, 4, STOP_KINDS + DIVISION_STOPS[biome]))
        for name, prefix, kind, cell, columns, rows, ids in atlases:
            file = f'{biome}/{name}.webp'
            specs = sheet_entries(file, kind, (cell, cell), columns, (f'{biome}_{prefix}_{key}' for key in ids))
            sheets[file] = ((columns * cell, rows * cell), specs)
    return singles, sheets


def expected_manifest(biomes, shared_kit):
    singles, sheets = expected_library(biomes, shared_kit)
    return {'schemaVersion': 1, 'entries': singles + [entry for _, entries in sheets.values() for entry in entries]}


def codec(path):
    data = path.read_bytes()
    offset = 12  # Chunks follow the RIFF size and the WEBP signature.
    while offset + 8 <= len(data):
        kind = data[offset:offset + 4]
        if kind in (b'VP8 ', b'VP8L'):
            return kind
        length = int.from_bytes(data[offset + 4:offset + 8], 'little')
        offset += 8 + length + length % 2
    raise AssertionError(f'{path.name}: missing WebP image payload')


def open_asset(file, size, alpha):
    path = ROOT / file
    image = Image.open(path)
    assert image.format == 'WEBP' and image.size == size and not image.is_animated, (file, image.format, image.size)
    assert image.mode == ('RGBA' if alpha else 'RGB'), (file, image.mode)
    assert codec(path) == (b'VP8L' if alpha else b'VP8 '), (file, 'WebP encoding')
    if alpha:
        assert image.getchannel('A').getbbox() is not None, (file, 'empty art')
    return image


def check_tiling(image, label):
    width, height = image.size
    opposite_edges = (
        ((0, 0, 1, height), (width - 1, 0, width, height)),
        ((0, 0, width, 1), (0, height - 1, width, height)),
    )
    for axis, (first, last) in zip('xy', opposite_edges):
        difference = ImageChops.difference(image.crop(first), image.crop(last))
        mean = sum(ImageStat.Stat(difference).mean) / 3
        assert mean < 6, (label, 'repeat seam', axis, mean)


def check_cell(image, label, standup=False):
    box = image.getchannel('A').getbbox()
    assert box is not None, (label, 'empty cell')
    x0, y0, x1, y1 = box
    margins = (x0, y0, image.width - x1, image.height - y1)
    assert min(margins) >= 12, (label, 'clear margin', margins)
    if standup:
        assert 22 <= margins[3] <= 26, (label, 'base margin', margins[3])
        assert (x1 - x0) / image.width <= 0.92, (label, 'stand-up too wide', box)


def main():
    actual = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    folders = {asset['file'].partition('/')[0] for asset in actual['entries']}
    assert folders and folders <= {'kit', *BIOMES}, 'unknown asset folder'
    biomes = [biome for biome in BIOMES if biome in folders]
    shared_kit = 'kit' in folders
    expected = expected_manifest(biomes, shared_kit)
    assert set(actual) == set(expected) and actual['schemaVersion'] == 1, 'manifest header'
    entries = {asset['id']: asset for asset in actual['entries']}
    assert len(entries) == len(actual['entries']), 'duplicate manifest IDs'
    assert entries == {asset['id']: asset for asset in expected['entries']}, 'manifest differs from Doc 53'
    files = {asset['file'] for asset in entries.values()}
    art = {path.relative_to(ROOT).as_posix() for path in ROOT.rglob('*.webp') if path.parent != ROOT / 'gallery'}
    assert files == art, 'source WebP inventory'

    singles, sheets = expected_library(biomes, shared_kit)
    for asset in singles:
        with open_asset(asset['file'], (asset['width'], asset['height']), asset['alpha']) as image:
            if asset['tile'] == 'xy':
                check_tiling(image, asset['id'])
            if asset['kind'] == 'standup':
                check_cell(image, asset['id'], standup=True)

    spare_cells = 0
    for file, (size, specs) in sheets.items():
        with open_asset(file, size, True) as image:
            remaining_alpha = image.getchannel('A')
            for asset in specs:
                x, y = asset['x'], asset['y']
                box = (x, y, x + asset['width'], y + asset['height'])
                check_cell(image.crop(box), asset['id'], standup=asset['kind'] == 'standup')
                remaining_alpha.paste(0, box)
            assert remaining_alpha.getbbox() is None, (file, 'unused cells must be transparent')
            spare_cells += image.width * image.height // (specs[0]['width'] * specs[0]['height']) - len(specs)

    standups = sum(entry['kind'] == 'standup' for entry in entries.values())
    repeatable_surfaces = len(biomes) + int(shared_kit)
    print(f'PASS: {len(biomes)} biome board kit(s), {len(files)} source WebPs, {len(entries)} IDs, '
          f'{standups} stand-ups, {spare_cells} empty cells, {repeatable_surfaces} repeatable surfaces.')


if __name__ == '__main__':
    main()
