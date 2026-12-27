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
/** The browser sets 0 at boot (main.tsx): no scratch raid inside a task. Null (tests, simulators): every read at once. */
export function setOddsBudget(ms: number | null): void { budgetMs = ms; }
/** Reads still being built: the cell, and where its result goes. */
const jobs = new Map<Cell, { c: CompanyState; key: string } | null>();
const jobOf = new WeakMap<CompanyState, Map<string, Cell>>();
let jobCount = 0;
/** Moves whenever the deferred reads are all in. */
let version = 0;
const listeners = new Set<() => void>();
export const oddsVersion = (): number => version;
export function subscribeOdds(fn: () => void): () => void { listeners.add(fn); return () => { listeners.delete(fn); }; }
/** How many reads have been deferred so far (a call that saw this number move used an unfinished read). */
export const oddsDeferrals = (): number => jobCount;
function budgetedNext(c: CompanyState, n: number, sims: number, key: string): RaidOdds | null {
  let byKey = jobOf.get(c); if (!byKey) jobOf.set(c, byKey = new Map());
  let cell = byKey.get(key);
  if (!cell) {
    const started = startedFor(c, n);
    if (!started) { setCache(c, key, null); return null; }
    byKey.set(key, cell = cellFor(started, sims));
  }
  if (cell.done !== undefined) { setCache(c, key, cell.done); return cell.done; }
  jobCount += 1;
  jobs.set(cell, { c, key });
  pump();
  return null;
}
function setCache(c: CompanyState, key: string, odds: RaidOdds | null) { let m = cache.get(c); if (!m) cache.set(c, m = new Map()); m.set(key, odds); }
/** Screens read again when the deferred reads are in; at most 8 times in 5 s, so a caller that builds a new company on
 * every render (and so a new read) can never loop. */
let bumps: number[] = [];
let pumping = false;
function pump(): void {
  if (pumping) return;
  pumping = true;
  const g = globalThis as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
  const later = (fn: () => void) => (g.requestIdleCallback ? g.requestIdleCallback(fn, { timeout: 500 }) : setTimeout(fn, 16));
  const run = () => {
    const next = jobs.entries().next();
    if (next.done) { pumping = false; return; }
    const [cell, to] = next.value;
    if (stepCell(cell)) {
      jobs.delete(cell); if (to) setCache(to.c, to.key, cell.done!);
      const now = Date.now();
      if (!jobs.size && (bumps = bumps.filter(b => now - b < 5000)).length < 8) { bumps.push(now); version += 1; for (const fn of [...listeners]) fn(); }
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
 * raid's key, so at the doors the HUD reuses Defend's read. A read is built one scratch raid at a time (S2's slices).
 */
interface Cell { c: CompanyState; sims: number; next: number; wins: number; worn: number; ran: number; done: RaidOdds | null | undefined }
const cells = new Map<string, Cell>();
/** The newest finished read per raid (its seed): shown while the read for the raid's new state is still being built. */
const lastRead = new Map<string, RaidOdds | null>();
const CELLS_KEPT = 48;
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
  const p = oddsSim(cell.c, cell.next);
  if (p) { cell.ran += 1; cell.wins += p.won ? 1 : 0; cell.worn += p.worn; }
  cell.next += 1;
  if (cell.next < cell.sims) return false;
  cell.done = cell.ran ? { win: cell.wins / cell.ran, worn: cell.worn / cell.ran } : null;
  if (cell.c.raid) { lastRead.set(cell.c.raid.seed, cell.done); if (lastRead.size > CELLS_KEPT) lastRead.delete(lastRead.keys().next().value!); }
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
/** `nextRaidOdds` at the doors: the started raid's read, filed under its live key so the HUD's first read is free. */
function fileDoors(started: CompanyState, sims: number, odds: RaidOdds | null): void {
  if (!started.raid) return;
  const cell = cellFor(started, sims);
  if (cell.done === undefined) { cell.done = odds; cell.next = sims; lastRead.set(started.raid.seed, odds); }
}

/**
 * The HUD's read (the lead's ruling, h1-020): plays at most `steps` scratch raids now (the HUD asks for none) and queues
 * the rest for the idle pump, which moves `oddsVersion` when it is done. Returns the read for the raid as it stands once
 * complete, else the raid's newest finished read (`pending`), else null. At the doors it is Defend's own read.
 */
export function raidOddsStep(c: CompanyState, steps = 0, sims = ODDS_SIMS): { odds: RaidOdds | null; pending: boolean } {
  const r = c.raid;
  if (!r || !r.heroes.some(h => h.hp > 0)) return { odds: null, pending: false };
  const cell = cellFor(c, sims);
  for (let i = 0; i < steps && cell.done === undefined; i++) stepCell(cell);
  if (cell.done !== undefined) return { odds: cell.done, pending: false };
  if (!jobs.has(cell)) { jobs.set(cell, null); pump(); }
  return { odds: lastRead.get(r.seed) ?? null, pending: true };
}

/**
 * H1 (h1-033, the lead's ruling with S2): the one word for a raid's odds band, everywhere a raid's odds are named (the
 * statement's forecast and next card, Defend's status, GO). Canonical: no synonyms (not "Risky", not "Favoured").
 * (The raid HUD's per-room chips are another read, S2's N8 scale.)
 */
export const ODDS_WORD: Readonly<Record<ThreatLevel, string>> = { favoured: 'Likely win', even: 'Even odds', risky: 'Long odds' };
export const oddsWord = (level: ThreatLevel): string => ODDS_WORD[level];
/** The three-level band every surface shows: Likely win / Favoured (≥ 75%), Even (≥ 50%), Long odds / Risky. */
export const oddsLevel = (win: number): ThreatLevel => (win >= 0.75 ? 'favoured' : win >= 0.5 ? 'even' : 'risky');
