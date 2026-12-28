/**
 * v1.0 S3: Recruit tiers at the Monster Mixer (Tommy's model, doc 43: "commons arrive as free trial shifts; uncommon, rare
 * and epic recruits cost more and arrive higher-levelled; legendary comes from events, gems or merging; mythic and absurd
 * only from events"). Behind the `recruitTiers` switch: on in preview, off live, no economy change until Q2 signs off.
 *
 * The table is data so E1/Q2 can tune it without touching the UI. Every price starts from today's Tavern price
 * (`hireCostFor`), so the switch moves nothing until a number here changes.
 */
import type { CompanyState } from './company';
import { hireCostFor, recruitLevel } from './roster';
import { hirePrice, hireUnplaced, tavernRarities } from './actions';
import { stationBest } from './staffing';
import { monsterLevelCap } from './careers';
import type { MonsterRarity } from './types';
import { gateOpen, MIXER_GATES } from './buildingGates'; // docs/92 building levels
import { featureOn } from './features'; // flatHires

export type TierId = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'absurd';
/** How a tier's recruits arrive: kept after a trial shift, bought, earned elsewhere, or from events only. */
export type TierWay = 'trial' | 'buy' | 'earned' | 'events';
export interface RecruitTier {
  id: TierId;
  way: TierWay;
  /**
   * Gold: `keep` is today's cheapest Tavern hire × this (commons), `common` is today's common price for this type × this
   * (uncommons), `tavern` is today's price for this type and rarity × this (rare, epic). Absent: not for sale.
   */
  gold?: { from: 'keep' | 'common' | 'tavern'; mult: number };
  /** Souls on top of the gold (rare, epic). Starting values for Q2 to tune. */
  souls?: number;
  /** Level: 'one' starts at level 1; a number is levels over the frontier's base recruit level (half the top-five average). */
  level: 'one' | number;
  /** The line under a tier that cannot be bought. */
  line?: string;
  /** Building levels (docs/92): the Mixer level that opens this tier, read through buildingGates.ts (open while that's off). */
  opens?: { extra: string; line: string };
}

/**
 * The free trial shifts' numbers (trials.ts), tuned with Q2's turnover guard (the lead, 2026-12-27, in this order: the
 * keep fee above to 1.0×, then at most one new trial per board refresh, then `max` 3 → 2 only if still over the band).
 */
export const TRIAL_RULES = { max: 2, perRefresh: 1 } as const; // max 3 → 2: the lead's last lever (Q2: hires/h 3.0× on 86278727)

export const RECRUIT_TIERS: readonly RecruitTier[] = [
  { id: 'common', way: 'trial', gold: { from: 'keep', mult: 1 }, level: 'one' }, // the lead after Q2's guard: keep = 1.0× the cheapest hire (was 0.5×)
  { id: 'uncommon', way: 'buy', gold: { from: 'common', mult: 1 }, level: 0 },
  { id: 'rare', way: 'buy', gold: { from: 'tavern', mult: 1 }, souls: 5, level: 2, opens: { extra: MIXER_GATES.rare, line: 'Opens at Monster Mixer Lv 3' } },
  { id: 'epic', way: 'buy', gold: { from: 'tavern', mult: 1 }, souls: 15, level: 4, opens: { extra: MIXER_GATES.epic, line: 'Opens at Monster Mixer Lv 4' } },
  { id: 'legendary', way: 'earned', level: 0, line: 'Earned: events, the Store, or merge up' },
  { id: 'mythic', way: 'events', level: 0, line: 'Events only' },
  { id: 'absurd', way: 'events', level: 0, line: 'Events only' },
];
export const tierOf = (id: TierId): RecruitTier => RECRUIT_TIERS.find(t => t.id === id)!;

export interface TierQuote { tier: TierId; gold: number; souls: number; level: number; forSale: boolean; /** why it's closed at this building level */ locked?: string }

/** What hiring the candidate in `index` costs under the tiers, and the level the recruit arrives at. */
export function tierQuote(c: CompanyState, index: number): TierQuote {
  const type = c.tavern.candidates[index];
  if (!type) throw new Error('No candidate in that spot.');
  const rarity: MonsterRarity = tavernRarities(c)[index]!;
  const t = tierOf(rarity);
  const base = recruitLevel(c, 'tavern');
  const level = t.level === 'one' ? 1 : base + t.level;
  if (!t.gold) return { tier: t.id, gold: 0, souls: 0, level, forSale: false };
  if (t.opens && !gateOpen(c, t.opens.extra)) return { tier: t.id, gold: 0, souls: 0, level, forSale: false, locked: t.opens.line };
  // flatHires: prices are flat by rarity, so an uncommon pays its own price (100), not the common one (now free)
  const from = t.gold.from === 'keep' ? hirePrice(c) : hireCostFor(c, type, t.gold.from === 'common' && !featureOn('flatHires') ? 'common' : rarity);
  return { tier: t.id, gold: Math.round(from * t.gold.mult), souls: t.souls ?? 0, level, forSale: true };
}

/**
 * Hire under the tiers: the Tavern hire (`hireUnplaced`: the seat refills, the hire counts, the Bestiary hears) at the
 * tier's price and level. `place` posts the recruit like `hire` (the walkthrough keeps it unplaced, as E6 asked).
 */
export function hireTier(c: CompanyState, index: number, opts: { place?: boolean } = {}): CompanyState {
  const q = tierQuote(c, index);
  const t = tierOf(q.tier);
  if (!q.forSale) throw new Error(q.locked ? `${q.tier[0]!.toUpperCase()}${q.tier.slice(1)} recruits: ${q.locked.toLowerCase()}.` : `${q.tier[0]!.toUpperCase()}${q.tier.slice(1)} recruits are not for sale. ${t.line ?? ''}`.trim());
  if (c.gold < q.gold) throw new Error('Not enough gold for this recruit.');
  if (c.souls < q.souls) throw new Error('Not enough souls for this recruit.');
  const type = c.tavern.candidates[index]!;
  const tavern = hireCostFor(c, type, tavernRarities(c)[index]);
  // Today's hire, refunded its own price, then charged the tier's: one path for the seat, the counters and the Bestiary.
  const hired = hireUnplaced({ ...c, gold: c.gold + tavern }, index);
  const uid = `m:${c.nextUid}`;
  const next: CompanyState = { ...hired, gold: hired.gold - q.gold, souls: hired.souls - q.souls, // keeps anything the hire itself paid out
    monsters: hired.monsters.map(m => (m.uid === uid ? { ...m, level: Math.min(q.level, monsterLevelCap(hired, m)), xp: 0 } : m)) }; // never over a cap
  return opts.place ? stationBest(next, uid) : next;
}
