import { GEAR_MAX_LEVEL, MAX_RANK, MONSTER_LEVEL_CAP } from './data';
import { bestCleared, type Milestones } from './milestones';
import type { CompanyState } from './company';
import { MONSTER_RARITIES, RARITY_IDS, type ItemInstance, type MonsterInstance, type MonsterRarity, type Rarity } from './types';

/**
 * v1.0 stream E8, caps and grades (docs/78 §1.5; Tommy 2026-12-26: "players could upgrade to legendary crew right
 * away"). One table, one row a dungeon, says the most a company can hold: crew grade, the Tavern's type tier, gear
 * grade, monster level, gear level and rank. Every source that makes or raises one of those asks this module.
 *
 * - **Off by default** (`CAPS.enabled`), and every caller's off path is today's code exactly, so the shipped game,
 *   its saves and its seeds are unchanged until the lead switches it on (or `econV2` drives it).
 * - **Which dungeon:** the deepest HQ dungeon the company has opened, or one past the deepest it ever cleared (kept
 *   across Investor Buyouts the way milestone gems are, `bestCleared`). Caps never fall.
 * - **Nothing is taken away.** A save already over a cap keeps what it has. Such a monster or item is *frozen*: it
 *   gets no further levels (and no further grade) until the cap catches up. Loading never lowers anything.
 * - Pure: no company is changed here; the hooks in actions, roster, recruit, forge, careers and promotion read it.
 */
export const CAPS = { enabled: false };
/** Turn the caps on or off at run time (tests, simulator, the lead's feature switch). */
export const setCaps = (on: boolean) => { CAPS.enabled = on; };
export const capsOn = () => CAPS.enabled;

export type CapKind = 'crewGrade' | 'tavernTier' | 'gearGrade' | 'monsterLevel' | 'gearLevel' | 'rank';
export const CAP_KINDS: readonly CapKind[] = ['crewGrade', 'tavernTier', 'gearGrade', 'monsterLevel', 'gearLevel', 'rank'];

export interface CapRow { crewGrade: MonsterRarity; tavernTier: MonsterRarity; gearGrade: Rarity; monsterLevel: number; gearLevel: number; rank: number }
const row = (crewGrade: MonsterRarity, tavernTier: MonsterRarity, gearGrade: Rarity, monsterLevel: number, gearLevel: number, rank: number): CapRow =>
  ({ crewGrade, tavernTier, gearGrade, monsterLevel, gearLevel, rank });
/**
 * Dungeons 1–13. Tommy's grade unlocks: uncommon crew at D3, rare D5, epic D7, legendary D9, mythic D11; monster level
 * about 15 at D1 and 30 at D2. The finer steps (E8's proposal, for the economy designer to tune):
 * - the Tavern rolls a tier's *types* one dungeon after the grade opens (D4 uncommon, D6 rare, D8 epic); at the grade's
 *   own dungeon it arrives as a promoted recruit (the rarity bump), by Merger, or by contract;
 * - legendary and mythic stay contract and reward grades (no Tavern tier), as today;
 * - gear runs one grade ahead of crew at the same dungeons (uncommon from D1, rare D3, epic D5 … absurd D11);
 * - gear level +10 a dungeon to 100 at D10; rank N opens at Dungeon N − 1 (rank 12 at D11);
 * - monster level 15, 30, 45, 60, then +20, then +25 a dungeon to 300 at D13 (the rank rule's top, 25 × 12).
 */
export const CAP_TABLE: readonly CapRow[] = [
  row('common', 'common', 'uncommon', 15, 10, 2), // D1
  row('common', 'common', 'uncommon', 30, 20, 3), // D2
  row('uncommon', 'common', 'rare', 45, 30, 4), // D3
  row('uncommon', 'uncommon', 'rare', 60, 40, 5), // D4
  row('rare', 'uncommon', 'epic', 80, 50, 6), // D5
  row('rare', 'rare', 'epic', 100, 60, 7), // D6
  row('epic', 'rare', 'legendary', 125, 70, 8), // D7
  row('epic', 'epic', 'legendary', 150, 80, 9), // D8
  row('legendary', 'epic', 'mythic', 175, 90, 10), // D9
  row('legendary', 'epic', 'mythic', 200, 100, 11), // D10
  row('mythic', 'epic', 'absurd', 225, 100, 12), // D11
  row('mythic', 'epic', 'absurd', 250, 100, 12), // D12
  row('mythic', 'epic', 'absurd', 300, 100, MAX_RANK), // D13
];
/** Past Dungeon 13 every cap holds at D13's except monster level, which keeps rising this much a dungeon. */
export const LEVEL_PAST_TABLE = 25;
/** Tommy's "frozen": an over-grade monster or item also stops levelling. A flag so the lead can relax it in one place. */
export const FREEZE_OVER_GRADE = { levels: true };

/** The table row for dungeon `n` (whole, at least 1). */
export function capRow(n: number): CapRow {
  const d = Math.max(1, Math.floor(Number.isFinite(n) ? n : 1));
  const last = CAP_TABLE[CAP_TABLE.length - 1]!;
  if (d <= CAP_TABLE.length) return CAP_TABLE[d - 1]!;
  return { ...last, monsterLevel: last.monsterLevel + LEVEL_PAST_TABLE * (d - CAP_TABLE.length) };
}
/** The highest crew grade open at dungeon `n` (Tommy's table). Pure; ignores the switch. */
export const gradeCap = (n: number): MonsterRarity => capRow(n).crewGrade;

/** What the caps read from a company. Everything but `rank` is optional so narrow test shapes still type-check. */
export type CapsShape = Pick<CompanyState, 'rank'> & Partial<Pick<CompanyState, 'dungeons' | 'directors' | 'division' | 'divisions'>> & { milestones?: Milestones };
/** The dungeon the caps follow: the deepest HQ dungeon opened, or one past the deepest ever cleared. */
export function capDungeon(c: Omit<CapsShape, 'rank'>): number {
  const hq = (c.division && c.division !== 'hq' ? c.divisions?.hq : c.dungeons) ?? [];
  const open = Math.max(0, ...hq.map(d => (Number.isFinite(d.n) ? d.n : 0)));
  const cleared = bestCleared({ dungeons: hq, directors: c.directors ?? [], milestones: c.milestones });
  return Math.max(1, Math.floor(open), cleared + 1);
}

const gradeIndex = (kind: 'crewGrade' | 'tavernTier' | 'gearGrade', r: string) =>
  kind === 'gearGrade' ? RARITY_IDS.indexOf(r as Rarity) : MONSTER_RARITIES.indexOf(r as MonsterRarity);
/**
 * The cap of `kind` for this company: a level, a rank, or a grade as its index (MONSTER_RARITIES for crew and the
 * Tavern, RARITY_IDS for gear). Infinity while the caps are off. Monster level here is before renewal stars.
 */
export function capFor(c: Omit<CapsShape, 'rank'>, kind: CapKind): number {
  if (!CAPS.enabled) return Infinity;
  const r = capRow(capDungeon(c));
  switch (kind) {
    case 'crewGrade': case 'tavernTier': case 'gearGrade': return gradeIndex(kind, r[kind]);
    case 'gearLevel': return Math.min(GEAR_MAX_LEVEL, r.gearLevel);
    case 'monsterLevel': return r.monsterLevel;
    case 'rank': return Math.min(MAX_RANK, r.rank);
  }
}
/** True when `value` is over the cap: the save keeps it, but it gets no further levels (or grade) until the cap catches up. */
export const isFrozen = (c: Omit<CapsShape, 'rank'>, kind: CapKind, value: number) => CAPS.enabled && value > capFor(c, kind);

// ---------- helpers the hooks use (each one is today's rule while the caps are off) ----------
/** The highest crew grade this company can get, or undefined while off. */
export const crewGradeCap = (c: Omit<CapsShape, 'rank'>): MonsterRarity | undefined => (CAPS.enabled ? capRow(capDungeon(c)).crewGrade : undefined);
/** The highest type tier the Tavern rolls, or undefined while off. */
export const tavernTierCap = (c: Omit<CapsShape, 'rank'>): MonsterRarity | undefined => (CAPS.enabled ? capRow(capDungeon(c)).tavernTier : undefined);
/** The highest gear grade that can be made, dropped or merged, or undefined while off. */
export const gearGradeCap = (c: Omit<CapsShape, 'rank'>): Rarity | undefined => (CAPS.enabled ? capRow(capDungeon(c)).gearGrade : undefined);
/** True when this crew grade is allowed (always while off). */
export const crewGradeOpen = (c: Omit<CapsShape, 'rank'>, r: MonsterRarity) => !CAPS.enabled || MONSTER_RARITIES.indexOf(r) <= capFor(c, 'crewGrade');
/** True when this gear grade is allowed (always while off). */
export const gearGradeOpen = (c: Omit<CapsShape, 'rank'>, r: Rarity) => !CAPS.enabled || RARITY_IDS.indexOf(r) <= capFor(c, 'gearGrade');
/** A crew grade brought down to the cap (unchanged while off). */
export function clampCrewGrade(c: Omit<CapsShape, 'rank'>, r: MonsterRarity): MonsterRarity {
  return crewGradeOpen(c, r) ? r : MONSTER_RARITIES[capFor(c, 'crewGrade')]!;
}
/** A gear grade brought down to the cap (unchanged while off). */
export function clampGearGrade(c: Omit<CapsShape, 'rank'>, r: Rarity): Rarity {
  return gearGradeOpen(c, r) ? r : RARITY_IDS[capFor(c, 'gearGrade')]!;
}
/**
 * The level cap of one monster: today's rank rule (25 a rank + 25 a renewal star), and with the caps on also the
 * dungeon's level + 25 a star. A monster over its crew grade cap is frozen at its level.
 */
export function monsterLevelCapFor(c: CapsShape, m: Pick<MonsterInstance, 'renewals' | 'level'> & Partial<Pick<MonsterInstance, 'type' | 'rarity'>>, rarity?: MonsterRarity): number {
  const stars = Math.max(0, Math.floor(m.renewals ?? 0));
  const rule = MONSTER_LEVEL_CAP(c.rank, stars);
  if (!CAPS.enabled) return rule;
  const cap = Math.min(rule, capFor(c, 'monsterLevel') + 25 * stars);
  if (FREEZE_OVER_GRADE.levels && rarity && !crewGradeOpen(c, rarity)) return Math.min(cap, m.level);
  return cap;
}
/** The level cap of one item: level 100, and with the caps on the dungeon's gear level (frozen when over grade). */
export function gearLevelCapFor(c: Omit<CapsShape, 'rank'>, item: Pick<ItemInstance, 'level' | 'rarity'>): number {
  if (!CAPS.enabled) return GEAR_MAX_LEVEL;
  const cap = capFor(c, 'gearLevel');
  if (FREEZE_OVER_GRADE.levels && !gearGradeOpen(c, item.rarity)) return Math.min(cap, item.level);
  return cap;
}
/** True when the caps stop this company filing for its next rank. */
export const rankCapped = (c: CapsShape) => CAPS.enabled && c.rank + 1 > capFor(c, 'rank');
/** A monster that is over a cap on this save (kept, but frozen). */
export const monsterFrozen = (c: CapsShape, m: Pick<MonsterInstance, 'level' | 'renewals'>, rarity: MonsterRarity) =>
  CAPS.enabled && (m.level > Math.min(MONSTER_LEVEL_CAP(c.rank, m.renewals ?? 0), capFor(c, 'monsterLevel') + 25 * Math.max(0, Math.floor(m.renewals ?? 0))) || !crewGradeOpen(c, rarity));
/** An item that is over a cap on this save (kept, but frozen). */
export const itemFrozen = (c: Omit<CapsShape, 'rank'>, item: Pick<ItemInstance, 'level' | 'rarity'>) =>
  CAPS.enabled && (item.level > capFor(c, 'gearLevel') || !gearGradeOpen(c, item.rarity));

// ---------- the UI line ----------
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** The first dungeon past `n` where `pick` rises above its value at `n`, or null (checked to D13 and a little past). */
function nextOpening<T>(n: number, pick: (r: CapRow) => T, more: (a: T, b: T) => boolean): { at: number; value: T } | null {
  const now = pick(capRow(n));
  for (let d = n + 1; d <= Math.max(CAP_TABLE.length, n) + 1; d++) { const v = pick(capRow(d)); if (more(v, now)) return { at: d, value: v }; }
  return null;
}
/**
 * One plain line for the UI saying what the cap holds back and where it opens, e.g. "Rare crew open at Dungeon 5".
 * Null while the caps are off, or when nothing more of that kind opens.
 */
export function whyCapped(c: CapsShape, kind: CapKind): string | null {
  if (!CAPS.enabled) return null;
  const n = capDungeon(c);
  const crew = (r: MonsterRarity) => MONSTER_RARITIES.indexOf(r), gear = (r: Rarity) => RARITY_IDS.indexOf(r);
  switch (kind) {
    case 'crewGrade': {
      const cap = crew(capRow(n).crewGrade), next = MONSTER_RARITIES[cap + 1];
      if (!next) return null;
      const at = nextOpening(n, r => crew(r.crewGrade), (a, b) => a > b);
      return at ? `${title(next)} crew open at Dungeon ${at.at}` : null;
    }
    case 'tavernTier': {
      const at = nextOpening(n, r => crew(r.tavernTier), (a, b) => a > b);
      return at ? `${title(MONSTER_RARITIES[crew(capRow(n).tavernTier) + 1]!)} hires join the Tavern at Dungeon ${at.at}` : null;
    }
    case 'gearGrade': {
      const cap = gear(capRow(n).gearGrade), next = RARITY_IDS[cap + 1];
      if (!next) return null;
      const at = nextOpening(n, r => gear(r.gearGrade), (a, b) => a > b);
      return at ? `${title(next)} gear opens at Dungeon ${at.at}` : null;
    }
    case 'monsterLevel': {
      const at = nextOpening(n, r => r.monsterLevel, (a, b) => a > b);
      return at ? `Crew levels past ${capRow(n).monsterLevel} open at Dungeon ${at.at}` : null;
    }
    case 'gearLevel': {
      const cap = capFor(c, 'gearLevel');
      if (cap >= GEAR_MAX_LEVEL) return null;
      const at = nextOpening(n, r => Math.min(GEAR_MAX_LEVEL, r.gearLevel), (a, b) => a > b);
      return at ? `Gear levels past ${cap} open at Dungeon ${at.at}` : null;
    }
    case 'rank': {
      // An old save may already be over the cap: name the rank it would file for next, not the cap's next step.
      const want = Math.max(capFor(c, 'rank'), c.rank) + 1;
      if (want > MAX_RANK) return null;
      for (let d = n + 1; d <= CAP_TABLE.length; d++) if (capRow(d).rank >= want) return `Rank ${want} opens at Dungeon ${d}`;
      return null;
    }
  }
}
