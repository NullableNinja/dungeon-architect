/** Bundled by render-samples.mjs and run in Chromium: renders each music state and stinger with an OfflineAudioContext. */
import { MusicDirector } from '../../src/v04/ui/music/director';
import { ProceduralSource } from '../../src/v04/ui/music/procedural';
import { playStinger } from '../../src/v04/ui/music/stingers';
import { MUSIC_STATES, STINGER_IDS, type MusicState, type StingerId } from '../../src/v04/ui/music/types';
import { PAPER_SFX3_IDS, SFX3_LENGTH, playPaperSfx3 } from '../../src/v04/audio/paperSfx3';

const RATE = 22050;
type Out = { name: string; rate: number; samples: number[]; peak: number; rms: number };
const pack = (name: string, b: AudioBuffer): Out => {
  const l = b.getChannelData(0);
  let peak = 0, sum = 0;
  for (let i = 0; i < l.length; i++) { peak = Math.max(peak, Math.abs(l[i]!)); sum += l[i]! * l[i]!; }
  return { name, rate: b.sampleRate, samples: Array.from(l), peak, rms: Math.sqrt(sum / l.length) };
};

/** One state: the procedural source with the lookahead's windows, at intensity `i`, through the director's volume. */
async function state(s: MusicState, seconds: number, intensity: number | null, gain: number): Promise<Out> {
  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE);
  const out = ctx.createGain(); out.gain.value = gain; out.connect(ctx.destination);
  const fade = ctx.createGain(); fade.gain.setValueAtTime(0, 0); fade.gain.linearRampToValueAtTime(1, 1); fade.gain.setValueAtTime(1, seconds - 1.5); fade.gain.linearRampToValueAtTime(0, seconds); fade.connect(out);
  const src = new ProceduralSource(s, 'samples-2026');
  if (intensity !== null) src.setIntensity(intensity);
  src.start(ctx, fade, 0.05);
  for (let t = 0; t < seconds; t += 0.25) src.schedule(t, t + 0.25);
  src.stop(seconds);
  return pack(`${s}${intensity !== null ? `-i${Math.round(intensity * 100)}` : ''}`, await ctx.startRendering());
}

/** A raid that climbs to the boss: the director crossfades raid -> boss on a bar line (driven by fake time). */
async function journey(seconds: number, gain: number): Promise<Out> {
  const ctx = new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE);
  const timers: { at: number; fn: () => void }[] = [];
  let now = 0;
  Object.defineProperty(ctx, 'currentTime', { get: () => now }); // the offline clock does not run until rendering
  // The fake clock runs the whole journey before rendering, so the director's release of a faded-out source (a
  // disconnect) would remove it from the entire render. Hold disconnects until the render is done.
  const disconnect = AudioNode.prototype.disconnect;
  AudioNode.prototype.disconnect = function () { /* held */ } as typeof disconnect;
  const d = new MusicDirector(ctx, { seed: 'samples-2026', timers: { set: (fn, ms) => { timers.push({ at: now + ms / 1000, fn }); return timers.length; }, clear: () => {} } });
  d.setVolume(gain);
  const plan: [number, MusicState, number][] = [[0, 'dungeons', 0], [6, 'raid', 0.3], [12, 'raid', 0.75], [18, 'boss', 0.8]];
  for (; now < seconds; now += 0.05) {
    while (plan.length && plan[0]![0] <= now) { const [, st, i] = plan.shift()!; d.setState(st, i); await Promise.resolve(); }
    for (const t of timers.splice(0)) if (t.at <= now + 1e-9) t.fn(); else timers.push(t);
  }
  const rendered = await ctx.startRendering();
  AudioNode.prototype.disconnect = disconnect;
  return pack('transition-dungeons-raid-boss', rendered);
}

async function stinger(id: StingerId, gain: number): Promise<Out> {
  const ctx = new OfflineAudioContext(1, Math.ceil(4.5 * RATE), RATE);
  const out = ctx.createGain(); out.gain.value = gain; out.connect(ctx.destination);
  playStinger(ctx, out, id, 0.1);
  return pack(`stinger-${id}`, await ctx.startRendering());
}

(window as unknown as { renderMusic: (gain: number) => Promise<Out[]> }).renderMusic = async (gain: number) => {
  const outs: Out[] = [];
  for (const s of MUSIC_STATES) outs.push(await state(s, 14, s === 'raid' ? 0.3 : null, gain));
  outs.push(await state('raid', 12, 0.9, gain));
  outs.push(await state('town', 12, 0.5, gain)); // v1.0 E7: the Town street walk
  outs.push(await state('endless', 12, 0.8, gain)); // v1.0 E7: a deep Endless floor
  outs.push(await journey(26, gain));
  for (const id of STINGER_IDS) outs.push(await stinger(id, gain));
  // Sound pack 3 (doc 72 §11) at its in-game level (sfx are not scaled by the music volume); the peg at its 3 pitches.
  for (const id of PAPER_SFX3_IDS) for (const pitch of id === 'peg_tick' ? [-1, 0, 1] : [0]) {
    const ctx = new OfflineAudioContext(1, Math.ceil((SFX3_LENGTH[id] + 0.3) * RATE), RATE);
    playPaperSfx3(ctx, ctx.destination, id, 0.05, { pitch });
    outs.push(pack(`sfx3-${id}${id === 'peg_tick' ? ['-low', '', '-high'][pitch + 1] : ''}`, await ctx.startRendering()));
  }
  return outs;
};
