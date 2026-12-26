/**
 * The procedural placeholder source (doc 77): one state's style played on a synth rig. It walks a grid of 16th
 * steps on the audio clock; at each phrase (every `phraseBars` bars) a seeded RNG picks the progression, the bass
 * pattern and a new lead motif, so two loops of the same state are never the same. Intensity is read on bar lines.
 */
import { STYLES, barSeconds, stepsPerBar, type Style } from './styles';
import { chord, degree, dice, type Dice } from './theory';
import type { MusicSource, MusicState } from './types';
import { buildRig, type Rig } from './voices';

interface Phrase { chords: number[]; bass: readonly (readonly [number, number, number])[]; motif: { step: number; deg: number }[]; leadBars: boolean[]; aside: boolean }

export class ProceduralSource implements MusicSource {
  readonly id: string;
  readonly barSeconds: number;
  private readonly style: Style;
  private readonly dice: Dice;
  private readonly stepS: number;
  private readonly perBar: number;
  private rig: Rig | null = null;
  private t0 = 0;
  private step = 0;
  private stopAt = Infinity;
  private intensity: number;
  private barIntensity: number;
  private phrase: Phrase | null = null;
  /** Notes emitted so far (tests). */
  notes = 0;

  constructor(state: MusicState, seed: string, style: Style = STYLES[state]) {
    this.id = `procedural:${state}`;
    this.style = style;
    this.dice = dice(seed, `music:${state}`);
    this.barSeconds = barSeconds(style);
    this.perBar = stepsPerBar(style);
    this.stepS = this.barSeconds / this.perBar;
    this.intensity = this.barIntensity = style.base;
  }

  start(ctx: BaseAudioContext, out: AudioNode, at: number): void {
    this.rig = buildRig(ctx, out, at, this.style.parts, this.stepS * 3);
    this.t0 = at; this.step = 0;
  }
  setIntensity(value: number): void { this.intensity = Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0)); }
  stop(at: number): void { this.stopAt = Math.min(this.stopAt, at); this.rig?.stop(at); }

  schedule(from: number, to: number): void {
    if (!this.rig) return;
    for (;;) {
      const s = this.step, inBar = s % this.perBar, bar = Math.floor(s / this.perBar);
      const swing = (inBar % 2 === 1 ? this.style.swing : 0) * this.stepS;
      const t = this.t0 + s * this.stepS;
      if (t >= to || t >= this.stopAt) break;
      // The bar plan is made even when its first step is in the past (after a stall), so the phrase keeps its place.
      if (inBar === 0) this.planBar(bar, t, t >= from - 1e-6);
      if (t >= from - 1e-6) this.emit(bar, inBar, t + swing);
      this.step++;
    }
  }

  private newPhrase(): Phrase {
    const d = this.dice, st = this.style;
    const chords = [...d.pick(st.progressions)];
    if (d.chance(0.3)) chords[1 + d.int(chords.length - 1)] = d.pick([2, 3, 5, 6]); // a borrowed chord now and then
    const rhythm = d.pick(st.leadRhythms);
    let deg = d.pick([0, 2, 4]);
    const motif = rhythm.map(step => {
      const m = { step, deg };
      deg += d.pick([-2, -1, -1, 1, 1, 2, d.chance(0.2) ? 4 : -3]);
      deg = Math.max(-3, Math.min(8, deg));
      return m;
    });
    const density = Math.min(1, st.leadDensity + this.barIntensity * 0.25);
    const leadBars = chords.map((_, i) => (i === 0 ? d.chance(Math.min(1, density + 0.2)) : d.chance(density)));
    return { chords, bass: d.pick(st.bassPatterns), motif, leadBars, aside: d.chance(0.14) };
  }

  private planBar(bar: number, t: number, audible: boolean) {
    const st = this.style, rig = this.rig!;
    this.barIntensity = this.intensity; // intensity changes land on bar lines
    const inPhrase = bar % st.phraseBars;
    if (inPhrase === 0 || !this.phrase) this.phrase = this.newPhrase();
    if (!audible) return;
    const deg = this.phrase.chords[inPhrase % this.phrase.chords.length]!;
    const lift = 1 + this.barIntensity * 0.6;
    if (st.pad > 0) rig.pad(chord(st.mode, st.root + 12, deg), t, st.pad * (0.85 + 0.3 * this.barIntensity), bar === 0 ? 0.01 : 0.2);
    if (st.drone > 0) rig.drone(st.root - 12, t, st.drone * (0.8 + 0.4 * this.barIntensity));
    rig.tone(st.cutoff * lift, t);
  }

  private emit(bar: number, inBar: number, t: number) {
    const st = this.style, rig = this.rig!, p = this.phrase!, I = this.barIntensity;
    const inPhrase = bar % st.phraseBars;
    const deg = p.chords[inPhrase % p.chords.length]!;
    // Bass: the phrase's pattern on chord tones; at high intensity the gaps fill with eighths.
    if (st.bass > 0) {
      const hit = p.bass.find(h => h[0] === inBar);
      const fill = !hit && I > 0.6 && inBar % 2 === 0 && st.parts.perc;
      if (hit || fill) {
        const tone = hit ? hit[1] : 0, len = (hit ? hit[2] : 1) * this.stepS;
        const midi = tone === 3 ? degree(st.mode, st.root, deg) + 12 : degree(st.mode, st.root, deg + tone * 2);
        rig.bass(midi, t, len * 0.9, st.bass * (inBar === 0 ? 1 : 0.75) * (fill ? 0.6 : 1));
        this.notes++;
      }
    }
    // Lead: the motif on its bars; the second half of the phrase answers a step lower; the last bar cadences.
    if (st.lead > 0 && p.leadBars[inPhrase]) {
      const last = inPhrase === st.phraseBars - 1;
      const shift = inPhrase >= st.phraseBars / 2 ? -1 : 0;
      for (const m of p.motif) {
        if (m.step !== inBar) continue;
        if (last && m !== p.motif[0]) continue; // the cadence bar holds one note
        const mDeg = last ? deg : m.deg + shift + Math.round((this.style.leadCentre - this.style.root) / 12) * 7;
        rig.lead(degree(st.mode, st.root, mDeg), t, st.lead * (m.step === 0 ? 1 : 0.8), last ? this.barSeconds * 0.5 : this.stepS * 5);
        this.notes++;
      }
      // The dry aside: once in a while the phrase ends with a small sigh, a half step falling on to the chord's root.
      if (last && p.aside && inBar === this.perBar - 4) {
        const target = degree(st.mode, st.root, deg + 7 * Math.round((this.style.leadCentre - this.style.root) / 12));
        rig.lead(target + 1, t, st.lead * 0.55, this.stepS * 2);
        rig.lead(target, t + this.stepS * 2, st.lead * 0.5, this.stepS * 6);
        this.notes += 2;
      }
    }
    // Percussion from filtered noise, plus the kick; each layer joins above its intensity threshold.
    if (I >= st.hatAt && st.parts.perc) {
      const sixteen = I >= st.hat16At, every = st.hatEvery ?? 2;
      if (sixteen || inBar % every === 0) rig.hat(t, (st.hatLevel ?? 1) * (inBar % 4 === 2 || every === 4 ? 1 : 0.6) * (0.6 + 0.4 * I));
    }
    if (I >= st.kickAt && st.parts.kick) {
      const busy = I > 0.8;
      if (inBar === 0 || inBar === this.perBar / 2 || (busy && (inBar === 6 || inBar === 10))) rig.kick(t, inBar === 0 ? 1 : 0.75);
    }
    if (I >= st.snareAt && st.parts.perc && st.beats === 4 && (inBar === 4 || inBar === 12)) rig.snare(t, 0.7 + 0.3 * I);
  }
}
