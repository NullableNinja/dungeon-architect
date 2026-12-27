#!/usr/bin/env python3
"""Stream A1 intake (spec-driven art libraries: the Bestiary B1 and the live events E1) on synthetic fixtures.

- art-source/intake/validate_intake.py on a fixture library: a complete batch passes; a wrong size, a painted white
  rim, a sticker with no room for the baked edge, a frame whose window is not clear, a duplicate frame, a missing
  master and an incomplete batch each fail with their reason;
- tools/process-v05-art.py --root <fixture>: the library's runtime files at the spec's runtime sizes, opaque rows
  without alpha, and artLibrary.json[key] with frames, the window and the slice scaled, and `baked` for edge rows;
- the shipped specs: bestiary-library B1 has doc 75's 19 P1 files, events-library E1 the 31 MVP files, every window
  and slice fits its canvas, and no spec key clashes with an existing artLibrary.json section.

Run from the repo root: python3 -I tests/test_art_intake.py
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


def load_validator():
    sys.dont_write_bytecode = True  # importing a validator must not leave __pycache__ in art-source
    spec = importlib.util.spec_from_file_location('validate_intake', REPO / 'art-source' / 'intake' / 'validate_intake.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


SPEC = {'schemaVersion': 1, 'library': 'demo-library', 'key': 'demo', 'runtime': 'src/v04/art/v05/demo', 'batches': {
    'D1': [
        {'id': 'frame', 'w': 120, 'h': 120, 'alpha': 'clear', 'edge': False, 'window': {'x': 20, 'y': 20, 'w': 80, 'h': 80}},
        {'id': 'badge', 'w': 64, 'h': 64, 'alpha': 'clear', 'edge': True, 'runtime': [32, 32]},
        {'id': 'paper', 'w': 200, 'h': 300, 'alpha': 'opaque', 'edge': False, 'slice': 40, 'runtime': [100, 150]},
        {'id': 'cup', 'w': 24, 'h': 40, 'alpha': 'clear', 'edge': False, 'frames': 2},
    ],
    'D2': [{'id': 'later', 'w': 32, 'h': 32, 'alpha': 'clear', 'edge': False}],
}}


def masters() -> dict[str, Image.Image]:
    frame = Image.new('RGBA', (120, 120), (0, 0, 0, 0))
    ImageDraw.Draw(frame).rectangle((2, 2, 117, 117), fill=(150, 110, 60, 255))
    ImageDraw.Draw(frame).rectangle((20, 20, 99, 99), fill=(0, 0, 0, 0))
    badge = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
    ImageDraw.Draw(badge).ellipse((12, 12, 51, 51), fill=(180, 60, 60, 255))
    paper = Image.new('RGBA', (200, 300), (220, 200, 160, 255))
    ImageDraw.Draw(paper).rectangle((0, 0, 199, 299), outline=(120, 90, 50, 255), width=10)
    cups = []
    for n in (1, 2):
        cup = Image.new('RGBA', (24, 40), (0, 0, 0, 0))
        ImageDraw.Draw(cup).rectangle((2, 10, 21, 39), fill=(60 + 40 * n, 70, 90, 255))
        cups.append(cup)
    return {'frame.png': frame, 'badge.png': badge, 'paper.png': paper, 'cup-1.png': cups[0], 'cup-2.png': cups[1]}


def write_library(art: Path, images: dict[str, Image.Image] | None = None, entries: list | None = None) -> Path:
    lib = art / 'demo-library'
    lib.mkdir(parents=True, exist_ok=True)
    (lib / 'spec.json').write_text(json.dumps(SPEC))
    for name, im in (masters() if images is None else images).items():
        im.save(lib / name)
    v = load_validator()
    rows = list(v.expected(SPEC, 'D1')) if entries is None else entries
    (lib / 'manifest.json').write_text(json.dumps({'schemaVersion': 1, 'library': 'demo-library', 'entries': rows}))
    return lib


class IntakeValidatorTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.art = Path(self.tmp.name) / 'art-source'
        self.v = load_validator()
        self.v.ART = self.art

    def tearDown(self):
        self.tmp.cleanup()

    def assertFails(self, message, batch=None):
        with self.assertRaises(AssertionError) as caught:
            self.v.validate('demo-library', batch)
        self.assertIn(message, str(caught.exception))

    def test_empty_library_passes(self):
        lib = self.art / 'demo-library'
        lib.mkdir(parents=True)
        (lib / 'spec.json').write_text(json.dumps(SPEC))
        self.v.validate('demo-library')  # no manifest yet: PASS: 0 files (the release gate runs every validator)
        with self.assertRaises(AssertionError):
            self.v.validate('demo-library', 'D1')

    def test_complete_batch_passes(self):
        write_library(self.art)
        self.v.validate('demo-library')
        self.v.validate('demo-library', 'D1')

    def test_failures(self):
        good = masters()
        cases = [
            ({'frame.png': good['frame.png'].resize((100, 100))}, 'want 120×120'),
            ({'badge.png': Image.new('RGBA', (64, 64), (180, 60, 60, 255))}, 'clear master needs'),
            ({'cup-2.png': good['cup-1.png']}, 'duplicate frame'),
        ]
        rim = good['badge.png'].copy()
        ImageDraw.Draw(rim).ellipse((12, 12, 51, 51), outline=(255, 252, 245, 255), width=3)
        cases.append(({'badge.png': rim}, 'near-white run'))
        tight = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
        ImageDraw.Draw(tight).ellipse((0, 4, 60, 60), fill=(180, 60, 60, 255))
        cases.append(({'badge.png': tight}, 'clear margin for the baked die-cut edge'))
        filled = good['frame.png'].copy()
        ImageDraw.Draw(filled).rectangle((50, 50, 60, 60), fill=(10, 10, 10, 255))
        cases.append(({'frame.png': filled}, 'window must be fully clear'))
        for change, message in cases:
            with self.subTest(message):
                shutil.rmtree(self.art, ignore_errors=True)
                write_library(self.art, good | change)
                self.assertFails(message)

    def test_inventory(self):
        lib = write_library(self.art)
        (lib / 'cup-2.png').unlink()
        self.assertFails('master files differ')
        rows = list(self.v.expected(SPEC, 'D1'))
        write_library(self.art, entries=rows[:-1])
        self.assertFails('the delivered batches need')
        write_library(self.art, entries=[{**rows[0], 'batch': 'D2'}])
        self.assertFails('complete batches in order')
        self.assertRaises(AssertionError, self.v.validate, 'demo-library', 'D2')


class IntakeProcessorTest(unittest.TestCase):
    def test_processor_on_a_fixture_tree(self):
        with tempfile.TemporaryDirectory() as tmp:
            tree = Path(tmp)
            (tree / 'src' / 'v04' / 'engine').mkdir(parents=True)
            shutil.copy(REPO / 'src' / 'v04' / 'engine' / 'types.ts', tree / 'src' / 'v04' / 'engine' / 'types.ts')
            write_library(tree / 'art-source')
            run = subprocess.run([sys.executable, '-I', str(PROCESSOR), '--root', str(tree)], capture_output=True, text=True)
            self.assertEqual(run.returncode, 0, run.stderr)
            self.assertIn('anomalies: none', run.stdout)
            demo = json.loads((tree / 'src' / 'v04' / 'engine' / 'artLibrary.json').read_text())['demo']
            self.assertEqual(demo, {
                'badge': {'w': 32, 'h': 32, 'baked': True},
                'cup': {'w': 24, 'h': 40, 'frames': 2},
                'frame': {'w': 120, 'h': 120, 'window': {'x': 20, 'y': 20, 'w': 80, 'h': 80}},
                'paper': {'w': 100, 'h': 150, 'slice': 20},
            })
            out = tree / 'src' / 'v04' / 'art' / 'v05' / 'demo'
            for stem, size, mode in (('badge', (32, 32), 'RGBA'), ('paper', (100, 150), 'RGB'), ('cup-2', (24, 40), 'RGBA')):
                with Image.open(out / f'{stem}.webp') as im:
                    self.assertEqual((im.size, im.mode), (size, mode))
            again = subprocess.run([sys.executable, '-I', str(PROCESSOR), '--root', str(tree)], capture_output=True, text=True)
            self.assertIn('encoded 0,', again.stdout)


class ShippedSpecsTest(unittest.TestCase):
    def test_specs(self):
        v = load_validator()
        counts = {}
        for library in ('bestiary-library', 'events-library'):
            spec = v.load(REPO / 'art-source' / library)
            for batch in spec['batches']:
                counts[library, batch] = len(list(v.expected(spec, batch)))
            for row in (r for rows in spec['batches'].values() for r in rows):
                if row.get('window'):
                    b = row['window']
                    self.assertLessEqual(b['x'] + b['w'], row['w'], row['id'])
                    self.assertLessEqual(b['y'] + b['h'], row['h'], row['id'])
                if row.get('slice'):
                    self.assertLess(row['slice'], min(row['w'], row['h']) / 2, row['id'])
                if row.get('runtime'):
                    self.assertAlmostEqual(row['runtime'][0] / row['w'], row['runtime'][1] / row['h'], 3, row['id'])
            sections = set(json.loads((REPO / 'src' / 'v04' / 'engine' / 'artLibrary.json').read_text()))
            self.assertNotIn(spec['key'], sections)
        self.assertEqual(counts, {('bestiary-library', 'B1'): 19, ('events-library', 'E1'): 31})


if __name__ == '__main__':
    unittest.main(verbosity=2)
