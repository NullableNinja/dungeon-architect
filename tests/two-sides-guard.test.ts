// v1.0 Q2: guards on "two sides" (Tommy, 2026-12-27; the navigation case study's "Two sides" section). E9 builds the
// leapfrog caps (behind `leapfrog`, with `rivalLadder`): each dungeon cleared raises the hero level cap a notch; each
// 10th-level ladder milestone raises the monster level cap a notch; the top recruit rarity rises at classification
// clears. When one side is capped, GO points at the other.
// The lead's guards (2026-12-27), on the realistic player over 40 h (8 seeds, LONG_GUARDS; tools/sim/leapfrogStudy.ts):
//  1. each side is the leader for 25–75% of active time (from the first trip; neither side permanently ahead);
//  1 (also): with 'even' counting half to each side, each side's lead + ½ even is 35–65% (lead, 2026-12-27);
//  1b. the lead changes hands (villains ↔ heroes) at least 4 times in 40 h (lead, 2026-12-27: ≥ 6 asked, ≥ 4 accepted);
//  2. no stall: the held side always has a playable action (never 30 min of play without progress on either side: a
//     trip, a raid won, a hero training or gear buy, a hire or merge), and a wait for a step is at most 2 h of play
//     (lead, 2026-12-27, with the dungeon gate approved: the next frontier needs hero step ≥ villain step − 1);
//  3. the gap between the sides: |villain steps − hero steps| ≤ 2 at every sample (lead's definition: one cap step is one
//     dungeon cleared on the villain side and one 10th-level ladder milestone on the hero side; when heroes are capped the
//     driver defends and upgrades on the villain side, and vice versa);
//  4. Farm mode: an away trip pays at most 8 h, and away hero pay is at most away supervisor pay.
// E9's modules and Q2's study are loaded optionally, so this file collects before they land in v1-build.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { decodeSave } from '../src/v04/engine/save';
import { awaySummary } from '../src/v04/engine/away';
import { setFeature } from '../src/v04/engine/features';

/** E9's Farm mode (src/v04/engine/rivalLadderFarm.ts, 20261227-claude-v1-e9-027). */
interface Farm {
  FARM: { maxHours: number };
  setFarm(c: CompanyState, level: number | null, now: number): CompanyState;
  farmPay(c: CompanyState, now: number): { hours: number; trips: number; gold: number; intel: number };
}
const farmMod = Object.values(import.meta.glob('../src/v04/engine/rivalLadderFarm.ts', { eager: true }))[0] as Partial<Farm> | undefined;
const FM: Farm | null = farmMod?.FARM && farmMod.setFarm && farmMod.farmPay ? farmMod as Farm : null;
/** E9's leapfrog (src/v04/engine/leapfrogView.ts, 4fa27284) and Q2's study, loaded lazily. */
const viewMod = Object.values(import.meta.glob('../src/v04/engine/leapfrogView.ts', { eager: true }))[0] as { sideCaps?: unknown } | undefined;
interface LeapStudy {
  leadShare: { villains: number; heroes: number; even: number };
  maxStallH: { any: number; whileHeroesCapped: number; whileMonstersCapped: number };
  maxGap: number;
  maxWaitH: number;
  leadChanges: number;
}
const leapLoad = Object.values(import.meta.glob('../tools/sim/leapfrogStudy.ts'))[0];
const LS = viewMod?.sideCaps && leapLoad ? await leapLoad() as { leapfrogStudy(seed: string, hours?: number, everyMin?: number): LeapStudy } : null;
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const LADDER_ID = 'rivalLadder' as Parameters<typeof setFeature>[0];
const H = 3_600_000;
const SAVES: string[] = (readdirSync('tests/fixtures/saves') as string[]).filter((f: string) => f.endsWith('.json')).map((f: string) => f.slice(0, -5));
const ABSENCES = [0.5, 1, 4, 8, 9, 12, 24, 72];
const SEEDS = Array.from({ length: 8 }, (_, i) => `q2-lf-${i + 1}`);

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

describe.runIf(LS && env.LONG_GUARDS)('two sides in play (LONG_GUARDS: realistic player, 8 seeds × 40 h, a trip every 10 min)', () => {
  let cache: LeapStudy[] | undefined;
  const runs = () => (cache ??= SEEDS.map(s => LS!.leapfrogStudy(s, 40, 10)));
  const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return (v[(v.length - 1) >> 1]! + v[v.length >> 1]!) / 2; };
  it('guard 1: each side leads 25–75% of active time (median of 8 seeds)', () => {
    for (const side of ['villains', 'heroes'] as const) {
      const m = median(runs().map(r => r.leadShare[side]));
      expect(m, side).toBeGreaterThanOrEqual(0.25);
      expect(m, side).toBeLessThanOrEqual(0.75);
    }
  }, 3_600_000);
  // Lead, 2026-12-27: progress on EITHER side counts (a trip, a raid won, a hero training or gear buy, a hire or merge);
  // villains waiting for a milestone while the heroes trip is the design, not a stall.
  // Lead, 2026-12-27: also scored with 'even' counting half to each side; each side's lead + ½ even inside 35–65%.
  it('guard 1 (half-even): each side’s lead + ½ even is 35–65% of active time (median of 8 seeds)', () => {
    for (const side of ['villains', 'heroes'] as const) {
      const m = median(runs().map(r => r.leadShare[side] + r.leadShare.even / 2));
      expect(m, side).toBeGreaterThanOrEqual(0.35);
      expect(m, side).toBeLessThanOrEqual(0.65);
    }
  }, 3_600_000);
  // Lead, 2026-12-27: a tug-of-war that never flips isn't the design even if the shares pass. Asked for ≥ 6; pre-ruled
  // ≥ 4 (a flip about every 10 h of play) when no setting reached 6 with every other guard green.
  it('guard 1b: the lead changes hands (villains ↔ heroes) at least 4 times in 40 h (median of 8 seeds)', () => {
    expect(median(runs().map(r => r.leadChanges))).toBeGreaterThanOrEqual(4);
  }, 3_600_000);
  // Lead, 2026-12-27 (the dungeon gate approved: the next frontier needs hero step ≥ villain step − 1): the held side always
  // has a playable action, and a wait for the step that lifts a hold is at most 2 h of play.
  it('guard 2: no stall: the held side always has a playable action (≤ 30 min without progress) and a wait for a step ≤ 2 h (every seed)', () => {
    for (const r of runs()) {
      expect(r.maxStallH.any).toBeLessThanOrEqual(0.5);
      expect(r.maxWaitH).toBeLessThanOrEqual(2);
    }
  }, 3_600_000);
  it('guard 3: |villain steps − hero steps| ≤ 2 at every sample (every seed)', () => {
    for (const r of runs()) expect(r.maxGap).toBeLessThanOrEqual(2);
  }, 3_600_000);
});

describe.runIf(!LS)('two sides (waiting on E9’s leapfrog in v1-build)', () => {
  it.todo('guard 1: each side leads 25–75% of active time over 40 h (8 seeds, realistic player, a trip every 10 min)');
  it.todo('guard 1b: the lead changes hands at least 4 times in 40 h');
  it.todo('guard 2: no stall: while one side is capped, the other side’s next step comes within 30 min of play');
  it.todo('guard 3: |dungeons cleared − 10th-level milestones cleared| ≤ 2 at every sample (after every raid and trip)');
});
describe('two sides: still to build', () => {
  it.todo('guard 4c: Farm mode on 40 h idle-schedule runs: away hero gold ≤ away supervisor gold at every return');
});
