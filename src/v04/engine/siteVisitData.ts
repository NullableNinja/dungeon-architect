// v1 Competitor Analysis (docs/54_ADVENTURER_MODE.md, approved 2026-12-25 with the lead's calls in §11): the tuning of a
// Site Visit. Every number here is the doc's (§3, §4, §6, §7), measured on the real battle engine by the proposal model
// (tools/sim/proposals/siteVisit.ts) and re-checked against this engine by tests/v1-site-visit-sim.test.ts. Pure data:
// no rules live here.
import { RAID } from './data05';
import cardData from '../content/siteVisit/siteVisitCards.json';
import type { BattleMods, SkillMod } from './battle';
import { CLASS_IDS, SKILL_IDS, STAT_KEYS, SV_SKILL_IDS, type BattleSkillId, type ClassId, type MonsterId, type SkillId, type Stats } from './types';

export const VISIT = {
  /** The schedule: 30 business days, elites on 10 and 20, the rival's Lord on 30, the Break Room the day before it. */
  days: 30, elites: [10, 20] as readonly number[], bossDay: 30, restBefore: 29,
  /** docs/58 [C11]: day 15 is always Lost Property, "the leaked memo". */
  memoDay: 15,
  /** Overtime is endless; this guard only keeps a save from describing an unbounded number. */
  maxDay: 999,
  /** Heroes are built like a solo raiding hero at Dungeon 1 (heroes.ts: heroBase × heroHpMult × sizeMult[1]); +7% a level. */
  heroBase: RAID.heroBase, levelGrowthPct: 7,
  /** Solo contract rates (HP, hit): a party class fighting alone (doc 54 §4.4, tuned in the model). */
  classKit: { knight: [0.8, 1], paladin: [0.55, 1], cleric: [1.2, 1.1], rogue: [0.95, 1], ranger: [1.35, 1.1], barbarian: [1.15, 1], mage: [1.55, 1.05], bard: [1.45, 1.9] } as Record<ClassId, readonly [number, number]>,
  /**
   * The bard's party special has nobody to speed up alone, so on a Site Visit it reads the room instead. v2 (Tommy's
   * playtest, sudden death): a solo knight's stacking shield and a solo paladin at full HP could neither lose nor win
   * against a CEO, so the knight counters instead and both carry less HP (they won 93% and 80% of CEOs once stalemates resolved).
   */
  soloSpecial: { bard: 'weaken', knight: 'counter' } as Partial<Record<ClassId, string>>,
  /**
   * v2 P7 (docs/58 §14.4: class spread ≤ 20 points, the cleric included): the solo contract rates under the build-v2
   * rules (HeroSnap.rules 2), tuned on the real engine with the 77 cards; `classKit` stays as it was for fights saved
   * before P7, so they replay as they were played.
   */
  classKit2: { knight: [0.76, 0.97], paladin: [0.47, 0.84], cleric: [1.17, 1.06], rogue: [1.1, 1.16], ranger: [1.47, 1.19], barbarian: [1.19, 1.04], mage: [1.63, 1.1], bard: [1.54, 2.02] } as Record<ClassId, readonly [number, number]>,
  /**
   * Foes: monster base × crewStatMult × dayGrowth^(day − 1) × chapterStep^(chapter − 1). The lead's call C1 (docs/43,
   * doc 58 §1.2): a chapter is ×1.08 harder than the last and the monster tier rises every 4 chapters (v1 had ×1.4 and
   * a tier every chapter, which made chapter 8 ten times harder).
   */
  // v2 P6: foes grow 1.048 a day (v1 1.052): the event library's guard (every choice within ±0.03 RE of walking past) made
  // Break Rooms and free picks smaller, so the walls ease to keep the first-try CEO rate in doc 58's band.
  // v2 P7: 1.046, and P8 1.048 again: every visit now goes as a Field Agent with a perk and a Chaperone. The 77-card pool deals evolutions more often (BUILD_WEIGHT) and spreads Auto's builds, which made the
  // first try harder; the wall eases again to keep it near 25%. A fight keeps its foes' scale, so old fights replay.
  // CA rest (build rules 3): 1.047. The Chaperone no longer echoes the build's run skills (docs/58 §5.5), a hidden buff
  // worth 3–5 points of CEO rate in every chapter (measured: the Merger hooks alone move nothing). P8's 1.048 was set
  // with the echo; 1.047 puts every chapter back in doc 58's 18–35% (1.046 overshoots: Slagworks 39%).
  dayGrowth: 1.047, chapterStep: 1.08, tierEveryChapters: 4, enemyHp: 1.0, enemyHit: 1.55,
  elite: { hp: 2.4, hit: 1.2 }, boss: { hp: 6.0, hit: 1.45 }, ambush: { hp: 2.2, hit: 1.15 },
  /** XP per foe (× tier), per elite or ambush, per Lord; level n → n + 1 costs xpBase + xpStep × (n − 1). */
  xpKill: 10, xpElite: 45, xpBoss: 90, xpBase: 25, xpStep: 12,
  /** Heals, percent of max HP. */
  levelHealPct: 15, shrineHealPct: 35, restHealPct: 60, bossHealPct: 50,
  /** At most four active skills; two "Revise and resubmit" rerolls a visit (never sold); v2 P7 [C6]: one Shred a visit. */
  activeSlots: 4, rerolls: 2, shreds: 1,
  /** Seniority: +3% to every stat a level; level n needs 15 × n cumulative days; up to level 10. */
  seniorityPct: 3, seniorityDays: 15, seniorityMax: 10,
  /** Red Tape (the main game's token): 1 at the start, +1 every 10 days, at most 3 held. */
  redTapeStart: 1, redTapeEvery: 10, redTapeMax: 3,
  /** Petty cash: per foe beaten; Procurement prices; Lost Property's cash. */
  cashPerFoe: 10, espresso: { price: 30, healPct: 40 }, course: { price: 45 },
  /** Lost Property (a chest): 55% a skill pick, 25% a 20% heal, 20% petty cash. */
  treasure: { pick: 0.55, heal: 0.25, healPct: 20, cash: 40 },
  /** Mysteries (doc 54 §3.3): v1's shares of the mystery faces (v2 deals from the event pool, siteVisitEvents.json), and their numbers. */
  mysteries: { suggestion_box: 0.3, wellness: 0.25, non_compete: 0.15, rivals: 0.15, rumour: 0.15 },
  suggestionOdds: 0.65, suggestionHurtPct: 8, wellnessHealPct: 40, nonCompeteHpPct: 12, nonCompeteLevel: 3,
  rivalsXp: 20, rumourXp: 10, rumourCash: 20,
  /** Rewards in raid-equivalents (RE = the first-raid pot of the frontier dungeon, `raidPot(frontier, 1)`). */
  rePerDay: 0.025, rePerDayOvertime: 0.035, reElite: 0.12, reBoss: 0.4, reBoss2: 0.6,
  /** The lead's call C2 (docs/43, doc 58 §1.2): each visit's expense claim is capped at 1.25 RE, so a visit never out-earns raiding. */
  reCap: 1.25,
  /** v2 (docs/58 §4.3): Lost Property holds a Keycard this often; a Bullseye can open on days up to this one. */
  keycardChance: 0.1, bullseyeUntil: 20,
  /** v2 P6 event numbers: an elite-lite and an ambush-lite fight (of an elite's stat budget), Compound Interest, the defectors' file. */
  eventLite: { hp: 1.6, hit: 1.1 }, eventAmbush: { hp: 1.4, hit: 1.05 }, investDay: 20, investReturn: 1.5, defectorsMax: 16,
  /** Souls: this share of the frontier's hourly soul rate per foe beaten (about one raid's souls a visit). */
  soulsPerFoe: 0.15,
  /** Chapters: v2's eight rival firms in order (docs/58 §3, siteVisitRivals.ts); the next opens when this one's CEO falls. */
  chapters: 8,
  /** v2: a Nemesis member's share of an elite fight's stat budget (three of them on day 20), and Infernal Holdings' delegated CEO aides. */
  nemesisHp: 1.0, nemesisHit: 0.7, delegateAide: 0.3,
} as const;

/** Travel Vouchers (doc 54 §7.2, the Board Meeting pattern): one every 8 h, hold 3; the clock stops while the tray is full. */
export const VOUCHERS = { everyMs: 8 * 3_600_000, hold: 3, start: 1 } as const;

/** The d20 morning roll, faces inclusive (doc 54 §3.2). */
export const D20 = [
  { kind: 'enemy', faces: 8 }, // 1–8   40%
  { kind: 'treasure', faces: 3 }, // 9–11 15%
  { kind: 'shrine', faces: 2 }, // 12–13 10%
  { kind: 'merchant', faces: 2 }, // 14–15 10%
  { kind: 'mystery', faces: 4 }, // 16–19 20%
  { kind: 'ambush', faces: 1 }, // 20     5%
] as const;
export type RolledKind = typeof D20[number]['kind'];
export type DayKind = RolledKind | 'start' | 'elite' | 'boss' | 'rest';
/** Days that are fights. */
export const FIGHT_KINDS: readonly DayKind[] = ['enemy', 'ambush', 'elite', 'boss'];

// ---------------------------------------------------------------- the cards (doc 54 §4.1; v2 docs/58 §6)
export type Dept = 'paperwork' | 'facilities' | 'compliance';
type StatList = (keyof Stats)[];
export type Passive =
  | { t: 'stat'; stat: StatList; pct: number }
  | { t: 'mod'; key: 'lifesteal' | 'thorns' | 'doubleStrike' | 'shieldStart'; value: number }
  | { t: 'execute'; value: number } | { t: 'heal'; pct: number } | { t: 'gold'; pct: number } | { t: 'revive'; pct: number }
  | { t: 'pt'; stat: 'crit' | 'dodge' | 'critdmg'; value: number } | { t: 'skillPower'; pct: number }
  /** v2: Break Rooms heal this % more (a Field Kit mug; Occupational Health; the Zero-Hours Contract's −50). */
  | { t: 'rest'; pct: number }
  // ---------- v2 P7 (docs/58 §6.2), each read where it acts (siteVisitCore.ts for stats, siteVisit.ts for the day)
  /** Procurement prices this % lower (Expense Account, the Admin set). */
  | { t: 'shop'; pct: number }
  /** Mystery gambles this many points likelier to go well (Open-Door Policy). */
  | { t: 'odds'; pct: number }
  /** Heal this % of max HP every morning (Business Class). */
  | { t: 'walkHeal'; pct: number }
  /** Stats in a fight against an elite or a CEO (Lanyard of Authority), and a battle mod there (Whistleblower). */
  | { t: 'vsElite'; stat: StatList; pct: number } | { t: 'vsEliteMod'; key: 'thorns' | 'lifesteal'; value: number }
  /** +pct% attack and magic in the first fight after a Break Room (Hot Desk). */
  | { t: 'afterRest'; pct: number }
  /** +pct% attack and magic for every Overtime day (Overtime Approved). */
  | { t: 'overtimeAtk'; pct: number }
  /** +pct% to these stats for every level gained this visit (Morale Officer). */
  | { t: 'perLevel'; stat: StatList; pct: number }
  /** Petty cash after every fight won (Team Lunch). */
  | { t: 'fightCash'; n: number }
  /** The first active fires one action earlier (Inbox Zero: the cadence offset). */
  | { t: 'inbox' }
  /** The revive gets you up at this % (Golden Handshake). */
  | { t: 'reviveAt'; pct: number }
  /** A department pair counts as a trio (Synergy Consultant). */
  | { t: 'synergy' }
  /** +pct% Intel from the visit (Performance Bonus). */
  | { t: 'intelPct'; pct: number }
  /** +n Red Tape now and every 10 days (Red Tape Dispenser). */
  | { t: 'redTape'; n: number }
  /** No more rerolls this visit (Middle Management). */
  | { t: 'noRerolls' }
  /** Lose this % of max HP every morning (Burnout Culture). */
  | { t: 'dailyHurt'; pct: number }
  /** The Chaperone's skill fires this many times as often (Unpaid Intern; Field Agents, P8). */
  | { t: 'chaperone'; mult: number }
  /** +pct% attack and magic in a fight started below half HP (Performance Improvement Plan). */
  | { t: 'lowHpAtk'; pct: number }
  /** More active slots (Thought Leadership). */
  | { t: 'slot'; n: number }
  /** No passives are dealt for this many days from when it is signed (the Exclusivity Deal). */
  | { t: 'noPassives'; days: number }
  // set bonuses only
  /** Once a visit, a full heal when a fight leaves you under this % HP (Wellness Programme 4). */
  | { t: 'fullHeal'; pct: number }
  /** You act first in every fight (Flexible Working 4: the engine's ambush opening). */
  | { t: 'firstAction' }
  /** +n rerolls, +n Shreds a visit (Admin 3 and 4). */
  | { t: 'reroll'; n: number } | { t: 'shred'; n: number }
  // ---------- v2 P8 (docs/58 §5.2–5.3): personality perks and Training Records
  /** The day track shows this many more days ahead (Cautious). */
  | { t: 'peek'; n: number }
  /** +pct% speed in fights up to this day (Hyper). */
  | { t: 'earlySpd'; pct: number; until: number }
  /** Elites start this % down (Smug: "they are intimidated"). */
  | { t: 'eliteStartHp'; pct: number }
  /** +pct% defence and resistance in a fight started below half HP (Stubborn). */
  | { t: 'lowHpDef'; pct: number }
  /** The first hand of a visit shows this many cards (Methodical). */
  | { t: 'firstHand'; n: number }
  /** Heal this % before an elite or CEO fight (Dramatic: the boss intro). */
  | { t: 'bossHeal'; pct: number }
  /** +pct% skill damage while the build holds an active of this department (Bookish: Paperwork). */
  | { t: 'deptPower'; dept: Dept; pct: number }
  /** Once a visit, the first fight to leave you under `at`% HP heals pct% (Training: Second wind). */
  | { t: 'secondWind'; pct: number; at: number }
  /** One department counts one higher (Training: Specialism). */
  | { t: 'deptUp'; dept: Dept };
export const PASSIVE_TYPES: readonly Passive['t'][] = ['stat', 'mod', 'execute', 'heal', 'gold', 'revive', 'pt', 'skillPower', 'rest', 'shop', 'odds', 'walkHeal', 'vsElite', 'vsEliteMod',
  'afterRest', 'overtimeAtk', 'perLevel', 'fightCash', 'inbox', 'reviveAt', 'synergy', 'intelPct', 'redTape', 'noRerolls', 'dailyHurt', 'chaperone', 'lowHpAtk', 'slot', 'noPassives', 'fullHeal', 'firstAction', 'reroll', 'shred',
  'peek', 'earlySpd', 'eliteStartHp', 'lowHpDef', 'firstHand', 'bossHeal', 'deptPower', 'secondWind', 'deptUp'];
/** docs/58 §6.1: the groups of the 77 (and the mode's own hidden helpers: Field Kit items and a pact's scar). */
export type CardGroup = 'active' | 'passive' | 'signature' | 'senior' | 'pact' | 'merger' | 'kit' | 'scar'
  /** v2 P8 (docs/58 §5): a Field Agent's perk, Training Records and the Album bonus, carried in the build as hidden cards. */
  | 'perk' | 'training' | 'album'
  /** v2 P9 (docs/58 §9.2): an Intelligence Division node that acts in a fight (Field Operations), carried as a hidden card. */
  | 'division';
export type CardRarity = 'common' | 'rare' | 'epic' | 'pact' | 'merger';
/** docs/58 §6.4: the six policy sets. */
export type SetId = 'wellness' | 'safety' | 'performance' | 'flexible' | 'politics' | 'admin';
export const SET_IDS: readonly SetId[] = ['wellness', 'safety', 'performance', 'flexible', 'politics', 'admin'];
/** docs/58 §6.3: a Merger is an evolved active plus its catalyst; it fires the active (Lv 5) with these cadences. */
/**
 * A Merger (docs/58 §6.3). `skills` and the card's `passive` are the P7 build (rules 2), kept so its saved fights replay.
 * `hooks` is doc 58's own effect (rules 3, CA rest), which replaces both: the skills with their hook flags, the battle
 * mods the hook needs, and the passive lines kept (none: the P7 stat lines stood in for the hooks).
 */
export interface MergerSpec { active: SkillId; catalyst: string; skills: SkillMod[];
  hooks?: { skills: SkillMod[]; mods?: Pick<BattleMods, 'frozenTakenPct' | 'thornsShock' | 'poisonLeechPct' | 'critBleedPct'>; passive?: Passive[] } }
export interface VisitCard {
  id: string; group: CardGroup; rarity: CardRarity; active?: BattleSkillId; passive?: Passive[];
  /** A class signature: offered only to that class. */
  cls?: ClassId; dept?: Dept; max: number;
  /** Never offered on a pick (the Non-compete Clause's price, a pact's scar, a Field Kit item, a pact, a Merger). */
  hidden?: boolean;
  /** v2 (docs/58 §5.4): a Field Kit item, one per slot, kept for the visit (it goes home with the agent once Field Agents open). */
  kit?: 'weapon' | 'armour' | 'trinket' | 'commute';
  /** v2 P7: the policy set it belongs to (docs/58 §6.4). */
  set?: SetId;
  /** v2 P7: a senior signature, offered from this Seniority (docs/58 §5.3). */
  senior?: number;
  /** v2 P7: offered only while the build holds this card (Golden Handshake), or has a Chaperone ('chaperone', P8). */
  needs?: string;
  merger?: MergerSpec;
}
/** The rarities dealt at random and their weights (doc 54: 70 / 24 / 6). */
export type DealRarity = 'common' | 'rare' | 'epic';
const raw = cardData as unknown as { pity: { epicMax: number; step?: number }; sets: Record<SetId, { tiers: { n: number; bonus: Passive[] }[] }>; cards: VisitCard[] };
function bad(what: string): never { throw new Error(`siteVisitCards.json: ${what}`); }
/** v2 (docs/58 §7): a pact's lasting price, 1% max HP a copy (Signed For, Forge a Copy); and the Field Kit items (docs/58 §5.4). */
const HELPERS: readonly VisitCard[] = [
  { id: 'pact_scar', group: 'scar', rarity: 'common', hidden: true, passive: [{ t: 'stat', stat: ['hp'], pct: -1 }], max: 60 },
  // Small, mostly effects, one per slot. Stand-in art is the gear library (standIns.ts).
  { id: 'kit_stapler', group: 'kit', rarity: 'common', hidden: true, kit: 'weapon', passive: [{ t: 'stat', stat: ['atk', 'mag'], pct: 5 }], max: 4 },
  { id: 'kit_umbrella', group: 'kit', rarity: 'rare', hidden: true, kit: 'weapon', passive: [{ t: 'pt', stat: 'crit', value: 5 }, { t: 'stat', stat: ['atk', 'mag'], pct: 4 }], max: 4 },
  { id: 'kit_jacket', group: 'kit', rarity: 'common', hidden: true, kit: 'armour', passive: [{ t: 'stat', stat: ['def', 'res'], pct: 6 }], max: 4 },
  { id: 'kit_boots', group: 'kit', rarity: 'common', hidden: true, kit: 'armour', passive: [{ t: 'stat', stat: ['hp'], pct: 6 }], max: 4 },
  { id: 'kit_hardhat', group: 'kit', rarity: 'rare', hidden: true, kit: 'armour', passive: [{ t: 'mod', key: 'shieldStart', value: 10 }, { t: 'stat', stat: ['def'], pct: 4 }], max: 4 },
  { id: 'kit_mug', group: 'kit', rarity: 'common', hidden: true, kit: 'trinket', passive: [{ t: 'rest', pct: 10 }], max: 4 },
  { id: 'kit_lanyard', group: 'kit', rarity: 'common', hidden: true, kit: 'trinket', passive: [{ t: 'gold', pct: 15 }], max: 4 },
  { id: 'kit_inkwell', group: 'kit', rarity: 'rare', hidden: true, kit: 'trinket', passive: [{ t: 'skillPower', pct: 10 }], max: 4 },
  { id: 'kit_broom', group: 'kit', rarity: 'common', hidden: true, kit: 'commute', passive: [{ t: 'stat', stat: ['spd'], pct: 5 }], max: 4 },
  { id: 'kit_bicycle', group: 'kit', rarity: 'rare', hidden: true, kit: 'commute', passive: [{ t: 'stat', stat: ['spd'], pct: 8 }], max: 4 },
];
// ---------------------------------------------------------------- v2 P8, Field Agents (docs/58 §5)
/** The game's twelve personalities (content/adventurers.json; DEC-005), each a Field Agent's perk (docs/58 §5.2). */
export const PERSONALITY_IDS = ['RECKLESS', 'CAUTIOUS', 'HEARTY', 'HYPER', 'SMUG', 'FIDGETY', 'BOOKISH', 'STUBBORN', 'LAZY', 'METHODICAL', 'DRAMATIC', 'GREEDY'] as const;
export type PersonalityId = typeof PERSONALITY_IDS[number];
export const PERKS: Record<PersonalityId, Passive[]> = {
  RECKLESS: [{ t: 'odds', pct: 10 }, { t: 'rest', pct: -10 }],
  CAUTIOUS: [{ t: 'peek', n: 1 }],
  HEARTY: [{ t: 'stat', stat: ['hp'], pct: 8 }],
  HYPER: [{ t: 'earlySpd', pct: 10, until: 10 }],
  SMUG: [{ t: 'eliteStartHp', pct: 5 }],
  FIDGETY: [{ t: 'reroll', n: 1 }],
  BOOKISH: [{ t: 'odds', pct: 5 }, { t: 'deptPower', dept: 'paperwork', pct: 5 }],
  STUBBORN: [{ t: 'lowHpDef', pct: 10 }],
  LAZY: [{ t: 'rest', pct: 15 }, { t: 'stat', stat: ['spd'], pct: -5 }],
  METHODICAL: [{ t: 'firstHand', n: 4 }],
  DRAMATIC: [{ t: 'bossHeal', pct: 5 }, { t: 'reroll', n: 1 }],
  GREEDY: [{ t: 'gold', pct: 20 }],
};
/** The Field Kit's slots and grades (docs/58 §5.4): three of one item and grade merge into one of the next grade. */
export const KIT_SLOTS = ['weapon', 'armour', 'trinket', 'commute'] as const;
export type KitSlot = typeof KIT_SLOTS[number];
export const KIT_GRADES = ['Common', 'Rare', 'Epic', 'Executive'] as const;
/** docs/58 §5: the roster (8 classes × 2 looks), the Field Kit's stat cap, Training, the Album bonus, the Chaperone. */
export const FIELD = {
  rosterMax: 16, /** building levels (docs/92): the most the Tavern adds to the roster (H1's heroRosterBonus at Lv 4+) */ rosterBonusMax: 4, itemsMax: 40, referralsMax: 3,
  /** A whole Field Kit adds at most this % to any stat (docs/58 §5.4, §9.4). */
  kitCapPct: 15,
  /** A Training Record point every this many Seniority levels (docs/58 §5.3); a duplicate recruit adds one. */
  trainingEvery: 2,
  /** +0.5% to every stat per recruited agent, at most +5% (docs/58 §5.6). */
  albumPct: 0.5, albumMax: 10,
  /** Seniority milestones (docs/58 §5.3): a third reroll at 6, the gold frame at 10 (pins and the senior signature are P7). */
  rerollAt: 6, goldFrameAt: 10,
  /** The Chaperone's level rises with visits it joins, 1 to 10. It acts this often against the agent (0.75: its special every 4th of the agent's actions), a little more each level. */
  chapMaxLevel: 10, chapSpeed: 0.75, chapSpeedPerLevel: 0.03,
} as const;
/** The Chaperone's species skills (docs/58 §5.5), each an engine special that needs no stats (it fights at 1 attack). */
export const CHAP_SKILLS = { mop: 'cleanse', trip: 'gaze', file: 'weaken', market: 'howl' } as const;
export type ChapSkill = keyof typeof CHAP_SKILLS;
const PERK_CARDS: VisitCard[] = PERSONALITY_IDS.map(p => ({ id: `perk_${p.toLowerCase()}`, group: 'perk', rarity: 'common', hidden: true, passive: PERKS[p], max: 1 }));
const TRAINING_CARDS: VisitCard[] = [
  { id: 'train_second_wind', group: 'training', rarity: 'common', hidden: true, passive: [{ t: 'secondWind', pct: 10, at: 20 }], max: 1 },
  ...(['paperwork', 'facilities', 'compliance'] as const).map((d): VisitCard => ({ id: `train_spec_${d}`, group: 'training', rarity: 'common', hidden: true, passive: [{ t: 'deptUp', dept: d }], max: 1 })),
  { id: 'album_bonus', group: 'album', rarity: 'common', hidden: true, passive: [{ t: 'stat', stat: ['hp', 'atk', 'def', 'mag', 'res', 'spd'], pct: 0.5 }], max: 10 },
];
/**
 * v2 P9 (docs/58 §9.2, §9.4): the Intelligence Division's Field Operations nodes that act in a fight, as hidden cards
 * (the visit's build carries them, so a fight's snapshot replays). The whole Division adds at most DIVISION_CAP_PCT to
 * any stat (agentStats clamps it, as it does the Field Kit). Field Rations is a Break Room bonus, not a stat.
 */
export const DIVISION_CAP_PCT = 15;
const ALL_STATS: StatList = ['hp', 'atk', 'def', 'mag', 'res', 'spd'];
const DIVISION_CARDS: VisitCard[] = ([
  ['div_fo_1', [{ t: 'stat', stat: ['hp'], pct: 3 }]],
  ['div_fo_2', [{ t: 'stat', stat: ['atk', 'mag'], pct: 3 }]],
  ['div_fo_3', [{ t: 'stat', stat: ['def', 'res'], pct: 3 }]],
  ['div_fo_4', [{ t: 'rest', pct: 10 }]],
  ['div_fo_5', [{ t: 'stat', stat: ALL_STATS, pct: 3 }]],
  ['div_fo_6', [{ t: 'stat', stat: ['spd'], pct: 3 }]],
  // Analysis 1, Floor Plans: the day track reads two more rolled days ahead (information only; the die is drawn per day).
  ['div_an_1', [{ t: 'peek', n: 2 }]],
] as [string, Passive[]][]).map(([id, passive]): VisitCard => ({ id, group: 'division', rarity: 'common', hidden: true, passive, max: 1 }));
const SKILL_SET = new Set<string>([...SKILL_IDS, ...SV_SKILL_IDS]);
const STATS = new Set<string>(STAT_KEYS);
/** The 77 (src/v04/content/siteVisit/siteVisitCards.json), checked on load, then the mode's hidden helpers. */
export const VISIT_CARDS: readonly VisitCard[] = [...raw.cards.map(c => {
  if (!['active', 'passive', 'signature', 'senior', 'pact', 'merger'].includes(c.group)) bad(`${c.id}: group ${c.group}`);
  if (c.active && !SKILL_SET.has(c.active)) bad(`${c.id}: unknown skill ${c.active}`);
  if (c.cls && !(CLASS_IDS as readonly string[]).includes(c.cls)) bad(`${c.id}: class ${c.cls}`);
  if (c.set && !SET_IDS.includes(c.set)) bad(`${c.id}: set ${c.set}`);
  for (const p of c.passive ?? []) { if (!PASSIVE_TYPES.includes(p.t)) bad(`${c.id}: passive ${p.t}`); if ('stat' in p && Array.isArray(p.stat) && p.stat.some(k => !STATS.has(k))) bad(`${c.id}: stat`); }
  if (c.merger && (!SKILL_SET.has(c.merger.active) || !c.merger.skills.length || c.merger.skills.some(k => k.id !== c.merger!.active))) bad(`${c.id}: merger`);
  if (c.merger?.hooks && (!c.merger.hooks.skills.length || c.merger.hooks.skills.some(k => k.id !== c.merger!.active))) bad(`${c.id}: merger hooks`);
  if (!(c.max >= 1)) bad(`${c.id}: max`);
  return c;
}), ...HELPERS, ...PERK_CARDS, ...TRAINING_CARDS, ...DIVISION_CARDS];
const BY_ID = new Map(VISIT_CARDS.map(c => [c.id, c]));
if (BY_ID.size !== VISIT_CARDS.length) bad('duplicate ids');
for (const c of VISIT_CARDS) if (c.merger && (!BY_ID.get(c.merger.catalyst) || BY_ID.get(c.merger.catalyst)!.group !== 'passive')) bad(`${c.id}: catalyst`);
export const visitCard = (id: string): VisitCard | undefined => BY_ID.get(id);
export const isVisitCard = (id: unknown): id is string => typeof id === 'string' && BY_ID.has(id);
/** The skill's department (the four new actives included). */
export const DEPT = Object.fromEntries(VISIT_CARDS.filter(c => c.active).map(c => [c.active!, c.dept!])) as Record<BattleSkillId, Dept>;
/** docs/58 §6.3: the eight Mergers, in table order. */
export const MERGERS: readonly VisitCard[] = VISIT_CARDS.filter(c => c.merger);
/** docs/58 §6.4: each set's tiers (owning n distinct members gives the bonus; tiers add up). */
export const SETS: Readonly<Record<SetId, { tiers: readonly { n: number; bonus: readonly Passive[] }[] }>> = raw.sets;
for (const id of SET_IDS) if (!SETS[id]?.tiers.length) bad(`set ${id}`);
/** The members of a set (the card ids whose `set` it is). */
export const setMembers = (id: SetId): string[] => VISIT_CARDS.filter(c => c.set === id).map(c => c.id);
export const RARITY_WEIGHT: Record<DealRarity, number> = { common: 70, rare: 24, epic: 6 };
/** Actives are weighted ×1.4 in a hand. */
export const ACTIVE_WEIGHT = 1.4;
/**
 * v2 P7 (docs/58 §6.3): with twelve actives in a 77-card pool a skill rarely came round often enough to evolve, so a
 * Merger was out of reach. An active you hold (under Lv 5) is dealt this much more often, and the catalyst of an active
 * at Lv 4 or more this much more often again, so evolutions and Mergers are a plan a player can follow.
 */
export const BUILD_WEIGHT = { ownedActive: 3, catalyst: 4 } as const;
/**
 * docs/58 §6.5, the Epic pity, visible: every hand without an Epic doubles the Epic weight, and the hand after
 * `epicMax` of them without one holds an Epic (while one is left to deal). The pick sheet shows "next Epic within N".
 */
export const EPIC_PITY: { readonly max: number; readonly step: number } = { max: raw.pity.epicMax, step: raw.pity.step ?? 2 };

// ---------------------------------------------------------------- the rival's staff, by tier (doc 54 §7.4)
export const FOE_POOLS: readonly (readonly MonsterId[])[] = [
  ['goblin_grunt', 'slime_intern', 'goblin_shaman', 'skeleton_clerk', 'mimic_accountant', 'imp_marketing', 'ogre_bouncer', 'spider_hr'],
  ['hellhound_courier', 'gargoyle_night_guard', 'orc_union_rep', 'mummy_records_clerk', 'gremlin_it', 'cultist_compliance_officer', 'wisp_consultant'],
  ['succubus_sales_rep', 'lich_accountant', 'minotaur_middle_manager', 'werewolf_night_lead', 'banshee_receptionist', 'plague_doctor', 'brimstone_golem_doorman', 'wraith_auditor'],
  ['fallen_angel_chaplain', 'beholder_auditor', 'djinn_concierge', 'chimera_liaison'],
  ['hydra_board_member', 'dragon_cfo', 'kraken_logistics_chief', 'archdemon_vp'],
];
/** A new tier of foe every 12 days (the chapter adds one). */
export const TIER_DAYS = 12;

/**
 * The pacing of the screen (ms at 1×; the UI divides by the speed except where it says otherwise). Shared with the
 * simulator so its minutes-per-visit are the screen's own, not a guess.
 */
export const PACE = {
  /** The walk to the next room and the die's tumble and landing. */
  walkMs: 1500, rollMs: 900, landMs: 700,
  /** One battle beat (an action and its hits), the foes' entrance and the result banner. */
  beatMs: 520, minBeatMs: 120, entranceMs: 600, bannerMs: 900,
  /** Elite and Lord intro cards. */
  introMs: 2300,
  /** A pick's Auto countdown (never sped up: a person reads the cards) and the stamp before the sheet closes. */
  pickMs: 2200, stampMs: 450,
  /** Shop and mystery Auto countdowns (never sped up), and the pause on a non-fight day. */
  choiceMs: 1800, eventMs: 1100,
  /** The beat at dusk before Auto walks on. */
  duskMs: 700,
  /**
   * Tommy's playtest: under Auto a beat with text on it stays up to be read, about 230 ms a word, 2.2 s to 6 s at 1×;
   * 2× halves it; 4× keeps the quick pace above. Tap the notes to skip ahead.
   */
  readMsPerWord: 230, readMinMs: 2200, readMaxMs: 6000,
} as const;
