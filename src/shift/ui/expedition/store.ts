/**
 * K1, M2 Expedition shell (docs/103 M2): the trip store's pure half, in the pattern of the Defense store
 * (src/shift/ui/store.ts). The engine (src/expedition/engine, H1's) is pure; this decides who moves next and how long the
 * presentation takes, and owns the trip's two saves. React lives in ExpeditionApp.tsx.
 *
 * Who advances each phase (no GO, nothing opens on its own):
 * - ready: the player's Roll, or Auto; the player may head home instead (leave early, docs/103 M2.8);
 * - travel: the game, once the day's walk has played (resolving a day is not a choice);
 * - battle: the game, once the stage has played (the stage's Continue);
 * - offer: the player, always. Auto pauses, unless the player turned on the policy "take the build match" (off by
 *   default) and one option plays with the build (docs/103 M2.12). Events never auto-pick;
 * - report: the player (the trip is banked once on arrival).
 * Speed changes only the waits, never the sequence.
 */
import { EXPEDITION_PROFILE_KEY, TRIP_KEY, deserializeTrip, newExpeditionProfile, serializeTrip, settleTrip, type ExpeditionProfile } from '../../../expedition/engine/save';
import { choose, fight, leave, newTrip, pick, resolve, roll } from '../../../expedition/engine/trip';
import { forkChoice } from '../../../expedition/engine/auto';
import { interactsWith } from '../../../expedition/engine/gifts';
import type { TravelerDef, TripCombatPort, TripState } from '../../../expedition/engine/types';
import { travelerMaxHp } from '../../../expedition/combat';
import type { KV, Speed } from '../store';

export type TripAction = { t: 'roll' } | { t: 'resolve' } | { t: 'choose'; branch: number } | { t: 'pick'; option: number } | { t: 'fight' } | { t: 'leave' };

/** Apply one action through the engine (an action that does not fit the phase returns the same state). */
export function applyTrip(s: TripState, a: TripAction, combat: TripCombatPort): TripState {
  switch (a.t) {
    case 'roll': return roll(s);
    case 'resolve': return resolve(s);
    case 'choose': return choose(s, a.branch); // H1 fh-h1-016: the road's fork (DA-067)
    case 'pick': return pick(s, a.option, { maxHpOf: travelerMaxHp }); // a gift that changes max HP re-reads it
    case 'fight': return fight(s, combat);
    case 'leave': return leave(s);
  }
}

/**
 * The policy "take the build match": the option that plays with the gifts already held (the engine's `interactsWith`;
 * the engine's offer puts such a gift first when there is one), or null when none does (then the player picks).
 */
export function buildMatch(s: TripState): number | null {
  if (s.phase.t !== 'offer' || s.phase.offer.kind !== 'gift') return null;
  const i = s.phase.offer.options.findIndex(id => interactsWith(id, s.gifts).length > 0);
  return i >= 0 ? i : null;
}

/** The step the game takes by itself now (after its wait), or null when it waits for the player. */
export function tripStep(s: TripState, auto: boolean, takeBuildMatch: boolean): TripAction | null {
  switch (s.phase.t) {
    case 'travel': return { t: 'resolve' };
    case 'battle': return { t: 'fight' };
    case 'ready': return auto ? { t: 'roll' } : null;
    case 'fork': return auto ? { t: 'choose', branch: forkChoice(s) } : null; // H1 fh-h1-016: Auto walks forks as Defense's does
    case 'offer': { if (!auto || !takeBuildMatch) return null; const i = buildMatch(s); return i === null ? null : { t: 'pick', option: i }; }
    default: return null; // report: the player's
  }
}

/** Presentation timing (ms at 1×): the day's walk, a beat before Auto rolls or takes the policy's pick. */
export const TRIP_TIMING = { walk: 700, autoRoll: 700, autoPick: 900 } as const;
export function tripWaitMs(s: TripState, speed: Speed): number {
  const ms = s.phase.t === 'travel' ? TRIP_TIMING.walk : s.phase.t === 'offer' ? TRIP_TIMING.autoPick : TRIP_TIMING.autoRoll;
  return Math.round(ms / speed);
}

// ---------------------------------------------------------------- saves
export const loadTrip = (kv: KV): TripState | null => deserializeTrip(kv.getItem(TRIP_KEY));
/** The trip to resume; `failed` when a save was there but can't be read back (the shell shows prep with a note). */
export function resumeTrip(kv: KV): { state: TripState | null; failed?: true } {
  const text = kv.getItem(TRIP_KEY), state = deserializeTrip(text);
  return state || !text ? { state } : { state: null, failed: true };
}
export const saveTrip = (kv: KV, s: TripState): void => kv.setItem(TRIP_KEY, serializeTrip(s));
export const clearTrip = (kv: KV): void => kv.removeItem(TRIP_KEY);

const num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
/** The banked profile, or a new one for anything unreadable (bad mastery entries dropped). */
export function loadExpeditionProfile(kv: KV): ExpeditionProfile {
  try {
    const p = JSON.parse(kv.getItem(EXPEDITION_PROFILE_KEY) ?? 'null');
    if (!p || p.v !== 1 || !num(p.gold) || typeof p.mastery !== 'object' || !Array.isArray(p.settled)) return newExpeditionProfile();
    const mastery = Object.fromEntries(Object.entries(p.mastery as Record<string, unknown>).filter(([, v]) => num(v) && v >= 0)) as Record<string, number>;
    return { ...newExpeditionProfile(), ...p, mastery };
  } catch { return newExpeditionProfile(); }
}
export const saveExpeditionProfile = (kv: KV, p: ExpeditionProfile): void => kv.setItem(EXPEDITION_PROFILE_KEY, JSON.stringify(p));
/** Bank a finished trip once (settleTrip is idempotent by trip id); returns the profile to show. */
export function bankTrip(kv: KV, s: TripState): ExpeditionProfile {
  const before = loadExpeditionProfile(kv), after = settleTrip(before, s);
  if (after !== before) saveExpeditionProfile(kv, after);
  return after;
}

/** A fresh trip on the road for a traveler in a job at their mastery rank. */
export function startTrip(traveler: TravelerDef, job: string, rank: number, seed: string): TripState {
  return newTrip({ destination: 'road', traveler, job, rank, seed, tripId: `trip-${seed}`, maxHpOf: travelerMaxHp });
}
