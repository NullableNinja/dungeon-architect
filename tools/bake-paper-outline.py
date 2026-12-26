"""Bake the papercraft die-cut edge into processed runtime sprites (Paper Material §4.4, performance audit 32).

The CSS outline (four offset drop-shadows plus a cast shadow on every sprite) was the largest raster cost in a raid.
This post-process draws the same white edge (#fffaf0) into the image itself, once, by dilating each cell's alpha
silhouette with a disc and laying the white edge under the art. The CSS then needs only one cast shadow.

It runs AFTER tools/process-v05-art.py (and never edits it). Two manifests:
- tools/paper-baked.lock.json: every baked file with the SHA-256 of its baked bytes (for this script only);
- src/v04/art/paper-baked.json: the baked sprite ids per folder, which the runtime (src/v04/ui/art05.tsx, art.tsx)
  reads to mark those sprites `data-baked`; every other sprite keeps the CSS outline as a fallback.
Idempotent: a file whose bytes still match its lock entry is already baked and is skipped, so a re-run never
thickens an edge; a file the art processor rewrote (new bytes) is baked again. A cell whose silhouette would reach the cell border is left unbaked (CSS fallback) and reported.
Such a file is recorded in the lock as `skip:<sha256>` (doc 57: the Server Pits Lord's action cape reaches its cell edge), so
--check accepts it until its bytes change; it is not listed in the runtime manifest, so it keeps the CSS outline.

Edge width: --radius px per 256 px cell, scaled with the cell size (384 px cells get 1.5x). The default (9) matches the
CSS outline at the board and battle sizes (2 px at ~57 px, 3 px at ~85 px on screen); see docs/32_PERFORMANCE_AUDIT.md.

Which sprites: v05/characters (all), v05/adventurers (all), v05/monsters for combat looks only (office staff portraits
never had an outline), the v0.4 art/monsters and art/adventurers single sprites, and (doc 57) the v05/directors
idle|action strips of the theme Lords (their busts, portrait_ and supervisor_, keep no outline like the champion busts),
(doc 58 section 15) the Competitor Analysis CEO strips and busts, field agent strips (4 cells) and busts, and the
Chaperone and elite overlay kits, (doc 59 section 4) the Town's building and prop
base layers marked `baked` (only manifest `edge: true`; the repaint has none), 9 px wide on their 2x canvases, and the
spec-driven intake libraries (art-source/<library>/spec.json, stream A1: the Bestiary, the live events): every
runtime file of a row with `edge: true`, 9 px per 256 px of its shorter side.

Run: python3 -I tools/bake-paper-outline.py [--radius 9] [--quality 86] [--check] [--force]
  --check  report what would be baked; write nothing (exit 1 if anything is unbaked)
  --force  re-bake from the current bytes even if the manifest says baked (thickens the edge: only after reprocessing)
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART = ROOT / 'src' / 'v04' / 'art'
LOCK = ROOT / 'tools' / 'paper-baked.lock.json'
MANIFEST = ART / 'paper-baked.json'
EDGE = (0xFF, 0xFA, 0xF0)


def disc(radius: float) -> list[tuple[int, int, float]]:
    """Offsets of a disc with an anti-aliased rim: (dx, dy, weight)."""
    r = int(np.ceil(radius))
    out = []
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            d = (dx * dx + dy * dy) ** 0.5
            w = min(1.0, max(0.0, radius + 0.5 - d))
            if w > 0:
                out.append((dx, dy, w))
    return out


def dilate(alpha: np.ndarray, radius: float) -> np.ndarray:
    """Grey-scale dilation of alpha (0..1) by a disc."""
    r = int(np.ceil(radius))
    h, w = alpha.shape
    pad = np.pad(alpha, r)
    out = np.zeros_like(alpha)
    for dx, dy, wt in disc(radius):
        np.maximum(out, pad[r + dy:r + dy + h, r + dx:r + dx + w] * wt, out=out)
    return out


def bake_cell(cell: np.ndarray, radius: float) -> np.ndarray | None:
    """RGBA float cell -> baked cell, or None when the edge would reach the cell border."""
    a = cell[..., 3]
    edge = dilate(a, radius)
    if edge[0, :].max() > 0.02 or edge[-1, :].max() > 0.02 or edge[:, 0].max() > 0.02 or edge[:, -1].max() > 0.02:
        return None
    out = np.empty_like(cell)
    # Source over the white edge (straight alpha).
    ea = edge * (1 - a)
    oa = a + ea
    safe = np.where(oa > 0, oa, 1)
    for c in range(3):
        out[..., c] = (cell[..., c] * a + (EDGE[c] / 255) * ea) / safe
    out[..., 3] = oa
    return out


def cells_of(path: Path) -> tuple[int, int]:
    """(cell size, cell count) for a runtime sprite: 4W x W strips hold four cells (the CA-2 field agents' idle, walk,
    walk, action, and the Chaperone and elite overlay kits), 2W x W strips two, squares one."""
    w, h = Image.open(path).size
    if w == 4 * h:
        return h, 4
    if w == 2 * h:
        return h, 2
    if w == h:
        return h, 1
    raise ValueError(f'{path.name}: unexpected size {w}x{h}')


def bake_canvas(rel: str, radius: float, quality: int) -> tuple[str, str | None, str]:
    """Doc 59 Town base layers: one free-size canvas, the edge `radius` px wide on the 2x file (not scaled by a cell).
    Their baseline sits on the canvas's bottom edge and some props come within a few px of the sides, so the canvas is
    padded, baked and cropped back: the edge is cut flat where the canvas ends (the ground line, a signpost's arrow tip)."""
    path = ART / rel
    im = np.asarray(Image.open(path).convert('RGBA'), dtype=np.float32) / 255
    r = int(np.ceil(radius)) + 2
    baked = bake_cell(np.pad(im, ((r, r), (r, r), (0, 0))), radius)
    if baked is None:  # cannot happen with the padding; kept for symmetry with the cell path
        return rel, None, 'edge would reach the padded border'
    out = baked[r:-r, r:-r]
    Image.fromarray(np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8), 'RGBA').save(path, 'WEBP', quality=quality, method=6)
    return rel, hashlib.sha256(path.read_bytes()).hexdigest(), 'baked'


def bake_file(job: tuple[str, float, int]) -> tuple[str, str | None, str]:
    rel, radius256, quality = job
    if rel.startswith(TOWN):
        return bake_canvas(rel, radius256, quality)
    if INTAKE and rel.startswith(INTAKE):  # one free-size canvas: the edge scales with its shorter side
        with Image.open(ART / rel) as im:
            return bake_canvas(rel, radius256 * min(im.size) / 256, quality)
    path = ART / rel
    size, count = cells_of(path)
    im = np.asarray(Image.open(path).convert('RGBA'), dtype=np.float32) / 255
    radius = radius256 * size / 256
    parts = []
    for i in range(count):
        baked = bake_cell(im[:, i * size:(i + 1) * size], radius)
        if baked is None:
            return rel, None, f'edge would reach the cell border (cell {i}); left for the CSS fallback'
        parts.append(baked)
    out = np.concatenate(parts, axis=1)
    Image.fromarray(np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8), 'RGBA').save(path, 'WEBP', quality=quality, method=6)
    return rel, hashlib.sha256(path.read_bytes()).hexdigest(), 'baked'


TOWN = 'v05/town/'


def intake_specs() -> list[dict]:
    """Stream A1 intake libraries (art-source/<library>/spec.json), whose rows say `edge: true` for stickers and icons."""
    return [json.loads(p.read_text()) for p in sorted((ROOT / 'art-source').glob('*/spec.json'))]


INTAKE = tuple(Path(spec['runtime']).relative_to('src/v04/art').as_posix() + '/' for spec in intake_specs())


def intake_targets() -> list[str]:
    """The processed runtime files of every intake row with `edge: true` (and each of its frames)."""
    rels = []
    for spec in intake_specs():
        folder = Path(spec['runtime']).relative_to('src/v04/art').as_posix()
        for row in (r for rows in spec['batches'].values() for r in rows if r['edge']):
            stems = [f"{row['id']}-{n}" for n in range(1, row['frames'] + 1)] if row.get('frames') else [row['id']]
            rels += [f'{folder}/{stem}.webp' for stem in stems if (ART / folder / f'{stem}.webp').exists()]
    return rels


def town_targets() -> list[str]:
    """Doc 59 section 4: the Town base layers the art processor marked `baked` in artLibrary.json (buildings and props;
    not the lit overlays, animated parts, tileable strips or interior bands)."""
    lib = json.loads((ROOT / 'src' / 'v04' / 'engine' / 'artLibrary.json').read_text()).get('town', {})
    return [f'{TOWN}{key}-base.webp' for key, item in sorted(lib.items()) if item.get('baked') and (ART / f'{TOWN}{key}-base.webp').exists()]


def targets() -> list[str]:
    looks = json.loads((ROOT / 'src' / 'v04' / 'engine' / 'monsterLooks.json').read_text())
    combat = {look for ids in looks['monsters'].values() for look in ids}
    rels = []
    for group in ('v05/characters', 'v05/adventurers', 'monsters', 'adventurers'):
        rels += [p.relative_to(ART).as_posix() for p in sorted((ART / group).glob('*.webp'))]
    rels += [p.relative_to(ART).as_posix() for p in sorted((ART / 'v05' / 'monsters').glob('*.webp')) if p.stem in combat]
    rels += [p.relative_to(ART).as_posix() for p in sorted((ART / 'v05' / 'directors').glob('*.webp'))
             if not p.stem.startswith(('portrait_', 'supervisor_'))]
    # doc 58 section 15: the Competitor Analysis CEOs (2-cell strips) and their busts, delivered without the edge; and
    # (CA-2 to CA-5, README "apply the runtime paper edge during integration") the field agents (4-cell strips), their
    # busts, and the Chaperone and elite overlay kits (4 cells each)
    rels += [p.relative_to(ART).as_posix() for p in sorted((ART / 'v05' / 'competitor').glob('*.webp'))
             if p.stem.startswith(('ceo_', 'agent_', 'bust_')) or p.stem in ('chaperone_kit', 'elite_kit')]
    return rels + town_targets() + intake_targets()


def write_runtime_manifest(lock: dict[str, str]) -> None:
    groups: dict[str, list[str]] = {}
    for rel in sorted(lock):
        if lock[rel].startswith('skip:') or rel.startswith(TOWN):
            continue  # left unbaked: the runtime keeps its CSS outline (the Town draws no CSS outline: not listed)
        folder, _, name = rel.rpartition('/')
        groups.setdefault(folder, []).append(name.removesuffix('.webp'))
    MANIFEST.write_text(json.dumps(groups, separators=(',', ':'), sort_keys=True) + '\n')


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--radius', type=float, default=9.0, help='edge width in px per 256 px cell (default 9)')
    ap.add_argument('--quality', type=int, default=86, help='WebP quality for the re-encode (default 86)')
    ap.add_argument('--check', action='store_true', help='report only; exit 1 if any target is unbaked')
    ap.add_argument('--force', action='store_true', help='bake even files the manifest lists as baked')
    args = ap.parse_args()
    manifest: dict[str, str] = json.loads(LOCK.read_text()) if LOCK.exists() else {}
    rels = targets()
    def done(r: str) -> bool:
        digest = hashlib.sha256((ART / r).read_bytes()).hexdigest()
        return manifest.get(r) in (digest, f'skip:{digest}')
    todo = [r for r in rels if args.force or not done(r)]
    kept = sum(1 for r in rels if str(manifest.get(r, '')).startswith('skip:') and r not in todo)
    print(f'{len(rels)} sprites, {len(rels) - len(todo)} already baked, {len(todo)} to bake (radius {args.radius}/256 px)'
          + (f'; {kept} left for the CSS fallback (edge reaches the cell border)' if kept else ''))
    if args.check:
        for r in todo:
            print('  unbaked:', r)
        return 1 if todo else 0
    skipped = []
    with ProcessPoolExecutor() as pool:
        for rel, digest, note in pool.map(bake_file, [(r, args.radius, args.quality) for r in todo]):
            if digest:
                manifest[rel] = digest
            else:
                manifest[rel] = 'skip:' + hashlib.sha256((ART / rel).read_bytes()).hexdigest()
                skipped.append((rel, note))
    manifest = {k: manifest[k] for k in sorted(manifest) if (ART / k).exists()}
    LOCK.write_text(json.dumps(manifest, indent=0, sort_keys=True) + '\n')
    write_runtime_manifest(manifest)
    for rel, note in skipped:
        print('  skipped:', rel, '-', note)
    print(f'baked {len(todo) - len(skipped)}, skipped {len(skipped)}; lock lists {len(manifest)}, '
          f'{sum(1 for v in manifest.values() if v.startswith("skip:"))} of them left for the CSS fallback')
    return 0


if __name__ == '__main__':
    sys.exit(main())
