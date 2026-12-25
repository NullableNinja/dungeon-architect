#!/usr/bin/env python3
"""Validate the cumulative Paper Material roster and its source text."""

from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import sys

from PIL import Image, ImageFilter


ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
CONTENT = REPO / 'src/v04/content'
CELL = 256
SHEETS = (
    ('roster_03', 12, 1), ('roster_04', 18, 1), ('roster_01', 0, 2), ('roster_02', 6, 2),
    *((f'roster_{index:02d}', (index - 5) * 3, 3) for index in range(5, 13)),
)


def engine_ids(path, constant):
    source = (REPO / path).read_text(encoding='utf-8')
    declaration = re.search(rf'export const {constant} = \[([^\]]+)\]', source)
    assert declaration, constant
    ids = []
    # doc 57: THEME_IDS is `[...ORIGINAL_THEME_IDS, 'parking', ...]`, so expand a spread of another constant in place.
    for spread, literal in re.findall(r"\.\.\.([A-Z_]+)|'([^']+)'", declaration[1]):
        ids.extend(engine_ids(path, spread) if spread else [literal])
    return ids


def catalogue(filename):
    return json.loads((CONTENT / filename).read_text(encoding='utf-8'))


def check_line(value, max_length):
    assert isinstance(value, str) and value == value.strip() and 0 < len(value) <= max_length, value


def check_lines(lines, count, max_length):
    assert len(lines) == len(set(lines)) == count, lines
    for line in lines:
        check_line(line, max_length)


def validate_text(types):
    common = engine_ids('src/v04/engine/types.ts', 'COMMON_MONSTER_IDS')
    monsters = catalogue('monsters.json')
    assert [entry['id'] for entry in monsters] == common + types
    for monster in monsters[len(common):]:
        for name, length in (('name', 26), ('description', 140), ('specialName', 24), ('specialFlavor', 80)):
            check_line(monster[name], length)
        check_lines(monster['hireLines'], 3, 70)
        assert set(monster['barks']) == {'enter', 'crit', 'ko'}
        for lines in monster['barks'].values():
            check_lines(lines, 2, 50)

    rooms = catalogue('roomNames.json')
    themes = engine_ids('src/v04/engine/types.ts', 'THEME_IDS')
    divisions = engine_ids('src/v04/engine/divisionsText.ts', 'DIVISION_IDS')
    assert rooms['schemaVersion'] == 1
    assert set(rooms['themes']) == set(themes) | (set(divisions) - {'hq'})
    names = set()
    for room_list in rooms['themes'].values():
        # 8 names a theme; doc 55's copy pass grew the first eight kits by half (12), the same shape
        check_lines(room_list, 12 if len(room_list) == 12 else 8, 22)
        for name in room_list:
            assert not re.search(r'\d', name) and name.casefold() not in names, name
            names.add(name.casefold())
    assert len(names) == sum(len(v) for v in rooms['themes'].values())  # unique across every theme


def validate_alpha(frame, label):
    alpha = frame.getchannel('A')
    visible = alpha.point(lambda value: 255 if value > 40 else 0)
    box = visible.getbbox()
    assert box, (label, 'missing silhouette')
    x0, y0, x1, y1 = box
    assert 12 < x0 < x1 < 244 and 12 < y0 < y1 < 244, (label, box)
    assert 216 <= y1 - 1 <= 230, (label, 'baseline', y1 - 1)
    assert visible.histogram()[255] > 1500, (label, 'foreground coverage')
    bbox = alpha.getbbox()
    assert min(bbox[:2]) >= 1 and max(bbox[2:]) < CELL, (label, 'border alpha')

    # Sample the semitransparent edge for painted white and for wide, soft ramps.
    solid = alpha.point(lambda value: 255 if value > 200 else 0).filter(ImageFilter.MaxFilter(9))
    edges = 0
    whitened = 0
    soft = 0
    pixels = frame.tobytes()
    for offset, near_solid in enumerate(solid.tobytes()):
        red, green, blue, value = pixels[4 * offset:4 * offset + 4]
        if 40 <= value <= 200:
            edges += 1
            whitened += min(red, green, blue) > 235
            soft += not near_solid
    if edges:
        assert whitened / edges < 0.2, (label, 'near-white halo')
        if soft / edges > 0.1:
            print(f'WARNING: {label} has a broad alpha ramp; inspect vellum/effect or silhouette.', file=sys.stderr)


def validate_art(types):
    manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    assert (manifest['schemaVersion'], manifest['facing'], manifest['baselineY']) == (1, 'right', 225)
    assert (manifest['characterCount'], manifest['combatMonsterCount'], manifest['officeStaffCount']) == (144, 144, 0)
    assert (manifest['frameCount'], manifest['frameWidth'], manifest['frameHeight']) == (288, CELL, CELL)
    assert tuple(sheet['id'] for sheet in manifest['sheets']) == tuple(sheet for sheet, _, _ in SHEETS)
    assert {path.name for path in ROOT.glob('*.webp')} == {f'{sheet}.webp' for sheet, _, _ in SHEETS}
    counts = Counter(character['monsterId'] for character in manifest['characters'])
    assert manifest['monsterCounts'] == {monster: 6 for monster in types}
    assert counts == manifest['monsterCounts']
    characters = {character['id']: character for character in manifest['characters']}
    assert len(characters) == len(manifest['characters']) == 144
    assert set(characters) == {f'{monster}_{look:02}' for monster in types for look in range(1, 7)}

    hashes = set()
    for sheet, (sheet_id, offset, batch) in zip(manifest['sheets'], SHEETS):
        assert sheet == dict(id=sheet_id, file=f'{sheet_id}.webp', batch=batch, width=1024, height=1536,
                             columns=4, rows=6, frameWidth=CELL, frameHeight=CELL, characterCount=12)
        path = ROOT / sheet['file']
        assert path.stat().st_size <= 450_000, (sheet_id, 'atlas budget')
        types_on_sheet = 3 if batch == 3 else 6
        looks = range(3, 7) if batch == 3 else range(1, 3)
        with Image.open(path) as atlas:
            assert (atlas.size, atlas.mode, atlas.format) == ((1024, 1536), 'RGBA', 'WEBP')
            for index, monster in enumerate(types[offset:offset + types_on_sheet]):
                for look_index, look in enumerate(looks):
                    label = f'{monster}_{look:02}'
                    character = characters[label]
                    assert (character['kind'], character['monsterId'], character['sheetId'], character['facing']) == (
                        'combat_monster', monster, sheet_id, 'right',
                    )
                    assert len(character['frames']) == 2 and character['actionHint']
                    for pose_index, pose in enumerate(('idle', 'action')):
                        cell = 2 * (index * len(looks) + look_index) + pose_index
                        x, y = cell % 4 * CELL, cell // 4 * CELL
                        assert character['frames'][pose_index] == dict(pose=pose, cell=cell, x=x, y=y, width=CELL, height=CELL)
                        image = atlas.crop((x, y, x + CELL, y + CELL))
                        validate_alpha(image, f'{label} {pose}')
                        digest = hashlib.sha256(image.tobytes()).digest()
                        assert digest not in hashes, (label, pose, 'duplicate frame')
                        hashes.add(digest)
    assert len(hashes) == 288


def main():
    types = engine_ids('src/v04/engine/types.ts', 'V07_MONSTER_IDS')
    assert len(types) == len(set(types)) == 24
    validate_text(types)
    validate_art(types)
    print('PASS: 12 Paper Material atlases, 144 looks, 288 unique frames, 24 monster profiles, and {} room names.'.format(sum(len(v) for v in catalogue('roomNames.json')['themes'].values())))


if __name__ == '__main__':
    main()
