/**
 * K1, M2 Expedition shell (docs/103 M2): the trip store's pure half, in the pattern of the Defense store
 * (src/shift/ui/store.ts). The engine (src/expedition/engine, H1's) is pure; this decides who moves next and how long the
 * presentation takes, and owns the trip's two saves. React lives in ExpeditionApp.tsx.
 *
 * Who advances each phase (no GO, nothing opens on its own):
 * - ready: the player's Roll, or Auto; the player may head home instead (leave early, docs/103 M2.8);
 * - travel: the game, once the day's walk has played on the road (resolving a day is not a choice);
 * - fork (docs/103 M2.10, the Defense walk rule): the player picks road A or B; Auto takes the engine's pick
 *   (H1's autoStep: camp when hurt, else treasure, a fight, camp);
 * - battle: the game, once the fight has played (S5's stage's Continue, or the road skirmish);
 * - offer: a gift always waits for the player, unless Auto and the policy "take the build match" are on (off by
 *   default; the engine's bestMatch); the one free reroll is the player's. A road event always waits (the lead:
 *   Auto stops at events);
 * - report: the player (the trip is banked once on arrival).
 * Auto's own choices are H1's `autoStep` (src/expedition/engine/auto.ts); the shell only decides when it may act.
 * Speed changes only the waits, never the sequence.
 */
import { EXPEDITION_PROFILE_KEY, TRIP_KEY, deserializeTrip, newExpeditionProfile, profilePool, serializeTrip, settleTrip, type ExpeditionProfile } from '../../../expedition/engine/save';
import { autoStep } from '../../../expedition/engine/auto';
import { choose, fight, leave, newTrip, pick, reroll, resolve, roll } from '../../../expedition/engine/trip';
import type { TravelerDef, TripCombatPort, TripState } from '../../../expedition/engine/types';
import { travelerMaxHp } from '../../../expedition/combat';
import type { KV, Speed } from '../store';

export type TripAction = { t: 'roll' } | { t: 'resolve' } | { t: 'choose'; branch: number } | { t: 'pick'; option: number } | { t: 'reroll' } | { t: 'fight' } | { t: 'leave' }
  /** Auto's own move this phase (H1's autoStep: the roll, the fork's road, the build match when the policy is on). */
  | { t: 'auto'; buildMatch: boolean };

/** Apply one action through the engine (an action that does not fit the phase returns the same state). */
export function applyTrip(s: TripState, a: TripAction, combat: TripCombatPort): TripState {
  switch (a.t) {
    case 'roll': return roll(s);
    case 'resolve': return resolve(s);
    case 'choose': return choose(s, a.branch);
    case 'pick': return pick(s, a.option, { maxHpOf: travelerMaxHp }); // a gift that changes max HP re-reads it
    case 'reroll': return reroll(s);
    case 'fight': return fight(s, combat);
    case 'leave': return leave(s);
    case 'auto': return autoStep(s, { combat, buildMatch: a.buildMatch, maxHpOf: travelerMaxHp });
  }
}

/** The step the game takes by itself now (after its wait), or null when it waits for the player. */
export function tripStep(s: TripState, auto: boolean, takeBuildMatch: boolean): TripAction | null {
  switch (s.phase.t) {
    case 'travel': return { t: 'resolve' };
    case 'battle': return { t: 'fight' };
    case 'ready': return auto ? { t: 'auto', buildMatch: takeBuildMatch } : null;
    case 'fork': return null; // the lead (H1 fh-h1-020): Auto pauses at forks, as Defense does (DA-067)
    case 'offer': return auto && takeBuildMatch && s.phase.offer.kind === 'gift' ? { t: 'auto', buildMatch: true } : null;
    default: return null; // report: the player's
  }
}

/** Presentation timing (ms at 1×): the day's walk, a beat before Auto rolls or takes the policy's pick. */
export const TRIP_TIMING = { walk: 700, autoRoll: 700, autoPick: 900 } as const;
export function tripWaitMs(s: TripState, speed: Speed): number {
  const ms = s.phase.t === 'travel' ? TRIP_TIMING.walk : s.phase.t === 'offer' || s.phase.t === 'fork' ? TRIP_TIMING.autoPick : TRIP_TIMING.autoRoll;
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

/** A fresh trip on the road for a traveler in a job at their mastery rank; offers draw from the profile's gift pool
 *  (docs/103 M2.5: 16 from the first trip, 6 more through mastery ranks; H1's profilePool). */
export function startTrip(traveler: TravelerDef, job: string, rank: number, seed: string, profile?: ExpeditionProfile): TripState {
  return newTrip({ destination: 'road', traveler, job, rank, seed, tripId: `trip-${seed}`, maxHpOf: travelerMaxHp, ...(profile ? { pool: profilePool(profile) } : {}) });
}
