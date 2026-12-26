/**
 * The synth voices of the procedural placeholder (doc 77). One rig per playing source: a soft pad (three filtered
 * saws that glide between chords), a low drone, a plucked bass, a mallet/celesta lead with a short echo, and light
 * percussion from one looping noise buffer (closed hat, a soft snare) plus a sine kick. Every voice is a persistent
 * oscillator whose gain and pitch are automated on the audio clock, so a bar of music creates no nodes.
 */
import { hz } from './theory';

export interface RigParts { pad?: boolean; drone?: boolean; bass?: boolean; lead?: boolean; perc?: boolean; kick?: boolean }
export interface Rig {
  /** Glide the pad to these notes at `at` and swell to `level`. */
  pad(midis: readonly number[], at: number, level: number, glide?: number): void;
  drone(midi: number, at: number, level: number): void;
  bass(midi: number, at: number, length: number, velocity: number): void;
  lead(midi: number, at: number, velocity: number, decay: number): void;
  kick(at: number, velocity: number): void;
  hat(at: number, velocity: number): void;
  snare(at: number, velocity: number): void;
  /** The pad and bass filter brightness (Hz), gliding from `at`. */
  tone(cutoff: number, at: number): void;
  /** Fall silent at `at` and stop every oscillator shortly after. */
  stop(at: number): void;
  /** Oscillator and buffer source nodes this rig runs (tests and the CPU budget). */
  readonly sources: number;
}

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>();
/** One second of white noise per context, shared by every rig (looped). */
function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let b = noiseBuffers.get(ctx);
  if (b) return b;
  b = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate)), ctx.sampleRate);
  const data = b.getChannelData(0);
  let s = 0x9e3779b9;
  for (let i = 0; i < data.length; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; data[i] = ((s >>> 0) / 0xffffffff) * 2 - 1; }
  noiseBuffers.set(ctx, b);
  return b;
}

/** A quick attack to `peak`, then an exponential fall toward zero. setTargetAtTime only: later notes simply take over. */
function strike(p: AudioParam, at: number, peak: number, attack: number, decay: number) {
  p.setTargetAtTime(peak, at, attack / 3);
  p.setTargetAtTime(0, at + attack, decay);
}

export function buildRig(ctx: BaseAudioContext, out: AudioNode, at: number, parts: RigParts = {}, echo = 0.3): Rig {
  const all = { pad: true, drone: true, bass: true, lead: true, perc: false, kick: false, ...parts };
  const oscs: (OscillatorNode | AudioBufferSourceNode)[] = [];
  const gain = (value = 0, to: AudioNode = out) => { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g; };
  const osc = (type: OscillatorType, to: AudioNode, freq = 110, detune = 0) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = detune; o.connect(to); o.start(at); oscs.push(o); return o;
  };
  const lowpass = (freq: number, q: number, to: AudioNode) => {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q; f.connect(to); return f;
  };

  // Pad: three saws through one soft lowpass; the gain swells slowly, the pitches glide.
  let padOscs: OscillatorNode[] = [], padGain: GainNode | null = null, padFilter: BiquadFilterNode | null = null;
  if (all.pad) {
    padGain = gain(0); padFilter = lowpass(700, 0.4, padGain);
    padOscs = [-7, 4, 9].map(d => osc('sawtooth', padFilter!, 220, d) as OscillatorNode);
  }
  let droneOsc: OscillatorNode | null = null, droneGain: GainNode | null = null;
  if (all.drone) { droneGain = gain(0); droneOsc = osc('sine', droneGain, 55) as OscillatorNode; }
  let bassOsc: OscillatorNode | null = null, bassGain: GainNode | null = null, bassFilter: BiquadFilterNode | null = null;
  if (all.bass) { bassGain = gain(0); bassFilter = lowpass(300, 5, bassGain); bassOsc = osc('sawtooth', bassFilter, 55) as OscillatorNode; }
  // Lead: a sine and its bright partial (about 4x, like a celesta bar), into a short filtered echo.
  let lead1: OscillatorNode | null = null, lead2: OscillatorNode | null = null, leadG1: GainNode | null = null, leadG2: GainNode | null = null;
  if (all.lead) {
    const bus = gain(1);
    const delay = ctx.createDelay(1); delay.delayTime.value = Math.min(0.9, Math.max(0.05, echo));
    const fb = ctx.createGain(); fb.gain.value = 0.28;
    const damp = ctx.createBiquadFilter(); damp.type = 'lowpass'; damp.frequency.value = 2200;
    const wet = gain(0.32);
    bus.connect(delay); delay.connect(damp); damp.connect(fb); fb.connect(delay); damp.connect(wet);
    leadG1 = gain(0, bus); leadG2 = gain(0, bus);
    lead1 = osc('sine', leadG1, 440) as OscillatorNode; lead2 = osc('sine', leadG2, 1760) as OscillatorNode;
  }
  let kickOsc: OscillatorNode | null = null, kickGain: GainNode | null = null;
  if (all.kick) { kickGain = gain(0); kickOsc = osc('sine', kickGain, 50) as OscillatorNode; }
  let hatGain: GainNode | null = null, snareGain: GainNode | null = null;
  if (all.perc) {
    hatGain = gain(0); snareGain = gain(0);
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6800; hp.connect(hatGain);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.8; bp.connect(snareGain);
    const n = ctx.createBufferSource(); n.buffer = noiseBuffer(ctx); n.loop = true; n.connect(hp); n.connect(bp); n.start(at); oscs.push(n);
  }

  return {
    pad(midis, t, level, glide = 0.25) {
      if (!padGain) return;
      padOscs.forEach((o, i) => o.frequency.setTargetAtTime(hz(midis[i % midis.length]!), t, glide));
      padGain.gain.setTargetAtTime(level, t, 0.5);
    },
    drone(midi, t, level) {
      if (!droneOsc || !droneGain) return;
      droneOsc.frequency.setTargetAtTime(hz(midi), t, 0.4);
      droneGain.gain.setTargetAtTime(level, t, 0.8);
    },
    bass(midi, t, length, v) {
      if (!bassOsc || !bassGain || !bassFilter) return;
      bassOsc.frequency.setValueAtTime(hz(midi), t);
      bassFilter.frequency.setTargetAtTime(380 + 900 * v, t, 0.002);
      bassFilter.frequency.setTargetAtTime(160, t + 0.01, 0.08);
      strike(bassGain.gain, t, 0.22 * v, 0.006, Math.max(0.05, length * 0.45));
      bassGain.gain.setTargetAtTime(0, t + length, 0.03);
    },
    lead(midi, t, v, decay) {
      if (!lead1 || !lead2 || !leadG1 || !leadG2) return;
      const f = hz(midi);
      lead1.frequency.setValueAtTime(f, t); lead2.frequency.setValueAtTime(f * 3.98, t);
      strike(leadG1.gain, t, 0.12 * v, 0.004, decay);
      strike(leadG2.gain, t, 0.035 * v, 0.002, Math.min(0.08, decay / 4));
    },
    kick(t, v) {
      if (!kickOsc || !kickGain) return;
      kickOsc.frequency.setValueAtTime(120, t);
      kickOsc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
      strike(kickGain.gain, t, 0.32 * v, 0.004, 0.09);
    },
    hat(t, v) { if (hatGain) strike(hatGain.gain, t, 0.05 * v, 0.002, 0.022); },
    snare(t, v) { if (snareGain) strike(snareGain.gain, t, 0.16 * v, 0.002, 0.06); },
    tone(cutoff, t) { padFilter?.frequency.setTargetAtTime(cutoff, t, 0.6); },
    stop(t) {
      for (const g of [padGain, droneGain, bassGain, leadG1, leadG2, kickGain, hatGain, snareGain]) g?.gain.setTargetAtTime(0, t, 0.05);
      for (const o of oscs) { try { o.stop(t + 0.4); } catch { /* already stopped */ } }
    },
    sources: oscs.length,
  };
}
