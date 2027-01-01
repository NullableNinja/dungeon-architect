/**
 * Hero Expedition (M2 groundwork, docs/99 §M2; DA-004, 005, 027, 035, 039, 041, 062): the engine contract. Pure data, no
 * DOM, storage or time. One traveler, a 30-day trip, one roll a day. Display text lives in content; ids are stable and
 * name roles, never canon characters.
 */

/** What a day holds. */
export type DayKind = 'battle' | 'elite' | 'boss' | 'treasure' | 'camp' | 'discovery' | 'gift' | 'event';

/** A traveler: a hero role (a production class), a job, a level. */
export interface TravelerDef { id: string; classId: string; level: number }

/** Run-state of the traveler (DA-039: HP and energy carry between fights and through saves). */
export interface TravelerState { id: string; classId: string; job: string; level: number; /** Job mastery rank (0–MASTERY.maxRank), fixed for the trip. */ rank: number; hp: number; maxHp: number; energy: number }

/** A monster the traveler meets (production MonsterId) at a level. */
export interface Foe { kind: string; level: number; boss?: boolean; /** Strength multiplier for this fight (a boss's or the elite's, from the destination). */ scale?: number }

export type Offer =
  | { kind: 'gift'; options: string[] }
  | { kind: 'event'; id: string; options: string[] };

export type Phase =
  | { t: 'ready' }                                                            // waiting for the day's roll
  | { t: 'travel'; day: number; roll: number; kind: DayKind; /** The day road's tiles walked (rolled days; fh-h1-014). */ path?: string[] } // rolled; the day not yet resolved (the UI walks)
  /** DA-067 at a fork, in the Defense shape (S2's road scene): the fork's node `at`, the steps left, each branch's landing node
   *  and `pathA` ([0] the path to the fork, [1..] each branch's path to its landing), plus each landing's day kind. */
  | { t: 'fork'; day: number; roll: number; at: string; stepsLeft: number; landings: [string, string]; pathA: string[][]; kinds: DayKind[] }
  | { t: 'offer'; day: number; offer: Offer }                                 // a choice (pauses Auto)
  | { t: 'battle'; day: number; kind: 'battle' | 'elite' | 'boss'; foes: Foe[]; seed: string }
  | { t: 'report'; result: 'clear' | 'loss' | 'leave' };

export interface TripState {
  v: 1;
  tripId: string;
  destination: string;
  rng: number;
  /** Days spent (0 before the first roll; the trip ends after day `days`). */
  day: number;
  days: number;
  traveler: TravelerState;
  /** This trip's gifts in the order taken (they expire with the trip). */
  gifts: string[];
  /** Free resurrections left (DA-041: one per trip, at 30% HP, in the same battle). */
  rescues: number;
  /** Free gift rerolls left (docs/103 M2 §4: one per trip). */
  rerolls: number;
  /** The gifts this trip may offer (the profile's unlocks, docs/103 M2 §5); absent = every gift. */
  pool?: string[];
  phase: Phase;
  /** Earned this trip; banked once at settlement. `clear` is paid only on a cleared trip. */
  earned: { gold: number; xp: number; finds: string[]; /** One per boss beaten (docs/103 M2 §9). Absent on states from before it. */ gear?: import('./content').GearDrop[] };
  /** Gold multiplier from gifts and events (Harvest), percent. */
  goldPct: number;
  seq: number;
  log: string[];
}

/** What the combat port returns; the engine applies it. */
export interface TripFightOutcome {
  won: boolean;
  /** The traveler after the fight (HP in the trip's own units, energy 0–100). */
  traveler: { hp: number; energy: number };
  /** Free resurrections the fight used (the production revive mechanic: the same battle continues). */
  rescuesUsed: number;
  log: string[];
}

/** Combat is injected: production simulateBattle through src/expedition/combat.ts, or a stub in tests. */
export interface TripCombatPort {
  fight(traveler: TravelerState, foes: Foe[], seed: string, gifts: readonly string[], rescues: number): TripFightOutcome;
}
