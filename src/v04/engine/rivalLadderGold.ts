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
  const r = raw as Record<string, any>; // a save's raw fields, each checked below
  const best = whole(r.best, 0, 1000, 0), top = Math.min(1000, best + 1);
  const out: Record<string, unknown> = { best, current: whole(r.current, 1, top, top) };
  // Counts: absent when 0 (lfBase, leapfrog's start step, is kept at 0 too).
  // Counts are absent when 0; lfBase (leapfrog's start step) and lfAt keep 0 (lo −1 marks them: absent stays absent).
  for (const [k, hi, lo] of [['marketShare', 1000, 1], ['tickets', 1000, 1], ['forged', 1e6, 1], ['recruited', 1e6, 1], ['lfBase', 1e4, 0], ['lfAt', 1e4, 0]] as const) {
    const n = whole(r[k], 0, hi, -1);
    if (n >= lo) out[k] = n;
  }
  const hq: Record<string, number> = {};
  for (const [k, hi] of [['ledger', 50], ['fieldwork', 20]] as const) { const n = whole(r.hq?.[k], 0, hi, 0); if (n) hq[k] = n; }
  if (Object.keys(hq).length) out.hq = hq;
  const level = best && whole(r.farm?.level, 1, best, 0), since = r.farm?.since;
  if (level) out.farm = { level, since: typeof since === 'number' && since >= 0 && Number.isFinite(since) ? since : 0 };
  // The hero roster's records and gear: only their shape here (the entry chunk's budget); heroRoster.ts reads them
  // through repairHeroes (heroRepair.ts, lazy with the roster), so a bad record never reaches play.
  if (r.heroes && typeof r.heroes === 'object' && !Array.isArray(r.heroes)) out.heroes = r.heroes;
  if (Array.isArray(r.heroGear)) out.heroGear = r.heroGear;
  return out as CompanyState['rivalLadder'];
}
