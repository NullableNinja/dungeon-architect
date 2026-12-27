/**
 * trueScale (Tommy, 2026-12-27): characters at their true relative heights instead of fit-to-box, behind the `trueScale`
 * switch. Today every MonsterSprite and CharacterSprite fills its box, so a slime and an ogre render the same size.
 *
 * - `src/v04/content/looks/sizes.json`: each monster id and hero class has a size class (tiny 0.45, small 0.7, medium 1.0,
 *   large 1.4, huge 1.8 of a human adventurer's height) and, for floating creatures, a `hover` lift;
 * - `src/v04/engine/lookMetrics.json` (written by tools/process-v05-art.py): where each look's art sits in its idle cell,
 *   [top, bottom] as fractions of the cell height, so today's fit-to-box art scales correctly too.
 *
 * Pure data and maths; the drawing lives in ui/art05.tsx (`trueScaleStyle`).
 */
import sizes from '../content/looks/sizes.json';
import metrics from './lookMetrics.json';

export type SizeClass = 'tiny' | 'small' | 'medium' | 'large' | 'huge';
export type ScaleKind = 'hero' | 'monster';
interface SizeEntry { size: SizeClass; hover?: number }

const CLASSES = sizes.classes as Record<SizeClass, number>;
const HEROES = sizes.heroes as Record<string, SizeEntry>;
const MONSTERS = sizes.monsters as Record<string, SizeEntry>;
const METRICS = metrics as unknown as { characters: Record<string, [number, number]>; monsters: Record<string, [number, number]> };

/** Where the art sits in a cell when a look has no measurement: the house average (about 0.14 to 0.88). */
export const DEFAULT_METRICS: readonly [number, number] = [0.14, 0.88];

const entryOf = (kind: ScaleKind, id: string): SizeEntry | undefined => (kind === 'hero' ? HEROES : MONSTERS)[id];

/** The size class of a monster type or hero class (medium when unknown). */
export const sizeClassOf = (kind: ScaleKind, id: string): SizeClass => entryOf(kind, id)?.size ?? 'medium';

/** Height relative to a human adventurer: 1.0 for the heroes, 0.45 for a slime, 1.8 for a dragon. */
export const spriteScale = (kind: ScaleKind, id: string): number => CLASSES[sizeClassOf(kind, id)];

/** A floating creature's lift above the floor, as a fraction of the human height (0 for everyone on their feet). */
export const hoverOf = (kind: ScaleKind, id: string): number => entryOf(kind, id)?.hover ?? 0;

/** [top, bottom] of a look's art in its idle cell. */
export function lookMetrics(kind: ScaleKind, look: string | null | undefined): readonly [number, number] {
  const table = kind === 'hero' ? METRICS.characters : METRICS.monsters;
  const m = look ? table[look] : undefined;
  return m && m[1] > m[0] ? m : DEFAULT_METRICS;
}

/**
 * The cell geometry for drawing a look at true scale, in units of the human height H (the container's `--true-human`):
 * the square cell is `cell` × H on a side, and its bottom edge sits `drop` × H below the floor, so the art's feet (its
 * bottom row) land on the floor and its height is spriteScale × H. A hovering creature is lifted by `hover` × H.
 */
export function trueScaleGeometry(kind: ScaleKind, id: string, look?: string | null): { cell: number; drop: number } {
  const [top, bottom] = lookMetrics(kind, look);
  const cell = spriteScale(kind, id) / (bottom - top);
  return { cell, drop: cell * (1 - bottom) - hoverOf(kind, id) };
}
