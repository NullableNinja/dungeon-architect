// v1.0 E6 (docs/74): the coach-mark API for room code. Rooms never draw walkthrough UI themselves; they do three things:
//
//   1. Put `{...introTarget('roll')}` on the real control a coach mark points at (the targets are `COACH_TARGETS`).
//   2. Ask `introAllows(company, 'auto_roll')` before drawing something the walkthrough hides (`INTRO_OPENS`), and
//      `introTabVisible(company, 'hq')` for the bar. Both are true for every company not in the walkthrough.
//   3. Optionally tell the walkthrough about a moment it cannot see in the save: `introMark('b2.results')`.
//
// The one `<IntroLayer>` the app mounts draws the coach marks, the premise card, the story memo and Skip tour.
// Presentation only: nothing here changes a rule; state lives in the company's `intro` slice.
import type { CompanyState } from '../../engine/company';
import { markIntro, skipIntro, type CoachTarget } from '../../engine/intro';

export { introAllows, introTabVisible, introActive, cardDue, type IntroFeature, type IntroTab, type CoachTarget } from '../../engine/intro';

/** Spread on the control a coach mark rings: `<button {...introTarget('roll')}>`. */
export const introTarget = (target: CoachTarget): { 'data-intro': CoachTarget } => ({ 'data-intro': target });
/** The CSS selector of a target (the layer uses it; tests and e2e may too). */
export const introSelector = (target: CoachTarget) => `[data-intro="${target}"]`;

type Update = (fn: (c: CompanyState) => CompanyState) => void;
let update: Update | null = null;
/** The layer binds the app's `act` here, so a room can report a moment without being handed `act`. */
export function bindIntro(fn: Update | null): void { update = fn; }
/** Record a coach mark or beat card as shown (idempotent; ignored when the walkthrough is not running). */
export function introMark(id: string): void { update?.(c => markIntro(c, id)); }
/** Skip the tour: everything Dungeon 1 would have shown opens now. */
export function introSkip(): void { update?.(skipIntro); }
