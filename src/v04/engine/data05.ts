import type { BossGate, ThemeId, TrapId } from './types';
import { EMPIRE_RULES, branchHirePrice, branchLevelPrice } from './branchRules'; // Package C rules batch 1 (leaf module)
import { ORIGINAL_THEME_IDS, THEME_IDS } from './types';
import { themeText } from './content05'; // doc 57: dungeonName finds the theme a name belongs to
import { finiteCap } from './finite'; // v0.9.2 R-002
import { ECON_V2, dungeonStep, magStep, tierStep, wallMult } from './econV2'; // economy v2 (docs/70 option C; E1b), behind featureOn('econV2')
import { ECON, LITE_R6, SHIPPED, staffForBonus } from './econFlag'; // Package B Lite + R6

/** v0.5 Raid Board tuning (DEC-038). Every number lives here; the economy simulator checks the pacing targets. */
/** Today's hero step past the escalation cap (RAID.lateDungeonPower / lateHpPower read these while economy v2 is off). */
const lateBase = { atk: 1.3, hp: 1.33 };
/** E1b economy v2: the extra hero step of Dungeons 2–4 (`ECON_V2.hero.early`; ×1 off and from D5), which does not carry into later dungeons. */
const earlyHeroMult = (n: number) => (ECON_V2.enabled ? ECON_V2.hero.early[Math.floor(n) - 1] ?? 1 : 1);
export const RAID = {
  // Raids to clear grow 5, 6, 8, 10… then CAP: endless depth comes from escalating difficulty and prestige, never from
  // an exponential raid count (uncapped, dungeon 100 needed ~19.6 billion raids — Tommy, 2026-12-22).
  partiesBase: 5, partiesGrowth: 1.25, partiesCap: 10,
  boardBase: 24, boardStep: 2, boardMax: 40,
  // Boss alarm turns for dungeon 1; +1 per gate every two dungeons, capped.
  alarmBase: [8, 16, 24] as const, alarmMax: [12, 24, 36] as const,
  // Hero power: per dungeon (compounding) and per raid inside a dungeon (linear).
  // v0.8 WP-01 retune: heroBase 1.6 → 1.9 (×1.19) so a random-fork player keeps today's pacing on the harsher board;
  // v0.8 WP-15: the dungeon 1 champion step of the on-ramp 100% → 85% (with championMult 1.0 there it is 0.88× today's).
  heroBase: 1.9, heroHpMult: 2.2, tutorialMult: 0.45, onRamp: [0.7, 0.8, 0.9, 0.85] as number[], dungeonPower: 2.0, dungeonEscalation: 1.15, raidPower: 0.08, championMult: 1.15, lapPower: 0.05,
  // v0.9.2 R-002: the dungeon from which the hero step stops escalating (a flat step after it). v0.10 balance pass
  // (docs/44 §3.2): 60 → 4 and the flat step ×2 → ×1.3. Board fatigue took away the % max-HP answer to the escalating
  // curve, so the crew must keep up with it: on the old curve the first run walled at D7–D9 by 20 h (21–25% wins).
  escalationCap: 4,
  // E1b economy v2 (option D): ×1.5 attack / ×1.53 HP past the cap when `featureOn('econV2')` (ECON_V2.hero). Assigning
  // sets today's value, as before.
  get lateDungeonPower(): number { return ECON_V2.enabled ? ECON_V2.hero.lateDungeonPower : lateBase.atk; },
  set lateDungeonPower(v: number) { lateBase.atk = v; },
  // v0.10.3 (docs/44 §5): past the cap the step splits by stat (heroes.ts `lateStatMult`): attack keeps ×1.3 a dungeon,
  // HP ×1.33 and armour (def, res) ×1.05, and a small party's armour takes the square-rooted size bonus. On the full
  // ×1.3 for every stat a D8 hero took 1,000–4,600 crew hits to down (D2: 20), so only percent damage decided fights.
  get lateHpPower(): number { return ECON_V2.enabled ? ECON_V2.hero.lateHpPower : lateBase.hp; },
  set lateHpPower(v: number) { lateBase.hp = v; },
  lateDefPower: 1.05, lateDefSizeRoot: true,
  // Solo heroes and small parties are individually tougher.
  sizeMult: [0, 2.3, 1.45, 1.15, 1] as const,
  // Gold: raid prize pot, ticket booth per lap, hero pocket money.
  potBase: 250, potDungeonGrowth: 1.42, potRaidGrowth: 0.08, championPot: 2.5,
  ticketBase: 12, heroGoldPct: 8,
  // v0.8 WP-01 "the board bites" (lead-dev ruling: design team B's Burn-out campfires): vaults no longer heal (was 10%);
  // a campfire heals 20% and revives one fallen hero at 25% (was 25/30), then burns out for the rest of the raid.
  vaultGrabPct: 15, vaultInterestPct: 50, vaultHealPct: 0,
  campfireHealPct: 20, campfireRevivePct: 25, shrineBuffPct: 10,
  // v0.8 WP-01: the party is Winded +1 after every minion-room fight it survives (one party-wide counter, max 3): −8%
  // attack, magic, defence and resistance per stack, cleared after the next boss fight. Room fights are ambushes.
  windedPct: 8, windedMax: 3,
  // v0.8 WP-15 "the early wall": champions on dungeons 1–2 have no extra multiplier, and those losses never steal an item.
  championEarlyDungeons: 2, probationDungeons: 2,
  // end v0.8 WP-01 / WP-15
  theftPct: 15, theftCapPots: 1, consolationPct: 12, replayDifficulty: 0.7,
  soulsPerHero: ECON.liteR6 ? LITE_R6.soulsPerHero : SHIPPED.soulsPerHero, soulsDungeonGrowth: 1.25, // Package B R4: 1.5 under Lite + R6
  xpPerRaid: 30, xpDungeonGrowth: 1.25, xpLossMult: 0.5,
  heroGearChance: 0.8, roomLevelBonusPct: 4, fortifyPct: 25,
  // v0.9 Hoard cap (docs/38): the design raid length (docs/26: ~5 min at 1x), for a deterministic raid income per hour.
  raidMinutesTarget: 5,
  // v0.10 R-006 board fatigue (MARCUS-01, Decision 3, docs/44): the board softens a party but can't finish it. Traps,
  // the Furnace, the Grill and memos can't take a hero below this percent of max HP; only fights down heroes. The floor
  // ramps in: none before `fatigueFromDungeon` (the crew already decides there), +`fatigueRampPct` a dungeon, up to the full floor.
  fatigueFloorPct: 30, fatigueFromDungeon: 5, fatigueRampPct: 10,
  // v1.0 readiness #11 (docs/44 §7.1): crew-proof parties. A party with no tank and no healer (`sustainless`: no
  // taunting class, no class that heals) has nothing to hold it up across the board's fights: it loses HP in every room
  // and dies at a gate, so any crew won it, halved or doubled (100% at D8–D20). From `sustainlessFromDungeon` (where board
  // fatigue and sudden death start) such a party is `sustainlessToughness` × tougher (HP, defence and resistance, the
  // stats the size bonus scales): about as hard as a party with a tank or a healer, and crew strength moves it again.
  sustainlessFromDungeon: 5, sustainlessToughness: 2.5,
};

/**
 * v0.10.3 milestone crate (docs/44 §5, the "no dead zone over 75 min" metric): every `every`th raid played in a
 * Headquarters dungeon not yet cleared (played to the end, won or lost; v1.0 QA V1-05: a Leave never counts), from Dungeon
 * `fromDungeon`, Head Office sends a free Supply Crate. The clearing raid never pays one: the clear is its own beat.
 * A long wall (Dungeon 4's 2–3 h) used to have nothing in it but losses.
 */
export const MILESTONE_CRATE = { every: 8, fromDungeon: 2, chest: 'supply' } as const;
/** v0.10 R-006: dungeon n's board-fatigue floor, percent of max HP (0 = the board can still down heroes there). */
export const fatigueFloorPctAt = (n: number) => (n < RAID.fatigueFromDungeon ? 0 : Math.min(RAID.fatigueFloorPct, RAID.fatigueRampPct * (Math.floor(n) - RAID.fatigueFromDungeon + 1)));
/** v0.10 R-006: the board-fatigue rule for dungeon n as the trap drawers show it. */
export function fatigueText(n: number): string {
  const pct = fatigueFloorPctAt(n);
  if (!pct) return `Board fatigue starts at Dungeon ${RAID.fatigueFromDungeon}: from there traps soften a party but can't take a hero below a share of max HP, and your crew has to finish them.`;
  return `Board fatigue: here traps soften a party but can't take a hero below ${pct}% of max HP${pct < RAID.fatigueFloorPct ? ` (${RAID.fatigueFloorPct}% from Dungeon ${RAID.fatigueFromDungeon + Math.ceil(RAID.fatigueFloorPct / RAID.fatigueRampPct) - 1})` : ''}. Your crew has to finish them.`;
}
/** v0.10 R-006: the lowest HP the board can leave a hero on in dungeon n (0 = no floor there). */
export const fatigueFloorHp = (maxHp: number, n: number) => { const pct = fatigueFloorPctAt(n); return pct ? Math.max(1, Math.ceil(maxHp * pct / 100)) : 0; };
/** v0.10 R-006: a hero's HP after `damage` from dungeon n's board: never below its floor (a hero already under it takes none). */
export const boardHit = (hp: number, maxHp: number, damage: number, n: number) => { const floor = fatigueFloorHp(maxHp, n); return hp <= floor ? hp : Math.max(floor, hp - damage); };
export const partiesToClear = (n: number) => Math.min(RAID.partiesCap, Math.round(RAID.partiesBase * RAID.partiesGrowth ** (Math.min(n, 60) - 1)));
export const boardSize = (n: number) => Math.min(RAID.boardMax, RAID.boardBase + RAID.boardStep * (n - 1));
export function alarmGates(n: number): [number, number, number] {
  const step = Math.floor((n - 1) / 2);
  return [0, 1, 2].map(i => Math.min(RAID.alarmMax[i]!, RAID.alarmBase[i]! + step * (i + 1))) as [number, number, number];
}
/** The theme a NEW dungeon n is created with: the 13-theme cycle of doc 57 (D7 Level B13, D14 Basement II). */
export const themeFor = (n: number): ThemeId => THEME_IDS[(n - 1) % THEME_IDS.length]!;
/**
 * Doc 57 save compatibility: the six-theme cycle every dungeon was created under before the seven new themes. A dungeon
 * keeps its stored theme; this is only the fallback for a save that has none, and the numbering of those dungeons.
 */
export const legacyThemeFor = (n: number): ThemeId => ORIGINAL_THEME_IDS[(n - 1) % ORIGINAL_THEME_IDS.length]!;
/**
 * Which visit of its theme dungeon n is (1 = the first). A dungeon whose theme came from the old six-theme cycle (a save
 * from before doc 57: D7 Basement) keeps that cycle's count, so its name does not change.
 */
export const themeVisit = (n: number, theme?: ThemeId): number =>
  theme && theme !== themeFor(n) && theme === legacyThemeFor(n) ? Math.ceil(n / ORIGINAL_THEME_IDS.length) : Math.ceil(n / THEME_IDS.length);
/** "Basement", "Basement II", "Basement III" (capped). `theme` defaults to the theme whose name `themeName` is. */
export const dungeonName = (n: number, themeName: string, theme?: ThemeId): string => {
  const visit = themeVisit(n, theme ?? THEME_IDS.find(t => themeText(t).name === themeName));
  return visit > 1 ? `${themeName} ${'I'.repeat(Math.min(3, visit))}` : themeName;
};

/** Party scale for raid `raid` (1-based) of dungeon n. */
/**
 * Party scale for raid `raid` (1-based) of dungeon n. Each dungeon is `dungeonPower`× harder, and that step itself grows by
 * `dungeonEscalation` per dungeon, so the curve eventually outruns player compounding: the soft wall prestige resets.
 */
export const heroScale = (n: number, raid: number) => {
  // v0.9.2 R-002 (MARCUS-04, Tommy's Decision 2): the escalation stops at `escalationCap`, so past it each dungeon is a
  // flat step. Uncapped, hero HP passed 1.8e308 (Infinity) at D97. v0.10 balance pass (docs/44 §3.2): the cap is
  // Dungeon 4 and the flat step `lateDungeonPower` (x1.3), so the crew that now has to finish every party keeps pace.
  const m = Math.min(n, RAID.escalationCap);
  return finiteCap(RAID.heroBase * RAID.dungeonPower ** (m - 1) * RAID.lateDungeonPower ** (n - m) * RAID.dungeonEscalation ** ((m - 1) * (m - 2) / 2) * (1 + RAID.raidPower * (raid - 1)) * earlyHeroMult(n)); // E1b: v2's early on-ramp (×1 off)
};
// v0.8 WP-15: the champion multiplier is 1.0 on dungeons 1–2 (championMult from dungeon 3).
export const championMultFor = (n: number) => (n <= RAID.championEarlyDungeons ? 1 : RAID.championMult);
/** v0.8 WP-01: attack/defence multiplier for `stacks` party Winded stacks (capped at windedMax). */
export const windedMult = (stacks = 0) => 1 - RAID.windedPct / 100 * Math.max(0, Math.min(RAID.windedMax, Math.floor(stacks)));
// end v0.8 WP-15 / WP-01
/** Dungeon n's raid-gold step over Dungeon 1 (economy v2 proposal, docs/70: today's `potDungeonGrowth`^(n − 1) while off). */
export const potStep = (n: number) => tierStep(n, RAID.potDungeonGrowth, ECON_V2.potLateGrowth);
export const raidPot = (n: number, raid: number, champion: boolean) => finiteCap(Math.round(RAID.potBase * potStep(n) * (1 + RAID.potRaidGrowth * (raid - 1)) * (champion ? RAID.championPot : 1)));
/** v0.9: dungeon n's raid income per hour: its first-raid pot at the design raid length (deterministic, no state). */
export const raidIncomePerHour = (n: number) => raidPot(n, 1, false) * 60 / RAID.raidMinutesTarget;
export const ticketGold = (n: number) => Math.round(RAID.ticketBase * potStep(n));
export const heroLevel = (n: number, raid: number) => 1 + 4 * (n - 1) + (raid - 1);

// ---------- stations ----------
/**
 * Desks (guard slots) per post. Boss rooms start at `boss[gate]` and gain one at each rank in `bossRanks`, up to
 * `bossMax`; a minion room has `room[i]` desks once its level reaches `roomLevels[i]`.
 */
export const DESKS = {
  // Economy audit: boss rooms 1/2/3 (+1 each at ranks 3 and 6), minion rooms 1 desk (2 at Lv 15).
  // Was 2/3/3 (+1 at ranks 2, 5, 8) and 1/2/3 desks at Lv 1/5/15: ~13 desks at the start, ~30 fully built.
  boss: { mini: 1, mid: 2, final: 3 } as Record<BossGate, number>,
  bossRanks: [3, 6], bossMax: 5,
  roomLevels: [1, 15], room: [1, 2],
};
export const BOSS_SLOTS_BASE: Record<BossGate, number> = DESKS.boss;
export const bossSlots = (gate: BossGate, rank: number) => Math.min(DESKS.bossMax, DESKS.boss[gate] + DESKS.bossRanks.filter(r => rank >= r).length);
export function roomSlots(level: number): number {
  let slots = DESKS.room[0]!;
  DESKS.roomLevels.forEach((at, i) => { if (level >= at) slots = DESKS.room[i]!; });
  return slots;
}

// ---------- Temp Agency (economy audit, docs/26_ECONOMY_AUDIT.md) ----------
/**
 * Temps fill empty desks in one tap. Each is a gearless monster at the crew's median level with scaling stats ×
 * `strength`; they earn no XP, add no supervisor income, and each one costs `salaryPct`% of the dungeon's first-raid
 * pot per raid, taken from that raid's takings (never more than the raid paid). A real hire takes a temp's desk.
 */
export const TEMPS = { strength: 0.7, salaryPct: 3, types: ['slime_intern', 'goblin_grunt', 'goblin_shaman', 'skeleton_clerk'] as const };
export const tempSalary = (n: number) => Math.max(1, Math.round(raidPot(n, 1, false) * TEMPS.salaryPct / 100));

// ---------- building (gold, between raids) ----------
export const upgradeCost = (kind: 'minion_room' | 'trap', level: number, n: number) =>
  finiteCap(Math.round((kind === 'minion_room' ? 30 : 24) * (ECON_V2.enabled ? ECON_V2.curve.levelGrowth : 1.16) ** (level - 1) * dungeonStep(n, 1.45) * wallMult(level + 1))); // E1b: v2 magnitude + the one ×1.10 level curve
export const addTrapCost = (n: number, trapsOnBoard: number) => finiteCap(Math.round(60 * dungeonStep(n, 1.45) * 1.25 ** trapsOnBoard)); // E1b: v2 magnitude
/** Percent of each hero's max HP a trap deals on landing, by level (capped). */
export const TRAP_BASE: Record<TrapId, { damagePct: number; status?: 'burn' | 'freeze' | 'shock' | 'poison' }> = {
  spikes: { damagePct: 9 }, fire_jet: { damagePct: 5, status: 'burn' }, ice_floor: { damagePct: 3, status: 'freeze' },
  lightning_rod: { damagePct: 4, status: 'shock' }, poison_gas: { damagePct: 3, status: 'poison' }, net: { damagePct: 2 },
};
export const trapDamagePct = (trap: TrapId, level: number) => Math.min(30, TRAP_BASE[trap].damagePct + 0.8 * (level - 1));

// ---------- managers & passive income ----------
// v0.10 (MARCUS-07, docs/44): hire growth 2.4 → 1.5 per dungeon, so a late supervisor still pays back in hours, not
// thousands of hours (its income grows 1.42 per dungeon). Level costs keep their ×1.32 per level on this base.
export const MANAGER_COST = { base: 400, growth: 1.5 };
export const managerCost = (n: number) => (EMPIRE_RULES.branches ? branchHirePrice(n) : finiteCap(Math.round(MANAGER_COST.base * dungeonStep(n, MANAGER_COST.growth)))); // Package C rules batch 1
export const offlineCapHours = (rank: number) => (rank >= 4 ? 12 : 8);
/**
 * v1.0 readiness #1 (docs/44 §6, the idle runaway): supervisors pay full rate while the player is active
 * (`CompanyState.lastActive`) and for `fullHours` after, then each further stretch of `halfLifeHours` pays half the one
 * before, up to the offline cap. A night away banks about 0.9 h of pay (it banked 8–12). Three 20-minute sessions a day
 * used to bank 24 h of supervisor pay per hour of play, and the supervisor and room levels it bought outgrew every
 * price: D37 at 10 h of play, 99.6% frontier wins and 10^13–10^16 gold by day 35.
 */
export const OFFLINE = { fullHours: 0.5, halfLifeHours: 0.3 };
/** v1.0 readiness #1: hours of pay a supervisor banks for `hours` since its last Collect (already capped). */
export function offlinePayHours(hours: number): number {
  const h = Number.isFinite(hours) ? Math.max(0, hours) : 0;
  const { fullHours: f, halfLifeHours: t } = OFFLINE;
  return h <= f ? h : f + (t / Math.LN2) * (1 - 0.5 ** ((h - f) / t));
}
/** v1.0 readiness #1: the share of full pay the hour that starts `hours` into a stretch away earns (1 = full). */
export const offlinePayRate = (hours: number) => (hours < OFFLINE.fullHours ? 1 : 0.5 ** ((hours - OFFLINE.fullHours) / OFFLINE.halfLifeHours));
/**
 * v1.0 readiness #1: supervisor income growth. Up to Dungeon `lateFrom` (D1–D4, unchanged) `dungeonGrowth` a dungeon
 * (the raid pot's 1.42) and `levelPct` a supervisor level; past it `lateGrowth` a dungeon and `lateLevelPct` a level.
 * Every 10th level doubles on top (AdVenture Capitalist milestones), everywhere.
 */
export const SUPERVISOR_INCOME = { dungeonGrowth: 1.42, lateFrom: 4, lateGrowth: 1.3, levelPct: 25, lateLevelPct: 15 };
/** v1.0 readiness #1: dungeon n's supervisor income step over Dungeon 1 (×1 at D1). */
export const supervisorDungeonMult = (n: number) => {
  if (ECON_V2.enabled) return magStep(n); // E1b: v2 magnitude
  const { dungeonGrowth: g, lateFrom: k, lateGrowth: late } = SUPERVISOR_INCOME;
  return g ** (Math.min(n, k) - 1) * late ** Math.max(0, n - k);
};
/**
 * Gold per hour for a managed dungeon: grows with the dungeon number, its room/trap levels, ×2 each time the
 * AVERAGE tile level passes a multiple of 25 (AdVenture Capitalist milestones — per-tile costs keep this bounded),
 * its staff and (v0.6) its supervisor's level multiplier.
 */
export function incomePerHour(n: number, totalLevels: number, staff: number, tiles = 10, managerLevel = 1): number {
  const average = totalLevels / Math.max(1, tiles);
  const value = 200 * supervisorDungeonMult(n) * (1 + 0.05 * totalLevels) * 2 ** Math.floor(average / 25) * (1 + 0.1 * staffForBonus(staff)) * managerMult(managerLevel, n); // Package B R6: capped at +100% under Lite + R6
  return Number.isFinite(value) ? value : Number.MAX_SAFE_INTEGER;
}
/** Souls per hour a managed dungeon earns (design §16: 3 × 1.25^(n−1), up from 0.6/h), times the supervisor multiplier. */
export const soulsPerHour = (n: number, managerLevel = 1) => 3 * RAID.soulsDungeonGrowth ** (n - 1) * managerMult(managerLevel, n);
/** Gems per hour each managed dungeon accrues (design §17.1); fractions are kept as `gemDust`. */
export const GEMS_PER_MANAGER_HOUR = 0.125;

// ---------- v0.6 supervisor levels (design §16) ----------
/** Gold to raise dungeon n's supervisor from `level` to `level + 1`. */
export const managerLevelCost = (n: number, level: number) => (EMPIRE_RULES.branches ? branchLevelPrice(n, level) : Math.round(managerCost(n) * 0.5 * 1.32 ** (level - 1))); // Package C rules batch 1
/**
 * Income and souls multiplier for a supervisor at `level` in dungeon n: +25% a level (v1.0 readiness #1: +15% past
 * Dungeon 4), ×2 at every tenth level (AdVenture Capitalist milestones).
 */
export const managerMult = (level: number, n = 1) => { const l = Math.max(1, Math.floor(level)); const pct = n > SUPERVISOR_INCOME.lateFrom ? SUPERVISOR_INCOME.lateLevelPct : SUPERVISOR_INCOME.levelPct; return (1 + pct / 100 * (l - 1)) * 2 ** Math.floor(l / 10); };

// ---------- v0.6 Forge & Treasury resources (design §17.1) ----------
/** Bones per movement step in dungeon n; traps ×1, battles ×3 and downed heroes ×5 on top. */
export const bonesPerAction = (n: number) => Math.round(2 * 1.25 ** (n - 1));
export const BONES = { trapHit: 1, battle: 3, heroDowned: 5 };
export const GEMS = { firstClearBase: 25, firstClearPerDungeon: 5, champion: 10, promotion: 20 };
/** Gems for the first clear of dungeon n. */
export const firstClearGems = (n: number) => GEMS.firstClearBase + GEMS.firstClearPerDungeon * n;
export const managerXpPerHour = (n: number) => 20 * RAID.xpDungeonGrowth ** (n - 1);

// ---------- promotion ----------
const REVIEW_RAIDS = [1, 3, 6, 10, 15, 22, 30, 40, 52, 66, 82];
/** Performance review: total raids won needed to promote out of `rank`. */
export const reviewRaids = (rank: number) => REVIEW_RAIDS[rank - 1] ?? 82 + 18 * (rank - 11);
