/**
 * Sound pack 3 (doc 72 §11, stream E7): the live events' new cues. Procedural like packs 1 and 2, but each cue is
 * synthesised **once per AudioContext** into a cached buffer, then played with one AudioBufferSourceNode (plus a gain
 * only when a volume is given). Rapid cues (the Shredder's pegs, the wheel's ticks) therefore cost one node and no
 * synthesis per tick. Durations are in seconds.
 */
import type { SfxOptions } from './paperSfx';

export const PAPER_SFX3_IDS = [
  'peg_tick', 'shredder_whirr', 'scratch_scrape', 'wheel_tick', 'party_horn', 'sticker_peel', 'tray_slip', 'season_fanfare',
] as const;
export type PaperSfx3Id = typeof PAPER_SFX3_IDS[number];

/** Each cue's length (also its buffer's). */
export const SFX3_LENGTH: Readonly<Record<PaperSfx3Id, number>> = {
  peg_tick: .045, shredder_whirr: .9, scratch_scrape: .36, wheel_tick: .028, party_horn: .72, sticker_peel: .3,
  tray_slip: .34, season_fanfare: 2.4,
};
/** Same-cue gaps for callers (sound.ts applies them). The pegs and the wheel tick fast on purpose. */
export const SFX3_MIN_GAP_MS: Readonly<Record<PaperSfx3Id, number>> = {
  peg_tick: 30, shredder_whirr: 600, scratch_scrape: 110, wheel_tick: 22, party_horn: 500, sticker_peel: 140,
  tray_slip: 200, season_fanfare: 2000,
};

const ids: ReadonlySet<string> = new Set(PAPER_SFX3_IDS);
export const isPaperSfx3 = (id: string): id is PaperSfx3Id => ids.has(id);

const TAU = Math.PI * 2;
/** A small seeded noise source (xorshift), so every cache fill is the same sound. */
function noiseOf(seed: number) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 0xffffffff) * 2 - 1; }; }
/** An RBJ biquad (lowpass, highpass or bandpass) run over a buffer in place. */
function biquad(x: Float32Array, rate: number, type: 'lowpass' | 'highpass' | 'bandpass', hz: (i: number) => number, q = .8) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const w = TAU * Math.min(rate * .45, Math.max(20, hz(i))) / rate, cs = Math.cos(w), al = Math.sin(w) / (2 * q);
    let b0: number, b1: number, b2: number;
    if (type === 'lowpass') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; } else if (type === 'highpass') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; } else { b0 = al; b1 = 0; b2 = -al; }
    const a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
    const y = (b0 * x[i]! + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]!; y2 = y1; y1 = y; x[i] = y;
  }
}
/** Attack-decay envelope at sample i of n: a linear rise over `a` s, then exp decay with time constant `d` s. */
const ad = (t: number, a: number, d: number) => (t < a ? t / a : Math.exp(-(t - a) / d));

/** Write cue `id` (variant `v`: the peg's pitch, 0–2) into `out` at `rate`. Peaks stay under 0.3 (the packs' level). */
function synth(id: PaperSfx3Id, v: number, out: Float32Array, rate: number): void {
  const n = out.length, rnd = noiseOf(0x5eed + v * 977 + id.length * 131);
  const tmp = new Float32Array(n);
  switch (id) {
    case 'peg_tick': { // a plastic peg: a short pitched tick (three pitches) and a click
      const hz = [1650, 2050, 2500][v]!;
      for (let i = 0; i < n; i++) { const t = i / rate; out[i] = .22 * Math.sin(TAU * hz * t) * ad(t, .001, .009) + .1 * rnd() * ad(t, .0004, .0025); }
      break;
    }
    case 'wheel_tick': { // a wooden pointer flicking a peg
      for (let i = 0; i < n; i++) tmp[i] = rnd() * ad(i / rate, .0005, .004);
      biquad(tmp, rate, 'lowpass', () => 2600, .7);
      for (let i = 0; i < n; i++) { const t = i / rate; out[i] = .3 * tmp[i]! + .12 * Math.sin(TAU * 880 * t) * ad(t, .001, .007); }
      break;
    }
    case 'shredder_whirr': { // a desk shredder: a motor hum rising to speed, paper chatter, winding down
      for (let i = 0; i < n; i++) tmp[i] = rnd();
      biquad(tmp, rate, 'bandpass', () => 2300, 1.4);
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / rate, env = Math.min(1, t / .12) * Math.min(1, (SFX3_LENGTH.shredder_whirr - t) / .18);
        ph += TAU * (88 + 22 * Math.min(1, t / .25)) / rate;
        const motor = Math.sin(ph) * .5 + Math.sin(ph * 2) * .3 + Math.sin(ph * 3) * .15;
        const chatter = tmp[i]! * (.6 + .4 * Math.sin(TAU * 31 * t));
        out[i] = env * (.14 * motor + .1 * chatter);
      }
      break;
    }
    case 'scratch_scrape': { // a coin on a scratch card: three gritty strokes
      for (let i = 0; i < n; i++) tmp[i] = rnd();
      biquad(tmp, rate, 'bandpass', i => 3200 + 900 * Math.sin(i / rate * TAU * 9), 1.1);
      for (let i = 0; i < n; i++) { const t = i / rate, k = (t % .12) / .12, stroke = t < .36 ? Math.sin(Math.PI * k) ** 2 : 0; out[i] = .26 * tmp[i]! * stroke * (.7 + .3 * rnd()); }
      break;
    }
    case 'party_horn': { // a paper party blower: a nasal, slightly flat toot that unrolls; dry, quiet, not a cartoon
      let ph = 0;
      for (let i = 0; i < n; i++) {
        const t = i / rate, env = Math.min(1, t / .04) * Math.min(1, (SFX3_LENGTH.party_horn - t) / .15);
        ph += TAU * (392 + 30 * Math.min(1, t / .3) + 6 * Math.sin(TAU * 7 * t)) / rate;
        const reed = Math.sin(ph) + Math.sin(ph * 3) / 3 + Math.sin(ph * 5) / 5 + Math.sin(ph * 7) / 9;
        tmp[i] = env * (.11 * reed + .025 * rnd());
      }
      biquad(tmp, rate, 'lowpass', () => 2400, .9);
      out.set(tmp);
      break;
    }
    case 'sticker_peel': { // a sticker coming off its backing: a rising crackle
      for (let i = 0; i < n; i++) { const t = i / rate; tmp[i] = rnd() * (rnd() > .55 ? 1 : .25) * Math.sin(Math.PI * Math.min(1, t / .3)); }
      biquad(tmp, rate, 'bandpass', i => 1200 + 4200 * (i / n), 1.3);
      for (let i = 0; i < n; i++) out[i] = .32 * tmp[i]!;
      break;
    }
    case 'tray_slip': { // a paper sliding into the in-tray, then settling
      for (let i = 0; i < n; i++) tmp[i] = rnd();
      biquad(tmp, rate, 'lowpass', i => 2800 - 2000 * (i / n), .7);
      for (let i = 0; i < n; i++) { const t = i / rate; out[i] = .24 * tmp[i]! * Math.sin(Math.PI * Math.min(1, t / .28)) + .14 * Math.sin(TAU * 140 * t) * (t > .26 ? ad(t - .26, .002, .03) : 0); }
      break;
    }
    case 'season_fanfare': { // the season's close: a celesta call (G C E G) and a held C major chord, warm, not heroic
      const notes: [number, number, number][] = [[.0, 392, .3], [.16, 523.25, .3], [.32, 659.25, .3], [.48, 783.99, 1.5]];
      const chordHz = [261.63, 329.63, 392, 523.25];
      for (let i = 0; i < n; i++) {
        const t = i / rate; let s = 0;
        for (const [at, hz, d] of notes) if (t >= at) { const u = t - at; s += (Math.sin(TAU * hz * u) * .55 + Math.sin(TAU * hz * 3.98 * u) * .12 * Math.exp(-u / .06)) * ad(u, .003, d); }
        if (t >= .48) { const u = t - .48; for (const hz of chordHz) s += .09 * Math.sin(TAU * hz * u + hz) * Math.min(1, u / .25) * Math.exp(-u / 1.1); }
        out[i] = .14 * s * Math.min(1, (SFX3_LENGTH.season_fanfare - t) / .3);
      }
      break;
    }
  }
}

const cache = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();
/** The cue's cached buffer for this context (synthesised on first use). */
export function sfx3Buffer(ctx: BaseAudioContext, id: PaperSfx3Id, variant = 1): AudioBuffer {
  let m = cache.get(ctx);
  if (!m) { m = new Map(); cache.set(ctx, m); }
  const key = `${id}:${variant}`;
  let b = m.get(key);
  if (!b) {
    b = ctx.createBuffer(1, Math.max(1, Math.ceil(SFX3_LENGTH[id] * ctx.sampleRate)), ctx.sampleRate);
    synth(id, variant, b.getChannelData(0), ctx.sampleRate);
    m.set(key, b);
  }
  return b;
}
/** Synthesise cues ahead (a mini-game's open), so the first tick is not the one that pays. */
export function warmPaperSfx3(ctx: BaseAudioContext, list: readonly PaperSfx3Id[] = PAPER_SFX3_IDS): void {
  for (const id of list) for (const v of id === 'peg_tick' ? [0, 1, 2] : [1]) sfx3Buffer(ctx, id, v);
}

/**
 * Play cue `id` at `at` s from now into `out`; returns its length. `opts.pitch` picks the peg's pitch (below 0 low,
 * 0 mid, above 0 high) and otherwise shifts the playback rate by semitones (±12); `opts.volume` 0–1.
 */
export function playPaperSfx3(ctx: BaseAudioContext, out: AudioNode, id: PaperSfx3Id, at = 0, opts: SfxOptions = {}): number {
  const volume = Math.min(1, Math.max(0, Number.isFinite(opts.volume) ? opts.volume! : 1));
  const pitch = Math.min(12, Math.max(-12, Number.isFinite(opts.pitch) ? opts.pitch! : 0));
  const length = SFX3_LENGTH[id];
  if (volume <= 0) return length;
  const peg = id === 'peg_tick';
  const src = ctx.createBufferSource();
  src.buffer = sfx3Buffer(ctx, id, peg ? (pitch < 0 ? 0 : pitch > 0 ? 2 : 1) : 1);
  if (!peg && pitch) src.playbackRate.value = 2 ** (pitch / 12);
  let to: AudioNode = out;
  if (volume < 1) { const g = ctx.createGain(); g.gain.value = volume; g.connect(out); to = g; }
  src.connect(to);
  src.start(ctx.currentTime + Math.max(0, Number.isFinite(at) ? at : 0));
  return length;
}
