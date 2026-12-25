// v1 Competitor Analysis (docs/54): every word a Site Visit shows. Functional drafts in the company voice for the
// narrative owner (AGENTS.md: no new canon). The rival company's name is the prototype's placeholder. Card names and
// flavour come from the game's own run skills and run cards wherever they exist.
import { CONTENT } from './content';
import cardText from '../content/siteVisit/siteVisitCardText.json';
import { VISIT, visitCard, type DayKind, type Passive, type SetId } from './siteVisitData';
import type { ClassId, SkillId } from './types';

/** v1's placeholder rival. v2's eight rivals and their copy are in src/v04/content/siteVisit/siteVisitRivals.json (drafts). */
export const RIVAL = 'Brimstone Solutions';

export const KIND_NAME: Record<DayKind, string> = {
  start: 'Onboarding', enemy: 'Department encounter', treasure: 'Lost Property', shrine: 'Break Room', merchant: 'Procurement',
  mystery: 'Mystery', ambush: 'Elite ambush', elite: 'Elite', boss: 'The CEO', rest: 'Break Room',
};
/** Two-word labels for the Red Tape buttons and the day track. */
export const KIND_SHORT: Record<DayKind, string> = {
  start: 'Start', enemy: 'Fight', treasure: 'Chest', shrine: 'Break Room', merchant: 'Shop', mystery: 'Mystery', ambush: 'Elite', elite: 'Elite', boss: 'CEO', rest: 'Break Room',
};

// ---------------------------------------------------------------- cards
// v2 P7: every word of the 77 cards and the six sets is content (siteVisit/siteVisitCardText.json, keyed by doc 58 ids,
// for the copy pass). A null effect is written here from the card's numbers, so it can never disagree with them.
interface CardText { name: string; effect: string | null; flavor: string; evolvedName?: string; evolvedFlavor?: string }
const TEXT = cardText as unknown as { sets: Record<SetId, { name: string; tiers: string[] }>; cards: Record<string, CardText> };
/** The mode's own hidden helpers (never dealt): a pact's scar, the Field Kit items. */
const OWN_TEXT: Record<string, { name: string; flavor: string }> = {
  pact_scar: { name: 'Small Print', flavor: 'The signature that keeps on costing.' },
  // v2 P8: the Field Kit items (docs/58 §5.4; draft names), the Album's bonus and the Training Records.
  kit_stapler: { name: 'Heavy-Duty Stapler', flavor: 'Binds documents. And arguments.' },
  kit_umbrella: { name: 'Golf Umbrella', flavor: 'Branded, enormous, surprisingly pointy.' },
  kit_jacket: { name: 'Hi-Vis Jacket', flavor: 'Nobody questions a hi-vis jacket.' },
  kit_boots: { name: 'Steel-Toe Boots', flavor: 'For stepping on toes, professionally.' },
  kit_hardhat: { name: 'Hard Hat', flavor: 'Mandatory on site. Optional in meetings.' },
  kit_mug: { name: '"World\u2019s Best Agent" Mug', flavor: 'Bought for yourself. Twice.' },
  kit_lanyard: { name: 'Visitor Lanyard Pro', flavor: 'Opens doors and wallets.' },
  kit_inkwell: { name: 'Fountain Pen Set', flavor: 'Signs things that hurt.' },
  kit_broom: { name: 'Folding Broom', flavor: 'Fits in a briefcase. Flies, a little.' },
  kit_bicycle: { name: 'Hellhound Bicycle', flavor: 'Fast, hot, and it bites back.' },
  album_bonus: { name: 'The Agent Album', flavor: 'Everyone you ever hired, in one binder.' },
  train_second_wind: { name: 'Second Wind', flavor: 'Trained to get back up.' },
  train_spec_paperwork: { name: 'Specialism: Paperwork', flavor: 'Forms in triplicate.' },
  train_spec_facilities: { name: 'Specialism: Facilities', flavor: 'Knows where the fuse box is.' },
  train_spec_compliance: { name: 'Specialism: Compliance', flavor: 'Has read the whole handbook.' },
};
const STAT_WORD: Partial<Record<string, string>> = { atk: 'attack', mag: 'magic', hp: 'max HP', def: 'defence', res: 'resistance', spd: 'speed' };
function passiveLine(p: Passive): string {
  const sign = (n: number) => (n >= 0 ? `+${n}` : `\u2212${-n}`);
  switch (p.t) {
    case 'stat': return `${sign(p.pct)}% ${p.stat.map(s => STAT_WORD[s] ?? s).join(' and ')}`;
    case 'mod': return p.key === 'lifesteal' ? `heal ${p.value}% of the damage you deal` : p.key === 'thorns' ? `${p.value}% of hits taken bounce back`
      : p.key === 'doubleStrike' ? `${p.value}% chance to swing twice` : `a ${p.value}% shield at the start of every fight`;
    case 'execute': return `foes under ${p.value}% HP are let go`;
    case 'heal': return `heal ${p.pct}% after every fight`;
    case 'gold': return `${sign(p.pct)}% petty cash`;
    case 'revive': return `once a visit, get back up at ${p.pct}%`;
    case 'pt': return p.stat === 'crit' ? `+${p.value} crit` : p.stat === 'dodge' ? `+${p.value} dodge` : `+${p.value} crit damage`;
    case 'skillPower': return `+${p.pct}% skill damage`;
    case 'rest': return p.pct >= 0 ? `Break Rooms heal ${p.pct}% more` : `Break Rooms heal ${-p.pct}% less`;
    case 'shop': return `Procurement prices ${p.pct}% lower`;
    case 'odds': return `Mystery gambles ${p.pct}% likelier to go well`;
    case 'walkHeal': return `heal ${p.pct}% every morning`;
    case 'vsElite': return `+${p.pct}% ${p.stat.map(s => STAT_WORD[s] ?? s).join(' and ')} against elites and CEOs`;
    case 'vsEliteMod': return `${p.value}% ${p.key === 'thorns' ? 'thorns' : 'lifesteal'} against elites and CEOs`;
    case 'afterRest': return `+${p.pct}% attack and magic in the first fight after a Break Room`;
    case 'overtimeAtk': return `+${p.pct}% attack and magic a day past day 30`;
    case 'perLevel': return `+${p.pct}% ${p.stat.map(s => STAT_WORD[s] ?? s).join(' and ')} a level gained`;
    case 'fightCash': return `+${p.n} petty cash after every fight`;
    case 'inbox': return 'your first active fires one swing earlier';
    case 'reviveAt': return `your revive gets you up at ${p.pct}%`;
    case 'synergy': return 'a department pair counts as three';
    case 'intelPct': return `+${p.pct}% Intel`;
    case 'redTape': return `+${p.n} Red Tape now and every 10 days`;
    case 'noRerolls': return 'no more Revise and resubmit';
    case 'dailyHurt': return `lose ${p.pct}% of max HP every morning`;
    case 'chaperone': return 'your Chaperone\u2019s skill fires twice as often';
    case 'lowHpAtk': return `+${p.pct}% attack and magic in a fight you start below half HP`;
    case 'slot': return `${p.n === 1 ? 'one more active skill slot' : `${p.n} more active slots`}`;
    case 'noPassives': return `no passives offered for ${p.days} days`;
    case 'fullHeal': return `once a visit, a full heal when a fight leaves you under ${p.pct}% HP`;
    case 'firstAction': return 'you act first in every fight';
    case 'reroll': return `+${p.n} Revise and resubmit`;
    case 'shred': return `+${p.n} Shred`;
    case 'peek': return `the day track shows ${p.n} more day ahead`;
    case 'earlySpd': return `+${p.pct}% speed on days 1 to ${p.until}`;
    case 'eliteStartHp': return `elites start ${p.pct}% down`;
    case 'lowHpDef': return `+${p.pct}% defence in a fight you start below half HP`;
    case 'firstHand': return `the first pick of a visit shows ${p.n} cards`;
    case 'bossHeal': return `heal ${p.pct}% before an elite or the CEO`;
    case 'deptPower': return `+${p.pct}% skill damage with a ${DEPT_NAME[p.dept]} active`;
    case 'secondWind': return `once a visit, the first fight that leaves you under ${p.at}% HP heals ${p.pct}%`;
    case 'deptUp': return `${DEPT_NAME[p.dept]} counts one higher`;
  }
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** The card's name (an active's evolved name at level 5), from the copy file. */
export function cardName(id: string, level = 0): string {
  const t = TEXT.cards[id];
  if (t) return level >= 5 && t.evolvedName ? t.evolvedName : t.name;
  return OWN_TEXT[id]?.name ?? CONTENT.cards.find(c => c.id === id)?.name ?? id.replace(/_/g, ' ');
}
export function cardFlavor(id: string): string {
  return TEXT.cards[id]?.flavor ?? OWN_TEXT[id]?.flavor ?? CONTENT.cards.find(c => c.id === id)?.flavor ?? '';
}
/** What the card does, in one sentence. */
export function cardEffect(id: string): string {
  const card = visitCard(id);
  if (!card) return '';
  const own = TEXT.cards[id]?.effect;
  if (own) return own;
  return `${cap((card.passive ?? []).map(passiveLine).join(', '))}.`;
}
/** A policy set's name and the line of each tier (docs/58 §6.4). */
export const setName = (id: SetId) => TEXT.sets[id]?.name ?? id;
export const setTierText = (id: SetId, tier: number) => TEXT.sets[id]?.tiers[tier] ?? '';
export const DEPT_NAME = { paperwork: 'Paperwork', facilities: 'Facilities', compliance: 'Compliance' } as const;

// ---------------------------------------------------------------- the field notes
export const LINES = {
  start: (h: string) => `Day 1. ${h}'s badge says VISITOR, escort required. No escort provided.`,
  enemy: ['{m} asks to see a work order. {h} does not have one.', '{m} blocks the corridor for "a quick sync".', '{m} has been told visitors are a threat to morale.', '{m} would like a word. Several words. With fists.'],
  win: ['{m} files a grievance from the floor.', '{m} goes on indefinite leave.', '{m} will be fine. HR has a form for this.'],
  treasure: 'Lost Property: a chest nobody has claimed since the last reorg.',
  shrine: (h: string) => `The Break Room. Someone's birthday cake. ${h} takes a slice for morale.`,
  rest: (h: string) => `The Break Room before the Corner Office. ${h} reads every safety poster twice.`,
  merchant: 'Procurement\u2019s vending machine takes petty cash and complaints. Only one of those works.',
  quiet: 'A quiet corridor. Nobody starts a fight the day before an elite.',
  ko: (h: string) => `${h} is escorted off the premises. The report gets filed anyway.`,
  level: (h: string, n: number) => `Level up: ${h} is now level ${n}. A new skill goes on the timesheet.`,
  clockOut: (h: string) => `${h} clocks out and writes it all up.`,
} as const;
export const fill = (t: string, h: string, m = '') => t.replace(/\{h\}/g, h).replace(/\{m\}/g, m);

export const ELITE_QUOTES = ['I\u2019ll need you to circle back on that. In person. Now.', 'Let\u2019s take this offline. Permanently.', 'Per my last email: no visitors.'];
export const LORD_QUOTES = ['Visitors sign in. You did not sign in. Security!', 'This office is not open to the public. Or to you.', 'You can audit me when you are dead. Which is soon.'];
/** The elite titles of days 10 and 20 (and every 10 in Overtime) and the roaming ambush. */
export const eliteTitle = (day: number, ambush: boolean) => (ambush ? 'Roaming elite' : (day % 30) === 10 ? 'Middle Manager' : 'Head of Department');

// ---------------------------------------------------------------- mysteries (doc 54 §3.3)
import { MYSTERY_IDS, type MysteryId } from './siteVisitIndex';
export { MYSTERY_IDS, type MysteryId };
export interface MysteryText { title: string; sub: string; options: { label: string; effect: string; odds?: string }[] }
export const MYSTERY_TEXT: Record<MysteryId, MysteryText> = {
  suggestion_box: { title: 'The Suggestion Box', sub: `The sign says ${Math.round(VISIT.suggestionOdds * 100)}% of suggestions are read.`,
    options: [{ label: 'Post a suggestion', effect: `Read: a free skill pick. Read aloud at the all-hands: \u2212${VISIT.suggestionHurtPct}% HP.`, odds: `${Math.round(VISIT.suggestionOdds * 100)}%` },
      { label: 'Walk past', effect: 'Nobody reads these anyway.' }] },
  wellness: { title: 'The Wellness Coordinator', sub: 'Offers a choice, and a pamphlet either way.',
    options: [{ label: 'A wellness session', effect: `Heal ${VISIT.wellnessHealPct}% of max HP.` }, { label: 'A skills workshop', effect: 'One skill pick.' }] },
  non_compete: { title: 'The Non-compete Clause', sub: 'A contract, a pen and a very persuasive lawyer.',
    options: [{ label: 'Sign it', effect: `A new active skill at level ${VISIT.nonCompeteLevel}, for \u2212${VISIT.nonCompeteHpPct}% max HP for the rest of the visit.` },
      { label: 'Decline', effect: 'Read the small print. Decline politely.' }] },
  rivals: { title: 'Rival contractors', sub: 'Your Nemesis party is auditing the same building.',
    options: [{ label: 'Share notes', effect: `+${VISIT.rivalsXp} XP. Professional courtesy.` }, { label: 'Race them', effect: 'Beat the day-30 CEO and they lose the race.' }] },
  rumour: { title: 'The water-cooler rumour', sub: 'Everyone has heard something.',
    options: [{ label: 'Listen in', effect: `+${VISIT.rumourXp} XP and +${VISIT.rumourCash} petty cash.` }] },
};
export const GOSSIP = [
  'The CEO keeps the good coffee in the corner office.',
  'Word is the board expensed a dragon as "office equipment".',
  'Apparently the elites here are paid in stationery.',
  'There is a mandatory fun committee. It is not fun.',
];

// ---------------------------------------------------------------- the contractor
/** The class's one-line solo kit on an applicant card. */
export const SOLO_KIT: Record<ClassId, string> = {
  knight: 'Shields up every few swings', paladin: 'Heals herself mid-fight', cleric: 'Patches herself up', rogue: 'Strikes twice',
  ranger: 'Pierces armour', barbarian: 'Rages when hurt', mage: 'Hits every foe', bard: 'Weakens the room',
};
/** The Field Report's one-line finding. */
export const FINDINGS = [
  'Their coffee is better. Recommend: take it.',
  'They label their staplers. Recommend: label ours.',
  'Their elites take lunch at noon sharp. Recommend: visit at 12:01.',
  'Their CEO answers emails in under a minute. Recommend: never do this.',
];
