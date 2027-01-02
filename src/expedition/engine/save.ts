/**
 * Hero Expedition persistence (M2 groundwork): the trip's own save and the profile it banks into. Isolated keys (never
 * the live game's). Settlement is idempotent per trip id, so a reload can't pay twice.
 */
import { DESTINATIONS, EVENTS, MASTERY, type GearDrop } from './content';
import { GIFTS, giftPool } from './gifts';
import type { DayKind, TripState } from './types';

export const TRIP_KEY = 'da:expedition:1';
export const EXPEDITION_PROFILE_KEY = 'da:expedition:profile:1';

/** Persistent progress across trips: Gold, job mastery XP per traveler and job, finds, and the settled trip ids. */
export interface ExpeditionProfile { v: 1; gold: number; mastery: Record<string, number>; finds: string[]; settled: string[]; trips: number; clears: number; bestDay: number;
  /** Boss gear banked for the shared Blacksmith (docs/103 M2 §9; M5). Optional only so older profiles still read. */
  gear?: GearDrop[] }
export const newExpeditionProfile = (): ExpeditionProfile => ({ v: 1, gold: 0, mastery: {}, finds: [], settled: [], trips: 0, clears: 0, bestDay: 0, gear: [] });

export const serializeTrip = (s: TripState): string => JSON.stringify(s);

// ---------------------------------------------------------------- reading saves back (H1 fh-h1-016, K1's ask)
/** Why a trip save could not be resumed (the shell shows prep with a one-line note, as Defense does). */
export type TripResumeFailure = 'empty' | 'corrupt' | 'version' | 'destination' | 'shape';
const KINDS: readonly DayKind[] = ['battle', 'elite', 'boss', 'treasure', 'camp', 'discovery', 'gift', 'event'];
const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const num = (x: unknown, min = -Infinity): x is number => typeof x === 'number' && Number.isFinite(x) && x >= min;
const int = (x: unknown, min = 0): x is number => num(x, min) && Number.isInteger(x);
const str = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const strs = (x: unknown): x is string[] => Array.isArray(x) && x.every(str);
const lines = (x: unknown): x is string[] => Array.isArray(x) && x.every(v => typeof v === 'string');
const gift = (x: unknown) => str(x) && x in GIFTS;
const kind = (x: unknown): x is DayKind => KINDS.includes(x as DayKind);

/**
 * A trip save read back and checked: the version, the destination (it must still exist) and the whole shape, every
 * gift and event id known. Never throws; on any doubt `state: null` and the reason. Saves from before fh-h1-014 (no
 * reroll count, no gear) read with 0 rerolls and no gear.
 */
export function readTrip(text: string | null | undefined): { state: TripState | null; failure?: TripResumeFailure } {
  if (!text) return { state: null, failure: 'empty' };
  let o: unknown;
  try { o = JSON.parse(text); } catch { return { state: null, failure: 'corrupt' }; }
  if (!isObj(o)) return { state: null, failure: 'corrupt' };
  if (o.v !== 1) return { state: null, failure: 'version' };
  if (typeof o.destination !== 'string' || !DESTINATIONS[o.destination]) return { state: null, failure: 'destination' };
  try {
    const e = o.earned;
    const s = { ...o, rerolls: int(o.rerolls) ? o.rerolls : 0, earned: isObj(e) ? { ...e, gear: Array.isArray(e.gear) ? e.gear : [] } : e } as Record<string, unknown>;
    return validTrip(s) ? { state: s as unknown as TripState } : { state: null, failure: 'shape' };
  } catch { return { state: null, failure: 'shape' }; }
}
/** The trip a save holds, or null (see `readTrip` for why). */
export function deserializeTrip(text: string | null): TripState | null { return readTrip(text).state; }

function validTrip(o: Record<string, unknown>): boolean {
  if (!str(o.tripId) || !num(o.rng) || !int(o.days, 1) || !int(o.day) || (o.day as number) > (o.days as number) || !int(o.rescues) || !int(o.rerolls) || !num(o.goldPct) || !int(o.seq) || !lines(o.log)) return false;
  const t = o.traveler;
  if (!isObj(t) || !str(t.id) || !str(t.classId) || !str(t.job) || !int(t.level, 1) || !int(t.rank) || t.rank > MASTERY.maxRank || !num(t.maxHp) || t.maxHp <= 0 || !num(t.hp, 0) || t.hp > t.maxHp || !num(t.energy, 0) || t.energy > 100) return false;
  if (!Array.isArray(o.gifts) || !o.gifts.every(gift)) return false;
  if (o.pool !== undefined && !(Array.isArray(o.pool) && o.pool.every(gift))) return false;
  const e = o.earned;
  if (!isObj(e) || !num(e.gold, 0) || !num(e.xp, 0) || !strs(e.finds) || !Array.isArray(e.gear) || !e.gear.every(g => isObj(g) && str(g.id) && int(g.day, 1))) return false;
  const p = o.phase;
  if (!isObj(p)) return false;
  const day = () => int(p.day, 1) && (p.day as number) <= (o.days as number), die = () => int(p.roll, 1) && (p.roll as number) <= 6;
  switch (p.t) {
    case 'ready': return true;
    case 'travel': return day() && die() && kind(p.kind) && (p.path === undefined || strs(p.path));
    case 'fork': return day() && die() && str(p.at) && int(p.stepsLeft, 1) && strs(p.landings) && p.landings.length === 2 && Array.isArray(p.pathA) && p.pathA.every(strs) && Array.isArray(p.kinds) && p.kinds.length === 2 && p.kinds.every(kind);
    case 'offer': {
      const f = p.offer;
      if (!day() || !isObj(f) || !strs(f.options) || f.options.length === 0) return false;
      return f.kind === 'gift' ? f.options.every(gift) : f.kind === 'event' && str(f.id) && !!EVENTS[f.id] && f.options.every(x => EVENTS[f.id as string]!.options.some(e2 => e2.id === x));
    }
    case 'battle': return day() && (p.kind === 'battle' || p.kind === 'elite' || p.kind === 'boss') && str(p.seed) && Array.isArray(p.foes) && p.foes.length > 0 && p.foes.every(f => isObj(f) && str(f.kind) && int(f.level, 1));
    case 'report': return p.result === 'clear' || p.result === 'loss' || p.result === 'leave';
    default: return false;
  }
}

/** The profile a save holds, or a new one (never throws): every number checked, bad mastery entries dropped. */
/** The profile a save holds, or null and why (a newer build's save says 'version': never replace it, src/saves/guard.ts). */
export function readExpeditionProfileChecked(text: string | null | undefined): { state: ExpeditionProfile | null; failure?: 'empty' | 'corrupt' | 'version' | 'shape' } {
  if (!text) return { state: null, failure: 'empty' };
  let p: unknown;
  try { p = JSON.parse(text); } catch { return { state: null, failure: 'corrupt' }; }
  if (!isObj(p)) return { state: null, failure: 'corrupt' };
  if (p.v !== 1) return { state: null, failure: 'version' };
  if (!num(p.gold, 0) || !isObj(p.mastery) || !strs(p.finds) || !strs(p.settled) || !int(p.trips) || !int(p.clears) || !int(p.bestDay)) return { state: null, failure: 'shape' };
  return { state: readExpeditionProfile(text) };
}
/** The profile a save holds, or a fresh one (older callers; a newer build's save also reads fresh here, so write through
 *  `guardedKV`, which never replaces it). */
export function readExpeditionProfile(text: string | null | undefined): ExpeditionProfile {
  if (!text) return newExpeditionProfile();
  try {
    const p: unknown = JSON.parse(text);
    if (!isObj(p) || p.v !== 1 || !num(p.gold, 0) || !isObj(p.mastery) || !strs(p.finds) || !strs(p.settled) || !int(p.trips) || !int(p.clears) || !int(p.bestDay)) return newExpeditionProfile();
    const mastery = Object.fromEntries(Object.entries(p.mastery).filter(([, v]) => num(v, 0))) as Record<string, number>;
    const gear = Array.isArray(p.gear) ? (p.gear.filter(g => isObj(g) && str(g.id) && int(g.day, 1)) as unknown as GearDrop[]) : [];
    return { v: 1, gold: p.gold, mastery, finds: p.finds, settled: p.settled.slice(-200), trips: p.trips, clears: p.clears, bestDay: p.bestDay, gear };
  } catch { return newExpeditionProfile(); }
}

const masteryKey = (traveler: string, job: string) => `${traveler}:${job}`;
/** A traveler's mastery rank in a job (0–MASTERY.maxRank). */
export const masteryRank = (p: ExpeditionProfile, traveler: string, job: string): number =>
  Math.min(MASTERY.maxRank, Math.floor((p.mastery[masteryKey(traveler, job)] ?? 0) / MASTERY.xpPerRank));

/** The profile's total mastery ranks, over every traveler and job (the gift unlocks read this). */
export const totalRanks = (p: ExpeditionProfile): number =>
  Object.values(p.mastery).reduce((t, xp) => t + Math.min(MASTERY.maxRank, Math.floor(xp / MASTERY.xpPerRank)), 0);
/** The gifts this profile's next trip may offer (pass to newTrip's `pool`). */
export const profilePool = (p: ExpeditionProfile): string[] => giftPool(totalRanks(p));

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
    gear: [...(p.gear ?? []), ...(s.earned.gear ?? [])],
  };
}
