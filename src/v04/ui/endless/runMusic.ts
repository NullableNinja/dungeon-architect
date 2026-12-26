/**
 * v1.0 E2b: the Overtime run's music (doc 77) through ONE seam. The screens call only `useRunMusic` and `runCue`.
 * Since E7's ids landed in `ui/music` (claude/v1-features 82050f5), this seam is a thin pass-through:
 *  - beds: E7's `endlessMusic(floor, special)` routes: `endless.run` (0.35 → 0.9 with depth) or `endless.boss` (the
 *    Nemesis at 1, the raider at 0.9). A boss-room beat on an ordinary floor plays `endless.boss` at 0.9 too.
 *  - cues: E7's `cue(id)`, which plays the sfx and then the stinger: `endless_warning` as a raider or Nemesis floor
 *    starts, `endless_floor_held`, `endless_bank` and `boss_down`.
 */
import { cue, endlessMusic, useMusicRoute, type CueId, type MusicRoute } from '../music';
import type { FloorKind } from '../../engine/endless/runState';

export type RunMusicState = 'endless.run' | 'endless.boss';
export type RunCue = Extract<CueId, 'endless_warning' | 'endless_floor_held' | 'endless_bank' | 'boss_down'>;

/** The route and intensity for this moment of a run (null: claim nothing, e.g. once the run is paid). */
export function runMusicFor(on: boolean, floor: number, kind: FloorKind, bossBeat: boolean): { route: MusicRoute; intensity: number } | null {
  if (!on) return null;
  const m = endlessMusic(floor, kind === 'party' ? null : kind);
  return bossBeat && m.route === 'endless.run' ? { route: 'endless.boss', intensity: 0.9 } : m;
}
/** Claim the run's music while the run screen is up. */
export function useRunMusic(on: boolean, floor: number, kind: FloorKind, bossBeat: boolean): void {
  const m = runMusicFor(on, floor, kind, bossBeat);
  useMusicRoute(m?.route ?? null, m?.intensity);
}
/** Play an Endless moment's cue (its sfx, then its stinger; both pass the Sound and Music settings). */
export function runCue(id: RunCue): void { cue(id); }
