/**
 * The rival ladder for the simulator and the guards (Q2, 2026-12-27): play one 30-day trip under Auto, deterministic
 * and seeded, without the UI. Kept apart from rivalLadder.ts, which the Site Visit engine imports.
 */
import type { CompanyState } from './company';
import type { ClassId } from './types';
import { autoStep, beginVisit, fileReport, frontierN, reportOf } from './siteVisit';
import { agentOnRoster, recruitHero } from './siteVisitAgents';
import { deptAt } from './siteVisitSave';
import { ladderGold, ladderIntel, ladderLevel } from './rivalLadder';

/** What a trip at `level` pays when completed (gold at today's frontier, Intel), before it is played. */
export const tripPay = (c: CompanyState, level: number) => ({ gold: ladderGold(frontierN(c), ladderLevel(level)), intel: ladderIntel(ladderLevel(level)) });

export interface TripResult { won: boolean; gold: number; intel: number; company: CompanyState }
/**
 * Play one trip at `level` with an agent of class `cls` (recruited if the roster has none of that card) and file it.
 * `won` is the CEO beaten (the trip completed); `gold` and `intel` are what the report paid; `company` is after filing,
 * so `company.rivalLadder` holds the ladder's progress. The switch must be on (the caller sets it).
 */
export function playTrip(c: CompanyState, level: number, seed: string, cls: ClassId = 'mage'): TripResult {
  const hero = { card: `ladder-${cls}`, cls, name: 'Agent', look: `${cls}-1` };
  const now = 0;
  const staffed = agentOnRoster(deptAt(c, now), hero.card) ? c : recruitHero({ ...c, seed: c.seed || seed }, hero, now).company;
  let v = beginVisit(staffed, hero, now, { ladder: level });
  // The trip's own seed comes from the company seed and the visit number; `seed` varies it for the sim's runs.
  v = { ...v, siteVisit: { ...v.siteVisit!, seed: `${v.siteVisit!.seed}:${seed}` } };
  for (let guard = 0; v.siteVisit && v.siteVisit.stage !== 'over' && guard < 20_000; guard++) v = autoStep(v);
  const r = reportOf(v, now);
  return { won: !!r.ladder?.completed, gold: r.gold, intel: r.intelPoints ?? 0, company: fileReport(v, now) };
}
