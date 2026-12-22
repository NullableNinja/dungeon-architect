#!/usr/bin/env python3
"""Validate company-library source artwork and copy. Requires Pillow."""

import hashlib
import json
import re
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parent
CONTENT = ROOT.parents[1] / "src" / "v04" / "content"
INVESTOR_IDS = [f"investor_{number:02d}" for number in range(1, 7)]
BOARDROOM_SHEETS = {
    "boardroom": ((1536, 1024), "RGB", (1, 1), 1, 900_000),
    "investors": ((1024, 1024), "RGBA", (4, 4), 6, 450_000),
    "certificate": ((1536, 1024), "RGBA", (1, 1), 1, 900_000),
}
VISIBLE_ALPHA = [0] * 41 + [255] * 215
AUDIT_STAGES = ("weapon", "armor", "trinket", "absurd")
AUDIT_SHEETS = {"stamp_audited", *(f"stage_{stage}" for stage in AUDIT_STAGES)}
AUDIT_ENTRIES = {"stamp_audited", *(f"audit_{stage}" for stage in AUDIT_STAGES)}
AUDIT_LINES = {
    "start": (4, 110, ("{item}",)),
    "floorCleared": (6, 90, ("{floor}", "{item}")),
    "seniorCleared": (4, 90, ("{floor}",)),
    "cashOut": (4, 90, ("{mastery}",)),
    "fallen": (4, 90, ("{floor}",)),
}


def check_transparent_border(alpha):
    width, height = alpha.size
    borders = (
        (0, 0, width, 1),
        (0, height - 1, width, height),
        (0, 0, 1, height),
        (width - 1, 0, width, height),
    )
    assert all(alpha.crop(rect).getextrema()[1] == 0 for rect in borders), alpha.size


def validate_boardroom_art(sheets, entries):
    for sheet_id, (size, mode, grid, entry_count, budget) in BOARDROOM_SHEETS.items():
        sheet = sheets[sheet_id]
        assert sheet["file"] == f"boardroom/{sheet_id}.webp" and sheet["batch"] == 4, sheet_id
        assert (sheet["width"], sheet["height"]) == size and sheet["mode"] == mode, sheet_id
        assert (sheet["columns"], sheet["rows"]) == grid and sheet["entryCount"] == entry_count, sheet_id
        assert (sheet["frameWidth"], sheet["frameHeight"]) == (size[0] // grid[0], size[1] // grid[1]), sheet_id
        file_path = ROOT / sheet["file"]
        assert file_path.stat().st_size <= budget, (sheet_id, file_path.stat().st_size)
        with Image.open(file_path) as image:
            assert (image.format, image.size, image.mode) == ("WEBP", size, mode), sheet_id
            if sheet_id == "certificate":
                alpha = image.getchannel("A")
                check_transparent_border(alpha)
                assert alpha.histogram()[255] > 500_000 and alpha.histogram()[0] > 10_000

    for entry_id, kind in (("boardroom", "scene"), ("certificate", "certificate")):
        entry = entries[entry_id]
        assert entry["kind"] == kind and entry["sheetId"] == entry_id, entry_id
        assert entry["frames"] == [{"frame": 0, "cell": 0, "x": 0, "y": 0, "width": 1536, "height": 1024}]

    frame_hashes = set()
    with Image.open(ROOT / sheets["investors"]["file"]) as atlas:
        for index, entry_id in enumerate(INVESTOR_IDS):
            entry = entries[entry_id]
            assert (entry["kind"], entry["sheetId"], entry["facing"]) == ("investor", "investors", "left"), entry_id
            assert entry["baselineY"] == 225 and len(entry["frames"]) == 2, entry_id
            for pose_index, (pose, frame) in enumerate(zip(("idle", "action"), entry["frames"])):
                cell = 2 * index + pose_index
                x, y = cell % 4 * 256, cell // 4 * 256
                assert frame == {
                    "frame": pose_index, "pose": pose, "cell": cell, "x": x, "y": y, "width": 256, "height": 256,
                }, (entry_id, pose)
                sprite = atlas.crop((x, y, x + 256, y + 256))
                alpha = sprite.getchannel("A")
                visible = alpha.point(VISIBLE_ALPHA)
                bounds = visible.getbbox()
                assert bounds and 5 < bounds[0] < bounds[2] <= 251 and 5 < bounds[1] < bounds[3], (
                    entry_id, pose, bounds
                )
                assert 216 <= bounds[3] <= 230 and visible.histogram()[255] > 1500, (entry_id, pose, bounds)
                check_transparent_border(alpha)
                checksum = hashlib.sha256(sprite.tobytes()).digest()
                assert checksum not in frame_hashes, (entry_id, pose, "duplicate frame")
                frame_hashes.add(checksum)
        assert len(frame_hashes) == 12
        assert atlas.getchannel("A").crop((0, 768, 1024, 1024)).getextrema()[1] == 0


def check_text(value, limit, placeholders=()):
    assert isinstance(value, str) and value == value.strip() and 0 < len(value) <= limit, value
    assert set(re.findall(r"\{[^{}]*\}", value)) <= set(placeholders), value
    assert not re.search(r"[{}]", re.sub(r"\{[^{}]*\}", "", value)), value


def validate_buyout_text(entries):
    buyout = json.loads((CONTENT / "buyout.json").read_text())
    assert buyout["schemaVersion"] == 1
    assert [investor["id"] for investor in buyout["investors"]] == INVESTOR_IDS
    assert len({investor["name"] for investor in buyout["investors"]}) == len(INVESTOR_IDS)
    for investor in buyout["investors"]:
        assert entries[investor["id"]]["name"] == investor["name"], investor["id"]
        for field, limit in (("name", 28), ("firm", 32), ("title", 32), ("pitch", 160), ("signLine", 90)):
            check_text(investor[field], limit)

    ceremony = buyout["ceremony"]
    check_text(ceremony["certificateTitle"], 32)
    for field, limit in (("opening", 160), ("terms", 160), ("signed", 110)):
        lines = ceremony[field]
        assert isinstance(lines, list) and len(lines) == len(set(lines)) >= 3, field
        for line in lines:
            check_text(line, limit, ("{shares}",) if field == "signed" else ())


def validate_audit_art(sheets, entries):
    checksums = set()
    for sheet_id in AUDIT_SHEETS:
        is_stamp = sheet_id == "stamp_audited"
        sheet = sheets[sheet_id]
        size, mode = ((1024, 512), "RGBA") if is_stamp else ((1536, 1024), "RGB")
        assert sheet["file"] == f"audit/{sheet_id}.webp" and sheet["batch"] == 3
        assert (sheet["width"], sheet["height"]) == (sheet["frameWidth"], sheet["frameHeight"]) == size
        assert (sheet["mode"], sheet["columns"], sheet["rows"], sheet["entryCount"]) == (mode, 1, 1, 1)
        path = ROOT / sheet["file"]
        assert path.stat().st_size <= 900_000, sheet_id
        with Image.open(path) as image:
            assert (image.format, image.size, image.mode) == ("WEBP", size, mode), sheet_id
            checksum = hashlib.sha256(image.tobytes()).digest()
            assert checksum not in checksums, sheet_id
            checksums.add(checksum)
            if is_stamp:
                alpha = image.getchannel("A")
                check_transparent_border(alpha)
                box = alpha.point(VISIBLE_ALPHA).getbbox()
                assert box and min(box[:2]) > 5 and box[2] < size[0] - 5 and box[3] < size[1] - 5

        stage = sheet_id.removeprefix("stage_")
        entry = entries[sheet_id if is_stamp else f"audit_{stage}"]
        assert entry["sheetId"] == sheet_id and entry["kind"] == ("stamp" if is_stamp else "stage")
        assert entry["frames"] == [{"frame": 0, "cell": 0, "x": 0, "y": 0, "width": size[0], "height": size[1]}]
        if not is_stamp:
            assert entry["rarity" if stage == "absurd" else "slot"] == stage


def validate_audit_text():
    audit = json.loads((CONTENT / "audit.json").read_text(encoding="utf-8"))
    assert audit["schemaVersion"] == 1
    assert tuple(stage["id"] for stage in audit["stages"]) == AUDIT_STAGES
    for stage in audit["stages"]:
        check_text(stage["name"], 28)
        floors = stage["floorNames"]
        assert len(floors) == len(set(floors)) == 10
        for floor in floors:
            check_text(floor, 28)
    titles = audit["seniorTitles"]
    assert len(titles) == len(set(titles)) >= 5
    for title in titles:
        check_text(title, 28)
    assert audit["lines"].keys() == AUDIT_LINES.keys()
    for key, (count, limit, allowed) in AUDIT_LINES.items():
        lines = audit["lines"][key]
        assert len(lines) == len(set(lines)) >= count, key
        for line in lines:
            check_text(line, limit, allowed)


def main():
    manifest = json.loads((ROOT / "manifest.json").read_text())
    assert manifest["schemaVersion"] == 1 and manifest["library"] == "company-library"
    sheets = {sheet["id"]: sheet for sheet in manifest["sheets"]}
    entries = {entry["id"]: entry for entry in manifest["entries"]}
    assert set(sheets) == set(BOARDROOM_SHEETS) | AUDIT_SHEETS and len(sheets) == len(manifest["sheets"])
    assert set(entries) == {"boardroom", "certificate", *INVESTOR_IDS} | AUDIT_ENTRIES
    assert len(entries) == len(manifest["entries"])
    declared = {sheet["file"] for sheet in sheets.values()}
    assert declared == {path.relative_to(ROOT).as_posix() for path in ROOT.rglob("*.webp")}
    validate_boardroom_art(sheets, entries)
    validate_buyout_text(entries)
    validate_audit_art(sheets, entries)
    validate_audit_text()
    print("PASS: 8 company WebPs, 6 investor IDs and 12 poses, 4 Audit stages, 1 stamp, both text catalogues.")


if __name__ == "__main__":
    main()
