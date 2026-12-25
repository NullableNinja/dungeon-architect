import { readFileSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { decodeSave } from '../src/v04/engine/save';
import { layoutOf } from '../src/v04/engine/dungeon';
import { shapeFamily } from '../src/v04/engine/board';
it('dump', () => {
  const out: unknown[] = [];
  for (const name of ['20h']) {
    const c = decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))!;
    for (const d of c.dungeons) { const L = layoutOf(d); out.push({ n: d.n, shape: L.shape, family: shapeFamily(L.shape), aspect: L.aspect, pos: L.pos, minion: d.tiles.map(t => t.kind) }); }
  }
  writeFileSync('/tmp/claude-0/s/497567161513/scratchpad/df-tmp/layouts.json', JSON.stringify(out));
});
