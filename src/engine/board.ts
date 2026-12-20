import { createRng } from './rng';

export const BOARD_TILES = [
  { label: 'Entrance', kind: 'loot', art: 0 },
  { label: 'Raid', kind: 'combat', art: 1 },
  { label: 'Build', kind: 'construction', art: 2 },
  { label: 'Mystery', kind: 'event', art: 3 },
  { label: 'Merchant', kind: 'merchant', art: 4 },
  { label: 'Raid', kind: 'combat', art: 1 },
  { label: 'Recruit', kind: 'recruit', art: 5 },
  { label: 'Upgrade', kind: 'upgrade', art: 6 },
  { label: 'Raid', kind: 'combat', art: 1 },
  { label: 'Mystery', kind: 'event', art: 3 },
  { label: 'Traps', kind: 'merchant', art: 8 },
  { label: 'Loot', kind: 'loot', art: 7 },
] as const;

export interface BoardState {
  position: number;
  from: number;
  lastRoll: number | null;
  rolledIncident: number | null;
  override: 'combat' | 'construction' | 'elite-review' | 'champion' | 'loot' | null;
}
export const initialBoard = (): BoardState => ({position: 0, from: 0, lastRoll: null, rolledIncident: null, override: null});
export function rollBoard(seed: string, incident: number, board: BoardState): BoardState {
  const lastRoll = 1 + Math.floor(createRng(seed, `board:roll:${incident}`).nextFloat() * 6);
  return { from: board.position, position: (board.position + lastRoll) % BOARD_TILES.length, lastRoll, rolledIncident: incident, override: null };
}
