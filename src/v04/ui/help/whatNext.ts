/**
 * v1.0 S6 (doc 69 step 6, doc 78 §1.2): the Menu's "What should I do next?" answer. One headline the player can act on
 * in one tap, read from the company as it is, plus up to two more rows.
 *
 * It sits on the same ranking as the Now cell (engine/nextStep.ts through ux2/nowSteps.ts) and adds only presentation:
 * - a raid in progress comes first: nothing else can happen on that dungeon until it ends; a report still on the board
 *   is the second row (its Next raid stands in for "Win raids"), so the real fix still leads;
 * - the empty-boss-room loop (lane 5 help audit 0:10): when nobody is idle, moving a guard opens a hole somewhere
 *   else, so while a free hire is on offer the answer is that hire (a new hire takes the best open desk, which is not
 *   always that boss room, so the copy says to move one in after);
 * - after a loss, the answer says the fix is for the dungeon that was lost;
 * - nothing to do is said plainly ("All caught up"), never an empty card.
 * It changes no rule, price or rate: every row is a row the Now cell or the Tavern already offers.
 */
import { hirePrice } from '../../engine/actions';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { TUNING } from '../../engine/data';
import { dungeonName } from '../../engine/data05';
import type { NextStep } from '../../engine/nextStep';
import type { RaidOutcome } from '../../engine/raid';
import { idleMonsters } from '../../engine/staffing';
import { promotionReason } from '../../engine/whyNot';
import { uxNextSteps } from '../ux2/nowSteps';

export type AnswerKind = 'ready' | 'raid' | 'report' | 'step' | 'caught-up';
export interface WhatNext {
  kind: AnswerKind;
  /** The main row (absent only when all caught up). */
  step?: NextStep;
  /** One line of context above the reason, e.g. "Your last raid at D2 was lost." */
  context?: string;
  /** Up to two more rows, most useful first. */
  more: NextStep[];
  /** A thing the player may be waiting for and why it is not ready ("Promotion: win 2 more raids"), or null. */
  waiting: string | null;
}

const GATE_NAME = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' } as const;
const dname = (c: CompanyState, n: number) => { const d = c.dungeons.find(x => x.n === n); return d ? dungeonName(d.n, themeText(d.theme).name) : `Dungeon ${n}`; };

/** The free hire that breaks the move-a-guard loop, when one is on offer. */
function freeHireFor(c: CompanyState, s: NextStep): NextStep | null {
  if (!s.id.startsWith('boss-desk:') || !('boss' in s.go)) return null;
  if (idleMonsters(c).length > 0 || c.tavern.candidates.length === 0 || hirePrice(c) !== 0) return null;
  const left = Math.max(1, TUNING.freeHires - c.monsters.length);
  return { id: 'free-hire', text: 'Hire a free monster', cost: 'Free', free: true, go: { tab: 'hire' },
    why: `Nobody is idle, so moving a guard empties another room. Hire first (free for ${left} more), then move one into the ${GATE_NAME[s.go.boss]}.` };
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
    return { kind: 'raid', more: [], waiting, step: { id: 'resume-raid', text: `Finish the raid at ${dname(c, n)}`, why: 'A party is inside. Defend takes you back to the board.', cost: 'Free', free: true, go: { dungeon: n } } };
  }
  let rows: NextStep[] = [];
  try { rows = uxNextSteps(c, now, today, 3); } catch { rows = []; }
  const swap = rows[0] ? freeHireFor(c, rows[0]) : null;
  if (swap) rows = [swap, ...rows.slice(1).filter(r => r.id !== 'free-hire')]; // the hire replaces the move, never sits beside it
  // An Incident Report on the board: its Next raid is the engine's "Win raids", so the report takes that row's place.
  const report = c.lastOutcome ? reportStep(c, c.lastOutcome) : null;
  if (report) rows = rows.filter(r => !r.id.startsWith('raid:'));
  if (ready) {
    const step: NextStep = { id: `ready:${ready.next}`, text: `Ready for Dungeon ${ready.next}`, why: ready.text, cost: 'Free', free: true, go: { dungeon: ready.next! } };
    return { kind: 'ready', step, more: (report ? [report, ...rows] : rows).slice(0, 2), waiting };
  }
  const [step, ...more] = rows;
  if (!step) return report ? { kind: 'report', step: report, more: [], waiting } : { kind: 'caught-up', more: [], waiting };
  return { kind: 'step', step, more: (report ? [report, ...more] : more).slice(0, 2), waiting, context: lostContext(c) };
}

/** The report still on the board: start the next raid after a win, see the fixes after a loss. */
function reportStep(c: CompanyState, o: RaidOutcome): NextStep {
  return o.won
    ? { id: 'read-report', text: 'Start the next raid', why: `The raid at ${dname(c, o.dungeon)} was won. The Incident Report has Next raid at the bottom.`, cost: 'Free', free: true, go: { dungeon: o.dungeon } }
    : { id: 'read-report', text: 'See why the raid was lost', why: `The party got through ${dname(c, o.dungeon)}. The Incident Report lists one-tap fixes.`, cost: 'Free', free: true, go: { dungeon: o.dungeon } };
}

/** After a loss (the report already filed): the fix is for that dungeon. */
function lostContext(c: CompanyState): string | undefined {
  const n = c.lossStreak ?? 0;
  return n > 0 ? `${n === 1 ? 'Your last raid was' : `Your last ${n} raids were`} lost. Fix this first.` : undefined;
}

/** Promotion is the one thing players wait on without a reason shown (help audit: the HQ dot nobody explained). */
function promotionWaiting(c: CompanyState): string | null {
  try { const r = promotionReason(c); return r ? `Promotion: ${r.charAt(0).toLowerCase()}${r.slice(1)}` : null; } catch { return null; }
}
