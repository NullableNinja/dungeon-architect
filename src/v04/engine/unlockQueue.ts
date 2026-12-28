/**
 * K1, the unlock memo paced (the lead's ruling, 2026-12-27, after Tommy's "third time it's popped up and I STILL have 4
 * more things"). The schedule and the read marks stay in engine/unlocks.ts; this decides what the memo carries and when.
 *
 * 1. Never blocks, never repeats: closing a memo (Got it, Back, Show me) files every item it carried (`announceUnlocks`).
 * 2. One at a time: a memo carries one department, two only when both live in the same building. When several open
 *    together the most relevant goes in the memo and the rest are queued (`unlockq:<id>`): they never come back in a
 *    pop-up memo.
 * 3. Teach in context: a queued department still unread gets one memo the first time the player reaches its place (its
 *    building; Workplace Incidents at the first raid end after it opens), two together when they share the building.
 *    Filing it reads it, so it fires once.
 * 4. Inbox: every unread department (queued or not) stays in the Notice Board's Memos (`pendingAnnouncements`).
 * 5. Pacing is the caller's (V04App): at most one pop-up memo per return to Town, raid end or app start.
 * 7. Skip the tour: everything earned at the skip is queued silently (`queueSkipped`), so no memo comes of it.
 * Pure and deterministic; nothing here changes what opens or when.
 */
import type { CompanyState } from './company';
import { FEATURE_UNLOCKS, featureUnlock, pendingAnnouncements, type FeatureId, type FeatureWhere } from './unlocks';

/** The queue mark: a department that opened alongside another and waits for its own place (or the inbox). */
export const queueMark = (id: FeatureId) => `unlockq:${id}`;
/** Set once the skipped tour's departments have been queued. */
export const SKIP_QUEUED_MARK = 'unlockq:skip';

const seenOf = (c: CompanyState): readonly string[] => (Array.isArray(c.seen) ? c.seen : []);
const has = (c: CompanyState, m: string) => seenOf(c).includes(m);
const ORDER = new Map(FEATURE_UNLOCKS.map((f, i) => [f.id, i]));

/** The building a department lives in: "gear:forge" and "gear:treasury" are both the Blacksmith. */
export type Place = 'home' | 'crew' | 'gear' | 'hire' | 'company' | 'town';
export const placeOf = (where: FeatureWhere): Place => where.split(':')[0] as Place;

/** Queued departments, still unread. */
export const isQueued = (c: CompanyState, id: FeatureId) => has(c, queueMark(id));

/** Unread departments that may still lead a pop-up memo: unread and not queued, in schedule order. */
export function memoCandidates(c: CompanyState): FeatureId[] {
  return pendingAnnouncements(c).filter(id => !isQueued(c, id));
}

/**
 * What the next pop-up memo carries: the most relevant candidate (a real department before an explain-only note, then
 * schedule order), plus at most one more from the same building. Empty when nothing is waiting.
 */
export function memoPick(c: CompanyState): FeatureId[] {
  const cands = memoCandidates(c);
  if (!cands.length) return [];
  const rank = (id: FeatureId) => (featureUnlock(id).explainOnly ? 1000 : 0) + (ORDER.get(id) ?? 0);
  const sorted = [...cands].sort((a, b) => rank(a) - rank(b));
  const lead = sorted[0]!;
  const place = placeOf(featureUnlock(lead).where);
  const mate = sorted.slice(1).find(id => placeOf(featureUnlock(id).where) === place);
  return mate ? [lead, mate] : [lead];
}

/** Queue every candidate the memo did not carry (idempotent). Called when a pop-up memo opens. */
export function queueRest(c: CompanyState, shown: readonly FeatureId[]): CompanyState {
  const add = memoCandidates(c).filter(id => !shown.includes(id)).map(queueMark).filter(m => !has(c, m));
  return add.length ? { ...c, seen: [...seenOf(c), ...add] } : c;
}

/** Skip the tour: queue everything waiting, once, so the skip produces no memo (the inbox holds them). */
export function queueSkipped(c: CompanyState): CompanyState {
  if (has(c, SKIP_QUEUED_MARK)) return c;
  const add = memoCandidates(c).map(queueMark).filter(m => !has(c, m));
  return { ...c, seen: [...seenOf(c), ...add, SKIP_QUEUED_MARK] };
}

/** Where a queued department is taught: its building, except Workplace Incidents, at the first raid end after it opens. */
export type Moment = { kind: 'place'; places: readonly Place[] } | { kind: 'raid_end' };
const RAID_END_TAUGHT: ReadonlySet<FeatureId> = new Set<FeatureId>(['incidents']);

/** The queued, unread departments to teach at this moment: one, or two from the same building (as a pop-up memo). */
export function contextDue(c: CompanyState, at: Moment): FeatureId[] {
  const due = pendingAnnouncements(c).filter(id => {
    if (!isQueued(c, id)) return false;
    const raidEnd = RAID_END_TAUGHT.has(id);
    return at.kind === 'raid_end' ? raidEnd : !raidEnd && at.places.includes(placeOf(featureUnlock(id).where));
  });
  if (!due.length) return [];
  const place = placeOf(featureUnlock(due[0]!).where);
  const mate = due.slice(1).find(id => placeOf(featureUnlock(id).where) === place);
  return mate ? [due[0]!, mate] : [due[0]!];
}
