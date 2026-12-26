/**
 * Live events, stream E3b: playing a rotation mini-game on the company (the glue to the events core, E3).
 * - The week's game comes from the calendar's headline (`gameFor`); between events, or in Shred Week (the core's
 *   Shredder), leftover tickets go to the Vending Machine.
 * - One play spends one Raffle Ticket (a Casual Friday free pull spends none), counts toward Today's Job ("Play 3
 *   mini-games"), and pays every grant through the core's `grant`, so gold is priced in R at claim time.
 * - The stream index is the slice's persistent `plays` counter (shared with the Shredder, never reset), so a reload never
 *   re-draws. Per-game state (the Party Floor's place and laps, the free-pull days, Casual Friday's Rain Check) lives
 *   in `liveEvents.games`, optional; `repairGames` is its repair.
 */
import type { CompanyState } from '../../company';
import { dayNumber, flashLive, weekIndex, weekPlan, weekday, weekStart, type LocalClock } from '../calendar';
import { grant, nothingPaid, type Paid, type Payout } from '../track';
import type { LiveEventsState } from '../state';
import { forInstance, isObj, type GameCtx, type GameId, type PrizeGrant } from './contract';
import { canRainCheck, casualFridayLive, flashWindow, repairCasualFriday, startRainCheck as startCfRainCheck, type CasualFridayState } from './casualFriday';
import { GAMES, gameFor, repairGames as repairGameStates, type GamesState } from './index';
import { freePullReady, vending, VENDING_INSTANCE } from './vending';

export interface RotationState extends GamesState { casual_friday?: CasualFridayState }
declare module '../state' {
  interface LiveEventsState {
    /** Stream E3b: the rotation games' own state (optional; absent = never played). */
    games?: RotationState;
  }
}
/** Repair of `liveEvents.games` (the core calls it from `repairLiveEvents`). */
export function repairGames(raw: unknown): RotationState | undefined {
  const base: RotationState = repairGameStates(raw) ?? {};
  const cf = isObj(raw) ? repairCasualFriday(raw.casual_friday) : undefined;
  if (cf) base.casual_friday = cf;
  return Object.keys(base).length ? base : undefined;
}

/** Local hours since the epoch for a clock (the window arithmetic's unit). */
const hourOf = (day: number, hour: number) => day * 24 + hour;
/** Casual Friday's scheduled window this week, if it has one. */
function cfWindow(day: number) {
  const week = weekIndex(day); const f = weekPlan(week).flashes.find((x) => x.id === 'casual_friday');
  return f ? flashWindow(hourOf(weekStart(week), 0), f) : null;
}
/** Is Casual Friday on now (its window, or the player's Rain Check)? The raid hook passes this to `multiplierCost`. */
export function casualFridayOn(c: CompanyState, clock: LocalClock): boolean {
  const day = dayNumber(clock.day); if (day === null || !c.liveEvents) return false;
  const s = c.liveEvents.games?.casual_friday;
  return casualFridayLive(s && s.week === weekIndex(day) ? s : undefined, cfWindow(day), hourOf(day, clock.hour));
}
/** Active flashes now (Fire Drill from the calendar; Casual Friday including a Rain Check). */
export function activeFlashes(c: CompanyState, clock: LocalClock): string[] {
  const day = dayNumber(clock.day); if (day === null) return [];
  const plan = weekPlan(weekIndex(day));
  const out = plan.flashes.filter((f) => f.id === 'fire_drill' && flashLive(f, weekday(day), clock.hour)).map((f) => f.id as string);
  if (casualFridayOn(c, clock)) out.push('casual_friday');
  return out;
}

/** The context a play needs, from the company and the local clock. */
export function gameCtx(c: CompanyState, clock: LocalClock): GameCtx {
  const day = dayNumber(clock.day) ?? 0;
  const ev = c.liveEvents;
  return { companySeed: c.seed, instance: ev?.instance || 'between', localDay: day, flashes: activeFlashes(c, clock), lastDay: weekday(day) === 6 };
}
/** This week's rotation game (the Vending Machine when no rotation headline runs). */
export function currentGame(c: CompanyState): GameId {
  const ev = c.liveEvents; if (!ev?.instance) return 'vending';
  return gameFor(ev.instance.split('@')[0]);
}

const evOf = (c: CompanyState): LiveEventsState => c.liveEvents ?? (() => { throw new Error('Live events have not started.'); })();
const toPayout = (g: PrizeGrant): Payout => ({ ...(g.goldR ? { gold: g.goldR } : {}), ...(g.redTape ? { redTape: g.redTape } : {}), ...(g.stubs ? { stubs: g.stubs } : {}), ...(g.tickets ? { tickets: g.tickets } : {}), ...(g.swag ? { swag: g.swag } : {}) });
function payAll(c: CompanyState, gs: readonly PrizeGrant[]): { company: CompanyState; paid: Paid } {
  let company = c, paid = nothingPaid();
  for (const g of gs) { const r = grant(company, toPayout(g), paid); company = r.company; paid = r.paid; }
  return { company, paid };
}

export interface GameResult<P = unknown> { company: CompanyState; play: P; grants: PrizeGrant[]; paid: Paid }
/**
 * One play of `id`. Spends a Raffle Ticket unless `free` (a Casual Friday Vending pull, refused when none is waiting).
 * Pure: same company and clock, same result.
 */
export function playGame<P = unknown>(c: CompanyState, id: GameId, clock: LocalClock, opts: { free?: boolean } = {}): GameResult<P> {
  const ev = evOf(c), ctx = gameCtx(c, clock), games = ev.games ?? {};
  const free = !!opts.free;
  if (free && (id !== 'vending' || !freePullReady(games.vending, ctx))) throw new Error('No free pull waiting.');
  if (!free && ev.tickets < 1) throw new Error('No Raffle Tickets left. Earn more on the board and the track.');
  const g = GAMES[id];
  const instCtx = id === 'vending' ? { ...ctx, instance: VENDING_INSTANCE } : ctx;
  const prev = forInstance(games[id] as never, instCtx, g.init) as { instance: string; plays: number };
  const s0 = { ...prev, plays: ev.plays };
  const r = id === 'vending' ? vending.pull(s0 as never, ctx, free) : g.play(s0, ctx);
  const nextGames: RotationState = { ...games, [id]: { ...r.s, plays: (prev.plays ?? 0) + 1 } };
  const spent: CompanyState = { ...c, liveEvents: { ...ev, tickets: ev.tickets - (free ? 0 : 1), plays: ev.plays + 1, counts: { ...ev.counts, games: ev.counts.games + 1 }, games: nextGames } };
  const paid = payAll(spent, r.grants);
  return { company: paid.company, play: r.play as P, grants: r.grants, paid: paid.paid };
}

/** Note activity during Casual Friday's window (the core calls it from the tick, like Fire Drill's `played`). */
export function noteCasualFriday(c: CompanyState, clock: LocalClock): CompanyState {
  const ev = c.liveEvents; const day = dayNumber(clock.day); if (!ev || day === null) return c;
  const sched = cfWindow(day); const week = weekIndex(day), h = hourOf(day, clock.hour);
  if (!sched || h < sched.start || h >= sched.end) return c;
  const cur = ev.games?.casual_friday;
  if (cur?.week === week && cur.played) return c;
  return { ...c, liveEvents: { ...ev, games: { ...(ev.games ?? {}), casual_friday: { ...(cur?.week === week ? cur : { week }), played: true } } } };
}
export function casualRainCheckOpen(c: CompanyState, clock: LocalClock): boolean {
  const ev = c.liveEvents; const day = dayNumber(clock.day); if (!ev || day === null) return false;
  const week = weekIndex(day);
  return canRainCheck(ev.games?.casual_friday, week, cfWindow(day), hourOf(day, clock.hour), hourOf(weekStart(week + 1), 0));
}
export function startCasualRainCheck(c: CompanyState, clock: LocalClock): CompanyState {
  if (!casualRainCheckOpen(c, clock)) throw new Error('No Casual Friday Rain Check on file this week.');
  const ev = evOf(c), day = dayNumber(clock.day)!;
  return { ...c, liveEvents: { ...ev, games: { ...(ev.games ?? {}), casual_friday: startCfRainCheck(ev.games?.casual_friday, weekIndex(day), hourOf(day, clock.hour)) } } };
}
/** Hours left of Casual Friday now (for the strip), or null. */
export function casualFridayHoursLeft(c: CompanyState, clock: LocalClock): number | null {
  const day = dayNumber(clock.day); if (day === null || !casualFridayOn(c, clock)) return null;
  const h = hourOf(day, clock.hour), sched = cfWindow(day), rain = c.liveEvents?.games?.casual_friday?.rain;
  const end = Math.max(sched && h < sched.end && h >= sched.start ? sched.end : 0, rain && h < rain.end ? rain.end : 0);
  return Math.max(0, end - h);
}
