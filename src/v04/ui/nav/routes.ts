/**
 * The route table: every place a player can go, with its path from Town today and in the approved structure
 * (navigation case study, approved by Tommy 2026-12-26: Town (0) → a building's page (1) → one detail (2), nothing
 * deeper; Town one tap from anywhere; one name per feature; every Town card carries its one-tap action).
 *
 * One source: tests/nav-depth.test.ts enforces the rules on it and ties it to the code (every Town place, HQ directory
 * row, room and A-to-Z entry must map to a row), tests/e2e/nav-depth.e2e.mjs checks the Town rule in the browser, and
 * the A-to-Z and the GO button can read it. Rows follow the 72-feature inventory (docs/qa/v1/nav-inventory-2026-12-26.md
 * §3, `inv`), whose file:line references say where each path lives.
 *
 * Keeping it true: when your change moves, renames or adds a place, update its row in the same commit. A row that breaks
 * a rule today carries `todo` (who fixes it, in which phase); the test lists it as todo and FAILS if it starts passing,
 * so remove the `todo` in the commit that lands the fix. Owner: Q3 (doc 78 §1.4). No game code reads this yet.
 */

/** The six buildings and the Store (the approved structure), plus the HUD and ☰ menu, the Town itself and the raid. */
export type Building = 'dungeons' | 'mixer' | 'tavern' | 'blacksmith' | 'headoffice' | 'noticeboard' | 'store' | 'hud' | 'town' | 'raid';
/** The inventory's kinds: R room, D drill-in room, S sheet, S2 sheet on a sheet, F full screen, T tab or section inside another screen, I inline, A automatic. */
export type Kind = 'R' | 'D' | 'S' | 'S2' | 'F' | 'T' | 'I' | 'A';

export interface Route {
  id: string;
  /** Inventory row (§3), absent for preview features (not reachable in the live game). */
  inv?: number;
  /** The one name (rule 7). Unique across the table. */
  name: string;
  building: Building;
  kind: Kind;
  /** Taps from Town today, the shortest path (inventory column "Taps"); null when not reachable in the live game. */
  taps: number | null;
  today: string;
  /** Whether the bar (and so Town) can be tapped while this is open (inventory column "Bar / Town while open"). */
  bar: boolean;
  /** Taps in the approved structure (0–2), and that path. */
  target: number;
  plan: string;
  /** The names the code gives this place today (Town signs, HQ rows, room titles, A-to-Z entries). */
  aka?: readonly string[];
  /** Today's place opens the wrong thing (the inventory's audit). Counts as a break. */
  wrong?: string;
  /** Behind a switch that is off in the live game. */
  preview?: boolean;
  /** A building's own page (one of the six, as it lands): a place, but not an inventory feature, so it has no `inv`. */
  hub?: boolean;
  /** Who fixes today's break, in which phase. */
  todo?: string;
}

/** K1's bar (‹ Back · GO · Town) drawn above every sheet and full screen, phase 1. Set true when it lands: every row with `bar: false` must then be updated. */
export const BAR_ABOVE_SHEETS_LANDED = false;
export const BAR_TODO = 'K1 phase 1 (v0.33.1): the bar is drawn above every sheet and full screen';

const P1 = 'phase 1 (v0.33.1)', P2 = 'phase 2';
const MIXER = `S3 + S7 ${P2}: the Crew becomes the Monster Mixer page`;
const BLACKSMITH = `S7 ${P2}: the Blacksmith page (S4, landed) one tap from Town, by its Town card`;
const HEAD_OFFICE = `S5 ${P2}: the HQ drawers become sections of the Head Office page`;

export const ROUTES: readonly Route[] = [
  // ---------- Town, the HUD and the ☰ menu ----------
  { inv: 1, id: 'town', name: 'Town', building: 'town', kind: 'R', taps: 0, today: 'Opens here (a mid-raid save opens the raid)', bar: true, target: 0, plan: 'Opens on Town, always', aka: ['Town', 'Town (home): every building'] },
  { inv: 2, id: 'directory', name: 'Directory', building: 'town', kind: 'S', taps: 1, today: 'Town → Directory', bar: false, target: 1, plan: 'Town → Directory (rows open places directly)' },
  { inv: 10, id: 'wallet', name: 'Wallet', building: 'hud', kind: 'S', taps: 1, today: 'HUD coin +', bar: false, target: 1, plan: 'HUD coin +', aka: ['Wallet: where to earn and spend'] },
  { inv: 11, id: 'menu', name: 'Menu', building: 'hud', kind: 'S', taps: 1, today: 'HUD ☰', bar: false, target: 1, plan: 'HUD ☰' },
  { inv: 12, id: 'whats_next', name: 'What should I do next?', building: 'hud', kind: 'T', taps: 2, today: 'Menu → Go', bar: false, target: 1, plan: 'GO (long-press for the next three)' },
  { inv: 13, id: 'quick_settings', name: 'Quick settings', building: 'hud', kind: 'T', taps: 1, today: 'Menu', bar: false, target: 1, plan: 'Menu' },
  { inv: 45, id: 'handbook', name: 'Employee Handbook', building: 'hud', kind: 'S', taps: 2, today: 'Menu → Handbook', bar: false, target: 1, plan: '? on any page, or Menu → Handbook', aka: ['Employee Handbook'] },
  { inv: 46, id: 'orientation', name: 'Orientation replay', building: 'hud', kind: 'S', taps: 3, today: 'Menu → Handbook → replay', bar: false, target: 2, plan: 'Menu → Handbook → replay', aka: ['Orientation replay'],
    todo: `S6 ${P2}: replay on the Handbook's first screen, or the Menu` },
  { inv: 47, id: 'atoz', name: 'Everything, A to Z', building: 'hud', kind: 'S', taps: 2, today: 'Menu → Everything, A to Z', bar: false, target: 2, plan: 'Menu → A to Z (generated from this table)', aka: ['Everything, A to Z'] },
  { inv: 48, id: 'moved', name: 'Where did it go?', building: 'hud', kind: 'S', taps: 2, today: 'Menu → row (when moves apply)', bar: false, target: 2, plan: 'Menu → row' },
  { inv: 49, id: 'settings', name: 'Settings', building: 'hud', kind: 'S', taps: 2, today: 'Menu → Settings', bar: false, target: 2, plan: 'Menu → Settings', aka: ['Settings', 'Settings (sound, vibration, motion, text)', 'Backups and restore'] },

  // ---------- Dungeons ----------
  { inv: 3, id: 'dungeons', name: 'Dungeons', building: 'dungeons', kind: 'R', taps: 1, today: 'Bar: Dungeons', bar: true, target: 1, plan: 'Town card Dungeons', aka: ['Dungeons'] },
  { inv: 4, id: 'raid', name: 'Raid', building: 'raid', kind: 'F', taps: 1, today: 'Bar: Defend', bar: false, target: 1, plan: 'GO, or the Dungeons card’s Defend', aka: ['Defend (open for raids)', 'Raid in progress'] },
  { inv: 5, id: 'statement', name: 'Raid statement', building: 'raid', kind: 'I', taps: null, today: 'Automatic when a raid ends', bar: true, target: 0, plan: 'Automatic when a raid ends' },
  { inv: 6, id: 'red_tape', name: 'Red Tape', building: 'raid', kind: 'I', taps: 1, today: 'Inside a raid, after the die lands', bar: false, target: 1, plan: 'Inside a raid', aka: ['Red Tape'] },
  { inv: 14, id: 'collect', name: 'Collect supervisor income', building: 'dungeons', kind: 'I', taps: 1, today: 'Town Dungeons card: Collect', bar: true, target: 0, plan: 'Dungeons card action', aka: ['Collect supervisor income'] },
  { inv: 15, id: 'fix_docks', name: 'Fix docks', building: 'dungeons', kind: 'I', taps: 1, today: 'Above the bar', bar: true, target: 1, plan: 'Retired into GO (phase 3)' },
  { inv: 16, id: 'now_cell', name: 'Now card', building: 'dungeons', kind: 'I', taps: 1, today: 'Bar: Dungeons → tap', bar: true, target: 1, plan: 'Reads the GO engine' },
  { inv: 17, id: 'rank_track', name: 'Rank track', building: 'dungeons', kind: 'I', taps: 1, today: 'Bar: Dungeons (first chip under the board)', bar: true, target: 1, plan: 'Dungeons page header' },
  { inv: 50, id: 'portfolio', name: 'Dungeon portfolio', building: 'dungeons', kind: 'S', taps: 2, today: 'Dungeons → tap the dungeon name', bar: false, target: 1, plan: 'Dungeons page', aka: ['Dungeon portfolio (all dungeons)'] },
  { inv: 51, id: 'other_dungeons', name: 'Other dungeons', building: 'dungeons', kind: 'I', taps: 2, today: 'Dungeons → ‹ / ›', bar: true, target: 2, plan: 'Dungeons page ‹ / ›' },
  { inv: 52, id: 'replay', name: 'Replay raid', building: 'dungeons', kind: 'I', taps: 3, today: 'Dungeons → ‹ → Replay chip', bar: true, target: 2, plan: 'Dungeons page → Replay raid',
    todo: `S2 ${P2}: Replay on the Dungeons page` },
  { inv: 53, id: 'manage', name: 'Room and trap upgrades', building: 'dungeons', kind: 'S', taps: 2, today: 'Dungeons → tap a tile', bar: false, target: 2, plan: 'Dungeons → room sheet', aka: ['Room and trap upgrades', 'Boss rooms and staffing'] },
  { inv: 54, id: 'break_room', name: 'Break room', building: 'dungeons', kind: 'I', taps: 2, today: 'Dungeons → Break room pill', bar: true, target: 2, plan: 'Dungeons page' },
  { inv: 55, id: 'projects', name: 'Special Projects', building: 'dungeons', kind: 'S', taps: 2, today: 'Dungeons → Projects chip', bar: false, target: 2, plan: 'Dungeons page chip' },
  { inv: 56, id: 'office', name: 'Office sheet', building: 'dungeons', kind: 'S', taps: null, today: 'Retired (S2, 20261227-claude-v1-s2-024): its tools are chips under the board', bar: false, target: 1, plan: 'Retired into chips on the Dungeons page' },
  { inv: 57, id: 'supervisors', name: 'Supervisors', building: 'dungeons', kind: 'S', taps: 2, today: 'Dungeons → Supervisor chip', bar: false, target: 2, plan: 'Dungeons page chip', aka: ['Supervisors'] },
  { inv: 38, id: 'directors_chair', name: 'Director’s Chair', building: 'dungeons', kind: 'S', taps: 2, today: 'Dungeons → Chair chip', bar: false, target: 2, plan: 'Dungeons page chip' },
  { inv: 62, id: 'divisions', name: 'Divisions', building: 'dungeons', kind: 'S', taps: 2, today: 'Dungeons → Divisions chip', bar: false, target: 1, plan: 'Dungeons page', aka: ['Divisions'] },
  { inv: 63, id: 'market_intel', name: 'Market Intelligence chip', building: 'dungeons', kind: 'I', taps: 1, today: 'Dungeons (chip under the board)', bar: true, target: 2, plan: 'Dungeons page chip' },
  { inv: 64, id: 'remodel', name: 'Remodel', building: 'dungeons', kind: 'F', taps: 2, today: 'Dungeons → Remodel chip', bar: false, target: 2, plan: 'Dungeons page chip', aka: ['Remodel (change a floor plan)'] },
  { inv: 65, id: 'remodel_editor', name: 'Remodel editor', building: 'dungeons', kind: 'F', taps: 3, today: 'Remodel → Edit by hand', bar: false, target: 2, plan: 'Dungeons → Remodel (the editor in place)',
    todo: `S5 ${P2}: Edit by hand inside Remodel, one tap from the Dungeons page` },

  // ---------- Monster Mixer (today the Crew) ----------
  { inv: 7, id: 'mixer', name: 'Monster Mixer', building: 'mixer', kind: 'R', taps: 1, today: 'Bar: Crew', bar: true, target: 1, plan: 'Town card Monster Mixer', aka: ['Monster Mixer (every monster’s file)'] }, // S6 s6-036: the room is titled Monster Mixer
  { inv: 23, id: 'hire', name: 'Hire monsters', building: 'mixer', kind: 'D', taps: 2, today: 'Town → next place → Go in (the Tavern)', bar: true, target: 1, plan: 'Monster Mixer card (Hire · trial shift)', aka: ['Tavern', 'Hiring and the Tavern'],
    todo: `R3 + S7 ${P2}: monster hiring moves to the Monster Mixer; the Tavern becomes the adventurers' place` },
  { inv: 24, id: 'contracts', name: 'Hiring Contracts', building: 'mixer', kind: 'I', taps: 2, today: 'Tavern (bottom)', bar: true, target: 1, plan: 'Monster Mixer page', aka: ['Hiring Contracts'] },
  { inv: 59, id: 'staffing', name: 'Staffing plan', building: 'mixer', kind: 'S', taps: 2, today: 'Bar: Crew → Staffing plan', bar: false, target: 1, plan: 'Monster Mixer page', aka: ['Staffing plan'] },
  { inv: 60, id: 'arrange', name: 'Arrange posts', building: 'mixer', kind: 'S', taps: 3, today: 'Crew → Staffing plan → Arrange posts by drag', bar: false, target: 2, plan: 'Monster Mixer page → Arrange', todo: MIXER },
  { inv: 61, id: 'post_idle', name: 'Post idle', building: 'mixer', kind: 'S', taps: 0, today: 'Town: the Monster Mixer card’s Post idle', bar: false, target: 0, plan: 'Monster Mixer card action' },
  { inv: 58, id: 'trial_shifts', name: 'Trial shifts', building: 'mixer', kind: 'S', taps: 2, today: 'Dungeons → Temp Agency chip (under the board)', bar: false, target: 1, plan: 'Monster Mixer card', aka: ['Temp Agency', 'Temp Agency (temps for one raid)'],
    wrong: 'the Town’s Temp Agency lands on the bare Dungeons board', todo: `S3 ${P2}: temps become trial shifts on the Monster Mixer` },
  { inv: 66, id: 'monster_file', name: 'Monster file', building: 'mixer', kind: 'S', taps: 2, today: 'Crew → monster card', bar: false, target: 2, plan: 'Monster Mixer → monster sheet', aka: ['Personnel files'] },
  { inv: 67, id: 'careers', name: 'Careers', building: 'mixer', kind: 'T', taps: 3, today: 'Crew → monster → Career tab (opens on Gear)', bar: false, target: 2, plan: 'Monster Mixer → monster sheet (opens on Career)', aka: ['Careers'],
    wrong: 'the Town’s Careers lands on the Crew list', todo: `S3 ${P2}: the monster sheet opens on Career; the Town's Careers opens it` },
  { inv: 68, id: 'mergers', name: 'Mergers', building: 'mixer', kind: 'S', taps: 3, today: 'Crew → ⋯ → Review mergers', bar: false, target: 1, plan: 'Monster Mixer page, Mergers section', aka: ['HR', 'Mergers (monsters)'],
    wrong: 'the Town’s HR lands on the Crew list', todo: `S3 ${P2}: Mergers is a section of the Monster Mixer page` },
  { inv: 70, id: 'rename', name: 'Rename a monster', building: 'mixer', kind: 'T', taps: 4, today: 'Crew → monster → Overview → Rename', bar: false, target: 2, plan: 'Monster Mixer → monster sheet → Rename', todo: `S3 ${P2}: Rename on the monster sheet's first tab` },
  { inv: 71, id: 'post_selected', name: 'Post to a dungeon', building: 'mixer', kind: 'S', taps: 4, today: 'Crew → Select → pick → Post to', bar: false, target: 2, plan: 'Monster Mixer → monster sheet → Post', todo: `S3 ${P2}: Post on the monster sheet` },
  { inv: 72, id: 'crew_filter', name: 'Filter and sort', building: 'mixer', kind: 'S', taps: 2, today: 'Crew → Filter / Sort / ⋯', bar: false, target: 2, plan: 'Monster Mixer page → Filter' },

  // ---------- Tavern (adventurers) ----------
  { id: 'tavern', hub: true, name: 'Tavern page', building: 'tavern', kind: 'D', taps: 1, today: 'Town → Tavern', bar: true, target: 1, plan: 'Town card Tavern', aka: ['Tavern (adventurers, Competitor Analysis, Case Files)'] }, // S5's Tavern page (DEMO-1 added the row on merge; the bare name 'Tavern' stays on the hire row until hiring leaves it)
  { inv: 25, id: 'exit_interviews', name: 'Exit Interview vouchers', building: 'tavern', kind: 'I', taps: 2, today: 'Tavern', bar: true, target: 1, plan: 'Tavern page', aka: ['Exit Interview vouchers'] },
  { inv: 39, id: 'case_files', name: 'Case Files', building: 'tavern', kind: 'S', taps: 2, today: 'Bar: HQ → mini Case Files', bar: false, target: 1, plan: 'Tavern page, Case Files section', aka: ['Case Files'] },
  { inv: 41, id: 'competitor', name: 'Competitor Analysis', building: 'tavern', kind: 'F', taps: 2, today: 'Bar: HQ → mini Competitor Analysis (filed under Rivals)', bar: false, target: 1, plan: 'Tavern card (Send / Continue)', aka: ['Competitor Analysis'] },
  { inv: 42, id: 'site_visit_tabs', name: 'Site Visit map', building: 'tavern', kind: 'T', taps: 3, today: 'Competitor Analysis → map tabs', bar: false, target: 2, plan: 'Tavern → Competitor Analysis', todo: `S7 + Site Visit owner ${P2}: Competitor Analysis one tap from Town (the Tavern card)` },
  { inv: 43, id: 'site_visit_send', name: 'Send a hero on a Site Visit', building: 'tavern', kind: 'S2', taps: 5, today: 'Competitor Analysis → pin → Choose → Send', bar: false, target: 1, plan: 'Tavern → Send (or on the card)', todo: `S7 + Site Visit owner ${P2}: Send on the Tavern card` },

  // ---------- Blacksmith (today Gear) ----------
  { inv: 28, id: 'blacksmith', name: 'Blacksmith', building: 'blacksmith', kind: 'D', taps: 2, today: 'Bar: HQ → Blacksmith (one page: Stockroom, Forge, Audits, Treasury)', bar: true, target: 1, plan: 'Town card Blacksmith', aka: ['Blacksmith (your gear, the Forge, the Treasury)', 'Inventory'] },
  { inv: 29, id: 'item_file', name: 'Item file', building: 'blacksmith', kind: 'S', taps: 3, today: 'HQ → Blacksmith → item (one sheet, every action)', bar: false, target: 2, plan: 'Blacksmith → item sheet', todo: BLACKSMITH },
  { inv: 30, id: 'item_audits', name: 'Item Audits', building: 'blacksmith', kind: 'S', taps: 3, today: 'HQ → Blacksmith → Audits section → Audit your best item (or item → Internal audit)', bar: false, target: 2, plan: 'Blacksmith → item sheet → Audit', aka: ['Item Audits'], todo: BLACKSMITH },
  { inv: 31, id: 'forge', name: 'Forge', building: 'blacksmith', kind: 'T', taps: 2, today: 'Bar: HQ → Blacksmith, Forge section (or Directory → Forge)', bar: true, target: 1, plan: 'Blacksmith page, Forge section', aka: ['Forge', 'Forge (upgrade, reforge, salvage, merge gear)'] },
  { inv: 32, id: 'treasury', name: 'Treasury', building: 'blacksmith', kind: 'T', taps: 2, today: 'Bar: HQ → mini Treasury', bar: true, target: 1, plan: 'Blacksmith page, chests section', aka: ['Treasury', 'Treasury (chests)'] },
  { inv: 69, id: 'equip_best', name: 'Equip best', building: 'blacksmith', kind: 'I', taps: 0, today: 'Town: the Blacksmith card’s Equip best', bar: true, target: 0, plan: 'Blacksmith card action', aka: ['Auto-equip and loadouts'] },

  // ---------- Head Office (today HQ) ----------
  { inv: 8, id: 'headoffice', name: 'Head Office', building: 'headoffice', kind: 'R', taps: 1, today: 'Bar: HQ', bar: true, target: 1, plan: 'Town card Head Office', aka: ['Head Office', 'Head Office (rank and departments)'] }, // S6 s6-036: the room is titled Head Office (the bar's HQ label goes with K1's GO bar)
  { inv: 9, id: 'rank', name: 'Rank', building: 'headoffice', kind: 'D', taps: 1, today: 'HUD rank ring (the Company room)', bar: true, target: 0, plan: 'Head Office card (Train ×Max)', aka: ['Rank, promotion and company training'] }, // S6 s6-036: the room is titled Rank
  { inv: 18, id: 'in_tray', name: 'In-tray', building: 'headoffice', kind: 'I', taps: 1, today: 'Bar: HQ', bar: true, target: 1, plan: 'Retired into GO (phase 3)' },
  { inv: 19, id: 'partners_card', name: 'Silent Partners card', building: 'headoffice', kind: 'I', taps: 1, today: 'Bar: HQ', bar: true, target: 1, plan: 'Head Office page, Investors section' },
  { inv: 20, id: 'new_departments', name: 'Tips and memos', building: 'headoffice', kind: 'I', taps: 1, today: 'Bar: HQ (scroll)', bar: true, target: 2, plan: 'Notice Board page' },
  { inv: 21, id: 'hq_search', name: 'Search', building: 'headoffice', kind: 'I', taps: 1, today: 'Bar: HQ (bottom)', bar: true, target: 1, plan: 'Menu search' },
  { inv: 22, id: 'nemesis', name: 'Nemesis wall', building: 'headoffice', kind: 'I', taps: 1, today: 'HUD ring → Company (scroll)', bar: true, target: 1, plan: 'Head Office page, Rank section' },
  { inv: 26, id: 'branches', name: 'Branch Offices', building: 'headoffice', kind: 'D', taps: 2, today: 'Bar: HQ → Branch Offices card', bar: true, target: 0, plan: 'Head Office card (Level up best)', aka: ['Branch Offices', 'Branch Offices (supervisors, Level up best)'] },
  { inv: 27, id: 'branch_detail', name: 'Branch detail', building: 'headoffice', kind: 'S', taps: 3, today: 'Branch Offices → dungeon art', bar: false, target: 2, plan: 'Head Office → branch sheet', todo: `${HEAD_OFFICE} (Branch Offices one tap from Town)` },
  { inv: 34, id: 'boardroom', name: 'Boardroom', building: 'headoffice', kind: 'S', taps: 2, today: 'Bar: HQ → Boardroom tile (opens the Strategy Board)', bar: false, target: 1, plan: 'Head Office page, Boardroom section', aka: ['Boardroom', 'Strategy Board', 'Strategy Board and Fine-Tuning'],
    wrong: 'the Town’s Boardroom shows Board Meeting envelopes but opens the Strategy Board', todo: `${HEAD_OFFICE}; the Strategy Board is the Boardroom section, not its own destination` },
  { inv: 35, id: 'strategy_node', name: 'Strategy node', building: 'headoffice', kind: 'S2', taps: 3, today: 'Strategy Board → node', bar: false, target: 2, plan: 'Head Office → node sheet', todo: HEAD_OFFICE },
  { inv: 36, id: 'directors', name: 'Board of Directors', building: 'headoffice', kind: 'S', taps: 2, today: 'Bar: HQ → mini Directors', bar: false, target: 1, plan: 'Head Office page, Boardroom section', aka: ['Board of Directors'] },
  { inv: 37, id: 'director_file', name: 'Director file', building: 'headoffice', kind: 'S2', taps: 3, today: 'Directors → polaroid', bar: false, target: 2, plan: 'Head Office → director sheet', todo: HEAD_OFFICE },
  { inv: 44, id: 'buyout', name: 'Investor Buyout', building: 'headoffice', kind: 'S', taps: 2, today: 'Bar: HQ → Partners card Open', bar: false, target: 1, plan: 'Head Office page, Investors section', aka: ['Investor Buyout'] }, // S6 s6-038 / S7: the Town sign says Investor Buyout

  // ---------- Notice Board (S6 s6-032: the building's page has landed) ----------
  { id: 'noticeboard', hub: true, name: 'Notice Board', building: 'noticeboard', kind: 'D', taps: 1, today: 'Town → Notice Board', bar: true, target: 1, plan: 'Town card Notice Board', aka: ['Notice Board', 'Notice Board (Briefing, Board Meetings, memos)'] },
  // S6 s6-032 (Notice Board page): Briefing lives at the Notice Board; the Memo names retire (DEMO-1 flipped the row on merge).
  { inv: 33, id: 'briefing', name: 'Briefing', building: 'noticeboard', kind: 'I', taps: 0, today: 'Town: the Notice Board card’s Claim (its page: Town → Notice Board)', bar: true, target: 0, plan: 'Notice Board card (Claim)', aka: ['Briefing (today’s three jobs)'] },
  { inv: 40, id: 'board_meeting', name: 'Board Meeting', building: 'noticeboard', kind: 'I', taps: 1, today: 'Town → Notice Board (envelopes section)', bar: true, target: 0, plan: 'Notice Board card (Open)', aka: ['Board Meeting', 'Board Meeting envelopes'] },

  // ---------- Preview features (switches off in the live game: not reachable) ----------
  { id: 'endless', name: 'Endless Dungeon', building: 'dungeons', kind: 'F', taps: null, today: 'Town place (switch on)', bar: false, target: 2, plan: 'Dungeons page chip', aka: ['Endless Dungeon'], preview: true },
  { id: 'bestiary', name: 'Bestiary', building: 'tavern', kind: 'S', taps: null, today: 'Town place (switch on)', bar: false, target: 1, plan: 'Tavern page section', aka: ['Bestiary'], preview: true },
  { id: 'events', name: 'Events', building: 'noticeboard', kind: 'S', taps: null, today: 'Town place (switch on)', bar: false, target: 1, plan: 'Notice Board page section', aka: ['Events'], preview: true },
  { id: 'store', name: 'Store', building: 'store', kind: 'S', taps: null, today: 'Town place (switch on)', bar: false, target: 1, plan: 'Town card Store', aka: ['Store'], preview: true },
];

/** The automatic overlays (inventory #73): away sheet, shift report, unlock memo, First Paycheck, promotion, toasts, tours. Rule 2 applies to them too. */
export const AUTO_OVERLAYS = { inv: 73, bar: false } as const;

/** The Town cards (rule 4): each building's card carries its one-tap action with the price. */
export interface TownCard { building: 'dungeons' | 'mixer' | 'tavern' | 'blacksmith' | 'headoffice' | 'noticeboard' | 'store'; action: string | null; planned: string; todo?: string }
const NO_CARD_ACTION = `S7 ${P2}: the Town hub (street plus place cards with one-tap actions)`;
export const TOWN_CARDS: readonly TownCard[] = [
  // S7 (20261226-claude-v1-town-034): town/hub.ts, each card's one action with its price (the first that applies).
  { building: 'dungeons', action: 'Resume · Defend (Collect as a small chip when takings wait)', planned: 'Resume · Defend' },
  { building: 'mixer', action: 'Post idle · Free / Merge N / Careers N / Temp Agency', planned: 'Post idle' },
  { building: 'tavern', action: 'File report / Continue · Day N / Send · N vouchers / Hire', planned: 'Send <hero>' },
  { building: 'blacksmith', action: 'Equip best · N', planned: 'Equip best' },
  { building: 'headoffice', action: 'Level up best · price / Promotion / Train ×Max · price', planned: 'Level up · price' },
  { building: 'noticeboard', action: 'Claim · gems / Open · envelopes', planned: 'Claim' },
  { building: 'store', action: null, planned: 'Open', todo: `${NO_CARD_ACTION} (preview)` },
];

/** Names in the code that are not places (a planned building with no screen yet). */
export const NOT_A_PLACE: readonly string[] = ['Occupational Health'];
