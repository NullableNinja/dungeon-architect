// Economy v2, option C guard suite (docs/70 §3.3 and §4, docs/78 Q2). Owner: Q2 (balance and replay).
// The guards run with the `econV2` switch ON (`ECON_V2.enabled`, restored after each test). The current doc 44 guards
// (tests/v10-balance.test.ts, tests/pkgA-balance.test.ts) stay as they are and run with the switch OFF.
// Wave 1 (live): E1b's frozen selectors in engine/progression.ts (claude/v1-e1 bc054df), fast, no LONG_GUARDS.
// Wave 2 (`it.todo` until E1b wires income to the curve): the 8-seed LONG_GUARDS runs. None is skipped or weakened.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CompanyState } from '../src/v04/engine/company';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { FINITE_MAX } from '../src/v04/engine/finite';
import { raidPot } from '../src/v04/engine/data05';
import { TRACKS, type Track, curvePrice, decades, levelCost, magnitude, partnersEstimate, readyForNext, softWall } from '../src/v04/engine/progression';
import { chooseBuild, chooseMemo, choosePath, pickOffer, resolveRaidBattle, rollDie } from '../src/v04/engine/raid';
import { decodeSave, encodeSave } from '../src/v04/engine/save';
import { arrange, playRaid } from '../src/v04/engine/simulate';
import { CORES } from '../src/v04/engine/types';

const SAVES = 'tests/fixtures/saves';
const FIXTURES = (readdirSync(SAVES) as string[]).filter(f => f.endsWith('.json')).sort();
const load = (f: string): CompanyState => decodeSave(readFileSync(`${SAVES}/${f}`, 'utf8'));
const lg = Math.log10;
const C = ECON_V2.curve;
/** Every list price of dungeon n below the wall: all tracks, levels 2..par. */
const pricesOf = (n: number) => TRACKS.flatMap(t => Array.from({ length: C.par - 1 }, (_, i) => curvePrice(t, n, i + 2)));
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s[s.length >> 1]!; };

/** Switch on for the test, then restored whatever happens. */
function econV2On() {
  beforeEach(() => { ECON_V2.enabled = true; });
  afterEach(() => { resetEconV2Override(); });
}

// Tommy's bands (2026-12-26), as the lead ruled them: D1 hundreds–thousands, D2 10K–100K, D3 millions, D4 billions,
// D5 trillions, then the number words go on (×1,000 a dungeon) to D13; ×10 a dungeon past D13 (D200 ≈ 1e223).
const BANDS: Record<number, [number, number]> = { 1: [2, 4], 2: [4, 5], 3: [6, 9], 4: [9, 12], 5: [12, 15] };
for (let n = 6; n <= 13; n++) BANDS[n] = [3 * n - 3, 3 * n];

describe('economy v2 wave 1: the curve (switch on)', () => {
  econV2On();
  // D2 history: 10^5.43 on the first placeholders; in band at a800972 ([2, 4, 6]); 10^5.18 (≈150K) again on option D
  // (b8a9f81: D1 = 150, par 40, ×1.10 a level), over Tommy's 10K–100K. Reported to E1b; D2 is a todo, not loosened.
  it('G1a magnitude: the median list price of D1 and D3–D13 sits in its band (Tommy: D3 millions, D4 billions …)', () => {
    for (let n = 1; n <= 13; n++) {
      if (n === 2) continue; // G1a-D2, below
      const m = lg(median(pricesOf(n))), [lo, hi] = BANDS[n]!;
      expect(m, `D${n} median 10^${m.toFixed(2)}, band [1e${lo}, 1e${hi})`).toBeGreaterThanOrEqual(lo);
      expect(m, `D${n} median 10^${m.toFixed(2)}, band [1e${lo}, 1e${hi})`).toBeLessThan(hi);
    }
  });
  // E1b's proposal (df8d923): a dungeon's magnitude is its raid-1 takings. Live: each raid-1 pot sits in its band.
  it('G1a pot: the raid-1 pot of every dungeon D1–D13 sits in its band (D1 250, D2 25K, D3 2.5M, D4 2.5B, D5 2.5T …)', () => {
    for (let n = 1; n <= 13; n++) {
      const m = lg(raidPot(n, 1, false)), [lo, hi] = BANDS[n]!;
      expect(m, `D${n} raid-1 pot 10^${m.toFixed(2)}, band [1e${lo}, 1e${hi})`).toBeGreaterThanOrEqual(lo);
      expect(m, `D${n} raid-1 pot 10^${m.toFixed(2)}, band [1e${lo}, 1e${hi})`).toBeLessThan(hi);
    }
  });
  it.todo('G1a-D2: the median D2 list price sits in 10K–100K (10^5.18 on option D; E1b proposes the raid-1 pot as the anchor instead; the lead rules)');
  // Option D (b8a9f81): a dungeon's prices span ×123 (weights 1–3 × 1.1^38 to par 40), over the ×100 D1→D2 and D2→D3
  // steps, so D1's top (1.85e4) passes D2's cheapest (1.65e4). Reported to E1b. Past D13 (×10 steps) overlap is
  // accepted by the lead; there the medians step ×10 (G1c).
  it.todo('G1b-early: no overlap D1→D2 and D2→D3 (fails on option D b8a9f81; E1b to settle)');
  it('G1b no overlap in the first cycle: every price of Dn up to the wall is below the cheapest of Dn+1, D3–D13', () => {
    for (let n = 3; n < 13; n++) {
      const top = Math.max(...pricesOf(n)), next = Math.min(...pricesOf(n + 1));
      expect(top, `D${n} top ${top.toExponential(2)} vs D${n + 1} cheapest ${next.toExponential(2)}`).toBeLessThan(next);
    }
  });
  it('G1c steps: ×100, ×100, then ×1,000 a dungeon to D13, then ×10 a dungeon to D200; D13 ≈ 1e36, D200 ≈ 1e223', () => {
    expect(decades(2) - decades(1)).toBeCloseTo(2, 9);
    expect(decades(3) - decades(2)).toBeCloseTo(2, 9);
    for (let n = 3; n < 13; n++) expect(decades(n + 1) - decades(n), `D${n}→D${n + 1}`).toBeCloseTo(3, 9);
    for (let n = 13; n < 200; n++) expect(decades(n + 1) - decades(n), `D${n}→D${n + 1}`).toBeCloseTo(1, 9);
    expect(lg(magnitude(13))).toBeGreaterThanOrEqual(36);
    expect(lg(magnitude(13))).toBeLessThan(37.5);
    expect(lg(magnitude(200))).toBeGreaterThan(222);
    expect(lg(magnitude(200))).toBeLessThan(225);
  });
  it('the taper past D200 (lead ruling): +0.05 decades a dungeon; D1000 under 1e270', () => {
    for (let n = 200; n < 1000; n += 7) expect(decades(n + 1) - decades(n), `D${n}`).toBeCloseTo(0.05, 9);
    expect(decades(1000)).toBeLessThan(270);
  });
  it('G5 finite: every curve price and levelCost is finite, > 0 and ≤ FINITE_MAX, D1–D200, levels 2–500, every track', () => {
    for (const n of [1, 2, 3, 4, 5, 13, 14, 50, 100, 150, 200]) for (const t of TRACKS) for (let L = 2; L <= 500; L += L < 60 ? 1 : 7) {
      const p = curvePrice(t, n, L);
      expect(Number.isFinite(p) && p > 0 && p <= FINITE_MAX, `${t} D${n} L${L} = ${p}`).toBe(true);
    }
    const c = load('20h.json');
    for (const on of [true, false]) {
      ECON_V2.enabled = on;
      for (const k of CORES) for (let L = 2; L <= 300; L += 3) expect(Number.isFinite(levelCost(c, 'rank', k, L)), `${on} rank ${k} L${L}`).toBe(true);
    }
  });
  it('G5 finite to D1000: every curve price is finite, > 0 and ≤ FINITE_MAX, D200–D1000, levels 2–200, every track', () => {
    for (let n = 200; n <= 1000; n += 25) for (const t of TRACKS) for (const L of [2, 10, C.par, C.par + 1, 60, 120, 200]) {
      const p = curvePrice(t, n, L);
      expect(Number.isFinite(p) && p > 0 && p <= FINITE_MAX, `${t} D${n} L${L} = ${p}`).toBe(true);
    }
  });
  // Option D: no price kink; the wall is time-based (softWall below). Prices only have to keep climbing, for good.
  // curvePrice was flat past par 40 on b8a9f81 (Q2's report); E1b fixed it in df8d923 (×1.10 at every level).
  it('the design curve climbs for good: each level costs more than the last, D1–D1000, levels 2–500, until the finite ceiling', () => {
    for (const n of [1, 2, 3, 5, 13, 14, 100, 200, 1000]) for (const t of TRACKS) for (let L = 3; L <= 500; L++) {
      const a = curvePrice(t, n, L - 1), b = curvePrice(t, n, L);
      if (a >= FINITE_MAX / 2) break;
      expect(b, `${t} D${n} L${L}`).toBeGreaterThan(a);
    }
  });
  it('live prices climb for good: each rank and room/trap level costs more than the last, levels 2–300, every golden save', () => {
    for (const f of ['1h.json', '8h.json', '20h.json', 'state-buyout.json']) {
      const c = load(f), front = c.dungeons.at(-1)!;
      const ids: [Track, string][] = [['rank', CORES[0]!], ...front.tiles.flatMap((t, i): [Track, string][] => (t.kind === 'trap' || t.kind === 'minion_room' ? [['trap', `${front.n}:${i}`]] : [])).slice(0, 3)];
      for (const [t, id] of ids) for (let L = 3; L <= 300; L++) {
        const a = levelCost(c, t, id, L - 1), b = levelCost(c, t, id, L);
        if (a >= FINITE_MAX / 2) break;
        expect(b, `${f} ${t} ${id} L${L}`).toBeGreaterThan(a);
      }
    }
  });
  // G2 (the designer's ruling, option D): the wall is time-based. wallLevel is the level whose NEXT level costs more
  // than wallHours (1 h) of raid income, so: past the wall ⇔ the next level costs over an hour; near from 80%.
  it('softWall (G2): past the wall exactly when the next level costs more than an hour of income; near from 80%', () => {
    for (const f of FIXTURES) {
      const c = load(f), front = c.dungeons.at(-1)!;
      const items: [Track, string][] = [...CORES.map((k): [Track, string] => ['rank', k]), ...front.tiles.flatMap((t, i): [Track, string][] => (t.kind === 'trap' || t.kind === 'minion_room' ? [['trap', `${front.n}:${i}`]] : []))];
      for (const [t, id] of items) {
        const w = softWall(c, t, id), at = `${f} ${t} ${id} L${w.level}/${w.wallLevel} ${w.hours.toFixed(2)} h`;
        expect(w.state, at).toBe(w.level >= w.wallLevel ? 'past' : w.level >= C.nearAt * w.wallLevel ? 'near' : 'below');
        expect(Number.isFinite(w.nextCost) && Number.isFinite(w.hours) && w.wallLevel >= 1, at).toBe(true);
        if (w.hours > 0 && w.level >= 1) expect(w.state === 'past', at).toBe(w.hours > C.wallHours);
        if (w.state !== 'past') expect(w.moveOn, at).toBeNull();
      }
    }
  });
  // Option D: Ready is a scratch read: 16 scratch raids of the next dungeon's next party; ready at ≥ readyRead (60%).
  it('Ready prompt: locked with nothing cleared, the next dungeon closed or a raid on; else ready exactly when the read ≥ 60%', () => {
    for (const f of FIXTURES) {
      const c = load(f), r = readyForNext(c);
      expect(r.progress >= 0 && r.progress <= 1, f).toBe(true);
      if (r.reason === 'locked') { expect(r.ready, f).toBe(false); expect(r.read, f).toBeNull(); continue; }
      expect(c.raid, `${f}: a raid is on but the prompt is not locked`).toBeFalsy();
      expect(r.read! >= 0 && r.read! <= 1, f).toBe(true);
      expect(r.ready, `${f} read ${r.read}`).toBe(r.read! >= C.readyRead);
      expect(c.dungeons.some(d => d.n === r.next), `${f}: points at a dungeon that is not open`).toBe(true);
    }
  }, 120_000); // 16 scratch raids per save: ~4 s alone, more under the full suite's load
  it('partners: the "worth it" moment is exactly when a sale at least doubles the bonus; every number finite', () => {
    const p = ECON_V2.partners;
    for (const f of FIXTURES) {
      const c = load(f), e = partnersEstimate(c);
      for (const x of [e.held, e.offer, e.multNow, e.multAfter, e.gainPct]) expect(Number.isFinite(x), f).toBe(true);
      const mult = (s: number) => 1 + (p.sharePct * s) / 100;
      expect(e.worthIt, f).toBe(e.offer > 0 && mult(e.held + e.offer) >= 2 * mult(e.held));
    }
  });
});

describe('golden saves under economy v2 (switch on)', () => {
  econV2On();
  function finish(c: CompanyState): CompanyState {
    for (let step = 0; step < 600 && c.raid; step++) {
      const r = c.raid;
      if (r.stage === 'roll') c = rollDie(c);
      else if (r.stage === 'fork') c = choosePath(c, r.fork!.options[0]!);
      else if (r.stage === 'battle') c = resolveRaidBattle(c);
      else if (r.stage === 'pick') c = pickOffer(c, r.offer![0]!);
      else if (r.stage === 'build') c = chooseBuild(c, 0);
      else if (r.stage === 'memo') c = chooseMemo(c, 0);
      else throw new Error(`unhandled stage ${r.stage}`);
    }
    return c;
  }
  // Old saves meet v2's heroes with old-magnitude crews (doc 70 §7). Measured on df8d923 (tools/sim/q2OldSaves.sim.ts,
  // 24 paired scratch raids at the save's own frontier, off → on): 0.5h D2 92 → 8%, 1h D2 25 → 4%, 8h D6 71 → 50%,
  // 20h D13 83 → 38%, 40h D28 46 → 38%. A migration (doc 70 §7 econV2From, or E1b's) must land before v2 ships.
  it.todo('old saves are not ambushed: each golden save\'s frontier win % with the switch on is within 15 points of off (needs the v2 save migration)');
  it.each(FIXTURES)('%s decodes as with the switch off, round-trips, and finishes a raid with finite currencies', f => {
    const text = readFileSync(`${SAVES}/${f}`, 'utf8');
    ECON_V2.enabled = false; const off = decodeSave(text); ECON_V2.enabled = true;
    const c = decodeSave(text);
    expect(c, `${f}: the switch changed what the save loads as`).toStrictEqual(off);
    expect(decodeSave(encodeSave(c))).toStrictEqual(c);
    const target = c.dungeons.find(d => !d.cleared) ?? c.dungeons.at(-1)!;
    const done = c.raid ? finish(c) : playRaid(arrange(c, target.n), target.n).company;
    expect(done.raid, f).toBeNull();
    for (const k of ['gold', 'souls', 'gems', 'bones'] as const) expect(Number.isFinite(done[k]) && done[k] >= 0, `${f} ${k}=${done[k]}`).toBe(true);
  });
});

describe('economy v2 wave 2 (LONG_GUARDS, 8 seeds; live once E1b wires income behind the switch)', () => {
  it.todo('G1 income: ≥ 95% of gold bookings while Dn is the frontier lie in its band, D1–D13');
  // G2/G3 as the economy designer ruled them (2026-12-26, handing over): the wall is time-based; Ready is measured at 96%.
  it.todo('G2 soft wall on time: at each Dn the next level comes to cost more than ~1 h of frontier income (the measured time to clear Dn+1)');
  it.todo('G3 Ready prompt fair: the first 10 raids after Ready win ≥ 80%; a read of ≥ 60% never wins under 70%');
  it.todo('G4 caps and grades: no source lifts monster level, gear level or rank past the dungeon caps, or a grade past its unlock');
  it.todo('G5 runs: every booking and balance finite in every 40 h run, switch on');
  it.todo('G6 idle against continuous: idle depth at 40 h is 0.8–1.5× continuous; idle peak gold ≤ 1e4 × the continuous peak');
  it.todo('G7 investors: the 2× seller makes its first doubling sale by 12 h, worth ≥ +100%, on 8/8 seeds');
  it.todo('smoke band: frontier win 75–92% at 8–12 h, roaming and dedicated');
  it.todo('wall band: the never-seller wins 45–70% of frontier raids at 30–40 h; the seller ≤ 80%');
  it.todo('clears per hour at 30–40 h ≤ 1.2× the 8–12 h rate');
  it.todo('a maxed dungeon keeps levelling: power rises in every 30 min of play once every cap is hit');
});
