/** Procedural Town, reward and Site Visit cues from Doc 62 §2. Durations and offsets are in seconds. */
import { createRng } from '../../engine/rng';
import type { SfxOptions, SfxRarity } from './paperSfx';

export type { SfxOptions } from './paperSfx';

export const PAPER_SFX2_IDS = [
  'town_bell', 'town_ambience', 'building_open', 'odometer_tick', 'odometer_land', 'star_pop', 'review_stamp',
  'chest_star', 'takeover_hit', 'milestone', 'overtime_floor', 'd20_roll', 'd20_land', 'bullseye', 'walk_step',
  'field_report', 'envelope_flip', 'reel_spin', 'reel_stop', 'jackpot', 'jam',
] as const;
export type PaperSfx2Id = typeof PAPER_SFX2_IDS[number];

/** Upper bounds on scheduled sound. The ambience and reel durations are also their exact loop periods. */
export const SFX2_LENGTH: Readonly<Record<PaperSfx2Id, number>> = {
  town_bell: .40, town_ambience: 4, building_open: .34, odometer_tick: .024, odometer_land: .24, star_pop: .52,
  review_stamp: .26, chest_star: 1.16, takeover_hit: .51, milestone: .64, overtime_floor: .75, d20_roll: .49,
  d20_land: .22, bullseye: .60, walk_step: .12, field_report: .45, envelope_flip: .21, reel_spin: 1,
  reel_stop: .24, jackpot: .90, jam: .32,
};

/** Same-cue gaps for callers. The scheduler has no playback state. */
export const SFX2_MIN_GAP_MS: Readonly<Record<PaperSfx2Id, number>> = {
  town_bell: 310, town_ambience: 4000, building_open: 240, odometer_tick: 30, odometer_land: 180,
  star_pop: 160, review_stamp: 180, chest_star: 740, takeover_hit: 240, milestone: 390, overtime_floor: 500,
  d20_roll: 380, d20_land: 150, bullseye: 360, walk_step: 250, field_report: 330, envelope_flip: 130,
  reel_spin: 1000, reel_stop: 135, jackpot: 420, jam: 220,
};

const ids: ReadonlySet<string> = new Set(PAPER_SFX2_IDS);
const rarityRank: Readonly<Record<SfxRarity, number>> = {
  common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythic: 5, absurd: 6,
};
const finiteOr = (value: number | undefined, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const cycle = Math.PI * 2;

export const isPaperSfx2 = (id: string): id is PaperSfx2Id => ids.has(id);

/** A periodic bed with rounded mechanical transients. Integer cycles keep the join continuous even when pitched. */
function fillLoop(data: Float32Array, seconds: number, pitch: number, seed: string, town: boolean): void {
  const random = createRng(seed, town ? 'town-bed' : 'reel-bed');
  const bands: readonly [number, number][] = town ? [[49, .35], [61, .24], [78, .13], [107, .075], [149, .041]]
    : [[89, .18], [167, .11], [257, .07], [433, .032]];
  const oscillations = bands.map(([hz, amplitude]) => ({
    rate: cycle * Math.max(1, Math.round(hz * pitch * seconds)) / data.length,
    amplitude, phase: random.nextFloat() * cycle,
  }));
  const modulation = (town ? 2 : 16) * cycle / data.length;
  for (let i = 0; i < data.length; i++) {
    let value = 0;
    for (const band of oscillations) value += Math.sin(band.phase + i * band.rate) * band.amplitude;
    const pulse = .5 + .5 * Math.cos(i * modulation);
    data[i] = value * (town ? .78 + .22 * pulse : .26 + .74 * pulse ** 2);
  }

  // Keystrokes and ratchet teeth live inside the period and fade to zero on both ends.
  const positions = town ? [.20, .23, .258, .61, .639, .668, .72]
    : Array.from({ length: 16 }, (_, index) => (index + .27) / 16);
  const grainFrames = Math.round(data.length / seconds * (town ? .020 : .016));
  for (const position of positions) {
    const start = Math.round((position + (random.nextFloat() - .5) * .009) * data.length);
    const color = town ? 1150 : 1780 + random.nextFloat() * 380;
    const amp = (town ? .22 : .31) * (.7 + .3 * random.nextFloat());
    let previous = 0;
    for (let index = 0; index < grainFrames; index++) {
      const stroke = Math.sin(Math.PI * index / grainFrames) ** 2;
      previous = previous * .62 + (random.nextFloat() * 2 - 1) * .38;
      const body = Math.sin(cycle * color * pitch * seconds * index / data.length);
      data[start + index] = data[start + index]! + stroke * amp * (.65 * previous + .35 * body);
    }
  }
}

/** Filled loop beds per audio context (see `loop` below). */
const loopBuffers = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();

/** Schedule one finite cue at `ctx.currentTime + at`. Pass the returned period as the loop stride. */
export function playPaperSfx2(ctx: BaseAudioContext, out: AudioNode, id: PaperSfx2Id, at = 0, opts: SfxOptions = {}): number {
  const origin = finiteOr(ctx.currentTime + Math.max(0, finiteOr(at, 0)), ctx.currentTime);
  const volume = clamp(finiteOr(opts.volume, 1), 0, 1);
  const pitch = 2 ** (clamp(finiteOr(opts.pitch, 0), -12, 12) / 12);
  const hz = (frequency: number) => clamp(frequency * pitch, 18, ctx.sampleRate * .48);
  const rarity = rarityRank[opts.rarity ?? 'common'] ?? 0;
  const seed = String(finiteOr(opts.seed, 0x70617032));
  const timing = createRng(seed, `${id}:timing`);
  const texture = createRng(seed, `${id}:texture`);
  let duration = 0;

  function sliceEnd(offset: number, span: number): number {
    const end = Math.min(offset + span, SFX2_LENGTH[id]);
    duration = Math.max(duration, end);
    return end;
  }

  function wire(source: AudioScheduledSourceNode, offset: number, end: number, level: number,
    attack: number, filter?: BiquadFilterNode): void {
    const amp = ctx.createGain();
    const span = end - offset;
    const peak = Math.min(level, .25) * volume;
    const begin = origin + offset;
    // Keep the first render sample silent if a browser rounds the source start down.
    amp.gain.value = 0;
    amp.gain.setValueAtTime(0, begin);
    amp.gain.linearRampToValueAtTime(peak, begin + Math.min(attack, span / 4));
    amp.gain.linearRampToValueAtTime(peak * .23, begin + span * .52);
    amp.gain.linearRampToValueAtTime(0, origin + end);
    if (filter) source.connect(filter).connect(amp);
    else source.connect(amp);
    amp.connect(out);
    source.start(begin);
    source.stop(origin + end);
  }

  function tone(offset: number, span: number, from: number, level: number, shape: OscillatorType = 'triangle', to = from): void {
    const end = sliceEnd(offset, span);
    if (!volume || end <= offset) return;
    const source = ctx.createOscillator();
    source.type = shape;
    source.frequency.setValueAtTime(hz(from), origin + offset);
    if (to !== from) source.frequency.exponentialRampToValueAtTime(hz(to), origin + end);
    wire(source, offset, end, level, .004);
  }

  function grain(offset: number, span: number, frequency: number, level: number, type: BiquadFilterType = 'bandpass', q = .8): void {
    const end = sliceEnd(offset, span);
    if (!volume || end <= offset) return;
    const source = ctx.createBufferSource();
    const buffer = ctx.createBuffer(1, Math.max(1, Math.ceil((end - offset) * ctx.sampleRate)), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = texture.nextFloat() * 2 - 1;
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(hz(frequency), origin + offset);
    filter.Q.setValueAtTime(q, origin + offset);
    wire(source, offset, end, level, .002);
  }

  function loop(town: boolean): void {
    const length = sliceEnd(0, SFX2_LENGTH[id]);
    if (!volume) return;
    const source = ctx.createBufferSource();
    // Perf (C10, change 20261225-claude-perf-001): the bed is the same samples every period (seeded), so each context
    // fills it once and every later period replays that buffer (the Town re-filled 4 s of audio every 4 s).
    const key = `${town}|${length}|${pitch}|${seed}|${ctx.sampleRate}`;
    let beds = loopBuffers.get(ctx);
    if (!beds) loopBuffers.set(ctx, beds = new Map());
    let buffer = beds.get(key);
    if (!buffer) {
      buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * length), ctx.sampleRate);
      fillLoop(buffer.getChannelData(0), length, pitch, seed, town);
      beds.set(key, buffer);
    }
    source.buffer = buffer;
    const amp = ctx.createGain();
    const level = (town ? .00102 : .066) * volume;
    amp.gain.value = level;
    amp.gain.setValueAtTime(level, origin);
    source.connect(amp).connect(out);
    source.start(origin);
    source.stop(origin + length);
  }

  function metal(offset: number, span: number, frequency: number, gain: number): void {
    tone(offset, span, frequency, gain, 'sine');
    tone(offset, span * .48, frequency * 2.39, gain * .25, 'sine');
  }

  function thud(offset: number, span: number, frequency: number, gain: number): void {
    tone(offset, span, frequency, gain, 'triangle', frequency * .60);
    grain(offset, span * .61, 920, gain * .85, 'lowpass');
  }

  switch (id) {
    case 'town_bell':
      metal(0, .25, 743, .087);
      metal(.105, .29, 998, .076);
      break;
    case 'town_ambience':
      loop(true);
      break;
    case 'building_open':
      grain(0, .097, 1940, .115);
      grain(.048, .167, 960, .086);
      grain(.173, .13, 2350, .072, 'highpass');
      tone(.228, .086, 175, .035, 'triangle', 120);
      break;
    case 'odometer_tick':
      tone(0, .018, 430, .038, 'triangle', 316);
      grain(0, .014, 2350, .088, 'bandpass', 1.8);
      break;
    case 'odometer_land':
      thud(0, .065, 240, .072);
      grain(.031, .07, 1260, .052);
      metal(.056, .172, 1063, .058);
      break;
    case 'star_pop':
      grain(0, .056, 2400, .10);
      thud(.014, .081, 280, .064);
      metal(.037, .154 + .017 * rarity, 1120 + 43 * rarity, .054 + .007 * rarity);
      if (rarity > 0) metal(.084 + .013 * rarity, .14 + .018 * rarity, 1680 + 45 * rarity, .031 + .003 * rarity);
      if (rarity >= 4) metal(.160 + .012 * rarity, .156 + .012 * rarity, 2230, .036);
      break;
    case 'review_stamp':
      grain(0, .061, 1510, .11);
      thud(.015, .146, 132, .128);
      grain(.112, .098, 1930, .048, 'highpass');
      break;
    case 'chest_star': {
      thud(0, .123, 178, .096);
      grain(.054, .167, 1860, .095);
      tone(.112, .186, 240, .057, 'triangle', 352);
      const notes = [510, 653, 765, 1085, 1396, 1740];
      const notesCount = Math.min(notes.length, 2 + Math.ceil(rarity / 1.5));
      for (let i = 0; i < notesCount; i++) metal(.18 + i * .106, .238 + rarity * .025, notes[i]!, .051 + rarity * .005);
      break;
    }
    case 'takeover_hit': {
      const strike = .86 + timing.nextFloat() * .29;
      thud(0, .18, 135 * strike, .152);
      grain(.012, .135, 1770, .128);
      metal(.034, .32, 492 * strike, .101);
      metal(.098, .39, 747 * strike, .057);
      break;
    }
    case 'milestone':
      grain(0, .038, 1410, .097);
      tone(0, .082, 212, .064, 'triangle', 135);
      metal(.060, .24, 553, .072);
      metal(.166, .26, 732, .085);
      metal(.275, .34, 1016, .091);
      break;
    case 'overtime_floor':
      metal(0, .33, 858, .085);
      metal(.099, .29, 571, .051);
      grain(.219, .337, 866, .065, 'lowpass');
      grain(.304, .291, 1650, .056);
      thud(.558, .163, 137, .038);
      break;
    case 'd20_roll':
      for (const [index, offset] of [0, .086, .162, .228, .285, .331, .371, .400, .425].entries()) {
        const landing = offset + (index === 0 ? 0 : timing.nextFloat() * .013);
        const frequency = 205 + timing.nextFloat() * 217;
        thud(landing, .051 - .0015 * index, frequency, .089 - .004 * index);
      }
      break;
    case 'd20_land':
      thud(0, .137, 229, .123);
      grain(.018, .079, 1605, .064);
      tone(.061, .135, 538, .034, 'triangle', 397);
      break;
    case 'bullseye':
      thud(0, .084, 261, .076);
      grain(.042, .158, 1330, .088);
      metal(.139, .291, 971, .061);
      metal(.211, .365, 1471, .047);
      break;
    case 'walk_step': {
      const pressure = .88 + timing.nextFloat() * .26;
      tone(0, .081, 132 * pressure, .035, 'triangle', 89 * pressure);
      grain(.006, .098, 751 * pressure, .082, 'lowpass');
      break;
    }
    case 'field_report':
      grain(0, .184, 1480, .105);
      grain(.108, .114, 2190, .071);
      thud(.235, .148, 145, .122);
      grain(.289, .134, 1700, .046, 'highpass');
      break;
    case 'envelope_flip': {
      const fold = .84 + timing.nextFloat() * .32;
      grain(0, .048, 1560 * fold, .105);
      tone(.018, .087, 355 * fold, .034, 'triangle', 225 * fold);
      grain(.035, .154, 2450 * fold, .094, 'bandpass', 1.2);
      break;
    }
    case 'reel_spin':
      loop(false);
      break;
    case 'reel_stop':
      thud(0, .109, 183, .121);
      grain(.036, .065, 1410, .087);
      tone(.072, .139, 315, .043, 'triangle', 230);
      break;
    case 'jackpot': {
      const size = clamp(rarity, 1, 3);
      thud(0, .18, 166, .077);
      const count = 3 + size * 3;
      for (let i = 0; i < count; i++) {
        const offset = .039 + i * .056 + timing.nextFloat() * .028;
        const note = 650 + timing.nextFloat() * 797;
        metal(offset, .088 + size * .036, note, .050 + size * .009);
        grain(offset, .040, 2400, .050);
      }
      break;
    }
    case 'jam':
      thud(0, .127, 155, .102);
      grain(.045, .095, 856, .09, 'lowpass');
      tone(.107, .107, 245, .052, 'triangle', 134);
      grain(.145, .116, 1655, .077);
      grain(.220, .089, 1237, .043);
      break;
  }
  return duration;
}
