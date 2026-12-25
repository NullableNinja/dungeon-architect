#!/usr/bin/env python3
"""Validate the exact layered Town art source and handoff files in Doc 59.

The PNG masters carry the delivery checks; the runtime WebPs may be the lossless handoff or the processed and baked
output (doc 59 section 4), which is checked against its master."""

import argparse
import hashlib
from collections import defaultdict
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageCms


LIBRARY = Path(__file__).resolve().parent
REPO = LIBRARY.parents[1]
RUNTIME = Path("src/v04/art/v05/town")
BATCHES = ("T1", "T2", "T3")
BUILDINGS = {
    "T1": {
        "elevator": (264, 586, True, (("dial", 3),)),
        "tavern": (352, 552, True, (("mug", 3), ("smoke", 3))),
        "headoffice": (360, 770, True, (("flag", 2), ("timeclock", 2))),
        "lot": (280, 400, False, ()),
    },
    "T2": {
        "forge": (364, 564, True, (("sparks", 3), ("smoke", 3))),
        "treasury": (336, 506, True, (("awning", 2), ("crates", 3))),
        "mergers": (296, 498, True, (("stamp", 2),)),
        "tempagency": (232, 426, True, (("temp", 3),)),
        "clinic": (312, 498, True, (("steam", 3), ("cots", 2))),
    },
    "T3": {
        "boardroom": (328, 708, True, (("envelope", 2),)),
        "training": (320, 520, True, (("desks", 2),)),
        "archive": (280, 506, True, (("drawer", 3),)),
        "shareholders": (368, 632, True, (("frames", 3),)),
        "noticeboard": (216, 398, False, (("notes", 3),)),
        "branches": (280, 448, True, ()),
    },
}
TILEABLE_SIZES = {"sky": (2048, 1456), "ridge": (1400, 440), "road": (2048, 336), "bunting": (512, 96)}
INTERIORS = ("tavern", "forge", "treasury", "mergers", "boardroom", "training")
LAYERS_WITH_BASELINE = {"lamp", "bench", "signpost", *(name for group in BUILDINGS.values() for name in group)}


def entry(batch, name, w, h, layer, part=None, frame=None):
    if layer == "animated":
        stem = f"{name}-{part}-{frame}"
    elif name == "signpost":
        stem = f"{name}-{part}-{layer}"
    else:
        stem = f"{name}-{layer}"
    return {"file": (RUNTIME / f"{stem}.webp").as_posix(), "id": name, "layer": layer,
            "part": part, "frame": frame, "w": w, "h": h, "batch": batch}


def layered(batch, name, w, h, lit=False, parts=()):
    yield entry(batch, name, w, h, "base")
    if lit:
        yield entry(batch, name, w, h, "lit")
    for part, count in parts:
        for frame in range(1, count + 1):
            yield entry(batch, name, w, h, "animated", part, frame)


def expected(batch):
    for name, specification in BUILDINGS[batch].items():
        yield from layered(batch, name, *specification)
    if batch == "T1":
        for variant in ("a", "b", "c"):
            yield entry(batch, "signpost", 160, 300, "base", variant)
        yield from layered(batch, "sky", *TILEABLE_SIZES["sky"], parts=(("lava", 3),))
        yield from layered(batch, "ridge", *TILEABLE_SIZES["ridge"])
        yield from layered(batch, "road", *TILEABLE_SIZES["road"])
        yield from layered(batch, "lamp", 96, 360, lit=True)
        yield from layered(batch, "bunting", *TILEABLE_SIZES["bunting"])
        yield from layered(batch, "bench", 200, 120)
    if batch == "T3":
        for name in INTERIORS:
            yield from layered(batch, f"interior-{name}", 780, 232)


def lossless_webp(path):
    with path.open("rb") as stream:
        header = stream.read(12)
        if header[:4] != b"RIFF" or header[8:] != b"WEBP":
            return False
        while block := stream.read(8):
            if len(block) != 8:
                return False
            kind, size = block[:4], int.from_bytes(block[4:], "little")
            if kind in (b"VP8 ", b"ANIM", b"ANMF"):
                return False
            if kind == b"VP8L":
                return True
            stream.seek(size + size % 2, 1)
    return False


def lab_pixels(image):
    srgb = ImageCms.createProfile("sRGB")
    lab = ImageCms.createProfile("LAB")
    pixels = ImageCms.profileToProfile(image, srgb, lab, outputMode="LAB").tobytes()
    return zip(pixels[0::3], pixels[1::3], pixels[2::3], strict=True)


def check_wrap(image, file):
    width, height = image.size
    for backdrop in ("#F8F1E3", "#3A2F2C"):
        left = image.crop((0, 0, 4, height))
        right = image.crop((width - 4, 0, width, height))
        ends = [Image.alpha_composite(Image.new("RGBA", edge.size, backdrop), edge).convert("RGB")
                for edge in (left, right)]
        differences = (((a[0] - b[0]) * 100 / 255) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
                       for a, b in zip(*(lab_pixels(edge) for edge in ends), strict=True))
        assert max(differences) <= 9, (file, "the outer four columns exceed ΔE76 3", backdrop)


BAKE_LOCK = REPO / "tools" / "paper-baked.lock.json"


def check_master(record, source, path):
    """Doc 59's delivery checks, on the PNG master (the handoff the runtime is made from)."""
    name, layer = record["id"], record["layer"]
    size = record["w"], record["h"]
    assert source.format == "PNG" and source.mode == "RGBA" and source.size == size, (path, "invalid master")
    alpha = source.getchannel("A")
    assert alpha.getextrema() == (0, 255) or (layer == "animated" and alpha.getextrema()[0] == 0
                                               and alpha.getextrema()[1] > 0), (path, "invalid alpha")
    width, height = size
    edge = alpha.crop((0, 0, width, 1)), alpha.crop((0, 0, 1, height)), alpha.crop((width - 1, 0, width, height))
    assert any(strip.getextrema()[0] < 255 for strip in edge), (path, "fully opaque outer border")
    if name in LAYERS_WITH_BASELINE and layer in ("base", "lit"):
        assert alpha.crop((0, height - 1, width, height)).getextrema()[1] >= 128, (path, "floating baseline")
    if name in TILEABLE_SIZES:
        check_wrap(source, path)


def check_runtime(record, source, path):
    """The runtime file is either Codex's lossless handoff (identical to the master) or the art processor's output
    (tools/process-v05-art.py: lit overlays and animated parts cropped to their boxes, base layers baked with the 9 px
    die-cut edge by tools/bake-paper-outline.py, doc 59 section 4)."""
    file, layer = record["file"], record["layer"]
    with Image.open(path) as output:
        assert output.format == "WEBP", (file, "expected WebP")
        assert not getattr(output, "is_animated", False), (file, "provide frame files, not an animated container")
        if lossless_webp(path):
            assert output.mode == "RGBA" and output.size == source.size, (file, "invalid output")
            alpha = output.getchannel("A")
            assert ImageChops.difference(alpha, source.getchannel("A")).getbbox() is None, (file, "master alpha differs")
            difference = ImageChops.difference(output.convert("RGB"), source.convert("RGB"))
            opaque = alpha.point(lambda value: 255 if value else 0).convert("RGB")
            assert ImageChops.multiply(difference, opaque).getbbox() is None, (file, "master colors differ")
            return
        if layer == "base":
            assert output.size == source.size, (file, "processed base layer changed size")
            rel = Path(file).relative_to("src/v04/art").as_posix()
            lock = json.loads(BAKE_LOCK.read_text(encoding="utf-8")) if BAKE_LOCK.exists() else {}
            if rel in lock:
                assert lock[rel] == hashlib.sha256(path.read_bytes()).hexdigest(), (file, "baked bytes differ from the lock")
                grown = ImageChops.subtract(source.getchannel("A"), output.convert("RGBA").getchannel("A"))
                assert grown.point(lambda value: 255 if value > 8 else 0).getbbox() is None, (file, "the edge removed art")
        else:
            assert output.width <= source.width and output.height <= source.height, (file, "overlay larger than its canvas")


def check_entry(record):
    file, name = record["file"], record["id"]
    path = REPO / file
    master = LIBRARY / name / f"{path.stem}.png"
    with Image.open(master) as source:
        source.load()
        check_master(record, source, master)
        check_runtime(record, source, path)
        return source.getchannel("A").tobytes(), source.tobytes()


def validate(batch):
    manifest = json.loads((LIBRARY / "manifest.json").read_text(encoding="utf-8"))
    assert set(manifest) == {"schemaVersion", "library", "entries"}, "invalid manifest keys"
    assert manifest["schemaVersion"] == 1 and manifest["library"] == "town", "invalid manifest header"
    entries = manifest["entries"]
    delivered = {row["batch"] for row in entries}
    assert delivered and delivered == set(BATCHES[:len(delivered)]), "publish complete batches in T1–T3 order"
    assert batch is None or batch in delivered, f"{batch} has not been delivered"
    inventory = [row for key in BATCHES if key in delivered for row in expected(key)]
    assert entries == inventory, "manifest differs from Doc 59’s asset and layer inventory"
    assert {row["file"] for row in inventory} == {path.relative_to(REPO).as_posix()
                                                 for path in (REPO / RUNTIME).glob("*.webp")}, "runtime tree differs"
    masters = {f'{row["id"]}/{Path(row["file"]).stem}.png' for row in inventory}
    assert masters == {path.relative_to(LIBRARY).as_posix() for path in LIBRARY.glob("*/*.png")}, "master tree differs"
    selected = [row for row in inventory if batch is None or batch == row["batch"]]
    footprints = {}
    previous = defaultdict(set)
    for row in selected:
        alpha, pixels = check_entry(row)
        name, layer, part = (row[key] for key in ("id", "layer", "part"))
        if layer == "base":
            footprints[name] = alpha, pixels
        elif layer == "lit":
            assert alpha == footprints[name][0], (name, "lit silhouette differs from base")
            assert pixels != footprints[name][1], (name, "lit layer is identical to base")
        elif layer == "animated":
            assert pixels not in previous[name, part], (name, part, "duplicate frame")
            previous[name, part].add(pixels)
    print(f"PASS: {len(selected)} files")


if __name__ == "__main__":
    command = argparse.ArgumentParser(description=__doc__)
    command.add_argument("--batch", choices=BATCHES)
    args = command.parse_args()
    try:
        validate(args.batch)
    except (AssertionError, KeyError, OSError, ValueError) as failure:
        command.exit(1, f"FAIL: {failure}\n")
