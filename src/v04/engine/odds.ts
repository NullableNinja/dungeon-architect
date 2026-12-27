// H1 (20261226-claude-h1-016, the lead's ruling "one odds read everywhere"): the odds of a raid from whole scratch raids.
// The statement's forecast, the Defend chip (and Home's frontier read), the raid HUD and the loss advice all read these,
// so every surface shows the same band. Raids are played on scratch copies (startRaid and the raid steps are pure) with
// plain choices; nothing is saved and no rng stream of the real game moves. Cached per company state.
import type { CompanyState } from './company';
import { chooseBuild, chooseMemo, choosePath, dismissOutcome, pickOffer, resolveRaidBattle, rollDie, startRaid, type RaidState } from './raid';
import type { ThreatLevel } from './threat';

/** Play the raid in `x` to its end with plain choices; returns the finished company (null if it got stuck) and the party HP left. */
function playOut(x: CompanyState): { done: CompanyState | null; left: number } {
  let left = x.raid ? x.raid.heroes.reduce((t, h) => t + Math.max(0, h.hp), 0) : 0;
  for (let guard = 0; guard < 800 && x.raid; guard++) {
    const r = x.raid;
    left = r.heroes.reduce((t, h) => t + Math.max(0, h.hp), 0);
    try {
      if (r.stage === 'roll') x = rollDie(x, 0);
      else if (r.stage === 'battle') x = resolveRaidBattle(x);
      else if (r.stage === 'pick') x = pickOffer(x, r.offer![0]!);
      else if (r.stage === 'build') x = chooseBuild(x, 0);
      else if (r.stage === 'memo') x = chooseMemo(x, 0);
      else if (r.stage === 'fork') x = choosePath(x, r.fork!.options[r.turn % r.fork!.options.length]!);
      else break;
    } catch { break; }
  }
  return { done: x.raid ? null : x, left };
}

/** Scratch raids per read when ranking fixes (a full D5 raid simulates in ~5 ms on a desktop). */
export const ODDS_SIMS = 4;
/** H1 (h1-014): candidates whose odds are read when ranking (the first ones in power order; the rest keep that order). */
export const ODDS_CANDIDATES = 6;
export interface RaidOdds { /** Share (0-1) of scratch raids the crew wins. */ win: number; /** Mean share (0-1) of the party's HP gone when the raid ends. */ worn: number }
/**
 * The odds of the next raid at dungeon n: the raid Defend would open (startRaid is pure: the same party), played to the
 * end on `ODDS_SIMS` scratch copies, each with its own dice and battle seed, plain choices throughout (first card, first
 * build, first memo option, forks in turn). H1 (h1-014): the boss rooms alone (the threat read at the doors) missed what the board does, and called raids
 * Long odds that the crew wins 8 times in 8 at Dungeon 5. Null when no raid can start (nobody posted, a raid on).
 */
const cache = new WeakMap<CompanyState, Map<string, RaidOdds | null>>();
export function nextRaidOdds(c: CompanyState, n: number, sims = ODDS_SIMS): RaidOdds | null {
  const key = `${n}:${sims}`, hit = cache.get(c)?.get(key);
  if (hit !== undefined) return hit;
  if (budgetMs !== null) return budgetedNext(c, n, sims, key);
  const odds = readNext(c, n, sims);
  let byKey = cache.get(c); if (!byKey) cache.set(c, byKey = new Map());
  byKey.set(key, odds);
  return odds;
}
/** The cached read only (undefined until `nextRaidOdds` has run for this state): for a render that must not simulate. */
export const peekRaidOdds = (c: CompanyState, n: number, sims = ODDS_SIMS): RaidOdds | null | undefined => cache.get(c)?.get(`${n}:${sims}`);
function readNext(c: CompanyState, n: number, sims: number): RaidOdds | null {
  const started = startedFor(c, n);
  if (!started) return null;
  const odds = playFrom(started, sims);
  fileDoors(started, sims, odds);
  return odds;
}
function startedFor(c: CompanyState, n: number): CompanyState | null {
  const base = c.lastOutcome ? dismissOutcome(c) : c;
  if (base.raid) return null;
  try { return startRaid(base, n); } catch { return null; }
}

// ---------- H1 (20261226-claude-h1-020, the lead's perf ruling): odds that never block a paint ----------
/**
 * In the browser (`setOddsBudget`, set once at boot) a task plays new scratch raids for at most `budgetMs`; a read not
 * finished by then returns null (every surface already falls back to its pre-odds read on null) and is finished one
 * scratch raid per idle callback, then `oddsVersion` moves so screens that show advice read again. Without a budget
 * (unit tests, simulators) every read completes at once, exactly as before.
 */
let budgetMs: number | null = null;
let usedMs = 0, taskOpen = false;
export function setOddsBudget(ms: number | null): void { budgetMs = ms; }
const clock = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
function canSpend(): boolean {
  if (budgetMs === null) return true;
  if (!taskOpen) { taskOpen = true; usedMs = 0; setTimeout(() => { taskOpen = false; }, 0); }
  return usedMs < budgetMs;
}
interface NextJob { c: CompanyState; key: string; cell: Cell | null }
const jobs = new Map<string, NextJob>();
const jobOf = new WeakMap<CompanyState, Map<string, NextJob>>();
let jobCount = 0;
/** Moves whenever a deferred read finishes. */
let version = 0;
const listeners = new Set<() => void>();
export const oddsVersion = (): number => version;
export function subscribeOdds(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; }
/** How many reads have been deferred so far (a call that saw this number move used an unfinished read). */
export const oddsDeferrals = (): number => jobCount;
function budgetedNext(c: CompanyState, n: number, sims: number, key: string): RaidOdds | null {
  let byKey = jobOf.get(c); if (!byKey) jobOf.set(c, byKey = new Map());
  let job = byKey.get(key);
  if (!job) {
    const started = startedFor(c, n);
    if (!started) { setCache(c, key, null); return null; }
    job = { c, key, cell: cellFor(started, sims) };
    byKey.set(key, job);
  }
  const cell = job.cell!;
  while (cell.done === undefined && canSpend()) { const t0 = clock(); stepCell(cell); usedMs += clock() - t0; }
  if (cell.done !== undefined) { setCache(c, key, cell.done); byKey.delete(key); return cell.done; }
  jobCount += 1;
  jobs.set(`${idOf(c)}:${key}`, job);
  pump();
  return null;
}
function setCache(c: CompanyState, key: string, odds: RaidOdds | null) { let m = cache.get(c); if (!m) cache.set(c, m = new Map()); m.set(key, odds); }
/** Screens read again when the deferred reads are in; at most 8 times in 5 s, so a caller that builds a new company on
 * every render (and so a new read) can never loop. */
let bumps: number[] = [];
function notify(): void {
  const now = clock();
  bumps = bumps.filter(t => now - t < 5000);
  if (bumps.length >= 8) return;
  bumps.push(now); version += 1;
  for (const fn of [...listeners]) fn();
}
let pumping = false;
function pump(): void {
  if (pumping) return;
  pumping = true;
  const g = globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  const later = (fn: () => void) => (g.requestIdleCallback ? g.requestIdleCallback(fn, { timeout: 500 }) : setTimeout(fn, 16));
  const run = () => {
    const first = jobs.entries().next();
    if (first.done) { pumping = false; return; }
    const [id, job] = first.value, cell = job.cell!;
    stepCell(cell);
    if (cell.done !== undefined) {
      jobs.delete(id); setCache(job.c, job.key, cell.done); jobOf.get(job.c)?.delete(job.key);
      if (!jobs.size) notify();
    }
    later(run);
  };
  later(run);
}
/** `sims` scratch copies of the raid in `c` played to the end, each with its own dice and battle seed, plain choices. */
function playFrom(c: CompanyState, sims: number): RaidOdds | null {
  const parts: (OddsSim | null)[] = [];
  for (let i = 0; i < sims; i++) parts.push(oddsSim(c, i));
  return oddsOf(parts);
}
/** One scratch raid of `playFrom` (seed index `i`), so a screen can spread the reads over idle frames (S2, Q3 perf). */
export interface OddsSim { won: boolean; worn: number }
export function oddsSim(c: CompanyState, i: number): OddsSim | null {
  const r = c.raid!;
  const max = r.heroes.reduce((t, h) => t + h.maxHp, 0) || 1;
  const { done, left } = playOut({ ...c, raid: { ...r, seed: `${r.seed}:h1-odds:${i}` } });
  if (!done) return null;
  return done.lastOutcome?.won ? { won: true, worn: 1 } : { won: false, worn: Math.min(1, Math.max(0, 1 - left / max)) };
}
/** `playFrom`'s sum of its scratch raids (stuck ones skipped). */
export function oddsOf(parts: readonly (OddsSim | null)[]): RaidOdds | null {
  let wins = 0, worn = 0, ran = 0;
  for (const p of parts) { if (!p) continue; ran += 1; if (p.won) wins += 1; worn += p.worn; }
  return ran ? { win: wins / ran, worn: worn / ran } : null;
}

/**
 * The odds of the raid in progress from where it stands (the same scratch play-outs as `nextRaidOdds`, from here), so
 * at the doors the HUD, the forecast and Defend read the very same number. Null with no raid.
 *
 * H1 (20261226-claude-h1-020, the lead's perf ruling): keyed on what a fight reads (`liveKey`: the raid minus where the
 * party walks and what is on screen, plus the crew's objects), not on the raid object every step replaces, so it plays
 * again only when the party's HP, the rooms passed or the crew change. `nextRaidOdds` files its read under the started
 * raid's key, so at the doors the HUD reuses Defend's read. A read is built one scratch raid at a time (`raidOddsStep`).
 */
interface Cell { c: CompanyState; sims: number; next: number; wins: number; worn: number; ran: number; done: RaidOdds | null | undefined }
const cells = new Map<string, Cell>();
const CELLS_KEPT = 48;
/** The newest finished read per raid (its seed), shown while the read for the raid's new state is still being built. */
const lastRead = new Map<string, RaidOdds | null>();
/** Raid fields that move the party or show a choice, and never change a boss fight (as ui/raid/odds.ts nextGateRead). */
const MOVE_ONLY = new Set(['log', 'pos', 'turn', 'moves', 'fork', 'offer', 'build', 'memo', 'battle', 'context', 'sack', 'pot', 'laps', 'burnt', 'netted', 'lastRoll', 'stage', 'bones']);
const ids = new WeakMap<object, number>();
let idCount = 0;
const idOf = (o: unknown): string => { if (o === null || typeof o !== 'object') return String(o); let v = ids.get(o); if (v === undefined) ids.set(o, v = ++idCount); return String(v); };
const fightOf = new WeakMap<RaidState, string>();
function liveKey(c: CompanyState, sims: number): string {
  const r = c.raid!;
  let fight = fightOf.get(r);
  if (fight === undefined) { fight = JSON.stringify(r, (k, v) => (MOVE_ONLY.has(k) ? undefined : v)); fightOf.set(r, fight); }
  return `${sims}|${idOf(c.dungeons)}|${idOf(c.monsters)}|${idOf(c.inventory)}|${idOf(c.attributes)}|${idOf(c.soulLevels)}|${idOf(c.talents)}|${c.rank}|${idOf(c.directors)}|${fight}`;
}
function cellFor(c: CompanyState, sims: number): Cell {
  const key = liveKey(c, sims);
  let cell = cells.get(key);
  if (!cell) {
    cell = { c, sims, next: 0, wins: 0, worn: 0, ran: 0, done: undefined };
    cells.set(key, cell);
    if (cells.size > CELLS_KEPT) cells.delete(cells.keys().next().value!);
  }
  return cell;
}
/** Play the cell's next scratch raid; true when the read is complete. */
function stepCell(cell: Cell): boolean {
  if (cell.done !== undefined) return true;
  const r = cell.c.raid!;
  const max = r.heroes.reduce((t, h) => t + h.maxHp, 0) || 1;
  const { done, left } = playOut({ ...cell.c, raid: { ...r, seed: `${r.seed}:h1-odds:${cell.next}` } });
  cell.next += 1;
  if (done) { cell.ran += 1; if (done.lastOutcome?.won) { cell.wins += 1; cell.worn += 1; } else cell.worn += Math.min(1, Math.max(0, 1 - left / max)); }
  if (cell.next < cell.sims) return false;
  cell.done = cell.ran ? { win: cell.wins / cell.ran, worn: cell.worn / cell.ran } : null;
  lastRead.set(r.seed, cell.done);
  if (lastRead.size > CELLS_KEPT) lastRead.delete(lastRead.keys().next().value!);
  return true;
}
/** Every play-out at once (tests, and any caller that must have the number now). */
export function raidOddsLive(c: CompanyState, sims = ODDS_SIMS): RaidOdds | null {
  const r = c.raid;
  if (!r || !r.heroes.some(h => h.hp > 0)) return null;
  const cell = cellFor(c, sims);
  while (!stepCell(cell)) { /* one scratch raid each */ }
  return cell.done ?? null;
}
/**
 * The HUD's read, built a little at a time: plays at most `steps` scratch raids (0 = none) toward the read for the raid
 * as it stands, and returns that read once complete, else the raid's newest finished read (`pending` true), else null.
 */
export function raidOddsStep(c: CompanyState, steps = 1, sims = ODDS_SIMS): { odds: RaidOdds | null; pending: boolean } {
  const r = c.raid;
  if (!r || !r.heroes.some(h => h.hp > 0)) return { odds: null, pending: false };
  const cell = cellFor(c, sims);
  for (let i = 0; i < steps && cell.done === undefined; i++) stepCell(cell);
  if (cell.done !== undefined) return { odds: cell.done, pending: false };
  return { odds: lastRead.get(r.seed) ?? null, pending: true };
}
/** `nextRaidOdds` at the doors: the started raid's read, filed under its live key so the HUD's first read is free. */
function fileDoors(started: CompanyState, sims: number, odds: RaidOdds | null): void {
  if (!started.raid) return;
  const cell = cellFor(started, sims);
  if (cell.done === undefined) { cell.done = odds; cell.next = sims; lastRead.set(started.raid.seed, odds); }
}

/** The cached live read only (undefined until read), and a read a screen assembled from `oddsSim` parts (S2, Q3 perf). */
// H1 h1-020: backed by the fight-state cells, so S2's sliced HUD read is kept per boss-fight state (not per raid object)
// and finds Defend's own read at the doors.
export const peekRaidOddsLive = (c: CompanyState): RaidOdds | null | undefined => (c.raid ? cellFor(c, ODDS_SIMS).done : undefined);
export function primeRaidOddsLive(c: CompanyState, odds: RaidOdds | null): void {
  if (!c.raid) return;
  const cell = cellFor(c, ODDS_SIMS);
  if (cell.done === undefined) { cell.done = odds; cell.next = ODDS_SIMS; lastRead.set(c.raid.seed, odds); }
}

/** The three-level band every surface shows: Likely win / Favoured (≥ 75%), Even (≥ 50%), Long odds / Risky. */
export const oddsLevel = (win: number): ThreatLevel => (win >= 0.75 ? 'favoured' : win >= 0.5 ? 'even' : 'risky');
