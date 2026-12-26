import type { CompanyState } from '../../company';
import { ALBUM_SIZE, PASS, SEASON_IDS, type SeasonId } from './content';

/**
 * E3c · the season sub-slice: `CompanyState.liveEvents.season` (doc 78 §3.2: an absent slice means "never started").
 * E3 owns the `liveEvents` slice; this module only ever reads and writes its `season` field.
 */
export interface SeasonAlbum {
  /** Count per sticker (36 = 4 pages × 9); >1 means duplicates waiting to be traded in. */
  have: number[];
  /** Pages (0..3) whose prize was paid. */
  filed: number[];
  /** The whole album's prize (Legendary Crate + frame) paid. */
  done?: boolean;
}
export interface FinaleSummary {
  season: number;
  seasonId: SeasonId;
  merit: number;
  tier: number;
  pagesFiled: number;
  stickers: number;
  /** Payroll tiers paid by the finale because they were reached but not claimed. */
  autoClaimed: number[];
  frame: boolean;
}
export interface SeasonState {
  v: 1;
  /** The clock guard: the latest local day seen. If the clock goes back, the season freezes until the date catches up. */
  maxLocalDay: number;
  /** The season the pass progress below belongs to (1-based). */
  season: number;
  merit: number;
  /** Payroll Track tiers claimed (1..30). */
  claimed: number[];
  /** Executive Track: bought for this season (always false until the app ships) and tiers claimed. */
  executive: boolean;
  claimedExec: number[];
  /** Albums by theme id. A theme returns every 4 seasons; its album carries over (nothing expires). */
  albums: Partial<Record<SeasonId, SeasonAlbum>>;
  /** Swag Bags opened so far (seeds the next bag; the unopened ones are E3's `liveEvents.swag`), and Swap Points (carry across seasons). */
  bagsOpened: number;
  swapPoints: number;
  /** Cosmetic ids earned (`<season>:<kind>`, album frames by frame id). */
  cosmetics: string[];
  /** Seasons whose finale has run. */
  finales: number[];
  /** The finale ceremony waiting to be shown (cleared when the player closes it). */
  pendingFinale?: FinaleSummary;
}

export const emptySeason = (localDay: number, season: number): SeasonState => ({
  v: 1, maxLocalDay: localDay, season, merit: 0, claimed: [], executive: false, claimedExec: [], albums: {}, bagsOpened: 0, swapPoints: 0, cosmetics: [], finales: [],
});
export const emptyAlbum = (): SeasonAlbum => ({ have: Array(ALBUM_SIZE).fill(0), filed: [] });

/** E3's core does not declare its sub-slices; each stream adds its own by augmentation (engine/liveEvents/plugins.ts). */
declare module '../state' {
  interface LiveEventsState { season?: SeasonState }
}
/** The season sub-slice, or undefined when the player has never touched a season. */
export const getSeason = (c: CompanyState): SeasonState | undefined => c.liveEvents?.season;
/**
 * Write the season sub-slice, keeping the rest of E3's `liveEvents` slice exactly as it is. Seasons ride on live
 * events: before events have started (no `liveEvents` slice) this returns `c` unchanged.
 */
export function withSeason(c: CompanyState, s: SeasonState): CompanyState {
  if (!c.liveEvents) return c;
  return { ...c, liveEvents: { ...c.liveEvents, season: s } };
}

const int = (x: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number | null =>
  typeof x === 'number' && Number.isFinite(x) ? Math.max(min, Math.min(max, Math.floor(x))) : null;
const tierList = (x: unknown): number[] => (Array.isArray(x) ? [...new Set(x.map(t => int(t, 1, PASS.tiers)).filter((t): t is number => t !== null))].sort((a, b) => a - b) : []);
function repairAlbum(raw: unknown): SeasonAlbum | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const have = Array.from({ length: ALBUM_SIZE }, (_, i) => (Array.isArray(r.have) ? int(r.have[i], 0, 9999) ?? 0 : 0));
  const filed = Array.isArray(r.filed) ? [...new Set(r.filed.map(p => int(p, 0, 3)).filter((p): p is number => p !== null))].sort() : [];
  return { have, filed, ...(r.done === true ? { done: true } : {}) };
}
/**
 * Pure repair for a loaded save (the lead registers it in saveGuard; E3 calls it from the liveEvents repair).
 * Absent or unreadable → undefined ("never started"); otherwise every field clamped to a valid value.
 */
export function repairSeason(raw: unknown): SeasonState | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  const maxLocalDay = int(r.maxLocalDay, 0);
  const season = int(r.season, 1);
  if (maxLocalDay === null || season === null) return undefined;
  const albums: SeasonState['albums'] = {};
  if (r.albums && typeof r.albums === 'object') for (const id of SEASON_IDS) { const a = repairAlbum((r.albums as Record<string, unknown>)[id]); if (a) albums[id] = a; }
  const out: SeasonState = {
    v: 1, maxLocalDay, season,
    merit: int(r.merit, 0, PASS.tiers * PASS.meritPerTier) ?? 0,
    claimed: tierList(r.claimed),
    executive: false, // EXECUTIVE_AVAILABLE is false: nothing can have bought it
    claimedExec: [],
    albums,
    bagsOpened: int(r.bagsOpened, 0) ?? 0,
    swapPoints: int(r.swapPoints, 0, 1_000_000) ?? 0,
    cosmetics: Array.isArray(r.cosmetics) ? [...new Set(r.cosmetics.filter((x): x is string => typeof x === 'string' && x.length < 64))] : [],
    finales: Array.isArray(r.finales) ? [...new Set(r.finales.map(f => int(f, 1)).filter((f): f is number => f !== null))].sort((a, b) => a - b) : [],
  };
  const pf = r.pendingFinale as Record<string, unknown> | undefined;
  if (pf && typeof pf === 'object' && int(pf.season, 1) !== null && SEASON_IDS.includes(pf.seasonId as SeasonId)) {
    out.pendingFinale = {
      season: int(pf.season, 1)!, seasonId: pf.seasonId as SeasonId, merit: int(pf.merit, 0) ?? 0, tier: int(pf.tier, 0, PASS.tiers) ?? 0,
      pagesFiled: int(pf.pagesFiled, 0, 4) ?? 0, stickers: int(pf.stickers, 0, ALBUM_SIZE) ?? 0, autoClaimed: tierList(pf.autoClaimed), frame: pf.frame === true,
    };
  }
  return out;
}
