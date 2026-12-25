// Home is the Town (Package B §2, prototype 01; doc 59): the street as data. Every building's art lives in ONE table
// (TOWN_ART), keyed by doc 59's ids: the facade (town/<id>-base.webp, its die-cut edge baked), the lit overlay and the
// animated parts, whose boxes the art processor writes to artLibrary.json. A file that is not there draws nothing (the
// sign and the tags still do), never a broken image.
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
import { ART_LIBRARY, type TownPiece } from '../../engine/artLibrary';
import { v05File } from '../artFiles';
import { frontierOf } from '../defend';
import { inTray } from '../hq/inTray';
import type { NavTarget } from '../rooms';

/** doc 59 §2: the runtime ids (src/v04/art/v05/town/<id>-base.webp, <id>-lit.webp, <id>-<part>-<n>.webp). */
export type TownArtId = 'elevator' | 'tavern' | 'headoffice' | 'noticeboard' | 'mergers' | 'forge' | 'treasury' | 'tempagency' | 'clinic'
  | 'boardroom' | 'training' | 'archive' | 'shareholders' | 'branches';
export type DistrictId = 'main' | 'industrial' | 'uptown';
export const DISTRICTS: readonly { id: DistrictId; name: string; sign: 'signpost-a' | 'signpost-b' | 'signpost-c' }[] = [
  { id: 'main', name: 'Main Street', sign: 'signpost-a' }, { id: 'industrial', name: 'Industrial Park', sign: 'signpost-b' }, { id: 'uptown', name: 'Uptown', sign: 'signpost-c' },
];

/**
 * How a doc 59 animated part moves (driven in town.css; every motion sleeps under Reduced motion, frame 1 showing):
 * - `cycle`: its frames swap on a timer (`slow`: half the pace);
 * - `busy`: it cycles only while the building has work waiting (a tag on the facade), else rests on frame 1;
 * - `smoke`: its frames rise and fade in turn (opacity and translate);
 * - `state`: the facade's state picks the frame (FacadeState.frames; 0 hides the part).
 */
export interface TownPart { name: string; motion: 'cycle' | 'busy' | 'smoke' | 'state'; slow?: boolean }
export interface TownArt {
  /** Display size in css px (doc 59 sizes are 2×). */
  w: number; h: number;
  /** doc 59's animated parts, in paint order. */
  parts?: readonly TownPart[];
}
/** THE art table: doc 59's ids, display sizes and how each animated part moves. The files are found by id. */
export const TOWN_ART: Record<TownArtId, TownArt> = {
  elevator: { w: 132, h: 293, parts: [{ name: 'dial', motion: 'cycle', slow: true }] },
  tavern: { w: 176, h: 276, parts: [{ name: 'smoke', motion: 'smoke' }, { name: 'mug', motion: 'cycle', slow: true }] },
  headoffice: { w: 180, h: 385, parts: [{ name: 'flag', motion: 'cycle' }, { name: 'timeclock', motion: 'cycle', slow: true }] },
  noticeboard: { w: 108, h: 199, parts: [{ name: 'notes', motion: 'state' }] },
  mergers: { w: 148, h: 249, parts: [{ name: 'stamp', motion: 'busy' }] },
  forge: { w: 182, h: 282, parts: [{ name: 'smoke', motion: 'smoke' }, { name: 'sparks', motion: 'cycle' }] },
  treasury: { w: 168, h: 253, parts: [{ name: 'awning', motion: 'cycle', slow: true }, { name: 'crates', motion: 'state' }] },
  tempagency: { w: 116, h: 213, parts: [{ name: 'temp', motion: 'cycle', slow: true }] },
  clinic: { w: 156, h: 249, parts: [{ name: 'steam', motion: 'smoke' }, { name: 'cots', motion: 'state' }] },
  boardroom: { w: 164, h: 354, parts: [{ name: 'envelope', motion: 'state' }] },
  training: { w: 160, h: 260, parts: [{ name: 'desks', motion: 'state' }] },
  archive: { w: 140, h: 253, parts: [{ name: 'drawer', motion: 'busy' }] },
  shareholders: { w: 184, h: 316, parts: [{ name: 'frames', motion: 'state' }] },
  branches: { w: 140, h: 224 },
};
/** The fenced lot (doc 59 `lot`) that stands in for every building that has not opened yet. */
export const LOT_ART = { w: 140, h: 200 } as const;
/** Street furniture (doc 59 T1), display px: the district signposts, the lamp posts and the bench. */
export const PROP_ART = { signpost: { w: 80, h: 150 }, lamp: { w: 48, h: 180 }, bench: { w: 100, h: 60 } } as const;

/** A doc 59 runtime file (town/<stem>.webp), or undefined while it is not in the build. */
export const townFile = (stem: string): string | undefined => v05File('town', stem);
/** doc 59 runtime files for a building, or undefined while the file is not in the build (nothing draws). */
export const townArtUrl = (id: string, layer: 'base' | 'lit' = 'base'): string | undefined => townFile(`${id}-${layer}`);
/** A piece's processed boxes (artLibrary.json `town`): its 2× canvas, lit overlay and animated parts. */
export const townPiece = (id: string): TownPiece | undefined => ART_LIBRARY.town?.[id];

/** What a facade says right now. `free` is a red badge (something free: Priya's rule); `count` is ink (work waiting). */
export interface FacadeState {
  /** "Opens after Dungeon 1" while the building is a fenced lot. */
  locked?: string;
  status: string;
  free?: string;
  count?: string;
  /** A filling bar (raids, reviews), with its words: timers are bars, never red. */
  meter?: { label: string; value: number };
  /** The frame a `state` part shows (1-based; 0 hides it), e.g. the Treasury's crates or the Boardroom's envelope. */
  frames?: Record<string, number>;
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
  // Package D §10 (prototype 08 note): Head Office is HQ's building, so it opens the HQ desk and carries the in-tray count.
  { id: 'headoffice', name: 'Head Office', office: 'Rank and reviews', district: 'main', target: { room: 'hq' },
    state: (c, now, today) => {
      const need = reviewRaids(c.rank); const done = Math.min(need, c.counters.raidsWon);
      const tray = inTray(c, now, today).length;
      return { status: `Rank ${c.rank} · ${rankTitle(c.rank)}`, free: tray ? `${tray} in the in-tray` : undefined,
        meter: c.rank < MAX_RANK ? { label: `Review ${done} of ${need} raids`, value: need ? done / need : 1 } : undefined };
    } },
  { id: 'noticeboard', name: 'Notice Board', office: 'Daily Briefing', district: 'main', target: { room: 'town', sheet: 'briefing' }, feature: 'daily_briefing',
    state: (c, _now, today) => {
      const ready = c.daily?.date === today ? claimableCount(c) : 0; const all = c.daily?.objectives.length ?? 3; const claimed = c.daily?.date === today ? c.daily.claimed.filter(Boolean).length : 0;
      return { status: ready ? `${plural(ready, 'reward')} to claim` : `${claimed} of ${all} claimed today`, free: ready ? `${ready} to claim` : undefined,
        meter: { label: `${claimed} of ${all} jobs claimed`, value: all ? claimed / all : 0 }, frames: { notes: Math.min(3, Math.max(0, all - claimed)) } };
    } },
  { id: 'forge', name: 'Forge', office: 'Facilities & Maintenance', district: 'industrial', target: { room: 'gear', gear: 'forge' }, feature: 'forge',
    state: c => ({ status: `${abbreviate(c.bones)} bones for upgrades`, count: gearBadge(c) ? 'Gear to equip' : undefined }) },
  { id: 'treasury', name: 'Treasury', office: 'Procurement and chests', district: 'industrial', target: { room: 'gear', gear: 'treasury' }, feature: 'treasury',
    state: c => { const price = chestPrice(c, 'supply');
      return { status: `Supply Crate · ${abbreviate(price)} gold`, frames: { crates: price > 0 ? Math.min(3, Math.floor(c.gold / price)) : 3 } }; } },
  { id: 'tempagency', name: 'Temp Agency', office: 'Temps for empty desks', district: 'industrial', target: { room: 'dungeons' }, feature: 'temp_agency',
    state: c => { const f = frontierOf(c); const empty = c.raid?.dungeon === f.n ? 0 : emptyDesks(dungeonOf(c, f.n), c);
      return { status: empty ? `${plural(empty, 'empty desk')} at Dungeon ${f.n}` : 'Every desk is filled' }; } },
  { id: 'clinic', name: 'Occupational Health', office: 'Plans filed', district: 'industrial', target: null,
    state: () => ({ locked: 'Plans filed · not open yet', status: 'Plans filed · not open yet', frames: { cots: 1 } }) },
  { id: 'boardroom', name: 'Boardroom', office: 'Souls and the Board', district: 'uptown', target: { room: 'company', company: 'strategy_board' }, feature: 'strategy_board',
    state: (c, now) => {
      const env = isUnlocked(c, 'board_meetings') && !previewOnly(c, 'board_meetings') ? envelopesHeld(c, now) : 0;
      return { status: `${abbreviate(c.souls)} souls${env ? ` · ${plural(env, 'sealed envelope')}` : ''}`, free: env ? `${env} sealed` : undefined,
        frames: { envelope: env ? 1 : 2 } }; // sealed while one waits, else the open one
    } },
  { id: 'training', name: 'Training Centre', office: 'Careers', district: 'uptown', target: { room: 'crew' }, feature: 'careers',
    state: c => { const n = c.monsters.filter(m => !m.career && m.level >= CAREER_UNLOCK_LEVEL).length;
      return { status: n ? `${plural(n, 'monster')} can choose a career` : 'No careers to choose', count: n ? `${n} ready` : undefined, frames: { desks: n ? 2 : 1 } }; } },
  { id: 'archive', name: 'Archive', office: 'Case Files', district: 'uptown', target: { room: 'company', company: 'case_files' }, feature: 'case_files',
    state: c => { const n = claimablePages(c).length; return { status: n ? `${plural(n, 'page')} to claim` : 'Every page filed', free: n ? `${plural(n, 'page')}` : undefined }; } },
  { id: 'shareholders', name: 'Shareholder Relations', office: 'Investor Buyout', district: 'uptown', target: { room: 'company', company: 'buyout' }, feature: 'buyout',
    state: c => { const s = buyoutShares(c);
      return { status: s > 0 ? `Offer: ${plural(s, 'share')}` : 'No offer yet', frames: { frames: 1 + Math.min(2, c.buyouts ?? 0) } }; } }, // a portrait per buyout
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
