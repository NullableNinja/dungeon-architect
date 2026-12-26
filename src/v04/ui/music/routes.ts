/**
 * Which music each place asks for (doc 77). Pure and tiny, so the screens' hooks stay one line each.
 */
import type { RaidState } from '../../engine/raid';
import type { Room } from '../rooms';
import type { MusicState } from './types';

/** Home/Town is the Town and HQ; the Dungeons tab and the management rooms are `dungeons`. */
export const ROOM_MUSIC: Readonly<Record<Room, MusicState>> = {
  town: 'town', hq: 'town', dungeons: 'dungeons', facilities: 'dungeons', crew: 'dungeons', hire: 'dungeons', gear: 'dungeons', company: 'dungeons',
};

/**
 * A raid's music: the boss state during a boss battle (the final boss hardest), else the raid state with an intensity
 * that climbs from 0.3 toward 0.9 as the alarm turns pass (`gates`: the turns the mini, mid and final bosses ring),
 * plus a lift at a fork and in a room battle.
 */
export function raidMusic(r: Pick<RaidState, 'stage' | 'context' | 'gatesDone' | 'turn'> & { fork?: unknown }, gates?: readonly number[]): { state: MusicState; intensity: number } {
  if (r.stage === 'battle' && r.context?.kind === 'boss') return { state: 'boss', intensity: r.context.gate === 'final' ? 1 : r.context.gate === 'mid' ? 0.85 : 0.7 };
  const done = Math.max(0, Math.min(3, r.gatesDone));
  let toward = 0;
  if (gates && done < 3) {
    const prev = done === 0 ? 0 : gates[done - 1] ?? 0, next = gates[done] ?? prev + 1;
    toward = next > prev ? Math.max(0, Math.min(1, (r.turn - prev) / (next - prev))) : 0;
  }
  let i = 0.3 + 0.18 * (done + toward);
  if (r.stage === 'fork' || r.fork) i += 0.2;
  if (r.stage === 'battle') i += 0.1;
  return { state: 'raid', intensity: Math.round(Math.min(1, i) * 20) / 20 }; // steps of 0.05: no change on every render
}
