// v1.0 UX pass 2 (readiness #15, Priya's rule 5 "the game tells you when it's a good time to stop"): a gentle "good place
// to stop" on the statement after a dungeon clear (its supervisor takes over) or once a shift has run 20 minutes. No guilt,
// no timer, nothing lost: Clock out ends the shift (the shift report waits for next time) and Keep going just hides it.
// Under Auto-continue it never pauses anything by itself; it adds a Clock out button beside the countdown's Stop.
import { useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { dungeonOf } from '../../engine/dungeon';
import type { RaidOutcome } from '../../engine/raid';

/** A shift this long (minutes) makes the next win a good place to stop. */
export const STOP_AFTER_MIN = 20;
const offered = new Set<string>();

/** Why now is a good place to stop, or null. A clear always qualifies; the 20-minute mark once per shift. */
export function stopReason(c: CompanyState, o: RaidOutcome, shiftStart: number | null, now: number, key: string): string | null {
  if (!o.won || o.abandoned) return null;
  if (o.cleared && c.dungeons.some(d => d.n === o.dungeon)) {
    const d = dungeonOf(c, o.dungeon);
    return `${dungeonName(d.n, themeText(d.theme).name)} is cleared, and its supervisor runs it from here.`;
  }
  if (shiftStart === null) return null;
  const min = Math.floor((now - shiftStart) / 60_000);
  const shiftKey = `${c.seed}:${shiftStart}`;
  if (min < STOP_AFTER_MIN || (offered.has(shiftKey) && !offered.has(key))) return null;
  offered.add(shiftKey); offered.add(key);
  return `That’s a solid ${min}-minute shift.`;
}
/** Tests: forget what was offered. */
export function resetStopCues(): void { offered.clear(); }

/** The card (playing by hand) or the line beside the countdown (Auto-continue: `compact`). */
export function StopCue({ reason, onClockOut, compact = false, supervisors = false }: { reason: string; onClockOut: () => void; compact?: boolean; /** a supervisor earns while away */ supervisors?: boolean }) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  if (compact) return <p className="ux2-stop ux2-stop-compact" data-stop-cue="auto"><b>Good place to stop.</b> {reason}
    <button type="button" className="v4-secondary" data-clock-out onClick={onClockOut}>Clock out</button></p>;
  return <section className="ux2-stop" data-stop-cue="hand" aria-label="A good place to stop">
    <p><b>A good place to stop.</b> {reason} {supervisors ? 'Supervisors keep the shop open for a little while after you leave, and nothing here expires.' : 'Nothing here expires while you’re away.'}</p>
    <div className="ux2-stop-actions">
      <button type="button" className="v4-secondary" onClick={() => setHidden(true)}>Keep going</button>
      <button type="button" className="v4-primary" data-clock-out onClick={onClockOut}>Clock out</button>
    </div>
  </section>;
}
