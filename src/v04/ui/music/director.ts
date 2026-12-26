/**
 * The music director (doc 77; the lazy chunk). It owns the bed's graph (sources -> crossfade gains -> duck -> volume
 * -> destination), the lookahead scheduler and the state changes: a new state starts on the next bar line of the one
 * playing, and the two crossfade over about a bar. Stingers play over the bed (which ducks under them), and
 * `duck` lowers the bed under important sound effects. `pause` stops every voice; nothing is scheduled while paused.
 */
import { ProceduralSource } from './procedural';
import { createLookahead, type Lookahead, type Timers } from './scheduler';
import { STINGERS, playStinger } from './stingers';
import type { MusicSource, MusicSourceFactory, MusicState, StingerId } from './types';

/** Lead time before a state change's bar line, so the new source's first notes are scheduled in time. */
export const BAR_MARGIN_S = 0.12;
export const FADE_IN_S = 1.5;
export const FADE_MIN_S = 1.2;
export const FADE_MAX_S = 3;
/** Doc 76 §4.8: a hidden tab fades out over 400 ms. */
export const PAUSE_FADE_S = 0.4;
/** Doc 76 §4.3: stingers duck the bed by about 12 dB. */
export const STINGER_DUCK = 0.25;

interface Live { state: MusicState; source: MusicSource; gain: GainNode; startAt: number; endAt: number }
export interface DirectorOptions { seed: string; factory?: MusicSourceFactory; timers?: Timers }

const hold = (p: AudioParam, at: number) => {
  const h = (p as AudioParam & { cancelAndHoldAtTime?: (t: number) => void }).cancelAndHoldAtTime;
  if (typeof h === 'function') h.call(p, at); else p.cancelScheduledValues(at);
};

export class MusicDirector {
  readonly volume: GainNode;
  readonly duckGain: GainNode;
  private readonly lookahead: Lookahead;
  private readonly factory: MusicSourceFactory;
  private live: Live[] = [];
  private current: Live | null = null;
  private wanted: { state: MusicState; intensity: number } | null = null;
  private token = 0;
  private visits = 0;
  private paused = false;
  private lastStinger = new Map<StingerId, number>();
  private sting: { end: number; stop(when: number): void } | null = null;

  constructor(readonly ctx: BaseAudioContext, readonly opts: DirectorOptions) {
    this.factory = opts.factory ?? ((state, seed) => new ProceduralSource(state, seed));
    this.volume = ctx.createGain(); this.volume.gain.value = 0; this.volume.connect(ctx.destination);
    this.duckGain = ctx.createGain(); this.duckGain.gain.value = 1; this.duckGain.connect(this.volume);
    this.lookahead = createLookahead(ctx, (from, to) => this.tick(from, to), { timers: opts.timers });
  }

  /** The state playing, or fading in on its bar line (tests, logs). */
  get state(): MusicState | null { return this.current?.state ?? null; }
  get sources(): readonly { state: MusicState; id: string; startAt: number }[] { return this.live.map(l => ({ state: l.state, id: l.source.id, startAt: l.startAt })); }
  get running(): boolean { return this.lookahead.running; }

  setVolume(gain: number): void { this.volume.gain.setTargetAtTime(Math.max(0, gain), this.ctx.currentTime, 0.08); }

  /** Ask for `state` (null = fade out). The same state only takes the new intensity, on its next bar line. */
  setState(state: MusicState | null, intensity = 0): void {
    this.wanted = state ? { state, intensity } : null;
    if (this.paused) return;
    if (!state) { this.fadeAll(FADE_IN_S); return; }
    if (this.current && this.current.state === state) { this.current.source.setIntensity?.(intensity); return; }
    void this.transition(state, intensity);
  }

  /** The next bar line of `l` at or after `t`. */
  static nextBar(l: Pick<Live, 'startAt'> & { source: Pick<MusicSource, 'barSeconds'> }, t: number): number {
    const bar = l.source.barSeconds > 0 ? l.source.barSeconds : 2;
    const k = Math.max(0, Math.ceil((t - l.startAt) / bar - 1e-9));
    return l.startAt + k * bar;
  }

  private async transition(state: MusicState, intensity: number): Promise<void> {
    const token = ++this.token;
    const seed = `${this.opts.seed}:${state}:${this.visits++}`;
    let source = this.factory(state, seed);
    if (source.prepare) {
      try { await source.prepare(this.ctx); } catch { source = new ProceduralSource(state, seed); }
      if (token !== this.token || this.paused) return;
    }
    source.setIntensity?.(intensity);
    const now = this.ctx.currentTime;
    let cur = this.current;
    let at: number, fade: number;
    if (cur && cur.startAt > now) {
      // The last change has not reached its bar line yet: replace it there (it never sounded).
      at = cur.startAt;
      cur.source.stop(now); cur.gain.disconnect(); this.live = this.live.filter(l => l !== cur);
      const out = this.live[this.live.length - 1];
      fade = out ? Math.min(FADE_MAX_S, Math.max(FADE_MIN_S, out.source.barSeconds)) : FADE_IN_S;
      cur = null;
    } else if (cur) {
      at = MusicDirector.nextBar(cur, now + BAR_MARGIN_S);
      fade = Math.min(FADE_MAX_S, Math.max(FADE_MIN_S, cur.source.barSeconds));
      cur.gain.gain.setValueAtTime(1, at);
      cur.gain.gain.linearRampToValueAtTime(0, at + fade);
      cur.source.stop(at + fade);
      cur.endAt = at + fade + 0.5;
    } else {
      at = now + 0.05; fade = FADE_IN_S;
    }
    const gain = this.ctx.createGain();
    gain.gain.value = 0; gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(1, at + fade);
    gain.connect(this.duckGain);
    source.start(this.ctx, gain, at);
    const next: Live = { state, source, gain, startAt: at, endAt: Infinity };
    this.live.push(next); this.current = next;
    if (!this.lookahead.running) this.lookahead.start(); else this.lookahead.pump();
  }

  private tick(from: number, to: number): void {
    const now = this.ctx.currentTime;
    for (const l of this.live) l.source.schedule(from, to);
    const done = this.live.filter(l => l.endAt < now);
    if (done.length) { for (const l of done) l.gain.disconnect(); this.live = this.live.filter(l => l.endAt >= now); }
  }

  private fadeAll(seconds: number): void {
    const now = this.ctx.currentTime;
    for (const l of this.live) {
      if (l.endAt !== Infinity) continue;
      hold(l.gain.gain, now); l.gain.gain.linearRampToValueAtTime(0, now + seconds);
      l.source.stop(now + seconds); l.endAt = now + seconds + 0.5;
    }
    this.current = null; this.token++;
  }

  /** Lower the bed to `depth` (0–1) for `seconds`, then let it back up. */
  duck(depth: number, seconds: number): void {
    const p = this.duckGain.gain, now = this.ctx.currentTime;
    hold(p, now);
    p.setTargetAtTime(Math.max(0, Math.min(1, depth)), now, 0.04);
    p.setTargetAtTime(1, now + Math.max(0.1, seconds), 0.35);
  }

  /** Play a stinger after its moment's own sound effect; the bed ducks under it. Repeats within 2 s are dropped. */
  stinger(id: StingerId): number | null {
    if (this.paused) return null;
    const now = this.ctx.currentTime, last = this.lastStinger.get(id);
    if (last !== undefined && now - last < 2) return null;
    this.lastStinger.set(id, now);
    const { delay, length } = STINGERS[id];
    // Doc 76 §4.3: about -12 dB for the stinger plus 0.3 s; a newer stinger cuts an older one still ringing.
    this.duck(STINGER_DUCK, delay + length + 0.3);
    this.sting?.stop(now + delay);
    this.sting = playStinger(this.ctx, this.volume, id, now + delay);
    return this.sting.end;
  }

  /** Stop every voice now (the tab is hidden, Music or Sound went off). Nothing is scheduled until `resume`. */
  pause(): void {
    if (this.paused) return;
    this.paused = true; this.token++;
    this.lookahead.stop();
    const now = this.ctx.currentTime;
    for (const l of this.live) { hold(l.gain.gain, now); l.gain.gain.linearRampToValueAtTime(0, now + PAUSE_FADE_S); l.source.stop(now + PAUSE_FADE_S); }
    this.sting?.stop(now); this.sting = null;
    const gone = this.live; this.live = []; this.current = null;
    setTimeout(() => gone.forEach(l => l.gain.disconnect()), PAUSE_FADE_S * 1000 + 500);
  }
  get isPaused(): boolean { return this.paused; }
  /** Start again from a bar of the wanted state (a fresh phrase, faded in). */
  resume(): void {
    if (!this.paused) return;
    this.paused = false;
    if (this.wanted) void this.transition(this.wanted.state, this.wanted.intensity);
  }
}

export { ProceduralSource } from './procedural';
