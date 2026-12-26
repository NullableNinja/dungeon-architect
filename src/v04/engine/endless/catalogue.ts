/**
 * E2 · the Endless Dungeon's board and layout catalogue (doc 71 §3.1–3.3, approved as recommended 2026-12-26).
 *
 * A **board** is a biome kit × a shape: 50 of them, earned by playing the campaign (36 HQ biome boards, 4 Basement,
 * 3 Postal, 3 Kitchen, 4 spokes showcases), so the picker stays short early on.
 * A **layout** is a board size × a mirror: sizes 24, 28, 32, 36, 40 (today's `boardSize` steps) and mirrored or not,
 * 10 per board, 500 in all. Size s opens when the tier's `boardSize(k) ≥ s`. The mirror is a draw-time flip only
 * (x → 1 − x); the route graph is unchanged, so layout codes and replays are not affected.
 *
 * Pure data and pure functions. Nothing here reads the save beyond the numbers passed in.
 */
import { boardLayout, CHORD_LENGTH, type BoardLayout, type ShapeId } from '../board';
import { boardSize } from '../data05';
import { DEPTH_SHAPES } from '../dungeon';
import { THEME_IDS, type ThemeId } from '../types';

/** The art kit a board is drawn in: the 13 HQ biomes, and the two retired divisions' kits (merge map, LANGUAGE §2b). */
export type BoardKit = ThemeId | 'postal' | 'kitchen';
export type BoardId = `${BoardKit}:${ShapeId}`;
export type BoardGroup = 'hq' | 'basement' | 'postal' | 'kitchen' | 'spokes';
/** How a board is earned: clearing an HQ dungeon, open from the start, or an Endless best floor. */
export type BoardUnlock = { kind: 'open' } | { kind: 'clear'; n: number } | { kind: 'floor'; floor: number };
export interface BoardDef { id: BoardId; kit: BoardKit; shape: ShapeId; group: BoardGroup; unlock: BoardUnlock }

export const LAYOUT_SIZES = [24, 28, 32, 36, 40] as const;
export type LayoutSize = typeof LAYOUT_SIZES[number];
export type LayoutId = `${LayoutSize}` | `${LayoutSize}m`;
export interface LayoutDef { id: LayoutId; size: LayoutSize; mirror: boolean }

const visit = (theme: ThemeId, v: 1 | 2 | 3) => THEME_IDS.indexOf(theme) + 1 + THEME_IDS.length * (v - 1);
const board = (kit: BoardKit, shape: ShapeId, group: BoardGroup, unlock: BoardUnlock): BoardDef => ({ id: `${kit}:${shape}`, kit, shape, group, unlock });

/** The 50 boards, in picker order. */
export const BOARDS: readonly BoardDef[] = [
  // Basement: the original office's ring and its loop open with the Endless Dungeon; then the 2nd and 3rd visits.
  board('basement', 'ring', 'basement', { kind: 'open' }),
  board('basement', 'loop', 'basement', { kind: 'open' }),
  board('basement', 'switchbacks', 'basement', { kind: 'clear', n: visit('basement', 2) }),
  board('basement', 'lanes', 'basement', { kind: 'clear', n: visit('basement', 3) }),
  // The 12 other HQ biomes on their three campaign shapes (`DEPTH_SHAPES`): clear that biome's 1st, 2nd, 3rd visit.
  ...THEME_IDS.filter(t => t !== 'basement').flatMap(t => DEPTH_SHAPES[t].map((shape, i) => board(t, shape, 'hq', { kind: 'clear', n: visit(t, (i + 1) as 1 | 2 | 3) }))),
  // The retired divisions become boards, earned by the Endless best floor.
  board('postal', 'twin', 'postal', { kind: 'floor', floor: 10 }),
  board('postal', 'loop', 'postal', { kind: 'floor', floor: 20 }),
  board('postal', 'spokes', 'postal', { kind: 'floor', floor: 30 }),
  board('kitchen', 'lanes', 'kitchen', { kind: 'floor', floor: 40 }),
  board('kitchen', 'switchbacks', 'kitchen', { kind: 'floor', floor: 60 }),
  board('kitchen', 'run', 'kitchen', { kind: 'floor', floor: 80 }),
  // Spokes showcases: the one shape no campaign dungeon uses.
  board('vault', 'spokes', 'spokes', { kind: 'floor', floor: 25 }),
  board('foundry', 'spokes', 'spokes', { kind: 'floor', floor: 50 }),
  board('servers', 'spokes', 'spokes', { kind: 'floor', floor: 75 }),
  board('executive', 'spokes', 'spokes', { kind: 'floor', floor: 100 }),
];
export const LAYOUTS: readonly LayoutDef[] = LAYOUT_SIZES.flatMap(size => [{ id: `${size}` as LayoutId, size, mirror: false }, { id: `${size}m` as LayoutId, size, mirror: true }]);
/** The board a new Endless Dungeon starts on: the original office. */
export const FIRST_BOARD: BoardId = 'basement:ring';

const byId = new Map(BOARDS.map(b => [b.id, b]));
export const boardDef = (id: string): BoardDef | undefined => byId.get(id as BoardId);
export const isBoardId = (v: unknown): v is BoardId => typeof v === 'string' && byId.has(v as BoardId);
export const layoutDef = (id: string): LayoutDef | undefined => LAYOUTS.find(l => l.id === id);
export const isLayoutId = (v: unknown): v is LayoutId => typeof v === 'string' && LAYOUTS.some(l => l.id === v);

/** What the catalogue's unlocks read: the deepest HQ dungeon ever cleared and the Endless best floor. */
export interface EarnedBy { cleared: number; bestFloor: number }
export const boardEarned = (b: BoardDef, by: EarnedBy): boolean =>
  b.unlock.kind === 'open' || (b.unlock.kind === 'clear' ? by.cleared >= b.unlock.n : by.bestFloor >= b.unlock.floor);
export const boardsEarned = (by: EarnedBy): BoardDef[] => BOARDS.filter(b => boardEarned(b, by));
/** The player-facing line for a board still to earn. */
export function unlockLine(b: BoardDef): string {
  switch (b.unlock.kind) {
    case 'open': return 'Open.';
    case 'clear': return `Clear Dungeon ${b.unlock.n} to earn it.`;
    case 'floor': return `Hold floor ${b.unlock.floor} in Overtime to earn it.`;
  }
}
/** The largest board size tier k allows (`boardSize(k) ≥ s`); 24 is always open. */
export const maxSizeFor = (tier: number): LayoutSize => [...LAYOUT_SIZES].reverse().find(s => boardSize(Math.max(1, tier)) >= s) ?? 24;
export const layoutOpen = (l: LayoutDef, tier: number) => l.size <= maxSizeFor(tier);
export const layoutsOpen = (tier: number): LayoutDef[] => LAYOUTS.filter(l => layoutOpen(l, tier));
/** The campaign dungeon whose generator has board size s (dungeon n has `boardSize(n)` = 24 + 2(n − 1)). */
export const generatorDungeonFor = (size: LayoutSize) => (size - 24) / 2 + 1;

/** The route graph and drawing of a board in a layout (cached; the mirror flips the drawing only). */
const cache = new Map<string, BoardLayout>();
export function catalogueLayout(boardId: BoardId, layoutId: LayoutId): BoardLayout {
  const key = `${boardId}/${layoutId}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const b = boardDef(boardId), l = layoutDef(layoutId);
  if (!b || !l) throw new Error('Unknown board or layout.');
  const plain = boardLayout(l.size, CHORD_LENGTH, b.shape);
  const out = l.mirror ? mirrorLayout(plain) : plain;
  cache.set(key, out);
  return out;
}
/** Flip a floor plan's drawing left to right (x → 1 − x). Links, branches and labels stay as they are. */
export function mirrorLayout(layout: BoardLayout): BoardLayout {
  const flip = (p: { x: number; y: number }) => ({ ...p, x: 1 - p.x });
  return { ...layout, pos: layout.pos.map(flip), landmark: flip(layout.landmark) };
}
