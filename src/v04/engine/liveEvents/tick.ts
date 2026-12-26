/**
 * Live events · the tick the app runs after every action (one call in V04App's `act`). It rolls the calendar over,
 * fills the Red Tape tray, draws Today's Job, guards the clock, and reads the raid: a new landing on the frontier board
 * pays its sticker; a finished raid pays its result. It never touches the raid itself, so with the switch off (or on)
 * every raid plays out exactly as before.
 */
import type { CompanyState } from '../company';
import { dungeonOf } from '../dungeon';
import { featureOn } from '../features';
import { PREVIEW_CALENDAR, dayNumber, flashLive, weekday, weekIndex, weekPlan, type LocalClock } from './calendar';
import { HOOKS, OPEN_AFTER_RAIDS, TRACK, WELCOME_STEPS } from './config';
import { isFrontierRaid, multiplierCost, nearMiss, payLanding, stickersFor, tileValue } from './hooks';
import { addJob } from './job';
import { newLiveEvents, type EventFinale, type LiveEventsState, type MultiplierChoice } from './state';
import { envelopesReached, grant, nothingPaid, stepsReached } from './track';
import { casualOn, eventsHidden, runTickHooks } from './plugins';
import { eventRedTape, fillEventTray, spendEventRedTape } from './bank';
import { OVERFLOW_ENVELOPE } from './config';

export const instanceOf = (day: number): string => { const week = weekIndex(day); return week < 0 ? '' : `${weekPlan(week).headline}@${week}`; };
export const instanceWeek = (instance: string): number | null => { const m = /@(-?\d+)$/.exec(instance); return m ? +m[1]! : null; };
/** Whether the events open for this company (switch on, 10 raids played, the calendar started). */
/** The opening gate (D11: 10 raids); 0 in Tommy's preview build (doc 78 §6), so a fresh preview company is not locked out. */
export const openAfterRaids = (preview = PREVIEW_CALENDAR): number => (preview ? 0 : OPEN_AFTER_RAIDS);
export const eventsOpen = (c: CompanyState, day: number | null): boolean => featureOn('liveEvents') && day !== null && c.counters.raids >= openAfterRaids() && weekIndex(day) >= 0;

/** The Fire Drill is live now: its calendar hour, or a Rain Check hour running. */
export function drillLive(ev: LiveEventsState, clock: LocalClock, nowMs: number): boolean {
  const day = dayNumber(clock.day); if (day === null) return false;
  const week = weekIndex(day); if (week < 0) return false;
  const flash = weekPlan(week).flashes.find(f => f.id === 'fire_drill');
  if (flash && flashLive(flash, weekday(day), clock.hour)) return true;
  return ev.drill?.week === week && typeof ev.drill.rainUntil === 'number' && nowMs < ev.drill.rainUntil;
}

/** The finale: unclaimed steps and envelopes are paid at today's R; the summary waits for the hub. */
function finale(c: CompanyState, ev: LiveEventsState): CompanyState {
  let company: CompanyState = { ...c, liveEvents: ev }; let paid = nothingPaid();
  const reached = stepsReached(ev), envs = envelopesReached(ev);
  for (let i = ev.claimed; i < reached; i += 1) ({ company, paid } = grant(company, TRACK[i]!, paid));
  for (let i = ev.envelopes; i < envs; i += 1) ({ company, paid } = grant(company, OVERFLOW_ENVELOPE, paid));
  const f: EventFinale = { instance: ev.instance, steps: reached, paidSteps: reached - ev.claimed, envelopes: envs - ev.envelopes, ...paid };
  return { ...company, liveEvents: { ...company.liveEvents!, finale: f } };
}
function rollover(c: CompanyState, ev: LiveEventsState, day: number): CompanyState {
  const instance = instanceOf(day);
  if (!instance || ev.instance === instance) return { ...c, liveEvents: ev };
  const first = ev.instance === '';
  const closed = first ? { ...c, liveEvents: ev } : finale(c, ev);
  const e = closed.liveEvents!;
  return { ...closed, liveEvents: { ...e, instance, steps: first && weekday(day) > 0 ? WELCOME_STEPS : 30, bp: 0, claimed: 0, envelopes: 0, slips: 0, streak: 0, mult: 1, drill: { week: weekIndex(day), played: false }, hit: undefined } };
}

/** A landing's effect on the slice, and the Red Tape its Multiplier spends (applied to the company by the caller). */
function landing(c: CompanyState, ev: LiveEventsState, drill: boolean, casual = false): { ev: LiveEventsState; spend: number } {
  const r = c.raid!;
  const d = dungeonOf(c, r.dungeon);
  const s = stickersFor(d, ev.instance, r.seed);
  const value = tileValue(s, r.pos, drill);
  const cost = multiplierCost(ev.mult, casual);
  const mult: MultiplierChoice = ev.mult !== 1 && eventRedTape(c) >= cost ? ev.mult : 1;
  const slipped = value === 0 && nearMiss(d, s, r.pos);
  const pay = payLanding(ev, value, mult, slipped);
  const jackpot = value > 0 && r.pos === s.jackpot;
  const stubs = (jackpot ? 1 : 0) + (drill && value > 0 && !jackpot ? 1 : 0);
  const counts = { ...ev.counts, rolls: ev.counts.rolls + 1, stickers: ev.counts.stickers + (value > 0 ? 1 : 0), jackpots: ev.counts.jackpots + (jackpot ? 1 : 0), multipliers: ev.counts.multipliers + (mult > 1 ? 1 : 0) };
  const next: LiveEventsState = { ...ev, bp: ev.bp + pay.bp, streak: pay.streak, slips: pay.slips, mult: 1, stubs: ev.stubs + stubs, counts,
    hit: { move: r.moves ?? 0, tile: r.pos, bp: pay.bp, mult, kind: jackpot ? 'jackpot' : value > 0 ? 'sticker' : slipped ? 'slip' : 'none', streak: pay.streak, slips: pay.slips },
    ...(drill && ev.drill ? { drill: { ...ev.drill, played: true } } : {}) };
  const extra = Math.floor(next.stubs / HOOKS.stubsPerTicket);
  return { ev: extra ? { ...next, stubs: next.stubs - extra * HOOKS.stubsPerTicket, tickets: next.tickets + extra } : next, spend: mult > 1 ? cost : 0 };
}
function raidEnd(before: CompanyState, after: CompanyState, ev: LiveEventsState): LiveEventsState {
  const o = after.lastOutcome; const r = before.raid!;
  if (!o || o.dungeon !== r.dungeon) return { ...ev, streak: 0, mult: 1, cursor: undefined };
  const frontier = isFrontierRaid(before, r);
  const bp = o.abandoned ? 0 : frontier ? (o.won ? HOOKS.bpRepelFrontier : HOOKS.bpEscapeFrontier) : (o.won ? HOOKS.bpRepelElsewhere : HOOKS.bpEscapeElsewhere);
  const clear = frontier && o.cleared ? HOOKS.bpFirstClear : 0;
  return { ...ev, bp: ev.bp + bp + clear, streak: 0, mult: 1, cursor: undefined, counts: { ...ev.counts, repels: ev.counts.repels + (frontier && o.won ? 1 : 0) } };
}

/**
 * Run after every action: `before` is the state the action started from, `after` its result. Fail-safe: events must never
 * break the game (the preview build runs with every switch on), so any error leaves the action's result untouched.
 */
export function liveEventsTick(before: CompanyState, after: CompanyState, clock: LocalClock, nowMs: number): CompanyState {
  try { return tick(before, after, clock, nowMs); } catch { return after; }
}
function tick(before: CompanyState, after: CompanyState, clock: LocalClock, nowMs: number): CompanyState {
  const day = dayNumber(clock.day);
  if (day === null || !featureOn('liveEvents') || eventsHidden(after)) return after; // Q1-021: paused while the walkthrough runs
  let ev = after.liveEvents;
  if (!ev) { if (!eventsOpen(after, day)) return after; ev = newLiveEvents(day); }
  const r = after.raid;
  const cursor = r && r.stage !== 'fork' ? { seed: r.seed, moves: r.moves ?? 0 } : ev.cursor;
  const moved = !!r && r.stage !== 'fork' && (ev.cursor?.seed === r.seed ? (r.moves ?? 0) > ev.cursor.moves : (r.moves ?? 0) > 0);
  // The clock guard: a day before the furthest one seen freezes events (no grants, none lost) until the date catches up.
  if (day < ev.maxLocalDay) return { ...after, liveEvents: { ...ev, cursor } };
  let c: CompanyState = rollover({ ...after, liveEvents: { ...ev, maxLocalDay: day } }, { ...ev, maxLocalDay: day }, day);
  ev = c.liveEvents!;
  if (!ev.instance) return c;
  let fill = 0;
  if (ev.trayDay < day) { fill = HOOKS.redTapePerDay * (day - Math.max(ev.trayDay, day - 3)); ev = { ...ev, trayDay: day }; }
  if (ev.jobDay < day) ev = addJob(c, ev, day);
  // The daily fill first (through bank.ts, E9's interface), so a landing sees today's Red Tape.
  c = fillEventTray({ ...c, liveEvents: ev }, fill, HOOKS.redTapeCap); ev = c.liveEvents!;
  let spend = 0;
  if (moved && isFrontierRaid(c, r)) ({ ev, spend } = landing(c, ev, drillLive(ev, clock, nowMs), casualOn(c, clock)));
  ev = { ...ev, cursor };
  if (before.raid && !after.raid) ev = raidEnd(before, after, ev);
  let out: CompanyState = { ...c, liveEvents: ev };
  if (spend) out = spendEventRedTape(out, spend) ?? out; // after `ev` is written back, so a wallet change is kept
  return runTickHooks(out, day, clock, nowMs); // E3b / E3c (plugins.ts)
}

