/**
 * v1.0 E7 (doc 78): the one-line API the feature streams use, so they never edit the music's files.
 *
 *   useMusicRoute('bestiary');                       // while this screen is up, its music plays
 *   useMusicRoute('endless.run', 0.6);               // with an intensity (0–1), applied on the next bar line
 *   useCue(`page:${id}`, 'page_complete');           // the moment's sound and stinger, once per key
 *   cue('jackpot');                                  // the same, imperatively (a tap handler)
 *
 * A cue is the **whole moment**: its sound-effect plan (through sound.ts, so the Sound setting applies) and its music
 * stinger (after the sfx, ducking the bed; silent when music is off). Do not also play the sfx yourself; pass
 * `{ musicOnly: true }` where your screen already plays its own sound.
 */
import { useEffect } from 'react';
import type { SfxOptions } from '../../audio/paperSfx';
import { play, type Sfx } from '../sound';
import { musicStinger, useMusic } from './index';
import { MUSIC_ROUTES, type MusicRoute } from './routes';
import type { StingerId } from './types';

type Plan = readonly (readonly [number, Sfx, SfxOptions?])[];
interface CueDef { sfx?: Plan; sting?: StingerId }

export const CUE_IDS = [
  'victory', 'defeat', 'clear', 'promotion',
  'ready', 'soft_wall', 'walkthrough_beat', 'walkthrough_done',
  'street_step', 'endless_warning', 'endless_floor_held', 'endless_bank', 'boss_down',
  'event_tile', 'jackpot', 'bullseye',
  'page_complete', 'secret', 'records_complete', 'season_finale',
  'event_milestone',
] as const;
export type CueId = typeof CUE_IDS[number];

/** Each moment: [ms, sfx, options] and its stinger. The stinger's own delay (stingers.ts) clears the sfx. */
export const CUES: Readonly<Record<CueId, CueDef>> = {
  victory: { sfx: [[0, 'win'], [320, 'stamp']], sting: 'victory' },
  defeat: { sfx: [[0, 'lose'], [420, 'stamp', { pitch: -3 }]], sting: 'defeat' },
  clear: { sfx: [[0, 'rankup'], [620, 'stamp']], sting: 'clear' },
  promotion: { sfx: [[0, 'paper_rustle'], [420, 'seal_crack', { rarity: 'epic' }], [900, 'review_stamp']], sting: 'promotion' },
  // E1/E6 (doc 74 b10, b11): the soft wall line and the Ready card
  ready: { sfx: [[0, 'card_flip']], sting: 'ready' },
  soft_wall: { sfx: [[0, 'paper_rustle', { volume: 0.7 }]], sting: 'soft_wall' },
  // E6: each walkthrough beat's payoff, and its end
  walkthrough_beat: { sfx: [[0, 'paper_rustle', { volume: 0.6 }]], sting: 'beat' },
  walkthrough_done: { sfx: [[0, 'review_stamp']], sting: 'walkthrough_done' },
  // S7: arriving at a place on the street walk (sound only: the walk itself is the route `town.street`)
  street_step: { sfx: [[0, 'walk_step']] },
  // E2 (doc 71): the Nemesis or raider floor arriving (ST-06), a floor held, clocking out with the bank, a boss falling (ST-07)
  endless_warning: { sfx: [[0, 'alarm_bell', { volume: 0.6 }]], sting: 'warning' },
  endless_floor_held: { sfx: [[0, 'stamp']], sting: 'floor_held' },
  endless_bank: { sfx: [[0, 'coin_shower']], sting: 'bank' },
  boss_down: { sfx: [[0, 'merger_slam']], sting: 'boss_down' },
  // E3 (doc 72): an event tile (sound only, it happens on many rolls), the Jackpot corner, Bullseye x5, the season finale
  event_tile: { sfx: [[0, 'star_pop', { volume: 0.7 }]] },
  jackpot: { sfx: [[0, 'jackpot', { rarity: 'epic' }]], sting: 'jackpot' },
  bullseye: { sfx: [[0, 'bullseye']], sting: 'bullseye' },
  season_finale: { sfx: [[0, 'milestone'], [500, 'coin_shower']], sting: 'season_finale' },
  event_milestone: { sfx: [[0, 'milestone']], sting: 'milestone' }, // E3: a track step claimed
  // E4 (doc 75): a page complete (ST-04), a secret revealed (ST-05), the Complete Records
  page_complete: { sfx: [[0, 'page_turn'], [250, 'seal_crack', { rarity: 'rare' }]], sting: 'page_complete' },
  secret: { sfx: [[0, 'foil_flash', { rarity: 'epic' }]], sting: 'secret' },
  records_complete: { sfx: [[0, 'page_turn'], [300, 'seal_crack', { rarity: 'legendary' }], [700, 'review_stamp']], sting: 'records_complete' },
};

const listeners = new Set<(id: CueId) => void>();
/** Tests: hear every cue fired (with or without audio). Returns the unsubscribe. */
export function onCue(listener: (id: CueId) => void): () => void { listeners.add(listener); return () => { listeners.delete(listener); }; }

/** Play cue `id` now: its sfx plan and its stinger. Returns a cancel for the sfx not yet played. */
export function cue(id: CueId, opts: { musicOnly?: boolean; sfxOnly?: boolean } = {}): () => void {
  const def = CUES[id];
  listeners.forEach(l => l(id));
  const timers: ReturnType<typeof setTimeout>[] = [];
  if (!opts.musicOnly) for (const [at, sfx, o] of def.sfx ?? []) {
    if (at <= 0) play(sfx, o); else timers.push(setTimeout(() => play(sfx, o), at));
  }
  if (!opts.sfxOnly && def.sting) musicStinger(def.sting);
  return () => timers.forEach(t => clearTimeout(t));
}

const fired = new Set<string>();
/** Play cue `id` once when `key` first appears (once per key per session, like the statement's stinger). */
export function useCue(key: string | null, id: CueId | null, opts?: { musicOnly?: boolean; sfxOnly?: boolean }): void {
  useEffect(() => {
    if (!key || !id || fired.has(key)) return;
    fired.add(key);
    return cue(id, opts);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** While mounted, play this route's music (null asks for nothing). `intensity` overrides the route's resting one. */
export function useMusicRoute(route: MusicRoute | null, intensity?: number): void {
  const r = route ? (MUSIC_ROUTES[route] as { state: import('./types').MusicState; intensity?: number; priority?: number }) : null;
  useMusic(r?.state ?? null, intensity ?? r?.intensity ?? 0, r?.priority);
}

/** Tests: forget which keys have fired. */
export const cueTesting = { reset() { fired.clear(); listeners.clear(); } };
