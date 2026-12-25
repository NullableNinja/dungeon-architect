// v1 Competitor Analysis (docs/54_ADVENTURER_MODE.md, approved 2026-12-25 with the lead's calls in §11): the tuning of a
// Site Visit. Every number here is the doc's (§3, §4, §6, §7), measured on the real battle engine by the proposal model
// (tools/sim/proposals/siteVisit.ts) and re-checked against this engine by tests/v1-site-visit-sim.test.ts. Pure data:
// no rules live here.
import { RAID } from './data05';
import type { ClassId, MonsterId, SkillId, Stats } from './types';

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
   * Foes: monster base × crewStatMult × dayGrowth^(day − 1) × chapterStep^(chapter − 1). The lead's call C1 (docs/43,
   * doc 58 §1.2): a chapter is ×1.08 harder than the last and the monster tier rises every 4 chapters (v1 had ×1.4 and
   * a tier every chapter, which made chapter 8 ten times harder).
   */
  // v2 P6: foes grow 1.048 a day (v1 1.052): the event library's guard (every choice within ±0.03 RE of walking past) made
  // Break Rooms and free picks smaller, so the walls ease to keep the first-try CEO rate in doc 58's band.
  dayGrowth: 1.048, chapterStep: 1.08, tierEveryChapters: 4, enemyHp: 1.0, enemyHit: 1.55,
  elite: { hp: 2.4, hit: 1.2 }, boss: { hp: 6.0, hit: 1.45 }, ambush: { hp: 2.2, hit: 1.15 },
  /** XP per foe (× tier), per elite or ambush, per Lord; level n → n + 1 costs xpBase + xpStep × (n − 1). */
  xpKill: 10, xpElite: 45, xpBoss: 90, xpBase: 25, xpStep: 12,
  /** Heals, percent of max HP. */
  levelHealPct: 15, shrineHealPct: 35, restHealPct: 60, bossHealPct: 50,
  /** At most four active skills; two "Revise and resubmit" rerolls a visit (never sold). */
  activeSlots: 4, rerolls: 2,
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

// ---------------------------------------------------------------- the cards (doc 54 §4.1)
export type Dept = 'paperwork' | 'facilities' | 'compliance';
export type Passive =
  | { t: 'stat'; stat: (keyof Stats)[]; pct: number }
  | { t: 'mod'; key: 'lifesteal' | 'thorns' | 'doubleStrike' | 'shieldStart'; value: number }
  | { t: 'execute'; value: number } | { t: 'heal'; pct: number } | { t: 'gold'; pct: number } | { t: 'revive'; pct: number }
  | { t: 'pt'; stat: 'crit' | 'dodge' | 'critdmg'; value: number } | { t: 'skillPower'; pct: number }
  /** v2: Break Rooms heal this % more (a Field Kit mug). */
  | { t: 'rest'; pct: number };
export interface VisitCard {
  id: string; rarity: 'common' | 'rare' | 'epic'; active?: SkillId; passive?: Passive[];
  /** A class signature: offered only to that class. */
  cls?: ClassId; dept?: Dept; max: number;
  /** Never offered on a pick (the Non-compete Clause's price, a pact's scar, a Field Kit item). */
  hidden?: boolean;
  /** v2 (docs/58 §5.4): a Field Kit item, one per slot, kept for the visit (it goes home with the agent once Field Agents open). */
  kit?: 'weapon' | 'armour' | 'trinket' | 'commute';
}
export const DEPT: Record<SkillId, Dept> = {
  paper_cut: 'paperwork', throwing_stars: 'paperwork', arcane_memo: 'paperwork',
  fireball: 'facilities', ice_shard: 'facilities', meteor: 'facilities', poison_cloud: 'compliance', chain_lightning: 'compliance',
};
const ACTIVE_IDS: readonly SkillId[] = ['throwing_stars', 'fireball', 'chain_lightning', 'ice_shard', 'poison_cloud', 'meteor', 'paper_cut', 'arcane_memo'];
/** The 8 run skills (Lv 1–5, evolve at 5), 17 run cards (cards.json ids; cross_training is the mode's own) and 8 class signatures. */
export const VISIT_CARDS: readonly VisitCard[] = [
  ...ACTIVE_IDS.map((id): VisitCard => ({ id, rarity: id === 'meteor' ? 'rare' : 'common', active: id, dept: DEPT[id], max: 5 })),
  { id: 'mandatory_fun_day', rarity: 'common', passive: [{ t: 'stat', stat: ['atk', 'mag'], pct: 12 }], max: 5 },
  { id: 'office_snack_stash', rarity: 'common', passive: [{ t: 'stat', stat: ['hp'], pct: 15 }], max: 5 },
  { id: 'ergonomic_workshop', rarity: 'common', passive: [{ t: 'stat', stat: ['def', 'res'], pct: 15 }], max: 5 },
  { id: 'espresso_policy', rarity: 'common', passive: [{ t: 'stat', stat: ['spd'], pct: 10 }], max: 3 },
  { id: 'peer_review', rarity: 'common', passive: [{ t: 'pt', stat: 'crit', value: 6 }], max: 4 },
  { id: 'flexible_hours', rarity: 'common', passive: [{ t: 'pt', stat: 'dodge', value: 5 }], max: 4 },
  { id: 'free_pizza_friday', rarity: 'common', passive: [{ t: 'heal', pct: 10 }], max: 3 },
  { id: 'blood_donation', rarity: 'common', passive: [{ t: 'mod', key: 'lifesteal', value: 8 }], max: 3 },
  { id: 'office_thistles', rarity: 'common', passive: [{ t: 'mod', key: 'thorns', value: 15 }], max: 3 },
  { id: 'safety_briefing', rarity: 'common', passive: [{ t: 'mod', key: 'shieldStart', value: 15 }], max: 3 },
  { id: 'team_building', rarity: 'common', passive: [{ t: 'mod', key: 'doubleStrike', value: 10 }], max: 3 },
  { id: 'hazard_pay', rarity: 'common', passive: [{ t: 'gold', pct: 25 }], max: 2 },
  { id: 'constructive_feedback', rarity: 'common', passive: [{ t: 'pt', stat: 'critdmg', value: 20 }], max: 3 },
  { id: 'termination_notice', rarity: 'rare', passive: [{ t: 'execute', value: 12 }], max: 1 },
  { id: 'severance_package', rarity: 'rare', passive: [{ t: 'revive', pct: 40 }], max: 1 },
  { id: 'hostile_takeover', rarity: 'epic', passive: [{ t: 'stat', stat: ['atk', 'mag'], pct: 30 }, { t: 'stat', stat: ['hp'], pct: -10 }], max: 1 },
  { id: 'cross_training', rarity: 'rare', passive: [{ t: 'skillPower', pct: 20 }], max: 2 },
  { id: 'non_compete', rarity: 'epic', hidden: true, passive: [{ t: 'stat', stat: ['hp'], pct: -12 }], max: 3 },
  // v2 (docs/58 §7): a pact's lasting price, 1% max HP a copy (Signed For, Forge a Copy).
  { id: 'pact_scar', rarity: 'common', hidden: true, passive: [{ t: 'stat', stat: ['hp'], pct: -1 }], max: 60 },
  // v2 Field Kit items (docs/58 §5.4): small, mostly effects, one per slot. Stand-in art is the gear library (standIns.ts).
  { id: 'kit_stapler', rarity: 'common', hidden: true, kit: 'weapon', passive: [{ t: 'stat', stat: ['atk', 'mag'], pct: 5 }], max: 1 },
  { id: 'kit_umbrella', rarity: 'rare', hidden: true, kit: 'weapon', passive: [{ t: 'pt', stat: 'crit', value: 5 }, { t: 'stat', stat: ['atk', 'mag'], pct: 4 }], max: 1 },
  { id: 'kit_jacket', rarity: 'common', hidden: true, kit: 'armour', passive: [{ t: 'stat', stat: ['def', 'res'], pct: 6 }], max: 1 },
  { id: 'kit_boots', rarity: 'common', hidden: true, kit: 'armour', passive: [{ t: 'stat', stat: ['hp'], pct: 6 }], max: 1 },
  { id: 'kit_hardhat', rarity: 'rare', hidden: true, kit: 'armour', passive: [{ t: 'mod', key: 'shieldStart', value: 10 }, { t: 'stat', stat: ['def'], pct: 4 }], max: 1 },
  { id: 'kit_mug', rarity: 'common', hidden: true, kit: 'trinket', passive: [{ t: 'rest', pct: 10 }], max: 1 },
  { id: 'kit_lanyard', rarity: 'common', hidden: true, kit: 'trinket', passive: [{ t: 'gold', pct: 15 }], max: 1 },
  { id: 'kit_inkwell', rarity: 'rare', hidden: true, kit: 'trinket', passive: [{ t: 'skillPower', pct: 10 }], max: 1 },
  { id: 'kit_broom', rarity: 'common', hidden: true, kit: 'commute', passive: [{ t: 'stat', stat: ['spd'], pct: 5 }], max: 1 },
  { id: 'kit_bicycle', rarity: 'rare', hidden: true, kit: 'commute', passive: [{ t: 'stat', stat: ['spd'], pct: 8 }], max: 1 },
  { id: 'sig_knight', rarity: 'rare', cls: 'knight', passive: [{ t: 'mod', key: 'shieldStart', value: 20 }, { t: 'stat', stat: ['def'], pct: 15 }], max: 1 },
  { id: 'sig_paladin', rarity: 'rare', cls: 'paladin', passive: [{ t: 'heal', pct: 12 }, { t: 'stat', stat: ['res'], pct: 15 }], max: 1 },
  { id: 'sig_rogue', rarity: 'rare', cls: 'rogue', passive: [{ t: 'pt', stat: 'crit', value: 10 }, { t: 'mod', key: 'doubleStrike', value: 10 }], max: 1 },
  { id: 'sig_ranger', rarity: 'rare', cls: 'ranger', passive: [{ t: 'pt', stat: 'dodge', value: 8 }, { t: 'stat', stat: ['atk'], pct: 12 }], max: 1 },
  { id: 'sig_barbarian', rarity: 'rare', cls: 'barbarian', passive: [{ t: 'mod', key: 'lifesteal', value: 10 }, { t: 'stat', stat: ['atk'], pct: 10 }], max: 1 },
  { id: 'sig_mage', rarity: 'rare', cls: 'mage', passive: [{ t: 'skillPower', pct: 25 }], max: 1 },
  { id: 'sig_cleric', rarity: 'rare', cls: 'cleric', passive: [{ t: 'heal', pct: 15 }, { t: 'stat', stat: ['hp'], pct: 10 }], max: 1 },
  { id: 'sig_bard', rarity: 'rare', cls: 'bard', passive: [{ t: 'gold', pct: 20 }, { t: 'stat', stat: ['atk', 'mag'], pct: 15 }], max: 1 },
];
const BY_ID = new Map(VISIT_CARDS.map(c => [c.id, c]));
export const visitCard = (id: string): VisitCard | undefined => BY_ID.get(id);
export const isVisitCard = (id: unknown): id is string => typeof id === 'string' && BY_ID.has(id);
export const RARITY_WEIGHT = { common: 70, rare: 24, epic: 6 } as const;
/** Actives are weighted ×1.4 in a hand. */
export const ACTIVE_WEIGHT = 1.4;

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
