/**
 * The route table (navigation case study, approved by Tommy 2026-12-26: https://claude.ai/artifact/WGFXeQjwhTXYPje36YAjuX).
 * One row per feature a player can go to, with its path from Town today and in the approved structure: Town (0) → a
 * building's page (1) → one detail (2), nothing deeper. tests/nav-depth.test.ts enforces the rules on this table and ties
 * it to the code (every Town place, HQ directory row and A-to-Z entry must map to a row here), and
 * tests/e2e/nav-depth.e2e.mjs checks the "Town is one tap away" rule in the browser.
 *
 * Keeping it true: when your change moves a feature, update `taps` and `today` here in the same commit. A row whose
 * today path breaks a rule carries `todo` (who fixes it, and in which phase of the case study's build plan); the test
 * lists it as todo, and fails if it starts passing while still marked, so remove the `todo` when you land the fix.
 * Owner of the table: Q3 (doc 78 §1.4). Source: code on claude/v1-build 7379338b plus the case study's audit (2cd23e27).
 */

/** The six buildings and the Store (the approved structure), plus the ☰ menu and the raid (not places, but reachable). */
export type Building = 'dungeons' | 'mixer' | 'tavern' | 'blacksmith' | 'headoffice' | 'noticeboard' | 'store' | 'menu' | 'raid';

export interface Feature {
  id: string;
  /** The one name (rule 7): the street sign, card, page title, Help and search all say it. Unique across the table. */
  name: string;
  /** The building it belongs to in the approved structure. */
  building: Building;
  /** Taps from Town today (the shortest path); 0 = on Town itself. */
  taps: number;
  /** Today's shortest path from Town, in words. */
  today: string;
  /** Taps in the approved structure (0–2), and that path. */
  target: number;
  plan: string;
  /** Names the code uses today for this feature (Town place names, HQ directory rows, A-to-Z entries): the code ties. */
  aka?: readonly string[];
  /** Today's place opens the wrong thing (the case study's audit): counts as a break until it opens this feature. */
  wrong?: string;
  /** A preview feature (behind a switch that is off in the live game). */
  preview?: boolean;
  /** Why today's path breaks a rule, and who fixes it in which phase. Absent = passes today. */
  todo?: string;
}

const P1 = 'phase 1 (v0.33.1)', P2 = 'phase 2', P3 = 'phase 3';

export const FEATURES: readonly Feature[] = [
  // ---------- Dungeons: where the work happens ----------
  { id: 'dungeons', name: 'Dungeons', building: 'dungeons', taps: 1, today: 'Bar: Dungeons', target: 1, plan: 'Town card Dungeons', aka: ['Dungeons'] },
  { id: 'defend', name: 'Defend', building: 'dungeons', taps: 1, today: 'Bar: Defend', target: 1, plan: 'GO, or the Dungeons card’s Defend', aka: ['Defend (open for raids)'] },
  { id: 'resume', name: 'Resume raid', building: 'dungeons', taps: 1, today: 'Bar: Resume', target: 1, plan: 'GO', aka: ['Raid in progress'] },
  { id: 'collect', name: 'Collect supervisor income', building: 'dungeons', taps: 1, today: 'Collect near Defend', target: 1, plan: 'Dungeons card action', aka: ['Collect supervisor income'] },
  { id: 'boss_rooms', name: 'Boss rooms and staffing', building: 'dungeons', taps: 2, today: 'Dungeons → tap a boss room', target: 2, plan: 'Dungeons → room sheet', aka: ['Boss rooms and staffing'] },
  { id: 'room_upgrades', name: 'Room and trap upgrades', building: 'dungeons', taps: 2, today: 'Dungeons → tap a room or trap', target: 2, plan: 'Dungeons → room sheet', aka: ['Room and trap upgrades'] },
  { id: 'portfolio', name: 'Dungeon portfolio', building: 'dungeons', taps: 2, today: 'Dungeons → All', target: 1, plan: 'Dungeons page', aka: ['Dungeon portfolio (all dungeons)'] },
  { id: 'divisions', name: 'Divisions', building: 'dungeons', taps: 2, today: 'Dungeons → division tabs', target: 1, plan: 'Dungeons page', aka: ['Divisions'] },
  { id: 'remodel', name: 'Remodel', building: 'dungeons', taps: 2, today: 'Dungeons → Remodel chip', target: 2, plan: 'Dungeons page chip', aka: ['Remodel (Franchise Builder)'] },
  { id: 'projects', name: 'Special Projects', building: 'dungeons', taps: 2, today: 'Dungeons → Projects chip', target: 2, plan: 'Dungeons page chip' },
  { id: 'supervisors', name: 'Supervisors', building: 'dungeons', taps: 3, today: 'Dungeons → Office → Supervisor', target: 2, plan: 'Dungeons page chip', aka: ['Supervisors'],
    todo: `S7 + S2 ${P2}: the Office sheet becomes chips on the Dungeons page` },
  { id: 'directors_chair', name: 'Director’s Chair', building: 'dungeons', taps: 3, today: 'Dungeons → Office → Chair', target: 2, plan: 'Dungeons page chip',
    todo: `S7 + S2 ${P2}: the Office sheet becomes chips on the Dungeons page` },
  { id: 'endless', name: 'Endless Dungeon', building: 'dungeons', taps: 2, today: 'Town → Directory → Endless (switch on)', target: 2, plan: 'Dungeons page chip', aka: ['Endless Dungeon'], preview: true },

  // ---------- Monster Mixer: recruit, trial, post, careers, merge ----------
  { id: 'mixer', name: 'Monster Mixer', building: 'mixer', taps: 1, today: 'Bar: Crew (named Crew)', target: 1, plan: 'Town card Monster Mixer', aka: ['Crew'],
    todo: `S3 + S7 ${P2}: Crew becomes the Monster Mixer (one name)` },
  { id: 'post_idle', name: 'Post idle', building: 'mixer', taps: 1, today: 'Quick action near Defend', target: 0, plan: 'Monster Mixer card action' },
  { id: 'monster_file', name: 'Monster file', building: 'mixer', taps: 2, today: 'Crew → tap a monster', target: 2, plan: 'Monster Mixer → monster sheet', aka: ['Personnel files'] },
  { id: 'hire', name: 'Hire monsters', building: 'mixer', taps: 2, today: 'Town → Tavern → Go in', target: 1, plan: 'Monster Mixer card (Hire · trial shift)', aka: ['Hiring and the Tavern'] },
  { id: 'contracts', name: 'Hiring Contracts', building: 'mixer', taps: 2, today: 'Town → Tavern → Go in', target: 1, plan: 'Monster Mixer page', aka: ['Hiring Contracts'] },
  { id: 'staffing', name: 'Staffing plan', building: 'mixer', taps: 2, today: 'Dungeons → Staffing plan chip', target: 1, plan: 'Monster Mixer page', aka: ['Staffing plan'] },
  { id: 'trial_shifts', name: 'Trial shifts', building: 'mixer', taps: 3, today: 'Dungeons → Office → Temp Agency chip', target: 1, plan: 'Monster Mixer card', aka: ['Temp Agency'], wrong: 'the Town’s Temp Agency lands on the bare Dungeons board',
    todo: `S3 ${P2}: temps become trial shifts on the Monster Mixer (the Town's Temp Agency opens the bare board today)` },
  { id: 'careers', name: 'Careers', building: 'mixer', taps: 3, today: 'Crew → monster → Career tab', target: 2, plan: 'Monster Mixer → monster sheet (opens on Career)', aka: ['Careers'], wrong: 'the Town’s Careers lands on the Crew list',
    todo: `S3 ${P2}: the monster sheet opens on Career` },
  { id: 'mergers', name: 'Mergers', building: 'mixer', taps: 3, today: 'Crew → ⋯ → Review mergers', target: 1, plan: 'Monster Mixer page, Mergers section', aka: ['HR', 'Mergers (monsters)'], wrong: 'the Town’s HR lands on the Crew list',
    todo: `S3 ${P2}: Mergers is a section of the Monster Mixer page` },
  { id: 'rename', name: 'Rename a monster', building: 'mixer', taps: 4, today: 'Crew → monster → Overview → Rename', target: 2, plan: 'Monster Mixer → monster sheet → Rename',
    todo: `S3 ${P2}: Rename on the monster sheet's first tab` },

  // ---------- Tavern: adventurers ----------
  { id: 'tavern', name: 'Tavern', building: 'tavern', taps: 2, today: 'Town → Tavern → Go in (hires monsters today)', target: 1, plan: 'Town card Tavern (adventurers)', aka: ['Tavern'], wrong: 'the Town’s Tavern opens monster hiring; the adventurers’ Tavern is not built',
    todo: `S7 + R3 ${P2}: the Tavern becomes the adventurers' place; monster hiring moves to the Monster Mixer` },
  { id: 'case_files', name: 'Case Files', building: 'tavern', taps: 2, today: 'HQ → Case Files tile', target: 1, plan: 'Tavern page, Case Files section', aka: ['Case Files'] },
  { id: 'competitor', name: 'Competitor Analysis', building: 'tavern', taps: 2, today: 'Town → Directory → Competitor Analysis', target: 1, plan: 'Tavern card (Send / Continue)', aka: ['Competitor Analysis', 'Competitor Analysis (Site Visits)'] },
  { id: 'site_visit_send', name: 'Send a hero on a Site Visit', building: 'tavern', taps: 5, today: 'HQ → Competitor Analysis → pin → Choose → Send', target: 1, plan: 'Tavern → Send (or on the card)',
    todo: `S7 + Site Visit owner ${P2}: Send on the Tavern card` },
  { id: 'exit_interviews', name: 'Exit Interview vouchers', building: 'tavern', taps: 2, today: 'Town → Tavern → Go in', target: 1, plan: 'Tavern page', aka: ['Exit Interview vouchers'] },
  { id: 'bestiary', name: 'Bestiary', building: 'tavern', taps: 2, today: 'Town → Directory → Bestiary (switch on)', target: 1, plan: 'Tavern page section', aka: ['Bestiary'], preview: true },

  // ---------- Blacksmith: everything gear ----------
  { id: 'blacksmith', name: 'Blacksmith', building: 'blacksmith', taps: 2, today: 'HQ → Gear (named Gear)', target: 1, plan: 'Town card Blacksmith', aka: ['Gear', 'Inventory'],
    todo: `S4 + S7 ${P2}: Gear and the Forge become one Blacksmith page` },
  { id: 'equip_best', name: 'Equip best', building: 'blacksmith', taps: 3, today: 'HQ → Gear → Equip best', target: 0, plan: 'Blacksmith card action', aka: ['Auto-equip and loadouts'],
    todo: `S7 ${P2}: Equip best on the Blacksmith card` },
  { id: 'forge', name: 'Forge', building: 'blacksmith', taps: 3, today: 'HQ → Gear → Forge tab', target: 1, plan: 'Blacksmith page, Forge section', aka: ['Forge', 'The Forge', 'Forge (upgrade, reforge, salvage, merge gear)'],
    todo: `S4 ${P2}: the Forge is a section of the Blacksmith page` },
  { id: 'item_file', name: 'Item file', building: 'blacksmith', taps: 3, today: 'HQ → Gear → tap an item', target: 2, plan: 'Blacksmith → item sheet',
    todo: `S4 ${P2}: the Blacksmith page is one tap from Town` },
  { id: 'item_audits', name: 'Item Audits', building: 'blacksmith', taps: 4, today: 'HQ → Gear → item → Audit', target: 2, plan: 'Blacksmith → item sheet → Audit', aka: ['Item Audits'],
    todo: `S4 ${P2}: Audit on the item sheet, one tap from the Blacksmith page` },
  { id: 'treasury', name: 'Treasury', building: 'blacksmith', taps: 2, today: 'HQ → Treasury row', target: 1, plan: 'Blacksmith page, chests section', aka: ['Treasury', 'Treasury (chests)'] },

  // ---------- Head Office: the company and its money ----------
  { id: 'headoffice', name: 'Head Office', building: 'headoffice', taps: 1, today: 'Bar: HQ (named HQ, Company HQ)', target: 1, plan: 'Town card Head Office', aka: ['Head Office', 'Company HQ'],
    todo: `S5 + K1 ${P1}: one name, Head Office (HQ and Company HQ retire)` },
  { id: 'rank', name: 'Rank and training', building: 'headoffice', taps: 1, today: 'HUD rank ring → Company', target: 0, plan: 'Head Office card (Train ×Max)', aka: ['Company', 'Company rank and promotion', 'Company training'],
    todo: `S5 ${P1}: Company retires as a room name (Head Office › Rank)` },
  { id: 'branches', name: 'Branch Offices', building: 'headoffice', taps: 2, today: 'Town → Branch Offices → Go in', target: 0, plan: 'Head Office card (Level up best)', aka: ['Branch Offices', 'Branch Offices (supervisors, Level up best)'] },
  { id: 'level_up_best', name: 'Level up best', building: 'headoffice', taps: 3, today: 'Town → Branch Offices → Go in → Level up best', target: 0, plan: 'Head Office card action',
    todo: `S7 + S5 ${P2}: Level up best on the Head Office card` },
  { id: 'boardroom', name: 'Boardroom', building: 'headoffice', taps: 2, today: 'HQ → Boardroom tile (opens the Strategy Board)', target: 1, plan: 'Head Office page, Boardroom section', aka: ['Boardroom', 'Strategy Board', 'Strategy Board and Fine-Tuning'], wrong: 'the Town’s Boardroom shows Board Meeting envelopes but opens the Strategy Board',
    todo: `S5 ${P2}: the Strategy Board is the Boardroom section of Head Office, not its own destination` },
  { id: 'directors', name: 'Board of Directors', building: 'headoffice', taps: 2, today: 'HQ → Directors tile', target: 1, plan: 'Head Office page, Boardroom section', aka: ['Board of Directors'] },
  { id: 'buyout', name: 'Investor Buyout', building: 'headoffice', taps: 2, today: 'HQ → Partners card', target: 1, plan: 'Head Office page, Investors section', aka: ['Buyout', 'Investor Buyout'],
    todo: `S7 ${P1}: the Town sign says Investor Buyout (Buyout retires)` },

  // ---------- Notice Board: today's jobs and rewards ----------
  { id: 'noticeboard', name: 'Notice Board', building: 'noticeboard', taps: 2, today: 'Town → Directory → Memo from the Board', target: 1, plan: 'Town card Notice Board', aka: ['Memo from the Board'],
    todo: `S6 + S7 ${P1}: one name, Notice Board (Memo from the Board retires)` },
  { id: 'briefing', name: 'Briefing', building: 'noticeboard', taps: 2, today: 'HQ → Daily Briefing row', target: 0, plan: 'Notice Board card (Claim)', aka: ['Daily Briefing', 'Daily Shift Briefing'],
    todo: `S6 ${P1}: one name, Briefing (Daily Briefing and Daily Shift Briefing retire)` },
  { id: 'board_meeting', name: 'Board Meeting', building: 'noticeboard', taps: 2, today: 'HQ → Board Meeting tile', target: 0, plan: 'Notice Board card (Open)', aka: ['Board Meeting', 'Board Meeting envelopes'] },
  { id: 'events', name: 'Events', building: 'noticeboard', taps: 2, today: 'Town → Directory → Events (switch on)', target: 1, plan: 'Notice Board page section', aka: ['Events'], preview: true },

  // ---------- Store (preview) ----------
  { id: 'store', name: 'Store', building: 'store', taps: 2, today: 'Town → Directory → Store (switch on)', target: 1, plan: 'Town card Store', aka: ['Store'], preview: true },

  // ---------- The ☰ menu, the HUD and the raid ----------
  { id: 'settings', name: 'Settings', building: 'menu', taps: 2, today: 'Menu → Settings', target: 2, plan: 'Menu → Settings', aka: ['Settings', 'Settings (sound, vibration, motion, text)'] },
  { id: 'backups', name: 'Backups and restore', building: 'menu', taps: 2, today: 'Menu → Settings (section)', target: 2, plan: 'Menu → Settings', aka: ['Backups and restore'] },
  { id: 'handbook', name: 'Employee Handbook', building: 'menu', taps: 2, today: 'Menu → Handbook', target: 1, plan: '? on any page, or Menu → Handbook', aka: ['Employee Handbook'] },
  { id: 'orientation', name: 'Orientation replay', building: 'menu', taps: 2, today: 'Menu → Handbook (replay at the top)', target: 2, plan: 'Menu → Handbook', aka: ['Orientation replay'] },
  { id: 'atoz', name: 'Everything, A to Z', building: 'menu', taps: 2, today: 'HQ → A to Z', target: 2, plan: 'Menu → A to Z (generated from this table)', aka: ['Everything, A to Z'] },
  { id: 'whats_next', name: 'What should I do next?', building: 'menu', taps: 2, today: 'Menu → What should I do next?', target: 1, plan: 'GO (long-press for the next three)' },
  { id: 'wallet', name: 'Wallet', building: 'menu', taps: 1, today: 'Tap a currency in the HUD', target: 1, plan: 'Tap a currency in the HUD', aka: ['Wallet: where to earn and spend'] },
  { id: 'town', name: 'Town', building: 'menu', taps: 0, today: 'Opens on Town (a mid-raid save opens the raid)', target: 0, plan: 'Opens on Town, always', aka: ['Town (home): every building'] },
  { id: 'directory', name: 'Directory', building: 'menu', taps: 1, today: 'Town → Directory', target: 1, plan: 'Town → Directory' },
  { id: 'party_file', name: 'Party file', building: 'raid', taps: 2, today: 'Defend → Party file', target: 2, plan: 'GO → Party file' },
  { id: 'autopilot', name: 'Autopilot and speed', building: 'raid', taps: 2, today: 'Defend → mode chip', target: 2, plan: 'GO → mode chip' },
  { id: 'red_tape', name: 'Red Tape', building: 'raid', taps: 2, today: 'During a raid, after the die lands', target: 2, plan: 'During a raid', aka: ['Red Tape'] },
];

/** A screen, sheet or full screen, and how many taps it takes to get back to Town from it (rule 2: one, always). */
export interface Surface { id: string; kind: 'room' | 'sheet' | 'sheet-on-sheet' | 'full'; townTaps: number; why?: string; todo?: string }
const BAR_UNDER_SCRIM = `K1 ${P1}: the bar (‹ Back · GO · Town) is drawn above every sheet and full screen`;
export const SURFACES: readonly Surface[] = [
  ...(['dungeons', 'crew', 'hq', 'hire', 'gear', 'company', 'branches'] as const).map(id => ({ id: `room:${id}`, kind: 'room' as const, townTaps: 1, why: 'the bar is visible' })),
  ...(['settings', 'handbook', 'everything', 'briefing', 'wallet', 'monster file', 'item file', 'Dungeons Office', 'Company drawer', 'room sheet'] as const).map(id => ({
    id: `sheet:${id}`, kind: 'sheet' as const, townTaps: 2, why: 'the sheet’s scrim covers the bar: close, then Town', todo: BAR_UNDER_SCRIM })),
  { id: 'sheet-on-sheet:Office → Temp Agency', kind: 'sheet-on-sheet', townTaps: 3, why: 'two sheets over the bar', todo: BAR_UNDER_SCRIM },
  ...(['raid', 'Remodel', 'Competitor Analysis visit', 'promotion'] as const).map(id => ({ id: `full:${id}`, kind: 'full' as const, townTaps: 2, why: 'covers the bar entirely', todo: BAR_UNDER_SCRIM })),
];

/** The Town cards (rule 4): each building's card carries its one-tap action with the price. */
export interface TownCard { building: Exclude<Building, 'menu' | 'raid'>; action: string | null; todo?: string }
const NO_CARD_ACTION = `S7 ${P2}: the Town hub (street plus place cards with one-tap actions)`;
export const TOWN_CARDS: readonly TownCard[] = [
  { building: 'dungeons', action: null, todo: NO_CARD_ACTION },     // planned: Resume / Defend
  { building: 'mixer', action: null, todo: NO_CARD_ACTION },        // planned: Post idle
  { building: 'tavern', action: null, todo: NO_CARD_ACTION },       // planned: Send <hero>
  { building: 'blacksmith', action: null, todo: NO_CARD_ACTION },   // planned: Equip best
  { building: 'headoffice', action: null, todo: NO_CARD_ACTION },   // planned: Level up · price / Train ×Max
  { building: 'noticeboard', action: null, todo: NO_CARD_ACTION },  // planned: Claim
  { building: 'store', action: null, todo: `${NO_CARD_ACTION} (preview)` }, // planned: Open
];

/** Names in the code that are not features (a planned place with no screen yet). */
export const NOT_A_FEATURE: readonly string[] = ['Occupational Health'];
/** Names the case study retires (rule 7): once a row's todo lands, none of these may name a place in the code. */
export const RETIRED_NAMES: readonly string[] = ['Rivals', 'Site Visits', 'Memo', 'Daily Shift Briefing', 'Partners', 'Edit', 'Renovate'];
void P3;
