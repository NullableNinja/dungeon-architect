/** Doc 58 §6 catalog and draft rules. The live v1 card ids and numeric effects come from siteVisitData. */
import type { SeededRng } from '../../../src/engine/rng';
import { ACTIVE_WEIGHT, RARITY_WEIGHT, VISIT_CARDS, type Dept, type Passive } from '../../../src/v04/engine/siteVisitData';
import type { ClassId, SkillId } from '../../../src/v04/engine/types';
import { CARDS } from './siteVisit';

type Group = 'active' | 'passive' | 'signature' | 'pact' | 'merger';
type Rarity = keyof typeof RARITY_WEIGHT;
export type PickPolicy = 'balanced' | 'damage' | 'survival' | 'random' | 'merger';
export interface Card {
  id: string;
  name: string;
  group: Group;
  rarity: Rarity;
  max: number;
  active?: SkillId;
  dept?: Dept;
  cls?: ClassId;
  senior?: boolean;
  passive?: readonly Passive[];
  base?: SkillId;
  catalyst?: string;
}

// The live pool now holds all 77 (P7); the model takes only v1's ids from it and declares doc 58's new cards below.
const liveCards: Card[] = VISIT_CARDS.filter(card => !card.hidden && CARDS.some(entry => entry.id === card.id)).map(card => ({
  ...card, name: CARDS.find(entry => entry.id === card.id)!.name, rarity: card.rarity as Rarity, active: card.active as SkillId | undefined,
  group: card.active ? 'active' : card.cls ? 'signature' : 'passive',
} as Card));

export const NEW_ACTIVES = [
  { id: 'shredder', name: 'Shredder', dept: 'paperwork', evolved: 'Cross-Cut', cadence: 4, shreds: 6, hitPct: 12, bleedOdds: 20 },
  { id: 'coffee_spill', name: 'Coffee Spill', dept: 'facilities', evolved: 'Scalding Rebrew', cadence: 3, hitPct: 70, burn: true, shatter: true },
  { id: 'hold_music', name: 'Hold Music', dept: 'compliance', evolved: 'On Hold Forever', cadence: 4, gauge: -300, all: true },
  { id: 'audit_trail', name: 'Audit Trail', dept: 'compliance', evolved: 'Full Audit', markPct: 25, markActions: 3, target: 'strongest' },
] as const;

function passive(id: string, name: string, rarity: Rarity, ...effects: Passive[]): Card {
  return { id, name, rarity, group: 'passive', max: 1, passive: effects };
}

const freshPassives = [
  passive('expense_account', 'Expense Account', 'common'),
  passive('open_door_policy', 'Open-Door Policy', 'common'),
  passive('business_class', 'Business Class', 'common'),
  passive('corner_office_plant', 'Corner Office Plant', 'common', { t: 'stat', stat: ['hp'], pct: 8 }, { t: 'stat', stat: ['def'], pct: 4 }),
  passive('lanyard_of_authority', 'Lanyard of Authority', 'rare'),
  passive('hot_desk', 'Hot Desk', 'common'),
  passive('overtime_approved', 'Overtime Approved', 'rare'),
  passive('morale_officer', 'Morale Officer', 'common'),
  passive('whistleblower', 'Whistleblower', 'common'),
  passive('paper_shield', 'Paper Shield', 'common', { t: 'mod', key: 'shieldStart', value: 10 }, { t: 'stat', stat: ['res'], pct: 10 }),
  passive('second_opinion', 'Second Opinion', 'common', { t: 'pt', stat: 'crit', value: 3 }, { t: 'pt', stat: 'dodge', value: 3 }),
  passive('team_lunch', 'Team Lunch', 'common', { t: 'heal', pct: 6 }),
  passive('inbox_zero', 'Inbox Zero', 'rare'),
  passive('golden_handshake', 'Golden Handshake', 'rare'),
  passive('synergy_consultant', 'Synergy Consultant', 'rare'),
  passive('performance_bonus', 'Performance Bonus', 'rare'),
  passive('red_tape_dispenser', 'Red Tape Dispenser', 'rare'),
  passive('middle_management', 'Middle Management', 'epic', { t: 'stat', stat: ['hp', 'atk', 'mag', 'def', 'res', 'spd', 'crit', 'critdmg', 'dodge'], pct: 20 }),
  passive('burnout_culture', 'Burnout Culture', 'epic', { t: 'stat', stat: ['spd'], pct: 40 }),
  passive('unpaid_intern', 'Unpaid Intern', 'rare'),
];

function senior(cls: ClassId, name: string, ...effects: Passive[]): Card {
  return { id: `senior_${cls}`, name, rarity: 'rare', group: 'signature', max: 1, cls, senior: true, passive: effects };
}

const seniors = [
  senior('knight', 'Health and Safety Officer', { t: 'mod', key: 'shieldStart', value: 15 }, { t: 'mod', key: 'thorns', value: 10 }),
  senior('paladin', 'Ethics Committee', { t: 'stat', stat: ['def', 'res'], pct: 12 }, { t: 'heal', pct: 8 }),
  senior('rogue', 'Off the Books', { t: 'execute', value: 15 }, { t: 'pt', stat: 'crit', value: 5 }),
  senior('ranger', 'Field Trip', { t: 'stat', stat: ['spd'], pct: 10 }, { t: 'pt', stat: 'dodge', value: 8 }),
  senior('barbarian', 'Performance Improvement Plan'),
  senior('mage', 'Thought Leadership'),
  senior('cleric', 'Occupational Health', { t: 'mod', key: 'lifesteal', value: 6 }),
  senior('bard', 'Viral Post', { t: 'gold', pct: 50 }, { t: 'skillPower', pct: 10 }),
];

export const MERGERS = [
  ['burnout', 'Burnout', 'fireball', 'espresso_policy'],
  ['cold_shoulder', 'Cold Shoulder', 'ice_shard', 'ergonomic_workshop'],
  ['static_office', 'Static Office', 'chain_lightning', 'office_thistles'],
  ['toxic_positivity', 'Toxic Positivity', 'poison_cloud', 'blood_donation'],
  ['paper_trail', 'Paper Trail', 'paper_cut', 'peer_review'],
  ['star_performer', 'Star Performer', 'throwing_stars', 'team_building'],
  ['policy_update', 'Policy Update', 'arcane_memo', 'cross_training'],
  ['restructuring', 'Restructuring', 'meteor', 'constructive_feedback'],
].map(([id, name, base, catalyst]): Card => ({
  id: id!, name: name!, base: base as SkillId, catalyst, group: 'merger', rarity: 'epic', max: 1,
  dept: liveCards.find(card => card.id === base)!.dept,
}));

export const PACTS = [
  { ...passive('non_compete', 'Non-compete Clause', 'epic', { t: 'stat', stat: ['hp'], pct: -12 }), group: 'pact' as const },
  { ...passive('golden_parachute', 'Golden Parachute', 'epic', { t: 'stat', stat: ['hp'], pct: -15 }, { t: 'revive', pct: 40 }), group: 'pact' as const },
  { ...passive('exclusivity_deal', 'Exclusivity Deal', 'epic', { t: 'skillPower', pct: 35 }), group: 'pact' as const },
  { ...passive('zero_hours_contract', 'Zero-Hours Contract', 'epic', { t: 'stat', stat: ['atk', 'mag'], pct: 25 }), group: 'pact' as const },
];

export const V2_CARDS: readonly Card[] = [
  ...liveCards,
  ...NEW_ACTIVES.map(({ id, name, dept }): Card => ({ id, name, dept, group: 'active', rarity: 'common', max: 5 })),
  ...freshPassives, ...seniors, ...PACTS, ...MERGERS,
];
export const CARD_BY_ID = new Map(V2_CARDS.map(card => [card.id, card]));
export const SETS = {
  wellness: ['free_pizza_friday', 'office_snack_stash', 'team_lunch', 'business_class'],
  safety: ['safety_briefing', 'ergonomic_workshop', 'paper_shield', 'corner_office_plant'],
  performance: ['mandatory_fun_day', 'peer_review', 'constructive_feedback', 'hostile_takeover'],
  flexible: ['espresso_policy', 'flexible_hours', 'hot_desk', 'burnout_culture'],
  politics: ['blood_donation', 'office_thistles', 'whistleblower', 'team_building'],
  admin: ['hazard_pay', 'expense_account', 'red_tape_dispenser', 'performance_bonus'],
} as const;
export type PolicySet = keyof typeof SETS;

export interface Deck {
  owned: Map<string, number>;
  shredded: Set<string>;
  rerolls: number;
  shred: number;
  dryPicks: number;
  picks: number;
  epicOffers: number;
  mergers: number;
  reviseBonus: boolean;
  shredBonus: boolean;
  revive: boolean;
  reviveConsumed: boolean;
}

export const activeCount = (deck: Deck) => [...deck.owned.keys()].filter(id => {
  const group = CARD_BY_ID.get(id)!.group;
  return group === 'active' || group === 'merger';
}).length;
export const setCount = (deck: Deck, set: PolicySet) => SETS[set].filter(id => deck.owned.has(id)).length;

export interface DraftRules {
  cls: ClassId;
  seniority: number;
  day: number;
  clearance: boolean;
  lockedPassives: boolean;
  pins: readonly string[];
  executive?: boolean;
  size: number;
}

export function weightedChoice<T>(rng: SeededRng, items: readonly T[], weight: (item: T) => number): T | undefined {
  let roll = rng.nextFloat() * items.reduce((total, item) => total + weight(item), 0);
  for (const item of items) {
    roll -= weight(item);
    if (roll < 0) return item;
  }
  return items.at(-1);
}

export function dealCards(deck: Deck, rules: DraftRules, rng: SeededRng, rarity?: Rarity, unseen = false): Card[] {
  const maxActives = 4 + Number(deck.owned.has('senior_mage'));
  const slots = activeCount(deck);
  const pool = V2_CARDS.filter(card => {
    if (card.group === 'pact' || card.group === 'merger' || deck.shredded.has(card.id)) return false;
    if (card.cls && card.cls !== rules.cls || card.senior && rules.seniority < 5) return false;
    if (rarity ? card.rarity !== rarity : rules.executive && card.rarity === 'common') return false;
    if (unseen && deck.owned.has(card.id)) return false;
    if (rules.lockedPassives && card.group !== 'active') return false;
    if ((deck.owned.get(card.id) ?? 0) >= card.max) return false;
    if (card.group === 'active' && !deck.owned.has(card.id) && slots >= maxActives) return false;
    return !MERGERS.some(merger => merger.base === card.id && deck.owned.has(merger.id));
  });
  const hand: Card[] = [];
  const add = (card: Card) => {
    hand.push(card);
    const index = pool.indexOf(card);
    if (index >= 0) pool.splice(index, 1);
  };
  const proposal = MERGERS.find(card => deck.owned.has(card.catalyst!) && !deck.shredded.has(card.id)
    && (deck.owned.get(card.base!) ?? 0) >= (rules.clearance ? 4 : 5));
  if (proposal) add(proposal);
  if (!deck.picks) {
    for (const pin of rules.pins) {
      const card = pool.find(candidate => candidate.id === pin);
      if (card && hand.length < rules.size) add(card);
    }
  }
  if (deck.dryPicks >= 3 && hand.length < rules.size) {
    const epic = weightedChoice(rng, pool.filter(card => card.rarity === 'epic'), () => 1);
    if (epic) add(epic);
  }
  while (pool.length && hand.length < rules.size) {
    add(weightedChoice(rng, pool, card => RARITY_WEIGHT[card.rarity]
      * (card.group === 'active' ? ACTIVE_WEIGHT : 1)
      * (card.rarity === 'epic' ? 2 ** deck.dryPicks : 1))!);
  }
  return hand;
}

export function fileCard(deck: Deck, card: Card): void {
  if (card.group === 'merger') {
    deck.owned.delete(card.base!);
    deck.mergers++;
  }
  deck.owned.set(card.id, (deck.owned.get(card.id) ?? 0) + 1);
  if (card.passive?.some(effect => effect.t === 'revive') && !deck.reviveConsumed) deck.revive = true;
  if (!deck.reviseBonus && setCount(deck, 'admin') >= 3) {
    deck.reviseBonus = true;
    deck.rerolls++;
  }
  if (!deck.shredBonus && setCount(deck, 'admin') >= 4) {
    deck.shredBonus = true;
    deck.shred++;
  }
  if (card.id === 'middle_management') deck.rerolls = 0;
}

export function shredCard(deck: Deck, card: Card): boolean {
  if (deck.shred <= 0 || card.group === 'merger' || card.group === 'pact' || deck.shredded.has(card.id)) return false;
  deck.shred--;
  deck.shredded.add(card.id);
  return true;
}

export interface DraftContext { health: number; day: number; targetMerger?: Card }

export function scoreCard(deck: Deck, card: Card, policy: PickPolicy, context: DraftContext): number {
  if (card.group === 'merger') return 180;
  const level = deck.owned.get(card.id) ?? 0;
  let score = 25;
  if (card.group === 'active') {
    const related = [...deck.owned.keys()].filter(id => CARD_BY_ID.get(id)?.dept === card.dept).length;
    score = (level ? 54 + level * 4 : activeCount(deck) < 2 ? 58 : 32) + 6 * Math.min(2, related);
    if (!card.active) score -= 5;
    if (policy === 'damage') score += 14;
  } else if (card.cls) {
    score = card.cls === 'cleric' ? 75 : 59;
  } else {
    const statScore = { hp: 43, atk: 47, mag: 46, def: 34, res: 31, spd: 50, crit: 29, critdmg: 23, dodge: 29 };
    const effectScore = (effect: Passive) => {
      switch (effect.t) {
        case 'stat': return statScore[effect.stat[0]!] * Math.min(1.4, effect.pct / 12);
        case 'mod': return { lifesteal: 58, thorns: 37, doubleStrike: 37, shieldStart: 43 }[effect.key];
        case 'heal': return 39 + effect.pct;
        case 'revive': return 56;
        case 'execute': return 50;
        case 'skillPower': return 50;
        case 'pt': return statScore[effect.stat];
        case 'gold': return 12;
      }
    };
    const effects = card.passive ?? [];
    score = Math.max(score, ...effects.filter(effect => effect.t !== 'stat' || effect.pct > 0).map(effectScore) as number[]); // types only: unchanged numbers
    if (card.id === 'hostile_takeover') score = 42 + 24 * context.health - 7 * Number(policy === 'survival');
    if (card.id === 'burnout_culture') score = 34 + 13 * context.health + Math.min(10, context.day / 3)
      + 6 * Number(deck.owned.has('free_pizza_friday'));
    if (card.id === 'middle_management') score = 57 + 9 * context.health - 9 * deck.rerolls;
    if (card.id === 'severance_package' && deck.reviveConsumed) score = 0;
    if (card.id === 'inbox_zero' || card.id === 'unpaid_intern') score = 47;
    if (policy === 'survival' && card.passive?.some(effect => effect.t === 'heal' || effect.t === 'revive'
        || effect.t === 'mod' && (effect.key === 'lifesteal' || effect.key === 'shieldStart')
        || effect.t === 'stat' && effect.stat.includes('hp'))) score += 20;
    for (const set of Object.keys(SETS) as PolicySet[]) {
      if (!level && (SETS[set] as readonly string[]).includes(card.id)) score += 4 * setCount(deck, set);
    }
    score -= 14 * level;
  }
  if (policy === 'merger' || policy === 'balanced') {
    for (const merger of MERGERS) {
      if (merger.base === card.id && deck.owned.has(merger.catalyst!)) score += 31;
      if (merger.catalyst === card.id && !level && deck.owned.has(merger.base!)) score += (deck.owned.get(merger.base!)! + 1) * 7;
    }
  }
  if (policy === 'merger' && context.targetMerger) {
    if (context.targetMerger.base === card.id) score += 30 + 2 * level;
    if (context.targetMerger.catalyst === card.id && !level && deck.owned.has(context.targetMerger.base!)) score += 28;
  }
  return score;
}
