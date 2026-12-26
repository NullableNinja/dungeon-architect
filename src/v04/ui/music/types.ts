/**
 * Background music (doc 77): the states the game asks for, the stingers, and the one interface a music source meets.
 * The procedural sources (procedural.ts) are placeholders; a recorded loop (fileSource.ts) can replace any state's
 * source with `registerMusicSource` (index.ts) without touching the screens that ask for music.
 */
export const MUSIC_STATES = ['town', 'dungeons', 'raid', 'boss', 'event', 'menu'] as const;
/** Where the player is: Home/Town, Dungeons and management, a raid, a boss fight, an event or mini-game, a quiet menu. */
export type MusicState = typeof MUSIC_STATES[number];
export const STINGER_IDS = ['victory', 'defeat', 'clear', 'promotion'] as const;
export type StingerId = typeof STINGER_IDS[number];

/**
 * One state's music. The director owns the clock: it calls `start` on a bar line of the outgoing source, then
 * `schedule` repeatedly with windows of the audio clock (a lookahead scheduler), then `stop` when it crossfades away.
 * A source plays into `out` (its own crossfade gain); it never touches the destination or the volume.
 */
export interface MusicSource {
  /** For tests and logs, e.g. "procedural:raid" or "file:raid.ogg". */
  readonly id: string;
  /** Seconds per bar. Crossfades land on this source's bar lines, counted from its `start` time. */
  readonly barSeconds: number;
  /** Optional preparation (fetch and decode a file). The director waits for it; a rejection falls back to procedural. */
  prepare?(ctx: BaseAudioContext): Promise<void>;
  /** Begin playing at audio time `at` (a bar line) into `out`. Called once per instance. */
  start(ctx: BaseAudioContext, out: AudioNode, at: number): void;
  /** Schedule whatever starts in [from, to) (audio seconds). A recorded loop may do nothing here. */
  schedule(from: number, to: number): void;
  /** Make no sound after `at` and release the nodes (a short tail is allowed). */
  stop(at: number): void;
  /** 0–1: how tense the moment is (raid near the boss, at a fork). Procedural sources apply it on the next bar line. */
  setIntensity?(value: number): void;
}

/** Makes a fresh source for a state (a source is started once; each visit to a state gets a new one). */
export type MusicSourceFactory = (state: MusicState, seed: string) => MusicSource;
