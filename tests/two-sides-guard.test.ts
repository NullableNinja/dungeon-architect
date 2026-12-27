// v1.0 Q2: guards on "two sides" (Tommy, 2026-12-27; the navigation case study's "Two sides" section). E9 builds the
// leapfrog caps: each dungeon cleared raises the hero level cap a notch; each 10th-level ladder milestone raises the
// monster level cap a notch; the top recruit rarity rises at classification clears. When one side is capped, GO points
// at the other.
// The lead's guards (2026-12-27), on the realistic player over 40 h (8 seeds, LONG_GUARDS):
//  1. each side is the leader for 25–75% of active time (neither side permanently ahead);
//  2. no stall: while one side is capped, the other side's next step comes within 30 min of active play;
//  3. the gap between the sides: |villain steps − hero steps| ≤ 2 at every sample (lead's definition, 2026-12-27: one cap
//     step is one dungeon cleared on the villain side and one 10th-level ladder milestone on the hero side; each step
//     raises the other side's cap one notch; the top recruit rarity rises at classification clears; when heroes are
//     capped the driver defends and upgrades on the villain side, and vice versa);
//  4. Farm mode: an away trip pays at most 8 h, and away hero pay is at most away supervisor pay.
// E9's module is not built yet. Q2's proposed contract (sent to E9, 2026-12-27) is loaded optionally, so this file
// collects today and shows the guards as todos. Rename in one place when E9 publishes the real names.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { awaySummary } from '../src/v04/engine/away';
import { setFeature } from '../src/v04/engine/features';

/** Q2's proposed contract for E9's `src/v04/engine/leapfrog.ts`. */
interface Leapfrog {
  heroCap(c: unknown): number;
  monsterCap(c: unknown): number;
  capSteps(c: unknown): { villain: number; hero: number };
  leader(c: unknown): 'villain' | 'hero' | 'even';
  farmAway(c: unknown, awayMs: number): { gold: number; hours: number };
}
const mod = Object.values(import.meta.glob('../src/v04/engine/leapfrog.ts', { eager: true }))[0] as Partial<Leapfrog> | undefined;
const F: Leapfrog | null = mod?.heroCap && mod.monsterCap && mod.capSteps && mod.leader && mod.farmAway ? mod as Leapfrog : null;

/** E9's Farm mode (src/v04/engine/rivalLadderFarm.ts, 20261227-claude-v1-e9-027). */
interface Farm {
  FARM: { maxHours: number };
  setFarm(c: CompanyState, level: number | null, now: number): CompanyState;
  farmPay(c: CompanyState, now: number): { hours: number; trips: number; gold: number; intel: number };
}
const farmMod = Object.values(import.meta.glob('../src/v04/engine/rivalLadderFarm.ts', { eager: true }))[0] as Partial<Farm> | undefined;
const FM: Farm | null = farmMod?.FARM && farmMod.setFarm && farmMod.farmPay ? farmMod as Farm : null;
const LADDER_ID = 'rivalLadder' as Parameters<typeof setFeature>[0];
const H = 3_600_000;
const SAVES: string[] = (readdirSync('tests/fixtures/saves') as string[]).filter((f: string) => f.endsWith('.json')).map((f: string) => f.slice(0, -5));
const ABSENCES = [0.5, 1, 4, 8, 9, 12, 24, 72];

describe.runIf(FM)('guard 4: Farm mode (formula, every golden save, absences 30 min–3 days)', () => {
  const farm = FM!;
  /** A save with a cleared ladder (best 37) farming its best level, the clocks set to the last supervisor claim. */
  const farming = (name: string): { c: CompanyState; t0: number } => {
    const raw = decodeSave(readFileSync(`tests/fixtures/saves/${name}.json`, 'utf8'));
    const t0 = Math.max(0, ...raw.dungeons.map(d => d.lastClaim ?? 0));
    const c = { ...raw, lastActive: t0, rivalLadder: { best: 37, current: 38 } } as CompanyState;
    return { c: farm.setFarm(c, 37, t0), t0 };
  };
  it.each(SAVES)('%s: an away trip pays at most 8 h (4a), and its gold is at most the supervisors’ away gold (4b)', name => {
    setFeature(LADDER_ID, true);
    try {
      const { c, t0 } = farming(name);
      for (const h of ABSENCES) {
        const now = t0 + h * H, pay = farm.farmPay(c, now);
        expect(pay.hours, `${h} h away`).toBeLessThanOrEqual(farm.FARM.maxHours);
        expect(pay.hours).toBeLessThanOrEqual(h + 1e-9);
        expect(Number.isFinite(pay.gold) && pay.gold >= 0).toBe(true);
        expect(pay.gold, `${h} h away`).toBeLessThanOrEqual(Math.max(0, awaySummary(c, now).gold));
      }
      // past 8 h the farm plays no more trips (its gold can still rise to meet a longer absence's supervisor cap)
      const at8 = farm.farmPay(c, t0 + 8 * H), at72 = farm.farmPay(c, t0 + 72 * H);
      expect({ hours: at72.hours, trips: at72.trips, intel: at72.intel }).toEqual({ hours: at8.hours, trips: at8.trips, intel: at8.intel });
    } finally { setFeature(LADDER_ID, null); }
  });
  it('the switch off: Farm mode pays nothing', () => {
    const { c, t0 } = farming('20h');
    expect(farm.farmPay(c, t0 + 8 * H)).toEqual({ hours: 0, trips: 0, gold: 0, intel: 0 });
  });
});

describe.runIf(!FM)('Farm mode (waiting on E9’s rivalLadderFarm in v1-build)', () => {
  it.todo('guard 4a: an away trip pays at most 8 h, however long the player was away (every golden save)');
  it.todo('guard 4b: away hero gold ≤ away supervisor gold for the same absence (every golden save, 30 min–3 days)');
});

describe.runIf(!F)('two sides (waiting on E9’s leapfrog caps)', () => {
  it.todo('guard 1: each side leads 25–75% of active time over 40 h (8 seeds, realistic player, a trip every 10 min)');
  it.todo('guard 2: no stall: while one side is capped, the other side’s next step (a dungeon clear, a ladder level) comes within 30 min of play');
  it.todo('guard 3: |dungeons cleared − 10th-level milestones cleared| ≤ 2 at every sample (after every raid and trip)');
  it.todo('guard 4c: Farm mode on 40 h idle-schedule runs: away hero gold ≤ away supervisor gold at every return');
});
