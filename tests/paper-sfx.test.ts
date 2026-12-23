// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { isPaperSfx, PAPER_SFX_IDS, scheduleSfx, SFX_LENGTH, SFX_MIN_GAP_MS } from '../src/v04/audio/paperSfx';
import type { PaperSfxId, SfxOptions } from '../src/v04/audio/paperSfx';

type Ramp = 'set' | 'linear' | 'exponential';
type NodeKind = 'output' | 'gain' | 'filter' | 'oscillator' | 'bufferSource';
type Trace =
  | { event: 'create'; kind: NodeKind; node: number }
  | { event: 'connect'; from: number; to: number }
  | { event: 'param'; node: number; name: string; ramp: Ramp; value: number; at: number }
  | { event: 'start' | 'stop'; node: number; at: number }
  | { event: 'buffer'; channels: number; frames: number; sampleRate: number };

class FakeAudioParam {
  constructor(private readonly ctx: FakeAudioContext, private readonly node: number, private readonly name: string) {}
  private record(ramp: Ramp, value: number, at: number): void {
    this.ctx.trace.push({ event: 'param', node: this.node, name: this.name, ramp, value, at });
  }
  setValueAtTime(value: number, at: number): void { this.record('set', value, at); }
  linearRampToValueAtTime(value: number, at: number): void { this.record('linear', value, at); }
  exponentialRampToValueAtTime(value: number, at: number): void { this.record('exponential', value, at); }
}

class FakeAudioNode {
  constructor(readonly ctx: FakeAudioContext, readonly id: number, readonly kind: NodeKind) {
    ctx.trace.push({ event: 'create', kind, node: id });
  }
  connect(node: FakeAudioNode): FakeAudioNode {
    this.ctx.trace.push({ event: 'connect', from: this.id, to: node.id });
    return node;
  }
}

class FakeGain extends FakeAudioNode {
  readonly gain = new FakeAudioParam(this.ctx, this.id, 'gain');
}

class FakeFilter extends FakeAudioNode {
  readonly frequency = new FakeAudioParam(this.ctx, this.id, 'frequency');
  readonly Q = new FakeAudioParam(this.ctx, this.id, 'Q');
  type: BiquadFilterType = 'lowpass';
}

class FakeSource extends FakeAudioNode {
  readonly frequency = new FakeAudioParam(this.ctx, this.id, 'frequency');
  type: OscillatorType = 'sine';
  buffer?: FakeBuffer;
  start(at: number): void { this.ctx.trace.push({ event: 'start', node: this.id, at }); }
  stop(at: number): void { this.ctx.trace.push({ event: 'stop', node: this.id, at }); }
}

class FakeBuffer {
  readonly samples: Float32Array;
  constructor(frames: number) { this.samples = new Float32Array(frames); }
  getChannelData(channel: number): Float32Array {
    expect(channel).toBe(0);
    return this.samples;
  }
}

class FakeAudioContext {
  readonly trace: Trace[] = [];
  readonly buffers: FakeBuffer[] = [];
  private nextId = 1;
  readonly currentTime = 7.5;
  readonly destination = new FakeAudioNode(this, 0, 'output');

  constructor(readonly sampleRate = 12000) {}
  createGain(): FakeGain { return new FakeGain(this, this.nextId++, 'gain'); }
  createBiquadFilter(): FakeFilter { return new FakeFilter(this, this.nextId++, 'filter'); }
  createOscillator(): FakeSource { return new FakeSource(this, this.nextId++, 'oscillator'); }
  createBufferSource(): FakeSource { return new FakeSource(this, this.nextId++, 'bufferSource'); }
  createBuffer(channels: number, frames: number, sampleRate: number): FakeBuffer {
    this.trace.push({ event: 'buffer', channels, frames, sampleRate });
    const buffer = new FakeBuffer(frames);
    this.buffers.push(buffer);
    return buffer;
  }
}

function render(id: PaperSfxId, opts?: SfxOptions, at = .27, sampleRate?: number) {
  const ctx = new FakeAudioContext(sampleRate);
  const duration = scheduleSfx(ctx as unknown as BaseAudioContext, ctx.destination as unknown as AudioNode, id, at, opts);
  return { ctx, duration };
}

describe('paper sound pack', () => {
  it('exports a unique cue catalog, durations and positive caller gaps', () => {
    expect(new Set(PAPER_SFX_IDS).size).toBe(18);
    expect(Object.keys(SFX_LENGTH).sort()).toEqual([...PAPER_SFX_IDS].sort());
    expect(Object.keys(SFX_MIN_GAP_MS).sort()).toEqual([...PAPER_SFX_IDS].sort());
    for (const id of PAPER_SFX_IDS) {
      expect(isPaperSfx(id)).toBe(true);
      expect(SFX_MIN_GAP_MS[id]).toBeGreaterThan(0);
    }
    expect(isPaperSfx('win')).toBe(false);
    expect(isPaperSfx('constructor')).toBe(false);
    expect(isPaperSfx('')).toBe(false);
  });

  describe.each(['common', 'legendary'] as const)('%s cues', rarity => {
    it.each(PAPER_SFX_IDS)('%s respects its envelope and is seeded', id => {
      const volume = .6;
      const seed = 483;
      const at = .35;
      const { ctx, duration } = render(id, { rarity, volume, seed, pitch: 3 }, at);
      const origin = ctx.currentTime + at;
      const sourceIds = ctx.trace.flatMap(c => c.event === 'create' && (c.kind === 'oscillator' || c.kind === 'bufferSource') ? [c.node] : []);
      const starts = ctx.trace.flatMap(c => c.event === 'start' ? [c] : []);
      const stops = ctx.trace.flatMap(c => c.event === 'stop' ? [c] : []);
      expect(sourceIds.length).toBeGreaterThan(0);
      expect(starts.map(c => c.node)).toEqual(sourceIds);
      expect(stops.map(c => c.node)).toEqual(sourceIds);
      expect(Math.min(...starts.map(c => c.at))).toBe(origin);
      for (const [i, start] of starts.entries()) {
        expect(start.at).toBeGreaterThanOrEqual(origin);
        expect(stops[i]!.at).toBeGreaterThan(start.at);
        expect(stops[i]!.at).toBeLessThanOrEqual(origin + SFX_LENGTH[id]);
      }
      const gains = ctx.trace.flatMap(c => c.event === 'param' && c.name === 'gain' ? [c.value] : []);
      expect(Math.max(...gains)).toBeGreaterThan(0);
      expect(Math.max(...gains)).toBeLessThanOrEqual(.25 * volume);
      expect(duration).toBeCloseTo(Math.max(...stops.map(c => c.at)) - origin);
      expect(duration).toBeLessThanOrEqual(id === 'alarm_bell' ? 1.6 : id === 'chest_open' && rarity === 'legendary' ? 2 : 1.2);

      const wires = new Map(ctx.trace.flatMap(c => c.event === 'connect' ? [[c.from, c.to] as const] : []));
      for (const source of sourceIds) {
        let next = wires.get(source);
        for (let depth = 0; depth < 3 && next !== 0 && next !== undefined; depth++) next = wires.get(next);
        expect(next).toBe(0);
      }

      const repeat = render(id, { rarity, volume, seed, pitch: 3 }, at);
      expect(repeat.ctx.trace).toEqual(ctx.trace);
      expect(repeat.ctx.buffers).toEqual(ctx.buffers);
      expect(repeat.duration).toBe(duration);

      const muted = render(id, { rarity, seed, volume: 0 }, at);
      expect(muted.ctx.trace).toEqual([{ event: 'create', kind: 'output', node: 0 }]);
      expect(muted.duration).toBe(duration);
    });
  });

  it('makes chest, seal and foil cues more elaborate with rarity', () => {
    for (const id of ['chest_open', 'seal_crack', 'foil_flash'] as const) {
      const common = render(id, { rarity: 'common' });
      const highRarity = render(id, { rarity: 'legendary' });
      expect(highRarity.duration).toBeGreaterThan(common.duration);
      expect(highRarity.ctx.trace.filter(c => c.event === 'start').length)
        .toBeGreaterThan(common.ctx.trace.filter(c => c.event === 'start').length);
    }
    expect(render('chest_open', { rarity: 'absurd' }).duration).toBeLessThanOrEqual(2);
    expect(render('stamp', { rarity: 'legendary' }).ctx.trace).toEqual(render('stamp').ctx.trace);
  });

  it('varies the texture with the seed, without changing offsets at different sample rates', () => {
    const a = render('dice_shake', { seed: 28 });
    const b = render('dice_shake', { seed: 29 });
    expect(a.ctx.buffers[0]!.samples).not.toEqual(b.ctx.buffers[0]!.samples);
    const timing = ({ ctx }: ReturnType<typeof render>) => ctx.trace.filter(c => c.event === 'start' || c.event === 'stop');
    expect(timing(a)).toEqual(timing(render('dice_shake', { seed: 28 }, .27, 48000)));
  });

  it('clamps pitch, volume and unsafe offsets before scheduling', () => {
    expect(render('stamp', { volume: 5, pitch: 20 }).ctx.trace)
      .toEqual(render('stamp', { volume: 1, pitch: 12 }).ctx.trace);
    expect(render('stamp', { volume: -5 }).ctx.buffers).toHaveLength(0);
    const at = (offset: number) => render('stamp', { pitch: -40 }, offset).ctx.trace;
    expect(at(-100)).toEqual(at(0));
    expect(at(NaN)).toEqual(at(0));
    expect(at(0)).toEqual(render('stamp', { pitch: -12 }, 0).ctx.trace);
  });
});
