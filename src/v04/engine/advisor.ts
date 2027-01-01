/**
 * H1 h1-059 (redesign C step 1, docs/98 rule 6 "odds come from one selector"): what a task does to the next raid's
 * odds, for GO's hold card and the Town's Today list. Built on the one odds read (`nextRaidOdds`, h1-016) and its one
 * word set (`oddsWord`, h1-033); it adds no read of its own.
 * - `oddsChange`: the frontier's next-raid odds now, and after the task's own `apply` (a task that only goes somewhere has
 *   no after-state, so no change). The after-state is cached per (company, task id): `apply` builds a new state on every
 *   call, and a new state would start a new deferred read in the browser each render and never finish.
 * - `oddsText` / `changeText` / `gainText`: "Even odds 50%", "next party Long odds 25% → Even odds 75%", "+50% odds".
 * - `lowersDefence`: GO never suggests anything that lowers your defence (docs/98, the hold card).
 * In the browser the reads are deferred (`setOddsBudget(0)`): a read not finished yet is null, and `oddsVersion` moves
 * once it lands, so screens read again.
 */
import type { CompanyState } from './company';
import { frontierOf } from './nextStep';
import type { NextStep } from './nextStep';
import { nextRaidOdds, oddsLevel, oddsWord, type RaidOdds } from './odds';

export interface OddsChange {
  /** The dungeon whose next raid is read (the frontier, the one Defend opens). */
  n: number;
  /** Its odds now (null: no raid can start, or the read is still running). */
  before: RaidOdds | null;
  /** Its odds once the task is done (null: as above). */
  after: RaidOdds | null;
}

const applied = new WeakMap<CompanyState, Map<string, CompanyState | null>>();
/** The task's after-state, once per (company, task id); null when it cannot apply or changes nothing. */
function afterState(c: CompanyState, t: NextStep): CompanyState | null {
  let byId = applied.get(c);
  if (!byId) applied.set(c, byId = new Map());
  if (byId.has(t.id)) return byId.get(t.id)!;
  let next: CompanyState | null = null;
  try { const x = t.apply!(c); next = x === c ? null : x; } catch { next = null; }
  byId.set(t.id, next);
  return next;
}

/** The next raid's odds before and after `t` (null: no raid to read, or `t` changes no state). */
export function oddsChange(c: CompanyState, t: NextStep): OddsChange | null {
  if (c.raid || !t.apply || !('apply' in t.go)) return null;
  const d = frontierOf(c);
  if (!d || d.cleared) return null;
  const after = afterState(c, t);
  if (!after) return null;
  return { n: d.n, before: nextRaidOdds(c, d.n), after: nextRaidOdds(after, d.n) };
}

const pct = (win: number) => `${Math.round(win * 100)}%`;
/** "Even odds 50%": the canonical band word and the share of scratch raids won. */
export const oddsText = (o: RaidOdds): string => `${oddsWord(oddsLevel(o.win))} ${pct(o.win)}`;
/** "next party Long odds 25% → Even odds 75%"; "next party Even odds 75%" when there was no raid before; '' until read. */
export function changeText(ch: OddsChange | null): string {
  if (!ch?.after) return '';
  return ch.before ? `next party ${oddsText(ch.before)} → ${oddsText(ch.after)}` : `next party ${oddsText(ch.after)}`;
}
/** "+50% odds"; '' until both reads are in, and '' for no change (a "+0%" says nothing). */
export function gainText(ch: OddsChange | null): string {
  if (!ch?.before || !ch.after) return '';
  const d = Math.round((ch.after.win - ch.before.win) * 100);
  if (d === 0) return '';
  return `${d >= 0 ? '+' : '−'}${Math.abs(d)}% odds`;
}
/** The task leaves the next raid worse off than it is now. */
export const lowersDefence = (ch: OddsChange | null): boolean => !!ch?.before && !!ch.after && ch.after.win < ch.before.win;
