/**
 * v1 juice R-008 sound pass (PRIYA-03): which paper cue a board landing makes, and the small timed cue plans the
 * moments use. Every cue goes through `play()` (sound.ts), so the Sound setting mutes all of it.
 */
import { useEffect } from 'react';
import type { SfxOptions } from '../../audio/paperSfx';
import type { Landing } from '../../engine/raid';
import { play, type Sfx } from '../sound';

/** One landing sound per tile family: trap shink, vault clunk, memo paper slide, build-site hammer, shrines a bell. */
export function landingCue(e: Pick<Landing, 'kind' | 'ev'>): { sfx: Sfx; opts?: SfxOptions } | null {
  switch (e.kind) {
    case 'trap': case 'sorting': case 'walk_in': case 'grill': case 'furnace': return { sfx: 'trap_spring' };
    case 'vault': return { sfx: 'door_slam', opts: { volume: 0.8 } };
    case 'dead_letter': return { sfx: 'coin_tick' };
    case 'memo': return { sfx: 'paper_rustle' };
    case 'build': return { sfx: 'stamp', opts: { pitch: 5 } };
    case 'card_shrine': return { sfx: 'card_flip' };
    case 'shrine': return { sfx: 'foil_flash', opts: { volume: 0.6 } };
    case 'campfire': return (e.ev?.hp ?? 0) > 0 ? { sfx: 'campfire' } : null;
    case 'records': case 'break_room': return { sfx: 'page_turn' };
    default: return null;
  }
}
export function playLanding(e: Pick<Landing, 'kind' | 'ev'> | undefined): void {
  const cue = e ? landingCue(e) : null;
  if (cue) play(cue.sfx, cue.opts);
}

/** A cue plan: [ms after start, cue, options]. */
export type CuePlan = readonly (readonly [number, Sfx, SfxOptions?])[];
/** Play a plan once when `key` first appears; skipping (`cut`) cancels what has not played yet. */
export function useCues(key: string | null, plan: CuePlan, cut = false): void {
  useEffect(() => {
    if (!key || cut) return;
    const timers = plan.map(([at, sfx, opts]) => window.setTimeout(() => play(sfx, opts), Math.max(0, at)));
    return () => timers.forEach(t => window.clearTimeout(t));
  }, [key, cut]); // eslint-disable-line react-hooks/exhaustive-deps
}
