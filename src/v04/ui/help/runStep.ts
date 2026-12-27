/**
 * v1.0 S6: perform a "What should I do next?" row from anywhere (the Menu), the way the Now cell does on Dungeons
 * (AwayGoals GoalsStrip `run`): a fix happens in place, a link opens its room, and the row's Spotlight (guide/tours.ts)
 * points at the control once the room is up.
 */
import { collectAll } from '../../engine/away';
import type { NextStep } from '../../engine/nextStep';
import type { Act } from '../act';
import { targetOfTab, type NavTarget } from '../rooms';
import { startTour } from '../guide/Spotlight';
import { stepTour } from '../guide/tours';

/** Where a row leads, as a room link (null: the row is done in place). */
export function stepTarget(s: NextStep): NavTarget | null {
  const g = s.go;
  if ('apply' in g || 'collect' in g || 'resume' in g) return null;
  if ('tab' in g) return targetOfTab(g.tab);
  if ('briefing' in g) return { room: 'hq', sheet: 'briefing' };
  return { room: 'dungeons' }; // staffing, a boss room, the Chair, a tile, an office or a dungeon: all on the board
}

/** Do it: apply or collect in place, or go there and start the row's Spotlight. */
export function runStep(s: NextStep, h: { act: Act; go: (t: NavTarget) => void; now?: () => number }): void {
  const g = s.go;
  if ('apply' in g) { if (s.apply) h.act(s.apply, 'coin'); return; }
  if ('resume' in g) { resumeRaid(); return; } // H1 h1-021: back into the raid, as Defend's Resume
  if ('collect' in g) { const at = (h.now ?? Date.now)(); h.act(c => collectAll(c, at), 'coin'); return; }
  const t = stepTarget(s);
  if (t) h.go(t);
  const tour = stepTour(s);
  if (tour.length) startTour({ id: `step:${s.id}`, steps: tour });
}

/**
 * H1 (h1-021): "Resume the raid" rows go straight back into the raid, as the bar's Defend · Resume does. The app
 * registers its Defend handler once (V04App), so the Now card and the Menu need no extra props.
 */
let resumeHandler: (() => void) | null = null;
export function setResumeHandler(fn: (() => void) | null): void { resumeHandler = fn; }
export function resumeRaid(): void { resumeHandler?.(); }
