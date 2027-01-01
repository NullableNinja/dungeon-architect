/**
 * Hero Expedition persistence (M2 groundwork): the trip's own save and the profile it banks into. Isolated keys (never
 * the live game's). Settlement is idempotent per trip id, so a reload can't pay twice.
 */
import { MASTERY } from './content';
import type { TripState } from './types';

export const TRIP_KEY = 'da:expedition:1';
export const EXPEDITION_PROFILE_KEY = 'da:expedition:profile:1';

/** Persistent progress across trips: Gold, job mastery XP per traveler and job, finds, and the settled trip ids. */
export interface ExpeditionProfile { v: 1; gold: number; mastery: Record<string, number>; finds: string[]; settled: string[]; trips: number; clears: number; bestDay: number }
export const newExpeditionProfile = (): ExpeditionProfile => ({ v: 1, gold: 0, mastery: {}, finds: [], settled: [], trips: 0, clears: 0, bestDay: 0 });

export const serializeTrip = (s: TripState): string => JSON.stringify(s);
export function deserializeTrip(text: string | null): TripState | null {
  if (!text) return null;
  try { const s = JSON.parse(text); return s && s.v === 1 && s.phase && s.traveler ? (s as TripState) : null; } catch { return null; }
}

const masteryKey = (traveler: string, job: string) => `${traveler}:${job}`;
/** A traveler's mastery rank in a job (0–MASTERY.maxRank). */
export const masteryRank = (p: ExpeditionProfile, traveler: string, job: string): number =>
  Math.min(MASTERY.maxRank, Math.floor((p.mastery[masteryKey(traveler, job)] ?? 0) / MASTERY.xpPerRank));

/** Bank a finished trip once: its Gold, finds and the job's mastery XP (collected rewards are kept on a loss, DA-041). */
export function settleTrip(p: ExpeditionProfile, s: TripState): ExpeditionProfile {
  if (s.phase.t !== 'report' || p.settled.includes(s.tripId)) return p;
  const key = masteryKey(s.traveler.id, s.traveler.job);
  return {
    ...p, gold: p.gold + s.earned.gold,
    mastery: { ...p.mastery, [key]: (p.mastery[key] ?? 0) + s.earned.xp },
    finds: [...new Set([...p.finds, ...s.earned.finds])],
    settled: [...p.settled, s.tripId].slice(-200), trips: p.trips + 1,
    clears: p.clears + (s.phase.result === 'clear' ? 1 : 0), bestDay: Math.max(p.bestDay, s.day),
  };
}
