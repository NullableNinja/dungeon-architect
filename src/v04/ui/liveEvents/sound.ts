/**
 * Live events · music and cues through E7's API (doc 77 §6, claude/music-procedural 63d8ded: `cue`, `useCue`,
 * `useMusicRoute`). Read off the music module at load, so this works before and after E7's API reaches this branch:
 * when it is absent, the hub claims the `event` music state and a cue plays its fallback sfx (or nothing).
 * One call per moment: the Jackpot cue includes its stinger, so nothing else plays `jackpot` beside it.
 */
import { useEffect } from 'react';
import * as music from '../music';
import { audioContext, play, type Sfx } from '../sound';

type CueOpts = { musicOnly?: boolean };
type E7 = { cue?: (id: string, o?: CueOpts) => void; useCue?: (key: string | null, id: string | null, o?: CueOpts) => void; useMusicRoute?: (route: string) => void };
const e7 = music as unknown as E7;
export type EventCue = 'jackpot' | 'bullseye' | 'event_tile' | 'event_milestone';
export type EventRoute = 'events' | 'events.minigame';

/** Play a cue now. Without E7's cues, `fallback` (an sfx) plays instead, unless musicOnly. */
export function eventCue(id: EventCue, opts: CueOpts & { fallback?: Sfx } = {}): void {
  if (e7.cue) { e7.cue(id, opts.musicOnly ? { musicOnly: true } : undefined); return; }
  if (!opts.musicOnly && opts.fallback) play(opts.fallback);
}
/** The room's music route (E7), or the `event` music state. */
export const useEventRoute: (route: EventRoute) => void = e7.useMusicRoute ? route => e7.useMusicRoute!(route) : () => music.useMusic('event');
/** A cue once per key (E7), or a no-op until E7's cues land. */
export const useEventCue: (key: string | null, id: EventCue | null, opts?: CueOpts) => void = e7.useCue ? (key, id, opts) => e7.useCue!(key, id, opts) : (key) => { useEffect(() => {}, [key]); };

/**
 * Doc 72 §11's new sfx (E7, sound pack 3: src/v04/audio/paperSfx3.ts). Played only when that pack is present on this
 * branch (an eager glob), so E3 never calls an unknown sfx. peg_tick takes pitch −1 / 0 / +1; others shift by semitones.
 */
export type EventSfx = 'peg_tick' | 'shredder_whirr' | 'scratch_scrape' | 'wheel_tick' | 'party_horn' | 'sticker_peel' | 'tray_slip' | 'season_fanfare';
const pack3 = Object.values(import.meta.glob<{ warmPaperSfx3?: (ctx: AudioContext, ids: string[]) => void }>('../../audio/paperSfx3.ts', { eager: true }))[0];
export const eventSfxReady = (): boolean => !!pack3;
export function eventSfx(id: EventSfx, opts?: { pitch?: number; volume?: number }): void {
  if (pack3) (play as (s: string, o?: object) => void)(id, opts);
}
/** Synthesise the listed sfx now (the Shredder warms its pegs when it opens). */
export function warmEventSfx(ids: EventSfx[]): void {
  try { const ctx = audioContext(); if (pack3?.warmPaperSfx3 && ctx) pack3.warmPaperSfx3(ctx, ids); } catch { /* audio unavailable */ }
}
