/**
 * Live events · Today's Job (doc 72 §5.5): one task per local day, drawn by createRng(companySeed, 'job:' + localDay),
 * about 20 minutes of normal play. Event-scoped: it pays only into the event (400 BP + 5 Red Tape) and never repeats
 * the Memo's own goals. An unfinished job waits; two at most. (The Auditor job joins with Performance Review, E3b.)
 */
import { createRng } from '../../../engine/rng';
import type { CompanyState } from '../company';
import { HOOKS } from './config';
import { earnEventRedTape } from './bank';
import { JOB_KINDS, type EventJob, type JobKind, type LiveEventsState } from './state';

export const JOB_TARGET: Record<JobKind, number> = { stickers: 8, repel: 3, multiplier: 5, games: 3, upgrade: 5 };
export const JOB_TEXT: Record<JobKind, (n: number) => string> = {
  stickers: n => `Land on ${n} event stickers`,
  repel: n => `Repel ${n} parties at your newest dungeon`,
  multiplier: n => `Use the Multiplier ${n} times`,
  games: n => `Play ${n} mini-games`,
  upgrade: n => `Upgrade gear ${n} times`,
};
export function jobCounter(c: CompanyState, ev: LiveEventsState, kind: JobKind): number {
  switch (kind) {
    case 'stickers': return ev.counts.stickers;
    case 'repel': return ev.counts.repels;
    case 'multiplier': return ev.counts.multipliers;
    case 'games': return ev.counts.games;
    case 'upgrade': return c.stats?.upgrades ?? 0;
  }
}
export function drawJob(c: CompanyState, ev: LiveEventsState, day: number): EventJob {
  const kind = JOB_KINDS[Math.floor(createRng(c.seed, `job:${day}`).nextFloat() * JOB_KINDS.length)]!;
  return { day, kind, target: JOB_TARGET[kind], base: jobCounter(c, ev, kind) };
}
export const jobProgress = (c: CompanyState, ev: LiveEventsState, j: EventJob): number => Math.max(0, Math.min(j.target, jobCounter(c, ev, j.kind) - j.base));
export const jobDone = (c: CompanyState, ev: LiveEventsState, j: EventJob): boolean => jobProgress(c, ev, j) >= j.target;
/** A new day's job joins the list; the oldest unfinished one drops when there would be three. */
export function addJob(c: CompanyState, ev: LiveEventsState, day: number): LiveEventsState {
  const jobs = [...ev.jobs, drawJob(c, ev, day)].slice(-2);
  return { ...ev, jobs, jobDay: day };
}
export function claimJob(c: CompanyState, index: number): CompanyState {
  const ev = c.liveEvents;
  const j = ev?.jobs[index];
  if (!ev || !j) throw new Error('No such objective.');
  if (!jobDone(c, ev, j)) throw new Error('That job is not finished yet.');
  return earnEventRedTape({ ...c, liveEvents: { ...ev, bp: ev.bp + HOOKS.bpJob, jobs: ev.jobs.filter((_, i) => i !== index) } }, HOOKS.redTapeJob, HOOKS.redTapeCap).company;
}
