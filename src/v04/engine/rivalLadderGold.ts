/**
 * The rival ladder's gold multiplier (Market Share and the Head Office ledger bonus), in a leaf module: raid, Collect
 * and the away sheet import it without pulling the lazy Site Visit engine into the entry bundle. Rules in rivalLadder.ts.
 */
import type { CompanyState } from './company';
import { featureOn } from './features';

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
  for (const id of ['ledger', 'fieldwork'] as const) { const n = whole(hqRaw[id], 0, id === 'ledger' ? 50 : 10_000, 0); if (n) hq[id] = n; }
  return { best, current, ...(marketShare ? { marketShare } : {}), ...(tickets ? { tickets } : {}), ...(forged ? { forged } : {}), ...(recruited ? { recruited } : {}), ...(Object.keys(hq).length ? { hq } : {}) };
}
