import { createRng } from './rng';
import type { RegionId } from './shiftPlan';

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
  region?: RegionId;
  route?:{seed:string;stage:number;phase?:number};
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
  return { ...(board.version===3?{version:3 as const,lastSides:sides}:{}), ...(board.region?{region:board.region}:{}), ...(board.route?{route:board.route}:{}), from: board.position, position: (board.position + lastRoll) % boardTiles(board).length, lastRoll, rolledIncident: incident, override: null };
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
export type BoardTile = {label:string;kind:typeof EXPEDITION_TILES[number]['kind'];art:number};
const TILE_LIBRARY={
 E:{label:'Entry',kind:'loot',art:0},
 C:{label:'Raid',kind:'combat',art:1},
 B:{label:'Build',kind:'construction',art:2},
 M:{label:'Incident',kind:'event',art:3},
 T:{label:'Traps',kind:'merchant',art:8},
 F:{label:'Crossroads',kind:'fork',art:3},
 L:{label:'Cache',kind:'loot',art:7},
 R:{label:'Recruit',kind:'recruit',art:5},
 X:{label:'Relic raid',kind:'relic-raid',art:1},
 U:{label:'Upgrade',kind:'upgrade',art:6},
 V:{label:'Vault',kind:'vault',art:7},
} as const satisfies Record<string,BoardTile>;
type TileKey=keyof typeof TILE_LIBRARY;
const REGION_LAYOUTS:Record<RegionId,string>={
 basement:'ECBM TFLRXUMV CRBTUFLMXTVC'.replaceAll(' ',''),
 sewer:'ETMFCVRLTTUBMFXTLRMCVFTX',
 crypt:'ERCMXLVRMUFCRVMTLBXURMCV',
 foundry:'EBTTFXUCTMVRBTCTUXBVTMCL',
 tower:'EUMXFCUVMTULRXFUBCMVUTLC',
 portal:'EFVXMCLFXMURVCFXLBFMXTUV',
};
const REGION_LABELS:Record<RegionId,Partial<Record<TileKey,string>>>={
 basement:{E:'Lobby',M:'HR',B:'Permit'},
 sewer:{E:'Drain',T:'Sluice',M:'Spill',V:'Cistern',F:'Pipe junction',L:'Scrap'},
 crypt:{E:'Catacomb',R:'Restless dead',M:'Séance',V:'Reliquary',X:'Relic hunt',B:'Tomb'},
 foundry:{E:'Loading dock',T:'Press',B:'Forge',C:'Safety raid',U:'Blueprint',L:'Smelt'},
 tower:{E:'Observatory',U:'Research',X:'Rune raid',M:'Experiment',V:'Ward',F:'Stairwell'},
 portal:{E:'Customs',F:'Jump gate',X:'Contraband',V:'Cargo',M:'Anomaly',C:'Intruder'},
};
export const REGION_TILES=Object.fromEntries(Object.entries(REGION_LAYOUTS).map(([key,layout])=>{
 const region=key as RegionId;
 if(layout.length!==24)throw new Error('Invalid region board length '+region+': '+layout.length);
 const tiles=Array.from(layout,letter=>{const token=letter as TileKey;const tile=TILE_LIBRARY[token];if(!tile)throw new Error('Invalid region tile.');return {...tile,label:REGION_LABELS[region][token]??tile.label};});
 return [region,tiles];
})) as unknown as Record<RegionId,readonly BoardTile[]>;
/** Route shapes are stable within a shift; each new seed regenerates its mix and geometry. */
export function routeCoordinates(board:BoardState):readonly (readonly [number,number])[]{
 const r=board.route;if(!r)return [];
 const t=Math.min(4,Math.floor((r.stage-1)/100)),rng=createRng(r.seed,'campaign:geometry');
 const w=11+t*2+Math.floor(rng.nextFloat()*3),h=6+t+Math.floor(rng.nextFloat()*3);
 const notch=2+Math.floor(rng.nextFloat()*(w-5)),top:(readonly [number,number])[]=[];
 for(let x=0;x<w;x++){top.push([x,0]);if(x===notch){top.push([x,-1],[x+1,-1],[x+2,-1]);x+=1;}}
 return [...top,...Array.from({length:h-1},(_,i)=>[w-1,i+1] as const),...Array.from({length:w-1},(_,i)=>[w-i-2,h-1] as const),...Array.from({length:h-2},(_,i)=>[0,h-i-2] as const)];
}
const campaignTileCache=new Map<string,readonly BoardTile[]>();
function campaignTiles(board:BoardState):readonly BoardTile[]{
 const r=board.route!,key=JSON.stringify([r,board.region]);const cached=campaignTileCache.get(key);if(cached)return cached;
 const pool=REGION_TILES[board.region!]??EXPEDITION_TILES,rng=createRng(r.seed,'campaign:tiles:'+r.stage+':'+(r.phase??1)),length=routeCoordinates(board).length;
 const tiles=Array.from({length},(_,i)=>i===0?pool[0]!:pool[1+Math.floor(rng.nextFloat()*(pool.length-1))]!);
 if(campaignTileCache.size>=32)campaignTileCache.clear();campaignTileCache.set(key,tiles);return tiles;
}
export function boardTiles(board: BoardState):readonly BoardTile[] {return board.route?campaignTiles(board):board.region?REGION_TILES[board.region]:board.version===3?EXPEDITION_TILES:BOARD_TILES;}
export function expeditionBoard(region?:RegionId):BoardState{return {...initialBoard(),version:3,lastSides:6,...(region?{region}:{})};}
