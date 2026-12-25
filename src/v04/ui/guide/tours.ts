// v1.0 W4 (R-050, JUN-01 §3.2 table): the micro-tour behind each department memo's "Show me", and the Spotlight behind
// each next-step row. Every step names a real control on the screen "Show me" lands on. Copy is the lead developer's
// placeholder in the company voice (≤ 110 characters a line) for the narrative owner to replace.
import type { FeatureId } from '../../engine/unlocks';
import type { BossGate } from '../../engine/types';
import type { NextStep } from '../../engine/nextStep';
import type { SpotStep } from './Spotlight';

/** The floor plan's button for a boss room (FloorPlan.tsx marks it data-boss-room; its name ends "Staff the Mini-boss room"). */
export const bossRoomTarget = (gate: BossGate) => `[data-boss-room="${gate}"]`;

/** One tour per tiered department: what "Show me" points at, in order. */
export const DEPARTMENT_TOURS: Record<Exclude<FeatureId, 'hire' | 'stations' | 'raids' | 'auto_equip' | 'supervisor'>, SpotStep[]> = {
  traps: [
    { target: '.v5-tile-corridor.manageable', line: 'Empty corridor: tap it to build a trap here. Every hit softens a party before your bosses.' },
  ],
  treasury: [
    { target: '[aria-label^="Open Supply Crate"]', line: 'Gold buys chests of gear here. Rare chests need gems.' },
  ],
  forge: [
    { target: '.g6-btn.primary.compact', line: 'Bones upgrade the gear your crew wears. Front line first: they take the hits.' },
  ],
  incidents: [ // v1.0 integration: battle controls (docs/40) arrived after the tours were written
    { target: '.v10-defend', line: 'Battles now throw Workplace Incidents. A card warns you a turn ahead, so watch for it.' },
  ],
  stances: [
    { target: '.v5-tile-minion_room.manageable', line: 'Tap a staffed room: its Battle stance row sets how that crew fights: hold the line, all-out, protect the boss.' },
  ],
  red_tape: [
    { target: '.v6-play', line: 'Next raid, watch the ribbon in the raid header: each Red Tape token bends one roll by a tile.' },
  ],
  daily_briefing: [
    { target: '[data-goal="briefing"]', line: 'Three small jobs a day, each with gems. Tap to see today’s.' },
  ],
  temp_agency: [
    { target: '.v61-temps-chip', line: 'Temps fill empty desks at 70% strength for a salary each raid. Post idle monsters first.' },
  ],
  strategy_board: [
    { target: '[data-spot="strategy-board"]', line: 'Souls buy permanent upgrades here. Each one raises the price of the rest, so pick an order.' },
  ],
  contracts: [
    { target: '[data-contract] .v4-buy', line: 'Gems sign a Legendary monster. A type you don’t have is guaranteed within 3.' },
  ],
  room_levels: [
    { target: '.v5-tile-minion_room.manageable', line: 'Tap a staffed room to level it: monsters posted there fight harder every level.' },
  ],
  remodel: [
    { target: '[data-remodel-open]', line: 'Redesign this dungeon between raids. Nothing is spent until you confirm.' },
    { target: '[data-design]', line: 'A designed plan rearranges your own tiles for free. Try one, then Review.' },
    // v1.0 B7 (docs/43 C6): Renovate lives under Plans.
    { target: '[data-remodel-more]', line: 'Plans holds Renovate: rebuild this dungeon on any floor plan shape you have unlocked.' },
  ],
  directors: [
    { target: '[data-spot="directors"]', line: 'A Lord joined your board. Seat one in a dungeon’s Chair: it fights your final boss.' },
  ],
  merging: [
    { target: '[data-crew-actions]', line: 'Three of a kind merge into one rarer employee. Crew actions › Review mergers does every trio.' },
  ],
  buyout: [
    { target: '[data-spot="buyout"]', line: 'Sell for shares: a bonus to everything, for good. No rush: deeper clears pay more.' },
    // v1.0 B7 (docs/43 C6): the Silent Partners screen behind the row.
    { target: '[data-spot="buyout"]', line: 'Silent Partners shows the shares you hold, today\u2019s offer and when waiting pays more.' },
  ],
  careers: [
    { target: '[data-monster-tile]', line: 'Open a veteran’s file (level 10 or more) to pick a free career path.' },
  ],
  divisions: [
    { target: '.v7b-switcher', line: 'New divisions with their own boards. Switch between them here between raids.' },
  ],
  item_audits: [
    { target: '.g6-cell', line: 'Open an item and choose Internal audit: fight floors inside it for mastery that never resets.' },
  ],
  case_files: [
    { target: '[data-spot="case-files"]', line: 'Every hero you down is on file. Finish a page for gems and a Rare Chest.' },
  ],
  // v1.0 R-061 (docs/50): the envelope on the HQ desk.
  board_meetings: [
    { target: '[data-spot="board-meeting"]', line: 'A sealed envelope from the Board. Break the seal and pick one directive for your next 3 raids.' },
    { target: '[data-spot="board-meeting"]', line: 'Another comes twice a day. They never expire: two wait on the desk until you open one.' },
  ],
  // v1 (docs/54): Competitor Analysis, the department row on HQ › Company.
  site_visits: [
    { target: '[data-spot="site-visits"]', line: 'Competitor Analysis: send a hero from your Case Files on a 30-day Site Visit and watch their rolls.' },
    { target: '[data-spot="site-visits"]', line: 'Visits are free and unlimited. A Travel Voucher (one every 8 h) adds chests and intel to the report.' },
  ],
  // v1.0 B7 (docs/43 C6): systems that were always there but never explained. Draft lines for the narrative owner.
  board_shapes: [
    { target: '.v5-board-viewport', line: 'This floor plan has its own shape. On a road the Heart waits at the end; on a loop the alarm calls it.' },
  ],
  branch_offices: [
    { target: '[data-spot="branch-offices"]', line: 'Branch Offices: every supervisor on one desk. Level all buys the best value first.' },
  ],
  staffing_board: [
    { target: '[data-staffing-chip]', line: 'Your Staffing plan: every idle monster and every empty desk.' },
    { target: '[data-arrange-open]', line: 'Arrange posts: drag a monster onto a post, swap guards or bench them. Undo puts it back.' },
  ],
  town: [
    { target: '[data-b="elevator"]', line: 'Every building is a department. Tap one to go in; the Elevator goes down to the dungeons.' },
    { target: '.tw-district', line: 'The directory lists every building by district. Red tags are free; ink tags are waiting.' },
  ],
};

/**
 * v1.0 B7 (docs/43 C6): tours for Package A's departments, written ahead of the feature. They are used once Package A adds
 * the FeatureId of the same name (move the entry into DEPARTMENT_TOURS then) and puts the `data-spot` on its control.
 */
export const PENDING_TOURS: Readonly<Record<'stars' | 'hostile_takeover' | 'overtime', SpotStep[]>> = {
  stars: [{ target: '[data-spot="star-track"]', line: 'Every party can earn up to 3 stars. Enough stars file a performance review for this dungeon.' }],
  hostile_takeover: [{ target: '[data-spot="projects"]', line: 'Special Projects: a Hostile Takeover banks every HP you knock off. You cannot lose it.' }],
  overtime: [{ target: '[data-spot="projects"]', line: 'Overtime: floor after floor, a little harder each time. Clock out whenever you like and keep it all.' }],
};
/** The tour for a department ("Show me" on its memo row); empty for core departments. */
export const departmentTour = (id: FeatureId): SpotStep[] => (DEPARTMENT_TOURS as Partial<Record<FeatureId, SpotStep[]>>)[id] ?? (PENDING_TOURS as Partial<Record<string, SpotStep[]>>)[id] ?? [];

/** The first Home of a new company: the empty boss room (R-007 a, JUN-04). */
export const FIRST_HOME_TOUR = (gate: BossGate, again = false, idle = true): SpotStep[] => [
  // v1.0 polish (R-057): replayed from Tips & memos, the room may be staffed by now, so the line says what it is for.
  // v1.0 UX pass 2 (readiness #7): with nobody idle the line says what the drawer really offers (a one-tap move).
  { target: bossRoomTarget(gate), line: again ? 'Boss rooms: tap one to post staff. An empty one lets parties walk straight past it.'
    : idle ? 'Empty boss room: parties walk straight past it. Tap it to post someone.' : 'Empty boss room: parties walk straight past it. Tap it, then move a guard in with one tap.' },
];

/** The Spotlight a next-step row runs once its Go has opened the right screen (empty: the Go itself is the landing). */
export function stepTour(step: NextStep): SpotStep[] {
  const go = step.go;
  if ('staffing' in go) return [
    { target: '[data-staffing-chip]', line: 'Your Staffing plan: every idle monster and every empty desk.' },
    { target: '[data-fill-all]', line: 'Posts your strongest idle monsters at the most important desks, in one tap.' },
  ];
  if ('boss' in go) return [{ target: bossRoomTarget(go.boss), line: 'Empty boss room: tap it, then post a monster (one tap moves a guard in if nobody is idle).' }];
  if ('chair' in go) return [{ target: '.v7-chair[data-empty="true"] .v7d-btn', line: 'Seat a Lord here: their aura covers every battle in this dungeon.' }];
  if ('tab' in go && go.tab === 'company' && step.id === 'promote') return [{ target: '.v4-rank-card .v4-primary', line: 'Every attribute is trained and your review is passed. File it.' }];
  if ('tab' in go && go.tab === 'company' && step.id.startsWith('train-free')) return [{ target: '.v4-attr-list .v4-buy', line: 'The first level of every attribute is free each rank. Tap to train.' }];
  if ('tab' in go && go.tab === 'hire') return [{ target: '.v4-candidate .v4-buy', line: 'Your first 5 hires are free. Pick anyone who looks employable.' }];
  return [];
}
