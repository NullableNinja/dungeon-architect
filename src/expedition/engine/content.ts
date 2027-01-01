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
  /** Docs/103 M2 §4: free gift rerolls per trip. */
  rerolls: 1,
  campHealPct: 0.22,
  // docs/103 L-08: ×0.75 until real trip times are measured (one adventure Gold wallet, every mode within 1.5×).
  treasureGold: (day: number, roll: number) => Math.round(0.75 * (8 + roll * 3 + Math.floor(day / 3))),
  battleGold: (day: number, roll: number) => Math.round(0.75 * (10 + roll * 2 + Math.floor(day / 2))),
  bossGold: 54, clearGold: 110,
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
  // fh-h1-014: re-balanced with the ultimates, forks and the 16-gift starting pool (the same band). The stormcaller's
  // signature is Second Wind: with Arc Jump (the weaker day-12 pick) its mastered traveler stalled near 75%.
  vanguard:    { id: 'vanguard',    stats: { hp: 14, def: 10 },   start: [],                  signature: 'bubble' },
  duelist:     { id: 'duelist',     stats: { atk: 16, crit: 12 }, start: [],                  signature: 'frenzy' },
  stormcaller: { id: 'stormcaller', stats: { hp: -5 },            start: ['opening_thunder'], signature: 'second_wind' },
  warden:      { id: 'warden',      stats: { hp: -3, res: 5 },    start: ['retribution'],     signature: 'bubble' },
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
  /**
   * H1 fh-h1-014 (docs/103 M2 §10): a rolled day is a short road of `roadLength` tiles (kinds `rolledKind(1…)`) that the
   * roll walks; on `forkDays` the road splits at the start and the second branch is `altRoad`, both landings shown
   * (DA-067). Fixed days ignore it (their landmark is the day).
   */
  roadLength: number; forkDays: number[]; altRoad: DayKind[];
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
    // A fork about once a week, on rolled days; every roll's two landings differ.
    roadLength: 6, forkDays: [3, 14, 19, 27], altRoad: ['treasure', 'camp', 'treasure', 'battle', 'battle', 'camp'],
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

/**
 * H1 fh-h1-014 (docs/103 M2 §9): one gear drop per boss, from that region's list (seeded). Banked on the expedition
 * profile until the shared Blacksmith (M5) takes it. Ids are roles; stats come with M5.
 */
export const GEAR: string[][] = [
  ['bouncer_buckler', 'lucky_lanyard'],
  ['compliance_seal', 'audit_gloves'],
  ['dragon_scale_vest', 'golden_parachute'],
];
export interface GearDrop { id: string; /** The boss's day. */ day: number; /** `${destination}:boss${region}` */ from: string; trip: string }

/**
 * H1 fh-h1-014 (docs/103 M2 §3): each job's ultimate. It fires by itself when the traveler's energy reaches 100, as a
 * combat-adapter strike between two stretches of the production battle (src/expedition/combat.ts); energy goes to 0.
 * `power` multiplies the traveler's best of attack and magic; `hit` is one foe (the weakest alive) or all; `shieldPct`
 * and `healPct` are of max HP. Names are working copy.
 */
export interface UltimateDef { id: string; name: string; text: string; hit: 'one' | 'all'; power: number; shieldPct?: number; healPct?: number }
export const ULTIMATES: Record<string, UltimateDef> = {
  vanguard:    { id: 'bulwark',     name: 'Bulwark',     text: 'Slam one foe and raise a shield of 15% max HP.', hit: 'one', power: 1.5, shieldPct: 15 },
  duelist:     { id: 'final_cut',   name: 'Final Cut',   text: 'One huge strike on the weakest foe.',            hit: 'one', power: 6 },
  stormcaller: { id: 'thunderfall', name: 'Thunderfall', text: 'Lightning on every foe.',                         hit: 'all', power: 3.5 },
  warden:      { id: 'judgement',   name: 'Judgement',   text: 'Strike every foe and heal 10% max HP.',           hit: 'all', power: 0.8, healPct: 10 },
};
