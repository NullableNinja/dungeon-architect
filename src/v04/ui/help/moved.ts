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
  { id: 'hire-tab', was: 'Hire tab', now: 'Town › Tavern', line: 'Also Crew › Hire', group: 'Company', target: { room: 'hire' }, live: true },
  { id: 'gear-tab', was: 'Gear tab', now: 'HQ › Gear', line: 'The Forge and Treasury are in the Town too', group: 'Company', target: { room: 'gear', gear: 'inventory' }, live: true },
  { id: 'company-tab', was: 'Company tab', now: 'HQ › Company', line: 'Rank, training and every department', group: 'Company', target: { room: 'company' }, live: true },
  { id: 'clock-out', was: 'Clock out', now: 'Nowhere: retired', line: 'Your time away is reported when you come back', group: 'Play', live: true },
  // The merge map (LANGUAGE §2b): hidden until each move lands (its switch, or `true` once its room rebuild is in).
  { id: 'overtime', was: 'Overtime', now: 'Endless Dungeon', line: 'Floor after floor; bank it and stop any time', group: 'Play', live: 'endless' },
  { id: 'hostile-takeover', was: 'Hostile Takeover', now: 'Endless Dungeon', line: 'The raider is every 10th floor', group: 'Play', live: 'endless' },
  { id: 'nemesis', was: 'Nemesis', now: 'Endless Dungeon', line: 'Every 25th floor, with the same memory', group: 'Play', live: 'endless' },
  { id: 'competitor-analysis', was: 'Competitor Analysis', now: 'Endless Dungeon', line: 'Rival firms become rival boards', group: 'Play', live: 'endless' },
  { id: 'daily-briefing', was: 'Daily Briefing', now: 'Memo from the Board', line: 'Three goals a day', group: 'Company', live: false },
  { id: 'board-meeting', was: 'Board Meeting', now: 'Memo from the Board', line: 'The envelope and its directive', group: 'Company', live: false },
  { id: 'case-files', was: 'Case Files', now: 'Bestiary', line: 'Pages to claim', group: 'Company', live: 'bestiary' },
  { id: 'strategy-board', was: 'Strategy Board', now: 'Boardroom', line: 'A section of it', group: 'Company', live: false },
  { id: 'item-audit', was: 'Item Audit', now: 'Forge', line: 'A section of it', group: 'Money', live: false },
  { id: 'bones', was: 'Bones', now: 'Gold', line: 'The Forge costs gold now', group: 'Money', target: { room: 'gear', gear: 'forge' }, live: 'currencyMerge' },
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
