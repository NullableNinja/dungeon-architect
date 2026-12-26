/**
 * Competitor Analysis's room status, from the save alone (S5). It's a light module: the HQ hub and the eager room read it,
 * and engine/siteVisit stays in the Site Visit screen's own chunk.
 */
import type { CompanyState } from '../../engine/company';
import { deptAt, siteVisitsOpen } from '../../engine/siteVisitSave';
import { lockText } from './locks';

/** A Site Visit runs this many days (docs/54: "a 30-day Site Visit"). */
export const VISIT_DAYS = 30;

export interface CompetitorStatus { stage: 'locked' | 'none' | 'visit' | 'report'; title: string; line: string; primary: string; sub: string; block: string | null; day: number }
/** What the room says and what its one primary does, from the save alone (tested without rendering). */
export function competitorStatus(c: CompanyState, now: number): CompetitorStatus {
  if (!siteVisitsOpen(c)) return { stage: 'locked', title: 'Not open yet', line: lockText('site_visits'), primary: 'Start a Site Visit', sub: '', block: lockText('site_visits'), day: 0 };
  const v = c.siteVisit;
  if (v?.stage === 'over') return { stage: 'report', title: `${v.agent.name} is back`, line: 'Their Field Report is waiting: file it to bank what they learned.', primary: 'File the report', sub: 'Field Report', block: null, day: v.day };
  if (v) return { stage: 'visit', title: `${v.agent.name} is on day ${v.day} of ${VISIT_DAYS}`, line: 'A Site Visit through a rival dungeon. Pick up where they left off.', primary: `Continue · Day ${v.day}`, sub: `${Math.max(0, VISIT_DAYS - v.day)} days to go`, block: null, day: v.day };
  const d = deptAt(c, now), held = d?.vouchers ?? 0, best = Math.max(0, ...Object.values(d?.best ?? {}));
  return { stage: 'none', title: 'No visit running', line: `Send a beaten hero on a ${VISIT_DAYS}-day Site Visit through a rival dungeon.${best ? ` Your best: day ${best}.` : ''}`,
    primary: 'Start a Site Visit', sub: `${held} Travel Voucher${held === 1 ? '' : 's'}`, block: c.raid ? 'Finish the raid in progress first.' : null, day: 0 }; // engine/siteVisit startBlock's rule (that module stays in the visit chunk)
}

