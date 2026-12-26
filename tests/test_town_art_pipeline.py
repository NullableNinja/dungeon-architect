#!/usr/bin/env python3
"""Town repaint pipeline (TOWN_ART_REQUEST sections 4 and 5) on small synthetic fixtures; no art is committed for them.

- tools/process-v05-art.py --root <fixture>: a manifest v2 with legacy T1 rows and an S1 repaint. The repainted Tavern
  takes its S1 canvas, emblem and door boxes into artLibrary.json `town` and drops the T1 mug (drawn on the old canvas);
  `edge: false` bases are not marked for the die-cut bake and `edge: true` ones are; the skyline depths and the fog are
  full-size strips; the chimney smoke (animated parts only) gets its canvas and part box; a legacy-only id (the ridge)
  stays.
- art-source/town-library/validate.py checks: the 512 px wrap test passes a seamless strip and fails a smeared or a
  stepped join; transparent sky at the join is not a smear; a lit layer must glow; the white-rim check fails a die-cut edge and passes a
  painted one; emblem and door boxes stay inside the canvas with the door on the ground; the repo library passes.

Run from the repo root: python3 -I tests/test_town_art_pipeline.py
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
VALIDATOR = REPO / 'art-source' / 'town-library' / 'validate.py'


def load_validator():
    sys.dont_write_bytecode = True  # importing a validator must not leave __pycache__ in art-source
    spec = importlib.util.spec_from_file_location('town_validate', VALIDATOR)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def noise(w: int, h: int, seed: int, alpha: np.ndarray | None = None) -> Image.Image:
    """Textured paint: per-pixel random mid tones, so any two neighbouring columns differ by about the same amount,
    the join included (a seamless strip)."""
    rng = np.random.default_rng(seed)
    px = np.empty((h, w, 4), np.uint8)
    px[..., :3] = rng.integers(70, 150, (h, w, 3))
    px[..., 3] = 255 if alpha is None else alpha
    return Image.fromarray(px, 'RGBA')


def facade(w: int, h: int, shade: int, lit: bool = False) -> Image.Image:
    """A facade on transparent: a wall from y=40 to the ground line, a window that lights up in the lit layer."""
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((10, 40, w - 11, h - 1), fill=(90 + shade, 50, 60, 255))
    d.rectangle((30, 70, 60, 110), fill=(240, 180, 60, 255) if lit else (30, 30, 50, 255))
    return im


def row(stem: str, pid: str, layer: str, w: int, h: int, batch: str, part=None, frame=None, **extra) -> dict:
    return {'file': f'src/v04/art/v05/town/{stem}.webp', 'id': pid, 'layer': layer, 'part': part, 'frame': frame,
            'w': w, 'h': h, 'batch': batch, **extra}


def build_town_fixture(tree: Path) -> None:
    (tree / 'src' / 'v04' / 'engine').mkdir(parents=True)
    shutil.copy(REPO / 'src' / 'v04' / 'engine' / 'types.ts', tree / 'src' / 'v04' / 'engine' / 'types.ts')
    lib = tree / 'art-source' / 'town-library'
    masters: dict[tuple[str, str], Image.Image] = {}
    entries = []

    def add(stem, pid, layer, im, batch, part=None, frame=None, **extra):
        masters[pid, stem] = im
        entries.append(row(stem, pid, layer, im.width, im.height, batch, part, frame, **extra))

    # legacy T1: the old Tavern (its canvas, a mug part) and the ridge strip, which no repaint replaces
    add('tavern-base', 'tavern', 'base', facade(88, 138, 0), 'T1')
    for n in (1, 2):
        mug = Image.new('RGBA', (88, 138), (0, 0, 0, 0))
        ImageDraw.Draw(mug).rectangle((14 + n, 120, 24 + n, 130), fill=(200, 200, 200, 255))
        add(f'tavern-mug-{n}', 'tavern', 'animated', mug, 'T1', 'mug', n)
    add('ridge-base', 'ridge', 'base', noise(350, 40, 1), 'T1')
    # S1: the repainted Tavern with its emblem and door, a mailbox asking for the edge, the strips and chimney smoke
    v2 = {'edge': False, 'emblem': None, 'door': None}
    add('tavern-base', 'tavern', 'base', facade(170, 225, 20), 'S1',
        **(v2 | {'emblem': {'x': 70, 'y': 60, 'w': 26, 'h': 32}, 'door': {'x': 69, 'y': 170, 'w': 32, 'h': 48}}))
    add('tavern-lit', 'tavern', 'lit', facade(170, 225, 20, lit=True), 'S1', **v2)
    for n in (1, 2, 3):
        smoke = Image.new('RGBA', (170, 225), (0, 0, 0, 0))
        ImageDraw.Draw(smoke).ellipse((110, 2 + n, 130, 20 + n), fill=(90, 90, 100, 160 + n))
        add(f'tavern-smoke-{n}', 'tavern', 'animated', smoke, 'S1', 'smoke', n, **v2)
    add('mailbox-base', 'mailbox', 'base', facade(30, 55, 40), 'S1', **(v2 | {'edge': True}))
    sky_alpha = np.zeros((130, 512), np.uint8)
    sky_alpha[50:] = 255  # roofs below, transparent sky above
    add('skyline-mid-base', 'skyline-mid', 'base', noise(512, 130, 2, sky_alpha), 'S1', **v2)
    fog = Image.new('RGBA', (512, 90), (200, 190, 210, 0))
    ImageDraw.Draw(fog).rectangle((0, 50, 511, 89), fill=(200, 190, 210, 90))
    add('fog-base', 'fog', 'base', fog, 'S1', **v2)
    for n in (1, 2, 3):
        rise = Image.new('RGBA', (40, 100), (0, 0, 0, 0))
        ImageDraw.Draw(rise).ellipse((8, 60 - 10 * n, 30, 90 - 10 * n), fill=(80, 80, 90, 150))
        add(f'chimney-smoke-rise-{n}', 'chimney-smoke', 'animated', rise, 'S1', 'rise', n, **v2)

    for (pid, stem), im in masters.items():
        (lib / pid).mkdir(parents=True, exist_ok=True)
        im.save(lib / pid / f'{stem}.png')
    (lib / 'manifest.json').write_text(json.dumps({'schemaVersion': 2, 'library': 'town', 'entries': entries}))


class TownProcessorTest(unittest.TestCase):
    def test_manifest_v2_on_a_fixture_tree(self):
        with tempfile.TemporaryDirectory() as tmp:
            tree = Path(tmp)
            build_town_fixture(tree)
            run = subprocess.run([sys.executable, '-I', str(PROCESSOR), '--root', str(tree)], capture_output=True, text=True)
            self.assertEqual(run.returncode, 0, run.stderr)
            self.assertIn('anomalies: none', run.stdout)
            town = json.loads((tree / 'src' / 'v04' / 'engine' / 'artLibrary.json').read_text())['town']
            out = tree / 'src' / 'v04' / 'art' / 'v05' / 'town'

            tavern = town['tavern']
            self.assertEqual((tavern['w'], tavern['h']), (170, 225))  # the S1 canvas, not the T1 one
            self.assertEqual(tavern['emblem'], {'x': 70, 'y': 60, 'w': 26, 'h': 32})
            self.assertEqual(tavern['door'], {'x': 69, 'y': 170, 'w': 32, 'h': 48})
            self.assertNotIn('baked', tavern)  # edge: false
            self.assertEqual(set(tavern['parts']), {'smoke'})  # the T1 mug is gone with its canvas
            self.assertFalse(list(out.glob('tavern-mug-*.webp')))
            self.assertLess(tavern['top'], 40)  # the smoke rises above the roof (the wall starts at 40)
            self.assertIn('lit', tavern)
            with Image.open(out / 'tavern-base.webp') as im:
                self.assertEqual(im.size, (170, 225))

            self.assertTrue(town['mailbox']['baked'])  # edge: true asks for the die-cut bake
            self.assertNotIn('emblem', town['mailbox'])

            for strip, size, mode in (('skyline-mid', (512, 130), 'RGBA'), ('fog', (512, 90), 'RGBA'), ('ridge', (350, 40), 'RGB')):
                self.assertEqual(town[strip], {'w': size[0], 'h': size[1]})  # strips: no top, no bake
                with Image.open(out / f'{strip}-base.webp') as im:
                    self.assertEqual((im.size, im.mode), (size, mode))  # alpha kept where the strip has it

            smoke = town['chimney-smoke']
            self.assertEqual((smoke['w'], smoke['h']), (40, 100))
            self.assertEqual(smoke['parts']['rise']['frames'], 3)
            self.assertNotIn('top', smoke)
            for n in (1, 2, 3):
                self.assertTrue((out / f'chimney-smoke-rise-{n}.webp').exists())

            again = subprocess.run([sys.executable, '-I', str(PROCESSOR), '--root', str(tree)], capture_output=True, text=True)
            self.assertIn('encoded 0,', again.stdout)


class TownValidatorChecksTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.v = load_validator()

    def setUp(self):
        self.v.STRICT = True  # the art-quality rules fail under --strict
        self.v.WARNINGS.clear()

    def test_art_quality_rules_warn_by_default(self):
        self.v.STRICT = False
        base = facade(120, 160, 10)
        flat = base.copy()
        ImageDraw.Draw(flat).rectangle((30, 70, 60, 110), fill=(120, 110, 60, 255))
        self.v.check_lit_glow(base, flat, 'flat')
        px = np.asarray(noise(1024, 160, 4)).copy()
        for x in list(range(0, 40)) + list(range(1024 - 40, 1024)):
            px[:, x, :3] = px[:, :, :3].mean((1,)).astype(np.uint8)
        self.v.check_seam(Image.fromarray(px, 'RGBA'), 'strip')
        details = [detail for _, detail in self.v.WARNINGS]
        self.assertTrue(any('lit windows do not glow' in d for d in details))
        self.assertTrue(any('smeared seam' in d for d in details))

    def assertSeamFails(self, image, message):
        with self.assertRaises(AssertionError) as caught:
            self.v.check_seam(image, 'strip')
        self.assertIn(message, str(caught.exception))

    def test_seamless_strip_passes(self):
        strip = noise(1024, 160, 3)
        self.assertEqual(len(self.v.seam_bands(strip)), 5)  # every band is textured and opaque
        self.v.check_seam(strip, 'strip')

    def test_smeared_join_fails(self):
        px = np.asarray(noise(1024, 160, 4)).copy()
        for x in list(range(0, 40)) + list(range(1024 - 40, 1024)):  # both ends blended into one flat stripe
            px[:, x, :3] = px[:, :, :3].mean((1,)).astype(np.uint8)
        self.assertSeamFails(Image.fromarray(px, 'RGBA'), 'smeared seam')

    def test_stepped_join_fails(self):
        px = np.asarray(noise(1024, 160, 5)).astype(np.int16)
        px[:, :, :3] = 110 + (px[:, :, :3] - 110) // 8  # faint texture
        px[:, :512, :3] += 60  # the left half brighter: a hard edge at the wrap
        self.assertSeamFails(Image.fromarray(px.clip(0, 255).astype(np.uint8), 'RGBA'), 'visible seam')

    def test_sky_at_the_join_is_not_a_smear(self):
        alpha = np.full((160, 1024), 255, np.uint8)
        alpha[:, :48] = alpha[:, -48:] = 0  # a gap between roofs right at the join
        self.assertEqual(self.v.seam_bands(noise(1024, 160, 6, alpha)), [])

    def test_white_rim(self):
        painted = facade(120, 160, 10)
        self.v.check_white_rim(painted, painted.getchannel('A'), 'painted')
        rimmed = painted.copy()
        ImageDraw.Draw(rimmed).rectangle((10, 40, 109, 159), outline=(255, 255, 255, 255), width=3)
        with self.assertRaises(AssertionError) as caught:
            self.v.check_white_rim(rimmed, rimmed.getchannel('A'), 'rimmed')
        self.assertIn('near-white run', str(caught.exception))

    def test_lit_layer_must_glow(self):
        base = facade(120, 160, 10)
        glowing = facade(120, 160, 10, lit=True)  # the window turns warm amber (L* about 78)
        self.v.check_lit_glow(base, glowing, 'glowing')
        flat = base.copy()
        ImageDraw.Draw(flat).rectangle((30, 70, 60, 110), fill=(120, 110, 60, 255))  # a dull ochre fill, no light
        with self.assertRaises(AssertionError) as caught:
            self.v.check_lit_glow(base, flat, 'flat')
        self.assertIn('lit windows do not glow', str(caught.exception))

    def test_emblem_and_door_boxes(self):
        base = row('tavern-base', 'tavern', 'base', 680, 900, 'S1', edge=False,
                   emblem={'x': 286, 'y': 481, 'w': 107, 'h': 129}, door={'x': 276, 'y': 679, 'w': 128, 'h': 191})
        self.v.check_repaint_geometry(base)
        for change, message in (({'door': {'x': 276, 'y': 600, 'w': 128, 'h': 191}}, 'within 40 px of the ground'),
                                ({'emblem': {'x': 600, 'y': 481, 'w': 107, 'h': 129}}, 'x bounds'),
                                ({'emblem': None}, 'invalid box')):
            with self.assertRaises(AssertionError) as caught:
                self.v.check_repaint_geometry(base | change)
            self.assertIn(message, str(caught.exception))
        lit = row('tavern-lit', 'tavern', 'lit', 680, 900, 'S1', edge=False, emblem=None, door=None)
        self.v.check_repaint_geometry(lit)
        with self.assertRaises(AssertionError):
            self.v.check_repaint_geometry(lit | {'door': base['door']})  # boxes live on the base row only

    def test_repo_library_passes(self):
        run = subprocess.run([sys.executable, '-I', str(VALIDATOR)], cwd=REPO, capture_output=True, text=True)
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertIn('PASS:', run.stdout)


if __name__ == '__main__':
    unittest.main(verbosity=2)
