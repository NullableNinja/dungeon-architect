/**
 * Competitor Analysis's status, from the save alone (S5), as a leaf the entry can afford: the Town's Tavern card (eager)
 * reads it. It imports only siteVisitSave (already in the entry), the lock text and the feature switch. The full read
 * (the ladder strip, pay, Farm, the free agent) stays in competitor.ts, which only lazy rooms import.
 */
import type { CompanyState } from '../../engine/company';
import { featureOn } from '../../engine/features';
import { deptAt, siteVisitsOpen, visitReadyToFile } from '../../engine/siteVisitSave';
import { lockText } from './locks';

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

/** The rival ladder's top level (engine/rivalLadder LADDER.top; tests/v1-competitor-status.test.ts keeps them equal). */
export const LADDER_TOP = 1000;
/**
 * The card's tiny ladder read, without the ladder engine: the level "Run Level N" would play (rivalLadder
 * nextLadderLevel) and the level being farmed, or null while the switch is off.
 */
export function ladderCard(c: Pick<CompanyState, 'rivalLadder'>): { next: number; farming: number | null } | null {
  if (!featureOn('rivalLadder')) return null;
  const cur = c.rivalLadder?.current ?? 1;
  return { next: Math.max(1, Math.min(LADDER_TOP, Math.floor(Number.isFinite(cur) ? cur : 1))), farming: c.rivalLadder?.farm?.level ?? null };
}
