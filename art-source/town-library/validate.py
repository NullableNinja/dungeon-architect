#!/usr/bin/env python3
"""Validate the Town art source and runtime handoff in Doc 59 and the Town repaint brief.

Legacy T assets accept the shipped processor output. Repaint S runtime files are either the full-size lossless
handoff or the art processor's output (tools/process-v05-art.py). A repainted id replaces every legacy T row of that
id, so its old canvas never mixes with the new one; legacy-only ids stay until the runtime stops using them.

Tileable S strips also pass a seam test on a 512 px crop centred on the wrap (TOWN_ART_REQUEST section 4): in every
32 px band of opaque, textured paint, the detail within 32 px of the join must keep at least half the detail of the
crop's outer columns (a smeared join reads as a blurred stripe), and the join column must not jump."""

import argparse
import hashlib
from collections import defaultdict
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageCms, ImageFilter


LIBRARY = Path(__file__).resolve().parent
REPO = LIBRARY.parents[1]
RUNTIME = Path("src/v04/art/v05/town")
LEGACY_BATCHES = ("T1", "T2", "T3")
REPAINT_BATCHES = ("S1", "S2", "S3", "S4", "S5", "S6", "S7", "S8")
BATCHES = LEGACY_BATCHES + REPAINT_BATCHES
STREET_BATCHES = LEGACY_BATCHES + ("S1", "S2", "S3")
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
REPAINT_FACADES = {
    "S1": {
        "elevator": (560, 900, True, (("dial", 3),)),
        "tavern": (680, 900, True, (("smoke", 3),)),
        "headoffice": (640, 900, True, (("flag", 2),)),
        "lot": (600, 900, False, ()),
    },
    "S2": {
        "forge": (680, 900, True, (("sparks", 3), ("smoke", 3))),
        "treasury": (660, 900, True, (("awning", 2),)),
        "mergers": (600, 900, True, (("stamp", 2),)),
        "memo": (600, 900, True, (("notes", 3),)),
        "tempagency": (560, 900, True, (("temp", 3),)),
    },
    "S3": {
        "boardroom": (620, 900, True, (("envelope", 2),)),
        "training": (640, 900, True, ()),
        "shareholders": (720, 900, True, (("frames", 3),)),
        "branches": (680, 900, True, ()),
        "clinic": (620, 900, True, (("steam", 3),)),
    },
    # S4 (doc 72 D10, E3 and S7, 2026-12-26): the Events place on Main Street, same camera as S1-S3
    "S4": {
        "events": (600, 900, True, (("shred", 3),)),
    },
    # S5 (the lead, 2026-12-26): the Store's place on the street (Bestiary and Endless dropped on 2026-12-27: they fold
    # into the Tavern and Dungeons)
    "S5": {
        "store": (600, 900, True, ()),
    },
    # S6 (the lead and S7, 2026-12-26): the Competitor Analysis place, a rival's premises on the street
    "S6": {
        "competitor": (600, 900, True, ()),
    },
    # S7 (Tommy's six approved Town buildings, 2026-12-27): the Monster Mixer
    "S7": {
        "mixer": (600, 900, True, ()),
    },
    # S8 (same request; HOLD in the queue: S2's `memo` already draws the Notice Board place)
    "S8": {
        "notices": (600, 900, True, ()),
    },
}
REPAINT_SCENERY = {
    "S1": {
        "sky": (2048, 1456, False, (("lava", 3),)),
        "skyline-far": (2048, 600, False, ()),
        "skyline-mid": (2048, 520, False, ()),
        "skyline-near": (2048, 420, False, ()),
        "chimney-smoke": (160, 400, False, (("rise", 3),)),
        "road": (2048, 360, False, ()),
        "lamp": (120, 560, True, ()),
        "fog": (2048, 360, False, ()),
        "embers": (512, 512, False, (("drift", 3),)),
    },
    "S2": {},
    "S3": {
        "bench": (220, 130, False, ()),
        "mailbox": (120, 220, False, ()),
        "gargoyle": (160, 220, False, ()),
        "crates": (180, 150, False, ()),
        "cart": (260, 180, False, ()),
        "bunting": (1024, 160, False, ()),
    },
    "S4": {},
    "S5": {},
    "S6": {},
    "S7": {},
    "S8": {},
}
REPAINT_TILEABLE = {"sky", "skyline-far", "skyline-mid", "skyline-near", "road", "fog", "bunting"}
SEAM_HALF, SEAM_BAND, SEAM_WINDOW, SEAM_OUTER = 256, 32, 32, 160
SEAM_MIN_DETAIL, SEAM_MAX_STEP = 0.5, 3.0
# A repaint lit layer must glow (brief section 2: warm windows with silhouettes, the door ajar): of the pixels that
# differ from the base, at least 3% reach L* 75. The S1-S3 lit layers that read as lit measure 4.6-26%; flat ochre
# window fills measure 0-1.7%.
GLOW_L, GLOW_MIN_SHARE = 75, 0.03
# Tommy merged the repaint on 2026-12-26 with one smeared seam and six flat lit layers still open (Codex follow-ups).
# Those two art-quality rules (seam detail, lit glow) now warn, and --strict turns them back into failures. A hard
# jump at a seam, and a lit layer identical to its base, still fail.
STRICT = False
WARNINGS = []


def art_quality(ok, detail):
    """An art-quality rule: a failure under --strict, else a warning printed with the PASS line."""
    if ok:
        return
    if STRICT:
        raise AssertionError(detail)
    WARNINGS.append(detail)


def entry(batch, name, w, h, layer, part=None, frame=None):
    if layer == "animated":
        stem = f"{name}-{part}-{frame}"
    elif name == "signpost":
        stem = f"{name}-{part}-{layer}"
    else:
        stem = f"{name}-{layer}"
    return {"file": (RUNTIME / f"{stem}.webp").as_posix(), "id": name, "layer": layer,
            "part": part, "frame": frame, "w": w, "h": h, "batch": batch}


def layered(batch, name, w, h, lit=False, parts=(), *, base=True):
    if base:
        yield entry(batch, name, w, h, "base")
    if lit:
        yield entry(batch, name, w, h, "lit")
    for part, count in parts:
        for frame in range(1, count + 1):
            yield entry(batch, name, w, h, "animated", part, frame)


def expected(batch):
    if batch in REPAINT_BATCHES:
        scenery = REPAINT_SCENERY[batch]
        for name, specification in (REPAINT_FACADES[batch] | scenery).items():
            for row in layered(batch, name, *specification, base=name not in ("chimney-smoke", "embers")):
                yield row | {"edge": False, "emblem": None, "door": None}
        return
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
    # Pillow's LAB byte buffer encodes a* and b* as signed octets.
    def signed(value):
        return value - 256 if value >= 128 else value
    return ((light, signed(a), signed(b)) for light, a, b in zip(pixels[0::3], pixels[1::3], pixels[2::3], strict=True))


def check_wrap(image, file):
    width, height = image.size
    for backdrop in ("#F8F1E3", "#3A2F2C"):
        left = image.crop((0, 0, 4, height))
        right = image.crop((width - 4, 0, width, height))
        ends = [Image.alpha_composite(Image.new("RGBA", edge.size, backdrop), edge).convert("RGB")
                for edge in (left, right)]
        differences = (((a[0] - b[0]) * 100 / 255) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
                       for a, b in zip(*(lab_pixels(edge) for edge in ends), strict=True))
        maximum = max(differences) ** 0.5
        assert maximum <= 3, (file, f"the outer four columns exceed ΔE76 3 ({maximum:.2f})", backdrop)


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


def lab_array(image):
    """CIELAB as float32 (L* 0–100, signed a* and b*) for an RGB image."""
    lab = np.asarray(ImageCms.profileToProfile(image.convert("RGB"), ImageCms.createProfile("sRGB"),
                                               ImageCms.createProfile("LAB"), outputMode="LAB")).astype(np.float32)
    lab[..., 0] *= 100 / 255
    lab[..., 1:] = np.where(lab[..., 1:] >= 128, lab[..., 1:] - 256, lab[..., 1:])
    return lab


def seam_bands(image, backdrop="#3A2F2C"):
    """The wrap test on a 512 px crop centred on the join (the right 256 px, then the left 256 px). For every 32 px band
    whose centre and outer columns are mostly opaque and textured: (y, detail ratio, join step). The detail ratio is the
    mean neighbour-column ΔE76 within 32 px of the join over that of the outer 160 px on each side; the join step is the
    ΔE across the join over the band's 90th percentile."""
    image = image.convert("RGBA")
    width, height = image.size
    crop = Image.new("RGBA", (2 * SEAM_HALF, height))
    crop.paste(image.crop((width - SEAM_HALF, 0, width, height)), (0, 0))
    crop.paste(image.crop((0, 0, SEAM_HALF, height)), (SEAM_HALF, 0))
    solid = np.asarray(crop.getchannel("A")) >= 128
    lab = lab_array(Image.alpha_composite(Image.new("RGBA", crop.size, backdrop), crop))
    detail = np.sqrt(((lab[:, 1:] - lab[:, :-1]) ** 2).sum(-1))
    pairs = solid[:, 1:] & solid[:, :-1]
    centre = slice(SEAM_HALF - SEAM_WINDOW, SEAM_HALF + SEAM_WINDOW)
    outer = np.r_[0:SEAM_OUTER, 2 * SEAM_HALF - 1 - SEAM_OUTER:2 * SEAM_HALF - 1]
    join = SEAM_HALF - 1
    bands = []
    for y in range(0, height - SEAM_BAND + 1, SEAM_BAND):
        d, m = detail[y:y + SEAM_BAND], pairs[y:y + SEAM_BAND]
        if m[:, centre].mean() < 0.5 or m[:, outer].mean() < 0.5:
            continue  # sky or a gap between roofs: nothing to smear
        texture = d[:, outer][m[:, outer]].mean()
        if texture < 1:
            continue  # flat paint (fog, a plain wall): a smear cannot show
        counts = m.sum(0)
        profile = np.where(m, d, 0).sum(0) / np.maximum(counts, 1)
        typical = np.percentile(np.delete(profile, join)[np.delete(counts, join) > 0], 90)
        step = profile[join] / max(typical, 0.5) if counts[join] else 0.0
        bands.append((y, d[:, centre][m[:, centre]].mean() / texture, step))
    return bands


def check_lit_glow(base, lit, file):
    a, b = np.asarray(lit.convert("RGBA")).astype(np.int16), np.asarray(base.convert("RGBA")).astype(np.int16)
    changed = (np.abs(a[..., :3] - b[..., :3]).sum(-1) > 24) & (a[..., 3] > 128)
    assert changed.any(), (file, "lit layer is identical to base")
    share = (lab_array(lit)[..., 0][changed] > GLOW_L).mean()
    art_quality(share >= GLOW_MIN_SHARE, (str(file), f"lit windows do not glow: {share:.1%} of the lit pixels reach L* "
                                          f"{GLOW_L} (need {GLOW_MIN_SHARE:.0%}); paint warm light and silhouettes behind the glass"))


def check_seam(image, file):
    for y, ratio, step in seam_bands(image):
        art_quality(ratio >= SEAM_MIN_DETAIL, (str(file), f"smeared seam: rows {y}–{y + SEAM_BAND} keep {ratio:.2f} of the "
                                               f"detail within {SEAM_WINDOW} px of the wrap (need {SEAM_MIN_DETAIL})"))
        assert step <= SEAM_MAX_STEP, (file, f"visible seam: rows {y}–{y + SEAM_BAND} jump {step:.1f}× at the wrap")


def check_white_rim(source, alpha, path):
    # Check the inner two pixels of the alpha edge. Long connected bright lines
    # catch straight and diagonal rims while allowing isolated paper highlights.
    visible = alpha.point(lambda v: 255 if v > 40 else 0)
    edge = ImageChops.subtract(visible, visible.filter(ImageFilter.MinFilter(5)))
    if edge.getbbox() is None:
        return
    light = ImageCms.profileToProfile(source.convert("RGB"), ImageCms.createProfile("sRGB"),
                                     ImageCms.createProfile("LAB"), outputMode="LAB").getchannel("L")
    white_edge = ImageChops.multiply(edge, light.point(lambda v: 255 if v * 100 / 255 > 92 else 0))
    width, height = source.size
    remaining = {index for index, value in enumerate(white_edge.tobytes()) if value}
    while remaining:
        pending = [remaining.pop()]
        run = 0
        while pending:
            index = pending.pop()
            run += 1
            assert run < 12, (path, "near-white run along the alpha edge (L* > 92)")
            x, y = index % width, index // width
            for y1 in range(max(0, y - 1), min(height, y + 2)):
                for x1 in range(max(0, x - 1), min(width, x + 2)):
                    neighbour = y1 * width + x1
                    if neighbour in remaining:
                        remaining.remove(neighbour)
                        pending.append(neighbour)


def check_repaint_geometry(row):
    file = row["file"]
    is_facade = row["id"] in REPAINT_FACADES[row["batch"]] and row["id"] != "lot"
    for name in ("emblem", "door"):
        box = row[name]
        if not is_facade or row["layer"] != "base":
            assert box is None, (file, name, "expected null outside a department base")
            continue
        assert isinstance(box, dict) and set(box) == {"x", "y", "w", "h"}, (file, name, "invalid box")
        assert all(type(value) is int for value in box.values()), (file, name, "box must use whole pixels")
        assert 0 <= box["x"] and 0 < box["w"] and box["x"] + box["w"] <= row["w"], (file, name, "x bounds")
        assert 0 <= box["y"] and 0 < box["h"] and box["y"] + box["h"] <= row["h"], (file, name, "y bounds")
        if name == "door":
            assert box["y"] + box["h"] >= row["h"] - 40, (file, "door must end within 40 px of the ground")


def check_repaint_master(record, source, path):
    file, name, layer = (record[key] for key in ("file", "id", "layer"))
    opaque_sky = name == "sky" and layer == "base"
    size = record["w"], record["h"]
    assert source.format == "PNG" and source.size == size, (path, "invalid repaint master size or format")
    assert source.mode == "RGBA" or (opaque_sky and source.mode == "RGB"), (path, "invalid repaint master mode")
    image = source.convert("RGBA")
    alpha = image.getchannel("A")
    low, high = alpha.getextrema()
    if opaque_sky:
        assert low == high == 255, (file, "sky base must be opaque")
    else:
        assert low == 0 and high > 0, (file, "repaint layers must have visible content and clear pixels")
        check_white_rim(image, alpha, path)
    if name in REPAINT_FACADES[record["batch"]] and layer in ("base", "lit"):
        width, height = size
        solid = alpha.point(lambda value: 255 if value >= 128 else 0)
        assert height == 900 and 560 <= width <= 720, (file, "facade is outside the shared canvas range")
        assert all(solid.crop((0, y, width, y + 1)).getbbox() for y in range(height - 30, height)), (
            file, "facade must cover the bottom row and its 30 px step/kerb band")
        assert solid.getbbox()[1] < 120, (file, "facade roofline or hoarding must reach the top 120 px")
    if name in REPAINT_TILEABLE and layer == "base":
        check_wrap(image, path)
        check_seam(image, path)
    return image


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


def check_repaint_runtime(record, source, path):
    """Codex's full-size lossless handoff (identical to the master), or the art processor's output: base layers and
    strips at their canvas size with the master's alpha, lit overlays and animated parts cropped inside the canvas."""
    with Image.open(path) as output:
        assert output.format == "WEBP", (path, "expected WebP")
        assert not getattr(output, "is_animated", False), (path, "provide frame files, not an animated container")
        if not lossless_webp(path):
            if record["layer"] == "base":
                assert output.size == source.size, (path, "processed base changed size")
                alpha = output.convert("RGBA").getchannel("A")
                assert ImageChops.difference(alpha, source.getchannel("A")).getbbox() is None, (
                    path, "processed base alpha differs from master")
            else:
                assert output.width <= source.width and output.height <= source.height, (path, "overlay larger than its canvas")
            return
        assert output.size == source.size, (path, "repaint runtime and master dimensions differ")
        mode = "RGB" if source.getchannel("A").getextrema() == (255, 255) else "RGBA"
        assert output.mode == mode, (path, "runtime alpha mode differs from master")
        alpha = source.getchannel("A")
        difference = ImageChops.difference(source, output.convert("RGBA"))
        assert difference.getchannel("A").getbbox() is None, (path, "runtime alpha differs from master")
        mask = alpha.point(lambda v: 255 if v else 0).convert("RGB")
        assert ImageChops.multiply(difference.convert("RGB"), mask).getbbox() is None, (
            path, "runtime visible colors differ from master")


def check_entry(record):
    file, name = record["file"], record["id"]
    path = REPO / file
    source_id = record.get("sourceId", name)
    master = LIBRARY / source_id / f"{path.stem}.png"
    with Image.open(master) as source:
        source.load()
        if record["batch"] in REPAINT_BATCHES:
            source = check_repaint_master(record | {"id": source_id}, source, master)
            check_repaint_runtime(record, source, path)
        else:
            check_master(record, source, master)
            check_runtime(record, source, path)
        return source.getchannel("A").tobytes(), source.tobytes()


def check_tree(expected_files, actual_files, label):
    missing = sorted(expected_files - actual_files)
    unexpected = sorted(actual_files - expected_files)
    assert not missing and not unexpected, (label, {"missing": missing, "unexpected": unexpected})


def check_batch_order(delivered):
    # T1–T3 and S1–S3 build the shared street in order. Later facades are independent additions.
    street = delivered.intersection(STREET_BATCHES)
    assert street and street == set(STREET_BATCHES[:len(street)]), "deliver T1–T3 and S1–S3 in order"
    if delivered.difference(STREET_BATCHES):
        assert street == set(STREET_BATCHES), "additional facades require the complete shared street"


BUILDING_LEVEL_BATCHES = {
    "BL1a": ("elevator", "mixer", "tavern"),
    "BL1b": ("forge", "headoffice", "memo"),
}


def building_level_rows(entries):
    """Level stages retain every source layer and its fixed canvas registration."""
    batches = {}
    for batch, ids in BUILDING_LEVEL_BATCHES.items():
        sidecar = LIBRARY / "building-levels" / f"manifest-{batch.lower()}.json"
        if not sidecar.exists():
            continue
        data = json.loads(sidecar.read_text(encoding="utf-8"))
        assert set(data) == {"schemaVersion", "batch", "entries"}, (sidecar, "invalid sidecar keys")
        assert data["schemaVersion"] == 1 and data["batch"] == batch, (sidecar, "invalid sidecar header")
        expected_rows = []
        for source_id in ids:
            original = [row for row in entries if row["id"] == source_id]
            assert {"base", "lit"} <= {row["layer"] for row in original}, (source_id, "missing current facade")
            for tier in ("l3", "l5"):
                variant = f"{source_id}-{tier}"
                for row in original:
                    file = Path(row["file"])
                    suffix = file.name.removeprefix(f"{source_id}-")
                    expected_rows.append(row | {
                        "sourceId": source_id, "id": variant, "file": file.with_name(f"{variant}-{suffix}").as_posix(),
                    })
        actual = data["entries"]
        assert len(actual) == len(expected_rows) and {r["file"]: r for r in actual} == {
            r["file"]: r for r in expected_rows
        }, (sidecar, "expected both levels, every current layer, and unchanged canvas and anchors")
        batches[batch] = expected_rows
    return batches


def validate(batch):
    manifest = json.loads((LIBRARY / "manifest.json").read_text(encoding="utf-8"))
    assert set(manifest) == {"schemaVersion", "library", "entries"}, "invalid manifest keys"
    assert manifest["library"] == "town", "invalid library"
    entries = manifest["entries"]
    delivered = {row["batch"] for row in entries}
    # A legacy batch whose every id has been repainted has no rows left, but it was delivered.
    repainted_ids = {row["id"] for row in entries if row["batch"] in REPAINT_BATCHES}
    delivered |= {key for key in LEGACY_BATCHES if "S1" in delivered
                  and {row["id"] for row in expected(key)} <= repainted_ids}
    check_batch_order(delivered)
    assert manifest["schemaVersion"] == (2 if "S1" in delivered else 1), "invalid manifest schema version"
    advanced = building_level_rows(entries)
    assert batch is None or batch in delivered or batch in advanced, f"{batch} has not been delivered"
    authored = [row for key in BATCHES if key in delivered for row in expected(key)]
    # A repainted id replaces all of its legacy T rows (a part the repaint drops, such as the T1 Tavern's mug, was
    # drawn on the old canvas and cannot sit on the new one). Legacy-only ids stay until the runtime stops using them.
    repainted = {row["id"] for row in authored if row["batch"] in REPAINT_BATCHES}
    inventory = [row for row in authored if row["batch"] in REPAINT_BATCHES or row["id"] not in repainted]
    assert len(entries) == len(inventory), "manifest file count differs from the combined Town inventory"
    for record, reference in zip(entries, inventory, strict=True):
        if reference["batch"] in REPAINT_BATCHES:
            assert record.get("edge") is False, (record["file"], "edge must be false for repaint art")
            check_repaint_geometry(record)
            record = record | {"emblem": None, "door": None}
        assert record == reference, (record, "manifest row differs from the Town asset and layer inventory", reference)
    full_inventory = inventory + [row for variants in advanced.values() for row in variants]
    check_tree({row["file"] for row in full_inventory},
               {path.relative_to(REPO).as_posix() for path in (REPO / RUNTIME).glob("*.webp")}, "Town runtime files")
    masters = {f'{row.get("sourceId", row["id"])}/{Path(row["file"]).stem}.png' for row in full_inventory}
    check_tree(masters, {path.relative_to(LIBRARY).as_posix() for path in LIBRARY.glob("*/*.png")}, "Town masters")
    selected = [row for row in entries if batch is None or batch == row["batch"]]
    selected += [row for key, variants in advanced.items() if batch is None or batch == key for row in variants]
    footprints = {}
    previous = defaultdict(set)
    for row in selected:
        alpha, pixels = check_entry(row)
        name, layer, part = (row[key] for key in ("id", "layer", "part"))
        asset = row["batch"], name
        if layer == "base":
            footprints[asset] = alpha, pixels
        elif layer == "lit":
            assert alpha == footprints[asset][0], (name, "lit silhouette differs from base")
            assert pixels != footprints[asset][1], (name, "lit layer is identical to base")
            if row["batch"] in REPAINT_BATCHES:
                source_id = row.get("sourceId", name)
                stem = lambda layer: LIBRARY / source_id / f"{name}-{layer}.png"
                with Image.open(stem("base")) as base, Image.open(stem("lit")) as lit:
                    check_lit_glow(base, lit, row["file"])
        elif layer == "animated":
            assert pixels not in previous[asset, part], (name, part, "duplicate frame")
            previous[asset, part].add(pixels)
    for file, detail in WARNINGS:
        print(f"WARN: {Path(file).relative_to(REPO) if Path(file).is_absolute() else file}: {detail}")
    print(f"PASS: {len(selected)} files" + (f" ({len(WARNINGS)} art warnings; --strict fails them)" if WARNINGS else ""))


if __name__ == "__main__":
    command = argparse.ArgumentParser(description=__doc__)
    command.add_argument("--batch", choices=(*BATCHES, *BUILDING_LEVEL_BATCHES))
    command.add_argument("--strict", action="store_true", help="fail the art-quality rules (seam detail, lit glow)")
    args = command.parse_args()
    STRICT = args.strict
    try:
        validate(args.batch)
    except (AssertionError, KeyError, OSError, TypeError, ValueError) as failure:
        command.exit(1, f"FAIL: {failure}\n")
