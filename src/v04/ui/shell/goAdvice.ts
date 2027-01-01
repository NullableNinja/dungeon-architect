/**
 * H1 h1-059 (redesign C step 1, docs/98: "GO as the single advisor"). One advisor: GO. This module is what it says when
 * held, and the Town's Today feed, both read off GO's own pick (`goTaskOf`), so no list can disagree with the bar:
 * - `goCard`: GO's task, why, the next raid's odds before → after, and two alternatives (never one that lowers your
 *   defence), plus every row for "See all". It replaces the Menu's "What should I do next?" and Head Office's "Next up".
 * - `todayList`: the Today list's rows (GO's task first, then Defend, then GO's next rows) and how many more there are.
 * Odds are the one read (engine/advisor over `nextRaidOdds`). It changes no rule, price or rate.
 */
import type { CompanyState } from '../../engine/company';
import type { NextStep } from '../../engine/nextStep';
import type { Task } from '../../engine/nextTask';
import { introAllows } from '../../engine/intro/progress';
import { changeText, gainText, lowersDefence, oddsChange, type OddsChange } from '../../engine/advisor';
import type { DefendState } from '../defend';
import type { NavTarget } from '../rooms';
import { stepTarget } from '../help/runStep';
import { promotionWaiting } from '../help/whatNext';
import { uxNextTask } from '../ux2/nowSteps';
import { goTaskOf, type GoPick, type GoTask } from './GoBar';

export { openGoCard } from './goCardStore';

/** One row GO can run: what it is, its line, and how to run it (`runGoTask(c, task, step, …)`). */
export interface GoRow {
  id: string;
  text: string;
  /** The cost, then the odds change once read ("Free · next party Long odds 25% → Even odds 75%"). */
  sub: string;
  task: GoTask;
  step?: NextStep;
  odds: OddsChange | null;
  /** Where a tap goes when the row only goes somewhere (no apply). */
  target?: NavTarget;
}
export interface GoCard {
  /** GO's task, as the bar names it. */
  title: string;
  why: string;
  /** The next raid's odds before and after GO's task (null for a task that changes nothing, or no raid to read). */
  odds: OddsChange | null;
  /** Two alternatives, most useful first, none lowering your defence. */
  instead: GoRow[];
  /** Every row after GO's task, for "See all". */
  all: GoRow[];
  /** What promotion still waits on ("Promotion · Might 60 of 70"), or null. */
  waiting: string | null;
}

/** How many rows "See all" lists after GO's task. */
const ALL_MAX = 8;
const isRaid = (t: Task) => t.tier === 'raid' || 'defend' in t.go || 'resume' in t.go;
/** A row's line: nextTask's sub-line when it says more than "Free", else the cost (a walkthrough step has no sub). */
const costOf = (s: NextStep) => { const sub = (s as Partial<Task>).sub; return sub && sub !== 'Free' ? sub : s.cost || 'Free'; };
/** GO's label for a row: nextTask's title, else the step's text. */
const titleOf = (s: NextStep) => (s as Partial<Task>).title ?? s.text;

function rowOf(c: CompanyState, t: Task): GoRow {
  const odds = oddsChange(c, t);
  const gain = gainText(odds);
  return { id: t.id, text: t.title, sub: [costOf(t), gain].filter(Boolean).join(' · '), task: { id: t.id, text: t.title }, step: t, odds, target: stepTarget(t) ?? undefined };
}
const defendRow = (d: GoTask): GoRow => ({ id: d.id, text: d.text, sub: '', task: d, odds: null });

/** The rows after GO's own task: Defend first (when GO names something else), then the engine's rows in rank order. */
function rowsAfter(c: CompanyState, pick: GoPick, now: number, today: string): GoRow[] {
  if (!introAllows(c, 'next_step')) return []; // E6: the walkthrough teaches one thing at a time
  let tasks: Task[] = [];
  try { tasks = uxNextTask(c, now, today, ALL_MAX + 1); } catch { tasks = []; }
  const rows = tasks.filter(t => !isRaid(t) && t.id !== pick.task.id).map(t => rowOf(c, t));
  return pick.defend && pick.task.id !== pick.defend.id ? [defendRow(pick.defend), ...rows] : rows;
}

/** Why GO names its task: the engine row's own reason, else what the raid button means right now. */
function whyOf(pick: GoPick, defend: DefendState): string {
  if (pick.step?.why) return pick.step.why;
  switch (pick.task.id) {
    case 'resume-raid': return 'A party is inside, waiting for you. GO takes you back in.';
    case 'defend-fix': return `Defend can't start until this is done. ${defend.status}`.trim();
    case 'defend': return defend.mode === 'blocked' ? defend.status : `Nothing needs you first, so the next raid is the job.${defend.status ? ` ${defend.status}.` : ''}`;
    default: return '';
  }
}

/** GO's hold card for the bar's pick (the bar passes its own: on the Dungeons page GO is Defend). */
export function goCard(c: CompanyState, defend: DefendState, now: number, today: string, pick: GoPick): GoCard {
  const odds = pick.step ? oddsChange(c, pick.step) : null;
  const all = rowsAfter(c, pick, now, today);
  // docs/98: GO never suggests anything that lowers your defence.
  const instead = all.filter(r => !lowersDefence(r.odds)).slice(0, 2);
  const w = promotionWaiting(c);
  return { title: pick.step ? titleOf(pick.step) : pick.task.text, why: whyOf(pick, defend), odds, instead, all: all.filter(r => !lowersDefence(r.odds)), waiting: w?.text ?? null };
}

/** One line of the Town's Today list (S7's component; docs/98 step 1). */
export interface TodayItem {
  /** GO's task id on the GO row; else the row's id ('defend' for the raid row). */
  id: string;
  text: string;
  /** The cost and the odds change ("Free · next party Long odds 25% → Even odds 75%"), or the row's own line. */
  sub: string;
  /** True on exactly one row, the first: GO's own task. */
  go: boolean;
  /** A non-GO row's chevron: where its tap goes. A row done in place (a claim, a free fix) has none: its tap opens GO's
   *  card on every row (`openGoCard('all')`), where it has its own "Do this". */
  target?: NavTarget;
  /** GO's task cannot run right now. */
  disabled?: boolean;
}

/** The Today list: GO's task (as the bar names it on the Town), then up to `max - 1` more rows, and how many beyond. */
export function todayList(c: CompanyState, defend: DefendState, now: number, today: string, max = 3): { items: TodayItem[]; more: number } {
  const pick = goTaskOf(c, defend, now, today, { room: 'town' });
  const goOdds = pick.step ? changeText(oddsChange(c, pick.step)) : '';
  const first: TodayItem = { id: pick.task.id, text: pick.step ? titleOf(pick.step) : pick.task.text, sub: [pick.step ? costOf(pick.step) : '', goOdds].filter(Boolean).join(' · '), go: true, disabled: pick.task.disabled };
  const rest = rowsAfter(c, pick, now, today).filter(r => !lowersDefence(r.odds));
  const items: TodayItem[] = [first, ...rest.slice(0, Math.max(0, max - 1)).map(r => ({ id: r.id, text: r.text, sub: r.sub, go: false, target: r.target ?? (r.id === 'defend' ? { room: 'dungeons' as const } : undefined) }))];
  return { items, more: Math.max(0, rest.length - (max - 1)) };
}
