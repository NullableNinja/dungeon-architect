// C3 (docs/90): the acts' rules. Each card and beat of content/acts/acts.json is triggered by state, never by a one-off
// event, so a beat fires once (its id goes into `acts.seen`), a reload never repeats or loses one, and a pre-acts save
// lands where its progress already is. No copy here: the text stays in the lazy acts layer.
import type { CompanyState } from '../company';
import { everDeepest } from '../unlocks';
import { hirePosted, introActive } from '../intro/progress';
import type { SourceTask } from '../nextTask';
import { ACT_GATES, actSeen, actsOn, newActs, tavernWasOpen, type ActMark, type ActNo, type ActsState } from './state';

export const dungeonsCleared = (c: CompanyState): number => everDeepest(c);
export const ladderBest = (c: Pick<CompanyState, 'rivalLadder'>): number => Math.max(0, c.rivalLadder?.best ?? 0);
const raidsFinished = (c: CompanyState) => (c.counters?.raidsWon ?? 0) + (c.counters?.raidsLost ?? 0);
/** Defenses that count as a finished assignment for GO's side turn (docs/90: a loss does not consume the turn). */
const defenses = (c: CompanyState) => c.counters?.raidsWon ?? 0;
/** Hero-side work done: Competitor Analysis reports filed plus rival-ladder levels cleared. */
const tripsDone = (c: CompanyState) => Math.max(0, c.siteVisits?.filed ?? 0) + ladderBest(c);
const heroCount = (c: CompanyState) => c.siteVisits?.roster?.length ?? 0;
/** The company already uses the hero side: a hero hired, a trip filed or a rung on the ladder. */
export const contractorAccess = (c: CompanyState): boolean => tripsDone(c) > 0 || heroCount(c) > 0;
const geared = (c: CompanyState) => Object.values(c.rivalLadder?.heroes ?? {}).some(h => Object.keys(h?.gear ?? {}).length > 0);
const markOf = (c: CompanyState): ActMark => ({ raids: defenses(c), trips: tripsDone(c), deepest: dungeonsCleared(c), ladder: ladderBest(c) });

/** One card or beat: `id` (`a2.intro`, `a2:3`), its act, and whether it is due by the state alone. */
export interface ActItem { id: string; act: ActNo; kind: 'intro' | 'outro' | 'beat'; beat?: number; event: string; when: (c: CompanyState, s: ActsState) => boolean }
const seen = (id: string) => (_c: CompanyState, s: ActsState) => actSeen(s, id);
const beat = (act: ActNo, i: number, event: string, when: ActItem['when']): ActItem => ({ id: `a${act}:${i}`, act, kind: 'beat', beat: i, event, when });
/**
 * Every card and beat, in the order they play. The events are acts.json's (the content test checks the list against it):
 * a card plays when its act has begun (an outro once its act has closed), a beat as soon as its trigger holds.
 */
export const ACT_ITEMS: readonly ActItem[] = [
  { id: 'a1.intro', act: 1, kind: 'intro', event: 'intro', when: () => true },
  beat(1, 0, 'defense_briefed', seen('a1.intro')),
  beat(1, 1, 'raid_filed', c => raidsFinished(c) >= 1),
  beat(1, 2, 'mixer_hire_posted', c => hirePosted(c)),
  beat(1, 3, 'might_trained', c => (c.attributes?.might ?? 0) >= 1),
  beat(1, 4, 'hq_dungeon_cleared', c => dungeonsCleared(c) >= 2),
  beat(1, 5, 'hq_dungeon_cleared', c => dungeonsCleared(c) >= ACT_GATES.dungeonsCleared),
  { id: 'a1.outro', act: 1, kind: 'outro', event: 'outro', when: (_c, s) => s.act > 1 },
  { id: 'a2.intro', act: 2, kind: 'intro', event: 'intro', when: seen('a1.outro') },
  beat(2, 0, 'acquisition_filed', seen('a2.intro')),
  beat(2, 1, 'first_hero_hired', c => heroCount(c) > 0),
  beat(2, 2, 'hero_loadout_changed', c => geared(c)),
  beat(2, 3, 'field_report_filed', c => ladderBest(c) >= 1),
  beat(2, 4, 'rival_ceo_cleared', c => ladderBest(c) >= ACT_GATES.ladderBest),
  { id: 'a2.outro', act: 2, kind: 'outro', event: 'outro', when: (_c, s) => s.act > 2 },
  beat(2, 5, 'acquisition_reviewed', seen('a2.outro')),
  { id: 'a3.intro', act: 3, kind: 'intro', event: 'intro', when: seen('a2:5') },
  beat(3, 0, 'joint_operations_opened', seen('a3.intro')),
  beat(3, 1, 'joint_defense_filed', (_c, s) => !!s.joint?.defense),
  beat(3, 2, 'joint_trip_filed', (_c, s) => !!s.joint?.trip),
  beat(3, 3, 'hero_cap_raised', (c, s) => dungeonsCleared(c) > (s.at?.deepest ?? Infinity)),
  beat(3, 4, 'dungeon_cap_raised', (c, s) => Math.floor(ladderBest(c) / 10) > Math.floor((s.at?.ladder ?? Infinity) / 10)),
  beat(3, 5, 'both_assignments_filed', (_c, s) => !!s.joint?.defense && !!s.joint?.trip),
  { id: 'a3.outro', act: 3, kind: 'outro', event: 'outro', when: seen('a3:5') },
];
/** Beats that wait for their own act's outro card, so closing the act must not drop them. */
const AFTER_OUTRO = new Set(['a2:5']);
const itemsOf = (act: ActNo) => ACT_ITEMS.filter(i => i.act === act).map(i => i.id);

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
 * A pre-acts save's slice: its implied act, every earlier act's cards and beats marked seen, and the current act's beats
 * that already happened marked seen too (they were the player's past, not news). Only the current act's arrival card is
 * left to show, except in Act 1 with the walkthrough running, whose premise card is Act 1's opening.
 */
export function migrateActs(c: CompanyState): ActsState {
  const act = impliedAct(c);
  const base: ActsState = { ...newActs(act === 1 && introActive(c)), act, work: { raids: defenses(c), trips: tripsDone(c) }, at: markOf(c) };
  const out = new Set(base.seen);
  for (const a of [1, 2, 3] as ActNo[]) if (a < act) for (const id of itemsOf(a)) out.add(id);
  for (const it of ACT_ITEMS) if (it.act === act && it.kind === 'beat' && !it.id.endsWith(':0') && it.when(c, base)) out.add(it.id);
  return { ...base, seen: [...out] };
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
/** Close the act: the next one begins; the closing act's beats that never happened drop (they belong to that act only). */
function close(c: CompanyState, s: ActsState, next: ActNo): ActsState {
  const prev = (next - 1) as ActNo;
  const dropped = ACT_ITEMS.filter(i => i.act === prev && i.kind === 'beat' && !AFTER_OUTRO.has(i.id) && !actSeen(s, i.id) && !i.when(c, s)).map(i => i.id);
  return { ...s, act: next, at: markOf(c), seen: [...new Set([...(s.seen ?? []), ...dropped])], ...(next === 3 ? { joint: {} } : {}) };
}

/** The card or beat to show now (one at a time, in play order), or null. The layer also waits while anything is busy. */
export function actsDue(c: CompanyState): ActItem | null {
  const s = actsOf(c);
  if (!s) return null;
  for (const it of ACT_ITEMS) if (it.act <= s.act && !actSeen(s, it.id) && it.when(c, s)) return it;
  return null;
}

/** Record a card or beat as shown (idempotent). */
export function markActs(c: CompanyState, id: string): CompanyState {
  const s = actsOf(c);
  if (!s || actSeen(s, id)) return c;
  return { ...c, acts: { ...s, seen: [...(s.seen ?? []), id] } };
}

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
