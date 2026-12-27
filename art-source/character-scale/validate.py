#!/usr/bin/env python3
"""Validate the true-scale character library (art-source/character-scale/CHARACTERS.md).

Each look is one RGBA PNG strip, 1536 × 768: the idle cell (x 0–767) and the action cell (x 768–1535), drawn on the
shared floor line y = 720 with a human adventurer 420 px tall and everyone else at their size factor
(src/v04/content/looks/sizes.json: tiny 0.45 ≈ 190 px, small 0.7 ≈ 295, medium 1.0 = 420, large 1.4 ≈ 590, huge 1.8 capped at
693, which keeps the edge margin; the game applies the factor from the measured art, so the cap does not change its size;
a hovering creature's lowest point sits `hover` × 420 above the floor).

manifest.json: {"schemaVersion": 1, "library": "character-scale", "entries": [{"look", "kind": "hero"|"monster", "id",
"file": "<look>.png", "batch"}]}, complete batches in order. `look` must be an existing runtime look of that id
(src/v04/engine/appearances.json for heroes, monsterLooks.json for monsters), which this art replaces one for one.

Checks per cell: the lowest painted row (alpha > 40) on the floor (712–724, or lifted by `hover`); the painted height
within ±10% of min(factor × 420, 693) (the idle cell; the action cell within ±18%, for lunges and raised arms); a clear margin of
27 px on the left, right and top for the baked die-cut edge; no near-white run along the alpha edge (the edge is baked by
the pipeline, never painted). Prints PASS: <n> looks.

Run: python3 -I art-source/character-scale/validate.py [--batch CS1]
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageCms

LIBRARY = Path(__file__).resolve().parent
REPO = LIBRARY.parents[1]
CELL, FLOOR, HUMAN = 768, 720, 420
# the tallest a figure can be and still keep MARGIN clear above it for the baked edge (huge: 1.8 x 420 would not fit)
MAX_HEIGHT = FLOOR - 27
FLOOR_TOL, IDLE_TOL, ACTION_TOL, MARGIN = 6, 0.10, 0.18, 27
WHITE_L, WHITE_RUN = 92, 12


def load_json(rel):
    return json.loads((REPO / rel).read_text(encoding='utf-8'))


def known_looks():
    heroes = {look: cls for cls, looks in load_json('src/v04/engine/appearances.json').items() for look in looks}
    monsters = {look: mid for mid, looks in load_json('src/v04/engine/monsterLooks.json')['monsters'].items() for look in looks}
    return {'hero': heroes, 'monster': monsters}


def white_run(cell):
    alpha = np.asarray(cell.getchannel('A'))
    visible = alpha > 40
    clear = np.pad(~visible, 2, constant_values=True)
    near = np.zeros_like(visible)
    h, w = visible.shape
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            near |= clear[2 + dy:2 + dy + h, 2 + dx:2 + dx + w]
    lab = ImageCms.profileToProfile(cell.convert('RGB'), ImageCms.createProfile('sRGB'), ImageCms.createProfile('LAB'), outputMode='LAB')
    white = visible & near & (np.asarray(lab.getchannel('L')).astype(np.float32) * 100 / 255 > WHITE_L)
    seen = np.zeros_like(white)
    best = 0
    for y, x in zip(*np.nonzero(white)):
        if seen[y, x]:
            continue
        stack, size = [(y, x)], 0
        seen[y, x] = True
        while stack:
            cy, cx = stack.pop()
            size += 1
            for ny in range(max(0, cy - 1), min(h, cy + 2)):
                for nx in range(max(0, cx - 1), min(w, cx + 2)):
                    if white[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
        best = max(best, size)
        if best >= WHITE_RUN:
            break
    return best


def check_cell(name, cell, factor, hover, tolerance):
    box = cell.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    assert box, (name, 'empty cell')
    left, top, right, bottom = box
    floor = FLOOR - round(hover * HUMAN)
    assert abs(bottom - floor) <= FLOOR_TOL, (name, f'lowest painted row {bottom}, want the floor at {floor} (±{FLOOR_TOL})')
    want = min(factor * HUMAN, MAX_HEIGHT)
    height = bottom - top
    assert abs(height - want) <= tolerance * want, (name, f'painted height {height} px, want {want:.0f} (±{tolerance:.0%})')
    assert left >= MARGIN and top >= MARGIN and right <= CELL - MARGIN, (name, f'keep {MARGIN} px clear on the left, right and top for the baked edge')
    assert white_run(cell) < WHITE_RUN, (name, 'near-white run along the alpha edge: leave the die-cut edge to the pipeline')


def validate(batch=None):
    if not (LIBRARY / 'manifest.json').exists():  # no CS batch delivered yet: nothing to check
        print('PASS: 0 looks (no character-scale batch delivered yet)')
        return 0
    manifest = json.loads((LIBRARY / 'manifest.json').read_text(encoding='utf-8'))
    assert set(manifest) == {'schemaVersion', 'library', 'entries'}, 'invalid manifest keys'
    assert manifest['schemaVersion'] == 1 and manifest['library'] == 'character-scale', 'invalid manifest header'
    sizes = load_json('src/v04/content/looks/sizes.json')
    looks = known_looks()
    entries = manifest['entries']
    order = []
    for e in entries:
        if not order or order[-1] != e['batch']:
            assert e['batch'] not in order, f"batch {e['batch']} is not contiguous"
            order.append(e['batch'])
    assert batch is None or batch in order, f'{batch} has not been delivered'
    seen = set()
    for e in entries:
        assert set(e) == {'look', 'kind', 'id', 'file', 'batch'}, (e, 'invalid entry keys')
        assert e['kind'] in ('hero', 'monster'), (e['look'], 'kind is hero or monster')
        assert looks[e['kind']].get(e['look']) == e['id'], (e['look'], f"not an existing {e['kind']} look of {e['id']}")
        assert e['file'] == f"{e['look']}.png" and e['look'] not in seen, (e['look'], 'one <look>.png per look')
        seen.add(e['look'])
    masters = {p.name for p in LIBRARY.glob('*.png')}
    assert masters == {e['file'] for e in entries}, ('master files differ from the manifest', sorted(masters ^ {e['file'] for e in entries}))
    selected = [e for e in entries if batch is None or e['batch'] == batch]
    for e in selected:
        entry = sizes['heroes' if e['kind'] == 'hero' else 'monsters'][e['id']]
        factor, hover = sizes['classes'][entry['size']], entry.get('hover', 0)
        with Image.open(LIBRARY / e['file']) as source:
            assert source.format == 'PNG' and source.mode == 'RGBA' and source.size == (2 * CELL, CELL), (e['file'], f'want an RGBA PNG {2 * CELL}×{CELL}')
            strip = source.copy()
        idle, action = strip.crop((0, 0, CELL, CELL)), strip.crop((CELL, 0, 2 * CELL, CELL))
        check_cell(f"{e['look']} idle", idle, factor, hover, IDLE_TOL)
        check_cell(f"{e['look']} action", action, factor, hover, ACTION_TOL)
        assert idle.tobytes() != action.tobytes(), (e['look'], 'idle and action are identical')
    print(f'PASS: {len(selected)} looks')


if __name__ == '__main__':
    command = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    command.add_argument('--batch')
    args = command.parse_args()
    try:
        validate(args.batch)
    except (AssertionError, KeyError, OSError, TypeError, ValueError) as failure:
        command.exit(1, f'FAIL: {failure}\n')
