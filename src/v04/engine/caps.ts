import { GEAR_MAX_LEVEL, MAX_RANK, MONSTER_LEVEL_CAP } from './data';
import { featureOn, setFeature } from './features';
import { bestCleared, type Milestones } from './milestones';
import type { CompanyState } from './company';
import { ladderLevelFor, leapfrogDungeon, leapfrogMonsterLevel } from './leapfrog'; // v1 E9 leapfrog: the villains' caps also follow the rival ladder
import { MONSTER_RARITIES, RARITY_IDS, type ItemInstance, type MonsterInstance, type MonsterRarity, type Rarity } from './types';

/**
 * v1.0 stream E8, caps and grades (docs/78 §1.5; Tommy 2026-12-26: "players could upgrade to legendary crew right
 * away"). One table, one row a dungeon, says the most a company can hold: crew grade, the Tavern's type tier, gear
 * grade, monster level, gear level and rank. Every source that makes or raises one of those asks this module.
 *
 * - **Behind `featureOn('caps')`** (engine/features.ts, off by default, on in the preview build). Every caller's off
 *   path is today's code exactly, so the shipped game, its saves and its seeds are unchanged until the lead switches it on.
 * - **Which dungeon:** the deepest HQ dungeon the company has opened, or one past the deepest it ever cleared (kept
 *   across Investor Buyouts the way milestone gems are, `bestCleared`). Caps never fall.
 * - **Nothing is taken away.** A save already over a cap keeps what it has. Such a monster or item is *frozen*: it
 *   gets no further levels (and no further grade) until the cap catches up. Loading never lowers anything.
 * - Pure: no company is changed here; the hooks in actions, roster, recruit, forge, careers and promotion read it.
 */
/**
 * Lead ruling (Tommy's playtest, 2026-12-26): the caps belong to economy v2. With economy v2 switched on, they apply only to a
 * company on the new market (`econ: 2`), so an older save is never trapped (rank 5 under a rank cap of 4 that rises at D7).
 * With economy v2 off, the caps switch alone decides, as before.
 */
export const capsOn = (c?: object) => featureOn('caps') && (!featureOn('econV2') || c === undefined || (c as { econ?: number }).econ === 2);
/** Tests and the simulator: force the caps on or off (null restores the feature default). */
export const setCaps = (on: boolean | null) => setFeature('caps', on);

export type CapKind = 'crewGrade' | 'tavernTier' | 'gearGrade' | 'monsterLevel' | 'gearLevel' | 'rank';
export const CAP_KINDS: readonly CapKind[] = ['crewGrade', 'tavernTier', 'gearGrade', 'monsterLevel', 'gearLevel', 'rank'];

export interface CapRow { crewGrade: MonsterRarity; tavernTier: MonsterRarity; gearGrade: Rarity; monsterLevel: number; gearLevel: number; rank: number }
const row = (crewGrade: MonsterRarity, tavernTier: MonsterRarity, gearGrade: Rarity, monsterLevel: number, gearLevel: number, rank: number): CapRow =>
  ({ crewGrade, tavernTier, gearGrade, monsterLevel, gearLevel, rank });
/**
 * The approved numbers (lead, 2026-12-26; doc 70 §3.6.4–3.6.5, option D):
 * - grades one every two dungeons: common D1, uncommon D3, rare D5, epic D7, legendary D9, mythic D11, absurd D13 (gear only);
 * - crew and gear level cap 15 a dungeon up to 90 (D6), then +10 a dungeon (gear also stops at level 100);
 * - rank cap max(2, 1 + ⌈n/2⌉), n the cap dungeon (rank 12 from D21).
 * E8's finer step, agreed with the economy designer: the Tavern rolls a tier's *types* one dungeon after the grade opens
 * (D4 uncommon, D6 rare, D8 epic); at the grade's own dungeon it arrives as a promoted recruit, by Merger or by contract.
 * Legendary and mythic stay contract and reward grades (no Tavern tier), as today.
 */
const GRADE_EVERY = 2;
const gradeAt = <T extends string>(ladder: readonly T[], n: number, top: T): T => ladder[Math.min(ladder.indexOf(top), Math.floor((n - 1) / GRADE_EVERY))]!;
export const levelCapAt = (n: number) => (n <= 6 ? 15 * n : 90 + 10 * (n - 6));
export const rankCapAt = (n: number) => Math.min(MAX_RANK, Math.max(2, 1 + Math.ceil(n / 2)));
/** The row for dungeon `n` (whole, at least 1); the formulas run past D13 too. */
export function capRow(n: number): CapRow {
  const d = Math.max(1, Math.floor(Number.isFinite(n) ? n : 1));
  const crewGrade = gradeAt(MONSTER_RARITIES, d, 'mythic');
  const tavernTier = d <= 1 ? 'common' : gradeAt(MONSTER_RARITIES, d - 1, 'epic');
  return row(crewGrade, tavernTier, gradeAt(RARITY_IDS, d, 'absurd'), levelCapAt(d), Math.min(GEAR_MAX_LEVEL, levelCapAt(d)), rankCapAt(d));
}
/** Dungeons 1–13 as a table, for the UI and tests. */
export const CAP_TABLE: readonly CapRow[] = Array.from({ length: 13 }, (_, k) => capRow(k + 1));
/** Tommy's "frozen": an over-grade monster or item also stops levelling. A flag so the lead can relax it in one place. */
export const FREEZE_OVER_GRADE = { levels: true };

/** The highest crew grade open at dungeon `n` (Tommy's table). Pure; ignores the switch. */
export const gradeCap = (n: number): MonsterRarity => capRow(n).crewGrade;

/** What the caps read from a company. Everything but `rank` is optional so narrow test shapes still type-check. */
export type CapsShape = Pick<CompanyState, 'rank'> & Partial<Pick<CompanyState, 'dungeons' | 'directors' | 'division' | 'divisions' | 'rivalLadder'>> & { milestones?: Milestones };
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
  const of = (r: CapRow) => {
    switch (kind) {
      case 'crewGrade': case 'tavernTier': case 'gearGrade': return gradeIndex(kind, r[kind]);
      case 'gearLevel': return Math.min(GEAR_MAX_LEVEL, r.gearLevel);
      case 'monsterLevel': return r.monsterLevel;
      case 'rank': return Math.min(MAX_RANK, r.rank);
    }
  };
  // v1 E9 leapfrog (off: Infinity): the villains' monster level and crew / Tavern grade also stop at the row the heroes' ladder step opens.
  const lf = lfDungeon(c, kind);
  return Math.min(capsOn(c) ? of(capRow(capDungeon(c))) : Infinity, lf ? (kind === 'monsterLevel' ? leapfrogMonsterLevel(lf) : of(capRow(lf))) : Infinity);
}
/** Leapfrog's dungeon for a villain cap kind (null: none), and, with `binds`, only when it is below E8's own (for the line). */
const lfDungeon = (c: Omit<CapsShape, 'rank'>, kind: CapKind, binds?: boolean) => {
  const n = kind === 'crewGrade' || kind === 'tavernTier' || kind === 'monsterLevel' ? leapfrogDungeon(c) : null;
  return n && (!binds || !capsOn(c) || n < capDungeon(c)) ? n : null;
};
/** True when `value` is over the cap: the save keeps it, but it gets no further levels (or grade) until the cap catches up. */
export const isFrozen = (c: Omit<CapsShape, 'rank'>, kind: CapKind, value: number) => value > capFor(c, kind);

// ---------- helpers the hooks use (each one is today's rule while the caps are off) ----------
/** The highest crew grade this company can get, or undefined while off. */
export const crewGradeCap = (c: Omit<CapsShape, 'rank'>): MonsterRarity | undefined => MONSTER_RARITIES[capFor(c, 'crewGrade')];
/** The highest type tier the Tavern rolls, or undefined while off. */
export const tavernTierCap = (c: Omit<CapsShape, 'rank'>): MonsterRarity | undefined => MONSTER_RARITIES[capFor(c, 'tavernTier')];
/** The highest gear grade that can be made, dropped or merged, or undefined while off. */
export const gearGradeCap = (c: Omit<CapsShape, 'rank'>): Rarity | undefined => (capsOn(c) ? capRow(capDungeon(c)).gearGrade : undefined);
/** True when this crew grade is allowed (always while off). */
export const crewGradeOpen = (c: Omit<CapsShape, 'rank'>, r: MonsterRarity) => MONSTER_RARITIES.indexOf(r) <= capFor(c, 'crewGrade');
/** True when this gear grade is allowed (always while off). */
export const gearGradeOpen = (c: Omit<CapsShape, 'rank'>, r: Rarity) => !capsOn(c) || RARITY_IDS.indexOf(r) <= capFor(c, 'gearGrade');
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
  const lv = capFor(c, 'monsterLevel');
  if (lv === Infinity) return rule;
  const cap = Math.min(rule, lv + 25 * stars);
  if (FREEZE_OVER_GRADE.levels && rarity && !crewGradeOpen(c, rarity)) return Math.min(cap, m.level);
  return cap;
}
/** The level cap of one item: level 100, and with the caps on the dungeon's gear level (frozen when over grade). */
export function gearLevelCapFor(c: Omit<CapsShape, 'rank'>, item: Pick<ItemInstance, 'level' | 'rarity'>): number {
  if (!capsOn(c)) return GEAR_MAX_LEVEL;
  const cap = capFor(c, 'gearLevel');
  if (FREEZE_OVER_GRADE.levels && !gearGradeOpen(c, item.rarity)) return Math.min(cap, item.level);
  return cap;
}
/** True when the caps stop this company filing for its next rank. */
export const rankCapped = (c: CapsShape) => capsOn(c) && c.rank + 1 > capFor(c, 'rank');
/** A monster that is over a cap on this save (kept, but frozen). */
export const monsterFrozen = (c: CapsShape, m: Pick<MonsterInstance, 'level' | 'renewals'>, rarity: MonsterRarity) =>
  capFor(c, 'monsterLevel') < Infinity && (m.level > Math.min(MONSTER_LEVEL_CAP(c.rank, m.renewals ?? 0), capFor(c, 'monsterLevel') + 25 * Math.max(0, Math.floor(m.renewals ?? 0))) || !crewGradeOpen(c, rarity));
/** An item that is over a cap on this save (kept, but frozen). */
export const itemFrozen = (c: Omit<CapsShape, 'rank'>, item: Pick<ItemInstance, 'level' | 'rarity'>) =>
  capsOn(c) && (item.level > capFor(c, 'gearLevel') || !gearGradeOpen(c, item.rarity));

// ---------- the UI line ----------
const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Far enough to find every opening: rank 12 arrives at D21, mythic crew at D11, absurd gear at D13. */
const HORIZON = 2 * MAX_RANK + 1;
/** The first dungeon (n, n + HORIZON] where `ok` holds, or null. */
function firstFrom(n: number, ok: (r: CapRow) => boolean): number | null {
  for (let d = n + 1; d <= n + HORIZON; d++) if (ok(capRow(d))) return d;
  return null;
}
/** The dungeon where this crew or gear grade opens (1 for common). */
export function gradeOpensAt(kind: 'crewGrade' | 'tavernTier' | 'gearGrade', r: string): number | null {
  const want = gradeIndex(kind, r);
  if (want < 0) return null;
  for (let d = 1; d <= HORIZON; d++) if (gradeIndex(kind, capRow(d)[kind]) >= want) return d;
  return null;
}
/**
 * One plain line for the UI saying what the cap holds back and where it opens, e.g. "Rare crew open at Dungeon 5".
 * `want` names what was asked for (a grade for the grade kinds, a rank or level otherwise); without it, the next step
 * above the cap. Null while the caps are off, when `want` is already open, or when nothing more of that kind opens.
 */
export function whyCapped(c: CapsShape, kind: CapKind, want?: string | number): string | null {
  const lf = lfDungeon(c, kind, true);
  if (!capsOn(c) && !lf) return null;
  const n = lf || capDungeon(c);
  // v1 E9 leapfrog: when the heroes' ladder step holds the cap, the line names the ladder level that lifts it.
  const where = (d: number) => (lf ? `rival ladder level ${ladderLevelFor(c, d)}` : `Dungeon ${d}`);
  switch (kind) {
    case 'crewGrade': case 'tavernTier': case 'gearGrade': {
      const ladder: readonly string[] = kind === 'gearGrade' ? RARITY_IDS : MONSTER_RARITIES;
      const target = typeof want === 'string' ? want : ladder[gradeIndex(kind, capRow(n)[kind]) + 1];
      if (!target) return null;
      const need = gradeIndex(kind, target);
      if (need <= gradeIndex(kind, capRow(n)[kind])) return null;
      const at = firstFrom(n, r => gradeIndex(kind, r[kind]) >= need);
      if (!at) return null;
      return kind === 'crewGrade' ? `${title(target)} crew open at ${where(at)}`
        : kind === 'gearGrade' ? `${title(target)} gear opens at Dungeon ${at}` : `${title(target)} hires join the Tavern at ${where(at)}`;
    }
    case 'monsterLevel': case 'gearLevel': {
      const cap = capFor(c, kind);
      const need = typeof want === 'number' ? want : cap + 1;
      if (need <= cap || (kind === 'gearLevel' && need > GEAR_MAX_LEVEL)) return null;
      const at = firstFrom(n, r => r[kind] >= need);
      return at ? `${kind === 'monsterLevel' ? 'Crew' : 'Gear'} levels past ${cap} open at ${where(at)}` : null;
    }
    case 'rank': {
      // An old save may already be over the cap: name the rank it would file for next, not the cap's next step.
      const need = typeof want === 'number' ? want : Math.max(capFor(c, 'rank'), c.rank) + 1;
      if (need > MAX_RANK || need <= capFor(c, 'rank')) return null;
      const at = firstFrom(n, r => r.rank >= need);
      return at ? `Rank ${need} opens at Dungeon ${at}` : null;
    }
  }
}

// ---------- for guards (Q2's G4 caps guard) ----------
export interface CapAudit {
  dungeon: number;
  /** Monsters over the level or crew grade cap, items over the gear level or grade cap, and whether rank is over. */
  monsters: string[]; items: string[]; rank: boolean;
  /** Total breaches: 0 for any company that played with the caps on from the start. */
  total: number;
}
/**
 * Everything this company holds over a cap, by uid. Old saves may have some: those are kept and frozen. A company that
 * played from fresh with the caps on must have none. Pure; reads the switch like every other caps function (off: none).
 * `rarityOf` is the monster's grade (pass engine/recruit's monsterRarity; caps.ts cannot import it without a cycle).
 */
export function capAudit(c: CapsShape & Pick<CompanyState, 'monsters' | 'inventory'>, rarityOf: (m: MonsterInstance) => MonsterRarity): CapAudit {
  const monsters = c.monsters.filter(m => monsterFrozen(c, m, rarityOf(m))).map(m => m.uid);
  const items = c.inventory.filter(i => itemFrozen(c, i)).map(i => i.uid);
  const rank = capsOn(c) && c.rank > capFor(c, 'rank');
  return { dungeon: capDungeon(c), monsters, items, rank, total: monsters.length + items.length + (rank ? 1 : 0) };
}
