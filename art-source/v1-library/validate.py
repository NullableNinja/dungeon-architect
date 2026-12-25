#!/usr/bin/env python3
"""Validate the v1 source library against Doc 48 and Doc 52 §2. Requires Pillow."""

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageStat


ROOT = Path(__file__).resolve().parent
MARGIN = 12
BACKDROPS = ('#F8F1E3', '#3A2F2C')
SINGLES = (
    ('binder_page_v1', 'casefiles/binder_page.webp', 'surface', (1024, 1536), False, 'none'),
    ('frame_story_v1', 'casefiles/frame_story.webp', 'frame', (512, 768), True, 'none'),
    ('frame_champion_v1', 'casefiles/frame_champion.webp', 'frame', (512, 768), True, 'none'),
    ('letterhead_promotion', 'stationery/letterhead_promotion.webp', 'stationery', (1024, 256), True, 'none'),
    ('stamp_offer', 'stamps/offer.webp', 'stamp', (1024, 512), True, 'none'),
    ('stamp_passed', 'stamps/passed.webp', 'stamp', (1024, 512), True, 'none'),
    ('stamp_case_closed', 'stamps/case_closed.webp', 'stamp', (1024, 512), True, 'none'),
    ('stamp_seated', 'stamps/seated.webp', 'stamp', (1024, 512), True, 'none'),
    ('stamp_vacant', 'stamps/vacant.webp', 'stamp', (1024, 512), True, 'none'),
    ('stamp_unseated', 'stamps/unseated.webp', 'stamp', (1024, 512), True, 'none'),
    ('seating_chart', 'boardroom/seating_chart.webp', 'plate', (1536, 384), True, 'none'),
    ('mugshot_wall', 'casefiles/mugshot_wall.webp', 'surface', (512, 512), False, 'xy'),
    ('permit_emblem', 'remodel/permit_emblem.webp', 'icon', (256, 256), True, 'none'),
    ('synergy_thread', 'remodel/synergy_thread.webp', 'fx', (512, 64), True, 'x'),
    ('synergy_pin', 'remodel/synergy_pin.webp', 'icon', (64, 64), True, 'none'),
    ('remodel_emblem', 'remodel/remodel_emblem.webp', 'icon', (256, 256), True, 'none'),
    ('red_tape_complaint', 'redtape/red_tape_complaint.webp', 'icon', (256, 256), True, 'none'),
    ('nemesis_trophy', 'nemesis/nemesis_trophy.webp', 'frame', (512, 512), True, 'none'),
    ('stamp_nemesis_defeated', 'stamps/nemesis_defeated.webp', 'stamp', (1024, 512), True, 'none'),
)
SHEETS = (
    ('divisions/division_tabs.webp', 'tab', (384, 128), 1, ('tab_hq', 'tab_postal', 'tab_kitchen')),
    ('kit/photo_kit.webp', 'kit', (256, 256), 2, ('clip_silver', 'clip_brass', 'corner_black', 'corner_kraft')),
    ('rooms/special_rooms.webp', 'icon', (256, 256), 3, ('room_break_room', 'room_records', 'room_furnace')),
    ('incidents/incidents.webp', 'icon', (256, 256), 5, (
        'incident_fire_drill', 'incident_coffee_break', 'incident_team_building', 'incident_hr_complaint',
        'incident_double_shift', 'incident_walkout', 'incident_audit', 'incident_performance_review',
        'incident_power_cut', 'incident_mandatory_fun',
    )),
)
FRAMES = {'frame_story_v1': 'frame_story', 'frame_champion_v1': 'frame_champion'}
NEMESIS_WINDOW = {'x': 64, 'y': 64, 'width': 384, 'height': 336}


def manifest_entry(asset_id, file, kind, size, alpha, tile, **placement):
    width, height = size
    entry = {
        'id': asset_id, 'file': file, 'kind': kind, **placement,
        'width': width, 'height': height, 'alpha': alpha, 'tile': tile,
    }
    if asset_id == 'nemesis_trophy':
        entry['window'] = NEMESIS_WINDOW
    return entry


def expected_manifest():
    entries = [manifest_entry(*asset) for asset in SINGLES]
    for file, kind, (width, height), columns, ids in SHEETS:
        for cell, asset_id in enumerate(ids):
            entries.append(manifest_entry(
                asset_id, file, kind, (width, height), True, 'none',
                cell=cell, x=cell % columns * width, y=cell // columns * height,
            ))
    return {'schemaVersion': 1, 'entries': entries}


def webp_encoding(path):
    data = path.read_bytes()
    offset = 12  # WebP chunks begin after RIFF size and WEBP signature.
    while offset + 8 <= len(data):
        kind = data[offset:offset + 4]
        if kind in (b'VP8 ', b'VP8L'):
            return kind
        length = int.from_bytes(data[offset + 4:offset + 8], 'little')
        offset += 8 + length + length % 2
    raise AssertionError(f'{path.name}: missing WebP image payload')


def open_asset(file, size, alpha):
    path = ROOT / file
    image = Image.open(path)
    assert image.format == 'WEBP' and image.size == size, (file, image.format, image.size)
    assert image.mode == ('RGBA' if alpha else 'RGB'), (file, image.mode)
    assert not image.is_animated, (file, 'expected single image')
    assert webp_encoding(path) == (b'VP8L' if alpha else b'VP8 '), (file, 'WebP encoding')
    if alpha:
        low, high = image.getchannel('A').getextrema()
        assert low == 0 and high > 0, (file, 'needs clear and drawn pixels')
    return image


def assert_edges_match(image, axes, label):
    width, height = image.size
    edges = {
        'x': ((0, 0, 1, height), (width - 1, 0, width, height)),
        'y': ((0, 0, width, 1), (0, height - 1, width, height)),
    }
    displays = [image] if image.mode == 'RGB' else [
        Image.alpha_composite(Image.new('RGBA', image.size, color), image).convert('RGB')
        for color in BACKDROPS
    ]
    for display in displays:
        for axis in axes:
            first, last = edges[axis]
            difference = ImageChops.difference(display.crop(first), display.crop(last))
            mean = sum(ImageStat.Stat(difference).mean) / 3
            assert mean < 6, (label, axis, mean)


def assert_alpha_cell(image, label):
    bounds = image.getchannel('A').getbbox()
    assert bounds is not None, (label, 'empty cell')
    x0, y0, x1, y1 = bounds
    assert min(x0, y0, image.width - x1, image.height - y1) >= MARGIN, (label, bounds)


def assert_frame_window(image, window, label):
    x, y, width, height = window
    right, bottom = x + width, y + height
    alpha = image.getchannel('A')
    assert alpha.crop((x, y, right, bottom)).getbbox() is None, (label, 'blocked portrait window')
    rim = (
        (x - 1, y, x, bottom), (right, y, right + 1, bottom),
        (x, y - 1, right, y), (x, bottom, right, bottom + 1),
    )
    assert all(alpha.crop(edge).getextrema()[0] > 0 for edge in rim), (label, 'window exceeds its rectangle')


def main():
    actual = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    expected = expected_manifest()
    assert set(actual) == set(expected) and actual['schemaVersion'] == 1, 'manifest header'
    entries = {entry['id']: entry for entry in actual['entries']}
    assert len(entries) == len(actual['entries']), 'duplicate IDs'
    assert entries == {entry['id']: entry for entry in expected['entries']}, 'manifest differs from Doc 48 and Doc 52 §2'
    files = {entry['file'] for entry in entries.values()}
    sources = {
        asset.relative_to(ROOT).as_posix() for asset in ROOT.rglob('*.webp')
        if asset.parent != ROOT / 'gallery'  # Review composites are separate from source art.
    }
    assert files == sources, 'asset inventory'

    company = json.loads((ROOT.parent / 'company-library/manifest.json').read_text(encoding='utf-8'))
    company_windows = {entry['id']: entry['window'] for entry in company['entries'] if entry['id'] in FRAMES.values()}
    windows = {asset_id: company_windows[frame] for asset_id, frame in FRAMES.items()}
    windows['nemesis_trophy'] = tuple(NEMESIS_WINDOW[key] for key in ('x', 'y', 'width', 'height'))
    for asset_id, file, _, size, alpha, tile in SINGLES:
        with open_asset(file, size, alpha) as image:
            if tile != 'none':
                assert_edges_match(image, tile, asset_id)
            if asset_id in windows:
                assert_frame_window(image, windows[asset_id], asset_id)
    for file, _, (width, height), columns, ids in SHEETS:
        rows = (len(ids) + columns - 1) // columns
        with open_asset(file, (width * columns, height * rows), True) as image:
            for cell in range(columns * rows):
                x, y = cell % columns * width, cell // columns * height
                crop = image.crop((x, y, x + width, y + height))
                if cell < len(ids):
                    assert_alpha_cell(crop, ids[cell])
                else:
                    assert crop.getchannel('A').getbbox() is None, (file, 'unused cell', cell)
    print(f'PASS: {len(files)} v1 WebPs, {len(entries)} manifest IDs, 20 sprite cells, 2 tileable assets, {len(windows)} exact portrait windows.')


if __name__ == '__main__':
    main()
