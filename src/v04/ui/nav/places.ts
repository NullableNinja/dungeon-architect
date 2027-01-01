/**
 * The places a player can look up, one name each (navigation case study, rule 7: "one name per feature"; Phase 3, the lead,
 * 2026-12-27: "generate the A–Z from the route table, so names and routes have one source"). K1 owns this file.
 *
 * Keyed by the route table's ids (src/v04/ui/nav/routes.ts, Q3): a row whose id is here takes its `name` from here, and the
 * Everything A to Z index (rooms.ts `EVERYTHING`) is generated from here, so a place's name in the A to Z, the route table
 * and its tests can never drift apart. It stays light (no route prose), because the A to Z is in the entry chunk.
 * - `where`: the one line the A to Z shows under the name (how to get there);
 * - `go`: where its row takes you; `feature`: the unlock that must be open first (the row shows when it opens until then);
 * - `also`: older or everyday names a player may search for (the Menu's search and the A to Z match them too);
 * - `on`: a v1.0 switch (engine/features.ts) the place needs; while it is off the A to Z and search leave the row out.
 */
import type { FeatureId } from '../../engine/unlocks';
import type { FeatureSwitch } from '../../engine/features';
import type { NavTarget } from '../rooms';

export interface Place { name: string; where: string; go: NavTarget; feature?: FeatureId; also?: readonly string[]; on?: FeatureSwitch }

export const PLACES = {
  equip_best: { name: 'Equip best', where: 'Blacksmith › Equip best, or a monster’s file', go: { room: 'gear', gear: 'inventory' }, also: ['Auto-equip and loadouts'] },
  settings: { name: 'Settings', where: 'Menu (top right) › Settings', go: { room: 'hq', sheet: 'settings' }, also: ['Backups and restore', 'Settings (sound, vibration, motion, text)'] },
  blacksmith: { name: 'Blacksmith', where: 'Town, or Head Office', go: { room: 'gear', gear: 'inventory' }, also: ['Blacksmith (your gear, the Forge, the Treasury)', 'Inventory'] },
  board_meeting: { name: 'Board Meeting', where: 'Town › Notice Board', go: { room: 'notices' }, feature: 'board_meetings', also: ['Board Meeting envelopes'] },
  directors: { name: 'Board of Directors', where: 'Head Office › Boardroom', go: { room: 'hq', section: 'boardroom' }, feature: 'directors' },
  manage: { name: 'Room and trap upgrades', where: 'Dungeons › tap a room or trap', go: { room: 'dungeons' }, also: ['Boss rooms and staffing'] },
  branches: { name: 'Branch Offices', where: 'Head Office › Branch Offices, or the Town', go: { room: 'branches' }, also: ['Branch Offices (supervisors, Level up best)'] },
  briefing: { name: 'Briefing', where: 'Town › Notice Board', go: { room: 'notices' }, feature: 'daily_briefing', also: ['Briefing (today’s three jobs)'] },
  careers: { name: 'Careers', where: 'Monster Mixer › open a monster (level 10+)', go: { room: 'crew' }, feature: 'careers' },
  case_files: { name: 'Case Files', where: 'Tavern › Case Files', go: { room: 'tavern', section: 'case_files' }, feature: 'case_files' },
  collect: { name: 'Collect supervisor income', where: 'Dungeons › Supervisor chip, or Collect near Defend', go: { room: 'dungeons' } },
  competitor: { name: 'Competitor Analysis', where: 'Tavern › Competitor Analysis, or the Town', go: { room: 'competitor' }, feature: 'site_visits' },
  raid: { name: 'Raid', where: 'Defend (Resume) on every screen', go: { room: 'dungeons' }, also: ['Defend (open for raids)', 'Raid in progress'] },
  divisions: { name: 'Divisions', where: 'Dungeons › division tabs at the top', go: { room: 'dungeons' }, feature: 'divisions' },
  portfolio: { name: 'Dungeon portfolio', where: 'Dungeons › All', go: { room: 'dungeons' }, also: ['Dungeon portfolio (all dungeons)'] },
  handbook: { name: 'Employee Handbook', where: 'Menu › Handbook, or ? on a screen', go: { room: 'hq', sheet: 'handbook' } },
  exit_interviews: { name: 'Exit Interview vouchers', where: 'Monster Mixer › Recruit', go: { room: 'crew' } },
  forge: { name: 'Forge', where: 'Blacksmith › Forge', go: { room: 'gear', gear: 'forge' }, feature: 'forge', also: ['Forge (upgrade, reforge, salvage, merge gear)'] },
  headoffice: { name: 'Head Office', where: 'Town, or the HQ button', go: { room: 'hq' }, also: ['Head Office (rank and departments)'] },
  contracts: { name: 'Hiring Contracts', where: 'Monster Mixer › Recruit', go: { room: 'crew' }, feature: 'contracts' },
  mixer: { name: 'Monster Mixer', where: 'The Crew button, or the Town', go: { room: 'crew' }, also: ['Hiring monsters', 'Monster Mixer (every monster’s file)'] },
  buyout: { name: 'Investor Buyout', where: 'Head Office › Investors', go: { room: 'hq', section: 'investors' }, feature: 'buyout' },
  item_audits: { name: 'Item Audits', where: 'Blacksmith › Audits', go: { room: 'gear', gear: 'inventory' }, feature: 'item_audits' },
  mergers: { name: 'Mergers', where: 'Monster Mixer › open a monster', go: { room: 'crew' }, feature: 'merging', also: ['Mergers (monsters)'] },
  noticeboard: { name: 'Notice Board', where: 'Town › Notice Board', go: { room: 'notices' }, also: ['Notice Board (Briefing, Board Meetings, memos)'] },
  orientation: { name: 'Orientation replay', where: 'Menu › Handbook', go: { room: 'hq', sheet: 'handbook' } },
  monster_file: { name: 'Monster file', where: 'Monster Mixer › tap a monster', go: { room: 'crew' }, also: ['Personnel files'] },
  rank: { name: 'Rank', where: 'Tap your rank (top left), or Head Office › Rank', go: { room: 'hq', section: 'rank' }, also: ['Rank, promotion and company training'] },
  red_tape: { name: 'Red Tape', where: 'During a raid, after the die lands', go: { room: 'dungeons' }, feature: 'red_tape' },
  // S6 (audit A35, M-01; the lead, 2026-12-28): dungeon Replay, and the preview places, can be found by name.
  replay: { name: 'Replay', where: 'Dungeons › a cleared dungeon › Replay', go: { room: 'dungeons' }, also: ['Replay raid', 'Farm a cleared dungeon', 'Redo a raid', 'Play again'] },
  store: { name: 'Store', where: 'Town › Store', go: { room: 'town' }, on: 'store', also: ['Shop'] },
  bestiary: { name: 'Bestiary', where: 'Town › Tavern › Bestiary', go: { room: 'tavern' }, on: 'bestiary', also: ['Monster book', 'Field guide'] },
  events: { name: 'Events', where: 'Town › Events', go: { room: 'town' }, on: 'liveEvents', also: ['Live events', 'Season'] },
  endless: { name: 'Endless Dungeon', where: 'Town › Dungeons › Endless Dungeon', go: { room: 'town' }, on: 'endless' },
  remodel: { name: 'Remodel', where: 'Dungeons › Remodel chip', go: { room: 'dungeons' }, feature: 'remodel', also: ['Remodel (change a floor plan)'] },
  staffing: { name: 'Staffing plan', where: 'Monster Mixer › Staffing, or Dungeons › Staffing chip', go: { room: 'crew', section: 'staffing' } },
  boardroom: { name: 'Boardroom', where: 'Head Office › Boardroom', go: { room: 'hq', section: 'boardroom' }, feature: 'strategy_board', also: ['Strategy Board and Fine-Tuning'] },
  supervisors: { name: 'Supervisors', where: 'Dungeons › Supervisor chip', go: { room: 'dungeons' } },
  tavern: { name: 'Tavern', where: 'Town › Tavern', go: { room: 'tavern' }, also: ['Tavern (adventurers, Competitor Analysis, Case Files)'] },
  trial_shifts: { name: 'Trial shifts', where: 'Monster Mixer › Trial shifts, or Dungeons › More', go: { room: 'crew' }, feature: 'temp_agency', also: ['Temp Agency (temps for one raid)'] },
  town: { name: 'Town', where: 'The Town tab', go: { room: 'town' }, also: ['Town (home): every building'] },
  treasury: { name: 'Treasury', where: 'Blacksmith › Treasury, or the Town', go: { room: 'gear', gear: 'treasury' }, feature: 'treasury', also: ['Treasury (chests)'] },
  wallet: { name: 'Wallet', where: 'Tap a currency at the top (all four are inside)', go: { room: 'town' }, also: ['Wallet: where to earn and spend'] },
} as const satisfies Record<string, Place>;
export type PlaceId = keyof typeof PLACES;
/** A place's one name, for the route table and anywhere else that names it. */
export const placeName = (id: PlaceId): string => PLACES[id].name;
