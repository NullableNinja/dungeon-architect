// H1 (h1-013, h1-014; moved out of advice.ts in h1-020 for the entry bundle budget): the honest priced path when no fix
// the player can afford lifts Long odds. Only the lazy Quarterly Statement imports it.
import type { CompanyState } from './company';
import { MAX_RANK } from './data';
import { raidIncomePerHour, reviewRaids } from './data05';
import { pendingIncome, type DungeonState } from './dungeon';
import { fullAmount } from './format';
import { appliedOf, getStronger, oddsBand, trainCompany } from './advice';
import { nextRaidOdds, oddsDeferrals } from './odds';
import { CORES } from './types';

const gold = (g: number) => `${fullAmount(g)} gold`;
/**
 * H1 (20261226-claude-h1-013, the lead's ruling): the honest line when no fix the player can afford lifts the odds
 * above Long: the nearest real path, priced. "Long odds with any fix you can afford. Train Might +5 (420 gold), or earn
 * it in about 6 min." Null unless the next raid reads Long odds and none of the listed fixes lifts the band.
 */
export interface StrengthNote { line: string; path: { title: string; gold: number; minutes: number } | null }
const noteCache = new WeakMap<CompanyState, Map<number, StrengthNote | null>>();
export function strengthNote(c: CompanyState, n: number): StrengthNote | null {
  const hit = noteCache.get(c)?.get(n); if (hit !== undefined) return hit;
  const deferred = oddsDeferrals();
  const note = noteFor(c, n);
  if (oddsDeferrals() !== deferred) return null; // h1-020: some odds are still being built; the note comes once they are in
  let byN = noteCache.get(c); if (!byN) noteCache.set(c, byN = new Map());
  byN.set(n, note);
  return note;
}
const trainMemo = new WeakMap<CompanyState, Map<string, ReturnType<typeof trainCompany>>>();
function noteFor(c: CompanyState, n: number): StrengthNote | null {
  if (c.raid) return null;
  const base = nextRaidOdds(c, n);
  if (!base || oddsBand(base.win) > 0) return null;
  const lifts = (x: CompanyState) => { const o = nextRaidOdds(x, n); return !!o && oddsBand(o.win) > 0; };
  for (const a of getStronger(c, n)) if (a.kind !== 'replay' && lifts(appliedOf(c, a))) return null;
  // Training, priced but not limited by the wallet: the fewest cheapest-first levels that lift the band. h1-020: each
  // trial company is kept per state, so a read built in idle time is found again on the next pass.
  let memo = trainMemo.get(c); if (!memo) trainMemo.set(c, memo = new Map());
  const rich = memo.get('rich')?.company ?? { ...c, gold: Number.MAX_SAFE_INTEGER };
  const trained = (k: number) => { const key = String(k); let r = memo!.get(key); if (!r) { const x = trainCompany(rich, k); memo!.set(key, r = { ...x, company: { ...x.company, gold: c.gold } }); } return r; };
  const all = trained(Infinity);
  if (all.levels > 0 && lifts(all.company)) {
    let lo = 1, hi = all.levels;
    while (lo < hi) { const mid = Math.floor((lo + hi) / 2); if (lifts(trained(mid).company)) hi = mid; else lo = mid + 1; }
    const t = trained(lo), raised = CORES.filter(k => t.company.attributes[k] > c.attributes[k]);
    const title = raised.length === 1 ? `Train ${raised[0]![0]!.toUpperCase()}${raised[0]!.slice(1)} +${lo}` : `Train your company +${lo} levels`;
    const short = Math.max(0, t.gold - c.gold), perMin = goldPerMinute(c, n);
    const minutes = short > 0 ? Math.max(1, Math.ceil(short / Math.max(1, perMin))) : 0;
    const line = short > 0 ? `Long odds with any fix you can afford. ${title} (${gold(t.gold)}), or earn it in about ${minutes} min.` : `Long odds as you stand. ${title} (${gold(t.gold)}) lifts them.`;
    return { line, path: { title, gold: t.gold, minutes } };
  }
  // Even full training at this rank is not enough: promotion, priced (the training to the cap, the minutes to earn it,
  // the review's wins still to come), or level the crew where it wins.
  if (c.rank < MAX_RANK) {
    const wins = Math.max(0, reviewRaids(c.rank) - c.counters.raidsWon);
    const short = Math.max(0, all.gold - c.gold), minutes = short > 0 ? Math.max(1, Math.ceil(short / Math.max(1, goldPerMinute(c, n)))) : 0;
    const train = all.levels > 0 ? `Train to the cap (${all.levels} levels, ${gold(all.gold)}${minutes ? `, about ${timeText(minutes)} of income` : ''})` : 'You are at the cap';
    const review = wins > 0 ? `, win ${wins} more raid${wins === 1 ? '' : 's'} for your review,` : '';
    const line = `Long odds even with every training level at Rank ${c.rank}. ${train}${review} and file for promotion: the next rank raises the crew's stats.`;
    return { line, path: all.levels > 0 ? { title: `Train to the cap and promote`, gold: all.gold, minutes } : null };
  }
  return { line: n > 1 ? `Long odds even fully trained. Raid Dungeon ${n - 1} to level the crew, then come back.` : 'Long odds even fully trained. Every raid trains the crew: keep raiding.', path: null };
}
/** "6 min", "2 h 10 min". */
const timeText = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}`);
/**
 * H1 (h1-014): gold per minute of play: the raid pot at dungeon n (`raidIncomePerHour`) plus every supervisor's pay for
 * an hour of play (Branch Offices included), read from `pendingIncome` on a scratch hour.
 */
export function goldPerMinute(c: CompanyState, n: number): number {
  const T = 1e12;
  const active = { ...c, lastActive: T };
  const passive = c.dungeons.reduce((t, d) => {
    if (!d.manager) return t;
    try { return t + pendingIncome(active, { ...d, lastClaim: T - 3_600_000, incomeDust: undefined, clockDebt: undefined } as DungeonState, T).gold; } catch { return t; }
  }, 0);
  return (raidIncomePerHour(n) + passive) / 60;
}
