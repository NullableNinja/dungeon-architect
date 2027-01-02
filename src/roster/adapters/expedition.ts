/** Expeditions on the roster (M5): the traveler is a roster hero; a settled trip pays the wallet, the Blacksmith, the
 *  job's mastery and the shared level curve (L-06). */
import { DESTINATIONS, MASTERY } from '../../expedition/engine/content';
import type { TravelerDef, TripState } from '../../expedition/engine/types';
import { bankGear } from '../engine/blacksmith';
import { travelerMaxHp } from '../../expedition/combat';
import { statModsOf } from '../api';
import type { MaxHpOf } from '../../expedition/engine/trip';
import { deposit, grantMastery, grantXp } from '../engine/roster';
import type { RosterState } from '../engine/types';

/** Shared-curve XP for each point of the trip's mastery XP (L-06: the traveler levels on the shared curve). */
/** docs/103 L-06a: 1 shared hero XP per mastery point (4 made Expeditions ~3.3× the other modes' XP/h). */
export const HERO_XP_PER_MASTERY = 1;

export function travelerFromRoster(r: RosterState, heroId: string): { traveler: TravelerDef; job: string; rank: number } | null {
  const h = r.heroes.find(x => x.id === heroId);
  if (!h) return null;
  const rank = Math.min(MASTERY.maxRank, Math.floor((h.mastery[h.job] ?? 0) / MASTERY.xpPerRank));
  return { traveler: { id: h.id, classId: h.classId, level: h.level }, job: h.job, rank };
}
/** The trip's `maxHpOf` for a roster hero: the traveler's max HP with the roster's mods (pair with `expeditionCombatWith`). */
export const travelerMaxHpFrom = (r: RosterState, heroId: string): MaxHpOf => (t, gifts) => travelerMaxHp(t, gifts, statModsOf(r, heroId));

export function settleTrip(r: RosterState, s: TripState): RosterState {
  if (s.phase.t !== 'report' || r.settled.includes(`expedition:${s.tripId}`)) return r;
  let out = deposit(r, { source: 'expedition', id: s.tripId, gold: s.earned.gold });
  out = bankGear(out, s.earned.gear ?? []);
  out = grantMastery(out, s.traveler.id, s.traveler.job, s.earned.xp);
  const content = DESTINATIONS[s.destination]?.foeLevel(Math.max(1, s.day)) ?? 1;
  return grantXp(out, s.traveler.id, s.earned.xp * HERO_XP_PER_MASTERY, content);
}
