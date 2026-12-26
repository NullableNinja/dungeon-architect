/**
 * v1.0 E2b: the Overtime run's music (doc 77) through ONE seam, so E7's Endless states drop in with a one-file change.
 *
 * The lead asked for the states `endless.run` and `endless.boss` and the cues `endless_floor_held`, `endless_bank` and
 * `boss_down`. They are not in `ui/music` yet (its states are town, dungeons, raid, boss, event and menu), so until E7
 * lands them they map onto what exists:
 *   endless.run  → 'raid' (intensity climbs with the floor)   endless.boss → 'boss'
 *   endless_floor_held → the 'overtime_floor' cue (the bed ducks under it)   endless_bank → 'coin_shower'   boss_down → 'win'
 * When E7 ships the names, point `RUN_MUSIC` and `RUN_CUES` at them; the screens call only `useRunMusic` and `runCue`.
 */
import { useMusic, type MusicState } from '../music';
import { play, type Sfx } from '../sound';

export type RunMusicState = 'endless.run' | 'endless.boss';
export type RunCue = 'endless_floor_held' | 'endless_bank' | 'boss_down';

/** The music state each Endless state plays as (E7: swap in the real states here). */
export const RUN_MUSIC: Readonly<Record<RunMusicState, MusicState>> = { 'endless.run': 'raid', 'endless.boss': 'boss' };
/** The cue each Endless moment plays as (E7: swap in the real cues here). */
export const RUN_CUES: Readonly<Record<RunCue, Sfx>> = { endless_floor_held: 'overtime_floor', endless_bank: 'coin_shower', boss_down: 'win' };

/** Claim the run's music while the run screen is up (null: claim nothing, e.g. on the results). */
export function useRunMusic(state: RunMusicState | null, floor = 1): void {
  // Tension climbs over the first 25 floors (the first Nemesis), then holds.
  useMusic(state ? RUN_MUSIC[state] : null, Math.min(1, Math.max(0, (floor - 1) / 25)));
}
/** Play an Endless moment's cue (it passes the Sound setting like every other cue). */
export function runCue(cue: RunCue): void { play(RUN_CUES[cue]); }
