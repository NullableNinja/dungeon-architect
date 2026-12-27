/**
 * The hero roster (Tommy's "two sides", 2026-12-27; the lead's item 2). The heroes are the corporation's contractors:
 * the Field Agent roster (Competitor Analysis's Tavern recruits and the heroes signed from beaten parties, siteVisitAgents.ts),
 * on the same company state and the same wallet. Behind `rivalLadder`. Pure.
 *
 * - **Levels:** a hero's level is its trip level (days on trips, Seniority's curve, no cap) plus levels bought with gold
 *   training (`trainHero`).
 * - **Gear:** hero gear is the main game's item model (`ItemInstance`), forged at the Blacksmith (`forgeHeroGear`),
 *   upgraded (`upgradeHeroGear`) and worn in the three slots (`equipHero`). It is kept in its own list
 *   (`rivalLadder.heroGear`), so no monster equip, theft, salvage or merge ever touches it.
 * - **Power:** `heroPowerMult(c, card)` = (1 + 3% × trip levels past Seniority's cap of 10) × (1 + training and gear's
 *   bonus, soft-capped at +30%: `heroInvestBonus`).
 *   rivalLadder.ts `ladderPowerOf` multiplies it with the company term and Field Training.
 *
 * Numbers are starting points for Q2's guards.
 */
import type { CompanyState } from './company';
import { featureOn } from './features';
import { raidPot } from './data05';
import { CONTENT, gearDef } from './content';
import { GEAR_MAX_LEVEL } from './data';
import type { ItemInstance, Rarity, Slot } from './types';
import { repairHeroes } from './heroRepair';
import { leapfrogOn } from './leapfrog';
import { heroLevelCap } from './leapfrogHeroes';

export const HEROES = {
  /** +3% power a level past Seniority's cap (10), the same step as Seniority itself. */
  levelPct: 3, seniorityCap: 10, seniorityDays: 15,
  /** Gold training: a level costs the frontier's first-raid pot × 0.25 × (levels trained + 1). */
  trainPots: 0.25,
  /** Forging a hero item costs the frontier's first-raid pot × this × the rarity's price step. */
  forgePots: 1,
  /** Upgrading a hero item: its forge price × this × its level. */
  upgradeForges: 0.25,
  /** Power % a worn hero item adds at level 1, by rarity; +5% of that a level. */
  gearPct: { common: 2, uncommon: 3, rare: 5, epic: 8, legendary: 12, mythic: 16, absurd: 20 } as Record<Rarity, number>,
  gearLevelPct: 5,
  /**
   * Lead's ruling (2026-12-27): hero spending must keep agent power on the ladder curve. Training and gear add a raw
   * bonus (3% a trained level + the worn items' %) that is soft-capped: bonus = cap × (1 − e^(−raw / cap)), so the first
   * spend counts nearly in full and the total never passes +30% (the win-rate bands' room).
   */
  investCap: 0.3,
} as const;
/** Training and gear's combined bonus after the soft cap (0 with nothing spent; below HEROES.investCap always). */
export const heroInvestBonus = (raw: number): number => raw <= 0 ? 0 : HEROES.investCap * (1 - Math.exp(-raw / HEROES.investCap));
const RARITY_STEP: Record<Rarity, number> = { common: 1, uncommon: 1.5, rare: 2.5, epic: 4, legendary: 7, mythic: 12, absurd: 20 };

type Ladder = NonNullable<CompanyState['rivalLadder']>;
export type HeroRecord = NonNullable<Ladder['heroes']>[string];
// Every read goes through the full repair (the save keeps only the shape, for the entry chunk's budget), once per ladder object.
const repaired = new WeakMap<object, Ladder>();
const ladderOf = (c: CompanyState): Ladder => {
  const raw = c.rivalLadder;
  if (!raw) return { best: 0, current: 1 };
  let lad = repaired.get(raw);
  if (!lad) {
    const { heroes: _h, heroGear: _g, ...rest } = raw;
    lad = { ...rest, ...repairHeroes(raw.heroes, raw.heroGear) };
    repaired.set(raw, lad);
  }
  return lad;
};
const frontierOf = (c: CompanyState): number => {
  const hq = !c.division || c.division === 'hq' ? c.dungeons : c.divisions?.hq ?? c.dungeons;
  return (hq.filter(d => !d.cleared).at(-1) ?? hq.at(-1))?.n ?? 1;
};
const on = () => { if (!featureOn('rivalLadder')) throw new Error('The hero roster opens with the rival ladder.'); };

/** Whether `card` is one of the company's heroes (on the Field Agent roster). */
export const isHero = (c: Pick<CompanyState, 'siteVisits'>, card: string): boolean => !!c.siteVisits?.roster?.some(a => a.card === card);
/** The hero's record (absent = nothing trained or worn). */
export const heroOf = (c: CompanyState, card: string): HeroRecord => ladderOf(c).heroes?.[card] ?? {};
/** Days the hero has spent on trips. */
export const heroDays = (c: Pick<CompanyState, 'siteVisits'>, card: string): number => Math.max(0, c.siteVisits?.agents?.[card]?.days ?? 0);
/** The trip level: Seniority's curve (level n needs 15 × n(n+1)/2 days), uncapped. */
export function tripLevel(days: number): number {
  let n = 0;
  while (days >= HEROES.seniorityDays * ((n + 1) * (n + 2)) / 2 && n < 1_000) n += 1;
  return n;
}
/** The hero's level: trip level + gold-trained levels. */
export const heroLevel = (c: CompanyState, card: string): number => tripLevel(heroDays(c, card)) + (heroOf(c, card).trained ?? 0);

const put = (c: CompanyState, card: string, rec: HeroRecord): CompanyState => {
  const lad = ladderOf(c);
  return { ...c, rivalLadder: { ...lad, heroes: { ...lad.heroes, [card]: rec } } };
};

// ---------- training ----------
/** Gold for the hero's next trained level. */
export const heroTrainCost = (c: CompanyState, card: string): number => Math.round(raidPot(frontierOf(c), 1, false) * HEROES.trainPots * ((heroOf(c, card).trained ?? 0) + 1));
/** Train a hero one level with gold. */
export function trainHero(c: CompanyState, card: string): CompanyState {
  on();
  if (!isHero(c, card)) throw new Error('Only a hero on the roster can train.');
  if (heroCapped(c, card)) throw new Error(`Hero levels past ${heroLevelCap(c)} open with the next dungeon cleared.`);
  const cost = heroTrainCost(c, card);
  if (c.gold < cost) throw new Error(`Training costs ${cost} gold.`);
  const rec = heroOf(c, card);
  return put({ ...c, gold: c.gold - cost }, card, { ...rec, trained: (rec.trained ?? 0) + 1 });
}
/** Leapfrog: the hero is at its level cap (10 + 5 a dungeon cleared); false while leapfrog is off. */
export const heroCapped = (c: CompanyState, card: string): boolean => leapfrogOn() && heroLevel(c, card) >= heroLevelCap(c);

// ---------- gear ----------
/** The gear the Blacksmith can forge for a hero, by slot (every gear design; `forgeHeroGear` takes any of them). */
export const heroGearChoices = (): Record<Slot, string[]> => {
  const out = { weapon: [], armor: [], trinket: [] } as Record<Slot, string[]>;
  for (const g of CONTENT.gear) out[gearDef(g.id).slot].push(g.id);
  return out;
};
/** The hero gear held (forged items, worn or spare). */
export const heroGear = (c: CompanyState): ItemInstance[] => ladderOf(c).heroGear ?? [];
/** Gold to forge a hero item of `rarity`. */
export const heroForgeCost = (c: CompanyState, rarity: Rarity): number => Math.round(raidPot(frontierOf(c), 1, false) * HEROES.forgePots * RARITY_STEP[rarity]);
/** The Blacksmith forges a hero item (`defId` from the gear content; level 1). */
export function forgeHeroGear(c: CompanyState, defId: string, rarity: Rarity): CompanyState {
  on();
  if (!CONTENT.gear.some(g => g.id === defId)) throw new Error('No such gear.');
  const cost = heroForgeCost(c, rarity);
  if (c.gold < cost) throw new Error(`Forging costs ${cost} gold.`);
  const item: ItemInstance = { uid: `i:${c.nextUid}`, defId, rarity, level: 1 };
  const lad = ladderOf(c);
  return { ...c, gold: c.gold - cost, nextUid: c.nextUid + 1, rivalLadder: { ...lad, heroGear: [...heroGear(c), item] } };
}
/** Gold for a hero item's next level (the Forge's own price, gold and bones together). */
/**
 * Gold for the item's next level: its forge price × 0.25 × its level (S4's flag, 2026-12-27: the main game's item prices
 * made a level about 6 gold against 250 to forge). Scales with the frontier, as forging does.
 */
export const heroUpgradeCost = (c: CompanyState, item: Pick<ItemInstance, 'level' | 'rarity'>): number => Math.round(heroForgeCost(c, item.rarity) * HEROES.upgradeForges * Math.max(1, item.level));
/** Upgrade a hero item one level (to 100). */
export function upgradeHeroGear(c: CompanyState, uid: string): CompanyState {
  on();
  const item = heroGear(c).find(i => i.uid === uid);
  if (!item) throw new Error('No such hero item.');
  if (item.level >= GEAR_MAX_LEVEL) throw new Error(`Already at level ${GEAR_MAX_LEVEL}.`);
  const cost = heroUpgradeCost(c, item);
  if (c.gold < cost) throw new Error(`The upgrade costs ${cost} gold.`);
  const lad = ladderOf(c);
  return { ...c, gold: c.gold - cost, rivalLadder: { ...lad, heroGear: heroGear(c).map(i => (i.uid === uid ? { ...i, level: i.level + 1 } : i)) } };
}
/** Who wears a hero item (a card), if anyone. */
export const wornByHero = (c: CompanyState, uid: string): string | undefined =>
  Object.entries(ladderOf(c).heroes ?? {}).find(([, r]) => Object.values(r.gear ?? {}).includes(uid))?.[0];
/** Put a hero item on a hero, in its own slot (it comes off anyone else first); `uid` null empties the slot. */
export function equipHero(c: CompanyState, card: string, slot: Slot, uid: string | null): CompanyState {
  on();
  if (!isHero(c, card)) throw new Error('Only a hero on the roster can wear hero gear.');
  let next = c;
  if (uid !== null) {
    const item = heroGear(c).find(i => i.uid === uid);
    if (!item) throw new Error('No such hero item.');
    if (gearDef(item.defId).slot !== slot) throw new Error(`That item goes in the ${gearDef(item.defId).slot} slot.`);
    const other = wornByHero(c, uid);
    if (other && other !== card) { const r = heroOf(c, other); const gear = { ...r.gear }; delete gear[slot]; next = put(next, other, { ...r, gear }); }
  }
  const rec = heroOf(next, card);
  const gear = { ...rec.gear };
  if (uid === null) delete gear[slot]; else gear[slot] = uid;
  return put(next, card, { ...rec, gear });
}

// ---------- power ----------
/** Power % a worn hero item adds. */
export const heroItemPct = (item: Pick<ItemInstance, 'rarity' | 'level'>): number => HEROES.gearPct[item.rarity] * (1 + HEROES.gearLevelPct / 100 * (Math.max(1, item.level) - 1));
/** The hero's power multiplier on the ladder: trip levels past Seniority's cap (+3% each, as before) × (1 + the soft-capped training and gear bonus). 1 with nothing. */
export function heroPowerMult(c: CompanyState, card: string | undefined): number {
  if (!card) return 1;
  const rec = heroOf(c, card);
  // Leapfrog: levels past the hero's cap do not count (trip levels first, then trained ones). Infinity while off.
  const cap = heroLevelCap(c), trip = Math.min(tripLevel(heroDays(c, card)), cap);
  const past = Math.max(0, trip - HEROES.seniorityCap);
  const trained = Math.min(rec.trained ?? 0, Math.max(0, cap - trip));
  const items = Object.values(rec.gear ?? {}).map(uid => heroGear(c).find(i => i.uid === uid)).filter((i): i is ItemInstance => !!i);
  const raw = HEROES.levelPct / 100 * trained + items.reduce((t, i) => t + heroItemPct(i), 0) / 100;
  return (1 + HEROES.levelPct / 100 * past) * (1 + heroInvestBonus(raw));
}

// ---------- save repair (a leaf module, so save.ts and the gold sites stay free of this module) ----------
export { repairHeroes };
