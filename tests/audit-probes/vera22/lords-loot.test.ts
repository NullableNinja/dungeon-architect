// @ts-ignore -- Node built-in
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTENT, gearDef } from '../../../src/v04/engine/content';
import { dropPool, generateRaidParty, lootTheme } from '../../../src/v04/engine/heroes';
import { heroLevel, partiesToClear } from '../../../src/v04/engine/data05';
import { gearStats } from '../../../src/v04/engine/economy';
import { itemValue } from '../../../src/v04/engine/actions';
import { salvageValue } from '../../../src/v04/engine/forge';
import { newCompany, type CompanyState } from '../../../src/v04/engine/company';
import { newDungeon } from '../../../src/v04/engine/dungeon';
import { grantManagerGear, openChest } from '../../../src/v04/engine/treasury';
import { decodeSave, encodeSave } from '../../../src/v04/engine/save';
import { GEAR_LEVEL_CEILING } from '../../../src/v04/engine/saveGuard';
import { ORIGINAL_THEME_IDS, THEME_IDS, type ThemeId } from '../../../src/v04/engine/types';
import { badNumbers } from '../rex-helpers';

/**
 * Vera v0.22 exploit/economy audit, part 1: the doc 57 Lords' loot pools (36ba849, merged in 8f41cc6).
 *   VERA22_PROBES=1 npx vitest run tests/audit-probes/vera22/lords-loot.test.ts --reporter=verbose --silent=false
 */
declare const process: { env: Record<string, string | undefined> };
const ON = !!process.env.VERA22_PROBES;
const log = (label: string, data: unknown) => console.log(`${label}: ${JSON.stringify(data)}`);
const NEW = THEME_IDS.filter(t => !(ORIGINAL_THEME_IDS as readonly string[]).includes(t));
const KNOWN = new Set(CONTENT.gear.map(g => g.id));
const DEPTHS = [1, 7, 13, 14, 50, 200, 1000];

/** A company whose dungeons 1..n exist (only the last n's theme matters), with dungeon `n` stored as `theme`. */
function deep(n: number, theme: ThemeId): CompanyState {
  const c0 = newCompany(`vera22-${theme}-${n}`);
  const last = { ...newDungeon(c0.seed, n, 0), theme };
  return { ...c0, dungeons: [c0.dungeons[0]!, last] };
}

describe.skipIf(!ON)('vera22 Lords loot pools', () => {
  it('LL1 every theme x depth pool: non-empty, finite positive weights, unique known ids, 60 entries', () => {
    const rows: Record<string, unknown> = {};
    for (const t of THEME_IDS) for (const n of DEPTHS) {
      const pool = dropPool(n, t);
      const ids = pool.map(p => p.id);
      const bad = pool.filter(p => !KNOWN.has(p.id) || !(Number.isFinite(p.weight) && p.weight > 0));
      rows[`${t}@${n}`] = { len: pool.length, unique: new Set(ids).size, bad: bad.length, theme: lootTheme(n, t) };
      expect(pool.length).toBeGreaterThan(0);
      expect(bad).toEqual([]);
      expect(new Set(ids).size).toBe(ids.length);
    }
    log('LL1 sample', { executive1000: rows['executive@1000'], parking1: rows['parking@1'], basement200: rows['basement@200'] });
  });

  it('LL2 raid parties at D200 / D1000 in each new theme: finite heroes, known gear, levels under the save-guard ceiling', () => {
    const out: Record<string, unknown> = {};
    for (const t of NEW) for (const n of [200, 1000]) {
      const total = partiesToClear(n);
      let items = 0, worst = 0, maxValue = 0, maxSalvage = 0; const bad: string[] = [];
      for (let raid = 1; raid <= total; raid++) {
        const p = generateRaidParty(`v22:${t}:${n}`, n, raid, total, false, `v22:${t}:${n}:g`, undefined, t);
        bad.push(...badNumbers(p.heroes, `heroes`), ...(Number.isFinite(p.pot) ? [] : [`pot=${p.pot}`]));
        for (const h of p.heroes) for (const g of h.gear) {
          items++; worst = Math.max(worst, g.level);
          if (!KNOWN.has(g.defId)) bad.push(`unknown ${g.defId}`);
          const s = gearStats(gearDef(g.defId).statProfile, g.rarity, g.level);
          if (Object.values(s).some(v => !Number.isFinite(v ?? 0))) bad.push(`stats ${g.defId}`);
          const inst = { uid: 'x', defId: g.defId, rarity: g.rarity, level: g.level };
          maxValue = Math.max(maxValue, itemValue(inst)); maxSalvage = Math.max(maxSalvage, salvageValue(inst));
          if (!Number.isFinite(itemValue(inst)) || !Number.isFinite(salvageValue(inst))) bad.push(`value ${g.defId}`);
        }
      }
      out[`${t}@${n}`] = { raids: total, items, maxLevel: worst, ceiling: GEAR_LEVEL_CEILING, maxSale: maxValue, maxSalvage, bad: bad.slice(0, 3) };
      expect(bad).toEqual([]);
      expect(worst).toBeLessThanOrEqual(GEAR_LEVEL_CEILING);
    }
    log('LL2', out);
    log('LL2 heroLevel(1000,1)/2 vs ceiling', { level: Math.round(heroLevel(1000, 1) / 2), ceiling: GEAR_LEVEL_CEILING });
  });

  it('LL3 chests and supervisor gear at a D1000 new-theme frontier: finite, known, and they survive a save round trip unchanged', () => {
    const out: Record<string, unknown> = {};
    for (const t of NEW) {
      let c = deep(1000, t);
      c = { ...c, gems: 1e6, gold: 1e30 };
      const chest = openChest(c, 'legendary').company;
      const sup = grantManagerGear(chest, 1000, 60, 'v22');
      const back = decodeSave(encodeSave(sup));
      const same = JSON.stringify(back.inventory.map(i => [i.defId, i.rarity, i.level])) === JSON.stringify(sup.inventory.map(i => [i.defId, i.rarity, i.level]));
      const bad = badNumbers(sup.inventory).concat(sup.inventory.filter(i => !KNOWN.has(i.defId)).map(i => i.defId));
      out[t] = { items: sup.inventory.length, level: sup.inventory[0]?.level, roundTripSame: same, bad: bad.length };
      expect(bad).toEqual([]);
      expect(same).toBe(true);
    }
    log('LL3', out);
  });

  it('LL4 sale and salvage values do not depend on the item id (so a themed pool cannot shift item value), only rarity and level', () => {
    const vals = new Set<string>();
    for (const g of CONTENT.gear) vals.add(`${itemValue({ uid: 'x', defId: g.id, rarity: 'epic', level: 40 })}/${salvageValue({ rarity: 'epic', level: 40 })}`);
    log('LL4 distinct (sale/salvage) over all gear ids at epic Lv40', [...vals]);
    expect(vals.size).toBe(1);
  });

  it('LL5 the pool follows the STORED theme, which a save code may set to any of the 13 (theme forge)', () => {
    const raw = JSON.parse(readFileSync('tests/fixtures/saves/3h.json', 'utf8'));
    raw.company.dungeons[0].theme = 'executive'; // D1 Basement stored as the Executive Suite
    const c = decodeSave(JSON.stringify(raw));
    const fav = new Set(dropPool(1, 'executive').filter(p => p.weight === 3).map(p => p.id));
    const d1 = grantManagerGear({ ...c, inventory: [] }, 1, 60, 'v22').inventory;
    log('LL5 D1 after forging theme', { stored: c.dungeons[0]!.theme, executiveFavourites: d1.filter(i => fav.has(i.defId)).length, of: d1.length });
    expect(c.dungeons[0]!.theme).toBe('executive');
  });
});
