#!/usr/bin/env python3
"""Validate a spec-driven art library (stream A1 intake: the Bestiary, the live events, and any later library).

A library folder `art-source/<library>/` holds:
- `spec.json` (written by A1, the brief): {"schemaVersion": 1, "library", "key", "runtime", "batches": {batch: [row]}}
  with rows {"id", "w", "h", "alpha": "clear"|"opaque", "edge": bool, "frames"?: n, "runtime"?: [w, h],
  "window"?: {x, y, w, h}, "slice"?: px, "note"};
- `manifest.json` (written by the artist): {"schemaVersion": 1, "library", "entries": [...]}: one entry per master,
  {"file": "<id>.png" or "<id>-<n>.png", "id", "frame": null or 1-based, "w", "h", "batch", "edge", "window", "slice"},
  in spec order, complete batches in spec order;
- the masters `<id>.png` / `<id>-<n>.png`: PNG, RGBA, exactly w × h. The runtime files are the art processor's job
  (tools/process-v05-art.py), not the artist's.

Checks per master:
- alpha: `opaque` masters have no transparency; `clear` masters have both clear and visible pixels;
- no white rim: no run of 12 or more near-white pixels (L* > 92) along the alpha edge. Die-cut edges are baked by the
  pipeline (doc 51 A1), never painted;
- `edge: true` (stickers and icons): a clear margin of at least 9/256 of the shorter side all round, room for the bake;
- `window` (frames): the window, inset 2 px, is fully clear, and the frame around it has paint;
- `slice` (9-slice paper): the slice is under half of each side, and each corner square has paint;
- frames of one id differ.
Prints `PASS: <n> files` or `FAIL: <reason>`. With no manifest yet (nothing delivered), `PASS: 0 files`; asking for a
specific --batch then fails.

Run: python3 -I art-source/intake/validate_intake.py --library bestiary-library [--batch B1]
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageCms

ART = Path(__file__).resolve().parents[1]
ROW_KEYS = {"id", "w", "h", "alpha", "edge", "frames", "runtime", "window", "slice", "note"}
WHITE_L, WHITE_RUN = 92, 12
BAKE_SHARE = 9 / 256


def load(library_dir):
    spec = json.loads((library_dir / "spec.json").read_text(encoding="utf-8"))
    assert spec.get("schemaVersion") == 1 and {"library", "key", "runtime", "batches"} <= set(spec), "invalid spec"
    for batch, rows in spec["batches"].items():
        ids = [row["id"] for row in rows]
        assert len(ids) == len(set(ids)), (batch, "duplicate ids in spec")
        for row in rows:
            assert set(row) <= ROW_KEYS and {"id", "w", "h", "alpha", "edge"} <= set(row), (row, "invalid spec row")
            assert row["alpha"] in ("clear", "opaque"), (row["id"], "alpha is clear or opaque")
    return spec


def expected(spec, batch):
    """The manifest entries a complete batch must have, in spec order."""
    for row in spec["batches"][batch]:
        frames = row.get("frames")
        for frame in (range(1, frames + 1) if frames else (None,)):
            stem = row["id"] if frame is None else f'{row["id"]}-{frame}'
            yield {"file": f"{stem}.png", "id": row["id"], "frame": frame, "w": row["w"], "h": row["h"], "batch": batch,
                   "edge": row["edge"], "window": row.get("window"), "slice": row.get("slice")}


def lightness(image):
    lab = ImageCms.profileToProfile(image.convert("RGB"), ImageCms.createProfile("sRGB"), ImageCms.createProfile("LAB"),
                                    outputMode="LAB")
    return np.asarray(lab.getchannel("L")).astype(np.float32) * 100 / 255


def edge_band(alpha):
    """Visible pixels within 2 px of a clear pixel (or of the canvas border)."""
    visible = alpha > 40
    clear = np.pad(~visible, 2, constant_values=True)
    near = np.zeros_like(visible)
    h, w = visible.shape
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            near |= clear[2 + dy:2 + dy + h, 2 + dx:2 + dx + w]
    return visible & near


def longest_run(mask):
    """Largest 8-connected group of True pixels (iterative flood fill; the masks here are sparse)."""
    seen = np.zeros_like(mask)
    h, w = mask.shape
    best = 0
    for y, x in zip(*np.nonzero(mask)):
        if seen[y, x]:
            continue
        stack, size = [(y, x)], 0
        seen[y, x] = True
        while stack:
            cy, cx = stack.pop()
            size += 1
            for ny in range(max(0, cy - 1), min(h, cy + 2)):
                for nx in range(max(0, cx - 1), min(w, cx + 2)):
                    if mask[ny, nx] and not seen[ny, nx]:
                        seen[ny, nx] = True
                        stack.append((ny, nx))
        best = max(best, size)
        if best >= WHITE_RUN:
            break
    return best


def check_master(entry, path, row):
    with Image.open(path) as source:
        assert source.format == "PNG" and source.mode == "RGBA", (entry["file"], "masters are RGBA PNG")
        assert source.size == (entry["w"], entry["h"]), (entry["file"], f"size {source.size}, want {entry['w']}×{entry['h']}")
        image = source.copy()
    alpha = np.asarray(image.getchannel("A"))
    if row["alpha"] == "opaque":
        assert alpha.min() == 255, (entry["file"], "opaque master has transparent pixels")
    else:
        assert alpha.min() == 0 and alpha.max() > 0, (entry["file"], "clear master needs clear and visible pixels")
        white = edge_band(alpha) & (lightness(image) > WHITE_L)
        assert longest_run(white) < WHITE_RUN, (entry["file"], "near-white run along the alpha edge (L* > 92): "
                                                               "leave the die-cut edge to the pipeline")
    h, w = alpha.shape
    if row["edge"]:
        margin = int(np.ceil(BAKE_SHARE * min(w, h)))
        ys, xs = np.nonzero(alpha > 8)
        assert len(xs), (entry["file"], "empty master")
        assert xs.min() >= margin and ys.min() >= margin and xs.max() < w - margin and ys.max() < h - margin, (
            entry["file"], f"edge: true needs a {margin} px clear margin for the baked die-cut edge")
    if row.get("window"):
        box = row["window"]
        assert 0 <= box["x"] and 0 <= box["y"] and box["x"] + box["w"] <= w and box["y"] + box["h"] <= h, (
            entry["file"], "window outside the canvas")
        inner = alpha[box["y"] + 2:box["y"] + box["h"] - 2, box["x"] + 2:box["x"] + box["w"] - 2]
        assert inner.max() == 0, (entry["file"], "the frame window must be fully clear (the portrait shows through)")
        ring = alpha.copy()
        ring[box["y"]:box["y"] + box["h"], box["x"]:box["x"] + box["w"]] = 0
        assert (ring > 128).mean() > 0.5 * (1 - box["w"] * box["h"] / (w * h)), (entry["file"], "the frame ring is mostly empty")
    if row.get("slice"):
        s = row["slice"]
        assert 0 < s < min(w, h) / 2, (entry["file"], "slice must be under half of each side")
        for corner in (alpha[:s, :s], alpha[:s, -s:], alpha[-s:, :s], alpha[-s:, -s:]):
            assert (corner > 40).mean() > 0.25, (entry["file"], "a 9-slice corner is empty")
    return image.tobytes()


def validate(library, batch=None):
    library_dir = ART / library
    spec = load(library_dir)
    if not (library_dir / "manifest.json").exists():  # no batch delivered yet: nothing to check (the release gate runs this)
        assert batch is None, f"{batch} has not been delivered"
        print(f"PASS: 0 files (no {library} batch delivered yet)")
        return
    manifest = json.loads((library_dir / "manifest.json").read_text(encoding="utf-8"))
    assert set(manifest) == {"schemaVersion", "library", "entries"}, "invalid manifest keys"
    assert manifest["schemaVersion"] == 1 and manifest["library"] == spec["library"], "invalid manifest header"
    order = list(spec["batches"])
    delivered = []
    for entry in manifest["entries"]:
        if not delivered or delivered[-1] != entry["batch"]:
            delivered.append(entry["batch"])
    assert delivered == order[:len(delivered)], f"publish complete batches in order {order}; got {delivered}"
    assert batch is None or batch in delivered, f"{batch} has not been delivered"
    inventory = [row for key in delivered for row in expected(spec, key)]
    for got, want in zip(manifest["entries"], inventory):
        assert got == want, ("manifest entry differs from the spec", got, want)
    assert len(manifest["entries"]) == len(inventory), (
        f"manifest has {len(manifest['entries'])} entries, the delivered batches need {len(inventory)}")
    masters = {path.name for path in library_dir.glob("*.png")}
    wanted = {entry["file"] for entry in inventory}
    assert masters == wanted, ("master files differ from the manifest",
                               {"missing": sorted(wanted - masters), "unexpected": sorted(masters - wanted)})
    rows = {row["id"]: row for key in delivered for row in spec["batches"][key]}
    selected = [entry for entry in inventory if batch is None or entry["batch"] == batch]
    frames = {}
    for entry in selected:
        pixels = check_master(entry, library_dir / entry["file"], rows[entry["id"]])
        if entry["frame"] is not None:
            assert pixels not in frames.setdefault(entry["id"], set()), (entry["file"], "duplicate frame")
            frames[entry["id"]].add(pixels)
    print(f"PASS: {len(selected)} files")


if __name__ == "__main__":
    command = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    command.add_argument("--library", required=True, help="folder under art-source, e.g. bestiary-library")
    command.add_argument("--batch")
    args = command.parse_args()
    try:
        validate(args.library, args.batch)
    except (AssertionError, KeyError, OSError, TypeError, ValueError) as failure:
        command.exit(1, f"FAIL: {failure}\n")
