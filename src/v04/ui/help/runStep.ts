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
  if ('apply' in g || 'collect' in g || 'resume' in g || 'defend' in g) return null;
  if ('place' in g) return { room: g.place }; // H1 h1-025: "File the report" opens the Tavern
  if ('tab' in g) return targetOfTab(g.tab);
  if ('briefing' in g) return { room: 'hq', sheet: 'briefing' };
  return { room: 'dungeons' }; // staffing, a boss room, the Chair, a tile, an office or a dungeon: all on the board
}

/** Do it: apply or collect in place, or go there and start the row's Spotlight. */
export function runStep(s: NextStep, h: { act: Act; go: (t: NavTarget) => void; now?: () => number }): void {
  const g = s.go;
  if ('apply' in g) { if (s.apply) h.act(s.apply, 'coin'); return; }
  if ('resume' in g) { resumeRaid(); return; } // H1 h1-021: back into the raid, as Defend's Resume
  if ('defend' in g) { startDefend(); return; } // H1 h1-022: the next raid, as the bar's Defend
  if ('collect' in g) { const at = (h.now ?? Date.now)(); h.act(c => collectAll(c, at), 'coin'); return; }
  const t = stepTarget(s);
  if (t) h.go(t);
  const tour = stepTour(s);
  if (tour.length) startTour({ id: `step:${s.id}`, steps: tour });
}

/**
 * H1 (h1-021, h1-022): "Resume the raid" and nextTask's "Defend …" rows run the bar's Defend tap (it reopens a raid in
 * progress, else starts the next one). The app registers it once (V04App), so the Now card and GO need no extra props.
 */
let defendHandler: (() => void) | null = null;
export function setDefendHandler(fn: (() => void) | null): void { defendHandler = fn; }
export function startDefend(): void { defendHandler?.(); }
export const resumeRaid = startDefend;
/** H1 (h1-025): a row that names a place (the Tavern) from the Now card: the app's own navigation, registered by V04App. */
let navHandler: ((t: NavTarget) => void) | null = null;
export function setNavHandler(fn: ((t: NavTarget) => void) | null): void { navHandler = fn; }
export function navigateTo(t: NavTarget): void { navHandler?.(t); }
