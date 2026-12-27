/**
 * Competitor Analysis's room status, from the save alone (S5). It's a light module: the HQ hub and the eager room read it,
 * and engine/siteVisit stays in the Site Visit screen's own chunk.
 */
import type { CompanyState } from '../../engine/company';
import { ladderClassesOpen } from '../../engine/buildings'; // H1, building levels: the Tavern opens the ladder's classifications
import { CLASSIFICATIONS, LADDER, isClassTop, ladderClass, ladderClassName, ladderGold, ladderIntel, ladderName, ladderOf, ladderOn, marketSharePct, nextLadderLevel } from '../../engine/rivalLadder';
import { rosterOf } from '../../engine/siteVisitAgents';
import { seniorityLevel } from '../../engine/siteVisitCore';
import { FARM, farmPay, type FarmPay } from '../../engine/rivalLadderFarm';

export { VISIT_DAYS, competitorStatus, type CompetitorStatus } from './competitorStatus'; // the entry-light leaf (the Town's card)
import { deptAt } from '../../engine/siteVisitSave';

export interface LadderRead {
  level: number; best: number; className: string; name: string;
  /** "Level 40: CEO trip · +1% Market Share" (and the legendary recruit ticket at a classification's top). */
  milestone: string;
  /** The 10 classifications, each 0–1 by the best level cleared in it. */
  strip: { name: string; done: number; /** building levels: the Tavern has not opened this classification yet */ locked?: boolean }[];
  gold: number; intel: number; sharePct: number;
  /** Building levels (docs/92, H1's ladderClassesOpen): classifications the Tavern has opened (10 with the switch off). */
  open: number;
  /** Why the next level can't be run yet ("Opens at Tavern Lv 3"), or null. */
  gate: string | null;
}
/** The Tavern level that opens ladder classification `k` (0-based): Lv 2 opens 1–2, Lv 3 3–5, Lv 4 6–8, Lv 5 9–10. */
export const tavernLevelFor = (k: number): number => (k < 2 ? 2 : k < 5 ? 3 : k < 8 ? 4 : 5);
/** The ladder's readout for the Tavern's Competitor Analysis section; null while the `rivalLadder` switch is off. */
export function ladderRead(c: CompanyState): LadderRead | null {
  if (!ladderOn()) return null;
  const level = nextLadderLevel(c), best = ladderOf(c).best;
  const m = Math.ceil(level / 10) * 10;
  const frontier = c.dungeons.filter(d => d.cleared).reduce((n, d) => Math.max(n, d.n), 1);
  const open = ladderClassesOpen(c), k = ladderClass(level);
  return {
    open, gate: k < open ? null : `Opens at Tavern Lv ${tavernLevelFor(k)}`,
    level, best, className: ladderClassName(level), name: ladderName(level),
    milestone: `Level ${m}: CEO trip · +${LADDER.marketSharePct}% Market Share${isClassTop(m) ? ' · a legendary recruit ticket' : ''}`,
    strip: CLASSIFICATIONS.map((name, i) => ({ name, done: Math.max(0, Math.min(1, (best - i * LADDER.perClass) / LADDER.perClass)), ...(i >= open ? { locked: true } : {}) })),
    gold: ladderGold(frontier, level), intel: ladderIntel(level), sharePct: marketSharePct(c),
  };
}
/** The agent "Run Level N" sends: the most senior Field Agent not already away (null: recruit one on the screen). */
export function ladderAgent(c: CompanyState, now: number): string | null {
  const d = deptAt(c, now), away = c.siteVisit?.agent.card;
  const free = rosterOf(d).filter(a => a.card !== away);
  if (!free.length) return null;
  return free.reduce((b, a) => (seniorityLevel(d?.agents[a.card]?.days ?? 0) > seniorityLevel(d?.agents[b.card]?.days ?? 0) ? a : b)).card;
}

// ---------------------------------------------------------------- Farm mode (E9; Tommy's "two sides"): set and forget
export interface FarmRead { running: number | null; level: number; pending: FarmPay; perHour: number; maxHours: number }
/** Farm mode's readout: the level farming (or the best cleared, to start), and what has piled up. Null before a clear. */
export function farmRead(c: CompanyState, now: number): FarmRead | null {
  if (!ladderOn()) return null;
  const lad = ladderOf(c), running = c.rivalLadder?.farm?.level ?? null;
  if (!lad.best && running === null) return null;
  return { running, level: running ?? lad.best, pending: farmPay(c, now), perHour: FARM.tripsPerHour, maxHours: FARM.maxHours };
}
