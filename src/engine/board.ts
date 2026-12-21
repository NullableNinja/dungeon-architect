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
  version?: 3;
  lastSides?: DieSides;
  branchFrom?: number;
  position: number;
  from: number;
  lastRoll: number | null;
  rolledIncident: number | null;
  override: 'combat' | 'construction' | 'elite-review' | 'champion' | 'loot' | null;
}
export const initialBoard = (): BoardState => ({position: 0, from: 0, lastRoll: null, rolledIncident: null, override: null});
export function rollBoard(seed: string, incident: number, board: BoardState, sides:DieSides=6): BoardState {
  if (![4,6,8].includes(sides) || (board.version!==3 && sides!==6)) throw new Error('Invalid die for this board.');
  const lastRoll = 1 + Math.floor(createRng(seed, `board:roll:${incident}`).nextFloat() * sides);
  return { ...(board.version===3?{version:3 as const,lastSides:sides}:{}), from: board.position, position: (board.position + lastRoll) % boardTiles(board).length, lastRoll, rolledIncident: incident, override: null };
}

/** Expedition track, separate from the 12-space legacy replay contract. */
export const EXPEDITION_TILES = [
  {label:'Entrance',kind:'loot',art:0},
  {label:'Raid',kind:'combat',art:1},
  {label:'Build',kind:'construction',art:2},
  {label:'Mystery',kind:'event',art:3},
  {label:'Market',kind:'merchant',art:4},
  {label:'Fork',kind:'fork',art:3},
  {label:'Cache',kind:'loot',art:7},
  {label:'Recruit',kind:'recruit',art:5},
  {label:'Relic raid',kind:'relic-raid',art:1},
  {label:'Forge',kind:'upgrade',art:6},
  {label:'Mystery',kind:'event',art:3},
  {label:'Vault',kind:'vault',art:7},
  {label:'Raid',kind:'combat',art:1},
  {label:'Recruit',kind:'recruit',art:5},
  {label:'Build',kind:'construction',art:2},
  {label:'Market',kind:'merchant',art:4},
  {label:'Upgrade',kind:'upgrade',art:6},
  {label:'Fork',kind:'fork',art:3},
  {label:'Cache',kind:'loot',art:7},
  {label:'Mystery',kind:'event',art:3},
  {label:'Relic raid',kind:'relic-raid',art:1},
  {label:'Traps',kind:'merchant',art:8},
  {label:'Vault',kind:'vault',art:7},
  {label:'Raid',kind:'combat',art:1},
] as const;
export type DieSides = 4 | 6 | 8;
export function boardTiles(board: BoardState) {return board.version===3?EXPEDITION_TILES:BOARD_TILES;}
export function expeditionBoard():BoardState{return {...initialBoard(),version:3,lastSides:6};}
