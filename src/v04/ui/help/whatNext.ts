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
import { CONTENT, monsterText } from '../../engine/content';
import { themeText } from '../../engine/content05';
import { MAX_RANK, TUNING } from '../../engine/data';
import { dungeonName, reviewRaids } from '../../engine/data05';
import { dungeonOf, station } from '../../engine/dungeon';
import { canPromote, rankCap } from '../../engine/economy';
import { abbreviate } from '../../engine/format';
import type { NextStep } from '../../engine/nextStep';
import type { RaidOutcome } from '../../engine/raid';
import { idleMonsters, monsterPower } from '../../engine/staffing';
import { CORES, type BossGate } from '../../engine/types';
import { rollReason } from '../../engine/whyNot';
import { levelAllPlan } from '../../engine/branches';
import { eventsSummary, todaysJobLine } from '../../engine/liveEvents/summary'; // E3: the file itself, not the index (bundle budget)
import { defendState, frontierOf, previewRaid, runFix } from '../defend';
import { uxNextSteps } from '../ux2/nowSteps';
import { bestFix } from '../raid/BestFix'; // S2: one best-fix source for the Menu, the raid card, Defend and Dungeons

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

const GATE_NAME = { mini: 'Mini-boss room', mid: 'Mid-boss room', final: 'Dungeon Heart' } as const;
const dname = (c: CompanyState, n: number) => { const d = c.dungeons.find(x => x.n === n); return d ? dungeonName(d.n, themeText(d.theme).name) : `Dungeon ${n}`; };

/**
 * Q1-002/003/004 (docs/qa/v1/00_BASELINE.md): an empty boss room with nobody idle (lead ruling 19:08: this override stays
 * on top of H1's now card, read from the row id, DEMO-1's fix). A boss room with two or more guards
 * can spare one without leaving anything empty, so the answer does that move in one tap (the weakest spare, as the boss
 * room drawer's own "Move X here" picks from a crowded boss room). Without a spare, a free hire; else the engine's row.
 */
function bossFix(c: CompanyState, s: NextStep): NextStep | null {
  if (!s.id.startsWith('boss-desk:')) return null;
  // The row's id is `boss-desk:<n>:<gate>`; H1's now card (ux2/nowSteps, Q1-004) may already have turned its `go` into a one-tap hire.
  const [, nText, gateText] = s.id.split(':');
  const n = Number(nText), gate = gateText as BossGate;
  if (!Number.isFinite(n) || !(gate in GATE_NAME)) return null;
  if (idleMonsters(c).length > 0) return null;
  const spare = spareGuard(c, n, gate);
  if (spare) {
    return { id: `boss-move:${n}:${gate}`, text: `Staff the ${GATE_NAME[gate]}`, cost: 'Free', free: true, go: { apply: true },
      why: `Move ${spare.name} from the ${GATE_NAME[spare.from]}. It keeps ${spare.left} guard${spare.left === 1 ? '' : 's'}.`,
      apply: x => { try { return station(x, n, { kind: 'boss', gate }, [spare.uid]); } catch { return x; } } };
  }
  if (c.tavern.candidates.length === 0 || hirePrice(c) !== 0) return null;
  const left = Math.max(1, TUNING.freeHires - c.monsters.length);
  return { id: 'free-hire', text: 'Hire a free monster', cost: 'Free', free: true, go: { tab: 'hire' },
    why: `Hire first (${left} free), then move one into the ${GATE_NAME[gate]}.` };
}

/** The weakest guard of a boss room in dungeon `n` that keeps at least one other guard. */
export function spareGuard(c: CompanyState, n: number, gate: BossGate): { uid: string; name: string; from: BossGate; left: number } | null {
  const d = dungeonOf(c, n);
  const power = (uid: string) => { const m = c.monsters.find(x => x.uid === uid); return m ? monsterPower(c, m) : 0; };
  let best: { uid: string; from: BossGate; left: number; p: number } | null = null;
  for (const g of ['final', 'mid', 'mini'] as const) {
    if (g === gate || d.bosses[g].length < 2) continue;
    for (const uid of d.bosses[g]) { const p = power(uid); if (!best || p < best.p) best = { uid, from: g, left: d.bosses[g].length - 1, p }; }
  }
  if (!best) return null;
  const m = c.monsters.find(x => x.uid === best!.uid)!;
  return { uid: best.uid, name: m.name ?? monsterText(m.type).name, from: best.from, left: best.left };
}

/** Free rows that make the dungeon stronger (the engine's free blockers): a Risky pick never outranks these. */
const FREE_FIX = /^(post-idle|boss-|free-hire|relocate:|defend-|chair:|equip|train-free)/;
/** The free power fixes that may lead a Risky raid (the lead's final rule): equip, Best team, post idle, a free hire. The Chair is a chore. */
const RISKY_FREE = /^(post-idle|boss-|free-hire|relocate:|equip|train-free)/;

/**
 * Defend reads Risky (or Long odds): S2's `bestFix(c, n)` (raid/BestFix.tsx: Get Stronger's top row, then the batch
 * extras), the very fix the raid card, Defend and Dungeons lead with, so the screens cannot drift (I1).
 */
function riskyFix(c: CompanyState): NextStep | null {
  if (c.raid) return null;
  let threat: string | null = null, n = 0;
  try { const base = c.lastOutcome ? { ...c, lastOutcome: null } : c; n = frontierOf(base).n; threat = previewRaid(c, n)?.threat ?? null; } catch { return null; }
  if (threat !== 'risky' && threat !== 'long') return null; // an empty boss room is answered by the boss-room rows
  const fix = bestFix(c, n);
  if (!fix) return null;
  return { id: 'risky:best-fix', text: fix.title, why: 'The next raid reads Risky. This makes it safer.', cost: fix.cost, free: fix.cost === 'Free', go: { apply: true }, apply: fix.apply };
}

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

/** The Branch Office buy that pays back soonest, if within an hour and affordable (levelAllPlan, one buy). */
function branchRow(c: CompanyState, now: number): NextStep | null {
  let b;
  try { b = levelAllPlan(c, 1, now, 1).buys[0]; } catch { return null; }
  if (!b || !Number.isFinite(b.payback)) return null;
  const mins = Math.max(1, Math.round(b.payback * 60));
  const back = mins < 60 ? `${mins} min` : '1 h';
  const where = dname(c, b.n);
  const text = b.kind === 'hire' ? `Hire the ${where} supervisor` : b.kind === 'promote' ? `Promote the ${where} branch` : `Level up the ${where} branch`;
  return { id: `branch:${b.kind}:${b.n}`, text, why: `+${abbreviate(b.gain)} gold an hour. Pays back in ${back}.`, cost: `${abbreviate(b.cost)} gold`,
    detail: `+${abbreviate(b.gain)}/h · pays back in ${back}`, free: false, go: { apply: true }, apply: x => { try { return levelAllPlan(x, 1, Date.now(), 1).after; } catch { return x; } } };
}

/** Q1-006: Defend greyed out ("Staff Crypt Annex first"): one thing only, Defend's own one-tap fix. */
function defendFix(c: CompanyState, now: number): NextStep | null {
  let st;
  try { st = defendState(c); } catch { return null; }
  if (st.mode !== 'blocked' || !st.fix) return null;
  const fix = st.fix, where = dname(c, st.target);
  const why = `Defend waits until ${where} has a guard.`;
  if (fix.kind === 'hire') return { id: 'defend-hire', text: 'Hire a monster', why: `${why} Nobody is free.`, cost: 'Tavern', free: true, go: { tab: 'hire' } };
  return { id: `defend-${fix.kind}`, text: fix.label, why: fix.kind === 'relocate' ? `${why} Strongest to the Dungeon Heart.` : why, cost: 'Free', free: true,
    go: { apply: true }, apply: x => { try { return runFix(x, fix, now); } catch { return x; } } };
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
  let rows: NextStep[] = [];
  try { rows = uxNextSteps(c, now, today, 3); } catch { rows = []; }
  // Lead ruling (H1 h1-010): after a lost raid the engine leads with the best-odds fix (`advice:<kind>`); nothing here
  // is placed over the odds fix then (oddsFixLeads below), and the boss-room override runs only when no loss is waiting.
  const lossWaiting = c.lastOutcome ? !c.lastOutcome.won : (c.lossStreak ?? 0) > 0;
  const swap = rows[0] && !lossWaiting ? bossFix(c, rows[0]) : null;
  if (swap) rows = [swap, ...rows.slice(1).filter(r => r.id !== 'free-hire')]; // the fix replaces the engine's move, never sits beside it
  // S2's nowSteps (Q1-006) may already lead with "Relocate the team from…": then Defend's fix would say the same twice.
  const blocked = rows.some(r => r.id.startsWith('relocate:')) ? null : defendFix(c, now);
  if (blocked) rows = [blocked, ...rows.filter(r => !r.id.startsWith('boss-desk:') && !r.id.startsWith('boss-move:'))]; // one thing only (Q1-006)
  // Tommy's playtest (via I1): when the next raid reads Risky, lead with the single best fix (the engine's Get Stronger
  // pick, the same one the loss screen and S2's HUD offer), unless a free blocker above already fixes the dungeon.
  const risky = blocked ? null : riskyFix(c);
  // The lead's ruling (H1-010): after a loss the engine already leads with the odds fix (`advice:<kind>`, Get Stronger's
  // pick); that row is the best fix, so Risky does not stack a second one on top of it.
  // H1 h1-018: also once the report is filed (`lossStreak` then).
  const oddsFixLeads = lossWaiting && !!rows[0]?.id.startsWith('advice:');
  // The lead's final rule (23:14, agreed with H1): on a Risky raid with no loss waiting, a free power fix leads when one
  // exists (equip, Best team, post idle, a free hire), then Risky's bestFix, then chores (Collect, Briefing, Chair).
  // After a loss the lossFix leads; Collect never leads a Risky or lost state.
  if (risky && !oddsFixLeads) {
    const rest = rows.filter(r => r.id !== risky.id && !r.id.startsWith('advice:'));
    const at = lossWaiting ? -1 : rest.findIndex(r => RISKY_FREE.test(r.id));
    const free = at >= 0 ? rest[at]! : null, others = rest.filter((_, i) => i !== at);
    rows = !free ? [risky, ...rest] : free.text === risky.text ? [free, ...others] : [free, risky, ...others]; // never the same fix twice
  }
  // ...and when the raid is not Risky and no loss waits, a free power fix leads ahead of chores such as Collect.
  else if (!risky && !lossWaiting) { const at = rows.findIndex(r => FREE_FIX.test(r.id)); if (at > 0) rows = [rows[at]!, ...rows.filter((_, i) => i !== at)]; }
  // Tommy's playtest: a Branch Office buy that pays back within an hour ranks right under the leading fix (it is shown
  // as the first "Also worth doing" row), so it is never pushed out of view by the smaller free jobs.
  const branch = branchRow(c, now);
  if (branch) {
    // Under the lead fix, after any free power fixes that follow it (H1 h1-017: free before paid with no loss waiting).
    let at = 1;
    while (!lossWaiting && at < rows.length && (FREE_FIX.test(rows[at]!.id) || rows[at]!.id === 'risky:best-fix')) at++; // Risky's fix stays second
    rows = rows.length ? [...rows.slice(0, at), branch, ...rows.slice(at)] : [branch];
  }
  // Doc 72 §7.3 (E3): the week's event ranks below Ready and the frontier fixes: third, never the answer itself.
  const event = eventRow(c);
  if (event) rows = rows.length >= 2 ? [...rows.slice(0, 2), event, ...rows.slice(2)] : [...rows, event];
  // An Incident Report on the board: its Next raid is the engine's "Win raids", so the report takes that row's place.
  const report = c.lastOutcome ? reportStep(c, c.lastOutcome) : null;
  if (report) rows = rows.filter(r => !r.id.startsWith('raid:'));
  if (ready) {
    const step: NextStep = { id: `ready:${ready.next}`, text: `Ready for Dungeon ${ready.next}`, why: ready.text, cost: 'Free', free: true, go: { dungeon: ready.next! } };
    return { kind: 'ready', step, more: (report ? [report, ...rows] : rows).slice(0, 2), waiting };
  }
  const [step, ...more] = rows;
  if (!step) return report ? { kind: 'report', step: report, more: [], waiting } : { kind: 'caught-up', more: [], waiting };
  // The report ranks below a branch buy that pays back within the hour (Tommy's playtest), else just under the answer.
  const b = more.findIndex(r => r.id.startsWith('branch:'));
  const after = report ? (b >= 0 ? [...more.slice(0, b + 1), report, ...more.slice(b + 1)] : [report, ...more]) : more;
  return { kind: 'step', step, more: after.slice(0, 2), waiting, context: lostContext(c) };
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
function promotionWaiting(c: CompanyState): Waiting | null {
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
