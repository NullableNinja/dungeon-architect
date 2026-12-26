// Economy v2, option C guard suite (docs/70 §3.3 and §4, docs/78 Q2). Owner: Q2 (balance and replay).
// The guards run with the `econV2` switch ON (`ECON_V2.enabled`, restored after each test). The current doc 44 guards
// (tests/v10-balance.test.ts, tests/pkgA-balance.test.ts) stay as they are and run with the switch OFF.
// Wave 1 (live): E1b's frozen selectors in engine/progression.ts (claude/v1-e1 bc054df), fast, no LONG_GUARDS.
// Wave 2 (`it.todo` until E1b wires income to the curve): the 8-seed LONG_GUARDS runs. None is skipped or weakened.
// @ts-ignore -- Node built-in test fixtures; the browser project has no Node type dependency.
import { readdirSync, readFileSync } from 'node:fs';
// @ts-ignore -- Node built-ins for the LONG_GUARDS grid; the browser project has no Node type dependency.
import { execFileSync } from 'node:child_process';
// @ts-ignore -- Node built-ins for the LONG_GUARDS grid; the browser project has no Node type dependency.
import { mkdtempSync } from 'node:fs';
// @ts-ignore -- Node built-ins for the LONG_GUARDS grid; the browser project has no Node type dependency.
import { tmpdir } from 'node:os';
// @ts-ignore -- Node built-ins for the LONG_GUARDS grid; the browser project has no Node type dependency.
import { env } from 'node:process';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Measure } from '../tools/sim/proposals/economy-v2/econv2';
import { TARGETS, guardReport, type GuardReport } from '../tools/sim/econV2Guards';
import { boardProbe, seedsFor } from '../tools/sim/boardProbe';
import type { CompanyState } from '../src/v04/engine/company';
import { ECON_V2, resetEconV2Override } from '../src/v04/engine/econV2';
import { setFeature } from '../src/v04/engine/features';
import { capAudit, capFor, setCaps } from '../src/v04/engine/caps';
import { monsterRarity } from '../src/v04/engine/recruit';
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
  // Lead ruling 2026-12-26: a dungeon's magnitude is anchored on its raid pot (G1a pot, above). The median of the design
  // curve's prices is a secondary read: D2's is 10^5.18 on option D (par 40, ×1.10 a level), so D2 is left out here.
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

describe('G4 control: the cap audit sees a breach', () => {
  // The in-play G4 guard (all clean) proves something only if the audit can fail. The 1 h golden save (D2) was played
  // without caps and holds 17 things over D2's caps; the 20 h save (D13, wide caps) audits clean, so a breach is planted.
  it('a save played without caps audits over them; a monster or rank lifted past a clean save\'s cap is flagged', () => {
    setCaps(true);
    try {
      expect(capAudit(load('1h.json'), monsterRarity).total).toBeGreaterThan(0);
      const c = load('20h.json');
      expect(capAudit(c, monsterRarity).total).toBe(0);
      const m = c.monsters[0]!;
      expect(capAudit({ ...c, monsters: [{ ...m, level: capFor(c, 'monsterLevel') + 1 }, ...c.monsters.slice(1)] }, monsterRarity).monsters).toEqual([m.uid]);
      expect(capAudit({ ...c, rank: capFor(c, 'rank') + 1 }, monsterRarity).rank).toBe(true);
    } finally { setCaps(null); }
  });
});

describe('the board still decides raids under economy v2 (lead 2026-12-26; owner E1b)', () => {
  // tools/sim/boardProbe.ts is a copy of tests/v08-board-bites.test.ts's probe; the two must not drift apart.
  it('the probe copy matches the probe in tests/v08-board-bites.test.ts', () => {
    const body = (text: string, name: string) => text.slice(text.indexOf(`function ${name}(`), text.indexOf('\n}\n', text.indexOf(`function ${name}(`)));
    const copy = body(readFileSync('tools/sim/boardProbe.ts', 'utf8'), 'boardProbe').replace('function boardProbe(', 'function probe(');
    expect(copy).toBe(body(readFileSync('tests/v08-board-bites.test.ts', 'utf8'), 'probe'));
  });
  // Measured (tools/sim/q2Board.sim.ts, 12 seeds, the 1 h and 3 h saves, random forks), off → on:
  //   E1b b85988d: tileShare 37.6% → 46.1% (+8.5), boardDmg 34.2% → 39.9% (+5.7), heal 12.1% → 11.2%; smart forks +11.8 → +4.2.
  //   With the coverFirst sim player (Q2 20261226-claude-v1-q2-024, E1b 4760fd29): tileShare 41.1% → 40.7% (−0.4),
  //   boardDmg 32.0% → 40.7% (+8.7), heal 11.0% → 12.4% (+1.4); smart forks +4.9 → +6.9.
  //   E1b 268555b2 (curve.levelGrowth ×1.13), coverFirst sim player: 12 seeds tileShare −4.3, boardDmg +2.6, heal +0.2,
  //   smart forks 4.9 → 4.9; 24 seeds tileShare −0.2, boardDmg +4.4, heal +0.4, smart forks 6.6 → 5.9. 12 seeds swing
  //   ±4 points (E1b), so the guard reads 24 (v08's 12 and 12 more).
  //   Ship gate #2 (features ad745e24, econV2 + currencyMerge on): tileShare +12.0, boardDmg +16.0, heal +1.2.
  // Lead ruling 2026-12-26: the intent is that the board still decides raids, so it must not lose weight. One-sided:
  // tileShare and boardDmg within [off − 5, off + 20] points (a board that matters more is fine); heal within ±5.
  // LONG_GUARDS (about 2 min).
  it.skipIf(!env.LONG_GUARDS)('the board does not lose weight under v2: tileShare and boardDmg within −5…+20 points of off, heal ±5 (24 seeds)', () => {
    const seeds = seedsFor(24), read = (on: boolean) => {
      ECON_V2.enabled = on;
      try {
        const ps = [1, 3].map(h => boardProbe(h, seeds, 'random')), m = (k: 'tileShare' | 'boardDmg' | 'boardHeal') => (ps[0]![k] + ps[1]![k]) / 2;
        return { tileShare: m('tileShare'), boardDmg: m('boardDmg'), boardHeal: m('boardHeal') };
      } finally { resetEconV2Override(); }
    };
    const off = read(false), on = read(true), j = JSON.stringify({ off, on });
    for (const k of ['tileShare', 'boardDmg'] as const) {
      expect((on[k] - off[k]) * 100, `${k}: ${j}`).toBeGreaterThanOrEqual(-5);
      expect((on[k] - off[k]) * 100, `${k}: ${j}`).toBeLessThanOrEqual(20);
    }
    expect(Math.abs(on.boardHeal - off.boardHeal) * 100, `boardHeal: ${j}`).toBeLessThanOrEqual(5);
  }, 1_800_000);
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
  // Old saves met v2's heroes with old-magnitude crews (tools/sim/q2OldSaves.sim.ts with the override forced, df8d923,
  // off → on: 0.5h D2 92 → 8%, 20h D13 83 → 38%). Lead ruling 2026-12-26: v2 is for new companies only (a per-save
  // `econ: 2` flag, E1b 3885dbb/37de071) and for companies after an Investor Buyout. So, on the REAL switch (no
  // override), no golden save is on v2, and each plays exactly as with the switch off.
  it.each(FIXTURES)('%s keeps today\'s game: with the real switch on, an unflagged save plays its next raid exactly as with it off', f => {
    const text = readFileSync(`${SAVES}/${f}`, 'utf8');
    const play = () => {
      const c = decodeSave(text);
      expect(ECON_V2.enabled, `${f}: an unflagged save is on economy v2`).toBe(false);
      const target = c.dungeons.find(d => !d.cleared) ?? c.dungeons.at(-1)!;
      const done = c.raid ? finish(c) : playRaid(arrange(c, target.n), target.n).company;
      return { done, encoded: encodeSave(c) };
    };
    resetEconV2Override();
    let on: ReturnType<typeof play>, off: ReturnType<typeof play>;
    try { setFeature('econV2', true); on = play(); } finally { setFeature('econV2', null); }
    off = play();
    expect(on.encoded, `${f}: re-encodes differently with the switch on`).toBe(off.encoded);
    expect(on.done, `${f}: the next raid plays differently with the switch on`).toStrictEqual(off.done);
  });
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

// Wave 2: E1b's per-dungeon measuring runs (tools/sim/proposals/economy-v2, variant v2: the switch on), 40 h, the realistic
// player: roaming, dedicated and the 2× seller on 8 seeds, the idle player on 4. run.sh runs them 4 at a time (~18 min);
// ECONV2_RUNS=dir reuses runs already written there (one JSON a run). One reducer (tools/sim/econV2Guards.ts) feeds the
// report and these guards. First green on E1b df8d923 (Q2 change 20261226-claude-v1-q2-013).
describe.skipIf(!env.LONG_GUARDS)('economy v2 wave 2 (LONG_GUARDS, switch on, 8 seeds, 40 h)', () => {
  let report: GuardReport;
  beforeAll(() => {
    const dir = env.ECONV2_RUNS ?? mkdtempSync(`${tmpdir()}/econv2-`);
    const run = (players: string, seeds?: string) => execFileSync('bash', ['tools/sim/proposals/economy-v2/run.sh'], {
      stdio: 'inherit', env: { ...env, VARIANTS: 'v2', PLAYERS: players, HOURS: '40', OUT: dir, ...(seeds ? { SEEDS: seeds } : {}) },
    });
    run('roaming dedicated roaming-seller2x');
    run('roaming-idle', 'pace-a pace-b pace-c pace-d');
    const runs: Measure[] = (readdirSync(dir) as string[]).filter(f => f.startsWith('v2__') && f.endsWith('.json')).map(f => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
    expect(runs.length, `runs in ${dir}`).toBe(28);
    ECON_V2.enabled = true;
    try { report = guardReport('v2', runs, ECON_V2.partners.sharePct); } finally { resetEconV2Override(); }
  }, 7_200_000);
  const T = TARGETS, j = () => JSON.stringify(report, null, 1);
  it('smoke band: frontier win 75–92% at 8–12 h, roaming and dedicated', () => {
    for (const x of [report.smoke.roaming, report.smoke.dedicated]) { expect(x, j()).toBeGreaterThanOrEqual(T.smoke[0]); expect(x, j()).toBeLessThanOrEqual(T.smoke[1]); }
  });
  it('wall band: the never-seller wins 45–70% of frontier raids at 30–40 h; the 2× seller ≤ 80%', () => {
    for (const x of [report.wall.roaming, report.wall.dedicated]) { expect(x, j()).toBeGreaterThanOrEqual(T.wall[0]); expect(x, j()).toBeLessThanOrEqual(T.wall[1]); }
    expect(report.wall.seller, j()).toBeLessThanOrEqual(T.sellerWallMax);
  });
  it('clears per hour at 30–40 h ≤ 1.2× the 8–12 h rate', () => { expect(report.pace.ratio, j()).toBeLessThanOrEqual(T.paceMax); });
  it('G1 income: a raid in each of D1–D13 pays within that dungeon\'s band (median of seeds)', () => {
    expect(report.income.rows.length, j()).toBe(13);
    for (const r of report.income.rows) expect(r.inBand, `D${r.n} 10^${r.log10} vs ${JSON.stringify(r.band)}`).toBe(true);
  });
  it('G5 runs: every booking and balance finite in every run', () => { expect(report.finite.runs).toBe(28); expect(report.finite.pass, j()).toBe(true); });
  it('G6 idle against continuous: depth 0.8–1.5×; peak gold at most 4 decades over continuous, in magnitudes of the dungeon reached', () => {
    const i = report.idle!;
    expect(i.ratio, j()).toBeGreaterThanOrEqual(T.idleDepth[0]); expect(i.ratio, j()).toBeLessThanOrEqual(T.idleDepth[1]);
    expect(i.overMagIdle - i.overMagCont, j()).toBeLessThanOrEqual(Math.log10(T.idlePeakTimes));
  });
  it('G7 investors: the 2× seller makes its first doubling sale by 12 h, worth ≥ +100%, on 8/8 seeds', () => {
    expect(report.firstSale!.perSeed.length).toBe(8);
    for (const s of report.firstSale!.perSeed) { expect(s.h, j()).not.toBeNull(); expect(s.h!, j()).toBeLessThanOrEqual(T.firstSaleH); expect(s.gainPct!, j()).toBeGreaterThanOrEqual(T.firstSaleGainPct); }
  });
});

describe('economy v2 wave 2, still to come', () => {
  // G2 measured in play (tools/sim/econV2Play.ts, df8d923, 8 seeds, 40 h): no frontier ever had over 29% of its items
  // past the wall before it was cleared, and none from D15 on: the player moves on before the wall shows. Lead/designer.
  it.todo('G2 wall on time in play: the soft wall shows at the frontier before each Dn is cleared (not reached on df8d923; lead and designer to rule)');
  // G3 is live in tests/econv2-play-guard.test.ts (LONG_GUARDS).
  // Doc 44's Package B guard, kept under v2 (doc 70 §4 re-rules only its gold cap). Measured with the switch on,
  // dedicatedStudy, 4 seeds, 20 h, df8d923: longest starved stretch 155–435 min (guard ≤ 90), desks at 8 h 89.2–100%
  // (guard ≥ 90). With currencyMerge also on: 183–324 min. Reported to E1b and the lead.
  it.todo('Package B under v2: the dedicated player is never gold-starved over 90 min and fills ≥ 90% of its desks at 8 h and 20 h (fails on df8d923)');
  // With econV2 + currencyMerge both on (E9 b429fa4 merged), the 8–12 h band reads roaming 93.8%, dedicated 87.6%: the
  // merge's +2 points take roaming over the smoke cap (92). v2 alone: 91.6 / 84.6. Reported to the lead.
  it.todo('smoke band with currencyMerge on too: frontier win 75–92% at 8–12 h (roaming 93.8% on df8d923 + E9 b429fa4)');
  // G4 is live in tests/econv2-caps-guard-{a,b,c,d}.test.ts (LONG_GUARDS, E8's capAudit after every raid), with the
  // lead's "way up shown when blocked by rank". Rank catch-up, pace-a 40 h on e192a5a, hours from the cap rising to rank
  // reaching it: ranks 3–8 0.02–0.9 h; ranks 9–12 2.5–5.7 h (roaming and dedicated), ≤ 2.6 h (seller). Lead ruled: ≤ 2 h
  // for every rank, roaming and dedicated; E1b flattens training for rank ≥ 9. Live when it lands.
  // On f11e447 (training past rank 8 at D(r+5)), pace-a/b × roaming/dedicated: r3–r8 ≤ 0.4 h, r10 1.1–1.9 h, r11
  // 0.6–1.0 h, r12 ≤ 0.12 h, but r9 3.0–3.6 h on all four. Reported to E1b.
  it.todo('rank reachable: rank reaches each new cap within 2 h of play, every rank, roaming and dedicated (r9 3.0–3.6 h on f11e447)');
  it.todo('a maxed dungeon keeps levelling: power rises in every 30 min of play once every cap is hit');
});
