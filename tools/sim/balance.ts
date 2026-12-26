/**
 * v0.10 balance pass (docs/44_BALANCE_PASS.md): the success metrics of docs/41 §4 "v0.10", measured on the realistic
 * simulator (`REAL_PLAYER`: the rollout respected, Directors seated; R-078). Nothing here changes an engine rule; every
 * number comes from the engine through the simulator. Runner: tools/sim/balance.sim.ts (skipped unless BALANCE_STUDY=1).
 *
 * Probes use paired frontier raids, as Marcus's M-03: the same arranged company and raid counter, so every variant meets
 * the same parties and dice. One raid in 24 is 4.2 points; read anything under ~10 points per seed as noise.
 */
import type { CompanyState } from '../../src/v04/engine/company';
import { dungeonOf, newDungeon, stationedIn } from '../../src/v04/engine/dungeon';
import { deskCount } from '../../src/v04/engine/staffing';
import { autoRemodel } from '../../src/v04/engine/remodel';
import { goldFind, startRaid } from '../../src/v04/engine/raid';
import { REAL_PLAYER, arrange, playRaid, simulatePacing, type SimOptions } from '../../src/v04/engine/simulate';
import { drive, POLICIES, type DriverResult } from './marcus';
import type { BattleResult } from '../../src/v04/engine/battle';
import { EFFECT_MS, beatDelay, groupBeats } from '../../src/v04/ui/beats'; // v1.0 readiness #4: the battle screen's own playback timing
import { VARIANTS, playVariant } from './battleControls';

export const frontierOf = (c: CompanyState) => (c.dungeons.filter(d => !d.cleared).at(-1) ?? c.dungeons.at(-1)!).n;
const r1 = (x: number) => Math.round(x * 10) / 10;
const median = (xs: number[]) => { const v = [...xs].filter(Number.isFinite).sort((a, b) => a - b); if (!v.length) return NaN; const m = Math.floor(v.length / 2); return v.length % 2 ? v[m]! : (v[m - 1]! + v[m]!) / 2; };
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

/** Win % over `raids` paired frontier raids, with an optional tweak applied after arranging. */
export function trial(c0: CompanyState, raids: number, n = frontierOf(c0), tweak?: (c: CompanyState) => CompanyState): number {
  let wins = 0;
  for (let k = 0; k < raids; k++) {
    let c: CompanyState = { ...c0, raid: null, lastOutcome: null, counters: { ...c0.counters, raids: c0.counters.raids + k } };
    c = arrange(c, n);
    if (tweak) c = tweak(c);
    wins += playRaid(c, n).won ? 1 : 0;
  }
  return r1((100 * wins) / raids);
}
/**
 * The company partway into dungeon n, as Marcus's age-based snapshots were: played to the clear of n − 1, then on in
 * 15-minute steps until it has `wins` wins at n (or `maxSteps` steps). `null` when n − 1 is never cleared in `hours`.
 */
export function midFrontier(seed: string, n: number, sim: SimOptions = REAL_PLAYER, wins = 3, hours = 80, maxSteps = 60): CompanyState | null {
  const r = simulatePacing(seed, hours, { ...sim, stopAtClear: n - 1 });
  if (r.clearHours[n - 1] === undefined) return null;
  let c = r.company;
  for (let k = 0; k < maxSteps && !dungeonOf(c, n).cleared && dungeonOf(c, n).raidsWon < wins; k++) c = simulatePacing(seed, 0.25, { ...sim, start: c, stopAtClear: n }).company;
  return dungeonOf(c, n).cleared ? null : c;
}
/** Crew stats ×2 (shares +50: +100% monster stats; also gold and XP, which a single raid's result ignores). */
export const crewX2 = (c: CompanyState): CompanyState => ({ ...c, shares: (c.shares ?? 0) + 50 });
/** Marcus's other M-03 column: every monster's level halved (the crew's growth taken away, the board left as it is). */
export const crewHalf = (c: CompanyState): CompanyState => ({ ...c, monsters: c.monsters.map(m => ({ ...m, level: Math.max(1, Math.floor(m.level / 2)) })) });

export interface QuickOptions { seeds: string[]; raids: number; sim: SimOptions; d1Seeds: string[] }
export const QUICK_DEFAULT: QuickOptions = {
  seeds: ['pace-a', 'pace-b', 'pace-c', 'pace-d'], raids: 24, sim: REAL_PLAYER,
  d1Seeds: ['exp-a', 'exp-b', 'exp-c', 'exp-d', 'exp-e', 'pace-a', 'pace-b', 'pace-c', 'pace-d', 'pace-e'],
};
export interface QuickResult {
  d1Minutes: number[]; d1Median: number;
  /** Frontier D8 and D19 (the company at its D7 / D18 clear): base and crew ×2 win %, per seed and mean. */
  crew: Record<'d8' | 'd19', { base: number[]; x2: number[]; half: number[]; moveMean: number; halfMean: number }>;
  /** The 12 h company's frontier win % (per seed, mean) and its frontier. */
  win12: { win: number[]; frontier: number[]; mean: number };
  /** Marcus's M-03 by age (the 12 h and 20 h companies at their own frontier): base and crew ×2 win %. */
  age: Record<'h12' | 'h20', { frontier: number[]; base: number[]; x2: number[]; moveMean: number }>;
  /** Gold find (%) on the 20 h company at its frontier. */
  goldFind20: { pct: number[]; frontier: number[]; median: number };
  /** D5 (the company 4 wins into Dungeon 5, where Remodel now opens): base vs a free autoRemodel (permits only). */
  swapD5: { base: number[]; remodelled: number[]; gainMean: number };
  /** Largest non-finite check: hero HP and pots for D1–D200 boards. */
  nonFinite: number;
}

/** The quick metrics: D1, crew sensitivity, 12 h win rate, gold find, the D5 swap gain and the overflow check. */
export function quickStudy(o: QuickOptions = QUICK_DEFAULT): QuickResult {
  const d1Minutes = o.d1Seeds.map(seed => (simulatePacing(seed, 3, { ...o.sim, stopAtClear: 1 }).clearHours[1] ?? NaN) * 60);
  const crew = { d8: { base: [] as number[], x2: [] as number[], half: [] as number[], moveMean: 0, halfMean: 0 }, d19: { base: [] as number[], x2: [] as number[], half: [] as number[], moveMean: 0, halfMean: 0 } };
  const win12 = { win: [] as number[], frontier: [] as number[], mean: 0 };
  const age = { h12: { frontier: [] as number[], base: [] as number[], x2: [] as number[], moveMean: 0 }, h20: { frontier: [] as number[], base: [] as number[], x2: [] as number[], moveMean: 0 } };
  const goldFind20 = { pct: [] as number[], frontier: [] as number[], median: 0 };
  const swapD5 = { base: [] as number[], remodelled: [] as number[], gainMean: 0 };
  for (const seed of o.seeds) {
    const at5 = midFrontier(seed, 5, o.sim, 4);
    if (at5) { swapD5.base.push(trial(at5, o.raids, 5)); swapD5.remodelled.push(trial(autoRemodel(at5, 5, 0), o.raids, 5)); }
    for (const [key, n] of [['d8', 8], ['d19', 19]] as const) {
      const c = midFrontier(seed, n, o.sim);
      if (!c) continue;
      crew[key].base.push(trial(c, o.raids, n)); crew[key].x2.push(trial(c, o.raids, n, crewX2)); crew[key].half.push(trial(c, o.raids, n, crewHalf));
    }
    const c12 = simulatePacing(seed, 12, o.sim).company;
    win12.win.push(trial(c12, o.raids)); win12.frontier.push(frontierOf(c12));
    const s20 = simulatePacing(seed, 20, o.sim).company, c20 = arrange(s20, frontierOf(s20));
    for (const [key, c] of [['h12', c12], ['h20', s20]] as const) { age[key].frontier.push(frontierOf(c)); age[key].base.push(key === 'h12' ? win12.win.at(-1)! : trial(c, o.raids)); age[key].x2.push(trial(c, o.raids, frontierOf(c), crewX2)); }
    goldFind20.pct.push(Math.round(goldFind(c20, dungeonOf(c20, frontierOf(c20))))); goldFind20.frontier.push(frontierOf(c20));
  }
  for (const k of ['d8', 'd19'] as const) { crew[k].moveMean = r1(mean(crew[k].x2.map((x, i) => x - crew[k].base[i]!))); crew[k].halfMean = r1(mean(crew[k].half.map((x, i) => x - crew[k].base[i]!))); }
  win12.mean = r1(mean(win12.win));
  for (const k of ['h12', 'h20'] as const) age[k].moveMean = r1(mean(age[k].x2.map((x, i) => x - age[k].base[i]!)));
  goldFind20.median = median(goldFind20.pct);
  swapD5.gainMean = r1(mean(swapD5.remodelled.map((x, i) => x - swapD5.base[i]!)));
  return { d1Minutes: d1Minutes.map(r1), d1Median: r1(median(d1Minutes)), crew, win12, age, goldFind20, swapD5, nonFinite: nonFiniteTo(200) };
}

/** Count of non-finite hero HP, hero stats or pots on fresh boards D1–`max` (0 = healthy). */
export function nonFiniteTo(max: number): number {
  let bad = 0;
  const base = simulatePacing('pace-a', 0.2).company;
  for (let n = 1; n <= max; n += n < 20 ? 1 : 7) {
    const c: CompanyState = { ...base, raid: null, dungeons: [...base.dungeons.map(d => ({ ...d, cleared: true })), { ...newDungeon(`${base.seed}:d${n}`, n), n }] };
    const r = startRaid(arrange(c, n), n).raid!;
    if (!Number.isFinite(r.pot)) bad++;
    for (const h of r.heroes) if (!Number.isFinite(h.maxHp) || !Number.isFinite(h.hp) || Object.values(h.stats).some(v => typeof v === 'number' && !Number.isFinite(v))) bad++;
  }
  return bad;
}

/** Stance spread at a frontier (the docs/40 study): every post on one stance, paired raids; Δ win vs Balanced. */
export function stanceSpread(seeds: string[], at: { hours: number } | { dungeon: number }, raids: number, sim: SimOptions = REAL_PLAYER): Record<string, number> & { frontier: number } {
  const acc = new Map<string, { wins: number; raids: number }>();
  const frontiers: number[] = [];
  for (const seed of seeds) {
    const base = 'hours' in at ? simulatePacing(seed, at.hours, sim).company : midFrontier(seed, at.dungeon, sim);
    if (!base) continue;
    const n = frontierOf(base); frontiers.push(n);
    for (let t = 0; t < raids; t++) {
      const c = arrange({ ...base, raid: null, counters: { ...base.counters, raids: base.counters.raids + t } }, n);
      for (const v of VARIANTS.filter(x => !x.incidents)) {
        const res = playVariant(c, n, { ...v, incidents: true });
        const a = acc.get(v.id) ?? { wins: 0, raids: 0 }; a.raids++; a.wins += res.won ? 1 : 0; acc.set(v.id, a);
      }
    }
  }
  const pct = (id: string) => (100 * acc.get(id)!.wins) / acc.get(id)!.raids;
  const out: Record<string, number> = {};
  for (const [id] of acc) out[id] = r1(pct(id) - pct('balanced'));
  out.balancedWin = r1(pct('balanced'));
  return { ...out, frontier: median(frontiers) } as Record<string, number> & { frontier: number };
}

export interface LongResult {
  policy: string; seeds: string[];
  depth40: number[]; depth40Median: number;
  /** Clears per hour in 8–12 h and 30–40 h (median of seeds) and their ratio. */
  rate812: number; rate3040: number; ratio: number;
  /** Frontier win % in 30–40 h (all seeds pooled). */
  frontierWin3040: number; frontierWin1012: number;
  /** Gaps over 75 min without a clear, promotion, unlock, first or reward in the first 10 h, per seed. */
  gaps75: { at: number; min: number }[][];
  firstClear: Record<number, number>[];
  /** v1.0 readiness (docs/44 §6): best-ever depth at 10, 20 and 30 h of play (per seed) and their medians. */
  best: Record<'h10' | 'h20' | 'h30' | 'h40', number[]>; bestMedian: Record<'h10' | 'h20' | 'h30' | 'h40', number>;
  frontierWin812: number;
  /** The most gold held at any point, and by the end of real day 35 (per seed); real days the run took. */
  peakGold: number[]; peakGoldDay35: number[]; realDays: number[];
}
const clearsIn = (firstClear: Record<number, number>, from: number, to: number) => Object.values(firstClear).filter(h => h >= from && h < to).length;
export function gapsOver(r: DriverResult, minutes: number, hours: number): { at: number; min: number }[] {
  const times = [0, ...r.timeline.filter(e => e.h <= hours).map(e => e.h), Math.min(hours, r.activeHours)].sort((a, b) => a - b);
  const out: { at: number; min: number }[] = [];
  for (let i = 1; i < times.length; i++) { const gap = (times[i]! - times[i - 1]!) * 60; if (gap > minutes) out.push({ at: r1(times[i - 1]!), min: Math.round(gap) }); }
  return out;
}
/** The long policy runs (Marcus's driver): depth, clear rate, frontier win rate and early dead zones. */
export function longStudy(policy: string, seeds: string[], hours = 40): LongResult {
  return longFromRuns(policy, seeds, seeds.map(seed => drive(seed, { ...POLICIES[policy]!.o, activeHours: hours })), hours);
}
/** Package C (docs/proposals/pkg-C §2.3): `longStudy` over runs already driven (one process per seed, merged afterwards). */
export function longFromRuns(policy: string, seeds: string[], runs: DriverResult[], hours = 40): LongResult {
  const win = (from: number, to: number) => { let w = 0, r = 0; for (const run of runs) for (const h of run.hours.slice(from, to)) { w += h.frontierWins; r += h.frontierRaids; } return r ? r1((100 * w) / r) : NaN; };
  const rate812 = median(runs.map(r => clearsIn(r.firstClear, 8, 12) / 4)), rate3040 = median(runs.map(r => clearsIn(r.firstClear, 30, 40) / 10));
  const bestAt = (h: number) => runs.map(r => r.bestByHour[h - 1] ?? r.bestByHour.at(-1) ?? 0);
  const best = { h10: bestAt(10), h20: bestAt(20), h30: bestAt(30), h40: bestAt(hours) };
  return {
    best, bestMedian: { h10: median(best.h10), h20: median(best.h20), h30: median(best.h30), h40: median(best.h40) },
    frontierWin812: win(8, 12),
    peakGold: runs.map(r => Number(r.peakGold.toPrecision(3))), peakGoldDay35: runs.map(r => Number(r.peakGoldDay35.toPrecision(3))), realDays: runs.map(r => r1(r.realDays)),
    policy, seeds, depth40: runs.map(r => r.final.deepest), depth40Median: median(runs.map(r => r.final.deepest)),
    rate812: r1(rate812 * 10) / 10, rate3040: r1(rate3040 * 10) / 10, ratio: rate812 ? Math.round((rate3040 / rate812) * 100) / 100 : NaN,
    frontierWin3040: win(30, 40), frontierWin1012: win(10, 12),
    gaps75: runs.map(r => gapsOver(r, 75, 10)), firstClear: runs.map(r => r.firstClear),
  };
}

// ---------- v1.0 readiness #4 (docs/44 §6): how long a fight takes to watch ----------
/**
 * Seconds the battle screen takes to play `b` at `speed` (BattleView: one beat per action at `beatDelay`, an incident's
 * fire beat holds 0.8 of a beat longer, and the last beat waits EFFECT_MS + 250 ms). The 2.6 s battle intro is not counted.
 */
export function fightSeconds(b: BattleResult, speed = 4): number {
  const beats = groupBeats(b.events), delay = beatDelay(speed);
  const holds = beats.filter(x => x.events.some(e => e.kind === 'incident' && e.phase === 'fire')).length * Math.round(delay * 0.8);
  return (beats.length * delay + holds + EFFECT_MS + 250) / 1000;
}
export interface FightStudy { fights: number; seconds: { p50: number; p90: number; max: number }; actions: { p50: number; p90: number; max: number }; over15: number; atCap: number; raidWin: number }
const pct = (xs: number[], q: number) => { const v = [...xs].sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))]! : NaN; };
/** Every fight of `raids` paired frontier raids (as `trial`): playback seconds at 4×, actions, and the raid win %. */
export function fightStudy(c0: CompanyState, raids: number, n = frontierOf(c0)): FightStudy {
  const secs: number[] = [], acts: number[] = [];
  let wins = 0, capped = 0;
  for (let k = 0; k < raids; k++) {
    const c = arrange({ ...c0, raid: null, lastOutcome: null, counters: { ...c0.counters, raids: c0.counters.raids + k } }, n);
    wins += playRaid(c, n, undefined, 'random', 'off', b => { secs.push(fightSeconds(b)); acts.push(b.actions); if (b.retreat) capped++; }).won ? 1 : 0;
  }
  return {
    fights: secs.length, seconds: { p50: r1(pct(secs, 0.5)), p90: r1(pct(secs, 0.9)), max: r1(Math.max(...secs)) },
    actions: { p50: pct(acts, 0.5), p90: pct(acts, 0.9), max: Math.max(...acts) },
    over15: r1((100 * secs.filter(x => x > 15).length) / Math.max(1, secs.length)), atCap: r1((100 * capped) / Math.max(1, secs.length)), raidWin: r1((100 * wins) / raids),
  };
}

// ---------- v1.0 readiness #10 (docs/44 §6): the stance table, one row per party slot ----------
export interface StanceSlot { label: string; n: number; party: string[]; win: Record<string, number>; best: string }
/**
 * docs/44 §5.5's per-party study: for each company (one party slot: its frontier's next party), `raids` paired raids with
 * every post on one stance, incidents on. `best` is the stance with the highest win rate; Balanced when every stance ties.
 */
export function stanceSlot(label: string, c0: CompanyState, raids: number): StanceSlot {
  const n = frontierOf(c0);
  const ids = VARIANTS.filter(v => !v.incidents).map(v => v.id);
  const wins: Record<string, number> = Object.fromEntries(ids.map(id => [id, 0]));
  let party: string[] = [];
  for (let t = 0; t < raids; t++) {
    const c = arrange({ ...c0, raid: null, lastOutcome: null, counters: { ...c0.counters, raids: c0.counters.raids + t } }, n);
    if (!party.length) party = startRaid(c, n).raid!.heroes.map(h => h.classId);
    for (const v of VARIANTS.filter(x => !x.incidents)) wins[v.id] = (wins[v.id] ?? 0) + (playVariant(c, n, { ...v, incidents: true }).won ? 1 : 0);
  }
  const win = Object.fromEntries(ids.map(id => [id, r1((100 * wins[id]!) / raids)]));
  const top = Math.max(...Object.values(win));
  const leaders = ids.filter(id => win[id] === top);
  return { label, n, party, win, best: leaders.length === ids.length || leaders.includes('balanced') ? 'balanced' : leaders.join('+') };
}

// ---------- Package B (docs/proposals/pkg-B §9, B2 §6.4): the dedicated player's staffing guard ----------
/** Desks held by real monsters over every desk the company owns (the active division), as a percent. */
export function deskFill(c: CompanyState): number {
  const owned = new Set(c.monsters.map(m => m.uid));
  const desks = c.dungeons.reduce((t, d) => t + deskCount(d, c), 0);
  const filled = c.dungeons.reduce((t, d) => t + stationedIn(d).filter(uid => owned.has(uid)).length, 0);
  return desks ? r1((100 * filled) / desks) : 100;
}
export interface DedicatedResult { seeds: string[]; longestStarvedMin: number[]; fill8: number[]; fill20: number[]; gold20: number[]; depth20: number[]; monsters20: number[] }
/**
 * A player who staffs every dungeon it owns (`crew: 'dedicated'`, the realistic player), `hours` of continuous play: the
 * longest unbroken stretch it wanted to hire and could not pay for, the share of desks filled at 8 h and at the end,
 * and the gold it holds at the end (a runaway check). B2 §6.4: ≤ 90 min, ≥ 90%, < 10^9.
 */
export function dedicatedStudy(seeds: string[], hours = 20): DedicatedResult {
  const out: DedicatedResult = { seeds, longestStarvedMin: [], fill8: [], fill20: [], gold20: [], depth20: [], monsters20: [] };
  for (const seed of seeds) {
    // fill8: the first raid past 8 h that did not open a dungeon. A raid that clears one opens the next with all its desks
    // empty, and under economy v2 (dungeons twice as fast) that raid is often the first past 8 h (E1b, 2026-12-26: pace-a
    // read 87.7% there, 100% at 7.98 h and at 8.25 h). Today's economy reads the same raid as before unless it opened one.
    let fill8 = NaN, open = 0;
    const r = simulatePacing(seed, hours, { ...REAL_PLAYER, crew: 'dedicated', policy: { afterRaid: (c, ctx) => {
      const opened = c.dungeons.length > open; open = c.dungeons.length;
      if (Number.isNaN(fill8) && ctx.seconds >= 8 * 3600 && !opened) fill8 = deskFill(c);
      return c;
    } } });
    out.longestStarvedMin.push(r1(r.longestStarvedMin)); out.fill8.push(Number.isNaN(fill8) ? deskFill(r.company) : fill8); out.fill20.push(deskFill(r.company));
    out.gold20.push(Number(r.company.gold.toPrecision(3))); out.depth20.push(frontierOf(r.company)); out.monsters20.push(r.company.monsters.length);
  }
  return out;
}

