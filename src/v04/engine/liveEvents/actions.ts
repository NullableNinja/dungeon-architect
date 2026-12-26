/** Live events · player actions on the slice (the hub, the track and the board's Multiplier chip call these). */
import type { CompanyState } from '../company';
import { dayNumber, flashPast, weekday, weekIndex, weekPlan, type LocalClock } from './calendar';
import { autoPick, expectedBp, hotFaces, isFrontierRaid, multiplierCost, raidStickers } from './hooks';
import { drillLive } from './tick';
import type { AutoMultiplier, LiveEventsState, MultiplierChoice } from './state';

const evOf = (c: CompanyState): LiveEventsState => c.liveEvents ?? (() => { throw new Error('Live events have not started.'); })();
const put = (c: CompanyState, ev: LiveEventsState): CompanyState => ({ ...c, liveEvents: ev });

/** Arm the Multiplier for the next roll (hand play). ×1 disarms. Refused without the Red Tape for it. */
export function setMultiplier(c: CompanyState, m: MultiplierChoice): CompanyState {
  const ev = evOf(c);
  if (m !== 1 && ev.redTape < multiplierCost(m)) throw new Error(`The Multiplier ×${m} needs ${multiplierCost(m)} Red Tape.`);
  return put(c, { ...ev, mult: m });
}
export const setAutoMultiplier = (c: CompanyState, mode: AutoMultiplier): CompanyState => put(c, { ...evOf(c), auto: mode });
/** Auto's roll: arm the Multiplier from the six faces (never the die). A no-op off the frontier or between events. */
export function armAuto(c: CompanyState, clock: LocalClock, nowMs: number): CompanyState {
  const ev = c.liveEvents;
  if (!ev || !ev.instance || !isFrontierRaid(c)) return c;
  const s = raidStickers(c, ev); if (!s) return c;
  const mult = autoPick(ev.auto, expectedBp(hotFaces(c, s, drillLive(ev, clock, nowMs)), ev), ev.redTape);
  return mult === ev.mult ? c : put(c, { ...ev, mult });
}
/** Whether a Rain Check is on offer: this week's Fire Drill has passed and you did not play in it. */
export function rainCheckOpen(ev: LiveEventsState, clock: LocalClock): boolean {
  const day = dayNumber(clock.day); if (day === null) return false;
  const week = weekIndex(day); const flash = weekPlan(week).flashes.find(f => f.id === 'fire_drill');
  return !!flash && ev.drill?.week === week && !ev.drill.played && !ev.drill.rainUsed && flashPast(flash, weekday(day), clock.hour);
}
/** Run your own Fire Drill hour, any time before Sunday midnight. */
export function startRainCheck(c: CompanyState, clock: LocalClock, nowMs: number): CompanyState {
  const ev = evOf(c);
  if (!rainCheckOpen(ev, clock)) throw new Error('No Rain Check on file this week.');
  return put(c, { ...ev, drill: { ...ev.drill!, rainUsed: true, rainUntil: nowMs + 3_600_000 } });
}
export const dismissFinale = (c: CompanyState): CompanyState => { const ev = evOf(c); const { finale: _f, ...rest } = ev; return put(c, rest); };
export const markWelcomed = (c: CompanyState): CompanyState => put(c, { ...evOf(c), welcomed: true });
