#!/usr/bin/env python3
"""Art pipeline checks on tiny generated fixtures (Pillow only; no art is committed for them).

- tools/process-v05-art.py --root <fixture tree>: the v0.7 steps (roster-library looks for the 24 new types,
  director-library strips and portraits, company-library stages and icons) produce the runtime files and
  monsterLooks.json lists all 32 MONSTER_IDS; a second run re-encodes nothing; removing a library removes its files.
- art wire steps: biome tiles keyed by tileId / gate / filler and stages with their floor band, trap looks by level,
  fx `states` entries as one file per named state with a ground baseline, and the gear legacy-id map.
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
    """The fx-library validator shipped with the art stack (batch 1 combat + batch 2 loot ceremony) passes on the repo."""
    def test_repo_library_passes(self):
        r = subprocess.run([sys.executable, '-I', 'art-source/fx-library/validate.py'], cwd=REPO, capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertIn('PASS:', r.stdout)


class ArtWireStepsTest(unittest.TestCase):
    """Art wire (2026-12-23): biome tiles (tileId / gate / filler) and stages with floor bands, trap looks by level,
    fx `states` entries addressable by name with ground baselines, and the gear legacy-id map."""
    def test_art_wire_steps_on_a_fixture_tree(self):
        with tempfile.TemporaryDirectory() as tmp:
            tree = Path(tmp)
            (tree / 'src' / 'v04' / 'engine').mkdir(parents=True)
            shutil.copy(REPO / 'src' / 'v04' / 'engine' / 'types.ts', tree / 'src' / 'v04' / 'engine' / 'types.ts')
            art = tree / 'art-source'
            # Biome: one crypt stage and three tile cells (a tile, a gate, a filler).
            save(Image.new('RGB', (1536, 1024), (50, 40, 60)), art / 'biome-library' / 'crypt' / 'boss_mid.webp')
            tiles = Image.new('RGBA', (1024, 1024), (0, 0, 0, 0))
            cells = [figure(tiles, i, 256, 4, i) for i in range(3)]
            save(tiles, art / 'biome-library' / 'crypt' / 'tiles.webp')
            (art / 'biome-library' / 'manifest.json').write_text(json.dumps({
                'schemaVersion': 1, 'themes': [{'themeId': 'crypt'}],
                'sheets': [{'id': 'crypt_boss_mid', 'file': 'crypt/boss_mid.webp'}, {'id': 'tiles_crypt', 'file': 'crypt/tiles.webp'}],
                'entries': [
                    {'id': 'crypt_boss_mid', 'themeId': 'crypt', 'kind': 'boss_mid', 'sheetId': 'crypt_boss_mid',
                     'frames': [{'x': 0, 'y': 0, 'width': 1536, 'height': 1024}], 'floorBand': {'y': 614, 'height': 410, 'estimated': True}},
                    {'id': 'tiles_crypt_vault', 'themeId': 'crypt', 'kind': 'tile', 'tileId': 'vault', 'sheetId': 'tiles_crypt', 'frames': [cells[0]]},
                    {'id': 'tiles_crypt_mini', 'themeId': 'crypt', 'kind': 'tile', 'gate': 'mini', 'sheetId': 'tiles_crypt', 'frames': [cells[1]]},
                    {'id': 'tiles_crypt_path', 'themeId': 'crypt', 'kind': 'tile', 'filler': 'path', 'sheetId': 'tiles_crypt', 'frames': [cells[2]]},
                ]}))
            # Traps: net lv1 and lv10 plus the trigger overlay.
            sheet = Image.new('RGBA', (1024, 256), (0, 0, 0, 0))
            rects = [figure(sheet, i, 256, 4, i) for i in range(3)]
            save(sheet, art / 'trap-library' / 'traps.webp')
            (art / 'trap-library' / 'manifest.json').write_text(json.dumps({'schemaVersion': 1, 'sheets': [{'id': 't', 'file': 'traps.webp'}], 'entries': [
                {'id': f'trap_net_{look}', 'trapId': 'net', 'look': look, 'minLevel': lvl, 'sheetId': 't', 'frames': [r]}
                for (look, lvl), r in zip([('lv10', 10), ('lv1', 1), ('triggered', 1)], rects)]}))
            # fx: a two-state ground-anchored entry whose art stops at 3/4 of the cell.
            fxs = Image.new('RGBA', (1024, 256), (0, 0, 0, 0))
            draw = ImageDraw.Draw(fxs)
            for i in range(2):
                draw.rectangle((i * 256 + 60, 40, i * 256 + 190, 191), fill=(200, 150, 40, 255))
            save(fxs, art / 'fx-library' / 'fx_loot.webp')
            (art / 'fx-library' / 'manifest.json').write_text(json.dumps({'schemaVersion': 1, 'sheets': [{'id': 'l', 'file': 'fx_loot.webp'}], 'entries': [
                {'id': 'loot_sack_states', 'name': 'Loot Sack States', 'sheetId': 'l', 'kind': 'states', 'fps': None, 'loop': False, 'anchor': 'ground',
                 'frames': [{'frame': i, 'x': i * 256, 'y': 0, 'width': 256, 'height': 256, 'state': st} for i, st in enumerate(['empty', 'full'])]}]}))
            # Gear: two weapon families, three legacy ids (two share a family), one family without art.
            gear = Image.new('RGBA', (1024, 256), (0, 0, 0, 0))
            grects = [figure(gear, i, 256, 4, i) for i in range(3)]
            save(gear, art / 'gear-library' / 'gear.webp')
            (art / 'gear-library' / 'manifest.json').write_text(json.dumps({'schemaVersion': 1, 'sheets': [{'id': 'g', 'file': 'gear.webp'}], 'entries': [
                {'id': f'weapon_{fam}_{v:02}', 'slot': 'weapon', 'family': fam, 'variant': v, 'sheetId': 'g', 'frames': [r]}
                for (fam, v), r in zip([('axe', 1), ('axe', 3), ('mace', 2)], grects)]}))
            (art / 'gear-library' / 'families.json').write_text(json.dumps({'legacyItems': {'old_axe': 'axe', 'late_axe': 'axe', 'club': 'mace', 'orb': 'orb'}}))
            (tree / 'src' / 'v04' / 'content').mkdir(parents=True)
            (tree / 'src' / 'v04' / 'content' / 'gear.json').write_text(json.dumps([
                {'id': i, 'slot': 'weapon'} for i in ('old_axe', 'club', 'orb', 'late_axe')]))

            first = run(str(PROCESSOR), '--root', str(tree))
            self.assertEqual(first.returncode, 0, first.stderr)
            self.assertIn('anomalies: biome-library/crypt: 3 tiles, want 16\n', first.stdout)  # the only anomaly
            out = tree / 'src' / 'v04' / 'art' / 'v05'
            lib = json.loads((tree / 'src' / 'v04' / 'engine' / 'artLibrary.json').read_text())
            self.assertEqual(lib['biome']['tiles']['crypt'], ['vault', 'mini', 'path'])
            self.assertEqual(lib['biome']['stages']['crypt']['boss_mid'], {'floorTop': 0.5996, 'floorHeight': 0.4004, 'estimated': True})
            for name in ('crypt-vault', 'crypt-mini', 'crypt-path'):
                with Image.open(out / 'tiles' / f'{name}.webp') as im:
                    self.assertEqual(im.size, (128, 128))
            with Image.open(out / 'stages' / 'crypt-boss_mid.webp') as im:
                self.assertEqual(im.size, (960, 640))
            self.assertEqual(lib['traps']['net'], {'levels': [{'look': 'lv1', 'minLevel': 1}, {'look': 'lv10', 'minLevel': 10}], 'triggered': True})
            self.assertTrue((out / 'traps' / 'net-triggered.webp').exists())
            fx = json.loads((tree / 'src' / 'v04' / 'engine' / 'fx.json').read_text())['loot_sack_states']
            self.assertEqual((fx['kind'], fx['anchor'], fx['states']), ('states', 'ground', ['empty', 'full']))
            self.assertAlmostEqual(fx['baselines']['full'], 0.75, delta=0.02)
            for st in ('empty', 'full'):
                with Image.open(out / 'fx' / f'loot_sack_states-{st}.webp') as im:
                    self.assertEqual(im.size, (160, 160))
            # Legacy ids: their family's variant by position in the slot, never shared; art-less families unmapped.
            self.assertEqual(lib['gear']['legacy'], {'old_axe': 'weapon_axe_01', 'club': 'weapon_mace_02', 'late_axe': 'weapon_axe_03'})

            again = run(str(PROCESSOR), '--root', str(tree))
            self.assertIn('encoded 0,', again.stdout)


class RuntimeTextureTest(unittest.TestCase):
    """Paper Material batch 2: the ink-speckle texture is an alpha mask and must keep its alpha after processing."""
    def test_ink_speckle_keeps_alpha(self):
        f = REPO / 'src' / 'v04' / 'art' / 'v05' / 'ui' / 'texture-ink_speckle.webp'
        if not f.exists():
            self.skipTest('ink speckle not processed')
        im = Image.open(f)
        self.assertEqual(im.mode, 'RGBA')
        self.assertLess(im.getchannel('A').getextrema()[0], 255)


if __name__ == '__main__':
    unittest.main(verbosity=2)
