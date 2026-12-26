/**
 * E5 Store save slice (doc 78 §3.2): `CompanyState.store`, optional. Absent means "never started" (the switch was off
 * whenever this company was saved, or the Store has not run its one-time migration yet).
 *
 * The migration (doc 73 §6.3, T12, §9) is fair to every saved company:
 *  - every gem already held is kept, and recorded as `gemsKept` (the "earned" gems a later account split needs);
 *  - the gem dust left from supervisor takings (a fraction under one gem, `gemDust`) becomes one whole gem, rounded up,
 *    so nobody loses the part they had accrued; dust then stays at 0, because the supervisor rate is 0 with the Store on.
 * Pure and idempotent: a company whose slice already holds `migration` is returned unchanged (a slice made only by the
 * season pass still migrates).
 */
import type { CompanyState } from '../company';
import { repairSeasons, type SeasonPassState } from './seasonPass';

export const STORE_SLICE_VERSION = 1;
export interface StoreState {
  v: typeof STORE_SLICE_VERSION;
  /** The one-time migration, once run. */
  migration?: {
    /** Gems held when the Store's rules first applied (all earned in play: kept, T12). */
    gemsKept: number;
    /** Whole gems granted for the gem dust held then (0 or 1). */
    dustGems: number;
  };
  /** Season-pass progress, by season id (the data hook for live events, E3). */
  seasons?: Record<string, SeasonPassState>;
}
declare module '../company' {
  interface CompanyState {
    /** E5 Store slice (optional; repaired by `repairStore`; written by `migrateStore`). */
    store?: StoreState;
  }
}

const count = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

/** Apply the Store's one-time save migration (call only with the switch on; the lead registers it in saveGuard). */
export function migrateStore(c: CompanyState): CompanyState {
  if (c.store?.migration) return c;
  const dust = Number.isFinite(c.gemDust) && c.gemDust > 0 ? c.gemDust : 0;
  const dustGems = dust > 1e-9 ? Math.ceil(dust - 1e-9) : 0;
  const gems = count(c.gems);
  return { ...c, gems: gems + dustGems, gemDust: 0, store: { ...(c.store ?? {}), v: STORE_SLICE_VERSION, migration: { gemsKept: gems, dustGems } } };
}

/** Keep a well-formed slice only (absent stays absent); unknown versions are dropped. */
export function repairStore(raw: unknown): StoreState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const v = raw as Record<string, unknown>;
  if (v.v !== STORE_SLICE_VERSION) return undefined;
  const m = v.migration && typeof v.migration === 'object' && !Array.isArray(v.migration) ? v.migration as Record<string, unknown> : null;
  const seasons = repairSeasons(v.seasons);
  return {
    v: STORE_SLICE_VERSION,
    ...(m ? { migration: { gemsKept: count(m.gemsKept), dustGems: Math.min(1, count(m.dustGems)) } } : {}),
    ...(seasons ? { seasons } : {}),
  };
}

/** The saveGuard seam in one call: repair the slice, then migrate when the Store is on. */
export function guardStore(c: CompanyState, storeOn: boolean): CompanyState {
  const { store: raw, ...rest } = c;
  const store = repairStore(raw);
  const repaired = (store ? { ...rest, store } : rest) as CompanyState;
  return storeOn ? migrateStore(repaired) : repaired;
}
