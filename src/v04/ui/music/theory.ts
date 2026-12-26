/** Small music theory for the procedural placeholder (doc 77): modes, scale degrees, MIDI to Hz, a seeded picker. */
import { createRng } from '../../../engine/rng';

export const MODES = {
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  harmonic: [0, 2, 3, 5, 7, 8, 11],
  ionian: [0, 2, 4, 5, 7, 9, 11],
} as const;
export type Mode = readonly number[];

export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

/** The MIDI note of scale degree `deg` (0 = root; negative and > 6 wrap into other octaves). */
export function degree(mode: Mode, root: number, deg: number): number {
  const n = mode.length, oct = Math.floor(deg / n), i = ((deg % n) + n) % n;
  return root + oct * 12 + mode[i]!;
}
/** A stacked-thirds chord on degree `deg`: root, third, fifth (and the seventh when `notes` is 4). */
export const chord = (mode: Mode, root: number, deg: number, notes = 3) =>
  Array.from({ length: notes }, (_, k) => degree(mode, root, deg + k * 2));

export interface Dice {
  float(): number;
  int(n: number): number;
  chance(p: number): boolean;
  pick<T>(xs: readonly T[]): T;
}
export function dice(seed: string, stream: string): Dice {
  const rng = createRng(seed, stream);
  const float = () => rng.nextFloat();
  const int = (n: number) => Math.floor(float() * n);
  return { float, int, chance: p => float() < p, pick: xs => xs[int(xs.length)]! };
}
