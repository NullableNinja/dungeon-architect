// v1.0 UX pass 2 (readiness #15, Priya's rule 5 "the game tells you when it's a good time to stop"): a gentle "good place
// to stop" on the statement after a dungeon clear (its supervisor takes over) or once a shift has run 20 minutes. No guilt,
// no timer, nothing lost; Keep playing just hides it. Under Auto-continue it never pauses anything by itself.
// Package C decision 7 (docs/43): Clock out is retired; the cue is a note now (a shift ends after 2 minutes away and the
// welcome-back sheet carries its report). `onClockOut` stays in the props so the statement's call is unchanged.
import { useState } from 'react';
import type { CompanyState } from '../../engine/company';
import { themeText } from '../../engine/content05';
import { dungeonName } from '../../engine/data05';
import { dungeonOf } from '../../engine/dungeon';
import { introAllows } from '../../engine/intro/progress';
import type { RaidOutcome } from '../../engine/raid';

/** A shift this long (minutes) makes the next win a good place to stop. */
export const STOP_AFTER_MIN = 20;
const offered = new Set<string>();

/** Why now is a good place to stop, or null. A clear always qualifies; the 20-minute mark once per shift. */
export function stopReason(c: CompanyState, o: RaidOutcome, shiftStart: number | null, now: number, key: string): string | null {
  if (!introAllows(c, 'good_stop')) return null; // v1.0 E6 (doc 74): during the Dungeon 1 walkthrough the cue waits until b11
  if (!o.won || o.abandoned) return null;
  if (o.cleared && c.dungeons.some(d => d.n === o.dungeon)) {
    const d = dungeonOf(c, o.dungeon);
    return `${dungeonName(d.n, themeText(d.theme).name)} is cleared. The result is filed.`;
  }
  if (shiftStart === null) return null;
  const min = Math.floor((now - shiftStart) / 60_000);
  const shiftKey = `${c.seed}:${shiftStart}`;
  if (min < STOP_AFTER_MIN || (offered.has(shiftKey) && !offered.has(key))) return null;
  offered.add(shiftKey); offered.add(key);
  return `${min} minutes on the clock. Your progress is saved.`;
}
/** Tests: forget what was offered. */
export function resetStopCues(): void { offered.clear(); }

/** The card (playing by hand) or the line beside the countdown (Auto-continue: `compact`). */
export function StopCue({ reason, compact = false, supervisors = false }: { reason: string; /** retired with Clock out; ignored */ onClockOut?: () => void; compact?: boolean; /** a supervisor earns while away */ supervisors?: boolean }) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  if (compact) return <p className="ux2-stop ux2-stop-compact" data-stop-cue="auto"><b>Good place to stop.</b> {reason}</p>;
  return <section className="ux2-stop" data-stop-cue="hand" aria-label="A good place to stop">
    <p><b>A good place to stop.</b> {reason} {supervisors ? 'Supervisors earn some gold while you’re away. Your progress stays filed.' : 'Your progress stays filed while you’re away.'}</p>
    <div className="ux2-stop-actions">
      <button type="button" className="v4-secondary" onClick={() => setHidden(true)}>Keep playing</button>
    </div>
  </section>;
}
