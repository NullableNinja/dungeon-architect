// Home is the Town (Redesign v2, town-d; doc 59 art): the places as data. Every place's art lives in ONE table
// (TOWN_ART), keyed by doc 59's ids: the facade (town/<id>-base.webp, edge-free since v0.31.0), the lit overlay and the
// animated parts, whose boxes the art processor writes to artLibrary.json. A file that is not there draws nothing, never
// a broken image. What each place says comes from the real company state through the same selectors HQ uses.
import type { CompanyState } from '../../engine/company';
import { awaySummary } from '../../engine/away';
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

/** A doc 59 runtime file (town/<stem>.webp), or undefined while it is not in the build. */
export const townFile = (stem: string): string | undefined => v05File('town', stem);
/** doc 59 runtime files for a building, or undefined while the file is not in the build (nothing draws). */
export const townArtUrl = (id: string, layer: 'base' | 'lit' = 'base'): string | undefined => townFile(`${id}-${layer}`);
/** A piece's processed boxes (artLibrary.json `town`): its 2× canvas, lit overlay and animated parts. */
export const townPiece = (id: string): TownPiece | undefined => ART_LIBRARY.town?.[id];

/** What a place says right now. `free` is something free to take (a to-do); `count` is work waiting (a to-do). */
export interface FacadeState {
  /** "Opens after Dungeon 1" while the place is closed. */
  locked?: string;
  /** The place card's status line: the one thing to do there, or what it is. */
  status: string;
  /** The place card's second line, when there is a real one. */
  sub?: string;
  free?: string;
  count?: string;
  /** A filling bar (raids, reviews), with its words: timers are bars, never red. */
  meter?: { label: string; value: number };
  /** The frame a `state` part shows (1-based; 0 hides it), e.g. the Treasury's crates or the Boardroom's envelope. */
  frames?: Record<string, number>;
}
export interface Building {
  id: TownArtId;
  /** The place name (LANGUAGE §2, C6): the card, the Directory and the room title all say it. */
  name: string;
  district: DistrictId;
  /** Where Go in goes (an existing screen), or null for a planned place with no screen yet. */
  target: NavTarget | null;
  /** The rollout department that opens it (engine/unlocks.ts); none = open from the first minute. */
  feature?: FeatureId;
  state: (c: CompanyState, now: number, today: string) => FacadeState;
}

const lockOf = (c: CompanyState, id: FeatureId | undefined) => (id && !isUnlocked(c, id) ? opensAtLabel(id) : undefined);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Redesign v2 (town-d, LANGUAGE §2b): 13 places in three districts, in street order. The merge map folds the Archive
 * (Case Files) into the Memo from the Board; until the Memo room lands, the Memo is the Daily Briefing and Case Files
 * stay on HQ.
 */
export const BUILDINGS: readonly Building[] = [
  { id: 'elevator', name: 'Dungeons', district: 'main', target: { room: 'dungeons' },
    state: (c, now) => {
      const f = frontierOf(c); const total = raidsToClear(c, f.n); const won = Math.min(total, dungeonOf(c, f.n).raidsWon);
      const away = awaySummary(c, now);
      return { status: f.cleared ? `Every dungeon cleared · replay Dungeon ${f.n}` : `Dungeon ${f.n} · raid ${Math.min(total, won + 1)} of ${total}`,
        free: away.meaningful ? `Collect ${abbreviate(away.gold)} gold` : undefined,
        sub: away.meaningful ? undefined : c.dungeons.some(d => d.manager) ? 'Supervisors keep earning while you’re away' : undefined,
        meter: f.cleared ? undefined : { label: `${won} of ${total} raids`, value: total ? won / total : 0 } };
    } },
  { id: 'tavern', name: 'Tavern', district: 'main', target: { room: 'hire' },
    state: c => {
      const free = c.tavern.candidates.length > 0 && hirePrice(c) === 0;
      const n = c.tavern.candidates.length;
      return { status: n ? `${plural(n, 'candidate')} · ${free ? 'next hire free' : `from ${abbreviate(hirePrice(c))} gold`}` : 'No candidates today',
        free: free ? 'Free hire' : undefined };
    } },
  // Package D §10: Head Office is HQ's building, so it opens the HQ desk and carries the in-tray count.
  { id: 'headoffice', name: 'Head Office', district: 'main', target: { room: 'hq' },
    state: (c, now, today) => {
      const need = reviewRaids(c.rank); const done = Math.min(need, c.counters.raidsWon);
      const tray = inTray(c, now, today).length;
      const review = c.rank < MAX_RANK ? `Review: ${done} of ${need} raids` : undefined;
      return { status: `Rank ${c.rank} · ${rankTitle(c.rank)}`, free: tray ? `${tray} in the in-tray` : undefined, sub: tray ? `${plural(tray, 'thing')} in the in-tray${review ? ` · ${review}` : ''}` : review,
        meter: review ? { label: review, value: need ? done / need : 1 } : undefined };
    } },
  { id: 'noticeboard', name: 'Memo from the Board', district: 'main', target: { room: 'town', sheet: 'briefing' }, feature: 'daily_briefing',
    state: (c, _now, today) => {
      const ready = c.daily?.date === today ? claimableCount(c) : 0; const all = c.daily?.objectives.length ?? 3; const claimed = c.daily?.date === today ? c.daily.claimed.filter(Boolean).length : 0;
      return { status: ready ? `${plural(ready, 'reward')} to claim` : `${claimed} of ${all} jobs claimed today`, free: ready ? `${ready} to claim` : undefined,
        sub: ready ? 'Claim it before the day ends' : undefined,
        meter: { label: `${claimed} of ${all} jobs claimed`, value: all ? claimed / all : 0 }, frames: { notes: Math.min(3, Math.max(0, all - claimed)) } };
    } },
  { id: 'mergers', name: 'HR', district: 'main', target: { room: 'crew' }, feature: 'merging',
    state: c => {
      const ready = c.raid ? 0 : autoMergeMonsters(c).merges.length;
      return { status: ready ? `${plural(ready, 'merger')} ready` : 'No mergers ready', count: ready ? `${ready} ready` : undefined, sub: ready ? 'Three of a kind make one stronger' : undefined };
    } },
  { id: 'forge', name: 'Forge', district: 'industrial', target: { room: 'gear', gear: 'forge' }, feature: 'forge',
    state: c => { const equip = gearBadge(c);
      return { status: equip ? 'Better gear to equip' : 'Upgrade and merge your gear', count: equip ? 'Gear to equip' : undefined,
        sub: `${plural(c.inventory.length, 'item')} in the stockroom` }; } },
  { id: 'treasury', name: 'Treasury', district: 'industrial', target: { room: 'gear', gear: 'treasury' }, feature: 'treasury',
    state: c => { const price = chestPrice(c, 'supply');
      return { status: `Supply Crate · ${abbreviate(price)} gold`, frames: { crates: price > 0 ? Math.min(3, Math.floor(c.gold / price)) : 3 } }; } },
  { id: 'tempagency', name: 'Temp Agency', district: 'industrial', target: { room: 'dungeons' }, feature: 'temp_agency',
    state: c => { const f = frontierOf(c); const empty = c.raid?.dungeon === f.n ? 0 : emptyDesks(dungeonOf(c, f.n), c);
      return { status: empty ? `${plural(empty, 'empty post')} at Dungeon ${f.n}` : 'Every post is filled', sub: empty ? 'A temp fills a post for one raid' : undefined }; } },
  { id: 'clinic', name: 'Occupational Health', district: 'industrial', target: null,
    state: () => ({ locked: 'Plans filed · not open yet', status: 'Plans filed · not open yet', frames: { cots: 1 } }) },
  { id: 'boardroom', name: 'Boardroom', district: 'uptown', target: { room: 'company', company: 'strategy_board' }, feature: 'strategy_board',
    state: (c, now) => {
      const env = isUnlocked(c, 'board_meetings') && !previewOnly(c, 'board_meetings') ? envelopesHeld(c, now) : 0;
      return { status: `${abbreviate(c.souls)} souls${env ? ` · ${plural(env, 'sealed envelope')}` : ''}`, free: env ? `${env} sealed` : undefined,
        frames: { envelope: env ? 1 : 2 } }; // sealed while one waits, else the open one
    } },
  { id: 'training', name: 'Careers', district: 'uptown', target: { room: 'crew' }, feature: 'careers',
    state: c => { const n = c.monsters.filter(m => !m.career && m.level >= CAREER_UNLOCK_LEVEL).length;
      return { status: n ? `${plural(n, 'career')} to choose` : 'No careers to choose', count: n ? `${n} ready` : undefined, frames: { desks: n ? 2 : 1 } }; } },
  { id: 'shareholders', name: 'Buyout', district: 'uptown', target: { room: 'company', company: 'buyout' }, feature: 'buyout',
    state: c => { const s = buyoutShares(c);
      return { status: s > 0 ? `Offer: ${plural(s, 'partner')}` : 'No offer yet', frames: { frames: 1 + Math.min(2, c.buyouts ?? 0) } }; } }, // a portrait per buyout
  { id: 'branches', name: 'Branch Offices', district: 'uptown', target: { room: 'dungeons' }, feature: 'divisions',
    state: c => ({ status: `${plural(c.dungeons.length, 'dungeon')} in the portfolio` }) },
];

/** A building's state with its rollout lock applied: a closed department is a fenced lot that says when it opens. */
export function facadeOf(b: Building, c: CompanyState, now: number, today: string): FacadeState {
  const locked = lockOf(c, b.feature);
  if (locked) return { locked, status: locked };
  return b.state(c, now, today);
}

/** To-dos at a place: something free or work waiting counts one; a closed place has none. */
export const todoOf = (f: FacadeState): number => (f.locked ? 0 : (f.free ? 1 : 0) + (f.count ? 1 : 0));

/** The accessible name: the place, then everything its card says, in order (WCAG 2.5.3). */
export function buildingLabel(b: Building, f: FacadeState): string {
  if (f.locked) return `${b.name}: ${f.locked}`;
  return [b.name, f.status, f.free, f.count, f.sub].filter(Boolean).join('. ');
}
