// v1.0 Q2: guards on Competitor Analysis's rival ladder (doc 43, Tommy 2026-12-27; E9 builds it behind `rivalLadder`).
// The lead's four guards:
//  1. a trip's gold per minute stays below a frontier raid's, at every frontier;
//  2. Market Share is at most +100% by level 1,000, and a realistic 40 h player has about +5–15%;
//  3. ladder pace: about 1 classification per 8–15 h of play, and the rival never more than ~10 levels past the company;
//  4. Intel stays spendable (no pile that grows without bound).
// The engine is not in v1-build yet. The module is loaded optionally, so this file collects today and shows the guards as
// todos. Once E9's module lands, the same tests run against it. The contract below is Q2's proposal to E9 (2026-12-27):
// rename here, in one place, when E9 publishes the real names.
import { describe, expect, it } from 'vitest';
import { mainRaid } from '../tools/sim/siteVisit';

/** Q2's proposed contract for E9's `src/v04/engine/rivalLadder.ts`. */
interface RivalLadder {
  LADDER: { top: number; tenth: number; classJump: number }; // E9's engine shape (DEMO-1 on merge: `levels` is `top`)
  rivalPower(level: number): number;
  milestonePct(level: number): number;
  classOf(level: number): number;
}
const found = import.meta.glob('../src/v04/engine/rivalLadder.ts', { eager: true }) as Record<string, Partial<RivalLadder>>;
const mod = Object.values(found)[0];
const L: RivalLadder | null = mod && mod.LADDER && mod.rivalPower && mod.milestonePct && mod.classOf ? mod as RivalLadder : null;
const levels = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe('the raid yardstick for guard 1 (doc 54 §8: a frontier raid, slot 4, 70% wins)', () => {
  it('a raid pays a finite, positive amount per minute at every speed, and faster play pays more per minute', () => {
    const r = mainRaid(10, 70).rePerMin;
    for (const s of [1, 2, 4] as const) expect(Number.isFinite(r[s]) && r[s] > 0).toBe(true);
    expect(r[4]).toBeGreaterThan(r[2]);
    expect(r[2]).toBeGreaterThan(r[1]);
  });
});

describe.runIf(L)('the rival ladder: formula guards (fast)', () => {
  const lad = L!;
  it('has 10 classifications of 100 levels', () => {
    expect(lad.LADDER.top).toBe(1000); // E9's engine names the top level `top` (DEMO-1 on merge; was `levels`)
    expect(new Set(levels(1000).map(lad.classOf)).size).toBe(10);
    expect(lad.classOf(1)).toBe(0);
    expect(lad.classOf(1000)).toBe(9);
  });
  // Lead ruling 2026-12-27: the bound is inclusive; +1% at every 10th level (exactly +100% at 1,000) is accepted.
  it('guard 2: Market Share totals at most +100% (inclusive) by level 1,000, paid only on every 10th level', () => {
    const total = levels(1000).reduce((s, l) => s + lad.milestonePct(l), 0);
    expect(total).toBeLessThanOrEqual(100);
    for (const l of levels(1000)) if (l % 10 !== 0) expect(lad.milestonePct(l)).toBe(0);
  });
  it('rival power is finite and climbs at every level to 1,000, with the jumps at every 10th level and each class', () => {
    let prev = 0;
    for (const l of levels(1000)) {
      const p = lad.rivalPower(l);
      expect(Number.isFinite(p)).toBe(true);
      expect(p).toBeGreaterThan(prev);
      prev = p;
    }
    expect(lad.rivalPower(101) / lad.rivalPower(100)).toBeGreaterThan(lad.rivalPower(100) / lad.rivalPower(99));
    expect(lad.rivalPower(10) / lad.rivalPower(9)).toBeGreaterThan(lad.rivalPower(9) / lad.rivalPower(8));
  });
});

describe.runIf(!L)('the rival ladder (waiting on E9’s rivalLadder engine)', () => {
  it.todo('guard 1: a trip’s gold per minute < a frontier raid’s at every frontier D1–D200, for every level ≤ matched + 10');
  it.todo('guard 2: Market Share ≤ +100% inclusive by level 1,000 (lead: exactly +100% is fine); only first clears of 10th levels pay, repeats never; a realistic 40 h player has +5–15% (LONG, 8 seeds)');
  it.todo('sim driver (lead ruling): a trip whenever an agent is free, Auto on, at best cleared level, or best + 1 if rivalPower ≤ agent power × 1.1; about 4 min of player time a trip at 4×');
  it.todo('guard 3: 8–15 h of play per classification; attempted level − matched level ≤ 10 at every point (LONG, 8 seeds)');
  it.todo('guard 4: Intel on hand after greedy spending stays ≤ about 2 trips’ Intel at 10/20/30/40 h (LONG, 8 seeds)');
  it.todo('rival power finite and climbing to level 1,000; ×1.15 at every 10th level, ×1.6 at each classification');
});
