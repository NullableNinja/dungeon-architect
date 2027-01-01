/**
 * M2 road scene, pure helpers: road units to world pixels, each region's band, the stop art, and the stop copy. The
 * camera is the Defense board's (../board/layout): follow the traveler, fit a fork's landings.
 */
import { TILE, UNIT, type Pt, type World } from '../board/layout';
import type { RoadDef, StopKind } from './types';

export const MARGIN = UNIT * 1.4;

export interface RoadWorld extends World { bands: { region: number; top: number; bottom: number }[] }

/** Road units to world px (x right, y down; the road climbs the screen), and each region's band of the world. */
export function roadWorld(r: RoadDef): RoadWorld {
  const xs = r.stops.map(s => s.x), ys = r.stops.map(s => s.y);
  const minX = Math.min(...xs), minY = Math.min(...ys), maxX = Math.max(...xs), maxY = Math.max(...ys);
  const px = (x: number, y: number): Pt => ({ x: MARGIN + (x - minX) * UNIT + UNIT / 2, y: MARGIN + (y - minY) * UNIT + UNIT / 2 });
  const pos = new Map(r.stops.map(s => [s.id, px(s.x, s.y)]));
  const h = MARGIN * 2 + (maxY - minY + 1) * UNIT;
  // A region's band runs from halfway to the previous region's last stop to halfway to the next region's first.
  // Only the regions with stops on this road (a day's road is in one region).
  const span = r.regions.map((_, i) => { const ps = r.stops.filter(s => s.region === i).map(s => pos.get(s.id)!.y); return ps.length ? { region: i, lo: Math.min(...ps), hi: Math.max(...ps) } : null; })
    .filter((x): x is { region: number; lo: number; hi: number } => !!x);
  const bands = span.map((s, i) => ({
    region: s.region,
    top: i === span.length - 1 ? 0 : (s.lo + span[i + 1]!.hi) / 2,
    bottom: i === 0 ? h : (s.hi + span[i - 1]!.lo) / 2,
  }));
  return { w: MARGIN * 2 + (maxX - minX + 1) * UNIT, h, at: id => pos.get(id) ?? { x: 0, y: 0 }, bands };
}

/** The production board-kit stop art for each stop kind (src/v04 art). Boss posts draw the kit's boss-room façade. */
export const STOP_ART: Record<StopKind, string> = {
  start: 'start', path: 'corridor', shrine: 'card_shrine', event: 'memo', camp: 'campfire', treasure: 'vault', fight: 'minion_room', elite: 'trap', boss: 'minion_room', discovery: 'build',
};
/** A region's boss post: the boss-room façade by region (mini, mid, final). */
export const BOSS_GATE = ['mini', 'mid', 'final'] as const;

export const STOP_NAME: Record<StopKind, string> = {
  start: 'Setting out', path: 'The road', shrine: 'Shrine', event: 'Someone on the road', camp: 'Camp', treasure: 'Treasure', fight: 'Ambush', elite: 'Elite', boss: 'Guardian', discovery: 'Discovery',
};
export const STOP_EFFECT: Record<StopKind, string> = {
  start: 'Where the day begins', path: 'A quiet stretch', shrine: 'Pick a gift', event: 'A choice of two', camp: 'Rest and heal', treasure: 'Gold', fight: 'A fight', elite: 'A hard fight', boss: 'The region’s guardian', discovery: 'Gold and a find',
};

/** A boss post's slab is bigger than a stop. */
export const POST = Math.round(TILE * 1.5);

/** A board kit's plain role (what the place is, not a name), shown for a region the engine's data names nothing. */
export const KIT_ROLE: Record<string, string> = {
  basement: 'Basement', crypt: 'Crypt', vault: 'Vault', sewer: 'Sewers', foundry: 'Foundry', tower: 'Tower', parking: 'Car park', callcentre: 'Call centre',
  servers: 'Server room', hr: 'Offices', marketing: 'Studio', legal: 'Archive', executive: 'Top floor', postal: 'Sorting office', kitchen: 'Kitchen',
};
/** What a region is called on screen: the engine's name, else its kit's plain role. */
export const regionLabel = (r: { kit: string; name?: string; provisional?: boolean } | undefined): string => (r ? r.name ?? KIT_ROLE[r.kit] ?? '' : '');
