/**
 * Competitor Analysis's room status, from the save alone (S5). It's a light module: the HQ hub and the eager room read it,
 * and engine/siteVisit stays in the Site Visit screen's own chunk.
 */
import type { CompanyState } from '../../engine/company';
import { deptAt, siteVisitsOpen, visitReadyToFile } from '../../engine/siteVisitSave';
import { lockText } from './locks';
import { CLASSIFICATIONS, LADDER, isClassTop, ladderClassName, ladderGold, ladderIntel, ladderName, ladderOf, ladderOn, marketSharePct, nextLadderLevel } from '../../engine/rivalLadder';
import { rosterOf } from '../../engine/siteVisitAgents';
import { seniorityLevel } from '../../engine/siteVisitCore';
import { FARM, farmPay, type FarmPay } from '../../engine/rivalLadderFarm';

/** A Site Visit runs this many days (docs/54: "a 30-day Site Visit"). */
export const VISIT_DAYS = 30;

export interface CompetitorStatus { stage: 'locked' | 'none' | 'visit' | 'report'; title: string; line: string; primary: string; sub: string; block: string | null; day: number }
/** What the room says and what its one primary does, from the save alone (tested without rendering). */
export function competitorStatus(c: CompanyState, now: number): CompetitorStatus {
  if (!siteVisitsOpen(c)) return { stage: 'locked', title: 'Not open yet', line: lockText('site_visits'), primary: 'Start a Site Visit', sub: '', block: lockText('site_visits'), day: 0 };
  const v = c.siteVisit;
  if (v && visitReadyToFile(c)) return { stage: 'report', title: `${v.agent.name} is back`, line: 'Their Field Report is waiting: file it to bank what they learned.', primary: 'File the report', sub: 'Field Report', block: null, day: v.day };
  if (v) return { stage: 'visit', title: `${v.agent.name} is on day ${v.day} of ${VISIT_DAYS}`, line: 'A Site Visit through a rival dungeon. Pick up where they left off.', primary: `Continue · Day ${v.day}`, sub: `${Math.max(0, VISIT_DAYS - v.day)} days to go`, block: null, day: v.day };
  const d = deptAt(c, now), held = d?.vouchers ?? 0, best = Math.max(0, ...Object.values(d?.best ?? {}));
  return { stage: 'none', title: 'No visit running', line: `Send a beaten hero on a ${VISIT_DAYS}-day Site Visit through a rival dungeon.${best ? ` Your best: day ${best}.` : ''}`,
    primary: 'Start a Site Visit', sub: `${held} Travel Voucher${held === 1 ? '' : 's'}`, block: null, day: 0 }; // visits and raids run side by side (engine/siteVisit startBlock has no raid rule)
}


// ---------------------------------------------------------------- the rival ladder (E9's engine; Tommy 2026-12-27)

export interface LadderRead {
  level: number; best: number; className: string; name: string;
  /** "Level 40: CEO trip · +1% Market Share" (and the legendary recruit ticket at a classification's top). */
  milestone: string;
  /** The 10 classifications, each 0–1 by the best level cleared in it. */
  strip: { name: string; done: number }[];
  gold: number; intel: number; sharePct: number;
}
/** The ladder's readout for the Tavern's Competitor Analysis section; null while the `rivalLadder` switch is off. */
export function ladderRead(c: CompanyState): LadderRead | null {
  if (!ladderOn()) return null;
  const level = nextLadderLevel(c), best = ladderOf(c).best;
  const m = Math.ceil(level / 10) * 10;
  const frontier = c.dungeons.filter(d => d.cleared).reduce((n, d) => Math.max(n, d.n), 1);
  return {
    level, best, className: ladderClassName(level), name: ladderName(level),
    milestone: `Level ${m}: CEO trip · +${LADDER.marketSharePct}% Market Share${isClassTop(m) ? ' · a legendary recruit ticket' : ''}`,
    strip: CLASSIFICATIONS.map((name, i) => ({ name, done: Math.max(0, Math.min(1, (best - i * LADDER.perClass) / LADDER.perClass)) })),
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
