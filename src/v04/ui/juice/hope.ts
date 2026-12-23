/**
 * v1 juice R-009 (PRIYA-02): roll anticipation. Pure presentation helpers: what each reachable tile means FOR YOU before
 * the roll ("hope pips"), which one you'd want most, and whether the party then landed on it (Bullseye!) or one tile off
 * (So close). Cosmetic only: nothing here reads or changes the seeded die.
 */
import type { CompanyState } from '../../engine/company';
import { tileText, trapText } from '../../engine/content05';
import { tempsAt, type DungeonState } from '../../engine/dungeon';
import { roomName } from '../../engine/content07';

/** good = your traps and staffed rooms (and a build site); bonus = a perk for you; bad = it helps the heroes; none = empty floor. */
export type Hope = 'good' | 'bonus' | 'bad' | 'none';
export interface HopeTile { hope: Hope; score: number; name: string }
/** The board's hope pips: tile → meaning, and the tile you'd want most (only a 'good' tile can be the best). */
export interface HopeRead { tiles: Map<number, HopeTile>; best: number | null }

const DANGER = new Set(['sorting', 'walk_in', 'grill', 'furnace', 'records']);
const HELPS = new Set(['campfire', 'shrine', 'vault', 'dead_letter']);
const BONUS = new Set(['card_shrine', 'memo', 'break_room']);

/** Display name of a board tile (the Spikes, a Card shrine, ...). */
export function tileLabel(d: DungeonState, tile: number): string {
  const t = d.tiles[tile];
  if (!t) return 'that tile';
  return t.kind === 'trap' ? trapText(t.trap ?? 'spikes').name : t.kind === 'minion_room' ? roomName(d, tile) : tileText(t.kind).name;
}

/** What landing on `tile` means for the dungeon. Mirrors Auto-path's landing order (forkChoice.ts), as presentation. */
export function hopeOf(c: CompanyState, d: DungeonState, tile: number, monsterHp: Record<string, number> = {}, burnt: readonly number[] = []): HopeTile {
  const t = d.tiles[tile];
  const name = tileLabel(d, tile);
  if (!t) return { hope: 'none', score: 0, name };
  if (t.kind === 'trap') return { hope: 'good', score: 4 + Math.min(3, t.level) / 10, name };
  if (t.kind === 'minion_room') {
    const alive = (d.rooms[String(tile)] ?? []).filter(uid => (monsterHp[uid] ?? 1) > 0).length + tempsAt(d, { kind: 'room', tile }, c);
    return alive ? { hope: 'good', score: 4 + alive, name } : { hope: 'none', score: 0, name };
  }
  if (DANGER.has(t.kind)) return { hope: 'good', score: 3.5, name };
  if (t.kind === 'build') return { hope: 'good', score: 3, name };
  if (BONUS.has(t.kind)) return { hope: 'bonus', score: 2, name };
  if (t.kind === 'campfire' && burnt.includes(tile)) return { hope: 'none', score: 0, name };
  if (HELPS.has(t.kind)) return { hope: 'bad', score: -4, name };
  return { hope: 'none', score: 0, name };
}

/** Hope pips for every reachable tile (`reach`: tile → steps, as the board shows it). */
export function hopeRead(c: CompanyState, d: DungeonState, reach: ReadonlyMap<number, number>, monsterHp: Record<string, number> = {}, burnt: readonly number[] = []): HopeRead {
  const tiles = new Map<number, HopeTile>();
  let best: number | null = null;
  for (const tile of reach.keys()) {
    const h = hopeOf(c, d, tile, monsterHp, burnt);
    tiles.set(tile, h);
    // The best tile is a trap or a staffed room you'd want (a build site is good, but not a "Bullseye").
    if (h.hope === 'good' && h.score >= 3.5 && (best === null || h.score > tiles.get(best)!.score)) best = tile;
  }
  return { tiles, best };
}

export type RollCallout = { kind: 'bullseye' | 'close'; tile: number; text: string };
/**
 * After the party lands: Bullseye! on the best tile in reach (or any trap or staffed room as good as it), So close when
 * the best tile was one step short of or past the landing and the landing itself did nothing for you. Otherwise null.
 */
export function rollCallout(read: HopeRead, reach: ReadonlyMap<number, number>, landed: number): RollCallout | null {
  if (read.best === null) return null;
  const best = read.tiles.get(read.best)!, here = read.tiles.get(landed);
  if (here && here.hope === 'good' && here.score >= 3.5 && here.score >= best.score - 0.5) return { kind: 'bullseye', tile: landed, text: 'Bullseye!' };
  const steps = reach.get(landed), want = reach.get(read.best);
  if (steps === undefined || want === undefined || (here && here.hope === 'good')) return null;
  if (want === steps + 1) return { kind: 'close', tile: landed, text: `So close: one short of the ${best.name}` };
  if (want === steps - 1) return { kind: 'close', tile: landed, text: `So close: one past the ${best.name}` };
  return null;
}
