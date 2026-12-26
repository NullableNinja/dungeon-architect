// @vitest-environment jsdom
/**
 * v1.0 E7 (doc 78): the music API the feature streams call. Routes outrank the room they sit in, cues play their sfx
 * plan and their stinger once per key, a newer stinger cuts an older one, the new states (Bestiary, Endless) and all
 * the stingers build within the node budget, and the hidden-tab fade is doc 76's 400 ms.
 */
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { claimMusic, CUE_IDS, cue, endlessMusic, MUSIC_ROUTES, musicTesting, onCue, raidMusic, useCue, useMusicRoute, wantedMusic } from '../src/v04/ui/music';
import { CUES, cueTesting } from '../src/v04/ui/music/cues';
import { MusicDirector, PAUSE_FADE_S, STINGER_DUCK } from '../src/v04/ui/music/director';
import { ProceduralSource } from '../src/v04/ui/music/procedural';
import { STINGERS, playStinger } from '../src/v04/ui/music/stingers';
import { MUSIC_STATES, STINGER_IDS } from '../src/v04/ui/music/types';
import { onSfx, setSoundEnabled } from '../src/v04/ui/sound';
import { asCtx, flush, MockCtx, type MockNode } from './music-mock';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(el: ReturnType<typeof createElement>) {
  const div = document.createElement('div'); document.body.appendChild(div);
  const root = createRoot(div);
  act(() => root.render(el));
  return { rerender: (next: ReturnType<typeof createElement>) => act(() => root.render(next)), unmount: () => act(() => root.unmount()) };
}

describe('E7 routes', () => {
  beforeEach(() => musicTesting.reset());
  afterEach(() => musicTesting.reset());

  it('a feature route outranks the room it sits in, even when the room re-claims after it', () => {
    const room = claimMusic('town');
    function Street() { useMusicRoute('town.street'); return null; }
    const m = mount(createElement(Street));
    expect(wantedMusic()).toEqual({ state: 'town', intensity: 0.5 });
    room.update('dungeons'); // the room claim moves (newer order) but the route still wins on priority
    expect(wantedMusic()).toEqual({ state: 'town', intensity: 0.5 });
    m.unmount();
    expect(wantedMusic()?.state).toBe('dungeons');
    room.release();
  });

  it('routes pick their states; a raid, the Endless run and its boss floors outrank the Bestiary and menus', () => {
    function Route({ r, i }: { r: Parameters<typeof useMusicRoute>[0]; i?: number }) { useMusicRoute(r, i); return null; }
    const best = mount(createElement(Route, { r: 'bestiary' }));
    expect(wantedMusic()?.state).toBe('bestiary');
    const run = mount(createElement(Route, { r: 'endless.run', i: endlessMusic(12).intensity }));
    expect(wantedMusic()).toEqual({ state: 'endless', intensity: endlessMusic(12).intensity });
    run.rerender(createElement(Route, { r: endlessMusic(25, 'nemesis').route, i: 1 }));
    expect(wantedMusic()).toEqual({ state: 'boss', intensity: 1 });
    run.unmount(); best.unmount();
    expect(wantedMusic()).toBeNull();
    for (const r of Object.values(MUSIC_ROUTES)) expect(MUSIC_STATES).toContain(r.state);
  });

  it('Endless climbs with the floor; the raid keeps the boss state for the final boss (doc 76 MU-03)', () => {
    expect(endlessMusic(1).intensity).toBeCloseTo(0.35);
    expect(endlessMusic(20).intensity).toBeGreaterThan(endlessMusic(5).intensity);
    expect(endlessMusic(500).intensity).toBeLessThanOrEqual(0.9);
    expect(endlessMusic(NaN)).toEqual(endlessMusic(1));
    expect(endlessMusic(10, 'raider')).toEqual({ route: 'endless.boss', intensity: 0.9 });
    expect(raidMusic({ stage: 'battle', context: { kind: 'boss', gate: 'mini' }, gatesDone: 0, turn: 5 })).toEqual({ state: 'raid', intensity: 0.85 });
    expect(raidMusic({ stage: 'battle', context: { kind: 'boss', gate: 'final' }, gatesDone: 2, turn: 15 })).toEqual({ state: 'boss', intensity: 1 });
  });
});

describe('E7 cues', () => {
  let ctx: MockCtx, minute = 0;
  beforeEach(async () => {
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 60_000 * (++minute)); // clear the sfx repeat gaps between tests
    musicTesting.reset(); cueTesting.reset(); setSoundEnabled(true);
    ctx = new MockCtx();
    musicTesting.configure({ seed: 'cue', context: () => asCtx(ctx), load: () => import('../src/v04/ui/music/director') });
  });
  afterEach(() => { musicTesting.reset(); cueTesting.reset(); vi.useRealTimers(); });

  it('a cue plays its sfx plan in order and its stinger after it', async () => {
    claimMusic('town');
    musicTesting.gesture(); await musicTesting.loading(); await flush();
    const d = musicTesting.director()!;
    const spy = vi.spyOn(d, 'stinger');
    const heard: string[] = [];
    const off = onSfx(s => heard.push(s));
    cue('page_complete');
    expect(heard).toEqual(['page_turn']);
    vi.advanceTimersByTime(260);
    expect(heard).toEqual(['page_turn', 'seal_crack']);
    expect(spy).toHaveBeenCalledWith('page_complete');
    off();
  });

  it('musicOnly skips the sfx; sfxOnly skips the stinger; a sound-only cue has no stinger', async () => {
    claimMusic('town');
    musicTesting.gesture(); await musicTesting.loading(); await flush();
    const spy = vi.spyOn(musicTesting.director()!, 'stinger');
    const heard: string[] = [];
    const off = onSfx(s => heard.push(s));
    cue('jackpot', { musicOnly: true });
    expect(heard).toEqual([]); expect(spy).toHaveBeenCalledTimes(1);
    cue('bullseye', { sfxOnly: true });
    expect(heard).toEqual(['bullseye']); expect(spy).toHaveBeenCalledTimes(1);
    cue('event_tile');
    expect(heard).toEqual(['bullseye', 'star_pop']); expect(spy).toHaveBeenCalledTimes(1);
    off();
  });

  it('useCue fires once per key, and cancels its later sfx on unmount', () => {
    const fired: string[] = [];
    const off = onCue(id => fired.push(id));
    const heard: string[] = [];
    const offSfx = onSfx(s => heard.push(s));
    function Moment({ k }: { k: string }) { useCue(k, 'records_complete'); return null; }
    const m = mount(createElement(Moment, { k: 'page:a' }));
    m.rerender(createElement(Moment, { k: 'page:a' }));
    expect(fired).toEqual(['records_complete']);
    m.unmount(); // before the seal and the stamp
    vi.advanceTimersByTime(1000);
    expect(heard).toEqual(['page_turn']);
    const again = mount(createElement(Moment, { k: 'page:a' })); // the same key later in the session: not again
    expect(fired).toHaveLength(1);
    again.rerender(createElement(Moment, { k: 'page:b' }));
    expect(fired).toHaveLength(2);
    again.unmount(); off(); offSfx();
  });

  it('every cue is defined, and its stinger (if any) is a known one', () => {
    for (const id of CUE_IDS) {
      const def = CUES[id];
      expect(def.sfx?.length || def.sting).toBeTruthy();
      if (def.sting) expect(STINGER_IDS).toContain(def.sting);
      // The stinger waits for the sfx to start sounding before it comes in
      if (def.sting && def.sfx) expect(STINGERS[def.sting].delay * 1000).toBeGreaterThan(Math.max(...def.sfx.map(([at]) => at)));
    }
  });
});

describe('E7 stingers and states', () => {
  it('every stinger builds one small rig, schedules notes and ends when it says', () => {
    for (const id of STINGER_IDS) {
      const ctx = new MockCtx();
      const s = playStinger(asCtx(ctx), ctx.createGain() as unknown as AudioNode, id, 1);
      expect(s.end).toBeCloseTo(1 + STINGERS[id].length);
      expect(ctx.nodes.filter(n => n.kind === 'oscillator').length).toBeLessThanOrEqual(8);
      expect(ctx.ops.some(o => o.field === 'frequency' && o.at >= 1)).toBe(true);
      expect(Math.max(...ctx.nodes.filter(n => n.kind === 'oscillator').map(n => n.end ?? 0))).toBeLessThanOrEqual(1 + STINGERS[id].length + 0.5);
    }
  });

  it('a newer stinger cuts the older one; the bed ducks about 12 dB for its length plus 0.3 s', async () => {
    vi.useFakeTimers();
    const ctx = new MockCtx(), d = new MusicDirector(asCtx(ctx), { seed: 's' });
    d.setState('town'); await flush();
    ctx.currentTime = 2;
    const before = ctx.nodes.length;
    d.stinger('season_finale');
    const firstOscs = ctx.nodes.slice(before).filter(n => n.kind === 'oscillator');
    expect(firstOscs.length).toBeGreaterThan(0);
    ctx.currentTime = 3;
    d.stinger('jackpot');
    const cut = 3 + STINGERS.jackpot.delay;
    expect(Math.max(...firstOscs.map(n => n.end!))).toBeLessThanOrEqual(cut + 0.5); // stopped near the newer one's entry
    const duck = ctx.opsOn(d.duckGain as unknown as MockNode).filter(o => o.op === 'target');
    expect(duck.some(o => o.value === STINGER_DUCK)).toBe(true);
    expect(duck.at(-1)).toMatchObject({ value: 1, at: 3 + STINGERS.jackpot.delay + STINGERS.jackpot.length + 0.3 });
    d.pause(); vi.useRealTimers();
  });

  it('hiding fades out over 400 ms (doc 76 §4.8)', async () => {
    vi.useFakeTimers();
    const ctx = new MockCtx(), d = new MusicDirector(asCtx(ctx), { seed: 's' });
    d.setState('bestiary'); await flush();
    ctx.currentTime = 4;
    d.pause();
    const g = ctx.nodes.filter(n => n.kind === 'gain' && n.outs.includes(d.duckGain as unknown as MockNode))[0]!;
    expect(ctx.opsOn(g).at(-1)).toMatchObject({ op: 'linear', value: 0, at: 4 + PAUSE_FADE_S });
    vi.useRealTimers();
  });

  it('the Bestiary and Endless states play within the node budget; the Town street walk adds a step only when walking', () => {
    for (const state of ['bestiary', 'endless'] as const) {
      const ctx = new MockCtx(), src = new ProceduralSource(state, 'x');
      src.start(asCtx(ctx), ctx.createGain() as unknown as AudioNode, 0);
      const n = ctx.nodes.length;
      src.schedule(0, 20);
      expect(ctx.nodes.length).toBe(n);
      expect(src.notes).toBeGreaterThan(5);
    }
    const hats = (intensity: number) => {
      const ctx = new MockCtx(), src = new ProceduralSource('town', 'x');
      src.start(asCtx(ctx), ctx.createGain() as unknown as AudioNode, 0);
      src.setIntensity(intensity);
      src.schedule(0, 20);
      const hatGain = ctx.nodes.filter(nd => nd.kind === 'gain').find(gn => ctx.nodes.some(f => f.kind === 'filter' && f.outs.includes(gn) && ctx.opsOn(f, 'frequency').length === 0 && (f as unknown as { type: string }).type === 'highpass'));
      return hatGain ? ctx.opsOn(hatGain).filter(o => o.op === 'target' && o.value > 0).length : 0;
    };
    expect(hats(0)).toBe(0);
    expect(hats(MUSIC_ROUTES['town.street'].intensity)).toBeGreaterThan(5);
  });
});
