// Q2 (M7, docs/103 L-14): the region pacing guards, on the catalog in ENTERPRISE.regions and the same active player as
// economy.test.ts, once for each DA-054 path (absorb every deed, or keep every brand). The study behind the numbers:
// regions.study.test.ts (Q2_REGIONS=1), arm G.
import { describe, expect, it } from 'vitest';
import { ENTERPRISE, acquireQuote, acquireRival, advance, freshEnterprise, overtake, settleAway, type EnterpriseState } from './economy';
import { ACTIVE, playLoops, type LoopResult } from './player';


const RUNS = 16;
const play = (acquire: 'absorb' | 'brand') => playLoops(RUNS, { ...ACTIVE, acquire }, { checkEvery: 60, maxSeconds: 4 * 3600, rule: 'double' });
/** When each event first happened: [run (1-based), hours of active play since the start]. */
function first(loops: LoopResult[], prefix: string): [number, number] | null {
  let cum = 0;
  for (let i = 0; i < loops.length; i++) {
    const hits = Object.entries(loops[i]!.events).filter(([e]) => e.startsWith(prefix)).map(([, t]) => t);
    if (hits.length) return [i + 1, (cum + Math.min(...hits)) / 3600];
    cum += loops[i]!.paysAt ?? 0;
  }
  return null;
}
describe('M7 regions: pacing on each DA-054 path (active player, restart when the offer doubles profits)', () => {
  const paths = { absorb: play('absorb'), brand: play('brand') };
  for (const [path, loops] of Object.entries(paths)) {
    it(`${path}: ${RUNS} runs with no stall; runs 1–8 at 20–90 min, each at most 10% longer than the one before; runs 9–16 at 18–40 min (L-17)`, () => {
      expect(loops).toHaveLength(RUNS);
      const mins = loops.map(l => (l.paysAt ?? Infinity) / 60);
      mins.forEach((m, i) => {
        expect(m, `run ${i + 1}`).toBeGreaterThanOrEqual(i < 8 ? 20 : 18);
        expect(m, `run ${i + 1}`).toBeLessThanOrEqual(i < 8 ? 90 : 40);
        if (i > 0 && i < 8) expect(m, `run ${i + 1}`).toBeLessThanOrEqual(1.1 * mins[i - 1]!);
      });
    });
    it(`${path}: the first rival is overtaken in run 2–3 (1.5–2.5 h), the first deed signed in run 4–6 (3.5–5.5 h)`, () => {
      const o = first(loops, 'overtake:'), a = first(loops, 'acquire:');
      expect(o).not.toBeNull(); expect(a).not.toBeNull();
      expect(o![0]).toBeGreaterThanOrEqual(2); expect(o![0]).toBeLessThanOrEqual(3);
      expect(o![1]).toBeGreaterThanOrEqual(1.5); expect(o![1]).toBeLessThanOrEqual(2.5);
      expect(a![0]).toBeGreaterThanOrEqual(4); expect(a![0]).toBeLessThanOrEqual(6);
      expect(a![1]).toBeGreaterThanOrEqual(3.5); expect(a![1]).toBeLessThanOrEqual(5.5);
    });
  }
  it('margins (report): the closest any run comes to each limit, so a change that gets near one shows before it fails', () => {
    const lines: string[] = [];
    for (const [path, loops] of Object.entries(paths)) {
      const m = loops.map(l => (l.paysAt ?? Infinity) / 60);
      const floor = Math.min(...m.map((x, i) => x - (i < 8 ? 20 : 18)));
      const cap8 = Math.min(...m.slice(0, 8).map(x => 90 - x)), cap16 = Math.min(...m.slice(8).map(x => 40 - x));
      const slack = Math.min(...m.slice(1, 8).map((x, i) => 1.1 * m[i]! - x));
      lines.push(`${path}: to the floor (20 min for runs 1–8, 18 for 9–16) ${floor.toFixed(0)} min; to the 40-min cap (runs 9–16) ${cap16.toFixed(0)} min; to the 90-min cap ${cap8.toFixed(0)} min; to the 10% slack (runs 2–8) ${slack.toFixed(1)} min`);
      expect(Math.min(cap8, slack), path).toBeGreaterThanOrEqual(0);
      expect(cap16, `${path}: margin to the 40-min cap`).toBeGreaterThanOrEqual(2);
      // The lead (2027-01-02): at least 2 min of margin to the floor on both paths.
      expect(floor, `${path}: margin to the floor`).toBeGreaterThanOrEqual(2);
    }
    console.log(`M7 pacing margins (offerScale ${ENTERPRISE.offerScale}):\n  ${lines.join('\n  ')}`);
  });
  it('DA-054 (docs/103 L-16): absorb leads, and the brand\'s lasting share passes it 1.5–4 h after the first deed', () => {
    // In a prestige loop, lifetime Revenue follows whoever restarts sooner, so the two paths are compared by the bonus each
    // choice has paid, in percentage-point-hours: absorb a% over its boosted runs, brand b% for every hour since signing.
    const loops = paths.absorb, r = ENTERPRISE.regions[0]!;
    let cum = 0, runIx = -1, deed = 0;
    loops.forEach((l, i) => { const t = l.events[`acquire:${r.id}`]; if (t !== undefined && runIx < 0) { runIx = i; deed = cum + t; } cum += l.paysAt ?? 0; });
    expect(runIx).toBeGreaterThanOrEqual(0);
    const boostEnd = loops.slice(0, runIx + r.absorbRuns).reduce((s, l) => s + (l.paysAt ?? 0), 0);
    const absorbPointHours = (r.absorbPct * (boostEnd - deed)) / 3600;
    const crossHours = absorbPointHours / r.brandPct;
    expect(r.absorbPct).toBeGreaterThan(r.brandPct);
    expect(crossHours).toBeGreaterThanOrEqual(1.5);
    expect(crossHours).toBeLessThanOrEqual(4);
  });
  it('the quote: absorb adds more Revenue per second at signing than the brand (the doc\'s 30 : 40 ratio)', () => {
    const r = ENTERPRISE.regions[0]!;
    let s: EnterpriseState = { ...freshEnterprise(), cash: r.acquirePrice, regions: { open: [r.id], acquired: [] } };
    s = { ...s, ops: { ...s.ops, biz2: { ...s.ops.biz2!, level: 10, auto: true, running: true } } };
    const q = acquireQuote(s, r.id)!;
    expect(q.absorb.gain).toBeGreaterThan(q.brand.gain);
    expect(q.brand.paybackMin / q.absorb.paybackMin).toBeGreaterThan(1.2);
    expect(acquireQuote({ ...s, regions: { open: [], acquired: [] } }, r.id)).toBeNull();
  });
});

describe('M7 regions: rules', () => {
  const r = ENTERPRISE.regions[0]!;
  const rich = (): EnterpriseState => {
    const s = freshEnterprise();
    return { ...s, cash: 10 * r.acquirePrice, ops: { ...s.ops, biz6: { level: 100, auto: true, running: true, progress: 0 } } };
  };
  it('away time never opens a region or signs a deed (the engine overtakes at settle; deeds need the player\'s confirm)', () => {
    const s = rich(), away = settleAway(s, 8 * 3600).state;
    expect(away.regions).toBeUndefined();
    const open = overtake(s);
    expect(open.regions?.open).toContain(r.id);
    expect(settleAway(open, 8 * 3600).state.regions?.acquired).toEqual([]);
  });
  it('a restart keeps what was won (open regions, deeds and the choice) and resets what was bought', () => {
    const open = overtake(rich());
    const a = acquireRival(open, r.id, 'brand');
    expect(a.ok).toBe(true);
    if (!a.ok) return;
    const grown = advance(a.state, 600).state;
    const next = freshEnterprise({ investors: 1, restarts: 1, lifetime: grown.lifetime, totalSeconds: grown.totalSeconds, regions: grown.regions });
    expect(next.regions?.open).toContain(r.id);
    expect(next.regions?.kept?.[r.id]).toBe('brand');
    for (const b of r.businesses) expect(next.ops[b.id]).toEqual({ level: 0, auto: false, running: false, progress: 0 });
    expect(next.ops.biz1!.level).toBe(1);
    expect(next.ops.biz6!.level).toBe(0);
  });
  it('refusals: not overtaken, already acquired, or short of Revenue; the state is unchanged', () => {
    const s = rich();
    expect(acquireRival(s, r.id)).toEqual({ ok: false, reason: 'Overtake this rival first.' });
    const open = overtake(s);
    const done = acquireRival(open, r.id, 'absorb');
    expect(done.ok && acquireRival(done.state, r.id)).toEqual({ ok: false, reason: 'Already acquired.' });
    expect(acquireRival({ ...open, cash: 0 }, r.id).ok).toBe(false);
  });
});
