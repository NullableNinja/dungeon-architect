/**
 * The four stingers (doc 77). They follow the sound effects rather than double them: each waits until its moment's
 * own cue has sounded (the `win`/`lose` blips, the `rankup` arpeggio, the promotion's stamp) and is voiced on the pad
 * and celesta, low and soft, in C so it agrees with those blips (C-E-G). Seconds; `at` is when the cue started.
 */
import { MODES, chord, degree } from './theory';
import type { StingerId } from './types';
import { buildRig } from './voices';

export interface StingerPlan {
  /** Seconds after the moment's sound effect starts. */
  delay: number;
  /** Seconds the stinger lasts (the bed stays ducked for this long). */
  length: number;
}
export const STINGERS: Readonly<Record<StingerId, StingerPlan>> = {
  victory: { delay: 0.55, length: 2.6 },
  defeat: { delay: 0.75, length: 3.2 },
  clear: { delay: 0.85, length: 3.4 },
  promotion: { delay: 1.15, length: 2.8 },
};

const C = 48, MINOR = MODES.aeolian, MAJOR = MODES.ionian;

/** Schedule stinger `id` at audio time `at` into `out`; returns when it ends. */
export function playStinger(ctx: BaseAudioContext, out: AudioNode, id: StingerId, at: number): number {
  const { length } = STINGERS[id];
  const rig = buildRig(ctx, out, at, { pad: true, drone: true, bass: true, lead: true }, 0.28);
  const b = 0.42; // a beat
  switch (id) {
    case 'victory': // Ab - Bb - C: the dungeon's books balance. A small celesta "ding" on top, dry.
      rig.pad(chord(MINOR, C + 12, 5), at, 0.07, 0.01); rig.bass(C - 4, at, b * 0.9, 0.7);
      rig.pad(chord(MINOR, C + 12, 6), at + b, 0.07, 0.06); rig.bass(C - 2, at + b, b * 0.9, 0.7);
      rig.pad(chord(MAJOR, C + 12, 0), at + 2 * b, 0.08, 0.06); rig.bass(C, at + 2 * b, b * 2, 0.8); rig.drone(C - 12, at + 2 * b, 0.04);
      rig.lead(degree(MAJOR, C + 24, 4), at + 2 * b, 0.8, 0.6); rig.lead(degree(MAJOR, C + 36, 0), at + 3 * b, 0.6, 1.2);
      break;
    case 'defeat': // A minor, a line falling to the tonic and a long low A; no wah-wah.
      rig.pad(chord(MINOR, C + 9, 0), at, 0.06, 0.01); rig.drone(C - 15, at, 0.05);
      [[4, 0], [3, 1], [2, 2], [1, 3.2]].forEach(([d, k]) => rig.lead(degree(MINOR, C + 21, d!), at + k! * b * 1.2, 0.7, 0.7));
      rig.lead(degree(MINOR, C + 21, 0), at + 5 * b, 0.6, 1.4); rig.bass(C - 15, at + 5 * b, b * 3, 0.6);
      break;
    case 'clear': // F - C with a rising Cmaj9 on the mallet: the grand opening's ribbon.
      rig.pad(chord(MAJOR, C + 12, 3), at, 0.07, 0.01); rig.bass(C - 7, at, b * 1.8, 0.7);
      [0, 2, 4, 6, 8].forEach((d, k) => rig.lead(degree(MAJOR, C + 24, d), at + b * 0.5 * k, 0.75, 0.5));
      rig.pad(chord(MAJOR, C + 12, 0, 4), at + 2 * b, 0.08, 0.2); rig.bass(C, at + 2 * b, b * 3, 0.8); rig.drone(C - 12, at + 2 * b, 0.04);
      rig.lead(degree(MAJOR, C + 36, 0), at + 3.5 * b, 0.6, 1.3);
      break;
    case 'promotion': // The office bell: two celesta notes over F, then C. Stately, a little pleased with itself.
      rig.pad(chord(MAJOR, C + 12, 3), at, 0.07, 0.01); rig.bass(C - 7, at, b * 2, 0.7); rig.drone(C - 19, at, 0.035);
      rig.lead(degree(MAJOR, C + 24, 3), at, 0.8, 0.7); rig.lead(degree(MAJOR, C + 36, 0), at + b, 0.8, 0.9);
      rig.pad(chord(MAJOR, C + 12, 0), at + 2 * b, 0.08, 0.15); rig.bass(C, at + 2 * b, b * 3, 0.8);
      rig.lead(degree(MAJOR, C + 24, 4), at + 3 * b, 0.5, 1.2);
      break;
  }
  rig.stop(at + length);
  return at + length;
}
