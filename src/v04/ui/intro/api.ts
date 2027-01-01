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
import { introAllows, markIntro, skipIntro, type CoachTarget } from '../../engine/intro';
import { markAllSeen } from '../help/seen';

export { introAllows, introTabVisible, introActive, cardDue, type IntroFeature, type IntroTab, type CoachTarget } from '../../engine/intro';

/** Spread on the control a coach mark rings: `<button {...introTarget('roll')}>`. */
export const introTarget = (target: CoachTarget): { 'data-intro': CoachTarget } => ({ 'data-intro': target });
/**
 * Rooms that publish their own coach ids (S2's `data-coach`, src/v04/ui/raid/hooks.tsx RAID_COACH) are matched too, so
 * they need no `introTarget`. Tried in this order after `data-intro`; the first visible match wins.
 */
export const ROOM_COACH_IDS: Partial<Record<CoachTarget, readonly string[]>> = {
  'battle-speed': ['battle.speed'], // S2's battle panel Speed (its own speed, the board keeps its pace)
  roll: ['raid.roll'],
  speed: ['battle.speed', 'raid.speed'],
  auto: ['raid.autopilot'], // the dock's mode chip (also `[data-raid-mode-chip]`); never the battle's Speed button
  'boss-room': ['raid.boss-room', 'raid.alarm'],
  battle: ['battle.teams'],
  'trap-tile': ['raid.trap'],
  fork: ['raid.fork'],
};
/**
 * S5 (the lead, E6's first-run package b): marks on the raid board's own controls. They show only on the board: never
 * while a battle is up (its overlay has a Speed button where the dock's Autopilot chip sits, and the ring latched onto
 * it), and only while the control is the top element at its centre (nothing covers it).
 */
export const BOARD_ONLY_TARGETS: readonly CoachTarget[] = ['auto'];
/** The CSS selectors of a target, in priority order (the layer tries each in turn). */
/** Other `data-intro` names a target still answers to (renamed targets keep their old anchors working). */
export const INTRO_ALIASES: Partial<Record<CoachTarget, readonly CoachTarget[]>> = { 'town-mixer': ['town-tavern'] };
/** Plain CSS for targets a room marks without `data-intro` (S3's Mixer page). */
export const ROOM_SELECTORS: Partial<Record<CoachTarget, readonly string[]>> = {
  'mixer-recruit': ['[data-mixer] #mx-recruit [data-candidate] .v4-buy:not([disabled])', '[data-mixer] #mx-recruit [data-candidate]'], // the Hire button first (tapping only the card hired nobody)
  screen: ['body'], // docs/95: a pop-up that may show on any screen
  fork: ['[data-board] button.fork-option'], // S7's calm raid: the fork is chosen on the board's tiles (no fork bar)
  'card-offer': ['[data-calm-cards] [data-calm-card]'], // S7's calm card row (docs/96); the classic overlay carries introTarget('card-offer')
  'win-banner': ['[data-win-banner]'], // S5's quiet-win banner
  'room-fill': ['.v6-staff-picker .v6-picker-head .v4-secondary:not([disabled])'], // ManageDrawer (no hook of its own)
  'room-save': ['.v6-staff-picker > .v4-primary:not([disabled])'], // a direct child (the "Move X here" button sits in .ux2-move)
  'bring-stars': ['nav.k-gobar .k-gobar-go[data-go^="stars:"]', '[data-bring-stars]'], // H1's GO row runs Bring your stars in place (round-77 check); S3's button on the room sheet
  'refill-d2': ['[data-refill-desks="2"]'], // S3's Refill desks for Dungeon 2
  'go-staff': ['nav.k-gobar .k-gobar-go[data-go="staff:2"]', 'nav.k-gobar .k-gobar-go[data-go="stars:2"]'], // H1's post-clear row (h1-045; stars:2 with flatHires, h1-051)
  'go-hire': ['nav.k-gobar .k-gobar-go[data-go="intro-hire"]'], // GO's walkthrough task (engine/intro/go.ts)
  'go-post': ['nav.k-gobar .k-gobar-go[data-go="intro-post"]'],
  'go-might': ['nav.k-gobar .k-gobar-go[data-go="intro-might"]'],
  'go-defend': ['nav.k-gobar .k-gobar-go[data-go="defend"]'], // GO is Defend: the next raid
  'go-bar': ['nav.k-gobar .k-gobar-go[data-go="expand:blacksmith"]'], // K1's GO bar, only while its top row is H1's Blacksmith expansion (docs/92)
};
export const introSelectors = (target: CoachTarget): string[] =>
  [target, ...(INTRO_ALIASES[target] ?? [])].map(t => `[data-intro="${t}"]`)
    .concat((ROOM_COACH_IDS[target] ?? []).map(id => `[data-coach="${id}"]`), ROOM_SELECTORS[target] ?? []);
/**
 * A mark's selectors for this company. The empty room is found from the save (the board tags every room's tap target
 * `data-post="room:<tile>"`, not whether it is empty): Dungeon 1's first empty minion room. Every other target is fixed.
 */
export function coachSelectors(c: CompanyState, target: CoachTarget): string[] {
  // The Mixer: its Hire button before the card (S3 tags the card `data-intro="mixer-recruit"`; a tap on the card hires nobody).
  if (target === 'mixer-recruit') return [...(ROOM_SELECTORS['mixer-recruit'] ?? []), ...introSelectors(target)];
  if (target !== 'empty-room') return introSelectors(target);
  const d1 = (c.division && c.division !== 'hq' ? c.divisions?.hq ?? [] : c.dungeons).find(d => d.n === 1);
  const tile = d1 ? Object.entries(d1.rooms).find(([, staff]) => staff.length === 0)?.[0] : undefined;
  return tile === undefined ? introSelectors(target) : [...introSelectors(target), `[data-post="room:${tile}"]`];
}
/** All of a target's selectors as one CSS selector list (tests and e2e). */
export const introSelector = (target: CoachTarget) => introSelectors(target).join(', ');

/** For S2's `setRaidChromeHidden`: the dock chips the walkthrough hides now (Speed until b1b, Autopilot until b6). */
export const introRaidChrome = (c: CompanyState): { autopilot: boolean; speed: boolean } =>
  ({ autopilot: !introAllows(c, 'auto_roll'), speed: !introAllows(c, 'speed_2x') });

type Update = (fn: (c: CompanyState) => CompanyState) => void;
let update: Update | null = null;
/** The layer binds the app's `act` here, so a room can report a moment without being handed `act`. */
export function bindIntro(fn: Update | null): void { update = fn; }
/** Record a coach mark or beat card as shown (idempotent; ignored when the walkthrough is not running). */
export function introMark(id: string): void { update?.(c => markIntro(c, id)); }
/**
 * The lead's ruling (DEMO-2 #5): "I've played before · Skip tour" silences every onboarding tip. The skip also marks
 * W4's first-Home Spotlight (`guide/Cues` FIRST_HOME_MARK) and the older guided-raid coach and its offer as seen.
 */
export const SKIP_SILENCES = ['spot:first-home', 'orientation', 'orientation-offer'] as const;
/** Skip the tour, plus every older onboarding tip (`SKIP_SILENCES`). */
export const skipTour = (c: CompanyState): CompanyState => { const s = skipIntro(c); return s === c ? c : markAllSeen(s, SKIP_SILENCES); };
/** Skip the tour: everything Dungeon 1 would have shown opens now. */
export function introSkip(): void { update?.(skipTour); }
