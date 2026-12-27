#!/usr/bin/env python3
"""Compose the staged Town repaint into the canonical v2 library (stream A1 integration of TOWN_ART_REQUEST S1-S3).

Codex stages each batch beside the live library (codex/town-s1..s3 since their staging-001 commits): masters in
<id>/repaint/<stem>.png, runtime WebPs in src/v04/art/v05/town/repaint/<stem>.webp, rows in repaint/manifest-sN.json.
The A1 validator and tools/process-v05-art.py read one schemaVersion 2 manifest on the canonical paths, where a
repainted id replaces its T rows. This copies each staged row to <id>/<stem>.png and town/<stem>.webp, removes the
replaced T files and the staging folders, and writes the v2 manifest in inventory order. Run it in the integration
tree (with A1's validate.py), then the processor and the validator.

Usage: python3 -I art-source/town-library/compose_repaint.py <target tree> <s1 tree> <s2 tree> <s3 tree> [<s4 tree> … <s8 tree>] (one tree per batch, in order)"""
import importlib.util, json, shutil, sys
from pathlib import Path
target, *sources = map(Path, sys.argv[1:])
lib = target / 'art-source/town-library'
spec = importlib.util.spec_from_file_location('v', lib / 'validate.py'); v = importlib.util.module_from_spec(spec)
sys.dont_write_bytecode = True; spec.loader.exec_module(v)
rows = {}
for batch, src in zip(v.REPAINT_BATCHES, sources):
    m = src / f'art-source/town-library/repaint/manifest-{batch.lower()}.json'
    if not m.exists(): continue
    for e in json.loads(m.read_text())['entries']:
        stem = Path(e['file']).stem
        canon = f'src/v04/art/v05/town/{stem}.webp'
        for a, b in ((src / e['file'], target / canon),
                     (src / f"art-source/town-library/{e['id']}/repaint/{stem}.png", lib / e['id'] / f'{stem}.png')):
            b.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(a, b)
        rows[canon] = e | {'file': canon}
old = {e['file']: e for e in json.loads((lib / 'manifest.json').read_text())['entries']}
authored = [r for k in v.BATCHES for r in v.expected(k)]
repainted = {r['id'] for r in authored if r['batch'] in v.REPAINT_BATCHES and r['file'] in rows}
inv = [r for r in authored if (r['batch'] in v.REPAINT_BATCHES and r['file'] in rows) or (r['batch'] in v.LEGACY_BATCHES and r['id'] not in repainted)]
entries = [rows.get(r['file']) or old[r['file']] for r in inv]
keep = {e['file'] for e in entries}
for p in (target / 'src/v04/art/v05/town').rglob('*.webp'):
    if p.relative_to(target).as_posix() not in keep: p.unlink()
want = {f"{e['id']}/{Path(e['file']).stem}.png" for e in entries}
for p in lib.rglob('*.png'):
    if 'gallery' not in p.parts and p.relative_to(lib).as_posix() not in want: p.unlink()
for d in sorted(lib.rglob('repaint'), reverse=True):
    if d.is_dir(): shutil.rmtree(d)
shutil.rmtree(target / 'src/v04/art/v05/town/repaint', ignore_errors=True)
(lib / 'manifest.json').write_text(json.dumps({'schemaVersion': 2, 'library': 'town', 'entries': entries}, indent=2, ensure_ascii=False) + '\n')
print('entries', len(entries), 'repaint rows', len(rows))
