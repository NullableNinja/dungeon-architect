/**
 * E5 Store save slice (doc 78 §3.2): `CompanyState.store`, optional. Absent means "never started" (the switch was off
 * whenever this company was saved, or the Store has not run its one-time migration yet).
 *
 * The migration (doc 73 §6.3, T12, §9) is fair to every saved company:
 *  - every gem already held is kept, and recorded as `gemsKept` (the "earned" gems a later account split needs);
 *  - the gem dust left from supervisor takings (a fraction under one gem, `gemDust`) becomes one whole gem, rounded up,
 *    so nobody loses the part they had accrued; dust then stays at 0, because the supervisor rate is 0 with the Store on.
 * Pure and idempotent: a company that already has the slice is returned unchanged.
 */
import type { CompanyState } from '../company';

export const STORE_SLICE_VERSION = 1;
export interface StoreState {
  v: typeof STORE_SLICE_VERSION;
  /** Gems held when the Store's rules first applied (all earned in play: kept, T12). */
  gemsKept: number;
  /** Whole gems granted for the gem dust held then (0 or 1). */
  dustGems: number;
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
  if (c.store) return c;
  const dust = Number.isFinite(c.gemDust) && c.gemDust > 0 ? c.gemDust : 0;
  const dustGems = dust > 1e-9 ? Math.ceil(dust - 1e-9) : 0;
  const gems = count(c.gems);
  return { ...c, gems: gems + dustGems, gemDust: 0, store: { v: STORE_SLICE_VERSION, gemsKept: gems, dustGems } };
}

/** Keep a well-formed slice only (absent stays absent); unknown versions are dropped so the migration reruns safely. */
export function repairStore(raw: unknown): StoreState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const v = raw as Record<string, unknown>;
  if (v.v !== STORE_SLICE_VERSION) return undefined;
  return { v: STORE_SLICE_VERSION, gemsKept: count(v.gemsKept), dustGems: Math.min(1, count(v.dustGems)) };
}

/** The saveGuard seam in one call: repair the slice, then migrate when the Store is on. */
export function guardStore(c: CompanyState, storeOn: boolean): CompanyState {
  const { store: raw, ...rest } = c;
  const store = repairStore(raw);
  const repaired = (store ? { ...rest, store } : rest) as CompanyState;
  return storeOn ? migrateStore(repaired) : repaired;
}
