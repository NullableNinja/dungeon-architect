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
  const odds = readNext(c, n, sims);
  let byKey = cache.get(c); if (!byKey) cache.set(c, byKey = new Map());
  byKey.set(key, odds);
  return odds;
}
/** The cached read only (undefined until `nextRaidOdds` has run for this state): for a render that must not simulate. */
export const peekRaidOdds = (c: CompanyState, n: number, sims = ODDS_SIMS): RaidOdds | null | undefined => cache.get(c)?.get(`${n}:${sims}`);
function readNext(c: CompanyState, n: number, sims: number): RaidOdds | null {
  const base = c.lastOutcome ? dismissOutcome(c) : c;
  if (base.raid) return null;
  let started: CompanyState;
  try { started = startRaid(base, n); } catch { return null; }
  return playFrom(started, sims);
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
 * at the doors the HUD, the forecast and Defend read the very same number. Null with no raid. Cached per raid state.
 */
const liveCache = new WeakMap<RaidState, RaidOdds | null>();
export function raidOddsLive(c: CompanyState, sims = ODDS_SIMS): RaidOdds | null {
  const r = c.raid;
  if (!r || !r.heroes.some(h => h.hp > 0)) return null;
  const hit = liveCache.get(r); if (hit !== undefined) return hit;
  const odds = playFrom(c, sims);
  liveCache.set(r, odds);
  return odds;
}

/** The cached live read only (undefined until read), and a read a screen assembled from `oddsSim` parts (S2, Q3 perf). */
export const peekRaidOddsLive = (c: CompanyState): RaidOdds | null | undefined => (c.raid ? liveCache.get(c.raid) : undefined);
export function primeRaidOddsLive(c: CompanyState, odds: RaidOdds | null): void { if (c.raid && !liveCache.has(c.raid)) liveCache.set(c.raid, odds); }

/** The three-level band every surface shows: Likely win / Favoured (≥ 75%), Even (≥ 50%), Long odds / Risky. */
export const oddsLevel = (win: number): ThreatLevel => (win >= 0.75 ? 'favoured' : win >= 0.5 ? 'even' : 'risky');
