// C3 (docs/90): the acts' rules that run on every action (entry chunk, kept small): migration to the right act, the act
// gates, the side of the last finished assignment, and GO's row. The cards' and beats' triggers (items.ts) and their
// copy (content.ts) load only with the lazy acts layer.
import type { CompanyState } from '../company';
import { everDeepest } from '../unlocks';
import type { SourceTask } from '../nextTask';
import { ACT_GATES, actsOn, newActs, tavernWasOpen, type ActMark, type ActNo, type ActsState } from './state';

export const dungeonsCleared = (c: CompanyState): number => everDeepest(c);
export const ladderBest = (c: Pick<CompanyState, 'rivalLadder'>): number => Math.max(0, c.rivalLadder?.best ?? 0);
export const raidsFinished = (c: CompanyState) => (c.counters?.raidsWon ?? 0) + (c.counters?.raidsLost ?? 0);
/** Defenses that count as a finished assignment for GO's side turn (docs/90: a loss does not consume the turn). */
const defenses = (c: CompanyState) => c.counters?.raidsWon ?? 0;
/** Hero-side work done: Competitor Analysis reports filed plus rival-ladder levels cleared. */
const tripsDone = (c: CompanyState) => Math.max(0, c.siteVisits?.filed ?? 0) + ladderBest(c);
export const heroCount = (c: CompanyState) => c.siteVisits?.roster?.length ?? 0;
/** The company already uses the hero side: a hero hired, a trip filed or a rung on the ladder. */
export const contractorAccess = (c: CompanyState): boolean => tripsDone(c) > 0 || heroCount(c) > 0;
const markOf = (c: CompanyState): ActMark => ({ raids: defenses(c), trips: tripsDone(c), deepest: dungeonsCleared(c), ladder: ladderBest(c) });

/**
 * The act a company without a slice starts in (docs/90 "State, migration and replay"): the earliest act that keeps every
 * access it already has. Ladder level 10 done → Act 3; the Tavern already open (any save past the walkthrough), already
 * on the hero side, or past the Dungeon 3 gate → Act 2 (Act 2 restricts nothing under Tommy's soft gates); else Act 1
 * (a company still in the walkthrough: nothing hero-side was open to lose). Agrees with `actNow`'s unmigrated read.
 */
export function impliedAct(c: CompanyState): ActNo {
  if (ladderBest(c) >= ACT_GATES.ladderBest) return 3;
  if (tavernWasOpen(c) || contractorAccess(c) || dungeonsCleared(c) >= ACT_GATES.dungeonsCleared) return 2;
  return 1;
}

/**
 * A pre-acts save's slice: its implied act and where it stood. `migrated` tells the lazy layer (items.ts `actsTidy`) to
 * mark every earlier act's cards and beats, and the current act's beats that already happened, as seen: only the
 * current act's arrival card is left to show (in Act 1 with the walkthrough running, its premise card is that opening).
 */
export function migrateActs(c: CompanyState): ActsState {
  const act = impliedAct(c);
  return { ...newActs(act === 1 && !tavernWasOpen(c)), act, work: { raids: defenses(c), trips: tripsDone(c) }, at: markOf(c), migrated: true };
}

/** The slice the acts read now (a pre-acts save gets its migrated slice, computed, not yet saved). Null when off. */
export function actsOf(c: CompanyState): ActsState | null {
  if (!actsOn()) return null;
  return c.acts ?? migrateActs(c);
}

/** A raid on the board or a result on screen holds act changes (docs/90: finish the raid, acknowledge, then the handoff). */
export const actsBusy = (c: CompanyState) => !!c.raid || !!c.lastOutcome;

/**
 * Bring the slice up to date (idempotent; runs after every action, like `introSync`): migrate a pre-acts save, note the
 * side of a newly finished assignment, close an act when its gate holds and nothing is on screen. Switch off: unchanged.
 */
export function actsSync(c: CompanyState): CompanyState {
  if (!actsOn()) return c;
  const s0 = c.acts ?? migrateActs(c);
  let s: ActsState = { ...s0 };
  const raids = defenses(c), trips = tripsDone(c);
  const work = s.work ?? { raids, trips };
  if (raids > work.raids) s = { ...s, last: 'monster', ...(s.act === 3 ? { joint: { ...s.joint, defense: true as const } } : {}) };
  if (trips > work.trips) s = { ...s, last: 'hero', ...(s.act === 3 ? { joint: { ...s.joint, trip: true as const } } : {}) };
  if (raids !== work.raids || trips !== work.trips || !s.work) s = { ...s, work: { raids, trips } };
  if (!actsBusy(c)) {
    if (s.act === 1 && dungeonsCleared(c) >= ACT_GATES.dungeonsCleared) s = close(c, s, 2);
    if (s.act === 2 && ladderBest(c) >= ACT_GATES.ladderBest) s = close(c, s, 3);
  }
  return c.acts && JSON.stringify(s0) === JSON.stringify(s) ? c : { ...c, acts: s };
}
/** Close the act: the next one begins (the lazy layer's `actsTidy` drops the closed act's beats that never happened). */
const close = (c: CompanyState, s: ActsState, next: ActNo): ActsState => ({ ...s, act: next, at: markOf(c), ...(next === 3 ? { joint: {} } : {}) });

/**
 * GO's row from the acts (a task source for nextTask, composed with leapfrog's in main.tsx). Act 2: the contractor work
 * (hire a hero first, then the rival ladder) until ladder level 10, in place of the paid fix. Act 3: the other side of
 * the last finished assignment (Dungeons first). Acts off, Act 1, or a raid on: null.
 */
export function actsGoTask(c: CompanyState): SourceTask | null {
  const s = actsOf(c);
  if (!s || c.raid || s.act === 1) return null;
  const sub = s.act === 2 ? 'Contractor Division' : 'Joint Operations';
  const hero: SourceTask = heroCount(c) > 0
    ? { id: 'acts-ladder', title: `Rival ladder: level ${Math.min(1000, ladderBest(c) + 1)}`, sub, why: 'Send a hero on a Competitor Analysis trip.', go: { place: 'tavern' } }
    : { id: 'acts-hire-hero', title: 'Hire a hero at the Tavern', sub, why: 'The contractor division needs its first field agent.', go: { place: 'tavern' } };
  if (s.act === 2) return ladderBest(c) < ACT_GATES.ladderBest ? { ...hero, replacesPaid: true } : null;
  if (s.last === 'monster') return hero; // docs/90: the first Act 3 recommendation prefers Dungeons, then GO alternates
  return { id: 'acts-defend', title: 'Defend a dungeon', sub, why: 'The contractors filed; the dungeons are next on the calendar.', go: { defend: true } };
}

/** Act 1 closes the Tavern, so GO drops a source row that points there (leapfrog's, before any trip it has none). */
export function actsFilterTask(c: CompanyState, t: SourceTask | null): SourceTask | null {
  if (!t || !actsOn()) return t;
  return 'place' in t.go && t.go.place === 'tavern' && (actsOf(c)?.act ?? 2) < 2 ? null : t;
}
