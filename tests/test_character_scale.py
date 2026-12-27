#!/usr/bin/env python3
"""True-scale characters (art-source/character-scale/CHARACTERS.md) on synthetic fixtures.

- art-source/character-scale/validate.py: a knight (medium, 420 px) and an ogre look (large, 588 px) drawn on the floor
  line pass; floating feet, a wrong height for the size class, a look id that does not exist, a cell without the edge
  margin and a painted white rim each fail with their reason;
- tools/process-v05-art.py --root <fixture>: a character-scale look replaces its runtime strip at 512 x 256, and
  lookMetrics.json measures it (its art bottom on the floor line, 720/768 of the cell).

Run from the repo root: python3 -I tests/test_character_scale.py
"""
import importlib.util
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image, ImageDraw

REPO = Path(__file__).resolve().parent.parent
PROCESSOR = REPO / 'tools' / 'process-v05-art.py'
CELL, FLOOR, HUMAN = 768, 720, 420


def load_validator():
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location('cs_validate', REPO / 'art-source' / 'character-scale' / 'validate.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def figure(height: int, floor: int = FLOOR, left: int = 260, colour=(150, 90, 60, 255), rim=False) -> Image.Image:
    """A 1536 x 768 strip: a body `height` px tall standing on `floor` in both cells (the action cell leans a little)."""
    strip = Image.new('RGBA', (2 * CELL, CELL), (0, 0, 0, 0))
    d = ImageDraw.Draw(strip)
    for cell, lean in ((0, 0), (1, 30)):
        x = cell * CELL + left + lean
        d.rectangle((x, floor - height, x + 240, floor - 1), fill=colour)
        if rim:
            d.rectangle((x, floor - height, x + 240, floor - 1), outline=(255, 252, 245, 255), width=4)
    return strip


def write_tree(tree: Path, strips: dict, entries: list):
    (tree / 'src' / 'v04' / 'engine').mkdir(parents=True, exist_ok=True)
    (tree / 'src' / 'v04' / 'content' / 'looks').mkdir(parents=True, exist_ok=True)
    shutil.copy(REPO / 'src' / 'v04' / 'engine' / 'types.ts', tree / 'src' / 'v04' / 'engine' / 'types.ts')
    shutil.copy(REPO / 'src' / 'v04' / 'content' / 'looks' / 'sizes.json', tree / 'src' / 'v04' / 'content' / 'looks' / 'sizes.json')
    (tree / 'src' / 'v04' / 'engine' / 'appearances.json').write_text(json.dumps({'knight': ['knight_a_01']}))
    (tree / 'src' / 'v04' / 'engine' / 'monsterLooks.json').write_text(json.dumps({'monsters': {'ogre_bouncer': ['ogre_bouncer_a_01']}, 'staff': [], 'hints': {}}))
    lib = tree / 'art-source' / 'character-scale'
    shutil.rmtree(lib, ignore_errors=True)
    lib.mkdir(parents=True)
    for look, im in strips.items():
        im.save(lib / f'{look}.png')
    (lib / 'manifest.json').write_text(json.dumps({'schemaVersion': 1, 'library': 'character-scale', 'entries': entries}))


KNIGHT = {'look': 'knight_a_01', 'kind': 'hero', 'id': 'knight', 'file': 'knight_a_01.png', 'batch': 'CS1'}
OGRE = {'look': 'ogre_bouncer_a_01', 'kind': 'monster', 'id': 'ogre_bouncer', 'file': 'ogre_bouncer_a_01.png', 'batch': 'CS1'}


class CharacterScaleTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.tree = Path(self.tmp.name)
        self.v = load_validator()
        self.v.REPO = self.tree
        self.v.LIBRARY = self.tree / 'art-source' / 'character-scale'

    def tearDown(self):
        self.tmp.cleanup()

    def good(self):
        return {'knight_a_01': figure(HUMAN), 'ogre_bouncer_a_01': figure(round(1.4 * HUMAN), colour=(90, 120, 70, 255))}

    def assertFails(self, message):
        with self.assertRaises(AssertionError) as caught:
            self.v.validate('CS1')
        self.assertIn(message, str(caught.exception))

    def test_validator(self):
        write_tree(self.tree, self.good(), [KNIGHT, OGRE])
        self.v.validate('CS1')
        cases = [({'knight_a_01': figure(HUMAN, floor=680)}, 'want the floor at 720'),
                 ({'ogre_bouncer_a_01': figure(HUMAN)}, 'want 588'),
                 ({'knight_a_01': figure(HUMAN, left=8)}, 'keep 27 px clear'),
                 ({'knight_a_01': figure(HUMAN, rim=True)}, 'near-white run')]
        for change, message in cases:
            with self.subTest(message):
                write_tree(self.tree, self.good() | change, [KNIGHT, OGRE])
                self.assertFails(message)
        write_tree(self.tree, self.good(), [KNIGHT, OGRE | {'look': 'ogre_bouncer_a_09', 'file': 'ogre_bouncer_a_09.png'}])
        self.assertFails('not an existing monster look')

    def test_processor_replaces_the_look(self):
        write_tree(self.tree, self.good(), [KNIGHT, OGRE])
        run = subprocess.run([sys.executable, '-I', str(PROCESSOR), '--root', str(self.tree)], capture_output=True, text=True)
        self.assertEqual(run.returncode, 0, run.stderr)
        self.assertIn('anomalies: none', run.stdout)
        out = self.tree / 'src' / 'v04' / 'art' / 'v05'
        with Image.open(out / 'monsters' / 'ogre_bouncer_a_01.webp') as im:
            self.assertEqual(im.size, (512, 256))
        metrics = json.loads((self.tree / 'src' / 'v04' / 'engine' / 'lookMetrics.json').read_text())
        top, bottom = metrics['monsters']['ogre_bouncer_a_01']
        self.assertAlmostEqual(bottom, FLOOR / CELL, delta=0.01)  # feet on the shared floor line
        self.assertAlmostEqual(bottom - top, 1.4 * HUMAN / CELL, delta=0.01)
        k_top, k_bottom = metrics['characters']['knight_a_01']
        self.assertAlmostEqual(k_bottom - k_top, HUMAN / CELL, delta=0.01)


if __name__ == '__main__':
    unittest.main(verbosity=2)
