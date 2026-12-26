// @ts-ignore -- Node built-in
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import { CONTENT } from '../../../src/v04/engine/content';
import { dropPool } from '../../../src/v04/engine/heroes';
import { startRaid } from '../../../src/v04/engine/raid';
import { openChest } from '../../../src/v04/engine/treasury';
import { badNumbers } from '../rex-helpers';
import { lootTheme } from '../../../src/v04/engine/heroes';
import { legacyThemeFor } from '../../../src/v04/engine/data05';

/**
 * Vera v0.29: why vera22 SL1 (saves-loot.test.ts) fails on v0.29: which fixtures break its "every stored theme is the
 * legacy six-theme cycle" check. The v022-* fixtures (added by c566d11 for the v0.22 save gate) store the 13 themes.
 *   VERA29_PROBES=1 npx vitest run tests/audit-probes/vera29/stale-probes.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA29_PROBES;
const DIR = 'tests/fixtures/saves';
describe.skipIf(!ON)('vera29 stale vera22 probes', () => {
  it('ST1 SL1 themesOk fails only on the v022-* fixtures (13-theme saves), as stored', () => {
    const bad: string[] = [];
    for (const f of (readdirSync(DIR) as string[]).filter(x => x.endsWith('.json'))) {
      const c = decodeSave(readFileSync(`${DIR}/${f}`, 'utf8') as string);
      if (!c.dungeons.every(d => d.theme === legacyThemeFor(d.n) && lootTheme(d.n, d.theme) === legacyThemeFor(d.n))) bad.push(f);
    }
    console.log(`ST1: ${JSON.stringify(bad)}`);
    expect(bad.every(f => f.startsWith('v022-'))).toBe(true);
  });
  it('ST2 the rest of SL1 (items, raid, round trip, next raid and chest pools, no bad numbers) holds on every fixture', () => {
    const KNOWN = new Set(CONTENT.gear.map(g => g.id));
    const rows: Record<string, unknown> = {};
    for (const f of (readdirSync(DIR) as string[]).filter(x => x.endsWith('.json'))) {
      const text = readFileSync(`${DIR}/${f}`, 'utf8') as string;
      const c = decodeSave(text), enc1 = encodeSave(c), enc2 = encodeSave(decodeSave(enc1));
      let nextOk = true;
      if (!c.raid) { const front = [...c.dungeons].reverse().find(d => d.bosses.final.length || d.bosses.mini.length || d.bosses.mid.length); if (front) { try { const r = startRaid(c, front.n); const pool = new Set(dropPool(front.n, front.theme).map(p => p.id)); nextOk = (r.raid?.heroes ?? []).flatMap(h => h.gear.map(g => g.defId)).every(id => KNOWN.has(id) && pool.has(id)); } catch { /* blocked start */ } } }
      const chestOk = openChest(c, 'rare', { free: true }).items.every(i => KNOWN.has(i.defId));
      rows[f] = { roundTrip: enc1 === enc2, nextOk, chestOk, bad: badNumbers(c).length };
      expect(enc1).toBe(enc2); expect(nextOk && chestOk).toBe(true); expect(badNumbers(c)).toEqual([]);
    }
    console.log(`ST2: ${JSON.stringify(rows)}`);
  });
});
