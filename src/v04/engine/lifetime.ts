import type { CompanyState } from './company';
import { CLASS_IDS, type ClassId } from './types';

/**
 * v0.7 lifetime counters (design §7, §10): never reset, not even by an Investor Buyout. The Daily Shift Briefing
 * measures progress as "counter now minus the counter when the briefing was rolled", so every counter only grows.
 */
export interface LifetimeStats {
  heroesDowned: number;
  heroesDownedByClass: Partial<Record<ClassId, number>>;
  raidsWon: number;
  /** Rooms and traps upgraded, traps built (Manage drawer and build tiles). */
  upgrades: number;
  hires: number;
  merges: number;
  /** Chests the player paid for (free reward chests are not counted). */
  chestsOpened: number;
  /** Supervisor Collects that banked something. */
  collects: number;
  /** Times a party landed on one of your traps. */
  trapHits: number;
}
export type CountedStat = Exclude<keyof LifetimeStats, 'heroesDownedByClass'>;
export const COUNTED_STATS: readonly CountedStat[] = ['heroesDowned', 'raidsWon', 'upgrades', 'hires', 'merges', 'chestsOpened', 'collects', 'trapHits'];

export const newStats = (): LifetimeStats => ({ heroesDowned: 0, heroesDownedByClass: {}, raidsWon: 0, upgrades: 0, hires: 0, merges: 0, chestsOpened: 0, collects: 0, trapHits: 0 });

/** Add `n` to one lifetime counter. */
export function bump(c: CompanyState, key: CountedStat, n = 1): CompanyState {
  const stats = c.stats ?? newStats();
  return { ...c, stats: { ...stats, [key]: (stats[key] ?? 0) + n } };
}

const whole = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0);
/** Save repair: every counter a whole non-negative number; unknown classes dropped. */
export function repairStats(raw: unknown, fallbackRaidsWon = 0): LifetimeStats {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<LifetimeStats>;
  const out = newStats();
  for (const key of COUNTED_STATS) out[key] = whole(s[key]);
  if (!raw) out.raidsWon = whole(fallbackRaidsWon);
  const byClass = (s.heroesDownedByClass && typeof s.heroesDownedByClass === 'object' ? s.heroesDownedByClass : {}) as Record<string, unknown>;
  for (const cls of CLASS_IDS) { const v = whole(byClass[cls]); if (v) out.heroesDownedByClass[cls] = v; }
  return out;
}
