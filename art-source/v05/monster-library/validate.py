#!/usr/bin/env python3
"""Verify the isolated v0.5 monster/staff source art pack. Requires Pillow."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--catalog", type=Path, default=ROOT.parents[2] / "src/v04/content/monsters.json")
args = parser.parse_args()
manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
catalog = json.loads(args.catalog.read_text(encoding="utf-8"))
type_ids = {m["id"] for m in catalog}
sheets = {s["id"]: s for s in manifest["sheets"]}
characters = manifest["characters"]
assert manifest["characterCount"] == len(characters) == 216
assert manifest["frameCount"] == 432 and len(sheets) == 18
assert len({c["id"] for c in characters}) == len(characters)
assert manifest["facing"] == "right"
assert {s["file"] for s in sheets.values()} == {p.name for p in ROOT.glob("*.webp")}
assert Counter(c["monsterId"] for c in characters if c["kind"] == "combat_monster") == Counter(
    manifest["monsterCounts"]
)
assert set(manifest["monsterCounts"]) <= type_ids and set(manifest["monsterCounts"].values()) == {24}
assert sum(c["kind"] == "office_staff" and c["monsterId"] is None for c in characters) == 24
assert sum(c["kind"] == "combat_monster" for c in characters) == 192
used_cells = {aid: set() for aid in sheets}
for c in characters:
    assert c["facing"] == "right" and c["sheetId"] in sheets
    assert [f["pose"] for f in c["frames"]] == ["idle", "action"]
    a, b = c["frames"]
    assert a["cell"] % 2 == 0 and b["cell"] == a["cell"] + 1
    for f in c["frames"]:
        n = f["cell"]
        assert 0 <= n < 24 and n not in used_cells[c["sheetId"]]
        assert (f["x"], f["y"], f["width"], f["height"]) == (n % 4 * 256, n // 4 * 256, 256, 256)
        used_cells[c["sheetId"]].add(n)
hashes = set()
for aid, sheet in sheets.items():
    path = ROOT / sheet["file"]
    assert (sheet["width"], sheet["height"], sheet["columns"], sheet["rows"]) == (1024, 1536, 4, 6)
    assert used_cells[aid] == set(range(24))
    with Image.open(path) as im:
        assert im.size == (1024, 1536) and im.mode == "RGBA"
        alpha = im.getchannel("A")
        for i in range(24):
            x, y = i % 4 * 256, i // 4 * 256
            cell = alpha.crop((x, y, x + 256, y + 256))
            visible = cell.point(lambda a: 255 if a > 40 else 0)
            box = visible.getbbox()
            assert box is not None, (aid, i, "missing cell")
            x0, y0, x1, y1 = box
            assert 5 < x0 < x1 < 251 and 5 < y0 < y1 < 251, (aid, i, box)
            assert 216 <= y1 - 1 <= 230, (aid, i, box)
            assert visible.histogram()[255] > 1500, (aid, i, "not enough foreground")
            assert all(cell.crop(rect).getextrema()[1] == 0 for rect in (
                (0, 0, 256, 1), (0, 255, 256, 256),
                (0, 0, 1, 256), (255, 0, 256, 256)
            )), (aid, i, "nontransparent border")
            frame = im.crop((x, y, x + 256, y + 256))
            digest = hashlib.sha256(frame.tobytes()).hexdigest()
            assert digest not in hashes, (aid, i, "exact duplicate frame")
            hashes.add(digest)
print(f"PASS: {len(sheets)} transparent atlases; {len(characters)} IDs; {len(hashes)} non-identical padded frames; 192 combat appearance IDs / 24 support designs; 8 existing monster IDs.")
