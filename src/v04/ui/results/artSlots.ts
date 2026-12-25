/**
 * Package A art slots in one table, so the stand-ins swap for ChatGPT's pieces (queue item 20, docs/60 §1) by file
 * name alone. Each slot resolves the doc 60 id first; until that file lands it falls back to shipped art (or to the
 * CSS stand-in when `fallback` is undefined). Nothing else in Package A names an art path.
 */
import { v05File } from '../artFiles';

export interface ArtSlot { id: string; want: string; fallback?: string }
export const PKG_A_ART = {
  /** Dungeon rank badges (docs/60: `ui/rank-<id>.webp`, 192 × 192). Stand-ins: the company rank pins 3, 6 and 9. */
  rankRegional: { id: 'rank-regional_office', want: 'ui/rank-regional_office', fallback: 'ui/rank-rank_3' },
  rankDivisional: { id: 'rank-divisional_hq', want: 'ui/rank-divisional_hq', fallback: 'ui/rank-rank_6' },
  rankFlagship: { id: 'rank-flagship', want: 'ui/rank-flagship', fallback: 'ui/rank-rank_9' },
  rankBranch: { id: 'rank-branch_office', want: 'ui/rank-rank_1', fallback: 'ui/rank-rank_1' },
  /** The star chest (docs/60: `ui/chest-star_closed|open.webp`, 256 × 256). Stand-ins: the supply / rare / legendary chests. */
  starChestClosed: { id: 'chest-star_closed', want: 'ui/chest-star_closed' },
  starChestOpen: { id: 'chest-star_open', want: 'ui/chest-star_open' },
  chestSupply: { id: 'chest-supply', want: 'ui/chest-supply_closed' },
  chestRare: { id: 'chest-rare', want: 'ui/chest-rare_closed' },
  chestLegendary: { id: 'chest-legendary', want: 'ui/chest-legendary_closed' },
  chestSupplyOpen: { id: 'chest-supply-open', want: 'ui/chest-supply_open' },
  chestRareOpen: { id: 'chest-rare-open', want: 'ui/chest-rare_open' },
  chestLegendaryOpen: { id: 'chest-legendary-open', want: 'ui/chest-legendary_open' },
  /** Special Projects tickets (docs/60: `ui/ticket-board_approval|overtime.webp`, 256 × 160). Stand-in: the permit emblem. */
  ticketApproval: { id: 'ticket-board_approval', want: 'ui/ticket-board_approval', fallback: 'ui/emblem-permit' },
  ticketOvertime: { id: 'ticket-overtime', want: 'ui/ticket-overtime', fallback: 'ui/emblem-goal_today' },
  /** The Hostile Takeover raider (docs/60: `ui/raider-hostile_takeover.webp`, 512 × 256 strip). Stand-in: a hero strip. */
  raider: { id: 'raider-hostile_takeover', want: 'ui/raider-hostile_takeover', fallback: 'characters/barbarian_a_01' },
  /** The review letter's seal and stamp (shipped). */
  stampPromoted: { id: 'stamp-promoted', want: 'ui/stamp-promoted' },
} as const satisfies Record<string, ArtSlot>;
export type PkgAArt = keyof typeof PKG_A_ART;

const lookup = (path: string) => { const at = path.indexOf('/'); return v05File(path.slice(0, at), path.slice(at + 1)); };
/** The slot's url: the doc 60 piece, else its stand-in, else undefined (the CSS stand-in draws). */
export function artUrl(slot: PkgAArt): string | undefined {
  const s: ArtSlot = PKG_A_ART[slot];
  return lookup(s.want) ?? (s.fallback ? lookup(s.fallback) : undefined);
}
/** True once the doc 60 piece itself has landed (no stand-in). */
export const hasFinalArt = (slot: PkgAArt) => !!lookup(PKG_A_ART[slot].want);
