/**
 * The rival ladder's gold multiplier (Market Share and the Head Office ledger bonus), in a leaf module: raid, Collect
 * and the away sheet import it without pulling the lazy Site Visit engine into the entry bundle. Rules in rivalLadder.ts.
 */
import type { CompanyState } from './company';
import { featureOn } from './features';
import { raidPot } from './data05';

/**
 * A completed trip's pay (rivalLadder.ts `LADDER` reads these): gold = the frontier's first-raid pot × min(1 + L/100,
 * ×2.5), under a raid's gold a minute; Intel = 20 × (1 + 0.02 L). Here so the Farm credit (on open) stays off the Site Visit chunk.
 */
export const LADDER_PAY = { top: 1000, goldPerLevel: 0.01, goldCap: 2.5, intelBase: 20, intelPerLevel: 0.02 } as const;
const levelOf = (level: number) => Math.max(1, Math.min(LADDER_PAY.top, Math.floor(Number.isFinite(level) ? level : 1)));
export const ladderGold = (n: number, level: number): number => Math.round(raidPot(n, 1, false) * Math.min(LADDER_PAY.goldCap, 1 + LADDER_PAY.goldPerLevel * levelOf(level)));
export const ladderIntel = (level: number): number => Math.round(LADDER_PAY.intelBase * (1 + LADDER_PAY.intelPerLevel * levelOf(level)));
/** "Auto only after a clear" (Tommy's two sides, 2026-12-27): a trip above the best cleared level is played by hand. */
export const ladderAutoAllowed = (c: Pick<CompanyState, 'rivalLadder'>, level: number): boolean => levelOf(level) <= (c.rivalLadder?.best ?? 0);
/** +1% all gold per Market Share; +1% per level of Head Office "Market Intelligence". */
export const LADDER_GOLD = { marketSharePct: 1, ledgerPct: 1 } as const;
/** The ladder's gold multiplier: 1 with the switch off or no ladder yet. */
export function ladderGoldMult(c: Pick<CompanyState, 'rivalLadder'>): number {
  if (!featureOn('rivalLadder') || !c.rivalLadder) return 1;
  const pct = LADDER_GOLD.marketSharePct * (c.rivalLadder.marketShare ?? 0) + LADDER_GOLD.ledgerPct * (c.rivalLadder.hq?.ledger ?? 0);
  return 1 + Math.max(0, pct) / 100;
}

const whole = (x: unknown, lo: number, hi: number, d: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(lo, Math.min(hi, Math.floor(x))) : d);
/** Repair `c.rivalLadder`: absent stays absent; numbers are whole and in range (1–1,000); `current` never above best + 1. */
export function repairRivalLadder(raw: unknown): CompanyState['rivalLadder'] {
  if (!raw || typeof raw !== 'object') return undefined;
  const r = raw as Record<string, unknown>;
  const TOP = 1000;
  const best = whole(r.best, 0, TOP, 0);
  const current = whole(r.current, 1, Math.min(TOP, best + 1), Math.min(TOP, best + 1));
  const marketShare = whole(r.marketShare, 0, TOP, 0), tickets = whole(r.tickets, 0, TOP, 0), forged = whole(r.forged, 0, 1_000_000, 0), recruited = whole(r.recruited, 0, 1_000_000, 0);
  const hqRaw = r.hq && typeof r.hq === 'object' ? r.hq as Record<string, unknown> : {};
  const hq: Partial<Record<'ledger' | 'fieldwork', number>> = {};
  for (const id of ['ledger', 'fieldwork'] as const) { const n = whole(hqRaw[id], 0, id === 'ledger' ? 50 : 20, 0); if (n) hq[id] = n; }
  const farmRaw = r.farm && typeof r.farm === 'object' ? r.farm as Record<string, unknown> : null;
  const farmLevel = farmRaw ? whole(farmRaw.level, 1, Math.max(1, best), 0) : 0;
  const farm = farmRaw && best > 0 && farmLevel ? { level: farmLevel, since: typeof farmRaw.since === 'number' && Number.isFinite(farmRaw.since) && farmRaw.since >= 0 ? farmRaw.since : 0 } : undefined;
  // The hero roster's records and gear: only their shape here (the entry chunk's budget); heroRoster.ts reads them
  // through repairHeroes (heroRepair.ts, lazy with the roster), so a bad record never reaches play.
  const heroes = { ...(r.heroes && typeof r.heroes === 'object' && !Array.isArray(r.heroes) ? { heroes: r.heroes as NonNullable<CompanyState['rivalLadder']>['heroes'] } : {}), ...(Array.isArray(r.heroGear) ? { heroGear: r.heroGear as NonNullable<CompanyState['rivalLadder']>['heroGear'] } : {}) };
  return { best, current, ...heroes, ...(farm ? { farm } : {}), ...(marketShare ? { marketShare } : {}), ...(tickets ? { tickets } : {}), ...(forged ? { forged } : {}), ...(recruited ? { recruited } : {}), ...(Object.keys(hq).length ? { hq } : {}) };
}
