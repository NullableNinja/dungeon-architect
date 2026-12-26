/**
 * Background music (doc 77): the states the game asks for, the stingers, and the one interface a music source meets.
 * The procedural sources (procedural.ts) are placeholders; a recorded loop (fileSource.ts) can replace any state's
 * source with `registerMusicSource` (index.ts) without touching the screens that ask for music.
 */
export const MUSIC_STATES = ['town', 'dungeons', 'raid', 'boss', 'event', 'menu', 'bestiary', 'endless'] as const;
/**
 * Where the player is: Home/Town, Dungeons and management, a raid, the final boss, an event or mini-game, a quiet menu,
 * the Bestiary (doc 76 MU-05) and an Endless Dungeon run (MU-06). Screens name a route (routes.ts), not a state.
 */
export type MusicState = typeof MUSIC_STATES[number];
export const STINGER_IDS = [
  'victory', 'defeat', 'clear', 'promotion', // doc 77
  // v1.0 (doc 78 E7, doc 76 ST-01…07): the new features' moments
  'ready', 'soft_wall', 'warning', 'boss_down', 'floor_held', 'bank', 'jackpot', 'bullseye',
  'page_complete', 'secret', 'records_complete', 'season_finale', 'beat', 'walkthrough_done',
  'milestone', // E3: an event track step claimed
] as const;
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
