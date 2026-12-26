/**
 * The Auditor (doc 72 §4.3), Performance Review Season's boss-chase on the frontier raid board. A guest pawn, not a
 * fighter: after each of your rolls he walks 1–3 tiles. Land exactly on him for a Write-up: 60 BP, he flees 6–12 tiles
 * and drops 2 receipt stickers behind him. Auto never chases (the raid's own choices never change for him). Not in the
 * Endless Dungeon (doc 71 declined the guest). Pure rules: the events core's raid hook calls `auditorAfterLand` after
 * `land()`; it draws from `ev:<instance>:auditor:<raid>:<n>`, never the raid's stream.
 */
import { createRng } from '../../../../engine/rng';
import { isObj, nat, type PrizeGrant } from './contract';

export const AUDITOR = { walk: [1, 3] as const, flee: [6, 12] as const, writeUpBp: 60, drops: 2 } as const;

export interface AuditorState {
  /** The raid this walk belongs to (a new raid places him again). */
  raid: string;
  pos: number;
  /** Rolls seen this raid (his stream counter). */
  n: number;
  writeUps: number;
}
export interface AuditorStep {
  a: AuditorState;
  /** You caught him this roll. */
  caught: boolean;
  /** Where he walked or fled, tile by tile (for the hops). */
  path: number[];
  /** Tiles that gained a receipt sticker (after a Write-up). */
  drops: number[];
  grants: PrizeGrant[];
}

const rngFor = (seed: string, instance: string, raid: string, n: number) => createRng(seed, `ev:${instance}:auditor:${raid}:${n}`);
const between = (r: { nextFloat(): number }, [lo, hi]: readonly [number, number]) => lo + Math.floor(r.nextFloat() * (hi - lo + 1));

/** Corners of a loop board of `size` tiles (stickers never go there; doc 72 §3). */
export const cornerTiles = (size: number): number[] => [0, Math.floor(size / 4), Math.floor(size / 2), Math.floor((3 * size) / 4)];

/** Place the Auditor for a new raid: opposite START, a seeded few tiles either side of the halfway corner. */
export function placeAuditor(seed: string, instance: string, raid: string, size: number): AuditorState {
  const r = rngFor(seed, instance, raid, -1);
  const half = Math.floor(size / 2);
  return { raid, pos: (half + between(r, [2, 5])) % size, n: 0, writeUps: 0 };
}

/**
 * After the party lands on `tile` (the walk is the board's loop, tiles 0…size−1): a catch (Write-up, flee, two
 * receipts dropped behind him on tiles that are not START, a corner or the party's own tile), or his 1–3 tile walk.
 */
export function auditorAfterLand(a: AuditorState, tile: number, size: number, seed: string, instance: string): AuditorStep {
  const r = rngFor(seed, instance, a.raid, a.n);
  const next = { ...a, n: a.n + 1 };
  const walk = (k: number) => Array.from({ length: k }, (_, i) => (a.pos + i + 1) % size);
  if (tile === a.pos) {
    const path = walk(between(r, AUDITOR.flee));
    const corners = new Set(cornerTiles(size));
    const drops = path.filter((t) => !corners.has(t) && t !== tile).slice(0, AUDITOR.drops);
    return { a: { ...next, pos: path.at(-1)!, writeUps: a.writeUps + 1 }, caught: true, path, drops, grants: [{ source: 'auditor:write_up', bp: AUDITOR.writeUpBp }] };
  }
  const path = walk(between(r, AUDITOR.walk));
  return { a: { ...next, pos: path.at(-1)! }, caught: false, path, drops: [], grants: [] };
}

/** Faces of the coming roll (1–6) that land on him: the hot-faces read shows them. */
export const auditorFaces = (a: AuditorState, pawn: number, size: number): number[] =>
  [1, 2, 3, 4, 5, 6].filter((f) => (pawn + f) % size === a.pos);

export function repairAuditor(raw: unknown): AuditorState | undefined {
  if (!isObj(raw) || typeof raw.raid !== 'string') return undefined;
  return { raid: raw.raid, pos: nat(raw.pos), n: nat(raw.n), writeUps: nat(raw.writeUps) };
}
