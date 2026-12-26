/**
 * Live events · one-line summaries for other rooms (S7's Town building, the Memo from the Board, the "What should I do
 * next?" card). Pure reads of the slice; the caller passes the local day.
 */
import type { CompanyState } from '../company';
import { featureOn } from '../features';
import { EVENT_TEXT } from './names';
import { claimable, stepsReached } from './track';
import { jobDone, jobProgress, JOB_TEXT } from './job';
import type { HeadlineId } from './calendar';
import { eventsHidden } from './plugins';

export interface EventsSummary { open: boolean; name: string; status: string; ready: number; steps: number; of: number }
/** The Events building's line: "Shred Week · step 5 of 30", with "2 to claim" when steps, the finale or a job wait. */
export function eventsSummary(c: CompanyState): EventsSummary {
  const ev = c.liveEvents;
  if (!featureOn('liveEvents') || !ev?.instance || eventsHidden(c)) return { open: false, name: 'Events', status: 'Opens Monday', ready: 0, steps: 0, of: 30 };
  const name = EVENT_TEXT[(ev.instance.split('@')[0] || 'shred_week') as HeadlineId].name;
  const jobs = ev.jobs.filter(j => jobDone(c, ev, j)).length;
  const ready = claimable(ev) + jobs + (ev.finale ? 1 : 0);
  const steps = stepsReached(ev);
  return { open: true, name, status: `${name} · step ${steps} of ${ev.steps}`, ready, steps, of: ev.steps };
}
/** Today's Job for the Memo: the job's line and progress, or null while no event runs or no job waits. */
export function todaysJobLine(c: CompanyState): { text: string; progress: number; target: number; done: boolean; index: number } | null {
  const ev = c.liveEvents;
  if (!featureOn('liveEvents') || !ev?.instance || !ev.jobs.length || eventsHidden(c)) return null;
  const index = ev.jobs.length - 1, j = ev.jobs[index]!;
  return { text: JOB_TEXT[j.kind](j.target), progress: jobProgress(c, ev, j), target: j.target, done: jobDone(c, ev, j), index };
}
