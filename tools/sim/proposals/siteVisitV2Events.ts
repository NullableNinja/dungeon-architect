/** Doc 58 §7 ids, choices and outcomes. Rewards are simulator data, independent of copy and art. */
import type { SeededRng } from '../../../src/engine/rng';
import { weightedChoice } from './siteVisitV2Cards';

export type EventKind = 'lost_property' | 'break_room' | 'procurement' | 'mystery' | 'secret';
export type EventType = 'heal' | 'damage' | 'cash' | 'xp' | 'draft' | 'kit' | 'red_tape' | 'reroll' | 'shred' | 'intel'
  | 'fight' | 'reveal' | 'buff' | 'next' | 'pact' | 'chaperone' | 'card' | 'replace' | 'investment' | 'pay' | 'reset' | 'rewind' | 'defector';
export interface Operation { type: EventType; amount: number; key?: string; days?: number }
interface Outcome { weight: number; ops: readonly Operation[] }
export interface EventChoice { id: string; outcomes: readonly Outcome[]; price?: number; pact?: boolean }
export interface VisitEvent { id: string; name: string; kind: EventKind; choices: readonly EventChoice[]; rival?: string; rare?: boolean; minCash?: number }

const op = (type: EventType, amount = 1, key?: string, days?: number): Operation => ({ type, amount, key, days });
const heal = (pct: number) => op('heal', pct);
const hurt = (pct: number) => op('damage', pct);
const cash = (amount: number) => op('cash', amount);
const xp = (amount: number) => op('xp', amount);
const buff = (key: string, amount: number, days?: number) => op('buff', amount, key, days);
const draft = (rarity = 'any', amount = 1) => op('draft', amount, rarity);
const fight = (variant: string) => op('fight', 1, variant);
const kit = (spec = 'common') => op('kit', 1, spec);
const next = (kind: string, days = 1) => op('next', 1, kind, days);
const certain = (id: string, ...ops: Operation[]): EventChoice => ({ id, outcomes: [{ weight: 100, ops }] });
const chance = (id: string, pct: number, good: Operation[], bad: Operation[] = []): EventChoice => ({
  id, outcomes: [{ weight: pct, ops: good }, { weight: 100 - pct, ops: bad }],
});
const buy = (id: string, price: number, ...ops: Operation[]): EventChoice => ({ ...certain(id, ...ops), price });
const sign = (id: string, pact: string): EventChoice => ({ ...certain(id, op('pact', 1, pact)), pact: true });
const walk = certain('walk_past');
const event = (id: string, name: string, kind: EventKind, choices: EventChoice[], extra?: Partial<VisitEvent>): VisitEvent => ({
  id, name, kind, choices: [...choices, walk], ...extra,
});
const mystery = (id: string, name: string, ...choices: EventChoice[]) => event(id, name, 'mystery', choices);
const vendor = (id: string, name: string, ...choices: EventChoice[]) => event(id, name, 'procurement', choices);
const signature = (rival: string, id: string, name: string, ...choices: EventChoice[]) => event(id, name, 'mystery', choices, { rival });
const rare = (id: string, name: string, ...choices: EventChoice[]) => event(id, name, 'mystery', choices, { rare: true });
const secret = (id: string, name: string, ...choices: EventChoice[]) => event(id, name, 'secret', choices);

export const V2_EVENTS: readonly VisitEvent[] = [
  event('L1', 'Unclaimed Chest', 'lost_property', [{ id: 'open', outcomes: [
    { weight: 55, ops: [draft()] }, { weight: 25, ops: [heal(20)] }, { weight: 20, ops: [cash(40)] },
  ] }]),
  event('L2', 'The Locked Filing Cabinet', 'lost_property', [certain('force', hurt(5), draft('rare')), certain('red_tape', op('red_tape', -1), draft('rare'))]),
  event('L3', "Somebody's Lunch", 'lost_property', [chance('eat', 70, [heal(30)], [heal(30), fight('tier_above')]), certain('leave_note', xp(10))]),
  event('L4', 'The Stationery Cupboard', 'lost_property', [certain('field_kit', kit())]),
  event('L5', 'The Lost Badge', 'lost_property', [certain('wear', buff('mysteryOdds', 15, 1)), certain('hand_in', cash(30))]),
  event('L6', 'The Mimic in Accounts', 'lost_property', [certain('fight', fight('mimic'), draft('executive'))]),
  event('B1', 'Birthday Cake', 'break_room', [certain('cake', heal(35))]),
  event('B2', 'The Nap Pod', 'break_room', [certain('nap', op('red_tape', -1), heal(50)), certain('power_nap', heal(25))]),
  event('B3', 'The Coffee Machine', 'break_room', [certain('espresso', buff('fightSpeed', 10, 3)), certain('decaf', heal(35))]),
  event('B4', 'Water Cooler Gossip', 'break_room', [certain('gossip', heal(20), op('reveal', 3))]),
  event('B5', 'Mandatory Wellness Seminar', 'break_room', [certain('attend', heal(35)), certain('skip', op('reroll'))]),
  vendor('P1', 'The Vending Machine', buy('espresso', 30, heal(40)), buy('training', 45, draft())),
  vendor('P2', 'The Supply Catalogue', buy('common', 40, draft('common')), buy('rare', 60, draft('rare')), buy('epic', 90, draft('epic'))),
  vendor('P3', 'The Surplus Auction', { ...chance('bid', 50, [draft('rare')], [draft('common', 2)]), price: 35 }),
  vendor('P4', "The Rival's Gift Shop", buy('buy_kit', 60, kit()), certain('sell_passive', op('replace', -1, 'discard'), cash(40))),
  event('P5', 'Petty Cash Audit', 'procurement', [certain('comply', cash(-20), op('reroll')),
    certain('appeal', op('red_tape', -1)), certain('walk_out', buff('shopDiscount', 50, 1))], { minCash: 50 }),
  mystery('M1', 'The Suggestion Box', chance('post', 65, [draft()], [hurt(8)])),
  mystery('M2', 'The Wellness Coordinator', certain('heal', heal(40)), certain('draft', draft())),
  mystery('M3', 'The Non-compete Clause', sign('sign', 'non_compete')),
  mystery('M4', 'Rival Contractors', certain('share_notes', xp(20)), certain('race', xp(15), buff('nemesisRace', 1))),
  mystery('M5', 'The Water-Cooler Rumour', certain('listen', xp(10), cash(20), op('reveal', 1))),
  mystery('M6', 'The Photocopier Jam', chance('fix', 60, [op('red_tape')], [hurt(6)]), chance('kick', 30, [draft()])),
  mystery('M7', 'The Fire Drill', certain('evacuate', xp(10)), chance('loot', 70, [cash(40)], [hurt(10)])),
  mystery('M8', 'The Trust Fall', chance('fall', 75, [op('card', 1, 'office_snack_stash')], [hurt(8)])),
  mystery('M9', 'Bring Your Pet to Work Day', certain('pat', op('chaperone'))),
  mystery('M10', 'The Lift', certain('take_lift', next('break_room')), certain('stairs', xp(15))),
  mystery('M11', "The Leaver's Card", certain('sign', op('intel', 8)), certain('take_stapler', kit())),
  mystery('M12', 'Hot Desking', certain('trade', op('replace', 1, 'rare'))),
  mystery('M13', 'The Office Raffle', { ...chance('buy', 15, [draft('epic')], [heal(2)]), price: 10 }),
  mystery('M14', 'Casual Friday', certain('dress_down', buff('spd', 15, 5), buff('def', -10, 5))),
  mystery('M15', 'The Printer Prophecy', certain('read', op('reveal', 5))),
  mystery('M16', 'The Lost Intern', certain('escort', xp(30))),
  mystery('M17', 'The Self-Assessment', ...(['atk', 'def', 'hp'] as const).map(stat => chance(stat, 60, [buff(stat, 10)], [buff(stat, -5)]))),
  mystery('M18', 'Two Doors', certain('authorised', fight('lite'), draft('rare')), certain('fire_exit', heal(20))),
  mystery('M19', 'The Out-of-Office Reply', buy('pay', 20, next('next_fight_rest'))),
  mystery('M20', 'The Haunted Spreadsheet', chance('debug', 50, [hurt(5), draft()], [hurt(5)])),
  mystery('M21', 'The All-Hands', certain('attend', xp(20)), certain('sneak_out', op('red_tape', -1), op('reroll'))),
  mystery('M22', 'Coffee With the Competition', certain('compare', op('reroll'), buff('nextEliteHp', 5, 1))),
  mystery('M23', 'The Ergonomic Assessment', certain('replace', op('card', 1, 'ergonomic_workshop')), certain('sell', cash(25))),
  mystery('M24', 'The Shredding Bin', certain('shred', op('replace', -1, 'discard'), op('shred'), cash(25))),
  signature('brimstone', 'BR1', 'Out of Order', chance('feel', 60, [cash(25)], [fight('ambush')]), certain('report', xp(10))),
  signature('brimstone', 'BR2', 'Budget Cuts', certain('accept', buff('restHeal', -10, 5), cash(30)), buy('bribe', 30)),
  signature('brimstone', 'BR3', 'Pay and Display', buy('pay', 15, op('red_tape')), chance('risk', 70, [], [hurt(10), buff('spd', -10, 3)])),
  signature('brimstone', 'BR4', 'The Boiler Inspection', chance('tighten', 65, [op('card', 1, 'facilities')], [hurt(8)])),
  signature('brimstone', 'BR5', 'Lost Car Keys', certain('help', xp(20), kit('commute'))),
  signature('undertow', 'UN1', 'Wrong Delivery', chance('open', 50, [draft('rare')], [fight('slime')]), certain('return', cash(15))),
  signature('undertow', 'UN2', 'Signed For', sign('sign', 'signed_for')),
  signature('undertow', 'UN3', 'The Sluice Gate', certain('open', next('wash_out'), op('pay', -1))),
  signature('undertow', 'UN4', 'Next-Day Delivery', buy('pay', 20, buff('twoDice', 1, 1))),
  signature('undertow', 'UN5', 'The Dead Letter Office', certain('read', op('intel', 5)), certain('burn', heal(10))),
  signature('ossuary', 'OQ1', 'Cease and Desist', certain('comply', buff('suspendActive', 1, 3), cash(40)), certain('contest', op('red_tape', -1)), certain('fight', fight('lite'))),
  signature('ossuary', 'OQ2', 'The Fine Print', certain('waiver', draft('rare'), buff('restHeal', -10)), certain('read', xp(10))),
  signature('ossuary', 'OQ3', 'Discovery', chance('request', 50, [op('reveal', 5)], [hurt(5)])),
  signature('ossuary', 'OQ4', 'The Records Room', chance('file', 70, [draft()], [fight('skeleton'), draft()])),
  signature('ossuary', 'OQ5', 'Billable Hours', buy('counsel', 50, buff('nextEliteHp', -20, 1))),
  signature('gildmaw', 'GC1', 'The Tasting Menu', buy('courses', 30, heal(45)), certain('bread', heal(5))),
  signature('gildmaw', 'GC2', 'Compound Interest', certain('invest', op('investment', 1.5))),
  signature('gildmaw', 'GC3', 'The Vault Tour', chance('crack', 45, [draft('epic')], [fight('lite')])),
  signature('gildmaw', 'GC4', 'The Dress Code', certain('borrow', kit('armour')), certain('argue', op('red_tape', -1))),
  signature('gildmaw', 'GC5', 'Members Only', buy('pass', 40, buff('shopDiscount', 50, 3))),
  signature('slagworks', 'SW1', 'Have You Tried Turning It Off?', certain('reboot', op('reset'), heal(40))),
  signature('slagworks', 'SW2', 'Forge a Copy', sign('copy', 'forge_copy')),
  signature('slagworks', 'SW3', 'The Helpdesk Ticket', certain('log', buff('draftLater', 1, 5)), certain('escalate', op('red_tape', -1), draft())),
  signature('slagworks', 'SW4', 'Molten Overtime', certain('double_shift', next('double_fight'))),
  signature('slagworks', 'SW5', 'The Firmware Update', chance('install', 60, [op('card', 1, 'active')], [buff('spd', -10, 3)])),
  signature('spire', 'SS1', 'The Synergy Workshop', certain('attend', buff('dept', 1, 5)), certain('skip', xp(10))),
  signature('spire', 'SS2', 'The Rebrand', certain('rebrand', op('replace', 1, 'same'))),
  signature('spire', 'SS3', 'The Focus Group', certain('show', op('reroll'), op('reveal', 1))),
  signature('spire', 'SS4', 'Blue-Sky Thinking', chance('climb', 50, [draft('epic')], [hurt(10)])),
  signature('spire', 'SS5', 'The Framework', certain('attack', buff('atk', 15), buff('def', -10)),
    certain('defence', buff('def', 15), buff('spd', -10)), certain('health', buff('hp', 15), buff('atk', -10))),
  signature('pandemonium', 'PP1', 'Please Hold', certain('hold', heal(30), op('pay', -1)), certain('hang_up', xp(15))),
  signature('pandemonium', 'PP2', 'The Satisfaction Survey', certain('rate_1', buff('nextFoeAtk', 10, 1), buff('nextFightXp', 2, 1)), certain('rate_5', cash(20))),
  signature('pandemonium', 'PP3', 'The Mandatory Module', certain('complete', op('card', 1, 'passive'), hurt(5)), certain('skip', op('red_tape', -1))),
  signature('pandemonium', 'PP4', 'The Disciplinary', certain('attend', cash(-20)), certain('ignore', buff('nextEliteAtk', 10, 1)), certain('dismiss', op('red_tape', -1))),
  signature('pandemonium', 'PP5', 'Transferring You Now', certain('fight', next('enemy')), certain('chest', next('lost_property')), certain('break_room', next('break_room'))),
  signature('holdings', 'IH1', 'The Golf Simulator', chance('play', 45, [draft('epic')], [hurt(8)])),
  signature('holdings', 'IH2', 'The Bonus Pool', certain('swim', cash(60), buff('spd', -10, 3))),
  signature('holdings', 'IH3', 'The Board Pack', certain('steal', op('intel', 20), next('ambush'))),
  signature('holdings', 'IH4', 'The Nephew', certain('befriend', op('chaperone'))),
  signature('holdings', 'IH5', 'The Synergy Review', certain('accept', buff('dept', 1), buff('noRerolls', 1))),
  rare('R1', 'Head Office on the Line', certain('answer', draft('executive_two'))),
  rare('R2', 'The Golden Stapler', certain('take', buff('doublePassive', 1))),
  rare('R3', 'The Time Clock', certain('replay', op('rewind'))),
  rare('R4', 'The Defector', certain('recruit', op('defector'))),
  rare('R5', 'The Doppelganger', certain('fight', fight('mirror'), draft('rare'))),
  rare('R6', 'The Office Party', certain('join', next('no_fights', 3), buff('partyHeal', 50, 3))),
  secret('S1', 'The Server Closet', certain('enter', draft('merger_or_rare'))),
  secret('S2', 'The Supply Bunker', certain('enter', kit('rare'))),
  secret('S3', 'The Executive Washroom', certain('enter', heal(100), op('reroll'))),
  secret('S4', 'The Archive of Rejected Ideas', certain('enter', draft('unseen'))),
  secret('S5', "The Rival's War Room", certain('enter', op('intel', 30), op('reveal', 5))),
];

export const EVENT_BY_ID = new Map(V2_EVENTS.map(item => [item.id, item]));
export interface EventHistory { seen: Set<string>; rareMisses: number; rareSeen: boolean }

export function drawEvent(rng: SeededRng, kind: EventKind, rival: string, history: EventHistory, pettyCash: number,
  eligible: (item: VisitEvent) => boolean): VisitEvent | undefined {
  const pool = V2_EVENTS.filter(item => item.kind === kind && (!item.rival || item.rival === rival)
    && pettyCash >= (item.minCash ?? 0) && (kind !== 'mystery' || !history.seen.has(item.id)) && eligible(item));
  if (kind !== 'mystery') return pool[Math.floor(rng.nextFloat() * pool.length)];
  const signatures = pool.filter(item => item.rival);
  const general = pool.filter(item => !item.rival && !item.rare);
  const rares = history.rareSeen ? [] : pool.filter(item => item.rare);
  const roll = rng.nextFloat() * 100;
  const rareWeight = rares.length ? Math.min(60, 3 + history.rareMisses) : 0;
  const selected = roll < rareWeight ? rares : roll < rareWeight + 40 && signatures.length ? signatures
    : general.length ? general : signatures.length ? signatures : rares;
  const item = selected[Math.floor(rng.nextFloat() * selected.length)];
  if (item) {
    history.seen.add(item.id);
    if (item.rare) { history.rareSeen = true; history.rareMisses = 0; }
    else history.rareMisses++;
  }
  return item;
}

export function resolveEventChoice(choice: EventChoice, rng: SeededRng, oddsBonus = 0): readonly Operation[] {
  const adjusted = choice.outcomes.map((outcome, index) => ({ ...outcome,
    weight: Math.max(0, outcome.weight + (choice.outcomes.length === 2 && index === 0 ? oddsBonus
      : choice.outcomes.length === 2 && index === 1 ? -oddsBonus : 0)),
  }));
  return weightedChoice(rng, adjusted, outcome => outcome.weight)?.ops ?? [];
}

/** Marginal supply-cost equivalents. Debt/pay is cash RE at face value, while Intel and information have no gold value. */
export const EVENT_VALUES = { hpPct: 0.00018, cash: 0.00027, xp: 0.00027, draft: 0.011, kit: 0.009, tape: 0.005,
  reroll: 0.004, shred: 0.004, fight: -0.007, statPctDay: 0.00005, card: 0.008, chaperone: 0.006, pay: 0.025 } as const;

export function choiceValue(choice: EventChoice, missingHp = 100, priceScale = 1, oddsBonus = 0): number {
  const v = EVENT_VALUES;
  const value = (operation: Operation): number => {
    const { type, amount, days, key } = operation;
    switch (type) {
      case 'heal': return Math.min(amount, missingHp) * v.hpPct;
      case 'damage': return -amount * v.hpPct;
      case 'cash': return amount * v.cash;
      case 'xp': return amount * v.xp;
      case 'draft': return amount * v.draft;
      case 'kit': return amount * v.kit;
      case 'red_tape': return amount * v.tape;
      case 'reroll': return amount * v.reroll;
      case 'shred': return amount * v.shred;
      case 'fight': return amount * v.fight;
      case 'buff': return ['atk', 'def', 'spd', 'hp', 'fightSpeed', 'restHeal'].includes(key ?? '')
        ? amount * Math.min(10, days ?? 10) * v.statPctDay : 0;
      case 'chaperone': return amount * v.chaperone;
      case 'card': return amount * v.card;
      case 'replace': return amount < 0 ? -v.card : 0;
      case 'pay': return amount * v.pay;
      default: return 0;
    }
  };
  const weights = choice.outcomes.map((outcome, index) => Math.max(0, outcome.weight
    + (choice.outcomes.length === 2 ? (index === 0 ? oddsBonus : -oddsBonus) : 0)));
  const total = weights.reduce((a, b) => a + b, 0);
  return choice.outcomes.reduce((sum, outcome, index) => sum
    + weights[index]! / total * outcome.ops.reduce((result, operation) => result + value(operation), 0), 0)
    - (choice.price ?? 0) * priceScale * v.cash;
}
