/**
 * Background music, the small eager part (doc 77). Screens claim a music state with `useMusic`; the highest-priority
 * claim plays (boss > raid > event > menu > a room). Stingers and ducking go through here too. The director and the
 * synths are a lazy chunk, loaded after the player's first tap or key press with Sound and Music on, and only then.
 * The browser's autoplay rule, the Sound setting (the master), the Music setting and volume, and a hidden tab all
 * silence it; a hidden tab schedules nothing.
 */
import { useEffect, useRef } from 'react';
import { audioContext, onSfx, type Sfx } from '../sound';
import type { MusicDirector } from './director';
import type { MusicSourceFactory, MusicState, StingerId } from './types';

export type { MusicSource, MusicSourceFactory, MusicState, StingerId } from './types';
export { MUSIC_STATES, STINGER_IDS } from './types';
// v1.0 E7: the API the feature streams use (one line each); see doc 77 §6.
export { CUE_IDS, cue, onCue, useCue, useMusicRoute, type CueId } from './cues';
export { MUSIC_ROUTES, endlessMusic, raidMusic, type MusicRoute } from './routes';

/** A higher claim wins; a tie goes to the latest. */
export const MUSIC_PRIORITY: Readonly<Record<MusicState, number>> = { town: 0, dungeons: 0, bestiary: 1, menu: 2, event: 3, raid: 4, endless: 4, boss: 5 };
/** Settings › Music defaults: on, at a low volume. */
export const MUSIC_DEFAULT_VOLUME = 0.35;
/** The slider (0–1) to a gain (a 1.6 power law, so the low end is usable). The default 35% sits ~13 dB down. */
export const musicGain = (volume: number) => 1.2 * Math.max(0, Math.min(1, volume)) ** 1.6;

/** Cues the bed ducks under: [depth, seconds]. The big moments, not every tap. */
const DUCK: Partial<Record<Sfx, readonly [number, number]>> = {
  win: [0.35, 1.2], lose: [0.35, 1.2], rankup: [0.3, 1.4], level: [0.6, 0.6], jackpot: [0.3, 1.3], milestone: [0.4, 1],
  chest_star: [0.4, 1.4], takeover_hit: [0.5, 0.8], review_stamp: [0.5, 0.7], seal_crack: [0.45, 0.9],
  coin_shower: [0.5, 1.2], bullseye: [0.5, 0.9], d20_land: [0.6, 0.5], overtime_floor: [0.5, 1],
};

interface Claim { state: MusicState; intensity: number; order: number; priority: number }
const claims = new Map<number, Claim>();
let nextClaim = 1, order = 0;

let settings = { sound: true, music: true, volume: MUSIC_DEFAULT_VOLUME };
let gestured = false;
let hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
let director: MusicDirector | null = null;
let sentVolume = -1; // the volume last sent to the director (raid steps re-apply often)
let loading: Promise<void> | null = null;
let seed = `music-${Math.floor(Math.random() * 0x7fffffff).toString(36)}`;
let load: () => Promise<typeof import('./director')> = () => import('./director');
let contextOf: () => BaseAudioContext | null = audioContext;
let factory: MusicSourceFactory | undefined;
const overrides = new Map<MusicState, (seed: string) => import('./types').MusicSource>();

/** The claim that plays now, if any. */
export function wantedMusic(): { state: MusicState; intensity: number } | null {
  let best: Claim | null = null;
  for (const c of claims.values()) if (!best || c.priority > best.priority || (c.priority === best.priority && c.order > best.order)) best = c;
  return best && { state: best.state, intensity: best.intensity };
}
/** Whether music may sound now: Sound and Music on, a volume, a gesture seen, the tab visible. */
export const musicAudible = () => settings.sound && settings.music && settings.volume > 0 && gestured && !hidden;

function apply(): void {
  const w = wantedMusic();
  if (!musicAudible()) { director?.pause(); return; }
  if (!director) { ensure(); return; }
  if (director.isPaused) { director.resume(); sentVolume = -1; }
  if (sentVolume !== settings.volume) { director.setVolume(musicGain(settings.volume)); sentVolume = settings.volume; }
  director.setState(w?.state ?? null, w?.intensity ?? 0);
}
function ensure(): void {
  if (loading || director) return;
  const ctx = contextOf();
  if (!ctx) return;
  loading = load().then(m => {
    director = new m.MusicDirector(ctx, { seed, factory: (state, s) => overrides.get(state)?.(s) ?? (factory ? factory(state, s) : new m.ProceduralSource(state, s)) });
    apply();
  }).catch(() => { /* the chunk did not load (offline before it was cached): stay silent */ }).finally(() => { loading = null; });
}

/**
 * Claim a state; the returned handle updates or releases it. `priority` defaults to the state's (MUSIC_PRIORITY); a
 * feature route inside a room passes a little more, so it outranks the room's own claim (routes.ts).
 */
export function claimMusic(state: MusicState, intensity = 0, priority = MUSIC_PRIORITY[state]): { update(state: MusicState, intensity?: number, priority?: number): void; release(): void } {
  const id = nextClaim++;
  claims.set(id, { state, intensity, order: ++order, priority });
  apply();
  return {
    update(s, i = 0, p = MUSIC_PRIORITY[s]) { const c = claims.get(id); if (!c) return; const moved = c.state !== s; claims.set(id, { state: s, intensity: i, order: moved ? ++order : c.order, priority: p }); apply(); },
    release() { if (claims.delete(id)) apply(); },
  };
}

/** While mounted with a state, ask for it (null asks for nothing). Intensity changes land on the next bar line. */
export function useMusic(state: MusicState | null, intensity = 0, priority?: number): void {
  const handle = useRef<ReturnType<typeof claimMusic> | null>(null);
  const latest = useRef(intensity); latest.current = intensity;
  useEffect(() => {
    if (!state) return;
    const h = claimMusic(state, latest.current, priority); handle.current = h;
    return () => { h.release(); if (handle.current === h) handle.current = null; };
  }, [state, priority]);
  useEffect(() => { if (state) handle.current?.update(state, intensity, priority); }, [state, intensity, priority]);
}

/** Play a stinger (once per call); silent when music is not audible. */
export function musicStinger(id: StingerId): void { if (musicAudible() && director) director.stinger(id); }
/** Play stinger `id` once when `key` first appears (alongside the moment's own `useCues`). */
export function useStinger(key: string | null, id: StingerId | null): void {
  useEffect(() => { if (key && id) musicStinger(id); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Settings: Sound is the master; Music and its volume (0–1) are its own. */
export function setMusicSettings(next: { sound: boolean; music: boolean; volume: number }): void {
  settings = { sound: !!next.sound, music: !!next.music, volume: Number.isFinite(next.volume) ? Math.max(0, Math.min(1, next.volume)) : MUSIC_DEFAULT_VOLUME };
  apply();
}

/**
 * Replace one state's source, e.g. with a recorded loop (doc 77):
 * `registerMusicSource('raid', () => new FileLoopSource(url, { bpm: 100 }))`. Callers do not change.
 */
export function registerMusicSource(state: MusicState, make: ((seed: string) => import('./types').MusicSource) | null): void {
  if (make) overrides.set(state, make); else overrides.delete(state);
}

function noteGesture(): void { if (gestured) return; gestured = true; contextOf(); apply(); }
if (typeof window !== 'undefined') {
  for (const type of ['pointerdown', 'touchstart', 'keydown'] as const) window.addEventListener(type, e => { if (e.isTrusted) noteGesture(); }, { capture: true, passive: true });
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { hidden = document.visibilityState === 'hidden'; apply(); });
onSfx(sfx => { const d = DUCK[sfx]; if (d && director && musicAudible()) director.duck(d[0], d[1]); });

/** Tests: inject the context, the chunk loader, the seed and the factory; mark a gesture; read the director. */
export const musicTesting = {
  configure(o: { context?: () => BaseAudioContext | null; load?: typeof load; seed?: string; factory?: MusicSourceFactory }) {
    if (o.context) contextOf = o.context; if (o.load) load = o.load; if (o.seed) seed = o.seed; factory = o.factory;
  },
  gesture: noteGesture,
  setHidden(h: boolean) { hidden = h; apply(); },
  director: () => director,
  loading: () => loading,
  reset() { director?.pause(); director = null; sentVolume = -1; loading = null; claims.clear(); gestured = false; hidden = false; settings = { sound: true, music: true, volume: MUSIC_DEFAULT_VOLUME }; overrides.clear(); factory = undefined; load = () => import('./director'); contextOf = audioContext; },
};
