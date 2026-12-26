// @vitest-environment jsdom
/**
 * Doc 77: the procedural background music. The lookahead scheduler, the procedural source, crossfades on bar lines
 * (fake timers, a mocked AudioContext), Settings defaults and migration, no audio before a gesture, pausing when the
 * tab is hidden, the Sound master, claim priority and the replaceable source.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BAR_MARGIN_S, FADE_MAX_S, FADE_MIN_S, MusicDirector } from '../src/v04/ui/music/director';
import { claimMusic, musicAudible, musicGain, musicStinger, musicTesting, registerMusicSource, setMusicSettings, wantedMusic, MUSIC_DEFAULT_VOLUME } from '../src/v04/ui/music';
import { ProceduralSource } from '../src/v04/ui/music/procedural';
import { ROOM_MUSIC, raidMusic } from '../src/v04/ui/music/routes';
import { createLookahead } from '../src/v04/ui/music/scheduler';
import { STYLES, barSeconds } from '../src/v04/ui/music/styles';
import { MUSIC_STATES, type MusicSource } from '../src/v04/ui/music/types';
import { readSettings, SETTINGS_KEY } from '../src/v04/ui/V04App';

type Op = { node: number; field: string; op: string; value: number; at: number };
class Param {
  value = 1;
  constructor(private readonly ctx: MockCtx, private readonly node: number, private readonly field: string) {}
  private log(op: string, value: number, at: number) { this.ctx.ops.push({ node: this.node, field: this.field, op, value, at }); }
  setValueAtTime(v: number, t: number) { this.log('set', v, t); }
  linearRampToValueAtTime(v: number, t: number) { this.log('linear', v, t); }
  exponentialRampToValueAtTime(v: number, t: number) { this.log('exp', v, t); }
  setTargetAtTime(v: number, t: number) { this.log('target', v, t); }
  cancelScheduledValues(t: number) { this.log('cancel', 0, t); }
  cancelAndHoldAtTime(t: number) { this.log('hold', 0, t); }
}
class Node {
  readonly gain: Param; readonly frequency: Param; readonly detune: Param; readonly Q: Param; readonly delayTime: Param;
  type = 'sine'; buffer: unknown = null; loop = false; begin?: number; end?: number; outs: Node[] = []; connected = true;
  constructor(readonly ctx: MockCtx, readonly kind: string, readonly id: number) {
    this.gain = new Param(ctx, id, 'gain'); this.frequency = new Param(ctx, id, 'frequency'); this.detune = new Param(ctx, id, 'detune');
    this.Q = new Param(ctx, id, 'Q'); this.delayTime = new Param(ctx, id, 'delayTime');
  }
  connect(to: Node) { this.outs.push(to); return to; }
  disconnect() { this.connected = false; this.outs = []; }
  start(t: number) { this.begin = t; }
  stop(t: number) { this.end = t; }
}
class MockCtx {
  ops: Op[] = []; nodes: Node[] = []; currentTime = 0; sampleRate = 8000;
  readonly destination = this.make('destination');
  make(kind: string) { const n = new Node(this, kind, this.nodes.length); this.nodes.push(n); return n; }
  createGain() { return this.make('gain'); }
  createOscillator() { return this.make('oscillator'); }
  createBiquadFilter() { return this.make('filter'); }
  createBufferSource() { return this.make('buffer'); }
  createDelay() { return this.make('delay'); }
  createBuffer(_c: number, length: number) { const data = new Float32Array(length); return { getChannelData: () => data }; }
  opsOn(node: Node, field = 'gain') { return this.ops.filter(o => o.node === node.id && o.field === field); }
}
const asCtx = (c: MockCtx) => c as unknown as BaseAudioContext;
const flush = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };

describe('doc 77 lookahead scheduler', () => {
  it('advances in windows on the audio clock, with a chained timer, and drops time lost to a stall', () => {
    const clock = { currentTime: 0 };
    const windows: [number, number][] = [];
    const pending: (() => void)[] = [];
    const la = createLookahead(clock, (f, t) => windows.push([f, t]), { intervalMs: 100, aheadS: 0.3, timers: { set: fn => { pending.push(fn); return pending.length; }, clear: () => { pending.length = 0; } } });
    la.start();
    expect(windows).toEqual([[0, 0.3]]);
    clock.currentTime = 0.1; pending.shift()!();
    expect(windows[1]![0]).toBeCloseTo(0.3); expect(windows[1]![1]).toBeCloseTo(0.4);
    clock.currentTime = 0.2; pending.shift()!();
    expect(windows[2]![0]).toBeCloseTo(0.4); expect(windows[2]![1]).toBeCloseTo(0.5);
    // A stall (a throttled timer): the next window starts now, not at the stale horizon.
    clock.currentTime = 5; pending.shift()!();
    expect(windows[3]![0]).toBe(5); expect(windows[3]![1]).toBeCloseTo(5.3);
    expect(pending).toHaveLength(1); // one chained timeout, not an interval
    la.stop();
    expect(pending).toHaveLength(0); expect(la.running).toBe(false);
  });

  it('runs on the browser timers by default, and the procedural source fills each window with notes', () => {
    vi.useFakeTimers();
    const ctx = new MockCtx();
    const src = new ProceduralSource('raid', 'seed-a');
    src.start(asCtx(ctx), ctx.createGain() as unknown as AudioNode, 0);
    const la = createLookahead(ctx, (f, t) => src.schedule(f, t));
    la.start();
    const first = src.notes;
    expect(first).toBeGreaterThan(0);
    for (let i = 0; i < 40; i++) { ctx.currentTime += 0.09; vi.advanceTimersByTime(90); }
    expect(src.notes).toBeGreaterThan(first * 4);
    expect(la.horizon).toBeCloseTo(ctx.currentTime + 0.35, 5);
    la.stop();
    vi.useRealTimers();
  });
});

describe('doc 77 procedural source', () => {
  /** The lead's pitches over `bars` bars, as one string per phrase. */
  const leadLine = (seed: string, bars = 16) => {
    const ctx = new MockCtx(), src = new ProceduralSource('town', seed);
    src.start(asCtx(ctx), ctx.createGain() as unknown as AudioNode, 0);
    const bar = barSeconds(STYLES.town);
    src.schedule(0, bar * bars);
    const leadOsc = ctx.nodes.filter(n => n.kind === 'oscillator')[ctx.nodes.filter(n => n.kind === 'oscillator').length - 2]!; // lead1 is the last but one
    const notes = ctx.opsOn(leadOsc, 'frequency').filter(o => o.op === 'set');
    const phrases: string[] = [];
    for (let p = 0; p < bars / 4; p++) phrases.push(notes.filter(n => n.at >= p * 4 * bar && n.at < (p + 1) * 4 * bar).map(n => `${(n.at - p * 4 * bar).toFixed(2)}:${n.value.toFixed(0)}`).join(' '));
    return phrases;
  };
  it('is seeded (same seed, same music) and its phrases vary', () => {
    expect(leadLine('s1')).toEqual(leadLine('s1'));
    expect(leadLine('s1')).not.toEqual(leadLine('s2'));
    expect(new Set(leadLine('s1')).size).toBeGreaterThan(1); // not one loop repeated
  });
  it('uses a handful of oscillators per rig, and no new nodes per bar', () => {
    for (const state of MUSIC_STATES) {
      const ctx = new MockCtx(), src = new ProceduralSource(state, 'x');
      src.start(asCtx(ctx), ctx.createGain() as unknown as AudioNode, 0);
      const nodes = ctx.nodes.length, oscs = ctx.nodes.filter(n => n.kind === 'oscillator' || n.kind === 'buffer').length;
      expect(oscs).toBeLessThanOrEqual(9);
      src.schedule(0, 30);
      expect(ctx.nodes.length).toBe(nodes);
      expect(src.notes).toBeGreaterThan(0);
    }
  });
  it('adds layers with intensity, on the next bar line', () => {
    const hatsIn = (intensity: number, change?: number) => {
      const ctx = new MockCtx(), src = new ProceduralSource('dungeons', 'x');
      src.start(asCtx(ctx), ctx.createGain() as unknown as AudioNode, 0);
      src.setIntensity(intensity);
      const bar = barSeconds(STYLES.dungeons);
      src.schedule(0, bar * 0.5);
      if (change !== undefined) src.setIntensity(change);
      src.schedule(bar * 0.5, bar * 2);
      const kick = ctx.nodes.filter(n => n.kind === 'oscillator').at(-1)!; // the kick is the last oscillator
      return ctx.opsOn(kick, 'frequency').filter(o => o.op === 'set').map(o => o.at / bar);
    };
    expect(hatsIn(0)).toEqual([]); // the kick joins Dungeons above 0.75
    const later = hatsIn(0, 1);
    expect(later.length).toBeGreaterThan(0);
    expect(Math.min(...later)).toBeCloseTo(1, 5); // not mid-bar: from the next bar line
  });
});

describe('doc 77 director: crossfades on bar lines', () => {
  let ctx: MockCtx, d: MusicDirector;
  beforeEach(() => { vi.useFakeTimers(); ctx = new MockCtx(); d = new MusicDirector(asCtx(ctx), { seed: 't' }); });
  afterEach(() => { d.pause(); vi.useRealTimers(); });

  it('fades the first state in, then crossfades to the next on the outgoing bar line', async () => {
    d.setState('dungeons'); await flush();
    expect(d.state).toBe('dungeons');
    const first = d.sources[0]!;
    expect(first.startAt).toBeCloseTo(0.05);
    for (let i = 0; i < 37; i++) { ctx.currentTime += 0.09; vi.advanceTimersByTime(90); } // ~3.33 s, mid-bar
    const now = ctx.currentTime;
    d.setState('raid', 0.5); await flush();
    const [out, inc] = d.sources;
    const bar = barSeconds(STYLES.dungeons);
    const at = inc!.startAt;
    expect(at).toBeGreaterThanOrEqual(now + BAR_MARGIN_S - 1e-9);
    expect(((at - out!.startAt) / bar) % 1).toBeCloseTo(0, 6); // on a bar line of the outgoing state
    expect(at - (now + BAR_MARGIN_S)).toBeLessThan(bar);
    // The gains: the outgoing holds 1 at the bar line and ramps to 0; the incoming ramps 0 -> 1 over the same span.
    const gains = ctx.nodes.filter(n => n.kind === 'gain' && n.outs.includes(d.duckGain as unknown as Node));
    const [gOut, gIn] = gains.slice(-2);
    const fade = Math.min(FADE_MAX_S, Math.max(FADE_MIN_S, bar));
    expect(ctx.opsOn(gOut!)).toEqual(expect.arrayContaining([{ node: gOut!.id, field: 'gain', op: 'set', value: 1, at }, { node: gOut!.id, field: 'gain', op: 'linear', value: 0, at: at + fade }]));
    expect(ctx.opsOn(gIn!)).toEqual(expect.arrayContaining([{ node: gIn!.id, field: 'gain', op: 'set', value: 0, at }, { node: gIn!.id, field: 'gain', op: 'linear', value: 1, at: at + fade }]));
    // No cut: the outgoing rig's oscillators stop only after the fade.
    const stops = ctx.nodes.filter(n => n.kind === 'oscillator' && n.end !== undefined).map(n => n.end!);
    expect(Math.min(...stops)).toBeGreaterThanOrEqual(at + fade);
    // Once the fade is over, the outgoing source is released.
    for (let i = 0; i < 80; i++) { ctx.currentTime += 0.09; vi.advanceTimersByTime(90); }
    expect(d.sources.map(s => s.state)).toEqual(['raid']);
    expect(gOut!.connected).toBe(false);
  });

  it('the same state only takes the new intensity; a second change before the bar line replaces the first there', async () => {
    d.setState('raid', 0.3); await flush();
    d.setState('raid', 0.9); await flush();
    expect(d.sources).toHaveLength(1);
    ctx.currentTime = 1;
    d.setState('boss', 1); await flush();
    const at = d.sources[1]!.startAt;
    d.setState('event'); await flush();
    expect(d.sources.map(s => s.state)).toEqual(['raid', 'event']);
    expect(d.sources[1]!.startAt).toBe(at);
  });

  it('ducks the bed and plays a stinger after the moment\'s own cue, once', async () => {
    d.setState('town'); await flush();
    ctx.currentTime = 2;
    const end = d.stinger('victory');
    expect(end).toBeGreaterThan(2.5);
    expect(ctx.opsOn(d.duckGain as unknown as Node).some(o => o.op === 'target' && o.value < 0.5)).toBe(true);
    expect(d.stinger('victory')).toBeNull(); // no double
  });
});

describe('doc 77 Settings › Music', () => {
  const store = (v: unknown) => ({ getItem: (k: string) => (k === SETTINGS_KEY ? JSON.stringify(v) : null) });
  it('defaults to on at a low volume, and an old save without the keys gets the defaults', () => {
    expect(readSettings(undefined)).toMatchObject({ music: true, musicVolume: MUSIC_DEFAULT_VOLUME });
    expect(readSettings(store({ sound: false, haptics: true, speed: 2, autopilot: 'off' }))).toMatchObject({ sound: false, speed: 2, music: true, musicVolume: MUSIC_DEFAULT_VOLUME });
    expect(MUSIC_DEFAULT_VOLUME).toBeLessThanOrEqual(0.4);
    expect(musicGain(MUSIC_DEFAULT_VOLUME)).toBeLessThan(0.3);
  });
  it('keeps saved choices and repairs bad values', () => {
    expect(readSettings(store({ music: false, musicVolume: 0.8 }))).toMatchObject({ music: false, musicVolume: 0.8 });
    expect(readSettings(store({ music: 'yes', musicVolume: 7 }))).toMatchObject({ music: true, musicVolume: 1 });
    expect(readSettings(store({ musicVolume: 'loud' })).musicVolume).toBe(MUSIC_DEFAULT_VOLUME);
    expect(readSettings(store({ musicVolume: -1 })).musicVolume).toBe(0);
  });
});

describe('doc 77 music control: gestures, hidden tabs, the Sound master, priority', () => {
  let ctx: MockCtx, made: number, loads: number;
  beforeEach(() => {
    vi.useFakeTimers();
    musicTesting.reset();
    ctx = new MockCtx(); made = 0; loads = 0;
    musicTesting.configure({ seed: 'test', context: () => { made++; return asCtx(ctx); }, load: () => { loads++; return import('../src/v04/ui/music/director'); } });
  });
  afterEach(() => { musicTesting.reset(); vi.useRealTimers(); });

  it('makes no audio before the first gesture', async () => {
    setMusicSettings({ sound: true, music: true, volume: 0.35 });
    const h = claimMusic('town');
    musicStinger('victory');
    await flush();
    expect(made).toBe(0); expect(loads).toBe(0); expect(ctx.nodes).toHaveLength(1); // only the destination
    expect(musicAudible()).toBe(false);
    // An untrusted (scripted) event is not a gesture.
    window.dispatchEvent(new Event('pointerdown'));
    await flush();
    expect(loads).toBe(0);
    musicTesting.gesture();
    await musicTesting.loading(); await flush();
    expect(loads).toBe(1);
    expect(musicTesting.director()?.state).toBe('town');
    h.release();
  });

  it('pauses when the tab is hidden (nothing scheduled) and resumes cleanly', async () => {
    claimMusic('dungeons');
    musicTesting.gesture(); await musicTesting.loading(); await flush();
    const d = musicTesting.director()!;
    expect(d.running).toBe(true);
    musicTesting.setHidden(true);
    expect(d.isPaused).toBe(true); expect(d.running).toBe(false);
    vi.advanceTimersByTime(1000); // the release timer
    expect(vi.getTimerCount()).toBe(0); // no scheduler timer while hidden
    const opsWhileHidden = ctx.ops.length;
    ctx.currentTime += 30; vi.advanceTimersByTime(30_000);
    expect(ctx.ops.length).toBe(opsWhileHidden);
    musicTesting.setHidden(false); await flush();
    expect(d.isPaused).toBe(false); expect(d.running).toBe(true);
    expect(d.state).toBe('dungeons');
    expect(d.sources).toHaveLength(1);
    expect(d.sources[0]!.startAt).toBeGreaterThanOrEqual(ctx.currentTime); // a fresh start, faded in
  });

  it('follows the Sound master and the Music switch', async () => {
    claimMusic('town');
    musicTesting.gesture(); await musicTesting.loading(); await flush();
    const d = musicTesting.director()!;
    setMusicSettings({ sound: false, music: true, volume: 0.5 });
    expect(d.isPaused).toBe(true);
    setMusicSettings({ sound: true, music: false, volume: 0.5 });
    expect(d.isPaused).toBe(true);
    setMusicSettings({ sound: true, music: true, volume: 0 });
    expect(d.isPaused).toBe(true);
    setMusicSettings({ sound: true, music: true, volume: 0.5 }); await flush();
    expect(d.isPaused).toBe(false);
    expect(ctx.opsOn(d.volume as unknown as Node).at(-1)).toMatchObject({ op: 'target', value: musicGain(0.5) });
  });

  it('plays the highest claim: boss > raid > event > menu > the room', () => {
    const room = claimMusic('town');
    const menu = claimMusic('menu');
    expect(wantedMusic()?.state).toBe('menu');
    const raid = claimMusic('raid', 0.4);
    expect(wantedMusic()).toEqual({ state: 'raid', intensity: 0.4 });
    raid.update('boss', 1);
    expect(wantedMusic()?.state).toBe('boss');
    raid.release(); menu.release();
    expect(wantedMusic()?.state).toBe('town');
    room.update('dungeons');
    expect(wantedMusic()?.state).toBe('dungeons');
    room.release();
    expect(wantedMusic()).toBeNull();
  });

  it('lets a recorded loop replace one state without touching callers', async () => {
    const started: number[] = [];
    const file: MusicSource = { id: 'file:raid.ogg', barSeconds: 2.4, prepare: async () => {}, start: (_c, _o, at) => { started.push(at); }, schedule: () => {}, stop: () => {} };
    registerMusicSource('raid', () => file);
    claimMusic('raid');
    musicTesting.gesture(); await musicTesting.loading(); await flush();
    expect(musicTesting.director()?.sources[0]?.id).toBe('file:raid.ogg');
    expect(started).toHaveLength(1);
  });
});

describe('doc 77 routes', () => {
  it('maps every room, and the raid climbs toward the boss', () => {
    expect(ROOM_MUSIC).toMatchObject({ town: 'town', hq: 'town', dungeons: 'dungeons', crew: 'town' }); // doc 76 MU-01: Crew shares the theme
    const gates = [5, 10, 15];
    const at = (turn: number, gatesDone = 0, stage = 'roll') => raidMusic({ stage: stage as never, context: null, gatesDone, turn }, gates).intensity;
    expect(at(0)).toBeCloseTo(0.3);
    expect(at(4)).toBeGreaterThan(at(1));
    expect(at(6, 1)).toBeGreaterThan(at(4));
    expect(at(6, 1, 'fork')).toBeGreaterThan(at(6, 1));
    expect(at(14, 2)).toBeLessThanOrEqual(1);
    expect(raidMusic({ stage: 'battle', context: { kind: 'boss', gate: 'final' }, gatesDone: 2, turn: 15 }, gates)).toEqual({ state: 'boss', intensity: 1 });
    expect(raidMusic({ stage: 'battle', context: { kind: 'room', tile: 3 }, gatesDone: 0, turn: 1 }).state).toBe('raid');
  });
});
