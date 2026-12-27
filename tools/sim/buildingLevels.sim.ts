/**
 * Q2 (docs/92, building levels): when a realistic player first clears each Head Office dungeon, and how much gold they
 * earn in the window after it, to tune the level table's costs so each level is affordable within about 1.5× the time
 * its requirement is met (counted from the start of the game).
 *
 *   Q2_BLD=1 [Q2_DEMO=1] [Q2_SEEDS="pace-a pace-b"] [Q2_HOURS=40] [Q2_POLICY=real] \
 *     npx vitest run --config tools/sim/vitest.config.ts tools/sim/buildingLevels.sim.ts
 */
import { describe, it } from 'vitest';
// @ts-ignore -- The root browser project deliberately has no Node type dependency.
import { env } from 'node:process';
import { drive, POLICIES } from './marcus';
import { GOLD_IN } from '../../src/v04/engine/simulate';
import { raidPot } from '../../src/v04/engine/data05';

const IN = new Set<string>(GOLD_IN);
const sig = (x: number) => (x === 0 ? 0 : Number(x.toPrecision(2)));
const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)]! : NaN; };

describe.skipIf(!env.Q2_BLD)('Q2 building levels: clear times and the gold after them', () => {
  it('measures', () => {
    const seeds = (env.Q2_SEEDS ?? 'pace-a pace-b pace-c pace-d pace-e pace-f pace-g pace-h').split(/\s+/);
    const hours = Number(env.Q2_HOURS ?? 40);
    const policy = env.Q2_POLICY ?? 'real';
    const runs = seeds.map((seed: string) => {
      const book: { h: number; g: number }[] = [], heldAt: { h: number; g: number }[] = [];
      const r = drive(seed, { ...POLICIES[policy]!.o, activeHours: hours, onRaid: (c, _n, _w, h) => { heldAt.push({ h, g: c.gold }); }, onBook: (kind, amount, at) => { if (IN.has(kind) && amount > 0) book.push({ h: at.h, g: amount }); } });
      const earned = (a: number, b: number) => book.reduce((t, e) => t + (e.h >= a && e.h < b ? e.g : 0), 0);
      const rows: Record<number, { t: number; held: number; w05: number; w025: number; half: number; winHeld: number }> = {};
      for (const [k, t] of Object.entries(r.firstClear)) {
        const n = Number(k); if (!(n >= 1 && n <= 12)) continue;
        const hb = r.hours[Math.min(r.hours.length - 1, Math.floor(t))];
        // The most gold held by half the requirement's time (the 'not free' side: a level should not be affordable long before).
        const half = heldAt.reduce((m, x) => (x.h <= t / 2 ? Math.max(m, x.g) : m), 0);
        // The most gold held after a raid from T to 1.5 T: what a GO-path purchase (after a raid, before spending) can pay.
        const winHeld = heldAt.reduce((m, x) => (x.h >= t && x.h <= 1.5 * t ? Math.max(m, x.g) : m), 0);
        rows[n] = { t, held: hb?.goldPeak ?? 0, w05: earned(t, 1.5 * t), w025: earned(t, 1.25 * t), half, winHeld };
      }
      return { seed, rows };
    });
    const out: Record<string, unknown>[] = [];
    for (let n = 1; n <= 12; n++) {
      const got = runs.map((x: { rows: Record<number, unknown> }) => x.rows[n]).filter(Boolean) as { t: number; held: number; w05: number; w025: number; half: number; winHeld: number }[];
      if (!got.length) continue;
      out.push({ clear: n, seeds: got.length, tH: sig(median(got.map(x => x.t))), tMaxH: sig(Math.max(...got.map(x => x.t))),
        heldPeakAtT: sig(median(got.map(x => x.held))), earned_T_to_1_5T: sig(median(got.map(x => x.w05))), min_T_to_1_5T: sig(Math.min(...got.map(x => x.w05))),
        earned_T_to_1_25T: sig(median(got.map(x => x.w025))),
        // In pots of the new frontier (raidPot(n + 1, 1)), the unit the engine prices hero training and forging in.
        pot: sig(raidPot(n + 1, 1, false)), potsHeld: sig(median(got.map(x => x.held)) / raidPot(n + 1, 1, false)),
        potsWin: sig(median(got.map(x => x.w05)) / raidPot(n + 1, 1, false)), potsWinHeldMin: sig(Math.min(...got.map(x => x.winHeld)) / raidPot(n + 1, 1, false)), potsHalfMax: sig(Math.max(...got.map(x => x.half)) / raidPot(n + 1, 1, false)), potsWinMin: sig(Math.min(...got.map(x => x.w05)) / raidPot(n + 1, 1, false)) });
    }
    console.log(`policy ${policy}, ${hours} h, seeds ${seeds.length}`);
    console.table(out);
    console.log(JSON.stringify(out));
  }, 7_200_000);
});
