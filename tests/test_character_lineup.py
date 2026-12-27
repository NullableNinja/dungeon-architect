#!/usr/bin/env python3
"""Check the approved lineup masters and lossless runtime strips after processing."""
import hashlib
import json
import unittest
from pathlib import Path

from PIL import Image

REPO = Path(__file__).resolve().parent.parent
SOURCE = REPO / 'art-source' / 'character-library'
RUNTIME = REPO / 'src' / 'v04' / 'art'
CELL = 768
BASELINE = 720


class CharacterLineupTest(unittest.TestCase):
    def test_approved_geometry_and_runtime_pixels(self):
        lineup = json.loads((SOURCE / 'manifest.json').read_text())
        originals = {entry['id']: entry for entry in lineup['entries']}
        strips = SOURCE / 'draft-strips'
        manifest = json.loads((strips / 'manifest.json').read_text())
        self.assertEqual(manifest['frameOrder'], ['idle', 'action'])
        self.assertEqual(manifest['floorExclusive'], BASELINE)
        known = {
            'slime_intern': ('slime_intern_a_01', 190),
            'goblin_grunt': ('goblin_grunt_a_01', 295),
            'cleric': ('cleric_a_01', 420),
            'paladin': ('paladin_a_01', 420),
            'ogre_bouncer': ('ogre_bouncer_a_01', 590),
        }
        self.assertEqual({entry['id']: (entry['look'], entry['pixelHeight']) for entry in manifest['entries']}, known)
        baked = json.loads((RUNTIME / 'paper-baked.json').read_text())
        self.assertNotIn('v05/lineup', baked)
        for entry in manifest['entries']:
            with self.subTest(look=entry['look']):
                master = strips / entry['file']
                self.assertEqual(hashlib.sha256(master.read_bytes()).hexdigest(), entry['sha256'])
                path = RUNTIME / 'v05' / 'lineup' / f"{entry['look']}.webp"
                with Image.open(master) as approved, Image.open(path) as runtime:
                    self.assertEqual(approved.mode, 'RGBA')
                    self.assertEqual(runtime.mode, 'RGBA')
                    self.assertEqual(approved.size, (2 * CELL, CELL))
                    self.assertEqual(runtime.size, approved.size)
                    mask = approved.getchannel('A')
                    self.assertEqual(runtime.getchannel('A').tobytes(), mask.tobytes())
                    visible = mask.point(lambda alpha: 255 if alpha else 0)
                    black = Image.new('RGB', approved.size)
                    source_pixels = Image.composite(approved.convert('RGB'), black, visible)
                    runtime_pixels = Image.composite(runtime.convert('RGB'), black, visible)
                    self.assertEqual(source_pixels.tobytes(), runtime_pixels.tobytes())
                    idle = approved.crop((0, 0, CELL, CELL))
                    with Image.open(SOURCE / originals[entry['id']]['file']) as raw:
                        expected = raw.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if entry['idleMirrored'] else raw
                        self.assertEqual(idle.tobytes(), expected.tobytes())
                    for i, expected in enumerate(entry['alphaBoxes']):
                        frame = mask.crop((i * CELL, 0, (i + 1) * CELL, CELL))
                        left, top, right, bottom = frame.getbbox()
                        self.assertEqual([left, top, right, bottom], expected)
                        self.assertEqual(bottom, BASELINE)
                        self.assertEqual(bottom - top, entry['pixelHeight'])
                        self.assertLessEqual(abs(left + right - CELL), 1)


if __name__ == '__main__':
    unittest.main(verbosity=2)
