/**
 * The stingers (doc 77; v1.0 E7 and doc 76 ST-01…07). They follow the sound effects rather than double them: each waits
 * until its moment's own cue has sounded and is voiced on pad, celesta and bass, low and soft. Most are in C, so they
 * agree with the `win`/`lose`/`rankup` blips (C-E-G); the Bestiary's are in its own key (F# minor / A). Seconds.
 * A newer stinger stops an older one that is still ringing (doc 76 §4.3).
 */
import { MODES, chord, degree } from './theory';
import type { StingerId } from './types';
import { buildRig, type Rig } from './voices';

export interface StingerPlan {
  /** Seconds after the moment's sound effect starts. */
  delay: number;
  /** Seconds the stinger lasts (the bed stays ducked for this long, plus 0.3 s). */
  length: number;
}
export const STINGERS: Readonly<Record<StingerId, StingerPlan>> = {
  victory: { delay: 0.55, length: 2.6 },
  defeat: { delay: 0.75, length: 3.2 },
  clear: { delay: 0.85, length: 3.4 },
  promotion: { delay: 1.15, length: 2.8 },
  ready: { delay: 0.2, length: 2.2 },
  soft_wall: { delay: 0.3, length: 2.4 },
  warning: { delay: 0.1, length: 2.8 },
  boss_down: { delay: 0.4, length: 3.2 },
  floor_held: { delay: 0.3, length: 1.8 },
  bank: { delay: 0.35, length: 2.4 },
  jackpot: { delay: 0.9, length: 2.6 },
  bullseye: { delay: 0.65, length: 3.2 },
  page_complete: { delay: 0.55, length: 2.6 },
  secret: { delay: 0.15, length: 2.2 },
  records_complete: { delay: 0.95, length: 3.8 },
  season_finale: { delay: 0.7, length: 4.6 },
  beat: { delay: 0.15, length: 1.3 },
  walkthrough_done: { delay: 0.3, length: 3 },
  milestone: { delay: 0.65, length: 1.8 },
};

const C = 48, MINOR = MODES.aeolian, MAJOR = MODES.ionian, PHRYG = MODES.phrygian;
const FS = 42; // the Bestiary's F# (A major is its relative)
const A = 45;
const b = 0.42; // a beat

/** Celesta notes [scale degree, beat] in `mode` on `root`, at `v`, each ringing `decay` s. */
function line(rig: Rig, mode: readonly number[], root: number, at: number, notes: readonly (readonly [number, number])[], v: number, decay: number) {
  for (const [d, k] of notes) rig.lead(degree(mode, root, d), at + k * b, v, decay);
}

/** Schedule stinger `id` at audio time `at` into `out`; returns when it ends and a way to cut it short. */
export function playStinger(ctx: BaseAudioContext, out: AudioNode, id: StingerId, at: number): { end: number; stop(when: number): void } {
  const { length } = STINGERS[id];
  const rig = buildRig(ctx, out, at, { pad: true, drone: true, bass: true, lead: true }, 0.28);
  switch (id) {
    case 'victory': // Ab - Bb - C: the dungeon's books balance. A small celesta "ding" on top, dry.
      rig.pad(chord(MINOR, C + 12, 5), at, 0.07, 0.01); rig.bass(C - 4, at, b * 0.9, 0.7);
      rig.pad(chord(MINOR, C + 12, 6), at + b, 0.07, 0.06); rig.bass(C - 2, at + b, b * 0.9, 0.7);
      rig.pad(chord(MAJOR, C + 12, 0), at + 2 * b, 0.08, 0.06); rig.bass(C, at + 2 * b, b * 2, 0.8); rig.drone(C - 12, at + 2 * b, 0.04);
      rig.lead(degree(MAJOR, C + 24, 4), at + 2 * b, 0.8, 0.6); rig.lead(degree(MAJOR, C + 36, 0), at + 3 * b, 0.6, 1.2);
      break;
    case 'defeat': // A minor, a line falling to the tonic and a long low A; rueful, never a sad trombone.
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
    case 'ready': // The Ready card: Bb - C, a quick rising G-C-E. Momentum, not a fanfare.
      rig.pad(chord(MINOR, C + 12, 6), at, 0.06, 0.01); rig.bass(C - 2, at, b * 0.9, 0.7);
      line(rig, MAJOR, C + 24, at, [[4, 0.5], [7, 1], [9, 1.5]], 0.7, 0.6);
      rig.pad(chord(MAJOR, C + 12, 0), at + 2 * b, 0.07, 0.08); rig.bass(C, at + 2 * b, b * 2, 0.8);
      break;
    case 'soft_wall': // The soft wall: a small "huh". C falls to B, then a held E over F: you have outgrown the place.
      rig.pad(chord(MINOR, C + 9, 0), at, 0.05, 0.01); rig.bass(C - 15, at, b * 2, 0.55);
      rig.lead(degree(MAJOR, C + 24, 0), at, 0.6, 0.5); rig.lead(degree(MAJOR, C + 12, 6), at + b, 0.55, 0.5);
      rig.pad(chord(MAJOR, C + 12, 3), at + 2 * b, 0.06, 0.2); rig.bass(C - 7, at + 2 * b, b * 2.5, 0.6);
      rig.lead(degree(MAJOR, C + 24, 2), at + 2.5 * b, 0.5, 1.2);
      break;
    case 'warning': // ST-06, champion or Nemesis incoming: a low two-note warning (E - F) and a typewriter bell.
      rig.drone(40 - 12, at, 0.06); rig.pad(chord(PHRYG, 52, 0), at, 0.04, 0.01);
      rig.bass(40, at, b * 1.5, 0.9); rig.bass(41, at + 2 * b, b * 2.5, 0.9);
      rig.lead(96, at + 4.5 * b, 0.4, 0.25);
      break;
    case 'boss_down': // ST-07, the boss falls: the theme's last phrase on the celesta alone, no band.
      line(rig, MINOR, C + 24, at, [[4, 0], [3, 0.75], [2, 1.5], [1, 2.25], [0, 3]], 0.7, 0.8);
      rig.bass(C - 12, at + 3 * b, b * 4, 0.5);
      break;
    case 'floor_held': // An Endless floor held: two notes and a settled chord, small, it happens every floor.
      rig.pad(chord(MINOR, 49, 0), at, 0.04, 0.01); rig.bass(37, at, b * 2, 0.6);
      line(rig, MINOR, 61, at, [[2, 0], [4, 0.75]], 0.55, 0.7);
      break;
    case 'bank': // Clock out with the bank: coins down the stairs, C - G - E - C, landing on C.
      line(rig, MAJOR, C + 36, at, [[0, 0], [-3, 0.4], [-5, 0.8], [-7, 1.2]], 0.6, 0.45);
      rig.pad(chord(MAJOR, C + 12, 0), at + 1.2 * b, 0.06, 0.05); rig.bass(C, at + 1.2 * b, b * 2.5, 0.7);
      break;
    case 'jackpot': // The Jackpot corner: a fairground run up two octaves of C, then F - C under it.
      rig.pad(chord(MAJOR, C + 12, 3), at, 0.06, 0.01); rig.bass(C - 7, at, b * 1.5, 0.7);
      line(rig, MAJOR, C + 24, at, [0, 2, 4, 7, 9, 11, 14].map((d, k) => [d, k * 0.25] as const), 0.6, 0.35);
      rig.pad(chord(MAJOR, C + 12, 0), at + 2 * b, 0.07, 0.1); rig.bass(C, at + 2 * b, b * 2.5, 0.8); rig.lead(degree(MAJOR, C + 36, 2), at + 2 * b, 0.55, 1.1);
      break;
    case 'bullseye': // Bullseye x5: the Jackpot run, then once more a step higher, ending on the top C.
      rig.pad(chord(MAJOR, C + 12, 3), at, 0.06, 0.01); rig.bass(C - 7, at, b * 1.5, 0.7);
      line(rig, MAJOR, C + 24, at, [0, 2, 4, 7, 9, 11, 14].map((d, k) => [d, k * 0.25] as const), 0.6, 0.35);
      rig.pad(chord(MAJOR, C + 12, 4), at + 2 * b, 0.06, 0.1); rig.bass(C - 5, at + 2 * b, b * 1.5, 0.7);
      line(rig, MAJOR, C + 24, at + 2 * b, [1, 3, 6, 8, 11].map((d, k) => [d, k * 0.25] as const), 0.55, 0.35);
      rig.pad(chord(MAJOR, C + 12, 0), at + 4 * b, 0.07, 0.1); rig.bass(C, at + 4 * b, b * 2.5, 0.8); rig.lead(degree(MAJOR, C + 36, 7), at + 4 * b, 0.5, 1.1);
      break;
    case 'page_complete': // ST-04, a Bestiary page: a rising celesta arpeggio in A and a soft low thump on the last note.
      rig.pad(chord(MAJOR, A + 12, 3), at, 0.05, 0.01);
      line(rig, MAJOR, A + 24, at, [[0, 0], [2, 0.4], [4, 0.8], [7, 1.2]], 0.65, 0.6);
      rig.pad(chord(MAJOR, A + 12, 0), at + 1.2 * b, 0.06, 0.1); rig.bass(A - 12, at + 1.2 * b, b * 2.5, 0.8);
      break;
    case 'secret': // ST-05, a secret revealed: a music-box phrase in F# minor with a high shimmer.
      line(rig, MINOR, FS + 36, at, [[4, 0], [3, 0.5], [2, 1], [4, 1.5], [0, 2.25]], 0.75, 0.9);
      rig.pad(chord(MINOR, FS + 24, 0), at + b, 0.025, 0.3);
      break;
    case 'records_complete': // The Complete Records: D - E - A with the page arpeggio twice, the binder closing.
      rig.pad(chord(MAJOR, A + 12, 3), at, 0.06, 0.01); rig.bass(A - 7, at, b * 1.8, 0.7);
      line(rig, MAJOR, A + 24, at, [[0, 0], [2, 0.4], [4, 0.8], [7, 1.2]], 0.6, 0.5);
      rig.pad(chord(MAJOR, A + 12, 4), at + 2 * b, 0.06, 0.1); rig.bass(A - 5, at + 2 * b, b * 1.8, 0.7);
      line(rig, MAJOR, A + 24, at + 2 * b, [[1, 0], [4, 0.4], [6, 0.8], [8, 1.2]], 0.6, 0.5);
      rig.pad(chord(MAJOR, A + 12, 0, 4), at + 4 * b, 0.07, 0.15); rig.bass(A - 12, at + 4 * b, b * 3, 0.8); rig.drone(A - 24, at + 4 * b, 0.04);
      rig.lead(degree(MAJOR, A + 36, 0), at + 4.5 * b, 0.55, 1.4);
      break;
    case 'season_finale': // The season's finale: the clear's ribbon, longer, Ab - Bb - C into a held Cmaj9.
      rig.pad(chord(MINOR, C + 12, 5), at, 0.06, 0.01); rig.bass(C - 4, at, b * 1.8, 0.7);
      rig.pad(chord(MINOR, C + 12, 6), at + 2 * b, 0.06, 0.1); rig.bass(C - 2, at + 2 * b, b * 1.8, 0.7);
      line(rig, MAJOR, C + 24, at, [[0, 0], [2, 0.5], [4, 1], [5, 2], [7, 2.5], [9, 3]], 0.6, 0.6);
      rig.pad(chord(MAJOR, C + 12, 0, 4), at + 4 * b, 0.08, 0.2); rig.bass(C, at + 4 * b, b * 4, 0.85); rig.drone(C - 12, at + 4 * b, 0.045);
      line(rig, MAJOR, C + 24, at + 4 * b, [[7, 0], [9, 0.5], [11, 1], [14, 1.5]], 0.55, 1.2);
      break;
    case 'beat': // A walkthrough beat: "noted". Two soft celesta notes, no band; it happens often in the first minutes.
      line(rig, MAJOR, C + 24, at, [[2, 0], [5, 0.5]], 0.6, 0.7);
      break;
    case 'walkthrough_done': // The walkthrough ends: F - G - C, warm, a held E on top. Momentum into Dungeon 2.
      rig.pad(chord(MAJOR, C + 12, 3), at, 0.06, 0.01); rig.bass(C - 7, at, b * 1.8, 0.7);
      rig.pad(chord(MAJOR, C + 12, 4), at + 2 * b, 0.06, 0.1); rig.bass(C - 5, at + 2 * b, b * 1.8, 0.7);
      line(rig, MAJOR, C + 24, at, [[0, 0], [2, 1], [4, 2], [6, 3]], 0.6, 0.6);
      rig.pad(chord(MAJOR, C + 12, 0), at + 4 * b, 0.07, 0.15); rig.bass(C, at + 4 * b, b * 2.5, 0.8); rig.lead(degree(MAJOR, C + 24, 7), at + 4 * b, 0.55, 1.1);
      break;
    case 'milestone': // An event track step: a small step up, E - G over C, quick and bright. It happens often.
      rig.pad(chord(MAJOR, C + 12, 0), at, 0.045, 0.01); rig.bass(C, at, b * 1.5, 0.6);
      line(rig, MAJOR, C + 24, at, [[2, 0], [4, 0.5]], 0.55, 0.6);
      break;
  }
  rig.stop(at + length);
  return { end: at + length, stop: when => rig.stop(when) };
}
