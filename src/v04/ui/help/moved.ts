/**
 * v1.0 S6 (doc 69 lane 5, "Where did it go?"): every place a returning player may look for and not find, with its new
 * home and one tap to go there. Rows describe this build only: a merge-map row (LANGUAGE §2b) stays hidden until the
 * stream that moves it lands and flips `live` (or its switch) here, so the sheet never sends anyone to a room that is
 * not there yet. Copy is a functional draft for the narrative owner.
 */
import type { CompanyState } from '../../engine/company';
import { featureOn, type FeatureSwitch } from '../../engine/features';
import { isUnlocked, type FeatureId } from '../../engine/unlocks';
import type { NavTarget } from '../rooms';

export type MoveGroup = 'Play' | 'Company' | 'Money';
export interface Move {
  id: string;
  /** The old name, shown crossed out. */
  was: string;
  /** Where it lives now. */
  now: string;
  /** One line of what changed. */
  line: string;
  group: MoveGroup;
  /** Where Go leads (absent: retired, nothing to open). */
  target?: NavTarget;
  /** Shown only once its department is open for this company. */
  feature?: FeatureId;
  /** In this build: true, false (waits for a room rebuild to land), or the v1.0 switch that moves it (engine/features.ts). */
  live: boolean | FeatureSwitch;
}

export const MOVES: readonly Move[] = [
  // In the build since Package B / C (v0.29–v0.31).
  { id: 'home-tab', was: 'Home tab', now: 'Dungeons', line: 'The board and every dungeon, on the bottom bar', group: 'Play', target: { room: 'dungeons' }, live: true },
  { id: 'hire-tab', was: 'Hire tab', now: 'Monster Mixer › Hire', line: 'Hiring monsters is the Monster Mixer’s now; the Tavern is for adventurers', group: 'Company', target: { room: 'crew' }, live: true }, // S3 c42722a9
  { id: 'clock-out', was: 'Clock out', now: 'Nowhere: retired', line: 'Your time away is reported when you come back', group: 'Play', live: true },
  // S6 (six buildings, Tommy 2026-12-27): one name each (navigation case study, "One name each").
  { id: 'crew', was: 'Crew', now: 'Monster Mixer', line: 'Every monster’s file, careers and mergers', group: 'Company', target: { room: 'crew' }, live: true },
  { id: 'gear-tab', was: 'Gear, Gear tab', now: 'Town › Blacksmith', line: 'Your gear, the Forge and the Treasury in one place', group: 'Money', target: { room: 'gear', gear: 'inventory' }, live: true },
  { id: 'hq', was: 'Company HQ', now: 'Head Office', line: 'The company and its money', group: 'Company', target: { room: 'hq' }, live: true },
  { id: 'company-tab', was: 'Company, Company tab', now: 'Head Office › Rank', line: 'Your rank, promotion and training', group: 'Company', target: { room: 'company' }, live: true },
  { id: 'memo', was: 'Memo from the Board', now: 'Notice Board', line: 'Today’s jobs and rewards', group: 'Company', target: { room: 'notices' }, live: true },
  { id: 'daily-briefing', was: 'Daily Shift Briefing', now: 'Notice Board › Briefing', line: 'Three jobs a day', group: 'Company', target: { room: 'notices' }, feature: 'daily_briefing', live: true },
  { id: 'board-meeting', was: 'Board Meeting drawer', now: 'Notice Board › Board Meetings', line: 'The envelope and its directive', group: 'Company', target: { room: 'notices' }, feature: 'board_meetings', live: true },
  { id: 'rivals', was: 'Rivals, Site Visits', now: 'Competitor Analysis', line: 'Send a beaten hero through a rival dungeon', group: 'Play', target: { room: 'competitor' }, feature: 'site_visits', live: true },
  { id: 'silent-partners', was: 'Silent Partners, Buyout', now: 'Investor Buyout', line: 'Sell the company for partners; start over faster', group: 'Money', target: { room: 'company', company: 'buyout' }, feature: 'buyout', live: true },
  // The merge map (LANGUAGE §2b): hidden until each move lands (its switch, or `true` once its room rebuild is in).
  { id: 'overtime', was: 'Overtime', now: 'Endless Dungeon', line: 'Floor after floor; bank it and stop any time', group: 'Play', live: 'endless' },
  { id: 'hostile-takeover', was: 'Hostile Takeover', now: 'Endless Dungeon', line: 'The raider is every 10th floor', group: 'Play', live: 'endless' },
  { id: 'nemesis', was: 'Nemesis', now: 'Endless Dungeon', line: 'Every 25th floor, with the same memory', group: 'Play', live: 'endless' },
  { id: 'case-files', was: 'Case Files', now: 'Bestiary', line: 'Pages to claim', group: 'Company', live: 'bestiary' },
  { id: 'strategy-board', was: 'Strategy Board', now: 'Head Office › Boardroom', line: 'A section of it', group: 'Company', live: false },
  { id: 'item-audit', was: 'Item Audit', now: 'Blacksmith', line: 'Open an item, then Audit', group: 'Money', live: false },
  { id: 'bones', was: 'Bones', now: 'Gold', line: 'The Blacksmith’s Forge costs gold now', group: 'Money', target: { room: 'gear', gear: 'forge' }, live: 'currencyMerge' },
  { id: 'petty-cash', was: 'Petty Cash, Vending Machine', now: 'Live events', line: 'They come back by rotation', group: 'Money', live: 'liveEvents' },
];
export const MOVE_GROUPS: readonly MoveGroup[] = ['Play', 'Company', 'Money'];

/** The rows this company should see: live in this build, and past their department's opening. */
export function movesFor(c: CompanyState): Move[] {
  return MOVES.filter(m => moveLive(m) && (!m.feature || isUnlocked(c, m.feature)));
}
/** Whether a move has happened in this build (a switch is read live, so the preview build shows them all). */
export function moveLive(m: Move): boolean {
  return typeof m.live === 'string' ? featureOn(m.live) : m.live;
}
