// v1.0 Q2: guards on S3's recruit tiers and free trial shifts (Tommy's Mixer model, doc 43; behind `recruitTiers`, on in
// preview, off live). Asked by S3 at the lead's request (2026-12-27): turnover stays healthy, and merge fuel doesn't
// break the legendary-by-merge pace. Bands signed off by the lead (2026-12-27; Tommy wants "high volume, loads of
// turnover" at the bottom), the realistic 40 h player (marcus `drive`, tools/sim/recruitTiersStudy.ts), 8 seeds, the
// switch on against off on the same seeds (medians of the per-seed ratios):
//  - hires per active hour 1.0–3.5× off (re-ruled from 2.5×, 2026-12-27); monsters consumed by merges per hour ≥ 1.0× off;
//  - frontier desks filled at 8 h and at the end ≥ off − 5 points;
//  - the first merge-made legendary at 0.75–1.5× off's hour; merge-made legendaries at 40 h ≤ 1.5× off;
//  - free trials: a player cycling 3 trials every raid (never keeping) is at most 5% deeper at 40 h than one who never
//    starts a trial (lead; backstop: a sent-home trial leaves the board, then TRIAL_MAX 3 → 2).
// S3's modules and Q2's study are loaded lazily, so this file collects before they land in v1-build.
import { describe, expect, it } from 'vitest';

interface Run {
  hiresPerH: number; mergesPerH: number; desks8: number; desksEnd: number; firstMergeLegendaryH: number | null;
  mergeLegendaries: number; deepest: number; soulBlocks: number; trialsStarted: number; trialsKept: number;
}
interface Study { tierStudy(seed: string, player: 'off' | 'on' | 'cycler' | 'notrial', hours?: number): Run }
const tiers = Object.values(import.meta.glob('../src/v04/engine/recruitTiers.ts', { eager: true }))[0] as { hireTier?: unknown } | undefined;
const trials = Object.values(import.meta.glob('../src/v04/engine/trials.ts', { eager: true }))[0] as { startTrial?: unknown } | undefined;
const ready = !!(tiers?.hireTier && trials?.startTrial);
const load = Object.values(import.meta.glob('../tools/sim/recruitTiersStudy.ts'))[0];
const S: Study | null = ready && load ? await load() as Study : null;
const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const SEEDS = Array.from({ length: 8 }, (_, i) => `q2-tiers-${i + 1}`);
const median = (xs: number[]) => { const v = [...xs].sort((a, b) => a - b); return (v[(v.length - 1) >> 1]! + v[v.length >> 1]!) / 2; };

describe.runIf(S && env.LONG_GUARDS)('recruit tiers in play (LONG_GUARDS: realistic player, 8 seeds × 40 h, on vs off)', () => {
  const cache = new Map<string, Run>();
  const run = (seed: string, p: 'off' | 'on' | 'cycler' | 'notrial') => { const k = `${p}:${seed}`; let r = cache.get(k); if (!r) { r = S!.tierStudy(seed, p); cache.set(k, r); } return r; };
  const ratio = (f: (r: Run) => number, a: 'on' | 'cycler' = 'on', b: 'off' | 'notrial' = 'off') => median(SEEDS.map(s => f(run(s, a)) / Math.max(1e-9, f(run(s, b)))));
  // Lead, 2026-12-27 (re-ruled from 2.5×): Tommy asked for high volume and turnover at the bottom; the merge, legendary
  // and depth guards show it doesn't leak into power.
  it('turnover: hires per active hour 1.0–3.5× off', () => {
    const r = ratio(x => x.hiresPerH);
    expect(r).toBeGreaterThanOrEqual(1.0);
    expect(r).toBeLessThanOrEqual(3.5);
  }, 3_600_000);
  it('turnover: monsters consumed by merges per hour ≥ 1.0× off', () => {
    expect(ratio(x => x.mergesPerH)).toBeGreaterThanOrEqual(1.0);
  }, 3_600_000);
  // The per-seed desk read is noisy with tiers off too (0.84–1.0); like the other guards this compares the median of the
  // per-seed differences (Q2, 2026-12-27).
  it('turnover: frontier desks filled at 8 h and at the end ≥ off − 5 points (median of the per-seed differences)', () => {
    expect(median(SEEDS.map(s => run(s, 'on').desks8 - run(s, 'off').desks8))).toBeGreaterThanOrEqual(-0.05);
    expect(median(SEEDS.map(s => run(s, 'on').desksEnd - run(s, 'off').desksEnd))).toBeGreaterThanOrEqual(-0.05);
  }, 3_600_000);
  it('merge pace: the first merge-made legendary at 0.75–1.5× off’s median hour; merge-made legendaries at 40 h ≤ 1.5× off', () => {
    const hour = (p: 'on' | 'off') => median(SEEDS.map(s => run(s, p).firstMergeLegendaryH ?? 40)); // none by 40 h counts as 40 h
    const r = hour('on') / hour('off');
    expect(r).toBeGreaterThanOrEqual(0.75);
    expect(r).toBeLessThanOrEqual(1.5);
    expect(median(SEEDS.map(s => run(s, 'on').mergeLegendaries))).toBeLessThanOrEqual(1.5 * Math.max(1, median(SEEDS.map(s => run(s, 'off').mergeLegendaries))));
  }, 3_600_000);
  it('free trials: cycling trials every raid (never keeping) is at most 5% deeper at 40 h than never starting one', () => {
    expect(ratio(x => x.deepest, 'cycler', 'notrial')).toBeLessThanOrEqual(1.05);
  }, 3_600_000);
});

describe.runIf(!S)('recruit tiers (waiting on S3’s recruitTiers and trials in v1-build)', () => {
  it.todo('turnover: hires per active hour 1.0–3.5× off; merges per hour ≥ 1.0× off; frontier desks ≥ off − 5 points');
  it.todo('merge pace: the first merge-made legendary at 0.75–1.5× off; merge-made legendaries at 40 h ≤ 1.5× off');
  it.todo('free trials: cycling trials (never keeping) ≤ 5% deeper at 40 h than never starting one');
});
describe('recruit tiers: still to build', () => {
  it.todo('turnover: the longest want-to-hire-cannot-pay stretch with tiers ≤ 1.25× off (needs the stretch measure in the study)');
  it.todo('formula: every for-sale tier is priced ≥ today’s common hire × its gold multiplier; legendary, mythic and absurd are never for sale');
});
