/**
 * Hero Expedition gifts (DESIGN §6.3, DA-062): run-only abilities that interact. Data-driven. Each gift is a list of
 * effects the combat adapter turns into production battle rules (run skills with a cadence, BattleMods, the CA "Merger
 * hooks"), so combinations are the production engine's own interactions:
 * - lightning shocks (+25% damage taken), and Arc Jump makes it hit every foe;
 * - ice freezes, and Frostbite makes a frozen foe take more from every hit;
 * - crits bleed with Paper Trail; thorns shock with Static Charge; poison heals with Leech.
 * Prerequisites say which gift upgrades which; synergy tags say which gifts play together (shown on each offer).
 * Bounded by construction: skills fire on the traveler's own actions and never trigger each other, thorns never chain.
 * Names and texts are working copy (no canon).
 */
import { int } from '../../shift/engine/rng';

export type GiftEffect =
  /** A production run skill: fires every `every` actions (offset shifts it), at a level (1–5; 5 is evolved). */
  | { t: 'skill'; id: string; level: number; every?: number; offset?: number }
  /** Improves a run skill the traveler already has: levels, hit every foe, always crit, stacking burn, a faster cadence. */
  | { t: 'skillUp'; id: string; levels?: number; all?: boolean; crit?: boolean; burnStacks?: number; every?: number }
  /** A production BattleMods number (crew side). */
  | { t: 'mod'; mod: 'lifesteal' | 'thorns' | 'doubleStrike' | 'shieldStart' | 'executeBelow' | 'frozenTakenPct' | 'poisonLeechPct' | 'critBleedPct'; value: number }
  /** A production BattleMods switch. */
  | { t: 'flag'; flag: 'thornsShock' | 'ambush' }
  /** A stat for the trip: percent of the stat, or points (crit, dodge). */
  | { t: 'stat'; stat: 'hp' | 'atk' | 'mag' | 'def' | 'res' | 'spd' | 'crit' | 'dodge'; pct?: number; add?: number }
  /** Trip-level: more Gold from encounters, energy at the start of each battle. */
  | { t: 'trip'; goldPct?: number; startEnergy?: number };

export interface GiftDef { id: string; name: string; text: string; tags: string[]; requires?: string[]; effects: GiftEffect[] }

export const GIFTS: Record<string, GiftDef> = {
  opening_thunder: { id: 'opening_thunder', name: 'Opening Thunder', text: 'Act first, and call lightning on your first action and every second one after.', tags: ['lightning', 'tempo'],
    effects: [{ t: 'flag', flag: 'ambush' }, { t: 'skill', id: 'chain_lightning', level: 1, every: 2, offset: 1 }] },
  arc_jump: { id: 'arc_jump', name: 'Arc Jump', text: 'Your lightning strikes every foe. A bounce never bounces again.', tags: ['lightning', 'group'], requires: ['opening_thunder'],
    effects: [{ t: 'skillUp', id: 'chain_lightning', all: true }] },
  overloaded: { id: 'overloaded', name: 'Overloaded Storm', text: 'Lightning +2 levels.', tags: ['lightning'], requires: ['opening_thunder'],
    effects: [{ t: 'skillUp', id: 'chain_lightning', levels: 2 }] },
  blade_rhythm: { id: 'blade_rhythm', name: 'Blade Rhythm', text: 'Throw a blade every second action.', tags: ['tempo', 'crit'],
    effects: [{ t: 'skill', id: 'throwing_stars', level: 2, every: 2 }] },
  iron_resolve: { id: 'iron_resolve', name: 'Iron Resolve', text: 'Attack and magic +20% for the trip.', tags: ['power'],
    effects: [{ t: 'stat', stat: 'atk', pct: 20 }, { t: 'stat', stat: 'mag', pct: 20 }] },
  vampiric_grip: { id: 'vampiric_grip', name: 'Vampiric Grip', text: 'Heal 15% of the damage you deal.', tags: ['heal'],
    effects: [{ t: 'mod', mod: 'lifesteal', value: 15 }] },
  bubble: { id: 'bubble', name: 'Bubble Wrap', text: 'Start each battle with a shield worth 20% of max HP.', tags: ['shield'],
    effects: [{ t: 'mod', mod: 'shieldStart', value: 20 }] },
  ember: { id: 'ember', name: 'Scorched', text: 'A fireball every third action sets its target burning.', tags: ['burn'],
    effects: [{ t: 'skill', id: 'fireball', level: 1 }] },
  wildfire: { id: 'wildfire', name: 'Wildfire', text: 'Your fireball hits every foe, and its burn stacks three deep.', tags: ['burn', 'group'], requires: ['ember'],
    effects: [{ t: 'skillUp', id: 'fireball', all: true, burnStacks: 3 }] },
  frost: { id: 'frost', name: 'Ice Shard', text: 'An ice shard every third action freezes its target.', tags: ['freeze'],
    effects: [{ t: 'skill', id: 'ice_shard', level: 1 }] },
  frostbite: { id: 'frostbite', name: 'Frostbite', text: 'A frozen foe takes 40% more from every hit.', tags: ['freeze'], requires: ['frost'],
    effects: [{ t: 'mod', mod: 'frozenTakenPct', value: 40 }] },
  four_leaves: { id: 'four_leaves', name: 'Four Leaves', text: 'Critical chance +20.', tags: ['crit'],
    effects: [{ t: 'stat', stat: 'crit', add: 20 }] },
  paper_trail: { id: 'paper_trail', name: 'Paper Trail', text: 'Every critical hit adds a bleed.', tags: ['crit', 'bleed'],
    effects: [{ t: 'mod', mod: 'critBleedPct', value: 30 }] },
  retribution: { id: 'retribution', name: 'Retribution', text: 'Attackers take 30% of their damage back.', tags: ['thorns'],
    effects: [{ t: 'mod', mod: 'thorns', value: 30 }] },
  static_charge: { id: 'static_charge', name: 'Static Charge', text: 'Retribution also shocks the attacker.', tags: ['thorns', 'lightning'], requires: ['retribution'],
    effects: [{ t: 'flag', flag: 'thornsShock' }] },
  toxic_cloud: { id: 'toxic_cloud', name: 'Toxic Cloud', text: 'A poison cloud every fourth action covers every foe.', tags: ['poison', 'group'],
    effects: [{ t: 'skill', id: 'poison_cloud', level: 1 }] },
  leech: { id: 'leech', name: 'Leech', text: 'Each poison tick heals you 3% of max HP.', tags: ['poison', 'heal'], requires: ['toxic_cloud'],
    effects: [{ t: 'mod', mod: 'poisonLeechPct', value: 3 }] },
  frenzy: { id: 'frenzy', name: 'Frenzy', text: '20% chance to strike twice.', tags: ['tempo'],
    effects: [{ t: 'mod', mod: 'doubleStrike', value: 20 }] },
  finisher: { id: 'finisher', name: 'Finisher', text: 'Finish off a foe below 15% HP.', tags: ['power'],
    effects: [{ t: 'mod', mod: 'executeBelow', value: 15 }] },
  second_wind: { id: 'second_wind', name: 'Second Wind', text: 'Max HP +30% for the trip.', tags: ['heal'],
    effects: [{ t: 'stat', stat: 'hp', pct: 30 }] },
  harvest: { id: 'harvest', name: 'Harvest', text: '50% more Gold from the rest of the trip.', tags: ['gold'],
    effects: [{ t: 'trip', goldPct: 50 }] },
  express: { id: 'express', name: 'Express Delivery', text: 'Start every battle with 30 extra energy.', tags: ['tempo'],
    effects: [{ t: 'trip', startEnergy: 30 }] },
};

/**
 * H1 fh-h1-014 (docs/103 M2 §5): six gifts (the signatures and the deepest synergies) unlock by the profile's total
 * mastery ranks (every traveler and job); the other 16 are in the pool from the first trip. A job's signature still
 * joins its own start at MASTERY.signatureAt, locked or not.
 */
export const LOCKED_GIFTS: Record<string, number> = { arc_jump: 1, bubble: 2, frenzy: 4, frostbite: 6, static_charge: 8, leech: 10 };
export const STARTER_GIFTS: string[] = Object.keys(GIFTS).filter(id => !(id in LOCKED_GIFTS));
/** The gifts a profile with `ranks` total mastery ranks may be offered (GIFTS order). */
export const giftPool = (ranks: number): string[] => Object.keys(GIFTS).filter(id => !(id in LOCKED_GIFTS) || ranks >= LOCKED_GIFTS[id]!);

/** Whether `id` can be offered to a build: in the trip's pool (absent = every gift), not owned, and its prerequisites owned. */
export const eligible = (id: string, owned: readonly string[], pool?: readonly string[]): boolean =>
  !!GIFTS[id] && (!pool || pool.includes(id)) && !owned.includes(id) && (GIFTS[id]?.requires ?? []).every(r => owned.includes(r));

/** The owned gifts a gift plays with: the ones it upgrades, and the ones sharing a synergy tag (the offer's build line). */
export function interactsWith(id: string, owned: readonly string[]): string[] {
  const g = GIFTS[id];
  if (!g) return [];
  return owned.filter(o => g.requires?.includes(o) || (GIFTS[o]?.tags ?? []).some(t => g.tags.includes(t)));
}

/**
 * A gift offer: two eligible gifts, drawn with the seed. The first prefers one that plays with the build (DESIGN: show
 * complementary abilities), when any does; the second is any other eligible gift. Returns the options and the next rng.
 */
export function drawOffer(rng: number, owned: readonly string[], size = 2, opts: { pool?: readonly string[]; exclude?: readonly string[] } = {}): [string[], number] {
  const pool = Object.keys(GIFTS).filter(id => eligible(id, owned, opts.pool) && !opts.exclude?.includes(id));
  const fits = pool.filter(id => interactsWith(id, owned).length > 0);
  const out: string[] = [];
  let r = rng;
  const take = (from: string[]) => { const left = from.filter(x => !out.includes(x)); if (!left.length) return; const [i, n] = int(r, left.length); r = n; out.push(left[i]!); };
  take(fits.length ? fits : pool);
  while (out.length < Math.min(size, pool.length)) take(pool);
  return [out, r];
}

/** Every effect of a build, in gift order (the adapter folds them into battle rules). */
export const effectsOf = (gifts: readonly string[]): GiftEffect[] => gifts.flatMap(id => GIFTS[id]?.effects ?? []);
/** A trip-level number summed over a build. */
export const tripValue = (gifts: readonly string[], key: 'goldPct' | 'startEnergy'): number =>
  effectsOf(gifts).reduce((t, e) => (e.t === 'trip' ? t + (e[key] ?? 0) : t), 0);
