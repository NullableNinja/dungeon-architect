/** Tiny original procedural sound effects (Web Audio); no asset files. Muted by the settings toggle. */
import { isPaperSfx, scheduleSfx, SFX_MIN_GAP_MS, type PaperSfxId, type SfxOptions } from '../audio/paperSfx'; // v1 juice: the paper cue pack
import { isPaperSfx2, playPaperSfx2, SFX2_MIN_GAP_MS, type PaperSfx2Id } from '../audio/paperSfx2'; // doc 62 §2: sound pack 2
import { isPaperSfx3, playPaperSfx3, SFX3_MIN_GAP_MS, type PaperSfx3Id } from '../audio/paperSfx3'; // doc 72 §11: pack 3 (E7)
type LegacySfx = 'tap' | 'hit' | 'crit' | 'ko' | 'heal' | 'miss' | 'coin' | 'level' | 'rankup' | 'win' | 'lose' | 'card';
/** v1 juice (R-008 sound pass): the twelve original blips, the eighteen paper cues (src/v04/audio/paperSfx.ts) and pack 2's 21 (paperSfx2.ts). */
export type Sfx = LegacySfx | PaperSfxId | PaperSfx2Id | PaperSfx3Id;
let ctx: AudioContext | null = null;
let enabled = true;
export const setSoundEnabled = (on: boolean) => { enabled = on; if (!on) stopAmbience(); else if (ambienceWanted) startAmbience(); };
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
/** Doc 77: the one AudioContext, shared with the background music (null while Sound is off or without Web Audio). */
export const audioContext = (): AudioContext | null => audio();
function tone(a: AudioContext, freq: number, at: number, length: number, type: OscillatorType, volume: number, slideTo?: number) {
  const osc = a.createOscillator(), gain = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, a.currentTime + at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, a.currentTime + at + length);
  gain.gain.setValueAtTime(0.0001, a.currentTime + at);
  gain.gain.exponentialRampToValueAtTime(volume, a.currentTime + at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + at + length);
  osc.connect(gain).connect(a.destination); osc.start(a.currentTime + at); osc.stop(a.currentTime + at + length + 0.02);
}
/** E7 (Q3's sound pass): the legacy hit/crit/ko noise bursts, one cached buffer per length, not a new fill per hit. */
const noiseBursts = new Map<number, AudioBuffer>();
function noise(a: AudioContext, length: number, volume: number, at = 0) {
  let buffer = noiseBursts.get(length);
  if (!buffer || buffer.sampleRate !== a.sampleRate) {
    buffer = a.createBuffer(1, Math.floor(a.sampleRate * length), a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    noiseBursts.set(length, buffer);
  }
  const src = a.createBufferSource(), gain = a.createGain(), filter = a.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 1800; gain.gain.value = volume;
  src.buffer = buffer; src.connect(filter).connect(gain).connect(a.destination); src.start(a.currentTime + at);
}

export function play(sfx: Sfx, opts?: SfxOptions) {
  if (!enabled) return;
  // v1 juice: paper cues keep the pack's recommended same-cue gap, so a 4x autopilot can't machine-gun them.
  const gap = isPaperSfx(sfx) ? SFX_MIN_GAP_MS[sfx] : isPaperSfx2(sfx) ? SFX2_MIN_GAP_MS[sfx] : isPaperSfx3(sfx) ? SFX3_MIN_GAP_MS[sfx] : undefined;
  if (gap !== undefined) {
    const now = Date.now(), last = lastAt.get(sfx);
    if (last !== undefined && now - last >= 0 && now - last < gap) return;
    lastAt.set(sfx, now);
  }
  heard.forEach(l => l(sfx, opts));
  const a = audio();
  if (!a) return;
  if (isPaperSfx(sfx)) { try { scheduleSfx(a, a.destination, sfx, 0, opts); } catch { /* audio graph refused: stay silent */ } return; }
  if (isPaperSfx2(sfx)) { try { playPaperSfx2(a, a.destination, sfx, 0, opts); } catch { /* audio graph refused: stay silent */ } return; }
  if (isPaperSfx3(sfx)) { try { playPaperSfx3(a, a.destination, sfx, 0, opts); } catch { /* audio graph refused: stay silent */ } return; }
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

/**
 * Doc 62 §2: the Town's street bed (`town_ambience`, a 4 s loop) while the Town is on screen. Quiet (half volume on a
 * bus of its own), scheduled a period ahead so the loop joins, off with the Sound setting and while the page is hidden.
 */
const AMBIENCE_VOLUME = 0.5;
let ambienceWanted = false;
let ambience: { bus: GainNode; next: number; timer: number } | null = null;
function startAmbience() {
  if (ambience || !enabled || typeof window === 'undefined' || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) return;
  const a = audio(); if (!a) return;
  const bus = a.createGain(); bus.gain.value = AMBIENCE_VOLUME; bus.connect(a.destination);
  const state = { bus, next: a.currentTime + 0.05, timer: 0 };
  const fill = () => {
    try { while (state.next < a.currentTime + 1.5) state.next += playPaperSfx2(a, bus, 'town_ambience', state.next - a.currentTime, { seed: 59 }); }
    catch { stopAmbience(); }
  };
  // Perf (C10, change 20261225-claude-perf-001): the first loop is synthesised in a task of its own, not inside the Town's
  // mount (it was ~170 ms of the first screen's render task at 4x CPU). The bed is "playing" at once; the audio starts
  // within a frame (the first loop is scheduled 50 ms ahead, and a late start begins at once).
  state.timer = window.setInterval(fill, 1000);
  window.setTimeout(() => { if (ambience === state) fill(); }, 0);
  ambience = state;
  heard.forEach(l => l('town_ambience'));
}
function stopAmbience() {
  if (!ambience) return;
  window.clearInterval(ambience.timer);
  const { bus } = ambience; ambience = null;
  try { bus.gain.setTargetAtTime(0, bus.context.currentTime, 0.08); window.setTimeout(() => bus.disconnect(), 400); } catch { bus.disconnect(); }
}
/** The Town calls this on mount (true) and unmount (false). */
export function setTownAmbience(on: boolean) { ambienceWanted = on; if (on) startAmbience(); else stopAmbience(); }
/** Whether the street bed is playing (tests). */
export const ambiencePlaying = () => ambience !== null;
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stopAmbience(); else if (ambienceWanted) startAmbience(); });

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
