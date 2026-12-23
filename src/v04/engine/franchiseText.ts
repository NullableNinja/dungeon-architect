import type { FranchiseTileId } from './types';

/**
 * v0.8 Franchise Builder: minimal functional copy for the three special rooms. Placeholder text until the narrative
 * owner supplies final strings.
 */
export const FRANCHISE_TILE_TEXT: Record<FranchiseTileId, { id: FranchiseTileId; name: string; description: string }> = {
  break_room: { id: 'break_room', name: 'Break Room', description: 'Heroes raid the fridge and nothing else happens. Minion rooms next to it fight rested: +10% stats.' },
  records: { id: 'records', name: 'Records Room', description: 'Pulls the party’s file: every blessing they carry fades by 5. Card shrines next to it offer one more card.' },
  furnace: { id: 'furnace', name: 'Furnace', description: 'Scorches every hero for 4% of max HP (never below 1) and sets them burning. Heats the traps and build sites beside it.' },
};
