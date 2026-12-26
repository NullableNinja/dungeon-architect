import type { CompanyState } from '../company';
import { THEME_IDS, type ThemeId } from '../types';
import { themeFor, themeVisit } from '../data05';
import { newBestiary, type BestiaryState } from './bestiary';

/**
 * E4b (docs/75 §6): the light story spine. One memo after each dungeon's first clear in cycle one; a one-line Board
 * minute for clears in later cycles, with a full beat again at each cycle's top floor. Skippable, never blocking, and
 * rereadable from the Lord's biography and the site report. Pure: no content here (the 150 KB `content.json` is read
 * only by the lazy Bestiary chunk), only which moment is due and what has been shown.
 *
 * Save field: `CompanyState.bestiary.story` (optional; absent = nothing shown yet). Only the HQ track tells the story:
 * a Branch Office's dungeons are side buildings.
 */
export interface StoryState {
  /** Dungeon numbers (HQ track) whose beat or minute was shown or skipped. Sorted, unique. */
  shown: number[];
}
export type StoryMomentKind = 'memo' | 'minute';
export interface StoryMoment {
  /** memo: a full beat (3–5 lines); minute: one line of Board minutes. */
  kind: StoryMomentKind;
  /** The HQ dungeon number that was cleared. */
  n: number;
  theme: ThemeId;
  /** Which visit of its theme this is (1 = the first building; 2 = "II"). The beat follows the theme, not the number. */
  cycle: number;
  /** 1..13: the theme's floor in the climb (13 = the top floor). */
  floor: number;
}

const FLOORS = THEME_IDS.length;
/** The cap on remembered dungeons (a save cannot clear more than this many in any realistic play). */
export const STORY_SHOWN_CAP = 2000;

/** E4's slice with the story record (E4 adds `story?: StoryState` to BestiaryState and repairs it with `repairStory`). */
type SliceWithStory = BestiaryState & { story?: StoryState };
const storyOf = (c: CompanyState): StoryState | undefined => (c.bestiary as SliceWithStory | undefined)?.story;

/**
 * The moment for HQ dungeon `n` (n ≥ 1) of `theme` (its stored theme; a save from before doc 57 has D7 Basement II, so
 * the beat follows the theme and its visit, not the number).
 */
export function storyMomentFor(n: number, theme: ThemeId = themeFor(n)): StoryMoment {
  const cycle = themeVisit(n, theme), floor = THEME_IDS.indexOf(theme) + 1;
  // Cycle one tells the whole story; later cycles keep a full beat only for the top floor.
  const kind: StoryMomentKind = cycle === 1 || floor === FLOORS ? 'memo' : 'minute';
  return { kind, n, theme, cycle, floor };
}

const onHqTrack = (c: CompanyState) => (c.division ?? 'hq') === 'hq';

/**
 * The beat due now: the last raid cleared an HQ dungeon for the first time and its moment was not shown yet. Null
 * otherwise (no clear, a replay, a Branch Office, already shown).
 */
export function pendingStory(c: CompanyState): StoryMoment | null {
  const o = c.lastOutcome;
  if (!o || !o.cleared || !onHqTrack(c)) return null;
  const n = o.dungeon;
  if (!Number.isInteger(n) || n < 1) return null;
  if (storyOf(c)?.shown.includes(n)) return null;
  return storyMomentFor(n, c.dungeons.find(d => d.n === n)?.theme);
}

/** Records that the moment for dungeon `n` was shown (read or skipped). Pure; idempotent. */
export function markStoryShown(c: CompanyState, n: number): CompanyState {
  const prev = storyOf(c)?.shown ?? [];
  if (prev.includes(n) || !Number.isInteger(n) || n < 1) return c;
  const shown = [...prev, n].sort((a, b) => a - b).slice(-STORY_SHOWN_CAP);
  const b: SliceWithStory = c.bestiary ?? newBestiary();
  return { ...c, bestiary: { ...b, story: { shown } } as BestiaryState };
}

/**
 * Every moment the player can reread for one theme, oldest first: the HQ dungeons of that theme already cleared. The
 * Lord's biography and the site report list these.
 */
export function rereadable(c: CompanyState, theme: ThemeId): StoryMoment[] {
  const track = onHqTrack(c) ? c.dungeons : (c.divisions?.hq ?? []);
  return track.filter(d => d.cleared && d.theme === theme).map(d => storyMomentFor(d.n, d.theme));
}

/** Every moment cleared so far on the HQ track (the Bestiary's "Minutes" list), oldest first. */
export function storySoFar(c: CompanyState): StoryMoment[] {
  const track = onHqTrack(c) ? c.dungeons : (c.divisions?.hq ?? []);
  return track.filter(d => d.cleared).map(d => storyMomentFor(d.n, d.theme));
}

/** Save repair: whole numbers ≥ 1, unique, sorted, capped. Anything else becomes an empty record. */
export function repairStory(x: unknown): StoryState {
  const raw = x && typeof x === 'object' && Array.isArray((x as StoryState).shown) ? (x as StoryState).shown : [];
  const ok = raw.filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1);
  return { shown: [...new Set(ok)].sort((a, b) => a - b).slice(-STORY_SHOWN_CAP) };
}

/**
 * Migration backfill (for E4's first-load migration): a save that already cleared dungeons before the story shipped
 * marks them shown, so a veteran is not met by an old memo. Every one stays rereadable.
 */
export function backfillStory(c: CompanyState): StoryState {
  const prior = storyOf(c);
  if (prior) return repairStory(prior);
  const track = onHqTrack(c) ? c.dungeons : (c.divisions?.hq ?? []);
  return repairStory({ shown: track.filter(d => d.cleared).map(d => d.n) });
}
