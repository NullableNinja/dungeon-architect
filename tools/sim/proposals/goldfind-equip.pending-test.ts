// v0.11.1 (Package B audit E6): only the two best gold-finders on a dungeon count (GOLD_FIND.bestPosted), so auto-equip
// must not spend every frontier monster's slots on gold-find gear.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeSave } from '../src/v04/engine/save';
import { autoEquip } from '../src/v04/engine/equip';
import { goldFind } from '../src/v04/engine/raid';
import { itemStats } from '../src/v04/engine/forge';
import type { CompanyState } from '../src/v04/engine/company';

const fixture = (name: string): CompanyState => decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'))!;
const frontierOf = (c: CompanyState) => c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!;
const staffOf = (c: CompanyState) => { const d = frontierOf(c); return new Set([...Object.values(d.rooms).flat(), ...d.bosses.mini, ...d.bosses.mid, ...d.bosses.final]); };
const goldSlots = (c: CompanyState) => {
  const staff = staffOf(c), byUid = new Map(c.inventory.map(i => [i.uid, i]));
  let n = 0;
  for (const m of c.monsters) if (staff.has(m.uid)) for (const uid of Object.values(m.gear)) { const it = uid && byUid.get(uid); if (it && (itemStats(it).goldfind ?? 0) > 0) n++; }
  return n;
};

describe('auto-equip values gold find only for the two monsters whose gold find counts', () => {
  for (const save of ['8h', '20h']) {
    it(`${save}: frontier slots go back to combat gear and gold find stays where it was`, () => {
      const c: CompanyState = { ...fixture(save), raid: null };
      const before = { '8h': 23, '20h': 36 }[save]!; // frontier gold-find slots with the old scoring (Package B audit)
      const after = autoEquip(c).company;
      const d = frontierOf(after);
      // Gold-find items still win slots on combat value alone; the waste was choosing them FOR gold on every monster.
      expect(goldSlots(after)).toBeLessThan(before * 0.6);
      expect(goldFind(after, d)).toBeGreaterThanOrEqual(goldFind(c, frontierOf(c)) - 25);
    });
  }
});
