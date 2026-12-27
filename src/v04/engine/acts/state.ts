// C3 (docs/90_THREE_ACTS.md; ChatGPT's content, content/acts/acts.json): the company's three acts, preview-only behind
// the `acts` switch. Tommy's ruling 2026-12-27, soft gates:
//  - Act 1 (monsters): the Tavern (the hero side) stays closed until the HQ Dungeon 3 clear;
//  - Act 2 (heroes): no hard block; GO pushes towards the rival ladder until rivalLadder.best ≥ 10, which closes the act;
//  - Act 3 (both): GO alternates its side preference between the hero and monster sides.
// This module is the save slice and the Tavern gate only (a leaf: the intro engine imports it). The rules (sync, the
// beat triggers, GO's row) are in sync.ts; the copy (acts.json) loads only with the lazy acts layer (ui/acts).
// Switch off: nothing here changes anything, and a saved slice is kept, not deleted.
import type { CompanyState } from '../company';
import { featureOn } from '../features';

export type ActNo = 1 | 2 | 3;
/** The act gates (acts.json `gate`; tests/v1-acts.test.ts checks they match): Act 1 ends at the HQ Dungeon 3 clear, Act 2 at ladder level 10. */
export const ACT_GATES = { dungeonsCleared: 3, ladderBest: 10 } as const;

/** Where the company stood when an act began (Act 3's "cap raised" and "first defense / trip" beats count from here). */
export interface ActMark { raids: number; trips: number; deepest: number; ladder: number }
export interface ActsState {
  act: ActNo;
  /** Cards (`a1.intro`, `a1.outro`, …) and beats (`a1:0` … `a3:5`) already shown or dropped, by id. */
  seen?: string[];
  /** The counts when the current act began. */
  at?: ActMark;
  /** The side of the last finished assignment (a defense played to the end, or a filed trip or ladder level), for GO in Act 3. */
  last?: 'monster' | 'hero';
  /** Defenses finished and trips filed when the slice last looked (to spot a newly finished one). */
  work?: { raids: number; trips: number };
  /** Act 3: a defense and a trip finished during it. */
  joint?: { defense?: true; trip?: true };
  /** The act whose earlier acts' leftovers were last tidied (items.ts `actsTidy`, run by the lazy layer). */
  tidied?: ActNo;
  /** Set on a pre-acts save's first slice: the layer marks its past as seen, then clears it. */
  migrated?: true;
}

export const actsOn = (): boolean => featureOn('acts');
export const actSeen = (s: Pick<ActsState, 'seen'> | null | undefined, id: string) => !!s?.seen?.includes(id);
/** A brand-new company's slice: Act 1 (`briefed`: the walkthrough's premise card carries Act 1's opening card). */
export const newActs = (briefed = false): ActsState => ({ act: 1, seen: briefed ? ['a1.intro'] : [], work: { raids: 0, trips: 0 } });

/**
 * Whether the Tavern was open before the acts: every save except one still inside the Dungeon 1 walkthrough (the same
 * test as `introActive`, written out so the intro engine can import this module without a cycle).
 */
export const tavernWasOpen = (c: Pick<CompanyState, 'intro'>): boolean => !(featureOn('intro') && c.intro && !c.intro.done && !c.intro.skipped);

/**
 * The act the company is in now (null while the switch is off). A pre-acts save that sync has not migrated yet reads as
 * Act 2 or later whenever its Tavern was already open, so the gate never closes a door the player had.
 */
export function actNow(c: CompanyState): ActNo | null {
  if (!actsOn()) return null;
  if (c.acts) return c.acts.act;
  if ((c.rivalLadder?.best ?? 0) >= ACT_GATES.ladderBest) return 3;
  return tavernWasOpen(c) ? 2 : 1;
}

/** Whether the acts let the player into a building now: the Tavern waits for Act 2. Everything else keeps its own rules. */
export function actsAllows(c: CompanyState, building: 'tavern'): boolean {
  const act = actNow(c);
  if (act === null) return true;
  return building === 'tavern' ? act >= 2 : true;
}

/** Repair a loaded slice (pure; registered in save repair). Junk → absent (migrated again on the next sync). */
export function repairActs(raw: unknown): ActsState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const o = raw as Record<string, unknown>;
  if (o.act !== 1 && o.act !== 2 && o.act !== 3) return undefined;
  const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
  const obj = (x: unknown) => (x && typeof x === 'object' && !Array.isArray(x) ? x as Record<string, unknown> : null);
  const w = obj(o.work), a = obj(o.at), j = obj(o.joint) ?? {};
  const seen = Array.isArray(o.seen) ? [...new Set(o.seen.filter((x): x is string => typeof x === 'string' && /^a[123](\.intro|\.outro|:[0-5])$/.test(x)))] : [];
  const joint = { ...(j.defense === true ? { defense: true as const } : {}), ...(j.trip === true ? { trip: true as const } : {}) };
  return {
    act: o.act, seen,
    ...(a ? { at: { raids: n(a.raids), trips: n(a.trips), deepest: n(a.deepest), ladder: n(a.ladder) } } : {}),
    ...(w ? { work: { raids: n(w.raids), trips: n(w.trips) } } : {}),
    ...(o.last === 'monster' || o.last === 'hero' ? { last: o.last } : {}),
    ...(Object.keys(joint).length ? { joint } : {}),
    ...(o.tidied === 1 || o.tidied === 2 || o.tidied === 3 ? { tidied: o.tidied } : {}),
    ...(o.migrated === true ? { migrated: true as const } : {}),
  };
}
