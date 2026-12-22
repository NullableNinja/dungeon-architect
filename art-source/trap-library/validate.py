#!/usr/bin/env python3
"""Validate the trap progression atlas and its engine-ID mapping. Requires Pillow."""

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
# Match TRAP_IDS in src/v04/engine/types.ts. Atlas rows are part of the handoff.
TRAP_IDS = ('spikes', 'fire_jet', 'ice_floor', 'lightning_rod', 'poison_gas', 'net')
LOOKS = (('lv1', 1), ('lv10', 10), ('lv25', 25), ('triggered', 1))
CELL_SIZE = 256
SHEET_ID = 'traps_levels_01'
SHEET_FILE = f'{SHEET_ID}.webp'
WIDTH = CELL_SIZE * len(LOOKS)
HEIGHT = CELL_SIZE * len(TRAP_IDS)
CELL_COUNT = len(TRAP_IDS) * len(LOOKS)


def validate_frame(atlas, frame, cell):
    x = cell % len(LOOKS) * CELL_SIZE
    y = cell // len(LOOKS) * CELL_SIZE
    assert (frame['frame'], frame['cell'], frame['x'], frame['y'], frame['width'], frame['height']) == (
        0, cell, x, y, CELL_SIZE, CELL_SIZE
    ), (cell, 'incorrect frame rectangle')
    sprite = atlas.crop((x, y, x + CELL_SIZE, y + CELL_SIZE))
    alpha = sprite.getchannel('A')
    bounds = alpha.point(lambda value: 255 if value > 40 else 0).getbbox()
    assert bounds, (cell, 'missing visible art')
    left, top, right, bottom = bounds
    assert 5 < left < right < 251 and 5 < top < bottom < 251, (cell, bounds)
    # Test the full alpha channel to also catch faint spill near the cell edge.
    left, top, right, bottom = alpha.getbbox()
    assert min(left, top, CELL_SIZE - right, CELL_SIZE - bottom) >= 1, (cell, 'nontransparent border')
    return sprite.tobytes()


def main():
    manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    assert manifest['schemaVersion'] == 1 and manifest['library'] == 'trap-library'
    assert manifest['facing'] == 'n/a'
    assert manifest['frameWidth'] == manifest['frameHeight'] == CELL_SIZE
    sheets = manifest['sheets']
    assert len(sheets) == 1, 'batch 1 has one trap atlas'
    sheet = sheets[0]
    assert (sheet['id'], sheet['file'], sheet['batch']) == (SHEET_ID, SHEET_FILE, 1)
    assert (sheet['width'], sheet['height']) == (WIDTH, HEIGHT)
    assert (sheet['columns'], sheet['rows']) == (len(LOOKS), len(TRAP_IDS))
    assert sheet['frameWidth'] == sheet['frameHeight'] == CELL_SIZE
    entries = {entry['id']: entry for entry in manifest['entries']}
    assert len(entries) == len(manifest['entries']) == sheet['entryCount'] == CELL_COUNT
    assert {path.relative_to(ROOT).as_posix() for path in ROOT.rglob('*.webp')} == {SHEET_FILE}

    used_cells = set()
    frames = set()
    with Image.open(ROOT / SHEET_FILE) as atlas:
        assert atlas.format == 'WEBP' and atlas.mode == 'RGBA' and atlas.size == (WIDTH, HEIGHT)
        for row, trap_id in enumerate(TRAP_IDS):
            for column, (look, min_level) in enumerate(LOOKS):
                cell = row * len(LOOKS) + column
                entry_id = f'trap_{trap_id}_{look}'
                entry = entries[entry_id]
                assert (entry['trapId'], entry['look'], entry['minLevel']) == (trap_id, look, min_level), entry_id
                assert entry['tier'] == 'approved-upcoming' and entry['sheetId'] == SHEET_ID, entry_id
                if 'name' in entry:
                    assert 0 < len(entry['name']) <= 28, entry_id
                assert len(entry['frames']) == 1, entry_id
                sprite = validate_frame(atlas, entry['frames'][0], cell)
                assert sprite not in frames, (entry_id, 'duplicate pixels')
                frames.add(sprite)
                used_cells.add(cell)

    assert used_cells == set(range(CELL_COUNT)), 'all 24 trap cells must be occupied'
    print(f'PASS: {len(sheets)} transparent trap atlas; {len(TRAP_IDS)} trap IDs; {len(frames)} unique padded frames.')


if __name__ == '__main__':
    main()
