// Home is the Town (Package B §2, prototype 01; doc 59): the street as data. Every building's art paths live in ONE
// table (TOWN_ART), keyed by doc 59's ids, so swapping a stand-in for ChatGPT's facade is a one-line change; a file that
// is not there falls back to the stand-in (a CSS papercraft facade with an existing sticker), never a broken image.
// What each facade says comes from the real company state through the same selectors HQ uses. Presentation only.
import type { CompanyState } from '../../engine/company';
import { awaySummary } from '../../engine/away';
import { claimablePages } from '../../engine/album';
import { buyoutShares } from '../../engine/buyout';
import { claimableCount } from '../../engine/daily';
import { dungeonOf, emptyDesks, raidsToClear } from '../../engine/dungeon';
import { hirePrice } from '../../engine/actions';
import { abbreviate } from '../../engine/format';
import { rankTitle } from '../../engine/content';
import { MAX_RANK } from '../../engine/data';
import { reviewRaids } from '../../engine/data05';
import { CAREER_UNLOCK_LEVEL } from '../../engine/careers';
import { envelopesHeld } from '../../engine/boardMeeting';
import { autoMergeMonsters } from '../../engine/staffing';
import { gearBadge } from '../../engine/equip';
import { isUnlocked, opensAtLabel, previewOnly, type FeatureId } from '../../engine/unlocks';
import { chestPrice } from '../../engine/treasury';
import { v05File } from '../artFiles';
import { frontierOf } from '../defend';
import type { NavTarget } from '../rooms';

/** doc 59 §2: the runtime ids (src/v04/art/v05/town/<id>-base.webp, <id>-lit.webp, <id>-<part>-<n>.webp). */
export type TownArtId = 'elevator' | 'tavern' | 'headoffice' | 'noticeboard' | 'mergers' | 'forge' | 'treasury' | 'tempagency' | 'clinic'
  | 'boardroom' | 'training' | 'archive' | 'shareholders' | 'branches';
export type DistrictId = 'main' | 'industrial' | 'uptown';
export const DISTRICTS: readonly { id: DistrictId; name: string; sign: 'signpost-a' | 'signpost-b' | 'signpost-c' }[] = [
  { id: 'main', name: 'Main Street', sign: 'signpost-a' }, { id: 'industrial', name: 'Industrial Park', sign: 'signpost-b' }, { id: 'uptown', name: 'Uptown', sign: 'signpost-c' },
];

/** The stand-in look: a cut-cardstock facade on palette tokens, with one existing sticker (src/v04/art/v05/<sticker>). */
export interface StandIn { sticker: string; roof: 'gable' | 'flat' | 'spire' | 'awning' | 'pediment' | 'none'; wall: string; roofTone: string; trim: string; cols: number; rows: number }
export interface TownArt {
  /** Display size in css px (doc 59 sizes are 2×). */
  w: number; h: number;
  /** doc 59 layers: the animated part and its frame count (driven in code once the files land). */
  part?: [name: string, frames: number];
  standIn: StandIn;
}
/**
 * THE art table. When a doc 59 batch merges, its files are found by id automatically (v05File('town', '<id>-base'));
 * only `standIn` needs deleting once every building in the batch has its facade.
 */
export const TOWN_ART: Record<TownArtId, TownArt> = {
  elevator: { w: 132, h: 293, part: ['dial', 3], standIn: { sticker: 'ui/ui-dungeons', roof: 'flat', wall: 'basalt-hi', roofTone: 'basalt', trim: 'manila-dk', cols: 2, rows: 3 } },
  tavern: { w: 176, h: 276, part: ['mug', 3], standIn: { sticker: 'ui/ui-tavern', roof: 'gable', wall: 'kraft', roofTone: 'wax-dk', trim: 'manila', cols: 3, rows: 1 } },
  headoffice: { w: 180, h: 385, part: ['flag', 2], standIn: { sticker: 'theme/crest', roof: 'spire', wall: 'tomato-dk', roofTone: 'wax-dk', trim: 'manila', cols: 3, rows: 3 } },
  noticeboard: { w: 108, h: 199, part: ['notes', 3], standIn: { sticker: 'ui/emblem-goal_today', roof: 'none', wall: 'kraft-lt', roofTone: 'kraft-dk', trim: 'kraft-dk', cols: 0, rows: 0 } },
  mergers: { w: 148, h: 249, part: ['stamp', 2], standIn: { sticker: 'ui/stamp-merged', roof: 'flat', wall: 'card-edge', roofTone: 'wax-dk', trim: 'teal', cols: 2, rows: 2 } },
  forge: { w: 182, h: 282, part: ['sparks', 3], standIn: { sticker: 'ui/ui-blacksmith', roof: 'gable', wall: 'kraft-dk', roofTone: 'basalt', trim: 'kraft-lt', cols: 2, rows: 1 } },
  treasury: { w: 168, h: 253, part: ['awning', 2], standIn: { sticker: 'ui/chest-supply_closed', roof: 'awning', wall: 'kraft-lt', roofTone: 'mustard', trim: 'kraft-dk', cols: 2, rows: 1 } },
  tempagency: { w: 116, h: 213, part: ['temp', 3], standIn: { sticker: 'company/objective_hire', roof: 'flat', wall: 'manila', roofTone: 'kraft-dk', trim: 'manila-edge', cols: 1, rows: 1 } },
  clinic: { w: 156, h: 249, part: ['steam', 3], standIn: { sticker: 'ui/stat-hp', roof: 'flat', wall: 'page-hi', roofTone: 'teal-dk', trim: 'teal', cols: 2, rows: 1 } },
  boardroom: { w: 164, h: 354, part: ['envelope', 2], standIn: { sticker: 'theme/seal_horn_ember', roof: 'flat', wall: 'blueprint', roofTone: 'blueprint-dk', trim: 'manila', cols: 3, rows: 4 } },
  training: { w: 160, h: 260, part: ['desks', 2], standIn: { sticker: 'ui/stat-promotion', roof: 'gable', wall: 'kraft-lt', roofTone: 'wax-dk', trim: 'page-hi', cols: 2, rows: 1 } },
  archive: { w: 140, h: 253, part: ['drawer', 3], standIn: { sticker: 'ui/ui-handbook', roof: 'flat', wall: 'basalt-hi', roofTone: 'basalt', trim: 'manila-dk', cols: 2, rows: 2 } },
  shareholders: { w: 184, h: 316, part: ['frames', 3], standIn: { sticker: 'ui/ui-gold', roof: 'pediment', wall: 'page', roofTone: 'mustard', trim: 'mustard', cols: 3, rows: 2 } },
  branches: { w: 140, h: 224, standIn: { sticker: 'company/branch_operations', roof: 'flat', wall: 'card-edge-dk', roofTone: 'basalt', trim: 'manila', cols: 2, rows: 2 } },
};
/** The fenced lot (doc 59 `lot`) that stands in for every building that has not opened yet. */
export const LOT_ART = { w: 140, h: 200 } as const;

/** doc 59 runtime files for a building, or undefined while the file is not in the build (the stand-in shows). */
export const townArtUrl = (id: string, layer: 'base' | 'lit' = 'base'): string | undefined => v05File('town', `${id}-${layer}`);
/** The stand-in's sticker (an existing file); undefined only if the art library lost it (the facade still draws). */
export const stickerUrl = (path: string): string | undefined => { const i = path.indexOf('/'); return v05File(path.slice(0, i), path.slice(i + 1)); };

/** What a facade says right now. `free` is a red badge (something free: Priya's rule); `count` is ink (work waiting). */
export interface FacadeState {
  /** "Opens after Dungeon 1" while the building is a fenced lot. */
  locked?: string;
  status: string;
  free?: string;
  count?: string;
  /** A filling bar (raids, reviews), with its words: timers are bars, never red. */
  meter?: { label: string; value: number };
}
export interface Building {
  id: TownArtId;
  name: string;
  /** The office behind the sign (Package B: the sign names what Tommy asked for, the office name underneath). */
  office: string;
  district: DistrictId;
  /** Where a tap goes (an existing screen), or null for a planned building with no screen yet. */
  target: NavTarget | null;
  /** The rollout department that opens it (engine/unlocks.ts); none = open from the first minute. */
  feature?: FeatureId;
  state: (c: CompanyState, now: number, today: string) => FacadeState;
}

const lockOf = (c: CompanyState, id: FeatureId | undefined) => (id && !isUnlocked(c, id) ? opensAtLabel(id) : undefined);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Package B's 13 buildings and the fenced Branch Offices lot, in its three districts, in street order. */
export const BUILDINGS: readonly Building[] = [
  { id: 'elevator', name: 'Elevator', office: 'Down to the dungeons', district: 'main', target: { room: 'dungeons' },
    state: (c, now) => {
      const f = frontierOf(c); const total = raidsToClear(c, f.n); const won = Math.min(total, dungeonOf(c, f.n).raidsWon);
      const away = awaySummary(c, now);
      return { status: f.cleared ? `Every dungeon cleared · replay Dungeon ${f.n}` : `Dungeon ${f.n} · raid ${Math.min(total, won + 1)} of ${total}`,
        free: away.meaningful ? `Collect ${abbreviate(away.gold)}` : undefined,
        meter: f.cleared ? undefined : { label: `${won} of ${total} raids`, value: total ? won / total : 0 } };
    } },
  { id: 'tavern', name: 'Tavern', office: 'Recruiting Office', district: 'main', target: { room: 'hire' },
    state: c => {
      const free = c.tavern.candidates.length > 0 && hirePrice(c) === 0;
      const vouchers = c.exitVouchers ?? 0;
      return { status: c.tavern.candidates.length ? `${plural(c.tavern.candidates.length, 'candidate')} · from ${abbreviate(hirePrice(c))} gold` : 'No candidates today',
        free: free ? 'Free hire' : undefined, count: !free && vouchers > 0 ? plural(vouchers, 'voucher') : undefined };
    } },
  { id: 'mergers', name: 'HR', office: 'Mergers & Acquisitions', district: 'main', target: { room: 'crew' }, feature: 'merging',
    state: c => {
      const ready = c.raid ? 0 : autoMergeMonsters(c).merges.length;
      return { status: ready ? `${plural(ready, 'merger')} ready` : 'No mergers ready', count: ready ? `${ready} ready` : undefined };
    } },
  { id: 'headoffice', name: 'Head Office', office: 'Rank and reviews', district: 'main', target: { room: 'company' },
    state: c => {
      const need = reviewRaids(c.rank); const done = Math.min(need, c.counters.raidsWon);
      return { status: `Rank ${c.rank} · ${rankTitle(c.rank)}`,
        meter: c.rank < MAX_RANK ? { label: `Review ${done} of ${need} raids`, value: need ? done / need : 1 } : undefined };
    } },
  { id: 'noticeboard', name: 'Notice Board', office: 'Daily Briefing', district: 'main', target: { room: 'town', sheet: 'briefing' }, feature: 'daily_briefing',
    state: (c, _now, today) => {
      const ready = c.daily?.date === today ? claimableCount(c) : 0; const all = c.daily?.objectives.length ?? 3; const claimed = c.daily?.date === today ? c.daily.claimed.filter(Boolean).length : 0;
      return { status: ready ? `${plural(ready, 'reward')} to claim` : `${claimed} of ${all} claimed today`, free: ready ? `${ready} to claim` : undefined,
        meter: { label: `${claimed} of ${all} jobs claimed`, value: all ? claimed / all : 0 } };
    } },
  { id: 'forge', name: 'Forge', office: 'Facilities & Maintenance', district: 'industrial', target: { room: 'gear', gear: 'forge' }, feature: 'forge',
    state: c => ({ status: `${abbreviate(c.bones)} bones for upgrades`, count: gearBadge(c) ? 'Gear to equip' : undefined }) },
  { id: 'treasury', name: 'Treasury', office: 'Procurement and chests', district: 'industrial', target: { room: 'gear', gear: 'treasury' }, feature: 'treasury',
    state: c => ({ status: `Supply Crate · ${abbreviate(chestPrice(c, 'supply'))} gold` }) },
  { id: 'tempagency', name: 'Temp Agency', office: 'Temps for empty desks', district: 'industrial', target: { room: 'dungeons' }, feature: 'temp_agency',
    state: c => { const f = frontierOf(c); const empty = c.raid?.dungeon === f.n ? 0 : emptyDesks(dungeonOf(c, f.n), c);
      return { status: empty ? `${plural(empty, 'empty desk')} at Dungeon ${f.n}` : 'Every desk is filled' }; } },
  { id: 'clinic', name: 'Occupational Health', office: 'Plans filed', district: 'industrial', target: null,
    state: () => ({ locked: 'Plans filed · not open yet', status: 'Plans filed · not open yet' }) },
  { id: 'boardroom', name: 'Boardroom', office: 'Souls and the Board', district: 'uptown', target: { room: 'company', company: 'strategy_board' }, feature: 'strategy_board',
    state: (c, now) => {
      const env = isUnlocked(c, 'board_meetings') && !previewOnly(c, 'board_meetings') ? envelopesHeld(c, now) : 0;
      return { status: `${abbreviate(c.souls)} souls${env ? ` · ${plural(env, 'sealed envelope')}` : ''}`, free: env ? `${env} sealed` : undefined };
    } },
  { id: 'training', name: 'Training Centre', office: 'Careers', district: 'uptown', target: { room: 'crew' }, feature: 'careers',
    state: c => { const n = c.monsters.filter(m => !m.career && m.level >= CAREER_UNLOCK_LEVEL).length;
      return { status: n ? `${plural(n, 'monster')} can choose a career` : 'No careers to choose', count: n ? `${n} ready` : undefined }; } },
  { id: 'archive', name: 'Archive', office: 'Case Files', district: 'uptown', target: { room: 'company', company: 'case_files' }, feature: 'case_files',
    state: c => { const n = claimablePages(c).length; return { status: n ? `${plural(n, 'page')} to claim` : 'Every page filed', free: n ? `${plural(n, 'page')}` : undefined }; } },
  { id: 'shareholders', name: 'Shareholder Relations', office: 'Investor Buyout', district: 'uptown', target: { room: 'company', company: 'buyout' }, feature: 'buyout',
    state: c => { const s = buyoutShares(c); return { status: s > 0 ? `Offer: ${plural(s, 'share')}` : 'No offer yet' }; } },
  { id: 'branches', name: 'Branch Offices', office: 'Divisions', district: 'uptown', target: { room: 'dungeons' }, feature: 'divisions',
    state: c => ({ status: `${plural(c.dungeons.length, 'dungeon')} in the portfolio` }) },
];

/** A building's state with its rollout lock applied: a closed department is a fenced lot that says when it opens. */
export function facadeOf(b: Building, c: CompanyState, now: number, today: string): FacadeState {
  const locked = lockOf(c, b.feature);
  if (locked) return { locked, status: locked };
  return b.state(c, now, today);
}

/**
 * The accessible name: everything the facade shows, in its order (the sign, the office, the tags, the bar's words; WCAG
 * 2.5.3, so a voice user can say what they see), then the status ("Tavern, Recruiting Office. Free hire. 3 candidates
 * … Free.").
 */
export function buildingLabel(b: Building, f: FacadeState): string {
  if (f.locked) return `${b.name}: ${f.locked}`;
  return [`${b.name}, ${b.office}`, f.free, f.count, f.meter?.label, f.status].filter(Boolean).join('. ') + (f.free ? '. Free' : '');
}
