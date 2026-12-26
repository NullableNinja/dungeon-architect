#!/usr/bin/env python3
"""Check the Dungeon Architect store and PWA art contracts from Doc 63."""

from pathlib import Path
from struct import unpack

import numpy as np
from PIL import Image, ImageChops


LIBRARY = Path(__file__).resolve().parent
REPOSITORY = LIBRARY.parents[1]
PUBLIC = REPOSITORY / "public"
EMBER = (216, 64, 28)
ICON_SIZE = 1024
SAFE_RADIUS = 512 * .4


def open_image(path, size, format_name, mode):
    image = Image.open(path)
    assert image.size == size, (path.name, "size", image.size, size)
    assert image.format == format_name and not image.is_animated, (path.name, "expected a single", format_name)
    assert image.mode == mode, (path.name, "mode", image.mode, mode)
    image.load()
    return image


def webp_codec(path):
    with path.open("rb") as handle:
        riff, _, webp = unpack("<4sI4s", handle.read(12))
        assert (riff, webp) == (b"RIFF", b"WEBP"), path.name
        while block := handle.read(8):
            tag, size = unpack("<4sI", block)
            if tag in (b"VP8 ", b"VP8L"):
                return tag
            handle.seek(size + size % 2, 1)
    raise AssertionError((path.name, "missing image codec payload"))


def validate_icons():
    original = open_image(PUBLIC / "icons/icon-1024.png", (ICON_SIZE, ICON_SIZE), "PNG", "RGB")
    for filename, size in (("icons/icon-512.png", 512), ("icons/icon-192.png", 192), ("apple-touch-icon.png", 180)):
        with open_image(PUBLIC / filename, (size, size), "PNG", "RGB") as output:
            scaled = original.resize((size, size), Image.Resampling.LANCZOS)
            assert ImageChops.difference(output, scaled).getbbox() is None, (filename, "differs from icon reduction")
    with open_image(PUBLIC / "favicon.png", (64, 64), "PNG", "RGB") as icon:
        assert icon.getpixel((0, 0)) == EMBER and icon.getextrema() != ((216,216), (64,64), (28,28)), icon.filename

    with open_image(PUBLIC / "icons/maskable-512.png", (512, 512), "PNG", "RGB") as icon:
        art = np.any(np.asarray(icon) != EMBER, axis=2)
        rows, columns = np.nonzero(art)
        assert len(rows), "maskable icon is empty"
        distance = np.hypot(rows - 255.5, columns - 255.5)
        radius = float(distance.max())
        assert radius <= SAFE_RADIUS, ("maskable art crosses the central 80% circle", radius)
    return radius


def main():
    radius = validate_icons()
    for name, size in (("splash-1290x2796.webp", (1290, 2796)), ("feature-1024x500.webp", (1024, 500))):
        path = LIBRARY / name
        with open_image(path, size, "WEBP", "RGB"):
            assert webp_codec(path) == b"VP8 ", (name, "expected opaque lossy WebP")
    wordmark_path = LIBRARY / "logo-wordmark.webp"
    with open_image(wordmark_path, (1600, 480), "WEBP", "RGBA") as wordmark:
        assert webp_codec(wordmark_path) == b"VP8L", "expected lossless wordmark"
        alpha = wordmark.getchannel("A")
        assert alpha.getextrema() == (0, 255), "wordmark must have both opaque letters and a transparent canvas"
        left, top, right, bottom = alpha.getbbox()
        assert left > 0 and top > 0 and right < 1600 and bottom < 480, "wordmark fills an outer edge"
    print(f"PASS: 6 PWA PNGs, 3 store WebPs; maskable art radius {radius:.2f}/{SAFE_RADIUS:.2f} px.")


if __name__ == "__main__":
    main()
