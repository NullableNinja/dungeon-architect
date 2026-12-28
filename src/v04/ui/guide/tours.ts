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
    { target: '.v5-tile-corridor.manageable', line: 'Tap an empty corridor to build a trap. Land a hit before the party reaches your bosses.' },
  ],
  treasury: [
    { target: '[aria-label^="Open Supply Crate"]', line: 'Open a Supply Crate with gold. Rare Chests cost gems.' },
  ],
  forge: [
    { target: '.g6-btn.primary.compact', line: 'Spend bones to upgrade gear. Start with the crew taking the hits.' },
  ],
  incidents: [ // v1.0 integration: battle controls (docs/40) arrived after the tours were written
    { target: '.k-gobar-go', line: 'Watch for an Incident card. It gives you a turn to plan your response.' }, // K1: GO is Defend (the tab bar's Defend is gone)
  ],
  stances: [
    { target: '.v5-tile-minion_room.manageable', line: 'Tap a staffed room to set its battle stance. Hold the line, go all-out, or protect the boss.' },
  ],
  red_tape: [
    { target: '.v6-play', line: 'Check the raid header for Red Tape. Each token nudges a roll by one tile.' },
  ],
  daily_briefing: [
    { target: '[data-goal="briefing"]', line: 'Open the Daily Briefing. Three jobs come with gems.' },
  ],
  temp_agency: [
    { target: '.v61-temps-chip', line: 'Temps fill empty desks at 70% strength for a salary each raid. Post idle crew first.' },
  ],
  strategy_board: [
    { target: '[data-spot="strategy-board"]', line: 'Spend souls on permanent upgrades. Each purchase raises the price of the rest.' },
  ],
  contracts: [
    { target: '[data-contract] .v4-buy', line: 'Spend gems to sign a Legendary. You get a type new to your crew within 3 contracts.' },
  ],
  room_levels: [
    { target: '.v5-tile-minion_room.manageable', line: 'Tap a staffed room to upgrade it. Each level makes the crew posted there stronger.' },
  ],
  remodel: [
    { target: '[data-remodel-open]', line: 'Open Remodel between raids to change the layout. Spending starts when you confirm.' },
    { target: '[data-design]', line: 'Try a designed plan to rearrange your tiles for free. Review the draft before signing.' },
    // v1.0 B7 (docs/43 C6): Renovate lives under Plans.
    { target: '[data-remodel-more]', line: 'Plans holds Renovate: rebuild this dungeon on any floor plan shape you have unlocked.' },
  ],
  directors: [
    { target: '[data-spot="directors"]', line: 'Seat a Lord in a dungeon’s Chair. They defend its final gate.' },
  ],
  merging: [
    { target: '[data-crew-actions]', line: 'Three of a kind merge into one rarer employee. Crew actions › Review mergers does every trio.' },
  ],
  buyout: [
    { target: '[data-spot="buyout"]', line: 'A buyout pays shares that give lasting bonuses. Clearing deeper improves the terms.' },
    // v1.0 B7 (docs/43 C6): the Silent Partners screen behind the row.
    { target: '[data-spot="buyout"]', line: 'Silent Partners shows the shares you hold, today\u2019s offer and when waiting pays more.' },
  ],
  careers: [
    { target: '[data-monster-tile]', line: 'Open the file of a level 10 or higher employee to choose a free career path.' },
  ],
  divisions: [
    { target: '.v7b-switcher', line: 'Switch divisions between raids. Each division has its own boards.' },
  ],
  item_audits: [
    { target: '.g6-cell', line: 'Choose Internal audit on an item. Clear floors inside it for permanent mastery.' },
  ],
  case_files: [
    { target: '[data-spot="case-files"]', line: 'Heroes you down go on file. Complete a page to earn gems and a Rare Chest.' },
  ],
  // v1.0 R-061 (docs/50): the envelope on the HQ desk.
  board_meetings: [
    { target: '[data-spot="board-meeting"]', line: 'Open the Board’s envelope and pick a directive for your next 3 raids.' },
    { target: '[data-spot="board-meeting"]', line: 'Envelopes arrive twice a day. The desk holds 2, and neither expires.' },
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
    { target: '[data-branch-offices]', line: 'Branch Offices: every supervisor on one desk. Level up best buys the best value first.' }, // S5: a Head Office section (six buildings)
  ],
  staffing_board: [
    { target: '[data-staffing-chip]', line: 'Your Staffing plan: every idle monster and every empty desk.' },
    { target: '[data-arrange-open]', line: 'Arrange posts: drag a monster onto a post, swap guards or bench them. Undo puts it back.' },
  ],
  town: [
    // S7 (docs/93, the compact Town live): the Dungeons tab in the line, or its card in the old six-card Town
    { target: '[data-hub-tab="dungeons"], [data-hub="dungeons"]', line: 'Six buildings, one job each. Pick one to see its card; its button does the job here. Raids start at Dungeons.' },
    { target: '.tw-district', line: 'The Directory lists the six buildings and everything inside each one.' },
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
  { target: bossRoomTarget(gate), line: again ? 'Tap a boss room to post a guard. Parties walk past unstaffed rooms.'
    : idle ? 'Parties pass an empty boss room. Tap this one to post a guard.' : 'Parties pass an empty boss room. Tap it and move a guard in with one tap.' },
];

/** The Spotlight a next-step row runs once its Go has opened the right screen (empty: the Go itself is the landing). */
export function stepTour(step: NextStep): SpotStep[] {
  const go = step.go;
  if ('staffing' in go) return [
    { target: '[data-staffing-chip]', line: 'Open the Staffing plan to see idle monsters and open desks.' },
    { target: '[data-fill-all]', line: 'Tap Fill all to post your strongest idle monsters at the most important desks.' },
  ];
  if ('boss' in go) return [{ target: bossRoomTarget(go.boss), line: 'Staff this boss room. You can move a posted guard here if nobody is idle.' }];
  if ('chair' in go) return [{ target: '.v7-chair[data-empty="true"] .v7d-btn', line: 'Seat a Lord in the Chair. Their aura covers every battle in this dungeon.' }];
  if ('tab' in go && go.tab === 'company' && step.id === 'promote') return [{ target: '.v4-rank-card .v4-primary', line: 'Your training and review are complete. File the promotion.' }];
  if ('tab' in go && go.tab === 'company' && step.id.startsWith('train-free')) return [{ target: '.v4-attr-list .v4-buy', line: 'Train an attribute. Its first level is free at each rank.' }];
  if ('tab' in go && go.tab === 'hire') return [{ target: '.v4-candidate .v4-buy', line: 'Pick a candidate at the Monster Mixer. Your first 5 hires are free.' }];
  return [];
}
