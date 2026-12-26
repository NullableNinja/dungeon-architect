/**
 * The six procedural placeholder tracks (doc 77). Dark-fantasy office: minor modes, a soft pad and celesta, a dry
 * aside now and then, never a cartoon. Intensity (0–1) adds layers on bar lines; `base` is the state's resting level.
 */
import { MODES, type Mode } from './theory';
import type { MusicState } from './types';
import type { RigParts } from './voices';

/** A bass note: [16th step in the bar, chord tone (0 root, 1 third, 2 fifth, 3 octave), length in 16ths]. */
export type BassHit = readonly [number, number, number];
export interface Style {
  bpm: number; beats: number; root: number; mode: Mode;
  /** Chord degrees, one per bar, a phrase long; the director picks one per phrase. */
  progressions: readonly (readonly number[])[];
  phraseBars: number;
  pad: number; drone: number; bass: number; lead: number;
  /** 0–1: the share of bars with a lead line. */
  leadDensity: number;
  /** MIDI note the lead centres on. */
  leadCentre: number;
  /** 16th steps a motif may use, per bar (one is picked per phrase). */
  leadRhythms: readonly (readonly number[])[];
  bassPatterns: readonly (readonly BassHit[])[];
  /** Intensity thresholds for each percussion layer (> 1 = never). */
  hatAt: number; hat16At: number; kickAt: number; snareAt: number;
  /** 0–0.33 of a 16th: the late offbeats. */
  swing: number;
  /** 16ths between hats below the 16th-hat threshold (2 = eighths, 4 = a clock tick on the beat), and their level. */
  hatEvery?: number; hatLevel?: number;
  cutoff: number;
  base: number;
  parts: RigParts;
}

const q = (beats: number) => beats * 4;
const WALTZ_BASS: readonly BassHit[][] = [[[0, 0, 8]], [[0, 0, 6], [8, 2, 4]], [[0, 0, 4], [4, 2, 3], [8, 3, 3]]];
const PULSE_8: BassHit[] = [0, 2, 4, 6, 8, 10, 12, 14].map(s => [s, 0, 1] as const);

export const STYLES: Readonly<Record<MusicState, Style>> = {
  // Home / Town: a slow wry waltz. Pad and celesta; the bass only marks the bar. Office melancholy.
  town: {
    bpm: 66, beats: 3, root: 50, mode: MODES.aeolian, phraseBars: 4,
    progressions: [[0, 5, 3, 4], [0, 3, 6, 2], [0, 5, 6, 4], [3, 0, 5, 4]],
    pad: 0.06, drone: 0.03, bass: 0.6, lead: 0.7, leadDensity: 0.55, leadCentre: 74,
    leadRhythms: [[0, 6], [0, 4, 8], [2, 8], [0, 8, 10]],
    bassPatterns: WALTZ_BASS,
    // v1.0 E7: the Town street walk (intensity 0.5) adds a soft brushed step on each beat; at rest it is unchanged.
    hatAt: 0.45, hat16At: 2, kickAt: 2, snareAt: 2, swing: 0, hatEvery: 4, hatLevel: 0.7, cutoff: 650, base: 0, parts: { perc: true, kick: false },
  },
  // Dungeons / management: steady, a light pulse; the paperwork of running a dungeon.
  dungeons: {
    bpm: 88, beats: 4, root: 45, mode: MODES.dorian, phraseBars: 4,
    progressions: [[0, 0, 6, 3], [0, 3, 0, 4], [0, 6, 5, 6], [3, 4, 0, 0]],
    pad: 0.05, drone: 0.025, bass: 0.55, lead: 0.6, leadDensity: 0.5, leadCentre: 69,
    leadRhythms: [[0, 6, 8], [4, 10], [0, 3, 6, 12], [8, 10, 12]],
    bassPatterns: [[[0, 0, 2], [4, 0, 2], [8, 0, 2], [12, 0, 2]], [[0, 0, 2], [6, 2, 2], [8, 0, 2], [14, 3, 1]], [[0, 0, 3], [8, 2, 3], [12, 0, 2]]],
    hatAt: 0.2, hat16At: 2, kickAt: 0.75, snareAt: 2, swing: 0.08, cutoff: 800, base: 0.1, parts: { perc: true, kick: true },
  },
  // Raid: tension in Phrygian; the pulse gets busier as the party nears the boss and at forks.
  raid: {
    bpm: 100, beats: 4, root: 40, mode: MODES.phrygian, phraseBars: 4,
    progressions: [[0, 1, 0, 6], [0, 0, 1, 1], [0, 5, 1, 0], [0, 6, 5, 1]],
    pad: 0.045, drone: 0.04, bass: 0.7, lead: 0.55, leadDensity: 0.45, leadCentre: 64,
    leadRhythms: [[0, 3, 6], [8, 11, 14], [0, 2, 8], [4, 6, 12, 14]],
    bassPatterns: [PULSE_8, [[0, 0, 1], [2, 0, 1], [3, 3, 1], [6, 0, 1], [8, 0, 1], [10, 0, 1], [11, 1, 1], [14, 0, 1]], [[0, 0, 2], [3, 0, 1], [6, 0, 2], [10, 0, 1], [12, 2, 2]]],
    hatAt: 0, hat16At: 0.85, kickAt: 0.4, snareAt: 0.7, swing: 0, cutoff: 750, base: 0.3, parts: { perc: true, kick: true },
  },
  // Boss: the most intense; a driving kick and backbeat, the drone up front, the lead in short stabs.
  boss: {
    bpm: 112, beats: 4, root: 40, mode: MODES.phrygian, phraseBars: 4,
    progressions: [[0, 1, 0, 1], [0, 0, 6, 1], [0, 5, 6, 1], [0, 1, 5, 4]],
    pad: 0.05, drone: 0.06, bass: 0.85, lead: 0.6, leadDensity: 0.6, leadCentre: 64,
    leadRhythms: [[0, 3, 6, 8], [0, 6, 12], [2, 4, 10, 12], [0, 1, 2, 8]],
    bassPatterns: [PULSE_8, [[0, 0, 1], [1, 0, 1], [3, 0, 1], [4, 0, 1], [6, 1, 1], [8, 0, 1], [9, 0, 1], [11, 0, 1], [12, 0, 1], [14, 1, 1]]],
    hatAt: 0, hat16At: 0.55, kickAt: 0, snareAt: 0, swing: 0, cutoff: 950, base: 0.7, parts: { perc: true, kick: true },
  },
  // Events / mini-games: brighter (Dorian's raised sixth), a little swing, a busier mallet; still in a minor key.
  event: {
    bpm: 116, beats: 4, root: 43, mode: MODES.dorian, phraseBars: 4,
    progressions: [[0, 3, 0, 3], [0, 6, 3, 4], [5, 6, 0, 0], [0, 3, 6, 2]],
    pad: 0.04, drone: 0, bass: 0.6, lead: 0.65, leadDensity: 0.8, leadCentre: 74,
    leadRhythms: [[0, 2, 4, 8, 10], [0, 3, 6, 10], [2, 6, 8, 12, 14], [0, 4, 6, 7, 12]],
    bassPatterns: [[[0, 0, 1], [4, 2, 1], [8, 3, 1], [12, 2, 1]], [[0, 0, 1], [6, 0, 1], [8, 2, 1], [14, 1, 1]], [[0, 0, 2], [3, 2, 1], [8, 0, 2], [11, 3, 1]]],
    hatAt: 0, hat16At: 2, kickAt: 0.5, snareAt: 2, swing: 0.25, cutoff: 1300, base: 0.3, parts: { perc: true, kick: true, drone: false },
  },
  // Bestiary / menus: a held pad and drone, a celesta note now and then. Quiet enough to read over.
  menu: {
    bpm: 56, beats: 4, root: 50, mode: MODES.aeolian, phraseBars: 4,
    progressions: [[0, 5, 0, 3], [0, 3, 5, 4], [0, 0, 5, 5]],
    pad: 0.045, drone: 0.03, bass: 0, lead: 0.5, leadDensity: 0.3, leadCentre: 76,
    leadRhythms: [[0], [8], [4, 12]],
    bassPatterns: [[]],
    hatAt: 2, hat16At: 2, kickAt: 2, snareAt: 2, swing: 0, cutoff: 550, base: 0, parts: { bass: false, perc: false, kick: false },
  },
  // v1.0 E7, doc 76 MU-05. Bestiary: the library after hours. Slow, a long-ringing celesta like a music box, a sparse
  // plucked bass, and a quiet clock tick on the beat. Quiet enough to read under; ST-05 (secret) is in this key.
  bestiary: {
    bpm: 76, beats: 4, root: 42, mode: MODES.aeolian, phraseBars: 4,
    progressions: [[0, 5, 3, 4], [0, 2, 5, 4], [5, 3, 0, 4], [0, 6, 5, 4]],
    pad: 0.03, drone: 0, bass: 0.4, lead: 0.55, leadDensity: 0.5, leadCentre: 78,
    leadRhythms: [[0, 6, 8], [2, 10], [0, 4, 12], [8]],
    bassPatterns: [[[0, 0, 6]], [[0, 0, 4], [8, 2, 4]]],
    hatAt: 0, hat16At: 2, kickAt: 2, snareAt: 2, swing: 0, hatEvery: 4, hatLevel: 0.45, cutoff: 600, base: 0, parts: { perc: true, kick: false, drone: false },
  },
  // v1.0 E7, doc 76 MU-06. Endless Dungeon run: the raid's pulse a key lower with a darker bass. Intensity climbs with
  // the floor (routes.ts); the Nemesis and raider floors use the boss state.
  endless: {
    bpm: 104, beats: 4, root: 37, mode: MODES.aeolian, phraseBars: 4,
    progressions: [[0, 5, 6, 0], [0, 0, 5, 4], [0, 3, 5, 6], [0, 6, 3, 4]],
    pad: 0.045, drone: 0.05, bass: 0.75, lead: 0.5, leadDensity: 0.4, leadCentre: 61,
    leadRhythms: [[0, 3, 6], [8, 10, 14], [0, 6, 12], [2, 4, 10]],
    bassPatterns: [PULSE_8, [[0, 0, 2], [3, 0, 1], [6, 0, 2], [8, 0, 1], [10, 2, 1], [12, 0, 2], [15, 3, 1]]],
    hatAt: 0, hat16At: 0.85, kickAt: 0.35, snareAt: 0.65, swing: 0, cutoff: 700, base: 0.35, parts: { perc: true, kick: true },
  },
};

export const barSeconds = (s: Pick<Style, 'bpm' | 'beats'>) => s.beats * 60 / s.bpm;
export const stepsPerBar = (s: Pick<Style, 'beats'>) => q(s.beats);
