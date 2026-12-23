#!/usr/bin/env python3
"""Validate the v0.9 theme source library against Doc 39. Requires Pillow."""

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageStat


ROOT = Path(__file__).resolve().parent
MARGIN = 12
CELL = 256
TAPE_ROW = 96
SEAL_IDS = (
    "seal_horn_ember", "seal_horn_plum", "seal_horn_teal", "seal_horn_mustard",
    "seal_broken_ember", "seal_crest_ember", "seal_blank_ember", "seal_blank_plum",
)
TAPE_IDS = ("tape_ember", "tape_teal", "tape_mustard", "tape_plum", "tape_masking")
SINGLES = (
    ("paper_lined", "surfaces/paper_lined.webp", "surface", (512, 512), False, "xy"),
    ("paper_graph", "surfaces/paper_graph.webp", "surface", (512, 512), False, "xy"),
    ("paper_kraft", "surfaces/paper_kraft.webp", "surface", (512, 512), False, "xy"),
    ("blueprint", "surfaces/blueprint.webp", "surface", (512, 512), False, "xy"),
    ("basalt_desk", "surfaces/basalt_desk.webp", "surface", (1024, 1024), False, "xy"),
    ("singe_corner", "edges/singe_corner.webp", "edge", (512, 512), True, "none"),
    ("singe_edge", "edges/singe_edge.webp", "edge", (1024, 128), True, "x"),
    ("letterhead", "stationery/letterhead.webp", "stationery", (1024, 256), True, "none"),
    ("crest", "stationery/crest.webp", "stationery", (512, 512), True, "none"),
    ("form_header", "stationery/form_header.webp", "stationery", (1024, 192), True, "none"),
)


def manifest_entry(asset_id, file, kind, size, alpha, tile, **placement):
    width, height = size
    return {
        "id": asset_id, "file": file, "kind": kind, **placement,
        "width": width, "height": height, "alpha": alpha, "tile": tile,
    }


def expected_manifest():
    entries = [manifest_entry(*single) for single in SINGLES]
    entries.extend(
        manifest_entry(asset_id, "seals/seals.webp", "seal", (CELL, CELL), True, "none",
                       cell=cell, x=cell % 4 * CELL, y=cell // 4 * CELL)
        for cell, asset_id in enumerate(SEAL_IDS)
    )
    entries.extend(
        manifest_entry(asset_id, "tape/tapes.webp", "tape", (1024, TAPE_ROW), True, "x",
                       x=0, y=row * TAPE_ROW)
        for row, asset_id in enumerate(TAPE_IDS)
    )
    entries.append(
        manifest_entry("embers", "fx/embers.webp", "fx", (1024, 256), True, "none",
                       frames=4, fps=8, loop=True)
    )
    return {"schemaVersion": 1, "entries": entries}


def assert_edges_match(image, axes, label):
    width, height = image.size
    edges = {
        "x": ((0, 0, 1, height), (width - 1, 0, width, height)),
        "y": ((0, 0, width, 1), (0, height - 1, width, height)),
    }
    # Invisible RGB does not affect an RGBA seam. Check both approved backdrops.
    displays = [image] if image.mode == "RGB" else [
        Image.alpha_composite(Image.new("RGBA", image.size, color), image).convert("RGB")
        for color in ("#F8F1E3", "#3A2F2C")
    ]
    for display in displays:
        for axis in axes:
            first, last = edges[axis]
            difference = ImageChops.difference(display.crop(first), display.crop(last))
            mean = sum(ImageStat.Stat(difference).mean) / 3
            assert mean < 6, (label, axis, mean)


def assert_alpha_cell(image, label):
    alpha = image.getchannel("A")
    assert (bounds := alpha.getbbox()) is not None, (label, "empty cell")
    x0, y0, x1, y1 = bounds
    assert min(x0, y0, image.width - x1, image.height - y1) >= MARGIN, (label, bounds)


def open_asset(file, size, alpha):
    image = Image.open(ROOT / file)
    assert image.format == "WEBP" and image.size == size, (file, image.format, image.size)
    assert image.mode == ("RGBA" if alpha else "RGB"), (file, image.mode)
    if alpha:
        low, high = image.getchannel("A").getextrema()
        assert low == 0 and high > 0, (file, "needs clear and drawn pixels")
    return image


def validate_sheets(entries):
    with open_asset("seals/seals.webp", (1024, 1024), True) as seals:
        for cell in range(16):
            x, y = cell % 4 * CELL, cell // 4 * CELL
            crop = seals.crop((x, y, x + CELL, y + CELL))
            if cell < len(SEAL_IDS):
                assert_alpha_cell(crop, SEAL_IDS[cell])
            else:
                assert crop.getchannel("A").getbbox() is None, ("unused seal cell", cell)
    with open_asset("tape/tapes.webp", (1024, 512), True) as tapes:
        for asset_id in TAPE_IDS:
            entry = entries[asset_id]
            y, height = entry["y"], entry["height"]
            crop = tapes.crop((0, y, 1024, y + height))
            assert_alpha_cell(crop, asset_id)
            assert_edges_match(crop, "x", asset_id)
        assert tapes.getchannel("A").crop((0, TAPE_ROW * len(TAPE_IDS), 1024, 512)).getbbox() is None
    with open_asset("fx/embers.webp", (1024, 256), True) as embers:
        for frame in range(4):
            x = frame * CELL
            assert_alpha_cell(embers.crop((x, 0, x + CELL, CELL)), ("embers", frame))


def main():
    actual = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    expected = expected_manifest()
    assert set(actual) == set(expected) and actual["schemaVersion"] == 1
    entries = {entry["id"]: entry for entry in actual["entries"]}
    assert len(entries) == len(actual["entries"]), "duplicate IDs"
    assert entries == {entry["id"]: entry for entry in expected["entries"]}, "manifest differs from Doc 39"
    files = {entry["file"] for entry in entries.values()}
    assert files == {asset.relative_to(ROOT).as_posix() for asset in ROOT.rglob("*.webp")}, "asset inventory"

    for asset_id, file, _, size, alpha, tile in SINGLES:
        with open_asset(file, size, alpha) as image:
            if tile != "none":
                assert_edges_match(image, tile, asset_id)
    validate_sheets(entries)
    print("PASS: 13 WebPs, 24 manifest IDs, 11 tileable assets, 8 seals, 5 tape rows, and 4 ember frames.")


if __name__ == "__main__":
    main()
