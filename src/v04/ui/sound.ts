/** Tiny original procedural sound effects (Web Audio); no asset files. Muted by the settings toggle. */
import { isPaperSfx, scheduleSfx, SFX_MIN_GAP_MS, type PaperSfxId, type SfxOptions } from '../audio/paperSfx'; // v1 juice: the paper cue pack
type LegacySfx = 'tap' | 'hit' | 'crit' | 'ko' | 'heal' | 'miss' | 'coin' | 'level' | 'rankup' | 'win' | 'lose' | 'card';
/** v1 juice (R-008 sound pass): the twelve original blips plus the eighteen paper cues (src/v04/audio/paperSfx.ts). */
export type Sfx = LegacySfx | PaperSfxId;
let ctx: AudioContext | null = null;
let enabled = true;
export const setSoundEnabled = (on: boolean) => { enabled = on; };
/** v1 juice: whether the Sound setting is on (moments that only exist to make a sound skip their work when it is off). */
export const soundEnabled = () => enabled;
/** v1 juice: test hook. Every cue that passes the Sound setting and the repeat gap is reported here (no audio needed). */
const heard = new Set<(sfx: Sfx, opts?: SfxOptions) => void>();
export function onSfx(listener: (sfx: Sfx, opts?: SfxOptions) => void): () => void { heard.add(listener); return () => { heard.delete(listener); }; }
const lastAt = new Map<string, number>();

function audio(): AudioContext | null {
  if (!enabled || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx ??= new Ctor();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}
function tone(a: AudioContext, freq: number, at: number, length: number, type: OscillatorType, volume: number, slideTo?: number) {
  const osc = a.createOscillator(), gain = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, a.currentTime + at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + at + length);
  gain.gain.setValueAtTime(0.0001, a.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(volume, a.currentTime + at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + length);
  osc.connect(gain).connect(a.destination); osc.start(a.currentTime + at); osc.stop(a.currentTime + at + length + 0.02);
}
function noise(a: AudioContext, length: number, volume: number, at = 0) {
  const buffer = a.createBuffer(1, Math.floor(a.sampleRate * length), a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = a.createBufferSource(), gain = a.createGain(), filter = a.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 1800; gain.gain.value = volume;
  src.buffer = buffer; src.connect(filter).connect(gain).connect(a.destination); src.start(a.currentTime + at);
}

export function play(sfx: Sfx, opts?: SfxOptions) {
  if (!enabled) return;
  // v1 juice: paper cues keep the pack's recommended same-cue gap, so a 4x autopilot can't machine-gun them.
  if (isPaperSfx(sfx)) {
    const now = Date.now(), last = lastAt.get(sfx);
    if (last !== undefined && now - last >= 0 && now - last < SFX_MIN_GAP_MS[sfx]) return;
    lastAt.set(sfx, now);
  }
  heard.forEach(l => l(sfx, opts));
  const a = audio();
  if (!a) return;
  if (isPaperSfx(sfx)) { try { scheduleSfx(a, a.destination, sfx, 0, opts); } catch { /* audio graph refused: stay silent */ } return; }
  switch (sfx) {
    case 'tap': tone(a, 660, 0, 0.05, 'triangle', 0.08); break;
    case 'card': tone(a, 520, 0, 0.08, 'triangle', 0.1); tone(a, 780, 0.06, 0.1, 'triangle', 0.1); break;
    case 'hit': noise(a, 0.08, 0.25); tone(a, 180, 0, 0.08, 'square', 0.06, 90); break;
    case 'crit': noise(a, 0.12, 0.35); tone(a, 880, 0, 0.12, 'sawtooth', 0.08, 440); break;
    case 'ko': tone(a, 300, 0, 0.25, 'triangle', 0.12, 80); noise(a, 0.2, 0.15, 0.05); break;
    case 'heal': tone(a, 523, 0, 0.12, 'sine', 0.1); tone(a, 784, 0.08, 0.15, 'sine', 0.1); break;
    case 'miss': tone(a, 900, 0, 0.08, 'sine', 0.05, 1400); break;
    case 'coin': tone(a, 988, 0, 0.06, 'square', 0.06); tone(a, 1319, 0.06, 0.12, 'square', 0.06); break;
    case 'level': [523, 659, 784, 1047].forEach((f, i) => tone(a, f, i * 0.06, 0.12, 'triangle', 0.09)); break;
    case 'rankup': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(a, f, i * 0.09, 0.3, 'triangle', 0.11)); break;
    case 'win': [523, 659, 784].forEach((f, i) => tone(a, f, i * 0.1, 0.25, 'triangle', 0.1)); break;
    case 'lose': [392, 330, 262].forEach((f, i) => tone(a, f, i * 0.14, 0.3, 'sine', 0.1)); break;
  }
}

let haptics = true;
export const setHapticsEnabled = (on: boolean) => { haptics = on; };
/**
 * v0.9.2 R-053 (REX-06): haptics answer the player's own taps, never automatic actions (autopilot steps, battle
 * playback, the Briefing roll on mount). A buzz is allowed only within `GESTURE_MS` of a real pointer or key press;
 * that also keeps Chromium from logging "Blocked call to navigator.vibrate" on every cold start.
 */
export const GESTURE_MS = 1000;
let gestureAt = Number.NEGATIVE_INFINITY;
/** Record a user gesture now (the window listeners below call this; tests may too). */
export const noteGesture = () => { gestureAt = Date.now(); };
if (typeof window !== 'undefined') for (const type of ['pointerdown', 'touchstart', 'keydown', 'click'] as const) window.addEventListener(type, e => { if (e.isTrusted) noteGesture(); }, { capture: true, passive: true });
export function buzz(ms = 12) {
  if (!haptics || typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  const since = Date.now() - gestureAt;
  if (!(since >= 0 && since <= GESTURE_MS)) return; // a clock set back counts as stale too
  navigator.vibrate(ms);
}
