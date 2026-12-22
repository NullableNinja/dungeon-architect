#!/usr/bin/env python3
"""Validate v0.7 Director source art and UI text. Requires Pillow."""

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT.parents[1] / 'src' / 'v04' / 'content'
# THEME_IDS from src/v04/engine/types.ts, in atlas order.
THEMES = ('basement', 'crypt', 'vault', 'sewer', 'foundry', 'tower')
BODY_SHEETS = ('directors_01', 'directors_02')
PORTRAIT_SHEET = 'portraits'
SHEETS = {
    'directors_01': (2, 3, 512, 3, 450_000),
    'directors_02': (2, 3, 512, 3, 450_000),
    'portraits': (4, 4, 256, 6, 300_000),
}
ABILITIES = ('Mob Rule', 'Late Fees', 'Compound Interest', 'Backflow', 'Overtime', 'Bureaucracy')
FIELD_LIMITS = {'title': 32, 'bio': 160, 'auraName': 24, 'auraFlavor': 90, 'abilityName': 24, 'abilityFlavor': 90}
LINE_LIMITS = {'join': 110, 'tenure': 110, 'levelUp': 90, 'seated': 90, 'enter': 60, 'ability': 60, 'ko': 60}


def read_json(path):
    return json.loads(path.read_text(encoding='utf-8'))


def validate_text():
    data = read_json(CONTENT / 'directors.json')
    assert set(data) == {'schemaVersion', 'directors'} and data['schemaVersion'] == 1
    directors = data['directors']
    assert [row['id'] for row in directors] == list(THEMES)
    for row, ability in zip(directors, ABILITIES, strict=True):
        assert set(row) == {'id', 'lines', *FIELD_LIMITS}, row['id']
        assert row['abilityName'] == ability, row['id']
        for field, limit in FIELD_LIMITS.items():
            value = row[field]
            assert isinstance(value, str) and value == value.strip() and 0 < len(value) <= limit, (row['id'], field)
        assert set(row['lines']) == set(LINE_LIMITS), row['id']
        for field, limit in LINE_LIMITS.items():
            lines = row['lines'][field]
            assert isinstance(lines, list) and len(lines) >= 2, (row['id'], field)
            for line in lines:
                assert isinstance(line, str) and line == line.strip() and 0 < len(line) <= limit, (row['id'], field)
            assert len(set(lines)) == len(lines), (row['id'], field, 'repeated line')
    return sum(len(lines) for row in directors for lines in row['lines'].values())


def validate_frame(image, columns, cell_size, frame, expected_cell, expected_pose):
    x = expected_cell % columns * cell_size
    y = expected_cell // columns * cell_size
    assert frame == {
        'pose': expected_pose, 'cell': expected_cell, 'x': x, 'y': y, 'width': cell_size, 'height': cell_size
    }, frame
    sprite = image.crop((x, y, x + cell_size, y + cell_size))
    alpha = sprite.getchannel('A')
    visible = alpha.point(lambda value: 255 if value > 40 else 0)
    bounds = visible.getbbox()
    assert bounds and visible.histogram()[255] > 1500, frame
    left, top, right, bottom = bounds
    margin = 10 if cell_size == 512 else 5
    assert margin < left < right < cell_size - margin, (frame, bounds)
    assert margin < top < bottom < cell_size - margin, (frame, bounds)
    if cell_size == 512:
        assert 440 <= bottom <= 460, (frame, 'baseline', bottom)
    left, top, right, bottom = alpha.getbbox()
    assert min(left, top, cell_size - right, cell_size - bottom) >= 1, (frame, 'nontransparent border')
    return sprite.tobytes()


def validate_atlases():
    manifest = read_json(ROOT / 'manifest.json')
    assert manifest['schemaVersion'] == 1 and manifest['library'] == 'director-library'
    assert manifest['facing'] == 'right'
    sheets = {sheet['id']: sheet for sheet in manifest['sheets']}
    assert len(sheets) == len(manifest['sheets']) and set(sheets) == set(SHEETS)
    assert {path.relative_to(ROOT).as_posix() for path in ROOT.rglob('*.webp')} == {f'{key}.webp' for key in SHEETS}
    entries = {entry['id']: entry for entry in manifest['entries']}
    assert len(entries) == len(manifest['entries']) == 2 * len(THEMES)
    lord_names = {theme['id']: theme['lordName'] for theme in read_json(CONTENT / 'dungeons.json')['themes']}
    art = set()
    for sheet_id, (columns, rows, cell_size, count, budget) in SHEETS.items():
        sheet = sheets[sheet_id]
        width, height = columns * cell_size, rows * cell_size
        assert sheet == {
            'id': sheet_id, 'file': f'{sheet_id}.webp', 'batch': 1, 'width': width, 'height': height,
            'columns': columns, 'rows': rows, 'frameWidth': cell_size, 'frameHeight': cell_size, 'entryCount': count,
        }, sheet_id
        path = ROOT / sheet['file']
        assert 0 < path.stat().st_size <= budget, (sheet_id, 'payload exceeds byte budget')
        used = set()
        with Image.open(path) as image:
            assert image.format == 'WEBP' and image.mode == 'RGBA' and image.size == (width, height), sheet_id
            for index, theme in enumerate(THEMES):
                if sheet_id == PORTRAIT_SHEET:
                    entry, kind, cell, poses = entries[f'portrait_lord_{theme}'], 'portrait', index, ('portrait',)
                elif sheet_id == BODY_SHEETS[index // 3]:
                    entry, kind, cell, poses = entries[f'director_{theme}'], 'director', (index % 3) * 2, ('idle', 'action')
                    assert entry['name'] == lord_names[theme], theme
                    assert entry['actionHint'].startswith(ABILITIES[index] + ':'), theme
                else:
                    continue
                assert (entry['kind'], entry['themeId'], entry['sheetId'], entry['facing']) == (
                    kind, theme, sheet_id, 'right'
                ), entry['id']
                assert len(entry['frames']) == len(poses), entry['id']
                for offset, pose in enumerate(poses):
                    frame = entry['frames'][offset]
                    pixels = validate_frame(image, columns, cell_size, frame, cell + offset, pose)
                    assert cell + offset not in used and pixels not in art, frame
                    used.add(cell + offset)
                    art.add(pixels)
            assert len(used) == (count if sheet_id == PORTRAIT_SHEET else count * 2), sheet_id
            for cell in set(range(columns * rows)) - used:
                x, y = cell % columns * cell_size, cell // columns * cell_size
                alpha = image.crop((x, y, x + cell_size, y + cell_size)).getchannel('A')
                assert alpha.getbbox() is None, (sheet_id, cell, 'unused cell contains art')
    return len(art)


if __name__ == '__main__':
    lines = validate_text()
    frames = validate_atlases()
    print(f'PASS: 3 Director atlases; 6 Director IDs and portraits; {frames} unique frames; {lines} event lines.')
