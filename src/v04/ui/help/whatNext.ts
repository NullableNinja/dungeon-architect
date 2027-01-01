/**
 * v1.0 S6 (doc 69 step 6, doc 78 §1.2): the Menu's "What should I do next?" answer. One headline the player can act on
 * in one tap, read from the company as it is, plus up to two more rows.
 *
 * H1 h1-022 (the lead's ruling on the approved navigation case study): one next-task engine. The step and the rows
 * under it are `uxNextTask` (engine/nextTask through ux2/nowSteps' batching), the very list GO and the Now card show, so
 * no screen ranks on its own: resume, the loss fix, Risky (a free power fix, else the best fix), claims, upgrades, Defend.
 * This module adds only presentation:
 * - Ready for Dungeon N (doc 70 §3.6.6) outranks every row (a raid in progress still finishes first);
 * - a raid in progress says what it waits on;
 * - the week's event is the third row (doc 72 §7.3), and a report still on the board takes the "next raid" row's place;
 * - after a loss, one context line says the fix is for the raid that was lost; nothing to do says "All caught up".
 * It changes no rule, price or rate.
 */
import type { CompanyState } from '../../engine/company';
import { CONTENT } from '../../engine/content';
import { themeText } from '../../engine/content05';
import { MAX_RANK } from '../../engine/data';
import { dungeonName, reviewRaids } from '../../engine/data05';
import { canPromote, rankCap } from '../../engine/economy';
import { abbreviate } from '../../engine/format';
import type { NextStep } from '../../engine/nextStep';
import type { RaidOutcome } from '../../engine/raid';
import { CORES } from '../../engine/types';
import { rollReason } from '../../engine/whyNot';
import { eventsSummary, todaysJobLine } from '../../engine/liveEvents/summary'; // E3: the file itself, not the index (bundle budget)
import { uxNextTask } from '../ux2/nowSteps';

export interface Waiting { text: string; progress: number }
export type AnswerKind = 'ready' | 'raid' | 'report' | 'step' | 'caught-up';
export interface WhatNext {
  kind: AnswerKind;
  /** The main row (absent only when all caught up). */
  step?: NextStep;
  /** One line of context above the reason, e.g. "Your last raid at D2 was lost." */
  context?: string;
  /** Up to two more rows, most useful first. */
  more: NextStep[];
  /** What promotion still needs, as a progress line ("Promotion · Might 60 of 70" and 0–1), or null. */
  waiting: Waiting | null;
}

const dname = (c: CompanyState, n: number) => { const d = c.dungeons.find(x => x.n === n); return d ? dungeonName(d.n, themeText(d.theme).name) : `Dungeon ${n}`; };

/** E3's live event: steps to claim, else today's job (only while `liveEvents` is on and a week runs). Go opens the hub. */
function eventRow(c: CompanyState): NextStep | null {
  let sum, job;
  try { sum = eventsSummary(c); job = todaysJobLine(c); } catch { return null; }
  if (!sum.open) return null;
  // E3: `ready` counts track steps, a finished Today's Job and a pending finale, so it says "N to claim" (as S7's Town card).
  if (sum.ready > 0) return { id: 'event:claim', text: `${sum.name}: ${sum.ready} to claim`, why: `Rewards on the event track wait for you. ${sum.status}.`, cost: 'Free', free: true, go: { apply: true }, apply: x => x };
  if (job && !job.done) return { id: 'event:job', text: `Today's Job: ${job.text} (${abbreviate(job.progress)} of ${abbreviate(job.target)})`, why: `It pays Brownie Points on ${sum.name}'s track.`, cost: 'Free', free: true, go: { apply: true }, apply: x => x };
  return null;
}

/**
 * The engine's "Ready for Dungeon N" prompt (doc 70 §3.6.6, `engine/progression.readyForNext`, on claude/v1-features).
 * The shape is passed in, so this module builds before progression.ts reaches claude/v1-build; the app passes the
 * engine's result once it does. Its text is the engine's own (never written here).
 */
export interface ReadyPrompt { ready: boolean; next: number | null; text: string }
export interface WhatNextOptions { ready?: ReadyPrompt | null }

/** "What should I do next?" for this company, time and day. Deterministic. */
export function whatNext(c: CompanyState, now: number, today: string, opts: WhatNextOptions = {}): WhatNext {
  const waiting = promotionWaiting(c);
  // Doc 70 §3.6.6: Ready for Dungeon N outranks every other suggestion (a raid in progress still has to finish first).
  const ready = opts.ready?.ready && opts.ready.next !== null && !c.raid ? opts.ready : null;
  if (c.raid) {
    const n = c.raid.dungeon;
    const wait = rollReason(c.raid.stage); // Q1-013: the raid is waiting on a choice, say which
    return { kind: 'raid', more: [], waiting, step: { id: 'resume-raid', text: `Resume the raid at ${dname(c, n)}`, // H1 h1-021: the same words as the Now card
     
      why: wait ? `It is waiting for you: ${wait.charAt(0).toLowerCase()}${wait.slice(1)}.` : 'A party is inside. Defend takes you back.', cost: 'Free', free: true, go: { dungeon: n } } };
  }
  // H1 h1-022: the one ranking (engine/nextTask), batched as the Now card shows it.
  let rows: NextStep[] = [];
  try { rows = uxNextTask(c, now, today, 3); } catch { rows = []; }
  // Doc 72 §7.3 (E3): the week's event ranks below Ready and the frontier fixes: third, never the answer itself.
  const event = eventRow(c);
  if (event) rows = rows.length >= 2 ? [...rows.slice(0, 2), event, ...rows.slice(2)] : [...rows, event];
  // An Incident Report on the board: its Next raid is the engine's "Win raids", so the report takes that row's place.
  const report = c.lastOutcome ? reportStep(c, c.lastOutcome) : null;
  if (report) rows = rows.filter(r => !r.id.startsWith('raid:') && !r.id.startsWith('defend:'));
  if (ready) {
    const step: NextStep = { id: `ready:${ready.next}`, text: `Ready for Dungeon ${ready.next}`, why: ready.text, cost: 'Free', free: true, go: { dungeon: ready.next! } };
    return { kind: 'ready', step, more: (report ? [report, ...rows] : rows).slice(0, 2), waiting };
  }
  const [step, ...more] = rows;
  if (!step) return report ? { kind: 'report', step: report, more: [], waiting } : { kind: 'caught-up', more: [], waiting };
  // The report sits just under the answer: it is where the last raid's fixes and Next raid live.
  return { kind: 'step', step, more: (report ? [report, ...more] : more).slice(0, 2), waiting, context: lostContext(c) };
}

/** The report still on the board: start the next raid after a win, see the fixes after a loss. */
function reportStep(c: CompanyState, o: RaidOutcome): NextStep {
  return o.won
    ? { id: 'read-report', text: 'Start the next raid', why: `${dname(c, o.dungeon)} was won. Next raid is on the report.`, cost: 'Free', free: true, go: { dungeon: o.dungeon } }
    : { id: 'read-report', text: 'See why the raid was lost', why: `The party got through. The report lists the fixes.`, cost: 'Free', free: true, go: { dungeon: o.dungeon } };
}

/** After a loss (the report already filed): the fix is for that dungeon. */
function lostContext(c: CompanyState): string | undefined {
  const n = c.lossStreak ?? 0;
  return n > 0 ? `${n === 1 ? 'Your last raid was' : `Your last ${n} raids were`} lost. Fix this first.` : undefined;
}

/**
 * Promotion is the one thing players wait on without a reason shown (help audit: the HQ dot nobody explained). I1 (C7):
 * the lock / progress form, "Promotion · Might 60 of 70" with a bar, never a truncated sentence.
 */
export function promotionWaiting(c: CompanyState): Waiting | null {
  if (c.rank >= MAX_RANK) return null;
  const cap = rankCap(c.rank);
  if (!canPromote(c.attributes, c.rank)) {
    const short = CORES.find(k => c.attributes[k] < cap)!;
    const name = CONTENT.company.attributes.find(a => a.id === short)?.name ?? short;
    const done = CORES.reduce((t, k) => t + Math.min(c.attributes[k], cap), 0);
    return { text: `Promotion · ${name} ${abbreviate(c.attributes[short])} of ${abbreviate(cap)}`, progress: done / (CORES.length * cap) };
  }
  const need = reviewRaids(c.rank);
  if (c.counters.raidsWon >= need) return null; // ready: the engine's "File for promotion" row says so
  return { text: `Promotion · ${abbreviate(c.counters.raidsWon)} of ${abbreviate(need)} review wins`, progress: c.counters.raidsWon / need };
}
