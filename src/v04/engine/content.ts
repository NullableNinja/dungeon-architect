import { CARD_EFFECT_TYPES, CHAMPION_IDS, CLASS_IDS, COMMON_MONSTER_IDS, CORES, MONSTER_IDS, SLOTS, STAT_KEYS, STAT_PROFILES } from './types';
import { V07_MONSTER_TEXT } from './roster07Text';
import type { CardEffect, ClassId, MonsterId, Slot, StatProfile } from './types';

/** Text content contract shared with ChatGPT (docs/20_V04_WORK_SPLIT_AND_CHATGPT_PROMPT.md, Part A). */
export interface Barks { enter: string[]; crit?: string[]; hit?: string[]; ko: string[] }
export interface MonsterText { id: MonsterId; name: string; description: string; specialName: string; specialFlavor: string; hireLines: string[]; barks: Barks }
/** R-089 (doc 55): a class's own voice; opening lines, mid-raid taunts, and its lines when the heroes win or lose. */
export interface ClassDialogue { intro: string[]; midLine: string[]; heroesWin: string[]; heroesLose: string[] }
export interface ClassText { id: ClassId; name: string; description: string; specialName: string; titles: string[]; dialogue?: ClassDialogue }
export const PERSONALITY_EFFECTS = ['ATK_UP', 'DEF_UP', 'HP_UP', 'SPD_UP', 'CRIT_UP', 'DODGE_UP', 'MAG_UP', 'RES_UP', 'ATK_DOWN_HP_UP', 'SPD_DOWN_DEF_UP', 'GLASS_CANNON', 'LUCKY'] as const;
export type PersonalityEffect = typeof PERSONALITY_EFFECTS[number];
export interface PersonalityText { id: string; name: string; description: string; statEffect: PersonalityEffect; surnames: string[]; barks: Barks }
export interface ChampionText { id: string; name: string; classId: ClassId; intro: string; defeat: string }
export interface AdventurerContent { classes: ClassText[]; personalities: PersonalityText[]; firstNames: string[]; champions: ChampionText[] }
export interface GearDef { id: string; name: string; slot: Slot; statProfile: StatProfile; description: string; icon: { sheet: string; cell: number } }
export interface CardDef { id: string; name: string; flavor: string; rarity: 'common' | 'rare' | 'epic'; effect: CardEffect }
export interface CompanyText {
  ranks: { rank: number; title: string; description: string; promotionSpeech: string }[];
  attributes: { id: string; name: string; description: string }[];
  buildings: { tavern: string; blacksmith: string; company: string; blacksmithLocked: string };
}
export interface FloorsText { themes: { id: string; name: string; description: string }[]; tavern: { boardTitle: string; postings: string[]; barkeepLines: string[] }; loading: string[] }
export interface Content { monsters: MonsterText[]; adventurers: AdventurerContent; gear: GearDef[]; cards: CardDef[]; company: CompanyText; floors: FloorsText; source: Record<string, 'chatgpt' | 'placeholder'> }

const b = (enter: string, crit: string, ko: string): Barks => ({ enter: [enter], crit: [crit], hit: [crit], ko: [ko] });
/** Placeholder text (Claude) until ChatGPT's files land in src/v04/content/. */
export const PLACEHOLDER: Omit<Content, 'source'> = {
  monsters: [
    { id: 'goblin_grunt', name: 'Goblin Grunt', description: 'Entry-level muscle. Paid in snacks, motivated by spite.', specialName: 'Double Shift', specialFlavor: 'Every third swing, swings twice. Overtime not approved.', hireLines: ['I can start yesterday.'], barks: b('Clocking in!', 'Performance review THIS!', 'Calling in sick…') },
    { id: 'slime_intern', name: 'Slime Intern', description: 'Absorbs blows, coffee orders and blame.', specialName: 'Absorb Responsibility', specialFlavor: 'Draws attacks and wraps itself in a gooey shield.', hireLines: ['Is this paid? It’s not paid, is it.'], barks: b('Reporting for… whatever.', 'Ooze you gonna call?', 'I’ll put it in my exit survey.') },
    { id: 'goblin_shaman', name: 'Goblin Shaman', description: 'Holds a certificate in Applied Hexing (online).', specialName: 'Team-Wide Memo', specialFlavor: 'Every third cast hits the whole adventuring party.', hireLines: ['My aura is very professional.'], barks: b('Spirits, assemble!', 'Reply-all to the face!', 'The spirits have muted me.') },
    { id: 'skeleton_clerk', name: 'Skeleton Clerk', description: 'Files paperwork and patches up coworkers. No organs, no excuses.', specialName: 'Workers’ Comp', specialFlavor: 'Every third action, heals the most injured coworker.', hireLines: ['I have a bone to pick with adventurers.'], barks: b('Forms in triplicate, please.', 'Claim denied!', 'I’ll be back… in pieces.') },
    { id: 'mimic_accountant', name: 'Mimic Accountant', description: 'Looks like a treasure chest. Bills like a lawyer.', specialName: 'Surprise Audit', specialFlavor: 'Its first bite each wave always crits. Kills pay a fee.', hireLines: ['Let’s discuss my retainer.'], barks: b('Open for business.', 'That’ll be extra.', 'Chapter 11…') },
    { id: 'imp_marketing', name: 'Marketing Imp', description: 'Turns morale into a measurable KPI, then lowers yours.', specialName: 'Negative Campaign', specialFlavor: 'Every third action, lowers an enemy’s attack.', hireLines: ['Let’s circle back to your weaknesses.'], barks: b('Synergy time!', 'Viral!', 'This is fine. Brand-wise.') },
    { id: 'ogre_bouncer', name: 'Ogre Bouncer', description: 'You’re not on the list.', specialName: 'Strict Door Policy', specialFlavor: 'Draws attacks; sometimes stuns whoever hits it.', hireLines: ['Name?'], barks: b('Not on the list.', 'Out!', 'Taking my break.') },
    { id: 'spider_hr', name: 'HR Spider', description: 'Eight hands for paperwork, two fangs for disputes.', specialName: 'Toxic Workplace', specialFlavor: 'Every third action, poisons an enemy over time.', hireLines: ['Let’s schedule a quick chat.'], barks: b('Per my last email…', 'This will go on your record.', 'I’m escalating this.') },
    // v0.7 roster placeholders (roster07Text.ts).
    ...V07_MONSTER_TEXT,
  ],
  adventurers: {
    classes: [
      { id: 'knight', name: 'Knight', description: 'Big shield, bigger sense of duty.', specialName: 'Shield Wall', titles: ['Sir', 'Dame', 'Squire'] },
      { id: 'mage', name: 'Mage', description: 'Fireballs first, questions never.', specialName: 'Fireball', titles: ['Professor', 'Magister', 'Adept'] },
      { id: 'cleric', name: 'Cleric', description: 'Heals friends, judges everyone.', specialName: 'Prayer', titles: ['Brother', 'Sister', 'Father'] },
      { id: 'rogue', name: 'Rogue', description: 'Fast hands, faster exits.', specialName: 'Twin Stab', titles: ['Shadow', 'Fingers', 'Sly'] },
      { id: 'ranger', name: 'Ranger', description: 'Shoots the back row. Rude.', specialName: 'Piercing Arrow', titles: ['Scout', 'Hawkeye', 'Tracker'] },
      { id: 'barbarian', name: 'Barbarian', description: 'Hits very hard. Thinks very little.', specialName: 'Rage', titles: ['Big', 'Mighty', 'Unga'] },
      { id: 'bard', name: 'Bard', description: 'Plays the party into a frenzy.', specialName: 'Power Ballad', titles: ['Maestro', 'Minstrel', 'Diva'] },
      { id: 'paladin', name: 'Paladin', description: 'Righteous, armoured, self-healing, insufferable.', specialName: 'Lay on Hands', titles: ['Sir', 'Dame', 'Holy'] },
    ],
    personalities: [
      { id: 'RECKLESS', name: 'Reckless', description: 'Charges first, reads the warning signs later.', statEffect: 'GLASS_CANNON', surnames: ['Headfirst', 'Breakneck', 'Crash'], barks: b('CHARGE!', 'Ha!', 'Worth it.') },
      { id: 'CAUTIOUS', name: 'Cautious', description: 'Checks every tile twice.', statEffect: 'DEF_UP', surnames: ['Watchstep', 'Careful', 'Lookout'], barks: b('Is it safe?', 'Got one!', 'I knew it.') },
      { id: 'GREEDY', name: 'Greedy', description: 'Here for the treasure, not the friendship.', statEffect: 'CRIT_UP', surnames: ['Coinpurse', 'Goldhand', 'Moneybags'], barks: b('Smell that loot?', 'Mine!', 'My coins…') },
      { id: 'LAZY', name: 'Lazy', description: 'Technically present.', statEffect: 'SPD_DOWN_DEF_UP', surnames: ['Eventually', 'Snooze', 'Later'], barks: b('Do we have to?', 'Oh, that worked?', 'Finally, a nap.') },
      { id: 'ARROGANT', name: 'Arrogant', description: 'Has never lost. Will lose today.', statEffect: 'ATK_UP', surnames: ['Magnificent', 'Supreme', 'Obviously'], barks: b('Behold me.', 'As expected.', 'Impossible!') },
      { id: 'LUCKY', name: 'Lucky', description: 'Trips into success. Often.', statEffect: 'LUCKY', surnames: ['Fortune', 'Clover', 'Jackpot'], barks: b('Feeling lucky!', 'Whoops, crit!', 'Luck ran out.') },
    ],
    firstNames: ['Reginald', 'Gloria', 'Kevin', 'Beatrice', 'Sven', 'Lupe', 'Dorian', 'Taylor', 'Charlie', 'Pierre', 'Kip', 'Ari', 'Mal', 'Dave', 'Agnes', 'Bjorn', 'Priya', 'Tomas', 'Yuki', 'Olu'],
    champions: [
      { id: 'champion_paladin', name: 'Dame Terribly Professional', classId: 'paladin', intro: 'I have scheduled your defeat for 3 p.m.', defeat: 'I will be filing a complaint.' },
      { id: 'champion_archmage', name: 'Archmage Overdue Invoice', classId: 'mage', intro: 'Your dungeon is overdue for demolition.', defeat: 'Payment… declined…' },
      { id: 'champion_bard', name: 'Lute Legend Encore', classId: 'bard', intro: 'One more song — your funeral march!', defeat: 'No… encore…' },
    ],
  },
  gear: [
    ...(['weapon', 'armor', 'trinket'] as const).flatMap((slot, si) => [
      ['placeholder_wooden_sword', 'Discount Wooden Sword', 'ATK', 'Made from a real tree. Allegedly.'],
      ['placeholder_spork', 'Spork of Destiny', 'ATK_SPD', 'Prophesied to stab soup.'],
      ['placeholder_wand', 'Wand of Mild Sparks', 'MAG', 'Static electricity, weaponised.'],
      ['placeholder_stapler', 'Heavy Stapler', 'CRITDMG', 'Binds documents and kneecaps.'],
      ['placeholder_helm', 'Helm of Mild Concern', 'DEF', 'Protects the head and the feelings.'],
      ['placeholder_cardigan', 'Fortified Cardigan', 'HP_DEF', 'Knitted by a very angry grandmother.'],
      ['placeholder_robe', 'Robe of Fine Print', 'MAG_RES', 'Terms and conditions apply.'],
      ['placeholder_sneakers', 'Hi-Vis Sneakers', 'SPD', 'Fast, bright, deeply unfashionable.'],
      ['placeholder_lanyard', 'Lucky Lanyard', 'CRIT', 'Badge photo taken on a good day.'],
      ['placeholder_mug', 'World’s Okayest Mug', 'HP', 'Coffee-powered resilience.'],
      ['placeholder_shades', 'Dodgy Sunglasses', 'DODGE', 'Can’t hit what you can’t see judging you.'],
      ['placeholder_piggybank', 'Piggy Bank of Greed', 'GOLDFIND', 'Oinks when you loot.'],
    ].slice(si * 4, si * 4 + 4).map(([id, name, statProfile, description], cell) =>
      ({ id: id!, name: name!, slot: slot as Slot, statProfile: statProfile as StatProfile, description: description!, icon: { sheet: `gear-${slot === 'armor' ? 'armor' : slot + 's'}`, cell } }))),
  ],
  cards: [
    { id: 'pizza_friday', name: 'Free Pizza Friday', flavor: 'Morale up, standards down.', rarity: 'common', effect: { type: 'heal_after_wave', value: 15 } },
    { id: 'hazard_pay', name: 'Hazard Pay', flavor: 'Danger, but make it billable.', rarity: 'common', effect: { type: 'stat_pct', stat: 'atk', value: 15 } },
    { id: 'standing_desks', name: 'Standing Desks', flavor: 'Nobody sits. Nobody rests.', rarity: 'common', effect: { type: 'stat_pct', stat: 'spd', value: 10 } },
    { id: 'safety_training', name: 'Safety Training', flavor: 'Mandatory slideshow, 3 hours.', rarity: 'common', effect: { type: 'stat_pct', stat: 'def', value: 15 } },
    { id: 'gym_membership', name: 'Gym Membership', flavor: 'Used once. Very effective.', rarity: 'common', effect: { type: 'stat_pct', stat: 'hp', value: 15 } },
    { id: 'mana_coffee', name: 'Mana Coffee', flavor: 'Four shots of arcane espresso.', rarity: 'common', effect: { type: 'stat_pct', stat: 'mag', value: 15 } },
    { id: 'expense_account', name: 'Expense Account', flavor: 'Everything is a business expense.', rarity: 'common', effect: { type: 'gold_pct', value: 20 } },
    { id: 'soul_quota', name: 'Soul Quota', flavor: 'Hit your numbers.', rarity: 'common', effect: { type: 'souls_pct', value: 20 } },
    { id: 'lucky_tie', name: 'Lucky Tie', flavor: 'Worn to every promotion.', rarity: 'common', effect: { type: 'stat_pct', stat: 'crit', value: 8 } },
    { id: 'bubble_wrap', name: 'Bubble Wrap', flavor: 'Pop pop, no damage.', rarity: 'common', effect: { type: 'shield_start', value: 15 } },
    { id: 'office_politics', name: 'Office Politics', flavor: 'Damage reflects on the sender.', rarity: 'common', effect: { type: 'thorns', value: 15 } },
    { id: 'expense_fraud', name: 'Creative Accounting', flavor: 'Crits count double, legally.', rarity: 'rare', effect: { type: 'stat_pct', stat: 'critdmg', value: 30 } },
    { id: 'vampire_brunch', name: 'Vampire Brunch', flavor: 'Bottomless mimosas, bottomless blood.', rarity: 'rare', effect: { type: 'lifesteal', value: 12 } },
    { id: 'double_booking', name: 'Double Booking', flavor: 'Two meetings, two hits.', rarity: 'rare', effect: { type: 'double_strike_chance', value: 15 } },
    { id: 'layoffs', name: 'Layoffs', flavor: 'Anyone below 12% is let go.', rarity: 'rare', effect: { type: 'execute_below', value: 12 } },
    { id: 'second_chance', name: 'Second Interview', flavor: 'One KO gets a second chance.', rarity: 'epic', effect: { type: 'revive_once', value: 50 } },
  ],
  company: {
    ranks: ['Intern', 'Associate', 'Manager', 'Senior Manager', 'Director', 'Vice President', 'Senior VP', 'Chief Operating Overlord', 'CEO', 'Chairman of the Board', 'Dark Overlord', 'Dark Overlord Emeritus']
      .map((title, i) => ({ rank: i + 1, title, description: `Rank ${i + 1} of the corporate ladder.`, promotionSpeech: `Congratulations on your promotion to ${title}. Your office is now slightly less damp.` })),
    attributes: [
      { id: 'might', name: 'Might', description: 'Hit harder. Crit harder. Invoice harder.' },
      { id: 'grit', name: 'Grit', description: 'More health, thicker skin, better union.' },
      { id: 'hustle', name: 'Hustle', description: 'Act sooner, dodge more, nap less.' },
      { id: 'luck', name: 'Luck', description: 'More crits, more coins, more four-leaf clovers.' },
      { id: 'sorcery', name: 'Sorcery', description: 'Stronger spells and sturdier wards.' },
    ],
    buildings: { tavern: 'The Rusty Contract: where monsters look for work.', blacksmith: 'Levels and merges your looted gear.', company: 'Corporate HQ: train the whole company and climb the ladder.', blacksmithLocked: 'Opens when you reach Manager.' },
  },
  floors: {
    themes: [
      { id: 'basement', name: 'The Basement', description: 'Damp, cheap, and full of potential.' },
      { id: 'crypt', name: 'The Crypt Annex', description: 'Coffins repurposed as filing cabinets.' },
      { id: 'vault', name: 'The Vault Level', description: 'Where adventurers come for the gold.' },
    ],
    tavern: { boardTitle: 'Now Hiring', postings: ['Goblins wanted. No experience necessary.', 'Slimes welcome. Must bring own bucket.'], barkeepLines: ['Looking for help? Everybody is.', 'Hire one, the second one’s also full price.'] },
    loading: ['Tip: Tanks draw the adventurers’ attention.', 'Tip: The first level of every attribute is free.'],
  },
};

/** Content files are read as text and parsed here, so a malformed delivery falls back instead of breaking the build. */
const files = import.meta.glob(['../content/*.json', '!../content/lootPools.json' /* heroes.ts imports it as JSON (K1 bundle pass) */], { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
export function parseContentFile(text: string | undefined): unknown {
  if (typeof text !== 'string') return undefined;
  try { return JSON.parse(text) as unknown; } catch { return undefined; }
}
const file = (name: string) => parseContentFile(files[`../content/${name}.json`]);

/** Validate a ChatGPT delivery. Returns readable problems; empty means the file is safe to use. */
export function validateContent(name: string, data: unknown): string[] {
  const errors: string[] = [];
  const need = (ok: boolean, message: string) => { if (!ok) errors.push(`${name}: ${message}`); };
  const ids = (list: unknown, expected: readonly string[], label: string) => {
    need(Array.isArray(list), `${label} must be an array`);
    if (!Array.isArray(list)) return;
    const got = list.map(x => (x as { id?: string })?.id);
    for (const id of expected) need(got.filter(g => g === id).length === 1, `${label} must contain id "${id}" exactly once`);
  };
  const str = (v: unknown, max: number, label: string) => need(typeof v === 'string' && v.length > 0 && v.length <= max * 1.5, `${label} must be a string up to ~${max} chars`);
  const strs = (v: unknown, label: string) => need(Array.isArray(v) && v.length > 0 && v.every(x => typeof x === 'string' && x.length > 0), `${label} must be a non-empty list of strings`);
  try {
    if (name === 'monsters') {
      // v0.7: the Common eight are required; the 24 roster types are optional (each falls back to placeholder text alone).
      ids(data, COMMON_MONSTER_IDS, 'monsters');
      const extra = Array.isArray(data) ? (data as MonsterText[]).map(m => m?.id).filter(id => !(COMMON_MONSTER_IDS as readonly string[]).includes(id)) : [];
      for (const id of new Set(extra)) need((MONSTER_IDS as readonly string[]).includes(id) && extra.filter(x => x === id).length === 1, `monsters has unknown or repeated id "${id}"`);
      for (const m of (data as MonsterText[]) ?? []) {
        str(m.name, 22, `${m.id}.name`); str(m.description, 140, `${m.id}.description`); str(m.specialName, 24, `${m.id}.specialName`); str(m.specialFlavor, 80, `${m.id}.specialFlavor`);
        strs(m.hireLines, `${m.id}.hireLines`); strs(m.barks?.enter, `${m.id}.barks.enter`); strs(m.barks?.ko, `${m.id}.barks.ko`);
      }
    }
    if (name === 'adventurers') {
      const a = data as AdventurerContent;
      ids(a?.classes, CLASS_IDS, 'classes'); ids(a?.champions, CHAMPION_IDS, 'champions');
      for (const c of a?.classes ?? []) { str(c.name, 16, `${c.id}.name`); strs(c.titles, `${c.id}.titles`); }
      need(Array.isArray(a?.personalities) && a.personalities.length >= 4, 'personalities needs at least 4 entries');
      for (const p of a?.personalities ?? []) { need((PERSONALITY_EFFECTS as readonly string[]).includes(p.statEffect), `personality ${p.id} needs a valid statEffect`); strs(p.surnames, `personality ${p.id}.surnames`); }
      need(Array.isArray(a?.firstNames) && a.firstNames.length >= 10 && a.firstNames.every(n => typeof n === 'string' && n), 'firstNames needs at least 10 names');
      for (const c of a?.champions ?? []) { need((CLASS_IDS as readonly string[]).includes(c.classId), `champion ${c.id} has unknown classId`); str(c.name, 28, `${c.id}.name`); }
    }
    if (name === 'gear') {
      const g = data as GearDef[];
      need(Array.isArray(g) && SLOTS.every(slot => g.some(item => item.slot === slot)), 'gear needs at least one item for every slot');
      const seen = new Set<string>();
      for (const item of Array.isArray(g) ? g : []) {
        need(!seen.has(item.id), `duplicate gear id ${item.id}`); seen.add(item.id);
        need((SLOTS as readonly string[]).includes(item.slot), `${item.id} has unknown slot`);
        need((STAT_PROFILES as readonly string[]).includes(item.statProfile), `${item.id} has unknown statProfile`);
        need(!!item.icon && typeof item.icon.sheet === 'string' && Number.isInteger(item.icon.cell), `${item.id} needs icon.sheet and icon.cell`);
        str(item.name, 28, `${item.id}.name`); str(item.description, 110, `${item.id}.description`);
      }
    }
    if (name === 'cards') {
      const cards = data as CardDef[];
      need(Array.isArray(cards) && cards.length >= 3, 'cards needs at least 3 cards');
      need(Array.isArray(cards) && new Set(cards.map(c => c.id)).size === cards.length, 'card ids must be unique');
      for (const card of Array.isArray(cards) ? cards : []) {
        str(card.name, 22, `card ${card.id}.name`); str(card.flavor, 80, `card ${card.id}.flavor`);
        need((CARD_EFFECT_TYPES as readonly string[]).includes(card.effect?.type), `card ${card.id} has unknown effect type`);
        need(card.effect?.type !== 'stat_pct' || (STAT_KEYS as readonly string[]).includes(card.effect.stat ?? ''), `card ${card.id} stat_pct needs a valid stat`);
        need(Number.isInteger(card.effect?.value) && card.effect.value > 0 && card.effect.value <= 100, `card ${card.id} needs an integer value 1-100`);
        need(['common', 'rare', 'epic'].includes(card.rarity), `card ${card.id} has unknown rarity`);
      }
    }
    if (name === 'company') {
      const c = data as CompanyText;
      need(Array.isArray(c?.ranks) && c.ranks.length === 12 && c.ranks.every((r, i) => r.rank === i + 1 && typeof r.title === 'string' && r.title && typeof r.promotionSpeech === 'string'), 'ranks must be 12 entries numbered 1-12 with titles and speeches');
      ids(c?.attributes, CORES, 'attributes');
      for (const key of ['tavern', 'blacksmith', 'company', 'blacksmithLocked'] as const) str(c?.buildings?.[key], 120, `buildings.${key}`);
    }
    if (name === 'floors') {
      const f = data as FloorsText;
      ids(f?.themes, ['basement', 'crypt', 'vault'], 'themes');
      for (const t of f?.themes ?? []) { str(t.name, 24, `theme ${t.id}.name`); str(t.description, 100, `theme ${t.id}.description`); }
      str(f?.tavern?.boardTitle, 28, 'tavern.boardTitle'); strs(f?.tavern?.postings, 'tavern.postings'); strs(f?.tavern?.barkeepLines, 'tavern.barkeepLines'); strs(f?.loading, 'loading');
    }
  } catch (error) { errors.push(`${name}: unreadable (${(error as Error).message})`); }
  return errors;
}

/**
 * v0.7 roster: monsters.json gains 24 entries (doc 29 §5.4). When the file fails only because of some of those, keep
 * the file minus the bad roster entries (each falls back to its roster07Text.ts placeholder) instead of rejecting all
 * 32. Returns the usable list and what was dropped, or null when the common eight themselves are invalid.
 */
export function salvageMonsters(data: unknown): { monsters: MonsterText[]; dropped: string[]; problems: string[] } | null {
  if (!Array.isArray(data)) return null;
  const common = data.filter(m => (COMMON_MONSTER_IDS as readonly unknown[]).includes((m as MonsterText)?.id));
  if (validateContent('monsters', common).length) return null;
  const seen = new Set<string>();
  const dropped: string[] = [], problems: string[] = [];
  const extras = data.filter(m => !common.includes(m)).filter(m => {
    const id = String((m as MonsterText)?.id);
    const errors = seen.has(id) ? [`monsters has repeated id "${id}"`] : validateContent('monsters', [...common, m]);
    seen.add(id);
    if (errors.length) { dropped.push(id); problems.push(...errors); }
    return errors.length === 0;
  });
  return { monsters: [...common, ...extras] as MonsterText[], dropped, problems };
}

function load(): Content {
  const source: Content['source'] = {};
  const pick = <K extends keyof Omit<Content, 'source'>>(key: K): Omit<Content, 'source'>[K] => {
    const data = file(key);
    if (data !== undefined) {
      const problems = validateContent(key, data);
      if (problems.length === 0) { source[key] = 'chatgpt'; return data as Omit<Content, 'source'>[K]; }
      const salvaged = key === 'monsters' ? salvageMonsters(data) : null;
      if (salvaged) {
        if (import.meta.env?.DEV) console.warn(`[v0.7 content] monsters.json: kept the file, roster entries ${salvaged.dropped.join(', ')} use placeholders:`, salvaged.problems);
        source[key] = 'chatgpt';
        return salvaged.monsters as Omit<Content, 'source'>[K];
      }
      if (import.meta.env?.DEV) console.warn(`[v0.4 content] ${key}.json rejected, using placeholders:`, problems);
    } else if (files[`../content/${key}.json`] !== undefined && import.meta.env?.DEV) console.warn(`[v0.4 content] ${key}.json is not valid JSON, using placeholders.`);
    source[key] = 'placeholder';
    return PLACEHOLDER[key];
  };
  return { monsters: pick('monsters'), adventurers: pick('adventurers'), gear: pick('gear'), cards: pick('cards'), company: pick('company'), floors: pick('floors'), source };
}
export const CONTENT = load();
const PLACEHOLDER_GEAR = new Map(PLACEHOLDER.gear.map(g => [g.id, g]));
const GEAR_BY_ID = new Map(CONTENT.gear.map(g => [g.id, g]));
/** Gear lookup; items saved under ids that no longer exist fall back to a same-slot placeholder. */
export function gearDef(id: string, slotHint: Slot = 'weapon'): GearDef {
  return GEAR_BY_ID.get(id) ?? PLACEHOLDER_GEAR.get(id) ?? CONTENT.gear.find(g => g.slot === slotHint) ?? PLACEHOLDER.gear[0]!;
}
export const monsterText = (id: MonsterId) => CONTENT.monsters.find(m => m.id === id) ?? PLACEHOLDER.monsters.find(m => m.id === id)!;
export const classText = (id: ClassId) => CONTENT.adventurers.classes.find(c => c.id === id) ?? PLACEHOLDER.adventurers.classes.find(c => c.id === id)!;
export const rankTitle = (rank: number) => CONTENT.company.ranks.find(r => r.rank === rank)?.title ?? `Rank ${rank}`;
