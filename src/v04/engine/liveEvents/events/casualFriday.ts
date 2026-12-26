/**
 * Casual Friday (doc 72 §4.6), a 48-hour flash on alternate weekends (Friday 18:00 to Sunday 18:00 local, even weeks;
 * the calendar is the events core's `weekPlan`). "Dress code suspended. So is the Red Tape.": the Multiplier ×5 costs
 * 2 Red Tape instead of 4, and the Break Room Vending Machine gives one free pull a day. Rain Check as Fire Drill: if
 * you did not play in it, run your own 48 hours, started any time before Sunday midnight. A flash is never missed.
 */
import { isObj, nat } from './contract';

export const CASUAL_FRIDAY = { id: 'casual_friday', hours: 48, x5Cost: 2, freePullsPerDay: 1 } as const;
/** The live Multiplier price (doc 72 §3): ×2 costs 1, ×5 costs 4; Casual Friday halves ×5. */
export const MULTIPLIER_COST = { 2: 1, 5: 4 } as const;
export const casualFridayOn = (flashes: readonly string[]) => flashes.includes(CASUAL_FRIDAY.id);
export function multiplierCost(mult: 1 | 2 | 5, flashes: readonly string[]): number {
  if (mult === 1) return 0;
  return mult === 5 && casualFridayOn(flashes) ? CASUAL_FRIDAY.x5Cost : MULTIPLIER_COST[mult];
}

/** A flash window in local hours since 1970-01-01 00:00 local (the core converts the clock). */
export interface FlashWindow { start: number; end: number }
/** The week's scheduled window, from the calendar's flash entry (day 0 = Monday of week `weekStartHour`). */
export const flashWindow = (weekStartHour: number, f: { day: number; hour: number; hours: number }): FlashWindow =>
  ({ start: weekStartHour + f.day * 24 + f.hour, end: weekStartHour + f.day * 24 + f.hour + f.hours });

export interface CasualFridayState {
  /** The week (calendar index) this state belongs to. */
  week: number;
  /** The player did something during the scheduled window. */
  played?: true;
  /** A Rain Check the player started (its own window). */
  rain?: FlashWindow;
}
/** Is Casual Friday on at local hour `h`: in the scheduled window, or in the player's Rain Check. */
export const casualFridayLive = (s: CasualFridayState | undefined, sched: FlashWindow | null, h: number) =>
  (!!sched && h >= sched.start && h < sched.end) || (!!s?.rain && h >= s.rain.start && h < s.rain.end);
/** Note activity during the scheduled window (any raid or play). */
export function noteCasualFridayPlay(s: CasualFridayState | undefined, week: number, sched: FlashWindow | null, h: number): CasualFridayState {
  const cur = s && s.week === week ? s : { week };
  return sched && h >= sched.start && h < sched.end ? { ...cur, played: true } : cur;
}
/** A Rain Check can start once, after the window closed unplayed, before the week ends (Monday 00:00). */
export function canRainCheck(s: CasualFridayState | undefined, week: number, sched: FlashWindow | null, h: number, weekEndHour: number): boolean {
  if (!sched || h < sched.end || h >= weekEndHour) return false;
  const cur = s && s.week === week ? s : undefined;
  return !cur?.played && !cur?.rain;
}
export function startRainCheck(s: CasualFridayState | undefined, week: number, h: number): CasualFridayState {
  return { ...(s && s.week === week ? s : { week }), rain: { start: h, end: h + CASUAL_FRIDAY.hours } };
}
export function repairCasualFriday(raw: unknown): CasualFridayState | undefined {
  if (!isObj(raw) || !Number.isInteger(raw.week)) return undefined;
  const out: CasualFridayState = { week: raw.week as number };
  if (raw.played === true) out.played = true;
  if (isObj(raw.rain) && Number.isFinite(raw.rain.start) && Number.isFinite(raw.rain.end)) out.rain = { start: nat(raw.rain.start), end: nat(raw.rain.end) };
  return out;
}
