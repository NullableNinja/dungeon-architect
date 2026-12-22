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

Idempotent and incremental: each output is keyed by a hash of its source pixels and encode settings
(src/v04/art/v05/.process-cache.json); unchanged files are not re-encoded, stale files are removed.
WebP encoding (method 6) runs on all cores. Run: python3 -I tools/process-v05-art.py [--force]"""
import hashlib
import shutil
import json
import os
import sys
from concurrent.futures import Future, ProcessPoolExecutor
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
src, out = root / 'art-source' / 'v05', root / 'src' / 'v04' / 'art' / 'v05'
CLASSES = ['knight', 'mage', 'cleric', 'rogue', 'ranger', 'barbarian', 'bard', 'paladin']
MONSTERS = ['goblin_grunt', 'slime_intern', 'goblin_shaman', 'skeleton_clerk', 'mimic_accountant', 'imp_marketing', 'ogre_bouncer', 'spider_hr']
CACHE = out / '.process-cache.json'
BOARD_CELLS, TRAP_CELLS = 16, 11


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


def pose_strip(sheet: Image.Image, ch: dict, anomalies: list[str]):
    """512x256 strip: idle cell at x=0, action cell at x=256 (exact manifest rects, alpha kept)."""
    poses = {f['pose']: f for f in ch['frames']}
    if set(poses) != {'idle', 'action'}:
        anomalies.append(f"{ch['id']}: poses {sorted(poses)}")
        return None
    strip = Image.new('RGBA', (512, 256), (0, 0, 0, 0))
    for slot, pose in enumerate(('idle', 'action')):
        f = poses[pose]
        cell = sheet.crop((f['x'], f['y'], f['x'] + f['width'], f['y'] + f['height']))
        if cell.size != (256, 256):
            anomalies.append(f"{ch['id']}/{pose}: {cell.size}")
            cell = cell.resize((256, 256), Image.LANCZOS)
        if cell.getchannel('A').getbbox() is None:
            anomalies.append(f"{ch['id']}/{pose}: empty cell")
        strip.paste(cell, (slot * 256, 0))
    return strip


def characters(w: Writer, anomalies: list[str]) -> dict[str, list[str]]:
    manifest = json.loads((src / 'character-library' / 'manifest.json').read_text())
    sheets = {s['id']: Image.open(src / 'character-library' / s['file']).convert('RGBA') for s in manifest['sheets']}
    by_class: dict[str, list[str]] = {c: [] for c in CLASSES}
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


def monsters(w: Writer, anomalies: list[str]) -> dict:
    lib = src / 'monster-library'
    manifest = json.loads((lib / 'manifest.json').read_text())
    sheets = {s['id']: Image.open(lib / s['file']).convert('RGBA') for s in manifest['sheets']}
    looks: dict = {'monsters': {m: [] for m in MONSTERS}, 'staff': [], 'hints': {}}
    for ch in manifest['characters']:
        strip = pose_strip(sheets[ch['sheetId']], ch, anomalies)
        if strip is None:
            continue
        w.save(strip, out / 'monsters' / f"{ch['id']}.webp")
        if ch['kind'] == 'combat_monster':
            if ch.get('monsterId') not in looks['monsters']:
                anomalies.append(f"{ch['id']}: unknown monsterId {ch.get('monsterId')}")
                continue
            looks['monsters'][ch['monsterId']].append(ch['id'])
            if ch.get('actionHint'):
                looks['hints'][ch['id']] = ch['actionHint']
        elif ch['kind'] == 'office_staff':
            if not ch.get('roleHint'):
                anomalies.append(f"{ch['id']}: office_staff without roleHint")
            looks['staff'].append({'id': ch['id'], 'role': ch.get('roleHint') or 'Office staff'})
        else:
            anomalies.append(f"{ch['id']}: unknown kind {ch['kind']}")
    for m, count in manifest['monsterCounts'].items():
        if len(looks['monsters'].get(m, [])) != count:
            anomalies.append(f"{m}: {len(looks['monsters'].get(m, []))} looks, manifest monsterCounts says {count}")
    if len(looks['staff']) != manifest.get('officeStaffCount', len(looks['staff'])):
        anomalies.append(f"staff: {len(looks['staff'])}, manifest officeStaffCount says {manifest['officeStaffCount']}")
    return looks


FX_CELL = 160


def fx(w: Writer, anomalies: list[str]) -> dict:
    lib = root / 'art-source' / 'fx-library'
    manifest = json.loads((lib / 'manifest.json').read_text())
    sheets = {s['id']: Image.open(lib / s['file']).convert('RGBA') for s in manifest['sheets']}
    meta: dict = {}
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
        sheet = Image.open(src / 'icons' / f'{stem}.webp').convert('RGBA')
        cols = sheet.width // 256
        for cell in range(cells):
            x, y = (cell % cols) * 256, (cell // cols) * 256
            tile = sheet.crop((x, y, x + 256, y + 256))
            if tile.getchannel('A').getbbox() is None:
                anomalies.append(f'icons/{stem} cell {cell}: empty')
            w.save(tile, out / 'icons' / f'{stem}-{cell}.webp', (128, 128))


def main() -> None:
    force = '--force' in sys.argv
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
        fx_meta = fx(w, anomalies)
        scenery(w, anomalies)
        written = w.results()
    # Remove outputs that no longer correspond to any source (renamed/removed art).
    keep = {p.resolve() for p in written}
    stale = [p for p in out.rglob('*.webp') if p.resolve() not in keep]
    for p in stale:
        p.unlink()
    CACHE.write_text(json.dumps(dict(sorted(w.keys.items())), indent=0) + '\n')
    (root / 'src' / 'v04' / 'engine' / 'appearances.json').write_text(json.dumps(by_class, indent=1) + '\n')
    (root / 'src' / 'v04' / 'engine' / 'fx.json').write_text(json.dumps(fx_meta, indent=1) + '\n')
    (root / 'src' / 'v04' / 'engine' / 'monsterLooks.json').write_text(json.dumps(looks, indent=1) + '\n')
    print(f'encoded {len(w.pending)}, unchanged {w.skipped}, removed {len(stale)} stale')

    total = sum(p.stat().st_size for p in written)
    chars = [p for p in written if p.parent.name == 'characters']
    biggest = max(chars, key=lambda p: p.stat().st_size)
    groups: dict[str, int] = {}
    for p in written:
        groups[p.parent.name] = groups.get(p.parent.name, 0) + p.stat().st_size
    print(f'wrote {len(written)} runtime images to {out.relative_to(root)}: {total:,} bytes ({total / 1048576:.2f} MiB)')
    for g, size in sorted(groups.items()):
        print(f'  {g:12s} {size:>10,} bytes')
    mons = [p for p in written if p.parent.name == 'monsters']
    big_m = max(mons, key=lambda p: p.stat().st_size)
    from collections import Counter
    print(f"  fx: {len(fx_meta)} effects ({dict(Counter(m['kind'] for m in fx_meta.values()))})")
    print(f'  biggest monster/staff strip: {big_m.name} {big_m.stat().st_size:,} bytes; '
          f'mean {sum(p.stat().st_size for p in mons) // len(mons):,} bytes over {len(mons)} strips')
    print('  looks per monster: ' + ', '.join(f'{m} {len(v)}' for m, v in looks['monsters'].items()) + f"; staff {len(looks['staff'])}")
    print(f'  biggest character strip: {biggest.name} {biggest.stat().st_size:,} bytes; '
          f'mean {sum(p.stat().st_size for p in chars) // len(chars):,} bytes over {len(chars)} strips')
    print('  appearances per class: ' + ', '.join(f'{c} {len(v)}' for c, v in by_class.items()))
    print('  anomalies: ' + ('; '.join(anomalies) if anomalies else 'none'))


if __name__ == '__main__':
    main()
