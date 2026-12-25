// v1 Competitor Analysis (docs/54): every word a Site Visit shows. Functional drafts in the company voice for the
// narrative owner (AGENTS.md: no new canon). The rival company's name is the prototype's placeholder. Card names and
// flavour come from the game's own run skills and run cards wherever they exist.
import { CONTENT } from './content';
import { skillText } from './content05';
import { VISIT, visitCard, type DayKind, type Passive } from './siteVisitData';
import type { ClassId, SkillId } from './types';

/** v1's placeholder rival. v2's eight rivals and their copy are in src/v04/content/siteVisitRivals.json (drafts). */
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
const ACTIVE_EFFECT: Record<SkillId, string> = {
  throwing_stars: 'Every 2nd swing: two or more stars at 35%. Evolved, they Bleed.',
  paper_cut: 'Every 2nd swing: four cuts at 15% that Bleed. Evolved, seven cuts.',
  arcane_memo: 'Every 3rd swing: 100%, ignores 30% of defence and all resistance.',
  fireball: 'Every 3rd swing: 110% damage and Burn. Evolved, it splashes the rest.',
  ice_shard: 'Every 3rd swing: 80%, may Freeze. Shatters a Burning foe.',
  meteor: 'Every 6th swing: 120% to every foe. Evolved, it also Freezes.',
  poison_cloud: 'Every 4th swing: poisons every foe. Evolved, the poison stacks.',
  chain_lightning: 'Every 3rd swing: jumps between foes and Shocks.',
};
const OWN_TEXT: Record<string, { name: string; flavor: string }> = {
  cross_training: { name: 'Cross-Departmental Training', flavor: 'Now qualified in three departments, competent in none.' },
  non_compete: { name: 'Non-compete Clause', flavor: 'Signed in a hurry. Read later, with regret.' },
  sig_knight: { name: 'Shield Wall Policy', flavor: 'Brings her own shield. Expenses it anyway.' },
  sig_paladin: { name: 'Moral High Ground', flavor: 'Hard to hit someone standing on a principle.' },
  sig_rogue: { name: 'Creative Accounting', flavor: 'The second swing is off the books.' },
  sig_ranger: { name: 'Remote Work', flavor: 'Attends every fight from a safe distance.' },
  sig_barbarian: { name: 'Rage Quit', flavor: 'Leaves every meeting louder than they arrived.' },
  sig_mage: { name: 'Reply All', flavor: 'Everyone on the thread gets one.' },
  sig_cleric: { name: 'Duty of Care', flavor: 'A first-aid kit with a mission statement.' },
  sig_bard: { name: 'Networking Event', flavor: 'Knows a guy. Knows everyone, actually.' },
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
    case 'rest': return `Break Rooms heal ${p.pct}% more`;
  }
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** The card's name: the run skill's (its evolved name at level 5), the run card's, or the mode's own. */
export function cardName(id: string, level = 0): string {
  const card = visitCard(id);
  if (card?.active) return level >= 5 ? skillText(card.active).evolvedName : skillText(card.active).name;
  return OWN_TEXT[id]?.name ?? CONTENT.cards.find(c => c.id === id)?.name ?? id.replace(/_/g, ' ');
}
export function cardFlavor(id: string): string {
  const card = visitCard(id);
  if (card?.active) return skillText(card.active).flavor;
  return OWN_TEXT[id]?.flavor ?? CONTENT.cards.find(c => c.id === id)?.flavor ?? '';
}
/** What the card does, in one sentence. */
export function cardEffect(id: string): string {
  const card = visitCard(id);
  if (!card) return '';
  if (card.active) return ACTIVE_EFFECT[card.active];
  return `${cap((card.passive ?? []).map(passiveLine).join(', '))}.`;
}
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
export const MYSTERY_IDS = ['suggestion_box', 'wellness', 'non_compete', 'rivals', 'rumour'] as const;
export type MysteryId = typeof MYSTERY_IDS[number];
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
