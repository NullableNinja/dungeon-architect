"""Validate the champion portrait source atlas against the game's champion IDs."""

import json
import re
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parent
CELL = 256
SIDE = 4 * CELL


def main():
    types = (ROOT.parent.parent / 'src/v04/engine/types.ts').read_text(encoding='utf-8')
    declaration = re.search(r"export const CHAMPION_IDS = \[([^]]+)\]", types)
    assert declaration, 'Missing CHAMPION_IDS in engine types'
    champions = re.findall(r"'([^']+)'", declaration[1])

    manifest = json.loads((ROOT / 'manifest.json').read_text(encoding='utf-8'))
    assert (manifest['schemaVersion'], manifest['library'], manifest['facing']) == (
        1, 'portrait-library', 'left',
    )
    assert (manifest['frameWidth'], manifest['frameHeight']) == (CELL, CELL)
    sheet, = manifest['sheets']
    assert sheet['file'] == f"{sheet['id']}.webp" == 'portraits_01.webp'
    assert {path.name for path in ROOT.glob('*.webp')} == {sheet['file']}
    assert (sheet['width'], sheet['height'], sheet['columns'], sheet['rows']) == (SIDE, SIDE, 4, 4)
    assert (sheet['frameWidth'], sheet['frameHeight'], sheet['batch']) == (CELL, CELL, 1)

    entries = manifest['entries']
    assert len(entries) == sheet['entryCount'] == len(champions) == 3
    assert [entry['refId'] for entry in entries] == champions
    seen = set()
    with Image.open(ROOT / sheet['file']) as atlas:
        assert atlas.size == (SIDE, SIDE) and atlas.mode == 'RGBA'
        for cell in range(16):
            x, y = cell % 4 * CELL, cell // 4 * CELL
            frame = atlas.crop((x, y, x + CELL, y + CELL))
            alpha = frame.getchannel('A')
            if cell >= len(entries):
                assert alpha.getbbox() is None, f'Unexpected image in cell {cell}'
                continue
            entry = entries[cell]
            assert entry['id'] == f'portrait_{champions[cell]}'
            assert (entry['subject'], entry['facing'], entry['sheetId']) == ('champion', 'left', sheet['id'])
            assert entry['frames'] == [dict(frame=0, cell=cell, x=x, y=y, width=CELL, height=CELL)]
            box = alpha.point(lambda value: 255 if value > 40 else 0).getbbox()
            assert box and min(box[:2]) > 5 and max(box[2:]) < 251, entry['id']
            left, top, right, bottom = alpha.getbbox()
            assert min(left, top) >= 1 and max(right, bottom) <= CELL - 1, entry['id']
            pixels = frame.tobytes()
            assert pixels not in seen, f'Duplicate frame in cell {cell}'
            seen.add(pixels)
    print('PASS: 1 portrait atlas, 3 champion busts, 13 transparent cells')


if __name__ == '__main__':
    main()
