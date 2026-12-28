/**
 * Q2 (the lead, from Tommy 2026-12-27): "after a dungeon clear, its crew stays put under a supervisor; the next dungeon
 * is staffed by fresh hires". The sim's `sticky` crew policy is that rule (simulate.ts CrewPolicy). The Basement's
 * supervisor (Pip) is granted free at the D1 clear. Compares D1–D8 first-clear hours with today's roaming crews, and
 * trial hire-price dents (TUNING.hireGrowth, TUNING.freeHires) for a stalled D2–D3.
 *
 *   Q2_CREW=1 [Q2_SHIP=1] [Q2_DEMO=1] [Q2_SEEDS=...] [Q2_HOURS=24] [Q2_ARMS="today stays stays-g105"] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/crewStays.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { drive, POLICIES } from './marcus';
import { TUNING } from '../../src/v04/engine/data';
import { dungeonOf, hireManager } from '../../src/v04/engine/dungeon';
import { managerCost } from '../../src/v04/engine/data05';
import type { CompanyState } from '../../src/v04/engine/company';

const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : NaN; };
const r2 = (x: number) => Math.round(x * 100) / 100;
/** Arms: crew policy, Pip, and the hire-price trial (restored after each arm). */
const ARMS: Record<string, { crew: 'roaming' | 'sticky' | 'dedicated'; pip: boolean; tuning?: Partial<typeof TUNING> }> = {
  today: { crew: 'roaming', pip: false },
  stays: { crew: 'sticky', pip: true },
  'stays-nopip': { crew: 'sticky', pip: false },
  // Every open dungeon keeps a full crew, but the best monsters defend the dungeon being raided (simulate.ts 'dedicated').
  'stays-best-forward': { crew: 'dedicated', pip: true },
  'stays-g105': { crew: 'sticky', pip: true, tuning: { hireGrowth: 1.05 } },
  'stays-g104': { crew: 'sticky', pip: true, tuning: { hireGrowth: 1.04 } },
  'stays-free10': { crew: 'sticky', pip: true, tuning: { freeHires: 10 } },
};
const pip = (c: CompanyState, now: number): CompanyState => {
  const d1 = c.dungeons.find(d => d.n === 1);
  if (!d1?.cleared || dungeonOf(c, 1).manager) return c;
  return hireManager({ ...c, gold: c.gold + managerCost(1) }, 1, now); // free: the grant pays its own price
};

describe.skipIf(!env.Q2_CREW)('Q2 crew stays after a clear (sticky crews, Pip free at the D1 clear)', () => {
  it('measures', () => {
    const seeds = (env.Q2_SEEDS ?? 'pace-a pace-b pace-c pace-d pace-e pace-f pace-g pace-h').split(/\s+/);
    const hours = Number(env.Q2_HOURS ?? 24);
    const arms = (env.Q2_ARMS ?? 'today stays').split(/\s+/);
    const res: Record<string, Record<number, number[]>> = {};
    const deep: Record<string, number[]> = {}, heads: Record<string, number[]> = {};
    for (const arm of arms) {
      const a = ARMS[arm]!; const saved = { ...TUNING };
      Object.assign(TUNING, a.tuning ?? {});
      try {
        for (const seed of seeds) {
          const base = POLICIES.real!.o;
          const r = drive(seed, { ...base, sim: { ...(base.sim ?? {}), crew: a.crew }, activeHours: hours,
            between: a.pip ? (c, at) => { const p = pip(c, at.real); return p === c ? undefined : { company: p, seconds: 0 }; } : undefined });
          for (let n = 1; n <= 8; n++) ((res[arm] ??= {})[n] ??= []).push(r.firstClear[n] ?? Infinity);
          (deep[arm] ??= []).push(r.bestByHour.at(-1) ?? 0); (heads[arm] ??= []).push(r.final.monsters);
        }
      } finally { Object.assign(TUNING, saved); }
    }
    const rows = [];
    for (let n = 1; n <= 8; n++) {
      const row: Record<string, unknown> = { clear: n };
      for (const arm of arms) {
        const xs = res[arm]![n]!; const fin = xs.filter(Number.isFinite);
        row[arm] = fin.length === xs.length ? r2(median(xs)) : `${r2(median(fin))} (${xs.length - fin.length} not in ${hours} h)`;
        row[`${arm}.max`] = fin.length ? r2(Math.max(...fin)) : null;
      }
      rows.push(row);
    }
    rows.push(Object.fromEntries([['clear', `best depth at ${hours} h (median) / monsters owned`], ...arms.map((a: string) => [a, `D${median(deep[a]!)} / ${median(heads[a]!)}`])]));
    console.table(rows);
    console.log(JSON.stringify(rows));
  }, 7_200_000);
});
