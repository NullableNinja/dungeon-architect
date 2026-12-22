#!/usr/bin/env python3
"""Art pipeline checks on tiny generated fixtures (Pillow only; no art is committed for them).

- tools/process-v05-art.py --root <fixture tree>: the v0.7 steps (roster-library looks for the 24 new types,
  director-library strips and portraits, company-library stages and icons) produce the runtime files and
  monsterLooks.json lists all 32 MONSTER_IDS; a second run re-encodes nothing; removing a library removes its files.
- art-source/fx-library/validate.py accepts batch 1 alone, batch 1 + a complete batch 2 (fx_career_01), and
  rejects an incomplete batch 2.

Run from the repo root: python3 -I tests/test_art_processor.py
"""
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
THEMES = ['basement', 'crypt', 'vault', 'sewer', 'foundry', 'tower']


def figure(sheet: Image.Image, cell: int, size: int, columns: int, shade: int) -> dict:
    """Draw a distinct padded blob into `cell` of a sheet; returns the manifest rect."""
    x, y = cell % columns * size, cell // columns * size
    pad = size // 8 + shade % 5
    ImageDraw.Draw(sheet).ellipse((x + pad, y + pad, x + size - pad - 2, y + size - pad // 2 - 2),
                                  fill=(40 + shade * 9 % 200, 20, 200 - shade * 7 % 150, 255))
    return {'cell': cell, 'x': x, 'y': y, 'width': size, 'height': size}


def save(im: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, 'WEBP', lossless=True)


def run(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, '-I', *args], capture_output=True, text=True)


def build_fixture(tree: Path) -> None:
    (tree / 'src' / 'v04' / 'engine').mkdir(parents=True)
    shutil.copy(REPO / 'src' / 'v04' / 'engine' / 'types.ts', tree / 'src' / 'v04' / 'engine' / 'types.ts')
    art = tree / 'art-source'

    # Roster library (doc 29 §5): one sheet, hellhound looks 01 and 02 on row 0, plus one badly named look.
    sheet = Image.new('RGBA', (1024, 1536), (0, 0, 0, 0))
    chars = []
    for look in range(2):
        idle, action = figure(sheet, 2 * look, 256, 4, 2 * look), figure(sheet, 2 * look + 1, 256, 4, 2 * look + 1)
        chars.append({'id': f'hellhound_courier_0{look + 1}', 'kind': 'combat_monster', 'monsterId': 'hellhound_courier',
                      'sheetId': 'roster_01', 'facing': 'right', 'actionHint': 'Lunging bite',
                      'frames': [{'pose': 'idle', **idle}, {'pose': 'action', **action}]})
    bad_idle, bad_action = figure(sheet, 4, 256, 4, 9), figure(sheet, 5, 256, 4, 10)
    chars.append({'id': 'hellhound_courier_9', 'kind': 'combat_monster', 'monsterId': 'hellhound_courier', 'sheetId': 'roster_01',
                  'frames': [{'pose': 'idle', **bad_idle}, {'pose': 'action', **bad_action}]})
    save(sheet, art / 'roster-library' / 'roster_01.webp')
    (art / 'roster-library' / 'manifest.json').write_text(json.dumps({
        'schemaVersion': 1, 'monsterCounts': {'hellhound_courier': 2},
        'sheets': [{'id': 'roster_01', 'file': 'roster_01.webp', 'batch': 1}], 'characters': chars}))

    # Director library (doc 29 §4): Basement only (512 px cells) and its portrait.
    dirs = Image.new('RGBA', (1024, 1536), (0, 0, 0, 0))
    idle, action = figure(dirs, 0, 512, 2, 1), figure(dirs, 1, 512, 2, 2)
    save(dirs, art / 'director-library' / 'directors_01.webp')
    portraits = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    bust = figure(portraits, 0, 256, 4, 3)
    save(portraits, art / 'director-library' / 'portraits.webp')
    (art / 'director-library' / 'manifest.json').write_text(json.dumps({
        'schemaVersion': 1, 'library': 'director-library',
        'sheets': [{'id': 'directors_01', 'file': 'directors_01.webp', 'batch': 1}, {'id': 'portraits', 'file': 'portraits.webp', 'batch': 1}],
        'entries': [
            {'id': 'director_basement', 'kind': 'director', 'themeId': 'basement', 'sheetId': 'directors_01',
             'frames': [{'pose': 'idle', **idle}, {'pose': 'action', **action}]},
            {'id': 'portrait_lord_basement', 'kind': 'portrait', 'themeId': 'basement', 'sheetId': 'portraits',
             'frames': [{'pose': 'portrait', **bust}]},
        ]}))

    # Company library (doc 29 §6-§10): an audit stage (whole image) and one career badge cell.
    save(Image.new('RGB', (1536, 1024), (60, 50, 70)), art / 'company-library' / 'audit' / 'stage_weapon.webp')
    badges = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
    cell = figure(badges, 0, 256, 4, 4)
    save(badges, art / 'company-library' / 'careers' / 'badges.webp')
    (art / 'company-library' / 'manifest.json').write_text(json.dumps({
        'schemaVersion': 1, 'library': 'company-library',
        'sheets': [{'id': 'stage_weapon', 'file': 'audit/stage_weapon.webp', 'batch': 3}, {'id': 'badges', 'file': 'careers/badges.webp', 'batch': 2}],
        'entries': [
            {'id': 'audit_weapon', 'kind': 'stage', 'slot': 'weapon', 'sheetId': 'stage_weapon'},
            {'id': 'grade_0', 'kind': 'badge', 'gradeIndex': 0, 'sheetId': 'badges', 'frames': [cell]},
        ]}))


class ProcessorTest(unittest.TestCase):
    def test_v07_steps_on_a_fixture_tree(self):
        with tempfile.TemporaryDirectory() as tmp:
            tree = Path(tmp)
            build_fixture(tree)
            first = run(str(PROCESSOR), '--root', str(tree))
            self.assertEqual(first.returncode, 0, first.stderr)
            out = tree / 'src' / 'v04' / 'art' / 'v05'

            looks = json.loads((tree / 'src' / 'v04' / 'engine' / 'monsterLooks.json').read_text())
            self.assertEqual(len(looks['monsters']), 32)  # every MONSTER_IDS type, even without art
            self.assertEqual(looks['monsters']['hellhound_courier'], ['hellhound_courier_01', 'hellhound_courier_02'])
            self.assertEqual(looks['monsters']['goblin_grunt'], [])
            self.assertEqual(looks['hints']['hellhound_courier_01'], 'Lunging bite')
            self.assertIn('hellhound_courier_9: roster look ids', first.stdout)
            for look in ('hellhound_courier_01', 'hellhound_courier_02'):
                with Image.open(out / 'monsters' / f'{look}.webp') as im:
                    self.assertEqual(im.size, (512, 256))
            self.assertFalse((out / 'monsters' / 'hellhound_courier_9.webp').exists())

            with Image.open(out / 'directors' / 'basement.webp') as im:
                self.assertEqual(im.size, (1024, 512))
                self.assertIsNotNone(im.convert('RGBA').getchannel('A').crop((512, 0, 1024, 512)).getbbox())
            with Image.open(out / 'directors' / 'portrait_basement.webp') as im:
                self.assertEqual(im.size, (256, 256))
            self.assertIn('director-library: no director_crypt', first.stdout)

            with Image.open(out / 'company' / 'audit_weapon.webp') as im:
                self.assertEqual(im.size, (960, 640))
            with Image.open(out / 'company' / 'grade_0.webp') as im:
                self.assertEqual(im.size, (128, 128))

            again = run(str(PROCESSOR), '--root', str(tree))
            self.assertEqual(again.returncode, 0, again.stderr)
            self.assertIn('encoded 0,', again.stdout)

            shutil.rmtree(tree / 'art-source' / 'roster-library')
            shutil.rmtree(tree / 'art-source' / 'director-library')
            gone = run(str(PROCESSOR), '--root', str(tree))
            self.assertEqual(gone.returncode, 0, gone.stderr)
            self.assertFalse((out / 'monsters' / 'hellhound_courier_01.webp').exists())
            self.assertFalse((out / 'directors' / 'basement.webp').exists())
            looks = json.loads((tree / 'src' / 'v04' / 'engine' / 'monsterLooks.json').read_text())
            self.assertEqual(looks['monsters']['hellhound_courier'], [])


def career_sheet(lib: Path, manifest: dict, rows: int = 3) -> None:
    sheet = Image.new('RGBA', (1024, 1536), (0, 0, 0, 0))
    names = ['grade_up', 'rarity_promotion', 'career_renewal']
    for row in range(rows):
        frames = [{'frame': i, **figure(sheet, row * 4 + i, 256, 4, row * 4 + i)} for i in range(4)]
        manifest['entries'].append({'id': names[row], 'name': names[row].replace('_', ' ').title(), 'sheetId': 'fx_career_01', 'row': row,
                                    'kind': 'impact', 'tier': 'approved-upcoming', 'skillId': None, 'evolved': False, 'statusId': None,
                                    'combo': None, 'element': 'magic', 'fps': 12, 'loop': False, 'anchor': 'center', 'frames': frames})
    manifest['sheets'].append({'id': 'fx_career_01', 'file': 'fx_career_01.webp', 'batch': 2, 'width': 1024, 'height': 1536,
                               'columns': 4, 'rows': 6, 'frameWidth': 256, 'frameHeight': 256, 'entryCount': 3})
    sheet.save(lib / 'fx_career_01.webp', 'WEBP', lossless=True)
    (lib / 'manifest.json').write_text(json.dumps(manifest))


class FxValidatorTest(unittest.TestCase):
    def copy_library(self, tmp: str) -> tuple[Path, dict]:
        lib = Path(tmp) / 'fx-library'
        shutil.copytree(REPO / 'art-source' / 'fx-library', lib, ignore=shutil.ignore_patterns('*.md'))
        return lib, json.loads((lib / 'manifest.json').read_text())

    def test_batch_one_alone_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            lib, _ = self.copy_library(tmp)
            r = run(str(lib / 'validate.py'))
            self.assertEqual(r.returncode, 0, r.stderr)
            self.assertIn('PASS: 5 RGBA', r.stdout)

    def test_complete_batch_two_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            lib, manifest = self.copy_library(tmp)
            career_sheet(lib, manifest)
            r = run(str(lib / 'validate.py'))
            self.assertEqual(r.returncode, 0, r.stderr)
            self.assertIn('PASS: 6 RGBA 1024×1536 sheets (batch 1 + 2), 33 exact effect IDs, 116', r.stdout)

    def test_incomplete_batch_two_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            lib, manifest = self.copy_library(tmp)
            career_sheet(lib, manifest, rows=2)
            r = run(str(lib / 'validate.py'))
            self.assertNotEqual(r.returncode, 0)
            self.assertIn('AssertionError', r.stderr)


if __name__ == '__main__':
    unittest.main(verbosity=2)
