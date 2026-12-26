/** Live events · whether the Fire Drill is live (its calendar hour, or a Rain Check hour). Small, so the eager raid layer can read it. */
import { dayNumber, flashLive, weekday, weekIndex, weekPlan, type LocalClock } from './calendar';
import type { LiveEventsState } from './state';

/** The Fire Drill is live now: its calendar hour, or a Rain Check hour running. */
export function drillLive(ev: LiveEventsState, clock: LocalClock, nowMs: number): boolean {
  const day = dayNumber(clock.day); if (day === null) return false;
  const week = weekIndex(day); if (week < 0) return false;
  const flash = weekPlan(week).flashes.find(f => f.id === 'fire_drill');
  if (flash && flashLive(flash, weekday(day), clock.hour)) return true;
  return ev.drill?.week === week && typeof ev.drill.rainUntil === 'number' && nowMs < ev.drill.rainUntil;
}
