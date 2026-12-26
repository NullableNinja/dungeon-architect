import { CLASS_IDS, MONSTER_RARITIES, THEME_IDS, ORIGINAL_THEME_IDS, type ClassId, type MonsterRarity, type MonsterTier, type ThemeId } from '../types';

/**
 * E4 (docs/75 §5): the Bestiary's 26 pages, kept in code so the engine never loads the 150 KB content file
 * (`content.json`, read only by the Bestiary room). `tests/bestiary-content.test.ts` checks this table against it.
 */
export type BestiaryWing = 'orientation' | 'crew' | 'grades' | 'visitors' | 'board' | 'sites' | 'all';
export type CrewPageId = 'crew-ground' | 'crew-mezzanine' | 'crew-middle' | 'crew-senior' | 'crew-top';
export type GradePageId = 'grade-uncommon' | 'grade-rare' | 'grade-epic' | 'grade-legendary' | 'grade-mythic';
export type VisitorClassPageId = `visitors-${ClassId}`;
export type BestiaryPageId =
  | 'day-one' | CrewPageId | GradePageId | VisitorClassPageId | 'visitors-special' | 'visitors-repeat'
  | 'board-old' | 'board-tower' | 'sites-old' | 'sites-tower' | 'complete';

export interface Cosmetic { kind: 'title' | 'frame' | 'letterhead' | 'binder' | 'boardroom' | 'title+frame' | 'title+binder'; name: string }
export interface BestiaryPageDef {
  id: BestiaryPageId; wing: BestiaryWing; name: string;
  /** Gems paid once on claim (0 for Emeritus and the Case Files pages, which keep their own album reward). */
  gems: number;
  cosmetic: Cosmetic | null;
  /** A Case Files page: progress and claim stay in `album.ts` (its 30 gems and chest, unchanged). */
  album?: ClassId | 'special';
}

/** The Crew Files page for each monster tier. */
export const CREW_PAGE: Record<MonsterTier, CrewPageId> = {
  common: 'crew-ground', uncommon: 'crew-mezzanine', rare: 'crew-middle', epic: 'crew-senior', legendary: 'crew-top',
};
/** Grade Ledger pages: how many types must have ever reached the grade. */
export const GRADE_NEED: Record<Exclude<MonsterRarity, 'common'>, number> = { uncommon: 8, rare: 8, epic: 4, legendary: 2, mythic: 1 };
/** The Board and Site Reports split: the original six themes, then the Tower Block seven. */
export const OLD_THEMES: readonly ThemeId[] = ORIGINAL_THEME_IDS;
export const TOWER_THEMES: readonly ThemeId[] = THEME_IDS.slice(ORIGINAL_THEME_IDS.length);

const title = (name: string): Cosmetic => ({ kind: 'title', name });
export const BESTIARY_PAGES: readonly BestiaryPageDef[] = [
  { id: 'day-one', wing: 'orientation', name: 'Day One', gems: 10, cosmetic: title('New Starter') },
  { id: 'crew-ground', wing: 'crew', name: 'Ground Floor', gems: 20, cosmetic: title('Floor Walker') },
  { id: 'crew-mezzanine', wing: 'crew', name: 'Mezzanine', gems: 25, cosmetic: title('Mezzanine Regular') },
  { id: 'crew-middle', wing: 'crew', name: 'Middle Management', gems: 30, cosmetic: title('Line Manager') },
  { id: 'crew-senior', wing: 'crew', name: 'The Corner Offices', gems: 30, cosmetic: title('Head of Department') },
  { id: 'crew-top', wing: 'crew', name: 'The Top Floor', gems: 30, cosmetic: title('Penthouse Key-Holder') },
  { id: 'grade-uncommon', wing: 'grades', name: 'Confirmed in Post', gems: 15, cosmetic: { kind: 'frame', name: 'Teal-taped polaroid frame for your crew tiles' } },
  { id: 'grade-rare', wing: 'grades', name: 'Senior Appointments', gems: 20, cosmetic: { kind: 'frame', name: 'Pinned sky-edged frame' } },
  { id: 'grade-epic', wing: 'grades', name: 'Principal Appointments', gems: 25, cosmetic: { kind: 'letterhead', name: 'Plum wax-seal letterhead for memos' } },
  { id: 'grade-legendary', wing: 'grades', name: 'Distinguished Service', gems: 30, cosmetic: { kind: 'binder', name: 'Brass-cornered Bestiary binder' } },
  { id: 'grade-mythic', wing: 'grades', name: 'Emeritus', gems: 0, cosmetic: { kind: 'title+frame', name: 'Emeritus Employer, and a gold-foil frame' } },
  ...CLASS_IDS.map((cls): BestiaryPageDef => ({ id: `visitors-${cls}`, wing: 'visitors', name: `${cls[0]!.toUpperCase()}${cls.slice(1)}s`, gems: 0, cosmetic: null, album: cls })),
  { id: 'visitors-special', wing: 'visitors', name: 'Special Cases', gems: 0, cosmetic: null, album: 'special' },
  { id: 'visitors-repeat', wing: 'visitors', name: 'Repeat Offenders', gems: 25, cosmetic: title('Most Wanted (by Them)') },
  { id: 'board-old', wing: 'board', name: 'The Founding Board', gems: 25, cosmetic: { kind: 'boardroom', name: 'Oil-portrait frames for the six original chairs' } },
  { id: 'board-tower', wing: 'board', name: 'The Full Board', gems: 40, cosmetic: title('Chair of the Board') },
  { id: 'sites-old', wing: 'sites', name: 'The Old Building', gems: 15, cosmetic: title('Building Manager') },
  { id: 'sites-tower', wing: 'sites', name: 'The Tower Block', gems: 20, cosmetic: title('Keeper of the Floor Plans') },
  { id: 'complete', wing: 'all', name: 'The Complete Records', gems: 40, cosmetic: { kind: 'title+binder', name: 'Keeper of the Records, and the gold-foil binder' } },
];
export const BESTIARY_PAGE_IDS: readonly BestiaryPageId[] = BESTIARY_PAGES.map(p => p.id);
export const pageDef = (id: BestiaryPageId): BestiaryPageDef => BESTIARY_PAGES.find(p => p.id === id)!;
export const isBestiaryPageId = (x: unknown): x is BestiaryPageId => typeof x === 'string' && (BESTIARY_PAGE_IDS as readonly string[]).includes(x);
/** The grade a Grade Ledger page counts. */
export const gradeOfPage = (id: GradePageId): Exclude<MonsterRarity, 'common'> => id.slice('grade-'.length) as Exclude<MonsterRarity, 'common'>;
export const GRADE_PAGES: readonly GradePageId[] = MONSTER_RARITIES.slice(1).map(g => `grade-${g}` as GradePageId);
