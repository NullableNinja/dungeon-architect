// Home is the Town (Redesign v2, town-d; doc 59 art): the places as data. Every place's art lives in ONE table
// (the art library, ART_LIBRARY.town), keyed by doc 59's ids: the facade (town/<id>-base.webp, edge-free since v0.31.0), the lit overlay and the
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
import { canPromote } from '../../engine/economy';
import { reviewRaids } from '../../engine/data05';
import { CAREER_UNLOCK_LEVEL } from '../../engine/careers';
import { envelopesHeld } from '../../engine/boardMeeting';
import { autoMergeMonsters } from '../../engine/staffing';
import { gearBadge } from '../../engine/equip';
import { isUnlocked, opensAtLabel, previewOnly, type FeatureId } from '../../engine/unlocks';
import { chestPrice } from '../../engine/treasury';
import { ART_LIBRARY, type TownBox, type TownPiece } from '../../engine/artLibrary';
import { v05File } from '../artFiles';
import { frontierOf } from '../defend';
import { DEFAULT_WINDOW, levelAllPlan, totalTakings } from '../../engine/branches';
import { TOWN_EXTRAS } from './extras';
import { vouchersHeld } from '../../engine/siteVisitSave';
import { todaysJobLine } from '../../engine/liveEvents/summary';
import type { NavTarget } from '../rooms';

/** doc 59 §2: the runtime ids (src/v04/art/v05/town/<id>-base.webp, <id>-lit.webp, <id>-<part>-<n>.webp). */
export type TownArtId = 'elevator' | 'tavern' | 'headoffice' | 'noticeboard' | 'mergers' | 'forge' | 'treasury' | 'tempagency' | 'clinic'
  | 'boardroom' | 'training' | 'archive' | 'shareholders' | 'branches'
  /** v1.0 features, places since Tommy's ruling (art: A1 batches S4/S5; a stand-in until then) */
  | 'events' | 'store' | 'bestiary' | 'endless'
  /** the Monster Mixer (the six buildings; A1 batch S7, Codex #93) */
  | 'mixer'
  /** Competitor Analysis (Site Visits), a place since Tommy's "why can't I do competitor analysis?" (a stand-in until art) */
  | 'competitor';
export type DistrictId = 'main' | 'industrial' | 'uptown';
export const DISTRICTS: readonly { id: DistrictId; name: string; sign: 'signpost-a' | 'signpost-b' | 'signpost-c' }[] = [
  { id: 'main', name: 'Main Street', sign: 'signpost-a' }, { id: 'industrial', name: 'Industrial Park', sign: 'signpost-b' }, { id: 'uptown', name: 'Uptown', sign: 'signpost-c' },
];

/**
 * How an animated part moves, by its NAME (driven in town.css; every motion sleeps under Reduced motion, frame 1 showing).
 * Which parts a facade has, their boxes and frame counts, come from the art library (`ART_LIBRARY.town[id].parts`), so
 * the doc 59 set (T) and the S1–S3 repaint (S) both work without a code change. An unknown part name cycles.
 * - `cycle`: its frames swap on a timer (`slow`: half the pace);
 * - `busy`: it cycles only while the place has work waiting, else rests on frame 1;
 * - `smoke`: its frames rise and fade in turn;
 * - `state`: the place's state picks the frame (FacadeState.frames; 0 hides the part).
 */
export interface PartMotion { motion: 'cycle' | 'busy' | 'smoke' | 'state'; slow?: boolean }
export const PART_MOTION: Record<string, PartMotion> = {
  smoke: { motion: 'smoke' }, steam: { motion: 'smoke' }, rise: { motion: 'smoke' },
  dial: { motion: 'cycle', slow: true }, mug: { motion: 'cycle', slow: true }, timeclock: { motion: 'cycle', slow: true }, awning: { motion: 'cycle', slow: true },
  temp: { motion: 'cycle', slow: true }, flag: { motion: 'cycle' }, sparks: { motion: 'cycle' }, drift: { motion: 'cycle', slow: true },
  stamp: { motion: 'busy' }, drawer: { motion: 'busy' }, shred: { motion: 'busy' }, // A1 (S7, 2026-12-27): the Events shredder (#144) runs only while rewards wait
  notes: { motion: 'state' }, crates: { motion: 'state' }, cots: { motion: 'state' }, envelope: { motion: 'state' }, desks: { motion: 'state' }, frames: { motion: 'state' },
};
export const partMotion = (name: string): PartMotion => PART_MOTION[name] ?? { motion: 'cycle' };
/** The art library's boxes for a piece, with the S repaint's door and emblem when the processor wrote them. */
export type TownPieceArt = TownPiece & { door?: TownBox; emblem?: TownBox };

/** A doc 59 runtime file (town/<stem>.webp), or undefined while it is not in the build. */
export const townFile = (stem: string): string | undefined => v05File('town', stem);
/** doc 59 runtime files for a building, or undefined while the file is not in the build (nothing draws). A repaint batch
 * that ships under town/repaint/ (Codex #91: the Store, Bestiary, Endless) is read from there until it is moved up. */
export const townArtUrl = (id: string, layer: 'base' | 'lit' = 'base'): string | undefined => townFile(`${id}-${layer}`) ?? townFile(`repaint/${id}-${layer}`);
/**
 * The S repaint's canvas (600×900, a full painted lit layer, door and emblem), for a facade whose files are in the build
 * but whose boxes the art processor has not written to artLibrary.json yet (the Mixer, the S5 batch). The library's
 * own entry wins as soon as it exists.
 */
const REPAINT_CANVAS: TownPieceArt = { w: 600, h: 900, top: 25, lit: { x: 0, y: 0, w: 600, h: 900 }, door: { x: 250, y: 680, w: 110, h: 190 } } as TownPieceArt;
/** A piece's processed boxes (artLibrary.json `town`): its 2× canvas, lit overlay and animated parts. */
export const townPiece = (id: string): TownPieceArt | undefined =>
  ART_LIBRARY.town?.[id] ?? (id !== 'lot' && townArtUrl(id) ? REPAINT_CANVAS : undefined);
/** The art a place draws: the S repaint's single `memo` facade replaces the Notice Board (and the Archive) when it lands. */
export const artIdOf = (id: TownArtId | 'lot'): string => (id === 'noticeboard' && townPiece('memo') ? 'memo' : townPiece(id) ? id : 'lot');
/**
 * BL1 (Codex #171/#172, A1 2026-12-27): a building's facade for its level: `<art>-l3` for Lv 3–4, `<art>-l5` for Lv 5,
 * on the master's canvas, ground line and sign. A stage not in the build falls back a stage, then to the master. `level`
 * comes from the card's `lv`, which only `buildingLevels` sets (town/levels.ts), so with the switch off this is the master.
 */
export const stageArtId = (art: string, level?: number): string => {
  if (!level || level < 3 || art === 'lot') return art;
  const has = (s: string) => !!ART_LIBRARY.town?.[s] && !!townArtUrl(s);
  if (level >= 5 && has(`${art}-l5`)) return `${art}-l5`;
  return has(`${art}-l3`) ? `${art}-l3` : art;
};
/** A place whose own facade has not landed yet draws the lot as a neutral stand-in, its name on the blank board. */
export const standsIn = (id: TownArtId | 'lot'): boolean => id !== 'lot' && artIdOf(id) === 'lot';

/** What a place says right now. `free` is something free to take (a to-do); `count` is work waiting (a to-do). */
export interface FacadeState {
  /** "Opens after Dungeon 1" while the place is closed. */
  locked?: string;
  /** Not on the street or in the Directory at all (a v1.0 feature whose switch is off). */
  hidden?: boolean;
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
  /** A v1.0 feature place: Go in opens it the way its Directory row does (town/extras.ts). */
  extra?: string;
  /** Runs just before Go in navigates (e.g. asks the Company room to open its Branch Offices sheet). */
  prepare?: () => void;
  /** The rollout department that opens it (engine/unlocks.ts); none = open from the first minute. */
  feature?: FeatureId;
  state: (c: CompanyState, now: number, today: string) => FacadeState;
}

/** A feature place's card from its Directory row (one definition): hidden while its switch is off. */
const extraState = (id: string) => (c: CompanyState): FacadeState => {
  const x = TOWN_EXTRAS.find(e => e.id === id)!;
  let shown = false; try { shown = x.shown(c); } catch { shown = false; }
  if (!shown) return { hidden: true, status: '' };
  const t = x.todo(c);
  return { status: x.line(c), free: t ? `${t} to claim` : undefined };
};
const lockOf = (c: CompanyState, id: FeatureId | undefined) => (id && !isUnlocked(c, id) ? opensAtLabel(id) : undefined);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const supervisors = (c: CompanyState) => c.dungeons.filter(d => d.manager).length;

/**
 * Redesign v2 (town-d, LANGUAGE §2b): 13 places in three districts, in street order (by importance: Tommy, 2026-12-26). The merge map folds the Archive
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
        sub: away.meaningful ? undefined : supervisors(c) ? `${plural(supervisors(c), 'supervisor')} on duty` : undefined,
        meter: f.cleared ? undefined : { label: `${won} of ${total} raids`, value: total ? won / total : 0 } };
    } },
  // The six buildings (the lead, 2026-12-27): the Tavern is the adventurers' (S5's page); hiring is the Monster Mixer's.
  { id: 'tavern', name: 'Tavern', district: 'main', target: { room: 'tavern' },
    state: () => ({ status: 'Adventurers, rivals and Case Files' }) },
  // Tommy (2026-12-26): "you still make it next to impossible to access even the Branch Offices". Third on the street, one
  // tap to its room; the card is the supervisors and takings per hour, a to-do only when a level-up is affordable.
  { id: 'branches', name: 'Branch Offices', district: 'main', target: { room: 'hq', section: 'branches' }, // S5: the Head Office page's Branch Offices section
    state: (c, now) => {
      const cleared = c.dungeons.filter(d => d.cleared).length, supervised = c.dungeons.filter(d => d.manager).length;
      if (!cleared) return { locked: 'Opens after Dungeon 1', status: 'Opens after Dungeon 1' };
      const ready = levelAllPlan(c, DEFAULT_WINDOW, now, 1).buys.length > 0;
      return { status: `${supervised} of ${cleared} supervised · ${abbreviate(totalTakings(c))} gold/h`,
        count: ready ? 'Level-up ready' : undefined, sub: ready ? 'A supervisor level-up pays for itself' : undefined };
    } },
  // Tommy's ruling (lead, 2026-12-26): the v1.0 features are places too, shown while their switches are on.
  { id: 'endless', name: 'Endless Dungeon', district: 'main', target: null, extra: 'endless', state: extraState('endless') },
  // Tommy (2026-12-26): "Why can't I do competitor analysis?" It lived only in HQ › Company. Its own place, near the
  // start; the card is the visit (day, report to file) or the travel vouchers, a to-do when a report waits or a visit can start.
  { id: 'competitor', name: 'Competitor Analysis', district: 'main', target: { room: 'tavern', section: 'competitor' }, feature: 'site_visits',
    state: (c, now) => {
      const v = c.siteVisit; const n = !v && !previewOnly(c, 'site_visits') ? vouchersHeld(c, now) : 0;
      if (v) return v.stage === 'over'
        ? { status: 'The visit is over · report to file', free: 'Report to file', sub: 'File the report for what your hero found' }
        : { status: `Day ${v.day} on the Site Visit`, sub: 'Your hero is walking a rival dungeon' };
      return n ? { status: `${plural(n, 'travel voucher')} · a visit can start`, count: 'Visit ready', sub: 'Send a beaten hero through a rival dungeon' }
        : { status: 'No travel vouchers yet', sub: 'Repelled heroes sometimes leave one' };
    } },
  // Head Office's own to-do is the performance review (the hub card's Promotion). It no longer carries the HQ in-tray
  // count: the in-tray's rows (takings, the Briefing, a free hire) are badged on their own buildings, so it double-counted.
  { id: 'headoffice', name: 'Head Office', district: 'main', target: { room: 'hq' },
    state: c => {
      const need = reviewRaids(c.rank); const done = Math.min(need, c.counters.raidsWon);
      const review = c.rank < MAX_RANK ? `Review: ${done} of ${need} raids` : undefined;
      const ready = c.rank < MAX_RANK && canPromote(c.attributes, c.rank) && c.counters.raidsWon >= need;
      return { status: `Rank ${c.rank} · ${rankTitle(c.rank)}`, count: ready ? 'Promotion ready' : undefined, sub: review,
        meter: review ? { label: review, value: need ? done / need : 1 } : undefined };
    } },
  // Doc 72 D10: Events is its own place, near the Memo; shown while an event runs.
  { id: 'events', name: 'Events', district: 'main', target: null, extra: 'events', state: extraState('events') },
  { id: 'noticeboard', name: 'Notice Board', district: 'main', target: { room: 'notices' }, feature: 'daily_briefing', // S6: the Notice Board page (six buildings)
    state: (c, _now, today) => {
      const ready = c.daily?.date === today ? claimableCount(c) : 0; const all = c.daily?.objectives.length ?? 3; const claimed = c.daily?.date === today ? c.daily.claimed.filter(Boolean).length : 0;
      return { status: ready ? `${plural(ready, 'reward')} to claim` : `${claimed} of ${all} jobs claimed today`, free: ready ? `${ready} to claim` : undefined,
        // E3: while an event runs, Today's Job is delivered in the Memo (LANGUAGE §2)
        sub: ready ? 'Claim it before the day ends' : (() => { const j = todaysJobLine(c); return j && !j.done ? `Today’s Job: ${j.text} · ${j.progress} of ${j.target}` : undefined; })(),
        meter: { label: `${claimed} of ${all} jobs claimed`, value: all ? claimed / all : 0 }, frames: { notes: Math.min(3, Math.max(0, all - claimed)) } };
    } },
  { id: 'mergers', name: 'Mergers', district: 'main', target: { room: 'crew', section: 'mergers' }, feature: 'merging', // S3: the Monster Mixer's Mergers section
    state: c => {
      const ready = c.raid ? 0 : autoMergeMonsters(c).merges.length;
      return { status: ready ? `${plural(ready, 'merger')} ready` : 'No mergers ready', count: ready ? `${ready} ready` : undefined, sub: ready ? 'Three of a kind make one stronger' : undefined };
    } },
  { id: 'forge', name: 'Forge', district: 'industrial', target: { room: 'blacksmith', section: 'forge' }, feature: 'forge', // S4: the Blacksmith page's Forge section
    state: c => { const equip = gearBadge(c);
      return { status: equip ? 'Better gear to equip' : 'Upgrade and merge your gear', count: equip ? 'Gear to equip' : undefined,
        sub: `${plural(c.inventory.length, 'item')} in the stockroom` }; } },
  { id: 'treasury', name: 'Treasury', district: 'industrial', target: { room: 'blacksmith', section: 'treasury' }, feature: 'treasury', // S4: its Treasury section
    state: c => { const price = chestPrice(c, 'supply');
      return { status: `Supply Crate · ${abbreviate(price)} gold`, frames: { crates: price > 0 ? Math.min(3, Math.floor(c.gold / price)) : 3 } }; } },
  { id: 'store', name: 'Store', district: 'industrial', target: null, extra: 'store', state: extraState('store') },
  { id: 'tempagency', name: 'Trial shifts', district: 'industrial', target: { room: 'crew', section: 'trials' }, feature: 'temp_agency', // S3: the Monster Mixer's Trial shifts
    state: c => { const f = frontierOf(c); const empty = c.raid?.dungeon === f.n ? 0 : emptyDesks(dungeonOf(c, f.n), c);
      return { status: empty ? `${plural(empty, 'empty post')} at Dungeon ${f.n}` : 'Every post is filled', sub: empty ? 'A temp fills a post for one raid' : undefined }; } },
  { id: 'clinic', name: 'Occupational Health', district: 'industrial', target: null,
    state: () => ({ locked: 'Plans filed · not open yet', status: 'Plans filed · not open yet', frames: { cots: 1 } }) },
  { id: 'bestiary', name: 'Bestiary', district: 'uptown', target: null, extra: 'bestiary', state: extraState('bestiary') },
  { id: 'boardroom', name: 'Boardroom', district: 'uptown', target: { room: 'hq', section: 'boardroom' }, feature: 'strategy_board', // S5: the Head Office page's Boardroom
    state: (c, now) => {
      // Sealed envelopes open at the Board Meeting (the Directory's row, which badges them); the façade still shows one waiting.
      const env = isUnlocked(c, 'board_meetings') && !previewOnly(c, 'board_meetings') ? envelopesHeld(c, now) : 0;
      return { status: `${abbreviate(c.souls)} souls for the Strategy Board`, frames: { envelope: env ? 1 : 2 } };
    } },
  { id: 'training', name: 'Careers', district: 'uptown', target: { room: 'crew', section: 'careers' }, feature: 'careers', // S3: the Monster Mixer's Careers section
    state: c => { const n = c.monsters.filter(m => !m.career && m.level >= CAREER_UNLOCK_LEVEL).length;
      return { status: n ? `${plural(n, 'career')} to choose` : 'No careers to choose', count: n ? `${n} ready` : undefined, frames: { desks: n ? 2 : 1 } }; } },
  { id: 'shareholders', name: 'Investor Buyout', district: 'uptown', target: { room: 'hq', section: 'investors' }, feature: 'buyout', // S5: the Head Office page's Investors
    state: c => { const s = buyoutShares(c);
      return { status: s > 0 ? `Offer: ${plural(s, 'partner')}` : 'No offer yet', frames: { frames: 1 + Math.min(2, c.buyouts ?? 0) } }; } }, // a portrait per buyout
];

/** A building's state with its rollout lock applied: a closed department is a fenced lot that says when it opens. */
export function facadeOf(b: Building, c: CompanyState, now: number, today: string): FacadeState {
  const locked = lockOf(c, b.feature);
  if (locked) return { locked, status: locked };
  return b.state(c, now, today);
}

/** To-dos at a place: something free or work waiting counts one; a closed place has none. */
export const todoOf = (f: FacadeState): number => (f.locked || f.hidden ? 0 : (f.free ? 1 : 0) + (f.count ? 1 : 0));

/** The accessible name: the place, then everything its card says, in order (WCAG 2.5.3). */
export function buildingLabel(b: Building, f: FacadeState): string {
  if (f.locked) return `${b.name}: ${f.locked}`;
  return [b.name, f.status, f.free, f.count, f.sub].filter(Boolean).join('. ');
}
