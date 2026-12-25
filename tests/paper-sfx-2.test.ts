// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { isPaperSfx2, PAPER_SFX2_IDS, playPaperSfx2, SFX2_LENGTH, SFX2_MIN_GAP_MS, type PaperSfx2Id } from '../src/v04/audio/paperSfx2';
import type { SfxOptions } from '../src/v04/audio/paperSfx';

type NodeKind = 'output' | 'gain' | 'filter' | 'oscillator' | 'buffer';
type Ramp = 'set' | 'linear' | 'exponential';
type Op = { node: number; field: string; ramp: Ramp; value: number; at: number };

class MockParam {
  value = 1;
  constructor(private readonly ops: Op[], private readonly node: number, private readonly field: string) {}
  setValueAtTime(value: number, at: number): void { this.ops.push({ node: this.node, field: this.field, ramp: 'set', value, at }); }
  linearRampToValueAtTime(value: number, at: number): void { this.ops.push({ node: this.node, field: this.field, ramp: 'linear', value, at }); }
  exponentialRampToValueAtTime(value: number, at: number): void { this.ops.push({ node: this.node, field: this.field, ramp: 'exponential', value, at }); }
}

class MockNode {
  readonly gain: MockParam;
  readonly frequency: MockParam;
  readonly Q: MockParam;
  type = 'sine';
  parent?: MockNode;
  begin?: number;
  end?: number;
  buffer?: { samples: Float32Array; getChannelData(channel: number): Float32Array };
  constructor(readonly ctx: MockContext, readonly kind: NodeKind, readonly index: number) {
    this.gain = new MockParam(ctx.ops, index, 'gain');
    this.frequency = new MockParam(ctx.ops, index, 'frequency');
    this.Q = new MockParam(ctx.ops, index, 'Q');
  }
  connect(to: MockNode): MockNode { this.parent = to; return to; }
  start(at: number): void { this.begin = at; }
  stop(at: number): void { this.end = at; }
}

class MockContext {
  readonly ops: Op[] = [];
  readonly nodes: MockNode[] = [];
  readonly currentTime = 2.5;
  readonly destination = this.create('output');

  constructor(readonly sampleRate = 12000) {}
  private create(kind: NodeKind): MockNode {
    const node = new MockNode(this, kind, this.nodes.length);
    this.nodes.push(node);
    return node;
  }
  createGain(): MockNode { return this.create('gain'); }
  createBiquadFilter(): MockNode { return this.create('filter'); }
  createBufferSource(): MockNode { return this.create('buffer'); }
  createOscillator(): MockNode { return this.create('oscillator'); }
  createBuffer(channels: number, length: number, hz: number) {
    expect(channels).toBe(1);
    expect(hz).toBe(this.sampleRate);
    const samples = new Float32Array(length);
    return { samples, getChannelData: (channel: number) => {
      expect(channel).toBe(0);
      return samples;
    } };
  }
  get sources(): MockNode[] { return this.nodes.filter(node => node.kind === 'oscillator' || node.kind === 'buffer'); }
  play(id: PaperSfx2Id, at = .35, opts?: SfxOptions): number {
    return playPaperSfx2(this as unknown as BaseAudioContext, this.destination as unknown as AudioNode, id, at, opts);
  }
}

function render(id: PaperSfx2Id, opts?: SfxOptions, at = .35, rate?: number) {
  const context = new MockContext(rate);
  return { context, duration: context.play(id, at, opts) };
}

function graph(ctx: MockContext) {
  return ctx.nodes.map(node => [node.kind, node.type, node.parent?.index, node.begin, node.end, node.buffer?.samples.length]);
}

function sampleMatches(a: MockContext, b: MockContext): boolean {
  return a.sources.every((source, i) => !source.buffer
    || source.buffer.samples.every((value, frame) => value === b.sources[i]?.buffer?.samples[frame]));
}

function simultaneous(ctx: MockContext): number {
  const boundaries = ctx.sources.flatMap(node => [[node.begin!, 1], [node.end!, -1]] as const)
    .sort(([a, entersA], [b, entersB]) => a - b || entersA - entersB);
  let active = 0;
  let peak = 0;
  for (const [, change] of boundaries) { active += change; peak = Math.max(peak, active); }
  return peak;
}

const bindingIds = [
  'town_bell', 'town_ambience', 'building_open', 'odometer_tick', 'odometer_land', 'star_pop', 'review_stamp',
  'chest_star', 'takeover_hit', 'milestone', 'overtime_floor', 'd20_roll', 'd20_land', 'bullseye', 'walk_step',
  'field_report', 'envelope_flip', 'reel_spin', 'reel_stop', 'jackpot', 'jam',
] as const;

it('exports exactly the Doc 62 cue ids and their caller gaps', () => {
  expect(PAPER_SFX2_IDS).toEqual(bindingIds);
  expect(Object.keys(SFX2_LENGTH).sort()).toEqual([...bindingIds].sort());
  expect(Object.keys(SFX2_MIN_GAP_MS).sort()).toEqual([...bindingIds].sort());
  for (const id of bindingIds) {
    expect(isPaperSfx2(id)).toBe(true);
    expect(SFX2_MIN_GAP_MS[id]).toBeGreaterThan(0);
    expect(SFX2_LENGTH[id]).toBeGreaterThan(0);
    expect(SFX2_LENGTH[id]).toBeLessThanOrEqual(id === 'town_ambience' ? 4 : 1.2);
  }
  expect(isPaperSfx2('constructor')).toBe(false);
  expect(isPaperSfx2('dice_land')).toBe(false);
  expect(isPaperSfx2('')).toBe(false);
});

describe.each(['common', 'absurd'] as const)('%s rarity', rarity => {
  it.each(PAPER_SFX2_IDS)('%s schedules a bounded, routed and deterministic signal', id => {
    const opts = { volume: .62, seed: 25, pitch: 2, rarity };
    const { context, duration } = render(id, opts);
    const origin = context.currentTime + .35;
    expect(context.sources.length).toBeGreaterThan(0);
    expect(Math.min(...context.sources.map(source => source.begin!))).toBe(origin);
    for (const source of context.sources) {
      expect(source.begin).toBeGreaterThanOrEqual(origin);
      expect(source.end).toBeGreaterThan(source.begin!);
      expect(source.end).toBeLessThanOrEqual(origin + SFX2_LENGTH[id]);
      const amp = source.parent?.kind === 'filter' ? source.parent?.parent : source.parent;
      expect(amp?.kind).toBe('gain');
      expect(amp?.parent).toBe(context.destination);
      const gain = context.ops.filter(op => op.node === amp?.index && op.field === 'gain');
      expect(Math.max(...gain.map(op => op.value))).toBeGreaterThan(0);
      expect(Math.max(...gain.map(op => op.value))).toBeLessThanOrEqual(.25 * opts.volume);
      if (id === 'town_ambience' || id === 'reel_spin') {
        expect(amp?.gain.value).toBe(gain[0]!.value);
      } else {
        expect(amp?.gain.value).toBe(0);
        expect(gain.at(-1)).toMatchObject({ value: 0, at: source.end });
      }
    }
    expect(duration).toBeCloseTo(Math.max(...context.sources.map(source => source.end!)) - origin, 9);
    expect(duration).toBeLessThanOrEqual(SFX2_LENGTH[id]);
    expect(simultaneous(context)).toBeLessThanOrEqual(10);
    expect(context.ops.every(op => Number.isFinite(op.value) && Number.isFinite(op.at))).toBe(true);
    const repeat = render(id, opts);
    expect(graph(repeat.context)).toEqual(graph(context));
    expect(repeat.context.ops).toEqual(context.ops);
    expect(sampleMatches(context, repeat.context)).toBe(true);
    const mute = render(id, { ...opts, volume: 0 });
    expect(mute.context.nodes).toHaveLength(1);
    expect(mute.duration).toBe(duration);
  });
});

it.each(['takeover_hit', 'walk_step', 'envelope_flip', 'd20_roll'] as const)('changes the pitch texture of %s with the seed', id => {
  const first = render(id, { seed: 7 });
  const other = render(id, { seed: 121 });
  const freqs = (ctx: MockContext) => ctx.ops.filter(op => op.field === 'frequency').map(op => op.value);
  expect(freqs(first.context)).not.toEqual(freqs(other.context));
  expect(sampleMatches(first.context, other.context)).toBe(false);
  const highRate = render(id, { seed: 7 }, .35, 48000);
  expect(graph(first.context).map(values => values.slice(0, 5))).toEqual(graph(highRate.context).map(values => values.slice(0, 5)));
});

it('keeps footfalls at 4 Hz and odometer ticks at 30 Hz within two active voices', () => {
  for (const [id, hz] of [['walk_step', 4], ['odometer_tick', 30]] as const) {
    const run = new MockContext();
    expect(SFX2_MIN_GAP_MS[id]).toBeLessThanOrEqual(Math.floor(1000 / hz));
    expect(SFX2_MIN_GAP_MS[id]).toBeGreaterThan(SFX2_LENGTH[id] * 1000);
    let last = -Infinity;
    for (let i = 0; i < hz * 2; i++) {
      const tick = Math.round(i * 1000 / hz);
      if (tick - last < SFX2_MIN_GAP_MS[id]) continue;
      last = tick;
      run.play(id, tick / 1000, { seed: i });
    }
    expect(run.sources).toHaveLength(hz * 4);
    expect(simultaneous(run)).toBe(2);
    expect(SFX2_LENGTH[id]).toBeLessThan(1 / hz);
  }
});

it('opens the chest and stamps the star more expansively by rarity', () => {
  for (const id of ['chest_star', 'star_pop'] as const) {
    const common = render(id, { rarity: 'common' });
    const epic = render(id, { rarity: 'epic' });
    const grand = render(id, { rarity: 'absurd' });
    expect(epic.duration).toBeGreaterThan(common.duration);
    expect(grand.duration).toBeGreaterThan(epic.duration);
    expect(grand.context.sources.length).toBeGreaterThan(common.context.sources.length);
  }
  const jackpot = (rarity: SfxOptions['rarity']) => render('jackpot', { rarity }).context.sources.length;
  expect(jackpot('uncommon')).toBeLessThan(jackpot('rare'));
  expect(jackpot('rare')).toBeLessThan(jackpot('epic'));
  expect(jackpot('epic')).toBe(jackpot('absurd'));
});

const rms = (samples: ArrayLike<number>) => Math.sqrt(Array.from(samples).reduce((sum, value) => sum + value * value, 0) / samples.length);

it.each([['town_ambience', 4], ['reel_spin', 1]] as const)('renders an exact %s period with a continuous sample join', (id, seconds) => {
  for (const [seed, pitch, rate] of [[7, -12, 12000], [21, 0, 44100], [456, 12, 48000]] as const) {
    const { context, duration } = render(id, { seed, pitch }, .35, rate);
    expect(duration).toBe(seconds);
    expect(context.sources).toHaveLength(1);
    const data = context.sources[0]!.buffer!.samples;
    expect(data.length).toBe(seconds * rate);
    const left = data[0]! - data.at(-1)!;
    const before = data.at(-1)! - data.at(-2)!;
    const after = data[1]! - data[0]!;
    expect(Math.abs(left - (before + after) / 2)).toBeLessThan(.009);
    expect(rms(data)).toBeGreaterThan(.02);
    const adjacent = new MockContext(rate);
    adjacent.play(id, 0, { seed, pitch });
    adjacent.play(id, seconds, { seed, pitch });
    expect(adjacent.sources[0]!.end).toBe(adjacent.sources[1]!.begin);
    expect(simultaneous(adjacent)).toBe(1);
  }
});

it('keeps the town bed at least 30 dB below the legacy tap in unweighted active RMS', () => {
  const { context } = render('town_ambience', {}, 0, 48000);
  const tone = context.sources[0]!.buffer!.samples;
  const amp = context.ops.find(op => op.field === 'gain')!.value;
  const tap = Float32Array.from({ length: context.sampleRate * .05 }, (_, i) => {
    const t = i / context.sampleRate;
    const envelope = t < .01 ? .0001 * (800 ** (t / .01)) : .08 * ((1 / 800) ** ((t - .01) / .04));
    return (2 / Math.PI) * Math.asin(Math.sin(2 * Math.PI * 660 * t)) * envelope;
  });
  expect(20 * Math.log10(rms(tone) * amp / rms(tap))).toBeLessThanOrEqual(-30);
});

it('clamps offset, volume and pitch like C1', () => {
  const sample = (volume: number, pitch: number, at: number) => render('envelope_flip', { volume, pitch }, at).context.ops;
  expect(sample(22, 60, -1)).toEqual(sample(1, 12, 0));
  expect(sample(Infinity, NaN, Infinity)).toEqual(sample(1, 0, 0));
  expect(render('town_ambience', { volume: -1 }).context.sources).toHaveLength(0);
});
