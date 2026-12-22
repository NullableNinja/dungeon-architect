#!/usr/bin/env python3
"""Turn ChatGPT's v0.5 source art (art-source/v05) into lazily loadable runtime WebP files (src/v04/art/v05).

- characters/<id>.webp  one 512x256 strip per manifest appearance: idle cell at x=0, action cell at x=256
                        (exact 256 px manifest rects, alpha kept) so a battle only fetches the few heroes on screen.
- effects/<skill>.webp  256x256        boards/<theme>.webp  640x960        adventurers/<class>_2.webp  384x384
- backgrounds/boss_<gate>.webp 960x640, backgrounds/company_map.webp 640x960
- icons/board-<0..15>.webp, icons/traps-<0..10>.webp  128x128 (sliced on the 256 px grid, then resized)
- monsters/<id>.webp    512x256 idle|action strip per monster-library entry (combat monsters and office staff, facing right)
- src/v04/engine/appearances.json  { classId: [appearance ids in manifest order] }
- fx/<id>.webp          art-source/fx-library effects: horizontal strip of the entry's frames in manifest order,
                        each 160x160 (projectiles: body, trail = two simultaneous layers, not a sequence)
- src/v04/engine/fx.json { id: { name, kind, frames, fps, loop, skillId, evolved, statusId, combo, element, anchor, parts? } }
- src/v04/engine/monsterLooks.json { monsters: { monsterId: [ids] }, staff: [{ id, role }], hints: { id: actionHint } }
                        for ALL MONSTER_IDS in src/v04/engine/types.ts (the common eight and the 24 v0.7 types):
                        looks come from art-source/v05/monster-library and, when present, art-source/roster-library
v0.7 libraries (docs/29_V07_CHATGPT_REQUEST.md; each step is skipped while its manifest.json is absent):
- directors/<themeId>.webp           1024x512 idle|action strip from art-source/director-library (512 px cells)
- directors/portrait_<themeId>.webp  256x256 bust from the same library's portraits sheet
- company/<entryId>.webp             art-source/company-library entries: stages and scenes 960x640, backgrounds
                                     640x960 (or 960x640 landscape), icons/badges/tabs 128x128, card frames 384x576,
                                     stamps 384x192, vignettes 512x384, two-pose investors 512x256 strips

Idempotent and incremental: each output is keyed by a hash of its source pixels and encode settings
(src/v04/art/v05/.process-cache.json); unchanged files are not re-encoded, stale files are removed.
WebP encoding (method 6) runs on all cores. Missing libraries are skipped, so the step order never breaks.
Run: python3 -I tools/process-v05-art.py [--force] [--root DIR]   (--root: a repo-shaped tree, used by the tests)"""
import hashlib
import shutil
import json
import os
import re
import sys
from concurrent.futures import Future, ProcessPoolExecutor
from pathlib import Path
from PIL import Image

CLASSES = ['knight', 'mage', 'cleric', 'rogue', 'ranger', 'barbarian', 'bard', 'paladin']
BOARD_CELLS, TRAP_CELLS = 16, 11
root = src = out = CACHE = Path()


def configure(base: Path) -> None:
    """Point every step at a repo-shaped tree (the real repo by default; a fixture tree in tests)."""
    global root, src, out, CACHE
    root = base.resolve()
    src, out = root / 'art-source' / 'v05', root / 'src' / 'v04' / 'art' / 'v05'
    CACHE = out / '.process-cache.json'


configure(Path(__file__).resolve().parent.parent)


def ts_ids(name: str) -> list[str]:
    """String ids of `export const NAME = [...] as const` in src/v04/engine/types.ts, expanding `...OTHER` spreads,
    so the processor always covers exactly the code's ids (MONSTER_IDS, THEME_IDS)."""
    text = (root / 'src' / 'v04' / 'engine' / 'types.ts').read_text()
    m = re.search(rf'export const {name}\s*=\s*\[(.*?)\]\s*as const', text, re.S)
    if not m:
        raise SystemExit(f'types.ts has no {name}')
    ids: list[str] = []
    for token in re.findall(r"\.\.\.([A-Z0-9_]+)|'([^']+)'", m.group(1)):
        ids.extend(ts_ids(token[0]) if token[0] else [token[1]])
    return ids


def encode(im: Image.Image, path: Path, quality: int) -> Path:
    im.save(path, 'WEBP', quality=quality, method=6)
    return path


class Writer:
    """Resizes in-process and hands the slow WebP encode to a worker pool, skipping outputs whose
    source pixels and settings are unchanged since the last run."""

    def __init__(self, pool: ProcessPoolExecutor, cache: dict[str, str]):
        self.pool, self.cache = pool, cache
        self.pending: list[Future] = []
        self.paths: list[Path] = []
        self.keys: dict[str, str] = {}
        self.skipped = 0

    def save(self, im: Image.Image, path: Path, size=None, quality=82):
        path.parent.mkdir(parents=True, exist_ok=True)
        if size and im.size != size:
            im = im.resize(size, Image.LANCZOS)
        rel = path.relative_to(out).as_posix()
        key = hashlib.sha256(f'{im.mode}|{im.size}|q{quality}|m6|'.encode() + im.tobytes()).hexdigest()
        self.paths.append(path)
        self.keys[rel] = key
        if self.cache.get(rel) == key and path.exists():
            self.skipped += 1
            return
        self.pending.append(self.pool.submit(encode, im, path, quality))

    def results(self) -> list[Path]:
        for f in self.pending:
            f.result()
        return self.paths


def pose_strip(sheet: Image.Image, ch: dict, anomalies: list[str], size: int = 256):
    """(2*size)x(size) strip: idle cell at x=0, action cell at x=size (exact manifest rects, alpha kept)."""
    poses = {f['pose']: f for f in ch['frames']}
    if set(poses) != {'idle', 'action'}:
        anomalies.append(f"{ch['id']}: poses {sorted(poses)}")
        return None
    strip = Image.new('RGBA', (2 * size, size), (0, 0, 0, 0))
    for slot, pose in enumerate(('idle', 'action')):
        f = poses[pose]
        cell = sheet.crop((f['x'], f['y'], f['x'] + f['width'], f['y'] + f['height']))
        if cell.size != (size, size):
            anomalies.append(f"{ch['id']}/{pose}: {cell.size}")
            cell = cell.resize((size, size), Image.LANCZOS)
        if cell.getchannel('A').getbbox() is None:
            anomalies.append(f"{ch['id']}/{pose}: empty cell")
        strip.paste(cell, (slot * size, 0))
    return strip


def load_library(lib: Path):
    """(manifest, {sheetId: RGBA image}) for a library folder, or None while its manifest.json is absent."""
    if not (lib / 'manifest.json').exists():
        return None
    manifest = json.loads((lib / 'manifest.json').read_text())
    return manifest, {s['id']: Image.open(lib / s['file']).convert('RGBA') for s in manifest['sheets']}


def characters(w: Writer, anomalies: list[str]) -> dict[str, list[str]]:
    by_class: dict[str, list[str]] = {c: [] for c in CLASSES}
    lib = load_library(src / 'character-library')
    if lib is None:
        return by_class
    manifest, sheets = lib
    for ch in manifest['characters']:
        strip = pose_strip(sheets[ch['sheetId']], ch, anomalies)
        if strip is None:
            continue
        w.save(strip, out / 'characters' / f"{ch['id']}.webp")
        if ch['classId'] not in by_class:
            anomalies.append(f"{ch['id']}: unknown class {ch['classId']}")
            continue
        by_class[ch['classId']].append(ch['id'])
    for cls, count in manifest['classCounts'].items():
        if len(by_class.get(cls, [])) != count:
            anomalies.append(f'{cls}: {len(by_class.get(cls, []))} appearances, manifest classCounts says {count}')
    return by_class


ROSTER_LOOK = re.compile(r'^(?P<type>[a-z_]+)_0[1-6]$')


def monsters(w: Writer, anomalies: list[str]) -> dict:
    """Looks for every MONSTER_IDS type: the v0.5 monster library (common eight + office staff) and the v0.7
    roster library (24 new types, looks `<monsterId>_01`..`_06`). Each library checks its own monsterCounts."""
    types = ts_ids('MONSTER_IDS')
    looks: dict = {'monsters': {m: [] for m in types}, 'staff': [], 'hints': {}}
    for lib_dir in (src / 'monster-library', root / 'art-source' / 'roster-library'):
        lib = load_library(lib_dir)
        if lib is None:
            continue
        manifest, sheets = lib
        name = lib_dir.name
        found: dict[str, int] = {}
        staff = 0
        for ch in manifest['characters']:
            if ch.get('sheetId') not in sheets:
                anomalies.append(f"{name}/{ch['id']}: unknown sheet {ch.get('sheetId')}")
                continue
            strip = pose_strip(sheets[ch['sheetId']], ch, anomalies)
            if strip is None:
                continue
            if ch['kind'] == 'combat_monster':
                if ch.get('monsterId') not in looks['monsters']:
                    anomalies.append(f"{ch['id']}: unknown monsterId {ch.get('monsterId')}")
                    continue
                if name == 'roster-library':
                    m = ROSTER_LOOK.match(ch['id'])
                    if not m or m['type'] != ch['monsterId']:
                        anomalies.append(f"{ch['id']}: roster look ids must be <monsterId>_01.._06")
                        continue
                w.save(strip, out / 'monsters' / f"{ch['id']}.webp")
                looks['monsters'][ch['monsterId']].append(ch['id'])
                found[ch['monsterId']] = found.get(ch['monsterId'], 0) + 1
                if ch.get('actionHint'):
                    looks['hints'][ch['id']] = ch['actionHint']
            elif ch['kind'] == 'office_staff':
                w.save(strip, out / 'monsters' / f"{ch['id']}.webp")
                if not ch.get('roleHint'):
                    anomalies.append(f"{ch['id']}: office_staff without roleHint")
                looks['staff'].append({'id': ch['id'], 'role': ch.get('roleHint') or 'Office staff'})
                staff += 1
            else:
                anomalies.append(f"{ch['id']}: unknown kind {ch['kind']}")
        for m, count in manifest.get('monsterCounts', {}).items():
            if m in looks['monsters'] and found.get(m, 0) != count:
                anomalies.append(f"{name}/{m}: {found.get(m, 0)} looks, manifest monsterCounts says {count}")
        if staff != manifest.get('officeStaffCount', staff):
            anomalies.append(f"{name} staff: {staff}, manifest officeStaffCount says {manifest['officeStaffCount']}")
    return looks


DIRECTOR_CELL, PORTRAIT_CELL = 512, 256


def directors(w: Writer, anomalies: list[str]) -> list[str]:
    """art-source/director-library (doc 29 §4): `director_<theme>` two-pose entries -> directors/<theme>.webp
    (1024x512, idle | action) and `portrait_lord_<theme>` -> directors/portrait_<theme>.webp (256x256)."""
    lib = load_library(root / 'art-source' / 'director-library')
    if lib is None:
        return []
    manifest, sheets = lib
    themes = ts_ids('THEME_IDS')
    done: list[str] = []
    for e in manifest['entries']:
        theme, kind = e.get('themeId'), e.get('kind')
        if theme not in themes:
            anomalies.append(f"director-library/{e['id']}: unknown themeId {theme}")
            continue
        if e.get('sheetId') not in sheets:
            anomalies.append(f"director-library/{e['id']}: unknown sheet {e.get('sheetId')}")
            continue
        sheet = sheets[e['sheetId']]
        if kind == 'director':
            strip = pose_strip(sheet, e, anomalies, DIRECTOR_CELL)
            if strip is not None:
                w.save(strip, out / 'directors' / f'{theme}.webp', quality=84)
                done.append(f'director_{theme}')
        elif kind == 'portrait':
            f = e['frames'][0]
            cell = sheet.crop((f['x'], f['y'], f['x'] + f['width'], f['y'] + f['height']))
            if cell.getchannel('A').getbbox() is None:
                anomalies.append(f"director-library/{e['id']}: empty portrait")
            w.save(cell, out / 'directors' / f'portrait_{theme}.webp', (PORTRAIT_CELL, PORTRAIT_CELL), quality=86)
            done.append(f'portrait_{theme}')
        else:
            anomalies.append(f"director-library/{e['id']}: unknown kind {kind}")
    for theme in themes:
        for need in (f'director_{theme}', f'portrait_{theme}'):
            if need not in done:
                anomalies.append(f'director-library: no {need}')
    return done


# kind -> (size or None for orientation-based, mode, quality). Sizes follow doc 29 §14 (stages 960x640, icons 128).
COMPANY_KINDS: dict[str, tuple] = {
    'stage': ((960, 640), 'RGB', 80), 'scene': ((960, 640), 'RGB', 80), 'background': (None, 'RGB', 80),
    'certificate': ((960, 640), 'RGBA', 84), 'frame': ((384, 576), 'RGBA', 86), 'stamp': ((384, 192), 'RGBA', 86),
    'vignette': ((512, 384), 'RGBA', 84),
    'talent': ((128, 128), 'RGBA', 86), 'branch': ((128, 128), 'RGBA', 86), 'badge': ((128, 128), 'RGBA', 86),
    'page_tab': ((128, 128), 'RGBA', 86), 'objective': ((128, 128), 'RGBA', 86), 'icon': ((128, 128), 'RGBA', 86),
}


def company(w: Writer, anomalies: list[str]) -> list[str]:
    """art-source/company-library (doc 29 §6-§11; one manifest for every sub-folder): each entry -> company/<id>.webp,
    sized by kind. Two-pose entries (investors) become 512x256 strips like the monster looks."""
    lib = load_library(root / 'art-source' / 'company-library')
    if lib is None:
        return []
    manifest, sheets = lib
    done: list[str] = []
    for e in manifest['entries']:
        eid, kind = e['id'], e.get('kind')
        if e.get('sheetId') not in sheets:
            anomalies.append(f"company-library/{eid}: unknown sheet {e.get('sheetId')}")
            continue
        sheet = sheets[e['sheetId']]
        frames = e.get('frames') or []
        if {f.get('pose') for f in frames} == {'idle', 'action'}:
            strip = pose_strip(sheet, e, anomalies)
            if strip is not None:
                w.save(strip, out / 'company' / f'{eid}.webp')
                done.append(eid)
            continue
        f = frames[0] if frames else {'x': 0, 'y': 0, 'width': sheet.width, 'height': sheet.height}
        im = sheet.crop((f['x'], f['y'], f['x'] + f['width'], f['y'] + f['height']))
        spec = COMPANY_KINDS.get(kind)
        if spec is None and im.size == (256, 256):
            spec = COMPANY_KINDS['icon']
        if spec is None:
            anomalies.append(f'company-library/{eid}: unknown kind {kind} ({im.size[0]}x{im.size[1]})')
            continue
        size, mode, quality = spec
        if size is None:
            size = (960, 640) if im.width > im.height else (640, 960)
        if mode == 'RGBA' and im.getchannel('A').getbbox() is None:
            anomalies.append(f'company-library/{eid}: empty image')
        w.save(im.convert(mode), out / 'company' / f'{eid}.webp', size, quality=quality)
        done.append(eid)
    return done


FX_CELL = 160


def fx(w: Writer, anomalies: list[str]) -> dict:
    meta: dict = {}
    lib = load_library(root / 'art-source' / 'fx-library')
    if lib is None:
        return meta
    manifest, sheets = lib
    for e in manifest['entries']:
        frames = sorted(e['frames'], key=lambda f: f.get('frame', 0))
        if not frames:
            anomalies.append(f"fx {e['id']}: no frames")
            continue
        strip = Image.new('RGBA', (FX_CELL * len(frames), FX_CELL), (0, 0, 0, 0))
        for i, f in enumerate(frames):
            cell = sheets[e['sheetId']].crop((f['x'], f['y'], f['x'] + f['width'], f['y'] + f['height']))
            if cell.getchannel('A').getbbox() is None:
                anomalies.append(f"fx {e['id']} frame {i}: empty cell")
            strip.paste(cell.resize((FX_CELL, FX_CELL), Image.LANCZOS), (i * FX_CELL, 0))
        w.save(strip, out / 'fx' / f"{e['id']}.webp")
        item = {k: e.get(k) for k in ('name', 'kind', 'fps', 'loop', 'skillId', 'evolved', 'statusId', 'combo', 'element', 'anchor')}
        item['frames'] = len(frames)
        if e['kind'] == 'projectile':
            item['parts'] = [f.get('part') for f in frames]
            if item['parts'] != ['body', 'trail']:
                anomalies.append(f"fx {e['id']}: projectile parts {item['parts']}")
        elif any(f.get('part') for f in frames):
            anomalies.append(f"fx {e['id']}: {e['kind']} frames carry parts")
        meta[e['id']] = item
    return meta


def scenery(w: Writer, anomalies: list[str]) -> None:
    for f in sorted((src / 'effects').glob('*.webp')):
        w.save(Image.open(f).convert('RGBA'), out / 'effects' / f.name, (256, 256))
    for f in sorted((src / 'boards').glob('board_*.webp')):
        w.save(Image.open(f).convert('RGB'), out / 'boards' / f"{f.stem.removeprefix('board_')}.webp", (640, 960), quality=80)
    for f in sorted((src / 'backgrounds').glob('*.webp')):
        im = Image.open(f).convert('RGB')
        w.save(im, out / 'backgrounds' / f.name, (960, 640) if im.width > im.height else (640, 960), quality=80)
    for f in sorted((src / 'adventurers').glob('*_2.webp')):
        w.save(Image.open(f).convert('RGBA'), out / 'adventurers' / f.name, (384, 384))
    for stem, cells in (('board', BOARD_CELLS), ('traps', TRAP_CELLS)):
        if not (src / 'icons' / f'{stem}.webp').exists():
            continue
        sheet = Image.open(src / 'icons' / f'{stem}.webp').convert('RGBA')
        cols = sheet.width // 256
        for cell in range(cells):
            x, y = (cell % cols) * 256, (cell // cols) * 256
            tile = sheet.crop((x, y, x + 256, y + 256))
            if tile.getchannel('A').getbbox() is None:
                anomalies.append(f'icons/{stem} cell {cell}: empty')
            w.save(tile, out / 'icons' / f'{stem}-{cell}.webp', (128, 128))


def main(argv: list[str] | None = None) -> None:
    args = sys.argv[1:] if argv is None else argv
    if '--root' in args:
        configure(Path(args[args.index('--root') + 1]))
    force = '--force' in args
    if force and out.exists():
        shutil.rmtree(out)
    try:
        cache = {} if force else json.loads(CACHE.read_text())
    except (OSError, ValueError):
        cache = {}
    anomalies: list[str] = []
    with ProcessPoolExecutor(max_workers=os.cpu_count() or 2) as pool:
        w = Writer(pool, cache)
        by_class = characters(w, anomalies)
        looks = monsters(w, anomalies)
        dirs = directors(w, anomalies)
        comp = company(w, anomalies)
        fx_meta = fx(w, anomalies)
        scenery(w, anomalies)
        written = w.results()
    # Remove outputs that no longer correspond to any source (renamed/removed art).
    keep = {p.resolve() for p in written}
    stale = [p for p in out.rglob('*.webp') if p.resolve() not in keep] if out.exists() else []
    for p in stale:
        p.unlink()
    out.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(json.dumps(dict(sorted(w.keys.items())), indent=0) + '\n')
    engine = root / 'src' / 'v04' / 'engine'
    engine.mkdir(parents=True, exist_ok=True)
    (engine / 'appearances.json').write_text(json.dumps(by_class, indent=1) + '\n')
    (engine / 'fx.json').write_text(json.dumps(fx_meta, indent=1) + '\n')
    (engine / 'monsterLooks.json').write_text(json.dumps(looks, indent=1) + '\n')
    print(f'encoded {len(w.pending)}, unchanged {w.skipped}, removed {len(stale)} stale')

    total = sum(p.stat().st_size for p in written)
    groups: dict[str, int] = {}
    for p in written:
        groups[p.parent.name] = groups.get(p.parent.name, 0) + p.stat().st_size
    print(f'wrote {len(written)} runtime images to {out.relative_to(root)}: {total:,} bytes ({total / 1048576:.2f} MiB)')
    for g, size in sorted(groups.items()):
        print(f'  {g:12s} {size:>10,} bytes')

    def biggest(group: str, label: str) -> None:
        files = [p for p in written if p.parent.name == group]
        if files:
            big = max(files, key=lambda p: p.stat().st_size)
            print(f'  biggest {label}: {big.name} {big.stat().st_size:,} bytes; '
                  f'mean {sum(p.stat().st_size for p in files) // len(files):,} bytes over {len(files)} files')
    from collections import Counter
    print(f"  fx: {len(fx_meta)} effects ({dict(Counter(m['kind'] for m in fx_meta.values()))})")
    biggest('monsters', 'monster/staff strip')
    with_looks = {m: len(v) for m, v in looks['monsters'].items() if v}
    print(f"  looks per monster ({len(with_looks)}/{len(looks['monsters'])} types have art): "
          + ', '.join(f'{m} {n}' for m, n in with_looks.items()) + f"; staff {len(looks['staff'])}")
    print(f'  directors: {len(dirs)} files; company library: {len(comp)} files')
    biggest('directors', 'director file')
    biggest('company', 'company file')
    biggest('characters', 'character strip')
    print('  appearances per class: ' + ', '.join(f'{c} {len(v)}' for c, v in by_class.items()))
    print('  anomalies: ' + ('; '.join(anomalies) if anomalies else 'none'))


if __name__ == '__main__':
    main()
