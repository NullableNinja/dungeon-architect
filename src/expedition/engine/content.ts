/**
 * Hero Expedition content (M2 groundwork): jobs, one destination, events and the tunables. Data-driven (DA-015); ids are
 * roles, never canon names (handoff §7). Values are examples to tune with the sim (src/expedition/sim).
 */
import type { DayKind } from './types';

/** Trip tunables. */
export const TRIP = {
  days: 30,
  /** DA-041: one free resurrection per trip, at this share of max HP, in the same battle. */
  rescues: 1, rescueHpPct: 30,
  campHealPct: 0.22,
  treasureGold: (day: number, roll: number) => 8 + roll * 3 + Math.floor(day / 3),
  battleGold: (day: number, roll: number) => 10 + roll * 2 + Math.floor(day / 2),
  bossGold: 72, clearGold: 150,
  xpBattle: 1, xpBoss: 3, xpClear: 10,
};

/** Job mastery (DA-027, DA-031): XP per rank, the rank cap, the stat bonus per rank, and the rank that unlocks the job's
 *  signature gift at the start of every trip. */
export const MASTERY = { xpPerRank: 12, maxRank: 5, statPctPerRank: 3, signatureAt: 3 };

export interface JobDef {
  id: string;
  /** Stat changes for the trip, percent (hp, atk, def, res) or points (crit). */
  stats: Partial<Record<'hp' | 'atk' | 'mag' | 'def' | 'res' | 'spd' | 'crit' | 'dodge', number>>;
  /** Gifts the job starts every trip with. */
  start: string[];
  /** The gift mastery rank `MASTERY.signatureAt` adds at the start. */
  signature: string;
}
/** Four starting jobs: a tank, a striker, a caster and a guard. */
export const JOBS: Record<string, JobDef> = {
  // fh-h1-009: balanced so every job's first trip clears 40–55% (the lead); the warden's shield moved to its signature.
  vanguard:    { id: 'vanguard',    stats: { hp: 26, def: 12 },   start: [],                  signature: 'bubble' },
  duelist:     { id: 'duelist',     stats: { atk: 16, crit: 12 }, start: [],                  signature: 'frenzy' },
  stormcaller: { id: 'stormcaller', stats: {},                    start: ['opening_thunder'], signature: 'arc_jump' },
  warden:      { id: 'warden',      stats: { hp: 5, res: 5 },     start: ['retribution'],     signature: 'bubble' },
};

export interface DestinationDef {
  id: string;
  days: number;
  /** Fixed days (everything else is rolled): gift offers, events, discoveries, guaranteed fights, elites, bosses. */
  giftDays: number[]; eventDays: number[]; discoveryDays: number[]; battleDays: number[]; eliteDays: number[]; bossDays: number[];
  /** Monster pools by third of the trip (production MonsterIds), and each third's boss. */
  pools: string[][]; bosses: string[];
  /** The foes' level on a day. */
  foeLevel: (day: number) => number;
  /** Scripted gift offers by day (the design's teaching choices), used when every option is eligible; else drawn. */
  fixedOffers?: Record<number, string[]>;
  /** Strength of each region's boss and of elite foes (the mid-trip checks), multiplying the adapter's own scaling. */
  bossScale: number[]; eliteScale: number;
}
/** The first destination: a road in three regions, a boss at the end of each (days 10, 20, 30). */
export const DESTINATIONS: Record<string, DestinationDef> = {
  road: {
    id: 'road', days: 30,
    giftDays: [2, 6, 9, 12, 15, 18, 22, 26, 29], eventDays: [8, 23], discoveryDays: [5, 21],
    battleDays: [1, 4, 7, 17, 24, 28], eliteDays: [13], bossDays: [10, 20, 30],
    pools: [['slime_intern', 'goblin_grunt', 'imp_marketing'], ['skeleton_clerk', 'spider_hr', 'goblin_shaman'], ['mimic_accountant', 'ogre_bouncer', 'gremlin_it']],
    bosses: ['ogre_bouncer', 'cultist_compliance_officer', 'dragon_cfo'],
    foeLevel: day => 1 + Math.floor((day - 1) / 2),
    // The design's test (GAMEPLAY_AND_ECONOMY, Hero Expeditions): on day 12, a bounce to every foe or healing on hits.
    fixedOffers: { 12: ['arc_jump', 'vampiric_grip'] },
    // fh-h1-009 (the lead: days 11–25 should matter): the day-13 elite and the day-20 boss are the mid-trip checks; the
    // day-30 boss is softer, so the trip isn't one coin flip at the end.
    bossScale: [1, 1.7, 0.75], eliteScale: 1.5,
  },
};

/** A rolled day's kind when no fixed day applies: 1–2 a pair of foes, 3 a fight (a trio after day 7), 4 camp, 5–6 treasure. */
export function rolledKind(roll: number): DayKind {
  return roll <= 3 ? 'battle' : roll === 4 ? 'camp' : 'treasure';
}

/** Road events (a choice of two): the trade each offers. */
export interface EventDef { id: string; options: { id: string; heal?: number; goldPct?: number; energy?: number; gift?: string }[] }
export const EVENTS: Record<string, EventDef> = {
  lunch: { id: 'lunch', options: [{ id: 'feast', heal: 0.4 }, { id: 'share', goldPct: 50 }] },
  broth: { id: 'broth', options: [{ id: 'rest', heal: 0.3 }, { id: 'spice', energy: 100 }] },
};
/** The event on each event day, in order. */
export const EVENT_ORDER = ['lunch', 'broth'];
