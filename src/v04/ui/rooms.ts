// v0.10 navigation (docs/42_NAVIGATION.md; Tommy: "defending the dungeons ... front and center, a red play button of
// sorts available from any screen and then the others become menus you can get to"). The information architecture as
// data: rooms, their parents (for Back), the bottom bar, the Company HQ directory, the quick actions and the
// "Everything" index. Presentation only: no rule, price or save field changes here.
import type { CompanyState } from '../engine/company';
import { awaySummary } from '../engine/away';
import { claimablePages } from '../engine/album';
import { buyoutShares } from '../engine/buyout';
import { claimableCount } from '../engine/daily';
import { dungeonOf, emptyDesks } from '../engine/dungeon';
import { gearBadge } from '../engine/equip';
import { hirePrice } from '../engine/actions';
import { BRANCHES, NODES_PER_BRANCH, nextTalentCost, talentsOwned } from '../engine/talents';
import { breakRoom } from '../engine/staffing';
import { abbreviate } from '../engine/format';
import { UNLOCKS } from '../engine/data';
import { isUnlocked, opensAtLabel, previewOnly, type FeatureId, type FeatureWhere } from '../engine/unlocks';
import { frontierOf } from './defend';
import { activeDirective, envelopesHeld } from '../engine/boardMeeting'; // v1.0 R-061
import { vouchersHeld } from '../engine/siteVisitSave'; // v1 docs/54 (v2: the light module; the mode is a lazy chunk)
import type { UiIconName } from './art';
import type { PageId } from './help/handbook';
import { THEME_IDS } from '../engine/types'; // the 13 Lord seats (doc 57)

/**
 * Every full screen. Package D's shell (Tommy: "home would be the town"): the bar holds the four tab roots (Town,
 * Dungeons, Crew, HQ) around Defend; the Tavern (Hire), Gear and Company are drill-ins opened from the Town's buildings,
 * Crew and Company HQ.
 */
export type Room = 'town' | 'dungeons' | 'crew' | 'hire' | 'hq' | 'gear' | 'company' | 'branches' | 'competitor' | 'notices' | 'tavern';
export type BarItem = 'town' | 'dungeons' | 'crew' | 'hq';
export const ROOMS: readonly Room[] = ['town', 'dungeons', 'crew', 'hire', 'hq', 'gear', 'company', 'branches', 'competitor', 'notices', 'tavern'];
/** The tab roots: no title bar (the bar says where you are); Back from one goes to the Town. */
export const isTabRoot = (r: Room): r is BarItem => r === 'town' || r === 'dungeons' || r === 'crew' || r === 'hq';

export interface RoomInfo { name: string; icon: UiIconName; line: string; help: PageId; explainer: 'home' | 'crew' | 'gear' | 'hire' | 'company' | null }
export const ROOM: Record<Room, RoomInfo> = {
  town: { name: 'Town', icon: 'company', line: 'Every building, one street', help: 'raids', explainer: null },
  dungeons: { name: 'Dungeons', icon: 'floor', line: 'Floor plans, staff and traps', help: 'raids', explainer: 'home' },
  crew: { name: 'Monster Mixer', icon: 'crew', line: 'Monsters, careers and mergers', help: 'crew', explainer: 'crew' },
  hire: { name: 'Tavern', icon: 'tavern', line: 'Adventurers and rival firms', help: 'tavern', explainer: 'hire' },
  hq: { name: 'Head Office', icon: 'company', line: 'Rank, branches, board, investors', help: 'promotion', explainer: null }, // the six buildings (Tommy, 2026-12-26)
  gear: { name: 'Blacksmith', icon: 'blacksmith', line: 'Stockroom, Forge and Treasury', help: 'blacksmith', explainer: 'gear' },
  company: { name: 'Rank', icon: 'promotion', line: 'Promotion and company training', help: 'promotion', explainer: 'company' },
  // S5 (Tommy, 2026-12-26: "That should be its own damn menu"): Branch Offices is a room of its own, under HQ.
  branches: { name: 'Branch Offices', icon: 'gold', line: 'Gold from your cleared dungeons', help: 'managers', explainer: null },
  tavern: { name: 'Tavern', icon: 'tavern', line: 'Adventurers, rivals, Case Files', help: 'site_visits', explainer: null }, // the six buildings (2026-12-26): adventurers only
  competitor: { name: 'Competitor Analysis', icon: 'roll', line: 'Site Visits to rival dungeons', help: 'site_visits', explainer: null }, // S5 (Tommy, 2026-12-26)
  // S6 (six buildings, Tommy 2026-12-27): today's jobs and rewards. Absorbs the Memo, Board Meeting's drawer and the in-tray's rows.
  notices: { name: 'Notice Board', icon: 'card', line: 'Today’s jobs, envelopes, memos', help: 'daily_briefing', explainer: null },
};

/**
 * One level up when a room was not opened from somewhere else (Back, Escape and the title bar's ‹). The Town is the
 * root; a drill-in normally goes back to where it was opened from (V04App remembers that).
 */
export const PARENT: Record<Room, Room | null> = { town: null, dungeons: 'town', crew: 'town', hire: 'town', hq: 'town', gear: 'town', company: 'hq', branches: 'hq', competitor: 'hq', notices: 'town', tavern: 'town' };
/** The bar item a room belongs under: a tab root is its own; a drill-in sits under the room it goes back to. */
export const barOf = (room: Room, back: Room | null = PARENT[room]): BarItem => (isTabRoot(room) ? room : back ? barOf(back) : 'town');
/** Root first, ending with `room` ("Town › Head Office › Blacksmith" is shortened to "Head Office › Blacksmith" in the header). */
export function trail(room: Room): Room[] {
  const out: Room[] = [];
  for (let r: Room | null = room; r; r = PARENT[r]) out.unshift(r);
  return out;
}

/** The four bar destinations around the centre Defend button (two each side): Town · Dungeons · DEFEND · Crew · HQ. */
export const BAR: readonly { id: BarItem; label: string; icon: UiIconName }[] = [
  { id: 'town', label: 'Town', icon: 'company' }, { id: 'dungeons', label: 'Dungeons', icon: 'floor' },
  { id: 'crew', label: 'Crew', icon: 'crew' }, { id: 'hq', label: 'HQ', icon: 'company' },
];

export type GearSection = 'inventory' | 'forge' | 'treasury';
/** Company-room drawers a link can open directly (each lives on the Company screen). */
export type CompanySection = 'strategy_board' | 'directors' | 'case_files' | 'buyout' | 'handbook' | 'board_meeting' | 'site_visit'; // v1.0 R-061: board_meeting; v1 docs/54: site_visit
/** Sheets the app shell owns. */
export type ShellSheet = 'settings' | 'briefing' | 'everything' | 'handbook';
/** Where a link goes: a room, optionally a Gear section, a Company drawer or a shell sheet over it. */
export interface NavTarget {
  room: Room | RoomAlias; gear?: GearSection; company?: CompanySection; sheet?: ShellSheet;
  /** A section of the room's page (the six buildings, lead-approved 2026-12-27): the page scrolls to its `data-section` on open. */
  section?: string;
}

/**
 * The six-buildings plan (Tommy, 2026-12-27): building names that are aliases of existing rooms, so links can say
 * { room: roomOf('mixer') } or use MIXER / BLACKSMITH, and every existing link works. The Monster Mixer is `crew` (S3),
 * the Blacksmith `gear` (S4), Head Office `hq` (S5). DEMO-1 merged the three streams' alias tables into this one.
 */
// S5: Head Office is the `hq` room (the six buildings, 2026-12-26). DEMO-1 merged S4's and S5's alias tables.
export const ROOM_ALIAS = { blacksmith: 'gear', headoffice: 'hq', mixer: 'crew' } as const satisfies Record<string, Room>; // S3: the Monster Mixer is the `crew` room
export type RoomAlias = keyof typeof ROOM_ALIAS;
export const roomOf = (id: Room | RoomAlias): Room => (id in ROOM_ALIAS ? ROOM_ALIAS[id as RoomAlias] : id as Room);
export const BLACKSMITH: NavTarget = { room: ROOM_ALIAS.blacksmith };
export const MIXER: NavTarget = { room: ROOM_ALIAS.mixer };


/** The v0.9 five tabs and where each now lives (WalletTab, GoalTab and FeatureWhere still speak in tabs). */
export type LegacyTab = 'home' | 'crew' | 'gear' | 'hire' | 'company';
export const LEGACY_TAB: Record<LegacyTab, Room> = { home: 'dungeons', crew: 'crew', gear: 'gear', hire: 'crew', company: 'company' }; // v1.0 S3: hiring is the Monster Mixer's
export const targetOfTab = (tab: LegacyTab): NavTarget => ({ room: LEGACY_TAB[tab] });
/** A rollout "Show me" (engine/unlocks.ts FeatureWhere) as a link. */
export function targetOfWhere(where: FeatureWhere): NavTarget {
  if (where === 'gear:forge') return { room: 'gear', gear: 'forge' };
  if (where === 'gear:treasury') return { room: 'gear', gear: 'treasury' };
  if (where === 'town') return { room: 'town' }; // v1.0 B7
  return targetOfTab(where);
}

// ---------- Company HQ: the directory ----------

export interface HqRow {
  id: string;
  name: string;
  icon: UiIconName;
  /** One line: what's here. */
  line: string;
  target: NavTarget;
  /** The rollout department that opens this row, if any. */
  feature?: FeatureId;
  /** "Opens after Dungeon 3" while the department is closed (the row is shown, but can't be opened). */
  locked?: string;
  /** Red badge: something free to claim (the v0.8 WP-11 rule: red only means free). */
  free?: string;
  /** Neutral badge: something worth a look (a to-do, not a freebie). */
  note?: string;
}
export interface HqGroup { id: string; title: string; rows: HqRow[] }

/** Is the Briefing claimable right now? */
const briefingReady = (c: CompanyState, today: string) => isUnlocked(c, 'daily_briefing') && c.daily?.date === today ? claimableCount(c) : 0;

/** The Company HQ directory: every room and department, each with a line, a to-do badge or its "Opens after" note. */
export function hqGroups(c: CompanyState, now: number, today: string, companyBadge = false): HqGroup[] {
  const lock = (id: FeatureId) => (isUnlocked(c, id) ? undefined : opensAtLabel(id));
  const away = awaySummary(c, now);
  const idle = breakRoom(c).length;
  const front = frontierOf(c);
  const openHere = c.raid?.dungeon === front.n ? 0 : emptyDesks(dungeonOf(c, front.n), c);
  const freeHire = c.tavern.candidates.length > 0 && hirePrice(c) === 0;
  const vouchers = c.exitVouchers ?? 0;
  const boardOpen = isUnlocked(c, 'strategy_board') || c.rank >= UNLOCKS.soulTuning;
  const boardReady = isUnlocked(c, 'strategy_board') && !previewOnly(c, 'strategy_board') && c.souls >= nextTalentCost(c) && talentsOwned(c) < BRANCHES.length * NODES_PER_BRANCH;
  const pages = isUnlocked(c, 'case_files') ? claimablePages(c).length : 0;
  const offer = isUnlocked(c, 'buyout') ? buyoutShares(c) : 0;
  const briefing = briefingReady(c, today);
  const envelopes = isUnlocked(c, 'board_meetings') && !previewOnly(c, 'board_meetings') ? envelopesHeld(c, now) : 0; // v1.0 R-061
  const travel = isUnlocked(c, 'site_visits') && !previewOnly(c, 'site_visits') ? vouchersHeld(c, now) : 0; // v1 docs/54
  const active = activeDirective(c);
  const directiveNote = active ? `${active.directive.name} · ${active.raidsLeft} left` : undefined;
  return [
    { id: 'operations', title: 'Operations', rows: [
      { id: 'dungeons', name: 'Dungeons', icon: 'floor', line: 'Floor plans: staff rooms, build traps, hire supervisors', target: { room: 'dungeons' },
        free: away.meaningful ? `Collect ${abbreviate(away.gold)}` : undefined },
      { id: 'crew', name: 'Monster Mixer', icon: 'crew', line: 'Recruit, post, careers and mergers; every monster’s file', target: { room: 'crew' },
        free: freeHire ? 'Free hire' : undefined, note: !freeHire && vouchers > 0 ? `${vouchers} voucher${vouchers === 1 ? '' : 's'}` : idle > 0 ? `${idle} idle` : undefined },
      { id: 'tavern', name: 'Tavern', icon: 'tavern', line: 'Adventurers, rival firms and Case Files', target: { room: 'tavern' } },
      { id: 'gear', name: 'Blacksmith', icon: 'blacksmith', line: 'Stockroom, Forge, Audits and Treasury; Equip best', target: { room: 'gear', gear: 'inventory' },
        note: gearBadge(c) ? 'Something to equip' : undefined },
      { id: 'forge', name: 'Forge', icon: 'bones', line: 'Upgrade the gear your crew wears', target: { room: 'gear', gear: 'forge' }, feature: 'forge', locked: lock('forge') },
      { id: 'treasury', name: 'Treasury', icon: 'chest', line: 'Chests of gear for gold and gems', target: { room: 'gear', gear: 'treasury' }, feature: 'treasury', locked: lock('treasury') },
    ] },
    { id: 'office', title: 'Head office', rows: [
      { id: 'company', name: 'Rank', icon: 'promotion', line: 'Promotion and company training', target: { room: 'hq', section: 'rank' }, // S5: a Head Office section
        free: companyBadge ? 'Free' : undefined },
      { id: 'briefing', name: 'Briefing', icon: 'card', line: 'Three small jobs a day on the Notice Board', target: { room: 'notices' }, feature: 'daily_briefing',
        locked: lock('daily_briefing'), free: briefing > 0 ? `Claim ${briefing}` : undefined },
      { id: 'strategy_board', name: 'Strategy Board', icon: 'soul', line: 'Souls buy permanent upgrades and Fine-Tuning', target: { room: 'hq', section: 'boardroom' }, feature: 'strategy_board',
        locked: boardOpen ? undefined : opensAtLabel('strategy_board'), note: boardReady ? 'Ready' : undefined },
      { id: 'directors', name: 'Board of Directors', icon: 'company', line: 'Lords you beat; seat one in a dungeon', target: { room: 'hq', section: 'boardroom' }, feature: 'directors',
        locked: lock('directors'), note: isUnlocked(c, 'directors') ? `${(c.directors ?? []).length} of ${THEME_IDS.length}` : undefined },
      { id: 'case_files', name: 'Case Files', icon: 'card', line: 'Every hero you down, on file; pages pay rewards', target: { room: 'company', company: 'case_files' }, feature: 'case_files',
        locked: lock('case_files'), free: pages > 0 ? `${pages} reward${pages === 1 ? '' : 's'}` : undefined },
      // v1.0 R-061 (docs/50): the envelope on the desk is free and never expires, so it is a "something to claim" badge.
      { id: 'board_meeting', name: 'Board Meeting', icon: 'handbook', line: 'A sealed envelope twice a day: a directive for your next 3 raids', target: { room: 'notices' }, feature: 'board_meetings',
        locked: lock('board_meetings'), free: envelopes > 0 ? `${envelopes} envelope${envelopes === 1 ? '' : 's'}` : undefined, note: directiveNote },
      // v1 docs/54: Competitor Analysis. A visit in progress is a to-do; vouchers are a note (visits are free either way).
      { id: 'site_visit', name: 'Competitor Analysis', icon: 'roll', line: 'Send a beaten hero on a 30-day Site Visit through a rival dungeon', target: { room: 'competitor' }, feature: 'site_visits', // S5: its own room
        locked: lock('site_visits'), note: c.siteVisit ? (c.siteVisit.stage === 'over' ? 'Report to file' : `Day ${c.siteVisit.day}`) : travel > 0 ? `${travel} voucher${travel === 1 ? '' : 's'}` : undefined },
      { id: 'buyout', name: 'Investor Buyout', icon: 'gold', line: 'Sell the company for shares; start over faster', target: { room: 'hq', section: 'investors' }, feature: 'buyout',
        locked: lock('buyout'), note: offer > 0 ? `Offer: ${offer} shares` : undefined },
    ] },
    { id: 'help', title: 'Help and settings', rows: [
      { id: 'handbook', name: 'Employee Handbook', icon: 'handbook', line: 'How everything works; replay the orientation', target: { room: 'hq', sheet: 'handbook' } },
      { id: 'everything', name: 'Everything, A to Z', icon: 'help', line: 'Every screen and panel, and where it lives', target: { room: 'hq', sheet: 'everything' } },
      { id: 'settings', name: 'Settings', icon: 'settings', line: 'Sound, vibration, backups, new company', target: { room: 'hq', sheet: 'settings' } },
    ] },
  ];
}

// ---------- Quick actions: the frequent one-tap jobs, shown near Defend and on HQ ----------

export type QuickId = 'collect' | 'staff' | 'hire' | 'briefing';
export interface QuickAction { id: QuickId; label: string; /** Longer accessible name. */ title: string }
/**
 * The jobs players otherwise hunt for, most valuable first: bank supervisor income, post idle monsters at the
 * frontier, take a free hire, claim the Briefing. Every one is free.
 */
export function quickActions(c: CompanyState, now: number, today: string): QuickAction[] {
  const out: QuickAction[] = [];
  const away = awaySummary(c, now);
  if (away.meaningful) out.push({ id: 'collect', label: `Collect ${abbreviate(away.gold)}`, title: `Collect all supervisor income: ${abbreviate(away.gold)} gold, ${abbreviate(away.souls)} souls` });
  const front = frontierOf(c);
  const idle = breakRoom(c).length;
  if (idle > 0 && c.raid?.dungeon !== front.n && emptyDesks(dungeonOf(c, front.n), c) > 0) out.push({ id: 'staff', label: `Post ${idle} idle`, title: `Post ${idle} idle monster${idle === 1 ? '' : 's'} at the frontier, strongest first` });
  if (c.tavern.candidates.length > 0 && hirePrice(c) === 0) out.push({ id: 'hire', label: 'Free hire', title: 'A free hire is waiting at the Monster Mixer' });
  const briefing = briefingReady(c, today);
  if (briefing > 0) out.push({ id: 'briefing', label: `Briefing ${briefing}`, title: `Claim ${briefing} finished Briefing objective${briefing === 1 ? '' : 's'}` });
  return out;
}

// ---------- The Everything index (A to Z): every screen and panel, and where it lives ----------

export interface IndexEntry { name: string; where: string; target: NavTarget; feature?: FeatureId }
/**
 * Every screen, drawer and panel of v0.9.2 with its new address. Test `v10-navigation` checks that each old tab and
 * each Company / Gear drawer has an entry and that every target resolves to a room.
 */
export const EVERYTHING: readonly IndexEntry[] = [
  { name: 'Auto-equip and loadouts', where: 'Blacksmith › Equip best, or a monster’s file', target: { room: 'gear', gear: 'inventory' } },
  { name: 'Backups and restore', where: 'Menu › Settings', target: { room: 'hq', sheet: 'settings' } },
  { name: 'Blacksmith (your gear, the Forge, the Treasury)', where: 'Town, or Head Office', target: { room: 'gear', gear: 'inventory' } },
  { name: 'Board Meeting envelopes', where: 'Town › Notice Board', target: { room: 'notices' }, feature: 'board_meetings' }, // v1.0 R-061; S6: the Notice Board
  { name: 'Board of Directors', where: 'Head Office › Boardroom', target: { room: 'hq', section: 'boardroom' }, feature: 'directors' },
  { name: 'Boss rooms and staffing', where: 'Dungeons › tap a boss room', target: { room: 'dungeons' } },
  { name: 'Branch Offices (supervisors, Level up best)', where: 'Head Office › Branch Offices, or the Town', target: { room: 'branches' } }, // S5: its own room
  { name: 'Briefing (today’s three jobs)', where: 'Town › Notice Board', target: { room: 'notices' }, feature: 'daily_briefing' },
  { name: 'Careers', where: 'Monster Mixer › open a monster (level 10+)', target: { room: 'crew' }, feature: 'careers' },
  { name: 'Case Files', where: 'Head Office › Case Files', target: { room: 'company', company: 'case_files' }, feature: 'case_files' },
  { name: 'Collect supervisor income', where: 'Dungeons › Supervisor chip, or Collect near Defend', target: { room: 'dungeons' } },
  { name: 'Competitor Analysis', where: 'Head Office › Competitor Analysis, or the Town', target: { room: 'competitor' }, feature: 'site_visits' }, // v1 docs/54; S5: its own room
  { name: 'Defend (open for raids)', where: 'The red button, on every screen', target: { room: 'dungeons' } },
  { name: 'Divisions', where: 'Dungeons › division tabs at the top', target: { room: 'dungeons' }, feature: 'divisions' },
  { name: 'Dungeon portfolio (all dungeons)', where: 'Dungeons › All', target: { room: 'dungeons' } },
  { name: 'Employee Handbook', where: 'Menu › Handbook, or ? on a screen', target: { room: 'hq', sheet: 'handbook' } },
  { name: 'Exit Interview vouchers', where: 'Monster Mixer › Recruit', target: { room: 'crew' } },
  { name: 'Forge (upgrade, reforge, salvage, merge gear)', where: 'Blacksmith › Forge', target: { room: 'gear', gear: 'forge' }, feature: 'forge' },
  { name: 'Head Office (rank and departments)', where: 'Town, or the HQ button', target: { room: 'hq' } },
  { name: 'Hiring Contracts', where: 'Monster Mixer › Recruit', target: { room: 'crew' }, feature: 'contracts' },
  { name: 'Hiring monsters', where: 'Monster Mixer › Recruit', target: { room: 'crew' } },
  { name: 'Inventory', where: 'Blacksmith › Stockroom', target: { room: 'gear', gear: 'inventory' } },
  { name: 'Investor Buyout', where: 'Head Office › Investors', target: { room: 'hq', section: 'investors' }, feature: 'buyout' },
  { name: 'Item Audits', where: 'Blacksmith › Audits', target: { room: 'gear', gear: 'inventory' }, feature: 'item_audits' },
  { name: 'Mergers (monsters)', where: 'Monster Mixer › open a monster', target: { room: 'crew' }, feature: 'merging' },
  { name: 'Monster Mixer (every monster’s file)', where: 'The Crew button, or the Town', target: { room: 'crew' } },
  { name: 'Notice Board (Briefing, Board Meetings, memos)', where: 'Town › Notice Board', target: { room: 'notices' } }, // S6: six buildings
  { name: 'Orientation replay', where: 'Menu › Handbook', target: { room: 'hq', sheet: 'handbook' } },
  { name: 'Personnel files', where: 'Monster Mixer › tap a monster', target: { room: 'crew' } },
  { name: 'Raid in progress', where: 'Defend (Resume) on every screen', target: { room: 'dungeons' } },
  { name: 'Rank, promotion and company training', where: 'Tap your rank (top left), or Head Office › Rank', target: { room: 'hq', section: 'rank' } },
  { name: 'Red Tape', where: 'During a raid, after the die lands', target: { room: 'dungeons' }, feature: 'red_tape' },
  { name: 'Remodel (change a floor plan)', where: 'Dungeons › Remodel chip', target: { room: 'dungeons' }, feature: 'remodel' },
  { name: 'Room and trap upgrades', where: 'Dungeons › tap a room or trap', target: { room: 'dungeons' } },
  { name: 'Settings (sound, vibration, motion, text)', where: 'Menu (top right) › Settings', target: { room: 'hq', sheet: 'settings' } },
  { name: 'Staffing plan', where: 'Dungeons › Staffing plan chip', target: { room: 'dungeons' } },
  { name: 'Strategy Board and Fine-Tuning', where: 'Head Office › Boardroom', target: { room: 'hq', section: 'boardroom' }, feature: 'strategy_board' },
  { name: 'Supervisors', where: 'Dungeons › Supervisor chip', target: { room: 'dungeons' } },
  { name: 'Tavern (adventurers, Competitor Analysis, Case Files)', where: 'Town › Tavern', target: { room: 'tavern' } }, // S5: the six buildings
  { name: 'Temp Agency (temps for one raid)', where: 'Dungeons › Temp Agency chip', target: { room: 'dungeons' }, feature: 'temp_agency' },
  { name: 'Town (home): every building', where: 'The Town tab', target: { room: 'town' } },
  { name: 'Treasury (chests)', where: 'Blacksmith › Treasury, or the Town', target: { room: 'gear', gear: 'treasury' }, feature: 'treasury' },
  { name: 'Wallet: where to earn and spend', where: 'Tap a currency at the top (all four are inside)', target: { room: 'town' } },
];
