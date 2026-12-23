import type { DivisionTileId } from './types';

/**
 * v0.7b Expansion Divisions (design v0.7 §9): minimal functional copy for the two division branches and their tiles.
 * Placeholder text until the narrative owner supplies the final strings (resource list D7).
 */
export type DivisionId = 'hq' | 'postal' | 'kitchen';
export const DIVISION_IDS = ['hq', 'postal', 'kitchen'] as const satisfies readonly DivisionId[];

export const DIVISION_TEXT: Record<DivisionId, { name: string; short: string; blurb: string }> = {
  hq: { name: 'Headquarters', short: 'HQ', blurb: 'The original dungeon track.' },
  postal: { name: 'Purgatory Postal Service', short: 'Postal', blurb: 'Parties carry parcels. Dead letters pay gems when your crew fights; the sorting office wastes their time.' },
  kitchen: { name: 'Hell’s Kitchen', short: 'Kitchen', blurb: 'The heat rises every turn. At full heat every fight starts in Overtime.' },
};

export const DIVISION_TILE_TEXT: Record<DivisionTileId, { id: DivisionTileId; name: string; description: string }> = {
  sorting: { id: 'sorting', name: 'Sorting Office', description: 'The party queues to have its parcels stamped and loses its next turn.' },
  dead_letter: { id: 'dead_letter', name: 'Dead Letter Office', description: 'Your crew steals one parcel. Parcels pay gems when your crew fights the party (not on Leave).' },
  walk_in: { id: 'walk_in', name: 'Walk-in Freezer', description: 'The door swings shut. The party is frozen and skips its next turn.' },
  grill: { id: 'grill', name: 'Grill Station', description: 'Scorches every hero a little and sets them burning for the next fight.' },
};
