"""v1.0 W8 (docs/46_PLATFORM.md): the install icons, cut from the same ui-kit gate icon as public/favicon.png.

Run from the repository root: python3 tools/make-pwa-icons.py  (Pillow). Writes public/icons/*.png.
- icon-192.png, icon-512.png ("any"): the gate on a rounded basalt tile with lava light underneath.
- maskable-512.png ("maskable"): a full-bleed tile; the gate sits inside the 80% safe zone so any mask shape keeps it whole.
- public/apple-touch-icon.png (180): an opaque full-bleed tile (iOS rounds the corners itself and turns transparency black).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SHEET = ROOT / 'art-source/ui-kit/icons_ui.webp'
OUT = ROOT / 'public/icons'
BASALT, BASALT_DK, LAVA = (58, 47, 44), (36, 28, 26), (255, 122, 30)  # theme09.css --v9-basalt, --v9-basalt-dk, --v9-lava


def gate() -> Image.Image:
    cell = Image.open(SHEET).convert('RGBA').crop((0, 0, 256, 256))  # icons_ui cell 0: the dungeon gate
    return cell.crop(cell.getbbox())


def tile(size: int, radius: int, gate_frac: float) -> Image.Image:
    s = size * 4  # draw large, downsample once (smooth edges)
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    bg = Image.new('RGBA', (s, s), BASALT_DK + (255,))
    # lava light from below, a warm basalt lamp from above
    glow = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(glow)
    d.ellipse((-s * 0.25, s * 0.70, s * 1.25, s * 1.35), fill=LAVA + (150,))
    d.ellipse((s * 0.05, -s * 0.45, s * 0.95, s * 0.55), fill=BASALT + (255,))
    glow = glow.filter(ImageFilter.GaussianBlur(s * 0.09))
    bg = Image.alpha_composite(bg, glow)
    mask = Image.new('L', (s, s), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, s - 1, s - 1), radius=radius * 4, fill=255)
    img.paste(bg, (0, 0), mask)
    g = gate()
    side = int(s * gate_frac)
    scale = side / max(g.size)
    g = g.resize((max(1, int(g.width * scale)), max(1, int(g.height * scale))), Image.LANCZOS)
    # a soft contact shadow so the gate sits on the desk
    shadow = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    sx, sy = (s - g.width) // 2, (s - g.height) // 2 + int(s * 0.02)
    shadow.paste((20, 10, 5, 140), (sx, sy + int(s * 0.015)), g)
    shadow = shadow.filter(ImageFilter.GaussianBlur(s * 0.012))
    img = Image.alpha_composite(img, Image.composite(shadow, Image.new('RGBA', (s, s), (0, 0, 0, 0)), mask))
    img.alpha_composite(g, (sx, sy))
    return img.resize((size, size), Image.LANCZOS)


def save(img: Image.Image, path: Path) -> None:
    """Full-colour PNG: a 256-colour palette bands the dark gradient visibly (tried; 10 KB instead of 44 KB for the 192)."""
    img.save(path, optimize=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    save(tile(192, 40, 0.74), OUT / 'icon-192.png')
    save(tile(512, 108, 0.74), OUT / 'icon-512.png')
    save(tile(512, 0, 0.58).convert('RGB'), OUT / 'maskable-512.png')  # 58% of the side: inside the 80% safe circle
    save(tile(180, 0, 0.74).convert('RGB'), ROOT / 'public/apple-touch-icon.png')
    for f in sorted([*OUT.glob('*.png'), ROOT / 'public/apple-touch-icon.png']):
        print(f.relative_to(ROOT), Image.open(f).size, f.stat().st_size)


if __name__ == '__main__':
    main()
