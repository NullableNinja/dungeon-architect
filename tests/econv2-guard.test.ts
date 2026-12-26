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
import { upgradeCost } from '../src/v04/engine/data05';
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
  // D2 was 10^5.43 on the first placeholders ([2.5, 4.5, 6.5]); E1b moved the decades to [2, 4, 6] (a800972, Q2's report).
  it('G1a magnitude: the median list price of every dungeon D1–D13 sits in its band (Tommy: D2 10K–100K, D3 millions …)', () => {
    for (let n = 1; n <= 13; n++) {
      const m = lg(median(pricesOf(n))), [lo, hi] = BANDS[n]!;
      expect(m, `D${n} median 10^${m.toFixed(2)}, band [1e${lo}, 1e${hi})`).toBeGreaterThanOrEqual(lo);
      expect(m, `D${n} median 10^${m.toFixed(2)}, band [1e${lo}, 1e${hi})`).toBeLessThan(hi);
    }
  });
  it('G1b no overlap in the first cycle: every price of Dn up to the wall is below the cheapest of Dn+1, D1–D13', () => {
    for (let n = 1; n < 13; n++) {
      const top = Math.max(...pricesOf(n)), next = Math.min(...pricesOf(n + 1));
      expect(top, `D${n} top ${top.toExponential(2)} vs D${n + 1} cheapest ${next.toExponential(2)}`).toBeLessThan(next);
    }
  });
  it('G1c steps: ×100, ×100, then ×1,000 a dungeon to D13, then ×10 a dungeon; D13 ≈ 1e36, D200 ≈ 1e223', () => {
    expect(decades(2) - decades(1)).toBe(2);
    expect(decades(3) - decades(2)).toBe(2);
    for (let n = 3; n < 13; n++) expect(decades(n + 1) - decades(n), `D${n}→D${n + 1}`).toBe(3);
    for (let n = 13; n < 200; n++) expect(decades(n + 1) - decades(n), `D${n}→D${n + 1}`).toBe(1);
    expect(lg(magnitude(13))).toBeGreaterThanOrEqual(36);
    expect(lg(magnitude(13))).toBeLessThan(37.5);
    expect(lg(magnitude(200))).toBeGreaterThan(222);
    expect(lg(magnitude(200))).toBeLessThan(225);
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
  // Measured on the placeholders: the next dungeon's level-2 price is passed 3 levels past par in D1–D2 (×100 steps),
  // 8 in D3–D12 (×1,000), at once from D13 (×10). The guard: always within 10.
  // Lead ruling 2026-12-26: past D200 the curve tapers to +0.05 decades a dungeon; finiteness is guarded to D1000.
  it('G5 finite to D1000: every curve price is finite, > 0 and ≤ FINITE_MAX, D200–D1000, levels 2–200, every track', () => {
    for (let n = 200; n <= 1000; n += 25) for (const t of TRACKS) for (const L of [2, 10, C.par, C.par + 1, 60, 120, 200]) {
      const p = curvePrice(t, n, L);
      expect(Number.isFinite(p) && p > 0 && p <= FINITE_MAX, `${t} D${n} L${L} = ${p}`).toBe(true);
    }
  });
  it.todo('the taper past D200 (lead ruling): decades(n + 1) − decades(n) = 0.05 for n ≥ 200, so D1000 prices still rise (E1b to land)');
  it('soft wall: gentle to par, then ≥ ×1.5 a level (never capped), and the next dungeon is the better buy within 10 levels of par', () => {
    for (let n = 1; n <= 13; n++) for (const t of TRACKS) {
      for (let L = 3; L <= C.par; L++) expect(curvePrice(t, n, L) / curvePrice(t, n, L - 1), `${t} D${n} L${L}`).toBeLessThan(1.5);
      for (let L = C.par + 1; L <= C.par + 120; L++) expect(curvePrice(t, n, L) / curvePrice(t, n, L - 1), `${t} D${n} L${L}`).toBeGreaterThanOrEqual(1.5);
      const firstNext = curvePrice(t, n + 1, 2);
      const turn = Array.from({ length: 11 }, (_, i) => C.par + i).find(L => curvePrice(t, n, L + 1) >= firstNext);
      expect(turn, `${t} D${n}: past par the next level never reaches D${n + 1}'s first price within 10 levels`).toBeDefined();
    }
  });
  // E1b d9cc2a2: with the switch on the wall level is computed: the first level whose next price reaches a fresh start
  // one dungeon on (level 2 there). So past the wall ⇔ the next level here costs at least that fresh start.
  it('softWall: past the wall exactly when the next level costs at least a fresh start one dungeon on; near from 80%', () => {
    for (const f of FIXTURES) {
      const c = load(f), front = c.dungeons.at(-1)!;
      const items: [Track, string][] = [...CORES.map((k): [Track, string] => ['rank', k]), ...front.tiles.flatMap((t, i): [Track, string][] => (t.kind === 'trap' || t.kind === 'minion_room' ? [['trap', `${front.n}:${i}`]] : []))];
      for (const [t, id] of items) {
        const w = softWall(c, t, id);
        expect(w.state, `${f} ${t} ${id} L${w.level}/${w.wallLevel}`).toBe(w.level >= w.wallLevel ? 'past' : w.level >= C.nearAt * w.wallLevel ? 'near' : 'below');
        expect(Number.isFinite(w.nextCost) && Number.isFinite(w.vsNextDungeon) && w.wallLevel >= 2, f).toBe(true);
        if (w.vsNextDungeon > 0 && w.wallLevel > 2 && w.level >= 1) expect(w.state === 'past', `${f} ${t} ${id} L${w.level}/${w.wallLevel} vs ${w.vsNextDungeon}`).toBe(w.vsNextDungeon >= 1);
        if (w.state !== 'past') expect(w.moveOn, f).toBeNull();
      }
    }
  });
  it('Ready prompt: locked until the frontier clears; ready iff enough of it is at the wall or the gold buys well into the next', () => {
    for (const f of FIXTURES) {
      const c = load(f), r = readyForNext(c), front = c.dungeons.at(-1)!;
      expect(r.progress >= 0 && r.progress <= 1, f).toBe(true);
      if (!front.cleared) { expect(r.reason, f).toBe('locked'); expect(r.ready, f).toBe(false); continue; }
      const rich = c.gold >= C.goldTimes * upgradeCost('minion_room', 1, front.n + 1);
      const share = r.counted ? r.atWall / r.counted : 0;
      expect(r.ready, f).toBe(share >= C.readyShare || rich);
      expect(r.next, f).toBe(front.n + 1);
    }
  });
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
  it.todo('G5 runs: every booking and balance finite in every 40 h run, switch on (D1000 held until the lead picks a taper past D200; 1e300 is reached near D277)');
  it.todo('G6 idle against continuous: idle depth at 40 h is 0.8–1.5× continuous; idle peak gold ≤ 1e4 × the continuous peak');
  it.todo('G7 investors: the 2× seller makes its first doubling sale by 12 h, worth ≥ +100%, on 8/8 seeds');
  it.todo('smoke band: frontier win 75–92% at 8–12 h, roaming and dedicated');
  it.todo('wall band: the never-seller wins 45–70% of frontier raids at 30–40 h; the seller ≤ 80%');
  it.todo('clears per hour at 30–40 h ≤ 1.2× the 8–12 h rate');
  it.todo('a maxed dungeon keeps levelling: power rises in every 30 min of play once every cap is hit');
});
