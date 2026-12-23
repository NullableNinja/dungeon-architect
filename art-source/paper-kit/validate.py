#!/usr/bin/env python3
"""Validate the Batch 1 Paper Material source assets with Pillow."""

import hashlib
from itertools import dropwhile, takewhile
import json
from pathlib import Path
import sys

from PIL import Image


ROOT = Path(__file__).resolve().parent
CELL = 256
CHIT_FACES = {'tile_break_room': 'break_room', 'tile_records': 'records', 'tile_furnace': 'furnace'}
GROUPS = {
    'reference_sheet': ('reference_sheet',),
    'emblems_01': (
        'winded', 'red_tape', 'permit', 'remodel',
        'tile_break_room', 'tile_records', 'tile_furnace', 'synergy',
        'goal_now', 'goal_today', 'goal_long', 'haul',
        'interim_supervisor', 'relocate', 'get_stronger', 'shred',
    ),
    'ornaments_01': (
        'paper_clip', 'tape_a', 'tape_b', 'map_pin',
        'wax_seal', 'wax_seal_broken', 'torn_corner', 'crease',
        'photo_corner', 'pointer_finger', 'envelope_closed', 'envelope_open',
        'sign_plate', 'deco_corner', 'pennant', 'foil_star',
    ),
}


def edge_ramps(alpha):
    scans = [alpha.crop((0, row, CELL, row + 1)).tobytes() for row in range(0, CELL, 8)]
    scans.extend(alpha.crop((col, 0, col + 1, CELL)).tobytes() for col in range(0, CELL, 8))
    for scan in scans:
        for direction in (scan, scan[::-1]):
            first = dropwhile(lambda value: value <= 40, direction)
            segment = list(takewhile(lambda value: value > 40, first))
            if len(segment) >= 5:
                near_peak = 0.9 * max(segment)
                yield next(index for index, value in enumerate(segment) if value >= near_peak)


def validate_cutout(crop, identifier):
    alpha = crop.getchannel('A')
    box = alpha.getbbox()
    assert box and min(box[:2]) >= 1 and max(box[2:]) < CELL, (identifier, 'border alpha')
    visible = alpha.point(lambda value: 255 if value > 40 else 0).getbbox()
    assert visible and min(visible[:2]) > 12 and max(visible[2:]) < 244, (identifier, visible)
    if identifier in CHIT_FACES:
        for index, value in enumerate(alpha.tobytes()):
            if value > 40:
                x, y = index % CELL, index // CELL
                assert (x - 128) ** 2 + (y - 128) ** 2 <= 100 ** 2, (identifier, x, y)
    pixels = crop.tobytes()
    edges = 0
    white = 0
    for offset, value in enumerate(pixels[3::4]):
        if 40 <= value <= 200:
            edges += 1
            white += min(pixels[offset * 4:offset * 4 + 3]) > 235
    assert not edges or white / edges < 0.2, (identifier, 'near-white halo')
    ramps = list(edge_ramps(alpha))
    if ramps and sum(ramp <= 4 for ramp in ramps) / len(ramps) < 0.9:
        print(f'WARNING: {identifier} has soft opacity on more than 10% of sampled edges.', file=sys.stderr)


def main():
    manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    assert (manifest['schemaVersion'], manifest['library'], manifest['facing']) == (1, 'paper-kit', 'n/a')
    assert (manifest['frameWidth'], manifest['frameHeight']) == (CELL, CELL)
    assert tuple(sheet['id'] for sheet in manifest['sheets']) == tuple(GROUPS)
    assert {path.name for path in ROOT.glob('*.webp')} == {f'{sheet}.webp' for sheet in GROUPS}
    entries = manifest['entries']
    assert [entry['id'] for entry in entries] == [identifier for group in GROUPS.values() for identifier in group]
    hashes = set()
    for sheet in manifest['sheets']:
        sheet_id = sheet['id']
        reference = sheet_id == 'reference_sheet'
        size = (1536, 1024) if reference else (1024, 1024)
        columns = 1 if reference else 4
        width, height = (dimension // columns for dimension in size)
        kind = 'reference' if reference else 'emblem' if sheet_id == 'emblems_01' else 'ornament'
        path = ROOT / f'{sheet_id}.webp'
        assert (sheet['width'], sheet['height']) == size and sheet['file'] == path.name
        assert (sheet['columns'], sheet['rows'], sheet['frameWidth'], sheet['frameHeight']) == (columns, columns, width, height)
        assert (sheet['batch'], sheet.get('opaque', False)) == (1, reference)
        owners = [entry for entry in entries if entry['sheetId'] == sheet_id]
        assert tuple(entry['id'] for entry in owners) == GROUPS[sheet_id]
        assert len(owners) == sheet['entryCount'] == columns ** 2
        assert path.stat().st_size <= (350_000 if reference else 300_000), sheet_id
        with Image.open(path) as atlas:
            assert (atlas.mode, atlas.size, atlas.format) == ('RGB' if reference else 'RGBA', size, 'WEBP')
            for cell, entry in enumerate(owners):
                identifier = entry['id']
                assert entry['tier'] == 'approved-upcoming'
                assert entry['kind'] == ('chit_face' if identifier in CHIT_FACES else kind)
                assert entry.get('tileId') == CHIT_FACES.get(identifier)
                x, y = cell % columns * width, cell // columns * height
                assert entry['frames'] == [dict(frame=0, cell=cell, x=x, y=y, width=width, height=height)]
                crop = atlas.crop((x, y, x + width, y + height))
                if not reference:
                    validate_cutout(crop, identifier)
                digest = hashlib.sha256(crop.tobytes()).digest()
                assert digest not in hashes, (identifier, 'duplicate image')
                hashes.add(digest)
    print('PASS: 1 Paper Material reference, 16 emblems with 3 circular chit faces, and 16 ornaments.')


if __name__ == '__main__':
    main()
