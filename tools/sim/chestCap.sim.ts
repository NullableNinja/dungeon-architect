/**
 * Q2 (K1's request, claude/v1-k1 1264e385): does the Blacksmith chest cap (Treasury chests at most uncommon below Blacksmith
 * Lv 3, rare at Lv 3, epic at Lv 4) starve early gear? Cap off vs on, building levels on, the GO path buying levels.
 * Needs H1's engine/buildings.ts and K1's setBuildingChestCap (loaded lazily); writes JSON to Q2_OUT.
 *
 *   Q2_CHEST=1 Q2_OUT=/path/chest.json npx vitest run --config tools/sim/vitest.config.ts tools/sim/chestCap.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
// @ts-ignore
import { writeFileSync } from 'node:fs';
import { drive, POLICIES } from './marcus';
import { setFeature } from '../../src/v04/engine/features';
import { deepestCleared } from '../../src/v04/engine/buyout';
import type { CompanyState } from '../../src/v04/engine/company';
type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const RANK: Record<string, number> = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythic: 5, absurd: 6 };
const MULT = [1, 1.25, 1.6, 2.1, 2.8, 3.8, 5];
const lazy = import.meta.glob(['../../src/v04/engine/buildings.ts', '../../src/v04/engine/treasury.ts']);
describe.skipIf(!env.Q2_CHEST)('Q2 Blacksmith chest cap: early gear with the cap off and on', () => {
  it('measures', async () => {
    const B: Any = await lazy['../../src/v04/engine/buildings.ts']!();
    const T: Any = await lazy['../../src/v04/engine/treasury.ts']!();
    const seeds = (env.Q2_SEEDS ?? 'pace-a pace-b pace-c pace-d pace-e pace-f pace-g pace-h').split(/\s+/);
    const out: Record<string, unknown>[] = [];
    setFeature('buildingLevels' as never, true);
    try {
      for (const cap of [false, true]) {
        T.setBuildingChestCap(cap ? (c: CompanyState) => T.blacksmithChestCap(B.buildingLevel(c, 'blacksmith')) : null);
        for (const seed of seeds) {
          const snaps: Record<number, { h: number; rarePlus: number; score: number; maxRank: number; bs: number }> = {};
          const r = drive(seed, { ...POLICIES.real!.o, activeHours: Number(env.Q2_HOURS ?? 14), between: (c0, at) => {
            let c: CompanyState = (c0 as { buildings?: unknown }).buildings ? c0 : ({ ...c0, buildings: {} } as CompanyState);
            c = B.finishBuildingUpgrades(c, at.real);
            for (let k = 0; k < 6; k++) { const p = B.bestExpansion(c, at.real); if (!p) break; c = B.startBuildingUpgrade(c, p.id, at.real); }
            const deep = deepestCleared(c);
            for (let n = 1; n <= deep; n++) if (!snaps[n]) {
              const worn = new Set(c.monsters.flatMap(m => Object.values(m.gear)));
              const items = c.inventory.filter(i => worn.has(i.uid));
              snaps[n] = { h: at.h, rarePlus: items.filter(i => RANK[i.rarity]! >= 2).length / Math.max(1, items.length),
                score: items.reduce((t, i) => t + MULT[RANK[i.rarity]!]! * (1 + 0.1 * (i.level - 1)), 0) / Math.max(1, items.length),
                maxRank: Math.max(0, ...items.map(i => RANK[i.rarity]!)), bs: B.buildingLevel(c, 'blacksmith') };
            }
            return { company: c, seconds: 0 };
          } });
          out.push({ cap, seed, clears: r.firstClear, snaps });
        }
      }
    } finally { T.setBuildingChestCap(null); setFeature('buildingLevels' as never, null); }
    writeFileSync(env.Q2_OUT ?? 'chest-cap.json', JSON.stringify(out));
  }, 3_600_000);
});
