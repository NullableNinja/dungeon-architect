/**
 * v1.0 S3: the small, eager half of the free trial shifts: is this monster on trial, the repaired list, and the end-of-raid
 * tick `finishRaid` calls. Kept tiny so the raid (in the entry chunk) doesn't pull in the Recruit rules; startTrial,
 * keepTrial and sendHome live in trials.ts, loaded with the Monster Mixer.
 */
import type { CompanyState, TrialShift } from './company';
import { unstation } from './dungeon';

export const onTrial = (c: Pick<CompanyState, 'trials'>, uid: string): boolean =>
  Array.isArray(c.trials) && c.trials.some(t => !!t && t.uid === uid);

/** The trials a save holds, repaired: well-formed, one per monster still on the payroll. */
export function trialsOf(c: Pick<CompanyState, 'trials' | 'monsters'>): TrialShift[] {
  if (!Array.isArray(c.trials)) return [];
  const here = new Set(c.monsters.map(m => m.uid)), seen = new Set<string>();
  const ok = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  return c.trials.filter((t): t is TrialShift => !!t && typeof t.uid === 'string' && here.has(t.uid) && !seen.has(t.uid) && ok(t.fee) && ok(t.raids) && !!seen.add(t.uid))
    .map(t => ({ uid: t.uid, fee: Math.round(t.fee), raids: Math.floor(t.raids), ...(t.ended ? { ended: true } : {}) }));
}
export const withTrials = (c: CompanyState, trials: TrialShift[]): CompanyState => {
  const { trials: _drop, ...rest } = c;
  return trials.length ? { ...rest, trials } : rest;
};

/**
 * The end of a raid (one line in `finishRaid`): every running trial has worked its shift; it ends, and the monster goes
 * to the break room to wait for keep or send home. A save with no trials comes back unchanged (the same object).
 */
export function tickTrials(c: CompanyState): CompanyState {
  const trials = trialsOf(c);
  if (!trials.length) return c;
  let next: CompanyState = c;
  const ticked = trials.map(t => {
    if (t.ended) return t;
    const raids = t.raids + 1;
    if (raids < 1) return { ...t, raids };
    next = unstation(next, t.uid);
    return { ...t, raids, ended: true };
  });
  return withTrials(next, ticked);
}
