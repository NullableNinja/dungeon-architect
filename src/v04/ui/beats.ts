import type { BattleEvent } from '../engine/battle';

/**
 * Playback groups events into beats: one beat per action, holding that action's hits, heals, statuses and
 * knock-outs. Speed changes the gap between beats, never how long an effect stays visible (EFFECT_MS),
 * which fixes the old 4× strobe where every micro-event was its own flash.
 */
export interface Beat { events: BattleEvent[] }
export const EFFECT_MS = 650;
const BASE_BEAT_MS = 950;
export const beatDelay = (speed: number) => Math.max(320, Math.round(BASE_BEAT_MS / speed));

export function groupBeats(events: BattleEvent[]): Beat[] {
  const beats: Beat[] = [];
  for (const event of events) {
    const startsBeat = event.kind === 'action' || event.kind === 'start' || event.kind === 'end' || beats.length === 0;
    const last = beats[beats.length - 1];
    if (startsBeat || !last || last.events[0]!.kind === 'end') beats.push({ events: [event] });
    else last.events.push(event);
  }
  return beats;
}
