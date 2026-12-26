#!/usr/bin/env python3
"""Validate the Competitor Analysis source art against Doc 58 §15."""

from itertools import product
import json
from pathlib import Path
import runpy
import struct
import sys

import numpy as np
from PIL import Image, ImageChops, ImageStat


sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent
CELL = 256
MARGIN = 12
JAMB = 48
WALK_SIZE = (1152, 768)
FLOOR_Y = 560
WALK_VARIANTS = ('1', '2', '3', '4', 'secret')
BIOMES = ('sewer', 'postal')
RIVALS = ('brimstone', 'undertow', 'ossuary', 'gildmaw', 'slagworks', 'spire', 'pandemonium', 'holdings')
DAY_KINDS = ('enemy', 'treasure', 'shrine', 'merchant', 'mystery', 'elite', 'boss', 'secret')
TREE_BRANCHES = ('fo', 'an', 'lo', 'li')
MERGERS = ('burnout', 'cold_shoulder', 'static_office', 'toxic_positivity',
           'paper_trail', 'star_performer', 'policy_update', 'restructuring')
PIN_IDS = ('map_pin_card', 'map_pin_pushpin', 'map_pin_padlock_tag', 'map_pin_red_string_end')
INTEL_IDS = ('intel_folder', 'intel_keycard', 'intel_shred', 'intel_merger_seal')
REPORT_WINDOW = (114, 109, 398, 291)
DOOR_OPEN = (163, 343, 221, 728)
AGENT_CLASSES = ('knight', 'mage', 'cleric', 'rogue', 'ranger', 'barbarian', 'bard', 'paladin')
AGENT_POSES = ('idle', 'contact', 'passing', 'action')
AGENT_BASELINE = 225
RIVAL_ART_BATCHES = (
    (('basement', 'parking', 'crypt', 'legal'), ('brimstone', 'ossuary'),
     ('M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8'), False),
    (('vault', 'kitchen', 'foundry', 'servers'), ('gildmaw', 'slagworks'),
     ('M10', 'M11', 'M13', 'M15', 'M18', 'M20', 'M22', 'UN1'), False),
    (('tower', 'marketing', 'callcentre', 'hr', 'executive'), ('spire', 'pandemonium', 'holdings'),
     ('UN3', 'OQ4', 'GC1', 'GC3', 'SW3', 'SS5', 'PP1', 'IH1'), True),
)


def sheet_ids():
    return {
        'ui/rival_logos.webp': tuple(f'logo_{rival}' for rival in RIVALS),
        'ui/map_pin_kit.webp': PIN_IDS,
        'ui/intel_icons.webp': INTEL_IDS,
        'ui/tree_nodes.webp': tuple(f'node_{branch}_{slot}' for branch in TREE_BRANCHES for slot in range(1, 7)),
        'ui/day_icons.webp': tuple(f'day_{kind}' for kind in DAY_KINDS),
        'cards/cards_1.webp': tuple(f'card_{merger}' for merger in MERGERS),
    }


def manifest_entry(asset_id, file, kind, size, alpha, tile='none', **placement):
    width, height = size
    return {
        'id': asset_id, 'file': file, 'kind': kind, **placement,
        'width': width, 'height': height, 'alpha': alpha, 'tile': tile,
    }


def expected_manifest():
    entries = []
    for biome in BIOMES:
        for variant in WALK_VARIANTS:
            asset_id = f'{biome}_secret' if variant == 'secret' else f'{biome}_walk_{variant}'
            entries.append(manifest_entry(asset_id, f'walk/{biome}_{variant}.webp', 'surface', WALK_SIZE, False, 'x'))
        entries.append(manifest_entry(f'{biome}_door', f'walk/{biome}_door.webp', 'stand', (384, 768), True))
    entries.extend((
        manifest_entry('ceo_undertow', 'ceos/undertow.webp', 'sprite', (1024, 512), True, cells=2),
        manifest_entry('ceo_undertow_bust', 'ceos/undertow_bust.webp', 'sprite', (256, 256), True),
        manifest_entry('report_kit', 'ui/report_kit.webp', 'kit', (1024, 512), True),
    ))
    for path, ids in sheet_ids().items():
        for cell, asset_id in enumerate(ids):
            entries.append(manifest_entry(asset_id, path, 'icon', (CELL, CELL), True,
                                          cell=cell, x=cell % 4 * CELL, y=cell // 4 * CELL))
    for class_id in AGENT_CLASSES:
        for look in ('a', 'b'):
            agent = f'{class_id}_{look}'
            entries.append(manifest_entry(f'agent_{agent}', f'agents/pb/{agent}.webp', 'sprite',
                                          (1024, 256), True, cells=4))
            entries.append(manifest_entry(f'bust_{agent}', f'agents/pb/bust_{agent}.webp', 'sprite',
                                          (256, 256), True))
    entries.append(manifest_entry('chaperone_kit', 'kit/chaperone_kit.webp', 'kit', (1024, 256), True, cells=4))
    for biomes, ceos, events, elite_kit in RIVAL_ART_BATCHES:
        for biome in biomes:
            for variant in WALK_VARIANTS:
                asset_id = f'{biome}_secret' if variant == 'secret' else f'{biome}_walk_{variant}'
                entries.append(manifest_entry(asset_id, f'walk/{biome}_{variant}.webp', 'surface',
                                              WALK_SIZE, False, 'x'))
            entries.append(manifest_entry(f'{biome}_door', f'walk/{biome}_door.webp', 'stand', (384, 768), True))
        for rival in ceos:
            entries.append(manifest_entry(f'ceo_{rival}', f'ceos/{rival}.webp', 'sprite', (1024, 512), True, cells=2))
            entries.append(manifest_entry(f'ceo_{rival}_bust', f'ceos/{rival}_bust.webp', 'sprite', (256, 256), True))
        for event in events:
            entries.append(manifest_entry(f'event_{event}', f'events/{event}.webp', 'surface', (512, 384), False))
        if elite_kit:
            entries.append(manifest_entry('elite_kit', 'kit/elite_kit.webp', 'kit', (1024, 256), True, cells=4))
    return {'schemaVersion': 1, 'entries': entries}


def codec(path):
    with path.open('rb') as handle:
        riff, _, webp = struct.unpack('<4sI4s', handle.read(12))
        assert riff == b'RIFF' and webp == b'WEBP', path
        while chunk := handle.read(8):
            tag, size = struct.unpack('<4sI', chunk)
            if tag in (b'VP8 ', b'VP8L'):
                return tag
            handle.seek(size + size % 2, 1)
    raise AssertionError((path, 'missing WebP image payload'))


def open_asset(path, size, alpha):
    image = Image.open(ROOT / path)
    assert image.format == 'WEBP' and image.size == size and not image.is_animated, (path, image.format, image.size)
    assert image.mode == ('RGBA' if alpha else 'RGB'), (path, image.mode)
    assert codec(ROOT / path) == (b'VP8L' if alpha else b'VP8 '), (path, 'WebP codec')
    return image


def check_alpha(image, label):
    alpha = image.getchannel('A')
    assert (box := alpha.getbbox()) is not None, (label, 'empty asset')
    x0, y0, x1, y1 = box
    assert min(x0, y0, image.width - x1, image.height - y1) >= MARGIN, (label, 'cell margin', box)
    return alpha


def check_walk(biome):
    left, right, edges = [], [], []
    for variant in WALK_VARIANTS:
        path = f'walk/{biome}_{variant}.webp'
        with open_asset(path, WALK_SIZE, False) as image:
            width, height = image.size
            left.append(image.crop((0, 0, JAMB, height)))
            right.append(image.crop((width - JAMB, 0, width, height)))
            luminance = np.asarray(image.convert('L'), dtype=np.int16)[:, JAMB + 40:width - JAMB - 40]
            bands = np.mean(np.abs(np.diff(luminance, axis=0)), axis=1)
            horizon = 513 + int(np.argmax(bands[512:596]))
            assert abs(horizon - FLOOR_Y) <= 6, (path, 'floor horizon', horizon)
            floor = luminance[FLOOR_Y + 12:]
            delta = np.abs(floor[1:, :-1] - floor[:-1, :-1]) + np.abs(floor[:-1, 1:] - floor[:-1, :-1])
            edge_share = float(np.mean(delta > 24))
            assert edge_share <= .05, (path, 'obstructed walk floor', edge_share)
            edges.append(edge_share)
    matches = [sum(ImageStat.Stat(ImageChops.difference(l, r)).mean) / 3 for l, r in product(left, right)]
    assert max(matches) < 6, (biome, '48 px jamb seam', max(matches))
    with open_asset(f'walk/{biome}_door.webp', (384, 768), True) as image:
        alpha = check_alpha(image, f'{biome}_door')
        assert alpha.crop(DOOR_OPEN).getbbox() is None, (biome, 'door opening obstructs the walk')
    return max(matches), max(edges)


def check_icons():
    seen = set()
    for path, names in sheet_ids().items():
        rows = len(names) // 4
        with open_asset(path, (4 * CELL, rows * CELL), True) as image:
            for index, name in enumerate(names):
                x, y = index % 4 * CELL, index // 4 * CELL
                cell = image.crop((x, y, x + CELL, y + CELL))
                check_alpha(cell, name)
                pixels = cell.tobytes()
                assert pixels not in seen, (name, 'duplicate icon')
                seen.add(pixels)
    with open_asset('ui/report_kit.webp', (1024, 512), True) as image:
        left = image.crop((0, 0, 512, 512))
        right = image.crop((512, 0, 1024, 512))
        alpha = check_alpha(left, 'report share-card frame')
        check_alpha(right, 'Field Report header')
        assert alpha.crop(REPORT_WINDOW).getbbox() is None, 'polaroid window should be fully clear'
        _, top, _, bottom = alpha.getbbox()
        assert top < REPORT_WINDOW[1] < REPORT_WINDOW[3] < bottom, 'window is outside the frame'
    return len(seen)


def check_ceo(rival):
    project = ROOT.parents[1]
    audit = runpy.run_path(str(project / 'docs/style/character-audit/scripts/metrics.py'))['analyse']
    bodies = []
    with open_asset(f'ceos/{rival}.webp', (1024, 512), True) as atlas:
        for index, pose in enumerate(('idle', 'action')):
            cell = atlas.crop((index * 512, 0, (index + 1) * 512, 512))
            alpha = check_alpha(cell, pose)
            opaque = alpha.point(lambda level: 255 if level > 128 else 0).getbbox()
            assert opaque and abs(opaque[3] - 450) <= 6, (pose, 'baseline', opaque)
            bodies.append(cell)
    assert bodies[0].tobytes() != bodies[1].tobytes(), 'CEO poses are duplicates'
    with open_asset(f'ceos/{rival}_bust.webp', (256, 256), True) as bust:
        check_alpha(bust, f'{rival} bust')
        for name, cell in zip(('idle', 'action', 'bust'), (*bodies, bust), strict=True):
            stats = audit(cell)
            assert .72 <= stats['fill_h'] <= .76, (name, 'Doc 51 fill height', stats['fill_h'])
            assert stats['gold'] <= .04, (name, 'Doc 51 gold share', stats['gold'])
            assert stats['outline'] == 0, (name, 'source already has a white rim')
            print(f"{rival.title()} {name}: fill {stats['fill_h']:.3f}, gold {stats['gold']:.3%}, no white rim.")


def check_agent_style(cell, name, audit, *, baseline):
    alpha = check_alpha(cell, name)
    opaque = alpha.point(lambda value: 255 if value > 128 else 0).getbbox()
    if baseline:
        assert opaque and abs((opaque[3] - 1) - AGENT_BASELINE) <= 3, (name, 'foot baseline', opaque)
    metrics = audit(cell)
    assert .72 <= metrics['fill_h'] <= .76, (name, 'Doc 51 fill height', metrics['fill_h'])
    assert metrics['gold'] <= .04, (name, 'Doc 51 gold share', metrics['gold'])
    assert metrics['outline'] == 0, (name, 'source already has a white rim')


def check_agents():
    project = ROOT.parents[1]
    audit = runpy.run_path(str(project / 'docs/style/character-audit/scripts/metrics.py'))['analyse']
    for class_id in AGENT_CLASSES:
        for look in ('a', 'b'):
            agent = f'{class_id}_{look}'
            seen = set()
            with open_asset(f'agents/pb/{agent}.webp', (1024, 256), True) as atlas:
                for index, pose in enumerate(AGENT_POSES):
                    cell = atlas.crop((index * CELL, 0, (index + 1) * CELL, CELL))
                    check_agent_style(cell, f'{agent} {pose}', audit, baseline=True)
                    pixels = cell.tobytes()
                    assert pixels not in seen, (agent, 'duplicate walk or action pose')
                    seen.add(pixels)
            with open_asset(f'agents/pb/bust_{agent}.webp', (256, 256), True) as bust:
                check_agent_style(bust, f'{agent} bust', audit, baseline=False)
    with open_asset('kit/chaperone_kit.webp', (1024, 256), True) as kit:
        for index in range(4):
            check_alpha(kit.crop((index * CELL, 0, (index + 1) * CELL, CELL)), f'Chaperone overlay {index}')


def main():
    manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    assert manifest == expected_manifest(), 'Manifest IDs, paths, dimensions, or cell order differ from Doc 58'
    paths = {entry['file'] for entry in manifest['entries']}
    actual = {path.relative_to(ROOT).as_posix() for path in ROOT.rglob('*.webp') if path.relative_to(ROOT).parts[0] != 'gallery'}
    assert actual == paths, ('unexpected or missing source WebPs', sorted(actual ^ paths))
    for biome in BIOMES:
        seam, floor = check_walk(biome)
        print(f'{biome}: 25 cross-panel seams, maximum mean RGB error {seam:.3f}/255, max floor edge share {floor:.3%}.')
    icons = check_icons()
    check_ceo('undertow')
    check_agents()
    walk_count = len(BIOMES)
    ceo_count = 1
    event_count = 0
    elite_count = 0
    for biomes, ceos, events, elite_kit in RIVAL_ART_BATCHES:
        walk_count += len(biomes)
        ceo_count += len(ceos)
        event_count += len(events)
        for biome in biomes:
            seam, floor = check_walk(biome)
            print(f'{biome}: 25 cross-panel seams, maximum mean RGB error {seam:.3f}/255, max floor edge share {floor:.3%}.')
        for rival in ceos:
            check_ceo(rival)
        for event in events:
            with open_asset(f'events/{event}.webp', (512, 384), False):
                pass
        if elite_kit:
            elite_count += 4
            with open_asset('kit/elite_kit.webp', (1024, 256), True) as atlas:
                for index in range(4):
                    check_alpha(atlas.crop((index * CELL, 0, (index + 1) * CELL, CELL)), f'Elite overlay {index}')
    print(f"PASS: {len(paths)} Competitor Analysis source WebPs, {len(manifest['entries'])} IDs, "
          f"{walk_count * 5} walk panels, {walk_count} open archways, {ceo_count * 3} CEO poses and busts, "
          f"{event_count} event vignettes, {icons} icon cells, 16 P-B agents with 64 poses, "
          f"16 matching agent busts, 4 Chaperone overlays and {elite_count} elite overlays.")


if __name__ == '__main__':
    main()
