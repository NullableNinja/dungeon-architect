#!/usr/bin/env python3
"""Portrait stages (art-source/biome-library/PORTRAIT.md): the Competitor Analysis walk, secret and CEO rooms painted
for the phone's portrait room instead of cropped from 960×640 landscape stages.

Layout:
- masters: art-source/biome-library/portrait/<biome>/<panel>.png, 1170 × 1560, opaque;
- manifest: art-source/biome-library/portrait/manifest.json
  {"schemaVersion": 1, "library": "portrait-stages", "entries": [{"id": "<biome>_<panel>", "biome", "panel",
   "file": "<biome>/<panel>.png", "w": 1170, "h": 1560, "batch", "floor_y", "plate"}]}, complete batches in order;
  `floor_y` is the row where the floor meets the back wall (0 < floor_y < 1560); `plate` is the blank sign plate's box
  {x, y, w, h} on the walk panels (the game writes the room's name on it) and null on the secret and CEO rooms;
- runtime: src/v04/art/v05/stages/portrait/<biome>-<panel>.webp, written by tools/process-v05-art.py at the master size
  and at most 350 KB.

Checks (validate.py --portrait [--batch PS1] [--strict]): the manifest against the batch inventory; each master
1170 × 1560 and opaque; `floor_y` and `plate` present and inside the canvas; the runtime file present, the same size,
at most 350 KB; and the walk seams: for each biome, the right 24 px of every walk_n against the left 24 px of every
walk_m (any order, a walk tiles with itself too), mean absolute RGB difference at most 18. The seam rule warns, and
--strict fails it.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

LIBRARY = Path(__file__).resolve().parent / 'portrait'
REPO = Path(__file__).resolve().parents[2]
RUNTIME = 'src/v04/art/v05/stages/portrait'
W, H = 1170, 1560
MAX_BYTES = 350_000
SEAM_PX, SEAM_MAX = 24, 18
WALKS = ('walk_1', 'walk_2', 'walk_3', 'walk_4')
PANELS = (*WALKS, 'secret', 'ceo')
BATCHES = {'PS1': ('basement', 'postal')}


def runtime_path(biome, panel):
    return REPO / RUNTIME / f'{biome}-{panel}.webp'


def expected(batch):
    for biome in BATCHES[batch]:
        for panel in PANELS:
            yield {'id': f'{biome}_{panel}', 'biome': biome, 'panel': panel, 'file': f'{biome}/{panel}.png',
                   'w': W, 'h': H, 'batch': batch}


def check_entry(entry):
    eid = entry['id']
    assert 'floor_y' in entry and 'plate' in entry, (eid, 'floor_y and plate must be present')
    assert isinstance(entry['floor_y'], int) and 0 < entry['floor_y'] < H, (eid, 'floor_y must be a row inside the canvas')
    plate = entry['plate']
    if entry['panel'] in WALKS:
        assert isinstance(plate, dict) and set(plate) == {'x', 'y', 'w', 'h'}, (eid, 'walk panels need a plate box')
        assert all(isinstance(v, int) for v in plate.values()), (eid, 'plate box in whole pixels')
        assert plate['x'] >= 0 and plate['y'] >= 0 and plate['w'] > 0 and plate['h'] > 0 and \
            plate['x'] + plate['w'] <= W and plate['y'] + plate['h'] <= H, (eid, 'plate outside the canvas')
    else:
        assert plate is None, (eid, 'plate is null on the secret and CEO rooms')
    with Image.open(LIBRARY / entry['file']) as master:
        assert master.format == 'PNG' and master.size == (W, H), (eid, f'master must be a {W}×{H} PNG')
        rgba = master.convert('RGBA')
    assert rgba.getchannel('A').getextrema()[0] == 255, (eid, 'master must be opaque')
    runtime = runtime_path(entry['biome'], entry['panel'])
    assert runtime.exists(), (eid, f'no runtime file {runtime.relative_to(REPO)}: run python3 -I tools/process-v05-art.py')
    with Image.open(runtime) as out:
        assert out.format == 'WEBP' and out.size == (W, H), (eid, 'runtime must be a WebP at the master size')
    size = runtime.stat().st_size
    assert size <= MAX_BYTES, (eid, f'runtime is {size:,} bytes (max {MAX_BYTES:,})')
    return np.asarray(rgba.convert('RGB')).astype(np.int16)


def seam_warnings(walks):
    """walks: {panel: RGB array}. Every right edge against every left edge."""
    out = []
    for n, a in walks.items():
        for m, b in walks.items():
            diff = float(np.abs(a[:, -SEAM_PX:] - b[:, :SEAM_PX]).mean())
            if diff > SEAM_MAX:
                out.append(f'{n} right edge → {m} left edge: mean RGB difference {diff:.1f} (max {SEAM_MAX})')
    return out


def validate(batch=None, strict=False):
    manifest = json.loads((LIBRARY / 'manifest.json').read_text(encoding='utf-8'))
    assert set(manifest) == {'schemaVersion', 'library', 'entries'}, 'invalid manifest keys'
    assert manifest['schemaVersion'] == 1 and manifest['library'] == 'portrait-stages', 'invalid manifest header'
    entries = manifest['entries']
    delivered = []
    for e in entries:
        if not delivered or delivered[-1] != e['batch']:
            delivered.append(e['batch'])
    order = list(BATCHES)
    assert delivered == order[:len(delivered)], f'publish complete batches in order {order}; got {delivered}'
    assert batch is None or batch in delivered, f'{batch} has not been delivered'
    inventory = [row for key in delivered for row in expected(key)]
    assert len(entries) == len(inventory), f'manifest has {len(entries)} entries, the delivered batches need {len(inventory)}'
    for got, want in zip(entries, inventory):
        assert {k: got.get(k) for k in want} == want, ('manifest entry differs from the inventory', got, want)
    masters = {p.relative_to(LIBRARY).as_posix() for p in LIBRARY.glob('*/*.png')}
    assert masters == {e['file'] for e in inventory}, ('master files differ from the manifest',
                                                       sorted(masters ^ {e['file'] for e in inventory}))
    selected = [e for e in entries if batch is None or e['batch'] == batch]
    walks: dict[str, dict[str, np.ndarray]] = {}
    for e in selected:
        pixels = check_entry(e)
        if e['panel'] in WALKS:
            walks.setdefault(e['biome'], {})[e['panel']] = pixels
    warnings = [f'{biome}: {w}' for biome, panels in walks.items() for w in seam_warnings(panels)]
    if strict and warnings:
        raise AssertionError(('walk seams', warnings))
    for w in warnings:
        print(f'WARN: {w}')
    print(f'PASS: {len(selected)} portrait stages' + (f' ({len(warnings)} seam warnings; --strict fails them)' if warnings else ''))
