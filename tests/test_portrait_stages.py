#!/usr/bin/env python3
"""Portrait stages (art-source/biome-library/PORTRAIT.md) on a synthetic PS1 fixture: basement and postal, 6 panels
each, 1170 x 1560.

- tools/process-v05-art.py --root <fixture>: stages/portrait/<biome>-<panel>.webp at the master size and within
  350 KB, artLibrary.json `portraitStages` with floorY and the walk plates, and a second run that re-encodes nothing;
- art-source/biome-library/portrait.py (validate.py --portrait): the fixture passes; a walk whose right edge does not
  meet the other walks' left edges warns, and fails under --strict; a transparent master, a missing plate on a walk
  or (from PS2) on the CEO room, a plate on the secret room and a wrong size each fail with their reason.

Run from the repo root: python3 -I tests/test_portrait_stages.py
"""
import importlib.util
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

REPO = Path(__file__).resolve().parent.parent
PROCESSOR = REPO / 'tools' / 'process-v05-art.py'
W, H = 1170, 1560
PANELS = ('walk_1', 'walk_2', 'walk_3', 'walk_4', 'secret', 'ceo')


def load_portrait():
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location('portrait', REPO / 'art-source' / 'biome-library' / 'portrait.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def panel(seed: int, edge=(90, 70, 60)) -> Image.Image:
    """A smooth painted room: a wall gradient, a floor, a few shapes; both 24 px edge columns in the shared edge colour
    (so every walk meets every other walk)."""
    y = np.linspace(0, 1, H)[:, None]
    px = np.zeros((H, W, 3), np.float32)
    px[..., 0], px[..., 1], px[..., 2] = 60 + 80 * y, 50 + 40 * y, 70 + 20 * y
    im = Image.fromarray(px.astype(np.uint8), 'RGB')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 1100, W, H), fill=(80, 60, 50))
    d.ellipse((300 + seed * 40, 400, 700 + seed * 40, 800), fill=(150 - seed * 10, 110, 70))
    d.rectangle((0, 0, 23, H), fill=edge)
    d.rectangle((W - 24, 0, W, H), fill=edge)
    return im.convert('RGBA')


def build(tree: Path, images: dict | None = None, entries: list | None = None) -> Path:
    lib = tree / 'art-source' / 'biome-library' / 'portrait'
    rows = []
    for b, biome in enumerate(('basement', 'postal')):
        for i, p in enumerate(PANELS):
            plate = {'x': 420, 'y': 180, 'w': 330, 'h': 90} if p.startswith('walk') else None
            rows.append({'id': f'{biome}_{p}', 'biome': biome, 'panel': p, 'file': f'{biome}/{p}.png', 'w': W, 'h': H,
                         'batch': 'PS1', 'floor_y': 1100, 'plate': plate})
            im = (images or {}).get(f'{biome}/{p}') or panel(b * 6 + i)
            (lib / biome).mkdir(parents=True, exist_ok=True)
            im.save(lib / biome / f'{p}.png')
    (lib / 'manifest.json').write_text(json.dumps({'schemaVersion': 1, 'library': 'portrait-stages',
                                                   'entries': rows if entries is None else entries}))
    return lib


def process(tree: Path) -> subprocess.CompletedProcess:
    if not (tree / 'src' / 'v04' / 'engine' / 'types.ts').exists():
        (tree / 'src' / 'v04' / 'engine').mkdir(parents=True, exist_ok=True)
        shutil.copy(REPO / 'src' / 'v04' / 'engine' / 'types.ts', tree / 'src' / 'v04' / 'engine' / 'types.ts')
    return subprocess.run([sys.executable, '-I', str(PROCESSOR), '--root', str(tree)], capture_output=True, text=True)


class PortraitStagesTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.tree = Path(self.tmp.name)
        self.v = load_portrait()
        self.v.REPO = self.tree
        self.v.LIBRARY = self.tree / 'art-source' / 'biome-library' / 'portrait'

    def tearDown(self):
        self.tmp.cleanup()

    def assertFails(self, message, strict=True):
        with self.assertRaises(AssertionError) as caught:
            self.v.validate('PS1', strict)
        self.assertIn(message, str(caught.exception))

    def test_empty_library_passes(self):
        self.v.validate(None)  # no portrait/manifest.json yet: PASS: 0 portrait stages
        with self.assertRaises(AssertionError):
            self.v.validate('PS1')

    def test_processor_and_validator(self):
        build(self.tree)
        run = process(self.tree)
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertIn('anomalies: none', run.stdout)
        lib = json.loads((self.tree / 'src' / 'v04' / 'engine' / 'artLibrary.json').read_text())['portraitStages']
        self.assertEqual(sorted(lib), ['basement', 'postal'])
        self.assertEqual(lib['postal']['walk_2'], {'w': W, 'h': H, 'floorY': 1100, 'plate': {'x': 420, 'y': 180, 'w': 330, 'h': 90}})
        self.assertEqual(lib['basement']['ceo'], {'w': W, 'h': H, 'floorY': 1100})
        for biome in ('basement', 'postal'):
            for p in PANELS:
                f = self.tree / 'src' / 'v04' / 'art' / 'v05' / 'stages' / 'portrait' / f'{biome}-{p}.webp'
                with Image.open(f) as im:
                    self.assertEqual(im.size, (W, H))
                self.assertLessEqual(f.stat().st_size, 350_000)
        self.v.validate('PS1', strict=True)
        again = process(self.tree)
        self.assertIn('encoded 0, unchanged 12', again.stdout)

    def test_seam_warns_then_fails_strict(self):
        build(self.tree, images={'postal/walk_3': panel(3, edge=(200, 40, 40))})
        self.assertEqual(process(self.tree).returncode, 0)
        self.v.validate('PS1', strict=False)  # warns, passes
        self.assertFails('walk seams')

    def test_failures(self):
        clear = panel(1)
        clear.putpixel((5, 5), (0, 0, 0, 0))
        build(self.tree, images={'basement/secret': clear})
        process(self.tree)
        self.assertFails('master must be opaque')
        shutil.rmtree(self.tree / 'art-source')
        rows = json.loads(build(self.tree).joinpath('manifest.json').read_text())['entries']
        cases = [(0, {'plate': None}, 'need a plate box'), (4, {'plate': {'x': 1, 'y': 1, 'w': 9, 'h': 9}}, 'plate is null on the secret room'),
                 (1, {'floor_y': 1600}, 'floor_y must be a row')]
        for index, change, message in cases:
            with self.subTest(message):
                edited = [dict(r) for r in rows]
                edited[index].update(change)
                build(self.tree, entries=edited)
                self.assertFails(message)
        ceo = {'id': 'sewer_ceo', 'biome': 'sewer', 'panel': 'ceo', 'file': 'sewer/ceo.png', 'w': W, 'h': H,
               'batch': 'PS2', 'floor_y': 1100, 'plate': None}
        with self.assertRaises(AssertionError) as caught:  # from PS2 the CEO room needs its plate (checked before the file)
            self.v.check_entry(ceo)
        self.assertIn('need a plate box', str(caught.exception))
        build(self.tree, images={'postal/ceo': panel(2).resize((1000, 1400))})
        self.assertFails('master must be a 1170×1560 PNG')


if __name__ == '__main__':
    unittest.main(verbosity=2)
