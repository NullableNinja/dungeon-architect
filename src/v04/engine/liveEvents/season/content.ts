/**
 * E3c · season content as data (doc 72 §8.2, §5.3; doc 73 §11). Names are DRAFT copy for the narrative owner (doc 72 D8);
 * ids are stable and saved.
 */
import type { HeadlineId } from '../calendar';

export interface SeasonTheme {
  id: 'onboarding' | 'restructuring' | 'hostile_merger' | 'hell_freezes';
  name: string;
  encores: readonly [Exclude<HeadlineId, 'all_hands'>, Exclude<HeadlineId, 'all_hands'>];
  /** The album's four page titles (9 stickers each). */
  pages: readonly [string, string, string, string];
  /** The finished-album frame cosmetic. */
  frame: { id: string; name: string };
}
/** Same ids, names and encores as E3's `SEASONS` (liveEvents/calendar.ts); this adds the album pages and the frame. */
export const SEASON_THEMES: readonly SeasonTheme[] = [
  { id: 'onboarding', name: 'Onboarding Season', encores: ['office_party', 'shred_week'], pages: ['Welcome Mugs', 'ID Badges', 'Orientation Binders', 'Trust Falls'], frame: { id: 'frame_new_hire', name: 'The New Hire frame' } },
  { id: 'restructuring', name: 'The Restructuring', encores: ['performance_review', 'budget_season'], pages: ['Org Charts', 'Pink Slips', 'Open-Plan Desks', 'Consultants'], frame: { id: 'frame_survivor', name: 'The Survivor frame' } },
  { id: 'hostile_merger', name: 'The Merger', encores: ['budget_season', 'office_party'], pages: ['Logos', 'Handshakes', 'Due Diligence', 'Golden Parachutes'], frame: { id: 'frame_synergy', name: 'The Synergy frame' } },
  { id: 'hell_freezes', name: 'Hell Freezes Over', encores: ['shred_week', 'performance_review'], pages: ['Space Heaters', 'Frozen Assets', 'Office Party Sweaters', 'Snow Days'], frame: { id: 'frame_cold_call', name: 'The Cold Call frame' } },
];
export type SeasonId = SeasonTheme['id'];
export const SEASON_IDS = SEASON_THEMES.map(s => s.id) as SeasonId[];

/** The season album (doc 72 §5.3): 4 pages × 9 stickers; a Swag Bag holds 3. */
export const ALBUM = {
  pages: 4,
  perPage: 9,
  perBag: 3,
  /** Stars of the 9 slots on every page. */
  stars: [1, 1, 1, 2, 2, 3, 3, 4, 5] as const,
  starWeight: { 1: 10, 2: 6, 3: 3.5, 4: 1.6, 5: 0.7 } as Record<number, number>,
  featuredBoost: 2,
  /** Swap Points a missing N★ sticker of your choice costs. A duplicate N★ trades in for N points. */
  swapCost: { 1: 10, 2: 15, 3: 22, 4: 32, 5: 45 } as Record<number, number>,
  /** Page prize: 30 gems and a Supply Crate (doc 73 §1.4). */
  pageGems: 30,
} as const;
export const ALBUM_SIZE = ALBUM.pages * ALBUM.perPage;
export const starOf = (sticker: number): number => ALBUM.stars[sticker % ALBUM.perPage]!;
export const pageOf = (sticker: number): number => Math.floor(sticker / ALBUM.perPage);

/* ------------------------------------------------------------------------------------------------ the season pass */
/** Doc 73 §11: 30 tiers of 100 Merit; 40 Merit per claimed weekly-track step; double Merit below the 6-tiers-a-week pace. */
export const PASS = { tiers: 30, meritPerTier: 100, meritPerStep: 40, paceTiersPerWeek: 6, catchUpMult: 2 } as const;
/**
 * The Executive Track stays locked until the app ships (doc 78 §0: no real money in v1.0). It is shown, never sold.
 * Flip only with the app phase and Tommy's store accounts (doc 73 §8).
 */
export const EXECUTIVE_AVAILABLE = false as const;

export type CosmeticKind = 'nameplate' | 'die_skin' | 'board_skin' | 'uniform' | 'raid_frame' | 'album_frame';
export type PassReward =
  | { kind: 'gems'; n: number }
  | { kind: 'crate'; crate: 'supply' | 'rare' | 'legendary' }
  | { kind: 'expedite'; minutes: number }
  | { kind: 'swap_points'; n: number }
  | { kind: 'cosmetic'; cosmetic: CosmeticKind }
  | { kind: 'layout_slot' };

/**
 * Payroll Track (free): ~100 gems, earned currencies (Swap Points and Supply Crates — no gold beyond the two Expedites,
 * which doc 73 §11 sized at 30 min each to stay inside the 15% band), 2 Expedites and one season cosmetic.
 */
export function payrollReward(tier: number): PassReward {
  if (tier === 30) return { kind: 'cosmetic', cosmetic: 'nameplate' };
  if (tier === 10 || tier === 20) return { kind: 'expedite', minutes: 30 };
  if (tier % 3 === 0) return { kind: 'gems', n: tier === 27 ? 19 : 9 }; // 3..27: 8 × 9 + 19 = 91, plus tier 1's 9 = 100
  if (tier === 1) return { kind: 'gems', n: 9 };
  if (tier % 5 === 0 || tier === 8 || tier === 14 || tier === 22 || tier === 28) return { kind: 'crate', crate: 'supply' };
  return { kind: 'swap_points', n: 5 };
}
/** Executive Track (paid later; locked): ~600 gems, 5 cosmetics, 1 extra Endless layout slot, no gold of any kind. */
export function executiveReward(tier: number): PassReward {
  const cosmetics: Record<number, CosmeticKind> = { 6: 'board_skin', 12: 'uniform', 18: 'raid_frame', 24: 'die_skin', 30: 'nameplate' };
  if (cosmetics[tier]) return { kind: 'cosmetic', cosmetic: cosmetics[tier]! };
  if (tier === 15) return { kind: 'layout_slot' };
  return { kind: 'gems', n: 25 }; // 24 tiers × 25 = 600
}
export const COSMETIC_NAMES: Record<CosmeticKind, string> = {
  nameplate: 'nameplate', die_skin: 'die skin', board_skin: 'board skin', uniform: 'uniform', raid_frame: 'raid frame', album_frame: 'album frame',
};
/** A cosmetic's saved id: `<season id>:<kind>` (the album frame uses the theme's frame id). */
export const cosmeticId = (season: SeasonId, kind: CosmeticKind): string => `${season}:${kind}`;
