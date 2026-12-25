// Competitor Analysis v2 (docs/58 §16): the ids the save repair checks, without the libraries behind them. The event
// library (siteVisitEvents.json), the rivals (siteVisitRivals.json) and the copy load with the Site Visit screen's own
// chunk; the main game only needs to know which ids exist. Each library checks itself against this index on load.
import index from '../content/siteVisit/siteVisitIndex.json';

/** The CEOs' boardroom rules (docs/58 §8.3; siteVisitRivals.json). */
export type RuleId = 'lights_off' | 'aide_returns' | 'objection' | 'margin_call' | 'rollback' | 'no_departments' | 'please_hold' | 'due_diligence';
export const RULE_IDS: readonly RuleId[] = ['lights_off', 'aide_returns', 'objection', 'margin_call', 'rollback', 'no_departments', 'please_hold', 'due_diligence'];
/** The event buffs (siteVisitEvents.ts). */
export type BuffKind = 'atk' | 'def' | 'spd' | 'hp' | 'rest' | 'odds' | 'shop' | 'eliteHp' | 'eliteHit' | 'foeHit' | 'xp' | 'foes' | 'dept'
  | 'skipFight' | 'noFights' | 'double' | 'suspend'
  /** v2 P7: no passive cards are dealt (the Exclusivity Deal). */
  | 'noPassives';
export const BUFF_KINDS: readonly BuffKind[] = ['atk', 'def', 'spd', 'hp', 'rest', 'odds', 'shop', 'eliteHp', 'eliteHit', 'foeHit', 'xp', 'foes', 'dept', 'skipFight', 'noFights', 'double', 'suspend', 'noPassives'];
/** The prize ladder's tiers (siteVisitEvents.json `prizes.tiers`). */
export const PRIZE_TIER_IDS: readonly string[] = ['blank', 'small', 'medium', 'large'];
/** v1's five mysteries (a v1 save waiting at one loads as an event, M1–M5). */
export const MYSTERY_IDS = ['suggestion_box', 'wellness', 'non_compete', 'rivals', 'rumour'] as const;
export type MysteryId = typeof MYSTERY_IDS[number];
/** Every event id in the library. */
export const EVENT_IDS: readonly string[] = index.events;
const EVENT_SET = new Set(EVENT_IDS);
export const isEventId = (id: unknown): id is string => typeof id === 'string' && EVENT_SET.has(id);
