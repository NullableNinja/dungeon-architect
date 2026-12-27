#!/usr/bin/env python3
"""Turn ChatGPT's v0.5 source art (art-source/v05) into lazily loadable runtime WebP files (src/v04/art/v05).

- characters/<id>.webp  one 512x256 strip per manifest appearance: idle cell at x=0, action cell at x=256
                        (exact 256 px manifest rects, alpha kept) so a battle only fetches the few heroes on screen.
- effects/<skill>.webp  256x256        boards/<theme>.webp  640x960        adventurers/<class>_2.webp  384x384
- backgrounds/boss_<gate>.webp 960x640, backgrounds/company_map.webp 640x960
- icons/board-<0..15>.webp, icons/traps-<0..10>.webp  128x128 (sliced on the 256 px grid, then resized)
- monsters/<id>.webp    512x256 idle|action strip per monster-library entry (combat monsters and office staff, facing right)
- lineup/<look>.webp   1536x768 idle|action strip from art-source/character-library using an existing battle look id;
                        kept separate from the smaller legacy strips and their white-outline bake
- src/v04/engine/appearances.json  { classId: [appearance ids in manifest order] }
- fx/<id>.webp          art-source/fx-library effects: horizontal strip of the entry's frames in manifest order,
                        each 160x160 (projectiles: body, trail = two simultaneous layers, not a sequence)
- src/v04/engine/fx.json { id: { name, kind, frames, fps, loop, skillId, evolved, statusId, combo, element, anchor, parts? } }
- characters/<look>.webp, monsters/<look>.webp from art-source/character-scale (CHARACTERS.md, true-scale redraws,
                        1536x768 strips -> 512x256), replacing the old libraries' strip for each listed look
- src/v04/engine/lookMetrics.json { characters|monsters: { look: [top, bottom] } }: where each look's art sits in its idle
                        cell (fractions of the cell height, before the bake), for the trueScale sprite mode
- src/v04/engine/monsterLooks.json { monsters: { monsterId: [ids] }, staff: [{ id, role }], hints: { id: actionHint } }
                        for ALL MONSTER_IDS in src/v04/engine/types.ts (the common eight and the 24 v0.7 types):
                        looks come from art-source/v05/monster-library and, when present, art-source/roster-library
v0.7 libraries (docs/29_V07_CHATGPT_REQUEST.md; each step is skipped while its manifest.json is absent):
- directors/<themeId>.webp           1024x512 idle|action strip from art-source/director-library (512 px cells)
- directors/portrait_<themeId>.webp  256x256 bust from the same library's portraits sheet
- company/<entryId>.webp             art-source/company-library entries: stages and scenes 960x640, backgrounds
                                     640x960 (or 960x640 landscape), icons/badges/tabs 128x128, card frames 384x576,
                                     stamps 384x192, vignettes 512x384, two-pose investors 512x256 strips
Codex art stack (art wire 2026-12-23; also skipped while a manifest is absent) -> src/v04/engine/artLibrary.json:
- ui/<id>.webp            doc 60 section 1 extras (ui-kit manifest `redesign`): copied byte for byte
- ui/<kind>-<id>.webp     art-source/ui-kit: ui/stat/rank icons 128x128 (keyed by kind AND id), stamps 384x192,
                          textures at tile size, chests 384x384 (with their ground baseline); backgrounds/forge.webp 960x400
- stages/<theme>-<kind>.webp  art-source/biome-library battle and boss stages 960x640 (floor band kept as fractions),
                          boards/<division>.webp 640x960, tiles/<theme>-<tileId>.webp 128x128 (8 kits x 16 cells)
- stages/<kit>-<kind>-v<n>.webp  docs 56/57 battle scenes (art-source/biome-library/stages): 4 variants per fight kind per
                          kit, 960x640; variant 1 keeps the name above. biome.variants lists them with their floor bands
- boardkit/<id>.webp      doc 53/57 board kits (art-source/board-library), half size; boards/<theme>.webp 640x960 is
                          built from a kit's floor for a theme with no board backdrop of its own
- directors/supervisor_<themeId>.webp  doc 57 supervisor busts 256x256 (director-library `supervisor` entries)
- gear/<entryId>.webp     art-source/gear-library icons 128x128 + the legacy gear id -> icon map (families.json)
- traps/<trapId>-<look>.webp  art-source/trap-library lv1/lv10/lv25 looks + triggered overlay, 128x128
- portraits/<championId>.webp art-source/portrait-library champion busts 256x256
- ui/emblem-<id>.webp     art-source/paper-kit emblems (v0.9 WP-02: Red Tape token, Winded, goals ...) 128x128
- town/<stem>.webp        doc 59 Town art (art-source/town-library): base layers (no die-cut edge unless the manifest asks with edge: true), lit overlays and
                          animated parts cropped to their boxes, the tileable strips and interior bands; boxes in
                          artLibrary.json `town`
- v1/<id>.webp            doc 48 v1.0 art (art-source/v1-library) at the runtime sizes of the pieces they replace
- stages/portrait/<biome>-<panel>.webp  portrait stages (art-source/biome-library/PORTRAIT.md) 1170x1560, <= 350 KB;
                          artLibrary.json `portraitStages`
- <spec.runtime>/<stem>.webp  stream A1 intake libraries (art-source/<library>/spec.json: bestiary/, events/), at the
                          spec row's runtime size; boxes in artLibrary.json[spec.key]
- competitor/<id>.webp    doc 58 section 15 (art-source/competitor-library): CEOs and busts (baked afterwards), doors,
                          icons 128x128 and the report kit; the AV-1 walk panels go to stages/<biome>-walk_<n>.webp
- fx `states` entries (loot sack, vault door) also get fx/<id>-<state>.webp per named state; ground-anchored
  fx carry `baseline` (bottom of the visible art, fraction of the cell) in fx.json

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


def encode(im: Image.Image, path: Path, quality) -> Path:
    # quality None = lossless (v0.9 theme-library alpha art: singe fades, seals, tapes and embers keep exact alpha)
    if quality is None:
        im.save(path, 'WEBP', lossless=True, method=6)
    else:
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

    def copy(self, source: Path, path: Path):
        """A runtime file that is its master byte for byte (doc 60 extras: lossless at their exact size)."""
        path.parent.mkdir(parents=True, exist_ok=True)
        data = source.read_bytes()
        rel = path.relative_to(out).as_posix()
        key = 'copy:' + hashlib.sha256(data).hexdigest()
        self.paths.append(path)
        self.keys[rel] = key
        if self.cache.get(rel) == key and path.exists() and path.read_bytes() == data:
            self.skipped += 1
            return
        path.write_bytes(data)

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


# trueScale (Tommy 2026-12-27): where each look's art sits in its idle cell, so the game can draw characters at their true
# relative heights instead of fit-to-box. LOOK_METRICS[group][look] = [top, bottom] as fractions of the cell height
# (alpha > 40), measured on the in-memory strip before any die-cut bake. Written to src/v04/engine/lookMetrics.json.
LOOK_METRICS: dict[str, dict[str, list[float]]] = {'characters': {}, 'monsters': {}}


def record_metrics(group: str, look: str, strip: Image.Image) -> None:
    size = strip.height
    box = strip.crop((0, 0, size, size)).getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    if box:
        LOOK_METRICS[group][look] = [round(box[1] / size, 4), round(box[3] / size, 4)]


def scale_overrides() -> dict[tuple[str, str], dict]:
    """art-source/character-scale (CHARACTERS.md): looks redrawn on the shared true-scale canvas replace the old strips
    one for one. {(group, look): entry}; the old libraries skip these looks and character_scale() writes them."""
    path = root / 'art-source' / 'character-scale' / 'manifest.json'
    if not path.exists():
        return {}
    group = {'hero': 'characters', 'monster': 'monsters'}
    return {(group[e['kind']], e['look']): e for e in json.loads(path.read_text())['entries']}


SCALE_OVERRIDES: dict[tuple[str, str], dict] = {}


def character_scale(w: Writer, anomalies: list[str]) -> int:
    """Each true-scale strip (1536x768: idle, action) -> <group>/<look>.webp at the runtime 512x256, measured for
    lookMetrics like every other look (the die-cut bake follows, as for the old strips)."""
    lib = root / 'art-source' / 'character-scale'
    for (group, look), e in SCALE_OVERRIDES.items():
        im = Image.open(lib / e['file']).convert('RGBA')
        if im.size != (1536, 768):
            anomalies.append(f"character-scale/{e['file']}: {im.size} is not 1536x768"); continue
        strip = im.resize((512, 256), Image.LANCZOS)
        w.save(strip, out / group / f'{look}.webp')
        record_metrics(group, look, strip)
    return len(SCALE_OVERRIDES)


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
        if ('characters', ch['id']) not in SCALE_OVERRIDES:
            w.save(strip, out / 'characters' / f"{ch['id']}.webp")
            record_metrics('characters', ch['id'], strip)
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
                if ('monsters', ch['id']) not in SCALE_OVERRIDES:
                    w.save(strip, out / 'monsters' / f"{ch['id']}.webp")
                    record_metrics('monsters', ch['id'], strip)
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


def character_lineup(w: Writer, anomalies: list[str], by_class: dict[str, list[str]], monster_looks: dict) -> None:
    """Install approved battle-only strips without modifying the saved appearance lists."""
    library = root / 'art-source' / 'character-library'
    strips = library / 'draft-strips'
    path = strips / 'manifest.json'
    if not path.exists():
        return
    manifest = json.loads(path.read_text())
    cell, floor = 768, 720
    if (manifest.get('frameOrder'), manifest.get('frameCanvas'), manifest.get('stripCanvas'), manifest.get('floorExclusive')) != (
        ['idle', 'action'], [cell, cell], [2 * cell, cell], floor
    ):
        anomalies.append('character-library: expected two 768×768 cells, idle then action, with floor at y720')
        return
    idle = {entry['id']: entry for entry in json.loads((library / 'manifest.json').read_text())['entries']}
    seen = set()
    for entry in manifest['entries']:
        ident, look = entry['id'], entry.get('look')
        approved_looks = by_class.get(ident, []) + monster_looks['monsters'].get(ident, [])
        if look not in approved_looks or look in seen:
            anomalies.append(f'character-library/{ident}: {look!r} is missing, repeated, or belongs to a different class or type')
            continue
        seen.add(look)
        with Image.open(strips / entry['file']) as strip:
            if strip.format != 'PNG' or strip.mode != 'RGBA' or strip.size != (2 * cell, cell):
                anomalies.append(f'character-library/{ident}: expected an RGBA 1536×768 PNG')
                continue
            poses = [strip.crop((x, 0, x + cell, cell)) for x in (0, cell)]
            bounds = [pose.getchannel('A').getbbox() for pose in poses]
            master = idle[ident]
            height = master['pixelHeight']
            if height != entry['pixelHeight'] or any(
                box is None or box[3] != floor or box[3] - box[1] != height or abs(box[0] + box[2] - cell) > 1
                for box in bounds
            ) or [list(box) for box in bounds] != entry['alphaBoxes']:
                anomalies.append(f'character-library/{ident}: pose bounds differ from the approved centered geometry and y720 baseline')
                continue
            with Image.open(library / master['file']) as original:
                approved = original.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if entry['idleMirrored'] else original
                if approved.mode != 'RGBA' or approved.size != (cell, cell) or approved.tobytes() != poses[0].tobytes():
                    anomalies.append(f'character-library/{ident}: idle cell differs from its approved master')
                    continue
            w.save(strip, out / 'lineup' / f'{look}.webp', quality=None)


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
        elif kind == 'supervisor':  # doc 57: the dungeon supervisor's bust (the seven new dungeons have one)
            f = e['frames'][0]
            cell = sheet.crop((f['x'], f['y'], f['x'] + f['width'], f['y'] + f['height']))
            if cell.getchannel('A').getbbox() is None:
                anomalies.append(f"director-library/{e['id']}: empty supervisor bust")
            w.save(cell, out / 'directors' / f'supervisor_{theme}.webp', (PORTRAIT_CELL, PORTRAIT_CELL), quality=86)
            done.append(f'supervisor_{theme}')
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
# Per-id export sizes where an entry's aspect differs from its kind's default (batch 4: the Briefing clipboard is 4:1).
COMPANY_SIZE_BY_ID: dict[str, tuple[int, int]] = {'clipboard_header': (512, 128)}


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
        size = COMPANY_SIZE_BY_ID.get(eid, size)
        if size is None:
            size = (960, 640) if im.width > im.height else (640, 960)
        elif abs(size[0] / size[1] - im.width / im.height) > 0.02 and kind not in ('stage', 'scene', 'background'):
            anomalies.append(f'company-library/{eid}: {im.width}x{im.height} would be distorted to {size[0]}x{size[1]}')
        if mode == 'RGBA' and im.getchannel('A').getbbox() is None:
            anomalies.append(f'company-library/{eid}: empty image')
        w.save(im.convert(mode), out / 'company' / f'{eid}.webp', size, quality=quality)
        done.append(eid)
    return done


# ---------- 2026-12-23 art wire: the Codex art stack libraries (each step skipped while its manifest.json is absent) ----------
def crop(sheet: Image.Image, f: dict) -> Image.Image:
    return sheet.crop((f['x'], f['y'], f['x'] + f['width'], f['y'] + f['height']))


def baseline(im: Image.Image) -> float:
    """Ground line of a transparent cell: the bottom of its visible pixels (alpha > 40) as a fraction of the height."""
    box = im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
    return round((box[3] if box else im.height) / im.height, 4)


UI_KIT_SIZES = {'ui': (128, 128), 'stat': (128, 128), 'rank': (128, 128), 'stamp': (384, 192), 'texture': None}


def ui_kit(w: Writer, anomalies: list[str]) -> dict:
    """art-source/ui-kit: icons/ranks/resources (256 px cells) -> ui/<kind>-<id>.webp 128x128 (key by kind AND id: `speed`
    is both a ui and a stat icon); stamps -> ui/stamp-<id>.webp 384x192; textures keep their tile size; chests (extras) ->
    ui/chest-<id>.webp 384x384; the forge vignette -> backgrounds/forge.webp 960x400."""
    meta: dict = {'ui': [], 'stat': [], 'rank': [], 'stamp': [], 'texture': [], 'chest': [], 'background': []}
    lib_dir = root / 'art-source' / 'ui-kit'
    lib = load_library(lib_dir)
    if lib is None:
        return meta
    manifest, sheets = lib
    seen: set[tuple[str, str]] = set()
    for e in manifest['entries']:
        kind, eid = e.get('kind'), e['id']
        if kind not in UI_KIT_SIZES:
            anomalies.append(f'ui-kit/{eid}: unknown kind {kind}'); continue
        if (kind, eid) in seen:
            anomalies.append(f'ui-kit/{kind}/{eid}: duplicate'); continue
        seen.add((kind, eid))
        im = crop(sheets[e['sheetId']], e)
        if kind != 'texture' and im.getchannel('A').getbbox() is None:
            anomalies.append(f'ui-kit/{kind}/{eid}: empty cell')
        size = UI_KIT_SIZES[kind]
        if kind == 'texture':
            # Paper Material batch 2: a texture that uses transparency (the ink-speckle alpha mask) keeps its alpha;
            # opaque surfaces (card, manila, vellum) are flattened to RGB.
            rgba = im.convert('RGBA')
            has_alpha = rgba.getchannel('A').getextrema()[0] < 255
            w.save(rgba if has_alpha else rgba.convert('RGB'), out / 'ui' / f'texture-{eid}.webp', quality=80)
        else:
            w.save(im, out / 'ui' / f'{kind}-{eid}.webp', size, quality=86)
        meta[kind].append(eid)
    for x in manifest.get('extras', []):
        im = Image.open(lib_dir / x['file'])
        if x.get('kind') == 'chest':
            im = im.convert('RGBA')
            meta['chest'].append({'id': x['id'], 'baseline': baseline(im)})
            w.save(im, out / 'ui' / f"chest-{x['id']}.webp", (384, 384), quality=86)
        elif x.get('kind') == 'background':
            w.save(im.convert('RGB'), out / 'backgrounds' / f"{x['id']}.webp", (960, 400), quality=80)
            meta['background'].append(x['id'])
        else:
            anomalies.append(f"ui-kit/extras/{x['id']}: unknown kind {x.get('kind')}")
    # Doc 60 section 1 (queue item 20): the redesign extras are lossless at their runtime size; copied byte for byte
    # (the ui-kit validator checks the runtime file equals its master).
    for x in manifest.get('redesign', []):
        w.copy(lib_dir / x['file'], out / x['runtimeFile'])
        meta.setdefault('redesign', []).append(x['id'])
    return meta


STAGE_KINDS = ('battle', 'boss_mini', 'boss_mid', 'boss_final')


def biome(w: Writer, anomalies: list[str]) -> dict:
    """art-source/biome-library: stages -> stages/<theme>-<kind>.webp 960x640 with the manifest floor band kept as
    fractions; division boards -> boards/<division>.webp 640x960; tile atlases -> tiles/<theme>-<tileId>.webp 128x128."""
    meta: dict = {'stages': {}, 'tiles': {}, 'boards': [], 'divisions': []}
    lib = load_library(root / 'art-source' / 'biome-library')
    if lib is None:
        return meta
    manifest, sheets = lib
    themes = set(ts_ids('THEME_IDS'))
    for t in manifest.get('themes', []):
        if t.get('division'):
            meta['divisions'].append(t['themeId'])
        elif t['themeId'] not in themes:
            anomalies.append(f"biome-library: unknown theme {t['themeId']}")
    kits = themes | set(meta['divisions'])
    for e in manifest['entries']:
        theme, kind = e.get('themeId'), e.get('kind')
        if theme not in kits:
            anomalies.append(f"biome-library/{e['id']}: unknown theme {theme}"); continue
        im = crop(sheets[e['sheetId']], e['frames'][0])
        if kind in STAGE_KINDS:
            w.save(im.convert('RGB'), out / 'stages' / f'{theme}-{kind}.webp', (960, 640), quality=80)
            band = e.get('floorBand') or {}
            h = im.height
            meta['stages'].setdefault(theme, {})[kind] = {
                'floorTop': round(band.get('y', h * 0.6) / h, 4), 'floorHeight': round(band.get('height', h * 0.4) / h, 4),
                'estimated': bool(band.get('estimated', not band))}
        elif kind == 'board':
            w.save(im.convert('RGB'), out / 'boards' / f'{theme}.webp', (640, 960), quality=80)
            meta['boards'].append(theme)
        elif kind == 'tile':
            if im.getchannel('A').getbbox() is None:
                anomalies.append(f"biome-library/{e['id']}: empty tile")
            tile = e.get('tileId') or e.get('gate') or e.get('filler')  # tiles, boss gates (mini/mid/final), fillers
            if not tile:
                anomalies.append(f"biome-library/{e['id']}: tile without tileId, gate or filler"); continue
            w.save(im, out / 'tiles' / f'{theme}-{tile}.webp', (128, 128), quality=86)
            meta['tiles'].setdefault(theme, []).append(tile)
        else:
            anomalies.append(f"biome-library/{e['id']}: unknown kind {kind}")
    for theme in sorted({t['themeId'] for t in manifest.get('themes', [])} & kits):  # every declared kit has a 16-cell atlas
        if len(meta['tiles'].get(theme, [])) != 16:
            anomalies.append(f"biome-library/{theme}: {len(meta['tiles'].get(theme, []))} tiles, want 16")
    meta['tiles'] = dict(sorted(meta['tiles'].items()))
    meta['stages'] = dict(sorted(meta['stages'].items()))
    return meta


def stage_variants(w: Writer, anomalies: list[str], meta: dict) -> None:
    """Docs 56/57 (queue items 14, 15): art-source/biome-library/stages/manifest.json, four places per fight kind per kit.
    v1 is stages/<kit>-<kind>.webp (kept as is where the biome step already wrote it), v2-v4 are
    stages/<kit>-<kind>-v<n>.webp, all 960x640. meta['variants'][kit][kind] lists them in variant order with the floor
    band as fractions, so the runtime can pick one per room and keep the stage's floor line."""
    meta.setdefault('variants', {})
    path = root / 'art-source' / 'biome-library' / 'stages' / 'manifest.json'
    if not path.exists():
        return
    lib = path.parent
    kits = set(ts_ids('THEME_IDS')) | set(meta['divisions'])
    manifest = json.loads(path.read_text())
    slots: dict = {}
    for e in sorted(manifest['entries'], key=lambda e: (e['biome'], STAGE_KINDS.index(e['kind']), e['variant'])):
        kit, kind, n = e['biome'], e['kind'], e['variant']
        if kit not in kits or kind not in STAGE_KINDS:
            anomalies.append(f"stages/{e['id']}: unknown kit or kind"); continue
        name = f'{kit}-{kind}' if n == 1 else f'{kit}-{kind}-v{n}'
        band = e['floorBand']
        h = manifest.get('height', 1024)
        floor = {'floorTop': round(band['y'] / h, 4), 'floorHeight': round(band['height'] / h, 4), 'estimated': bool(band.get('estimated'))}
        if not (n == 1 and kind in meta['stages'].get(kit, {})):
            im = Image.open(lib / e['file']).convert('RGB')
            w.save(im, out / 'stages' / f'{name}.webp', (960, 640), quality=80)
            if n == 1:
                meta['stages'].setdefault(kit, {})[kind] = floor
        if n != len(slots.get(kit, {}).get(kind, [])) + 1:
            anomalies.append(f"stages/{e['id']}: variants must run v1, v2, ... without gaps"); continue
        # Compact on purpose (this JSON ships in the entry chunk): the file is <kit>-<kind> for v1, else -v<n>.
        slots.setdefault(kit, {}).setdefault(kind, []).append({'place': e.get('place', ''), **floor})
    for kit, kinds in slots.items():
        for kind, vs in kinds.items():
            if len(vs) != 4:
                anomalies.append(f'stages/{kit}-{kind}: {len(vs)} variants, want v1..v4')
    meta['variants'] = dict(sorted(slots.items()))
    meta['stages'] = dict(sorted(meta['stages'].items()))


BOARD_KIT_QUALITY = {'surface': 80, 'standup': 86, 'slab': 86, 'decal': 86, 'kit': 86}


def board_kits(w: Writer, anomalies: list[str], boards: list[str]) -> dict:
    """Doc 53 B1-B6 / doc 57 board kits (art-source/board-library): every entry -> boardkit/<id>.webp at half its source
    size (surfaces opaque, the rest with alpha), its id listed by kit for the board renderer. A theme kit whose theme has no
    board backdrop of its own also gets boards/<theme>.webp (640x960): its floor surface tiled, as the board's paper."""
    meta: dict = {}
    lib = root / 'art-source' / 'board-library'
    if not (lib / 'manifest.json').exists():
        return meta
    manifest = json.loads((lib / 'manifest.json').read_text())
    sheets: dict[str, Image.Image] = {}
    themes = set(ts_ids('THEME_IDS'))
    for e in manifest['entries']:
        kind = e['kind']
        if kind not in BOARD_KIT_QUALITY:
            anomalies.append(f"board-library/{e['id']}: unknown kind {kind}"); continue
        if e['file'] not in sheets:
            sheets[e['file']] = Image.open(lib / e['file']).convert('RGBA')
        im = sheets[e['file']]
        if 'x' in e:
            im = crop(im, e)
        if im.size != (e['width'], e['height']):
            anomalies.append(f"board-library/{e['id']}: {im.size} is not {e['width']}x{e['height']}"); continue
        size = (max(64, e['width'] // 2), max(64, e['height'] // 2))
        w.save(im if e['alpha'] else im.convert('RGB'), out / 'boardkit' / f"{e['id']}.webp", size, quality=BOARD_KIT_QUALITY[kind])
        kit = e['file'].partition('/')[0]
        meta.setdefault(kit, []).append(e['id'])  # ids only (entry-chunk JSON); kinds and sizes are in the board-library manifest
        if kind == 'surface' and e['id'] == f'{kit}_floor' and kit in themes and kit not in boards:
            tile = im.convert('RGB').resize((640, 640), Image.LANCZOS)
            board = Image.new('RGB', (640, 960))
            board.paste(tile, (0, 0)); board.paste(tile, (0, 640))
            w.save(board, out / 'boards' / f'{kit}.webp', quality=80)
    return dict(sorted(meta.items()))


def gear(w: Writer, anomalies: list[str]) -> dict:
    """art-source/gear-library: every icon -> gear/<entryId>.webp 128x128, plus the legacy-id map. families.json gives
    each of the 60 legacy ids a family; the variant (01 humble, 02 refined, 03 grand) follows the item's position in
    src/v04/content/gear.json within its slot (early = humble), moving to the next free variant when a family already
    used it, so two legacy items never share an icon. Families with no art (paperweight, purse, mirror, orb) stay unmapped."""
    meta: dict = {'legacy': {}, 'entries': {}}
    lib_dir = root / 'art-source' / 'gear-library'
    lib = load_library(lib_dir)
    if lib is None:
        return meta
    manifest, sheets = lib
    for e in manifest['entries']:
        im = crop(sheets[e['sheetId']], e['frames'][0])
        if im.getchannel('A').getbbox() is None:
            anomalies.append(f"gear-library/{e['id']}: empty cell")
        w.save(im, out / 'gear' / f"{e['id']}.webp", (128, 128), quality=86)
        meta['entries'][e['id']] = {'slot': e['slot'], 'family': e['family'], 'variant': e['variant']}
    fam_file = lib_dir / 'families.json'
    gear_json = root / 'src' / 'v04' / 'content' / 'gear.json'
    if not fam_file.exists() or not gear_json.exists():
        return meta
    legacy = json.loads(fam_file.read_text()).get('legacyItems', {})
    rows = json.loads(gear_json.read_text())
    by_slot: dict[str, list[str]] = {}
    for r in rows:
        by_slot.setdefault(r['slot'], []).append(r['id'])
    used: dict[str, set[int]] = {}
    for r in rows:
        family = legacy.get(r['id'])
        if family is None:
            continue
        variants = sorted(v['variant'] for v in meta['entries'].values() if v['slot'] == r['slot'] and v['family'] == family)
        if not variants:
            continue  # a family reserved for later art
        slot_ids = by_slot[r['slot']]
        want = 1 + slot_ids.index(r['id']) * len(variants) // max(1, len(slot_ids))
        free = [v for v in variants if v not in used.setdefault(f"{r['slot']}/{family}", set())] or variants
        pick = min(free, key=lambda v: (abs(v - want), v))
        used[f"{r['slot']}/{family}"].add(pick)
        meta['legacy'][r['id']] = f"{r['slot']}_{family}_{pick:02}"
    for item in legacy:
        if item not in {r['id'] for r in rows}:
            anomalies.append(f'gear-library: legacy id {item} is not in gear.json')
    return meta


def traps(w: Writer, anomalies: list[str]) -> dict:
    """art-source/trap-library: traps/<trapId>-<look>.webp 128x128 (lv1, lv10, lv25 resting looks and the `triggered`
    overlay); meta lists each trap's looks with minLevel so the runtime picks the highest eligible look."""
    meta: dict = {}
    lib = load_library(root / 'art-source' / 'trap-library')
    if lib is None:
        return meta
    manifest, sheets = lib
    known = set(ts_ids('TRAP_IDS'))
    for e in manifest['entries']:
        trap, look = e.get('trapId'), e.get('look')
        if trap not in known:
            anomalies.append(f"trap-library/{e['id']}: unknown trapId {trap}"); continue
        im = crop(sheets[e['sheetId']], e['frames'][0])
        if im.getchannel('A').getbbox() is None:
            anomalies.append(f"trap-library/{e['id']}: empty cell")
        w.save(im, out / 'traps' / f'{trap}-{look}.webp', (128, 128), quality=86)
        t = meta.setdefault(trap, {'levels': [], 'triggered': False})
        if look == 'triggered':
            t['triggered'] = True
        else:
            t['levels'].append({'look': look, 'minLevel': e.get('minLevel', 1)})
    for trap, t in meta.items():
        t['levels'].sort(key=lambda x: x['minLevel'])
    return dict(sorted(meta.items()))


def portraits(w: Writer, anomalies: list[str]) -> list[str]:
    """art-source/portrait-library: champion busts -> portraits/<refId>.webp 256x256 (left-facing, alpha kept)."""
    lib = load_library(root / 'art-source' / 'portrait-library')
    if lib is None:
        return []
    manifest, sheets = lib
    champions = set(ts_ids('CHAMPION_IDS'))
    done = []
    for e in manifest['entries']:
        ref = e.get('refId')
        if ref not in champions:
            anomalies.append(f"portrait-library/{e['id']}: unknown refId {ref}"); continue
        im = crop(sheets[e['sheetId']], e['frames'][0])
        if im.getchannel('A').getbbox() is None:
            anomalies.append(f"portrait-library/{e['id']}: empty cell")
        w.save(im, out / 'portraits' / f'{ref}.webp', (256, 256), quality=86)
        done.append(ref)
    return sorted(done)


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
        cells = []
        for i, f in enumerate(frames):
            cell = sheets[e['sheetId']].crop((f['x'], f['y'], f['x'] + f['width'], f['y'] + f['height']))
            if cell.getchannel('A').getbbox() is None:
                anomalies.append(f"fx {e['id']} frame {i}: empty cell")
            cell = cell.resize((FX_CELL, FX_CELL), Image.LANCZOS)
            cells.append(cell)
            strip.paste(cell, (i * FX_CELL, 0))
        w.save(strip, out / 'fx' / f"{e['id']}.webp")
        item = {k: e.get(k) for k in ('name', 'kind', 'fps', 'loop', 'skillId', 'evolved', 'statusId', 'combo', 'element', 'anchor')}
        item['frames'] = len(frames)
        if e.get('anchor') == 'ground':
            # Ground anchor (art wire): where the art's base sits in its cell, so the runtime can stand it on a floor line.
            item['baseline'] = max(baseline(c) for c in cells)
        if e['kind'] == 'states':
            # Static states (loot sack, vault door): one file per named state, fx/<id>-<state>.webp, addressable by name.
            names = [f.get('state') for f in frames]
            if not all(names) or len(set(names)) != len(names):
                anomalies.append(f"fx {e['id']}: states need unique names, got {names}")
            item['states'] = names
            item['baselines'] = {n: baseline(c) for n, c in zip(names, cells)}
            for n, c in zip(names, cells):
                w.save(c, out / 'fx' / f"{e['id']}-{n}.webp")
            meta[e['id']] = item
            continue
        if e['kind'] == 'projectile':
            item['parts'] = [f.get('part') for f in frames]
            if item['parts'] != ['body', 'trail']:
                anomalies.append(f"fx {e['id']}: projectile parts {item['parts']}")
        elif any(f.get('part') for f in frames):
            anomalies.append(f"fx {e['id']}: {e['kind']} frames carry parts")
        meta[e['id']] = item
    return meta


def theme(w: Writer, anomalies: list[str]) -> dict:
    """v0.9 theme-library (docs/39): the infernal company scrapbook's paper world -> v05/theme/<id>.webp.

    Nothing is resized, so tile repeats stay exact. Opaque surfaces are re-encoded at q82; anything with alpha is lossless.
    Atlas entries (seals, tape rows) are cropped to their manifest rectangle; the ember loop stays one 4-frame strip.
    """
    lib = root / 'art-source' / 'theme-library'
    if not (lib / 'manifest.json').exists():
        return {}
    manifest = json.loads((lib / 'manifest.json').read_text())
    sheets: dict[str, Image.Image] = {}
    meta: dict = {}
    for e in manifest['entries']:
        f = e['file']
        if f not in sheets:
            sheets[f] = Image.open(lib / f)
        im = sheets[f]
        if 'x' in e and 'y' in e:
            im = im.crop((e['x'], e['y'], e['x'] + e['width'], e['y'] + e['height']))
        elif im.size != (e['width'], e['height']):
            anomalies.append(f"theme {e['id']}: {im.size} is not {e['width']}x{e['height']}")
        alpha = bool(e.get('alpha'))
        im = im.convert('RGBA' if alpha else 'RGB')
        if alpha and im.getchannel('A').getbbox() is None:
            anomalies.append(f"theme {e['id']}: empty")
        w.save(im, out / 'theme' / f"{e['id']}.webp", quality=None if alpha else 82)
        item = {k: e[k] for k in ('kind', 'tile', 'alpha') if k in e}
        item['width'], item['height'] = im.size
        if e['kind'] == 'fx':
            item.update(frames=e.get('frames', 1), fps=e.get('fps', 8), loop=e.get('loop', True))
            if im.width % item['frames']:
                anomalies.append(f"theme {e['id']}: width {im.width} not divisible into {item['frames']} frames")
        meta[e['id']] = item
    return meta


def paper_kit(w: Writer, anomalies: list[str]) -> dict:
    """v0.9 WP-02: art-source/paper-kit emblems (256 px cells of emblems_01) -> ui/emblem-<id>.webp 128x128. Ornaments,
    chit faces, the card back and the haul vignette are not wired yet."""
    meta: dict = {'emblems': []}
    lib = load_library(root / 'art-source' / 'paper-kit')
    if lib is None:
        return meta
    manifest, sheets = lib
    for e in manifest['entries']:
        if e.get('kind') != 'emblem':
            continue
        if e['id'] in meta['emblems']:
            anomalies.append(f"paper-kit/emblem/{e['id']}: duplicate"); continue
        frames = e.get('frames') or []
        if len(frames) != 1:
            anomalies.append(f"paper-kit/emblem/{e['id']}: {len(frames)} frames"); continue
        im = crop(sheets[e['sheetId']], frames[0])
        if im.getchannel('A').getbbox() is None:
            anomalies.append(f"paper-kit/emblem/{e['id']}: empty cell"); continue
        w.save(im, out / 'ui' / f"emblem-{e['id']}.webp", (128, 128), quality=86)
        meta['emblems'].append(e['id'])
    return meta


V1_SIZES = {'binder_page_v1': (640, 960), 'frame_story_v1': (384, 576), 'frame_champion_v1': (384, 576), 'seating_chart': (768, 192),
            'mugshot_wall': (256, 256), 'synergy_thread': (256, 32), 'synergy_pin': (64, 64), 'nemesis_trophy': (384, 384),
            'letterhead_promotion': (1024, 256)}
V1_KIND_SIZES = {'stamp': (384, 192), 'icon': (128, 128), 'kit': (128, 128), 'tab': (384, 128)}


def v1_library(w: Writer, anomalies: list[str]) -> list[str]:
    """Doc 48 (queue item 10): art-source/v1-library -> v1/<id>.webp at the runtime sizes of the pieces they replace
    (the company-library binder and frames, ui-kit stamps, 128 px icons); opaque surfaces q82, the rest q86 with alpha."""
    lib = root / 'art-source' / 'v1-library'
    if not (lib / 'manifest.json').exists():
        return []
    sheets: dict[str, Image.Image] = {}
    done = []
    for e in json.loads((lib / 'manifest.json').read_text())['entries']:
        if e['file'] not in sheets:
            sheets[e['file']] = Image.open(lib / e['file'])
        im = crop(sheets[e['file']], e) if 'x' in e else sheets[e['file']]
        if im.size != (e['width'], e['height']):
            anomalies.append(f"v1-library/{e['id']}: {im.size} is not {e['width']}x{e['height']}"); continue
        size = V1_SIZES.get(e['id']) or V1_KIND_SIZES.get(e['kind'])
        if e['alpha']:
            w.save(im.convert('RGBA'), out / 'v1' / f"{e['id']}.webp", size, quality=86)
        else:
            w.save(im.convert('RGB'), out / 'v1' / f"{e['id']}.webp", size, quality=82)
        done.append(e['id'])
    return done


def competitor(w: Writer, anomalies: list[str]) -> dict:
    """Doc 58 section 15 (queue item 18): art-source/competitor-library -> runtime, keyed by the manifest ids.

    - AV-1 walk panels `<biome>_walk_<n>` and `<biome>_secret` -> stages/<biome>-walk_<n>.webp, <biome>-secret.webp
      960x640 q80 (the stage size and aspect: the walk draws them where it drew the biome's stages);
    - AV-1b doors -> competitor/<id>.webp at half size (alpha);
    - AV-6 CEO strips (2 cells) and busts -> competitor/<id>.webp, full size (baked by tools/bake-paper-outline.py);
    - icons (logos, map pins, Intel, tree nodes, day track, cards) -> competitor/<id>.webp 128x128; the report kit at
      full size. meta lists the processed ids by kind (the stand-in table, ui/siteVisit/standIns.ts, maps to them)."""
    lib = root / 'art-source' / 'competitor-library'
    if not (lib / 'manifest.json').exists():
        return {}
    entries = json.loads((lib / 'manifest.json').read_text())['entries']
    sheets: dict[str, Image.Image] = {}
    meta: dict = {}
    for e in entries:
        if e['file'] not in sheets:
            sheets[e['file']] = Image.open(lib / e['file']).convert('RGBA')
        im = crop(sheets[e['file']], e) if 'x' in e else sheets[e['file']]
        if im.size != (e['width'], e['height']):
            anomalies.append(f"competitor-library/{e['id']}: {im.size} is not {e['width']}x{e['height']}"); continue
        eid, kind = e['id'], e['kind']
        if kind == 'surface':
            biome, _, rest = eid.partition('_')
            w.save(im.convert('RGB'), out / 'stages' / f'{biome}-{rest}.webp', (960, 640), quality=80)
        elif kind == 'stand':
            w.save(im, out / 'competitor' / f'{eid}.webp', (e['width'] // 2, e['height'] // 2), quality=86)
        elif kind == 'sprite':
            w.save(im, out / 'competitor' / f'{eid}.webp', quality=86)
        elif kind == 'icon':
            if im.getchannel('A').getbbox() is None:
                anomalies.append(f'competitor-library/{eid}: empty cell'); continue
            w.save(im, out / 'competitor' / f'{eid}.webp', (128, 128), quality=86)
        else:
            w.save(im, out / 'competitor' / f'{eid}.webp', quality=86)
        meta.setdefault(kind, []).append(eid)
    return meta


# full-size tileable strips (doc 59 T1, plus the repaint's skyline depths and fog: TOWN_ART_REQUEST section 5)
TOWN_STRIPS = {'sky', 'ridge', 'road', 'bunting', 'skyline-far', 'skyline-mid', 'skyline-near', 'fog'}
TOWN_REPAINT_BATCHES = ('S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8')


def _bbox_union(images: list[Image.Image], pad: int = 2) -> tuple[int, int, int, int] | None:
    boxes = [b for b in (im.getchannel('A').getbbox() for im in images) if b]
    if not boxes:
        return None
    w, h = images[0].size
    return (max(0, min(b[0] for b in boxes) - pad), max(0, min(b[1] for b in boxes) - pad),
            min(w, max(b[2] for b in boxes) + pad), min(h, max(b[3] for b in boxes) + pad))


def town(w: Writer, anomalies: list[str]) -> dict:
    """Doc 59 (queue item 17): art-source/town-library masters (<id>/<stem>.png, 2x canvases) -> town/<stem>.webp.

    - base layers of buildings and props: full canvas, lossless here; tools/bake-paper-outline.py then bakes the 9 px
      die-cut edge (doc 59 section 4) and re-encodes them;
    - lit layers: only the pixels that differ from the base (the glowing windows, a 3 px margin), cropped to their box,
      so a lit building costs a small overlay, not a second full facade;
    - animated parts: every frame of a part cropped to the part's common box (frames still stack pixel for pixel);
    - the tileable strips keep their full size (sky opaque, the rest with alpha); the interior bands are opaque.
    meta[id] = { w, h, baked?, top?, lit?: box, parts: { part: box + frames }, emblem?: box, door?: box } in 2x canvas px,
    for the Town renderer (`top`: the first row of the art or of a part rising above it, where the game hangs the
    building's sign; `emblem` and `door`: the repaint's painted emblem and doorway, where the game puts the light pool).

    Manifest v2 (the Town repaint, TOWN_ART_REQUEST sections 4 and 5): `edge: false` keeps a base out of
    tools/bake-paper-outline.py (only `edge: true` asks for the die-cut edge, which the Town no longer has); a repainted
    id (S1-S3) replaces every legacy T row of that id, whose parts were drawn on the old canvas; pieces with only
    animated parts (chimney smoke, embers) get a canvas and their part boxes."""
    lib = root / 'art-source' / 'town-library'
    if not (lib / 'manifest.json').exists():
        return {}
    import numpy as np
    entries = json.loads((lib / 'manifest.json').read_text())['entries']
    repainted = {e['id'] for e in entries if e.get('batch') in TOWN_REPAINT_BATCHES}
    entries = [e for e in entries if e.get('batch') in TOWN_REPAINT_BATCHES or e['id'] not in repainted]
    master = lambda e: Image.open(lib / e['id'] / f"{Path(e['file']).stem}.png").convert('RGBA')
    meta: dict = {}
    bases: dict[str, Image.Image] = {}
    parts: dict[tuple[str, str], list[dict]] = {}
    for e in entries:
        stem = Path(e['file']).stem
        key = stem.removesuffix('-base') if e['layer'] == 'base' else e['id']
        if e['layer'] == 'base':
            im = master(e)
            bases[key] = im
            item = meta.setdefault(key, {'w': e['w'], 'h': e['h']})
            if e.get('edge') is True:
                item['baked'] = True
            for box in ('emblem', 'door'):
                if e.get(box):
                    item[box] = {k: e[box][k] for k in ('x', 'y', 'w', 'h')}
            if e['id'] == 'sky' or e['id'].startswith('interior-'):
                w.save(im.convert('RGB'), out / 'town' / f'{stem}.webp', quality=80)
            elif e['id'] in TOWN_STRIPS:
                w.save(im, out / 'town' / f'{stem}.webp', quality=86)
            else:
                # Tommy 2026-12-26 (Redesign v2): no die-cut edge on the Town; the baked white rim read as stickers.
                # the first row of the art (alpha > 40): canvases carry sky above the roof, the sign hangs from here
                item['top'] = (im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox() or (0, 0, 0, 0))[1]
                w.save(im, out / 'town' / f'{stem}.webp', quality=86)
        elif e['layer'] == 'lit':
            base, lit = bases.get(e['id']), master(e)
            if base is None:
                anomalies.append(f'town-library/{stem}: lit before its base'); continue
            a, b = np.asarray(lit).astype(np.int16), np.asarray(base).astype(np.int16)
            diff = (np.abs(a[..., :3] - b[..., :3]).sum(-1) > 24) & (a[..., 3] > 0)
            if not diff.any():
                anomalies.append(f'town-library/{stem}: lit is identical to base'); continue
            grown = diff.copy()
            for dy in range(-3, 4):
                for dx in range(-3, 4):
                    grown |= np.roll(np.roll(diff, dy, 0), dx, 1)
            out_px = np.asarray(lit).copy()
            out_px[..., 3] = np.where(grown, out_px[..., 3], 0)
            overlay = Image.fromarray(out_px, 'RGBA')
            box = _bbox_union([overlay])
            w.save(overlay.crop(box), out / 'town' / f'{stem}.webp', quality=86)
            meta[e['id']]['lit'] = {'x': box[0], 'y': box[1], 'w': box[2] - box[0], 'h': box[3] - box[1]}
        else:
            parts.setdefault((e['id'], e['part']), []).append(e)
    for (pid, part), frames in parts.items():
        ims = [master(f) for f in sorted(frames, key=lambda f: f['frame'])]
        box = _bbox_union(ims)
        if box is None:
            anomalies.append(f'town-library/{pid}-{part}: empty frames'); continue
        for n, im in enumerate(ims, 1):
            w.save(im.crop(box), out / 'town' / f'{pid}-{part}-{n}.webp', quality=86)
        item = meta.setdefault(pid, {'w': frames[0]['w'], 'h': frames[0]['h']})
        item.setdefault('parts', {})[part] = {'x': box[0], 'y': box[1], 'w': box[2] - box[0], 'h': box[3] - box[1], 'frames': len(ims)}
        if 'top' in item:  # smoke and flags rise above the roof: the sign hangs above them
            item['top'] = min(item['top'], box[1])
    return dict(sorted(meta.items()))


def intake(w: Writer, anomalies: list[str]) -> dict:
    """Stream A1 spec-driven libraries (art-source/<library>/spec.json + manifest.json, checked by
    art-source/intake/validate_intake.py): the Bestiary (doc 75 section 8) and the live events (doc 72 section 11).
    Each master -> <spec.runtime>/<stem>.webp at the row's `runtime` size (else its master size); opaque rows lose
    alpha. artLibrary.json[spec.key][id] = { w, h, frames?, window?, slice?, baked? } at the runtime size; `baked` (the
    row's `edge: true`) hands the file to tools/bake-paper-outline.py. Skipped while a library has no manifest."""
    meta: dict = {}
    for spec_path in sorted((root / 'art-source').glob('*/spec.json')):
        lib = spec_path.parent
        if not (lib / 'manifest.json').exists():
            continue
        spec = json.loads(spec_path.read_text())
        rows = {r['id']: r for batch in spec['batches'].values() for r in batch}
        dest = root / spec['runtime']
        section = meta.setdefault(spec['key'], {})
        for e in json.loads((lib / 'manifest.json').read_text())['entries']:
            row = rows.get(e['id'])
            if row is None:
                anomalies.append(f"{lib.name}/{e['file']}: not in spec.json"); continue
            im = Image.open(lib / e['file']).convert('RGBA')
            size = tuple(row['runtime']) if row.get('runtime') else (row['w'], row['h'])
            stem = Path(e['file']).stem
            if row['alpha'] == 'opaque':
                w.save(im.convert('RGB'), dest / f'{stem}.webp', size, quality=82)
            else:
                w.save(im, dest / f'{stem}.webp', size, quality=86)
            scale = size[0] / row['w']
            item = section.setdefault(e['id'], {'w': size[0], 'h': size[1]})
            if row.get('frames'):
                item['frames'] = row['frames']
            if row.get('window'):
                item['window'] = {k: round(v * scale) for k, v in row['window'].items()}
            if row.get('slice'):
                item['slice'] = round(row['slice'] * scale)
            if row['edge']:
                item['baked'] = True
    return {key: dict(sorted(section.items())) for key, section in sorted(meta.items())}


PORTRAIT_MAX_BYTES = 350_000
PORTRAIT_QUALITIES = (80, 76, 72, 68, 64, 60, 56)


def _encode_under(im: Image.Image, path: Path) -> int:
    """Encode an opaque stage at the highest quality in PORTRAIT_QUALITIES that fits PORTRAIT_MAX_BYTES."""
    import io
    for q in PORTRAIT_QUALITIES:
        buf = io.BytesIO()
        im.save(buf, 'WEBP', quality=q, method=6)
        if buf.tell() <= PORTRAIT_MAX_BYTES or q == PORTRAIT_QUALITIES[-1]:
            path.write_bytes(buf.getvalue())
            return q


def portrait_stages(w: Writer, anomalies: list[str]) -> dict:
    """Portrait stages (art-source/biome-library/PORTRAIT.md, checked by validate.py --portrait):
    portrait/<biome>/<panel>.png (1170x1560, opaque) -> stages/portrait/<biome>-<panel>.webp at the same size, at the
    highest quality that fits 350 KB (encoded here, in order, so the size is known; cached like every other output).
    meta[biome][panel] = { w, h, floorY, plate? } for the Competitor Analysis room."""
    lib = root / 'art-source' / 'biome-library' / 'portrait'
    if not (lib / 'manifest.json').exists():
        return {}
    meta: dict = {}
    for e in json.loads((lib / 'manifest.json').read_text())['entries']:
        im = Image.open(lib / e['file']).convert('RGB')
        if im.size != (e['w'], e['h']):
            anomalies.append(f"biome-library/portrait/{e['file']}: {im.size} is not {e['w']}x{e['h']}"); continue
        path = out / 'stages' / 'portrait' / f"{e['biome']}-{e['panel']}.webp"
        path.parent.mkdir(parents=True, exist_ok=True)
        rel = path.relative_to(out).as_posix()
        key = 'portrait:' + hashlib.sha256(f'{im.size}|{PORTRAIT_QUALITIES}|{PORTRAIT_MAX_BYTES}|'.encode() + im.tobytes()).hexdigest()
        w.paths.append(path)
        w.keys[rel] = key
        if w.cache.get(rel) == key and path.exists():
            w.skipped += 1
        else:
            if _encode_under(im, path) == PORTRAIT_QUALITIES[-1] and path.stat().st_size > PORTRAIT_MAX_BYTES:
                anomalies.append(f"biome-library/portrait/{e['file']}: {path.stat().st_size:,} bytes even at the lowest quality")
        item = {'w': e['w'], 'h': e['h'], 'floorY': e['floor_y']}
        if e.get('plate'):
            item['plate'] = {k: e['plate'][k] for k in ('x', 'y', 'w', 'h')}
        meta.setdefault(e['biome'], {})[e['panel']] = item
    return {b: dict(p) for b, p in sorted(meta.items())}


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
        SCALE_OVERRIDES.clear()
        SCALE_OVERRIDES.update(scale_overrides())
        by_class = characters(w, anomalies)
        looks = monsters(w, anomalies)
        character_scale(w, anomalies)
        character_lineup(w, anomalies, by_class, looks)
        dirs = directors(w, anomalies)
        comp = company(w, anomalies)
        fx_meta = fx(w, anomalies)
        biome_meta = biome(w, anomalies)
        stage_variants(w, anomalies, biome_meta)
        legacy_boards = {f.stem.removeprefix('board_') for f in (src / 'boards').glob('board_*.webp')} | set(biome_meta['boards'])
        library = {'ui': ui_kit(w, anomalies), 'biome': biome_meta, 'gear': gear(w, anomalies),
                   'traps': traps(w, anomalies), 'portraits': portraits(w, anomalies), 'theme': theme(w, anomalies),
                   'paperKit': paper_kit(w, anomalies), 'boardKit': board_kits(w, anomalies, sorted(legacy_boards)),
                   'town': town(w, anomalies), 'competitor': competitor(w, anomalies), 'v1': v1_library(w, anomalies)}
        extra = intake(w, anomalies)
        stages_p = portrait_stages(w, anomalies)
        if stages_p:
            extra['portraitStages'] = stages_p
        clash = set(extra) & set(library)
        if clash:
            raise SystemExit(f'intake spec keys clash with artLibrary.json sections: {sorted(clash)}')
        library.update(extra)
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
    (engine / 'artLibrary.json').write_text(json.dumps(library, indent=1) + '\n')
    metrics = {g: dict(sorted(v.items())) for g, v in LOOK_METRICS.items()}
    (engine / 'lookMetrics.json').write_text(json.dumps(metrics, separators=(',', ':')) + '\n')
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
    print(f"  ui-kit: {', '.join(f'{k} {len(v)}' for k, v in library['ui'].items())}; biome: {len(library['biome']['stages'])} stage kits, "
          f"{sum(len(v) for v in library['biome']['tiles'].values())} tiles over {len(library['biome']['tiles'])} kits, boards {library['biome']['boards']}; "
          f"stage variants: {sum(len(v) for k in library['biome']['variants'].values() for v in k.values())} over {len(library['biome']['variants'])} kits; "
          f"board kits: {sum(len(v) for v in library['boardKit'].values())} pieces over {len(library['boardKit'])} kits; "
          f"gear: {len(library['gear']['entries'])} icons, {len(library['gear']['legacy'])} legacy ids mapped; "
          f"traps: {sum(len(t['levels']) + t['triggered'] for t in library['traps'].values())} looks; portraits: {library['portraits']}; "
          f"paper-kit emblems: {len(library['paperKit']['emblems'])}")
    print(f"  competitor: {', '.join(f'{k} {len(v)}' for k, v in library['competitor'].items())}")
    print(f"  town: {len(library['town'])} pieces, {sum(len(v.get('parts', {})) for v in library['town'].values())} animated parts")
    for g in ('ui', 'stages', 'tiles', 'gear', 'traps', 'portraits', 'boardkit', 'boards', 'town'):
        biggest(g, g)
    biggest('directors', 'director file')
    biggest('company', 'company file')
    biggest('characters', 'character strip')
    print('  appearances per class: ' + ', '.join(f'{c} {len(v)}' for c, v in by_class.items()))
    print('  anomalies: ' + ('; '.join(anomalies) if anomalies else 'none'))


if __name__ == '__main__':
    main()
