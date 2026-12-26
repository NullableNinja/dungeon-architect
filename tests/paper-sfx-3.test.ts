// @vitest-environment node
/**
 * Doc 72 §11 / E7: sound pack 3. Each cue is synthesised once per context (cached), then plays as one buffer source;
 * levels sit with the other packs; the peg's three pitches; volume 0 makes nothing; sound.ts routes and gates it.
 */
import { describe, expect, it } from 'vitest';
import { PAPER_SFX3_IDS, SFX3_LENGTH, SFX3_MIN_GAP_MS, isPaperSfx3, playPaperSfx3, sfx3Buffer, warmPaperSfx3 } from '../src/v04/audio/paperSfx3';
import { asCtx, MockCtx } from './music-mock';

describe('sound pack 3', () => {
  it('synthesises each cue once per context, then each play is one source node', () => {
    const ctx = new MockCtx(); ctx.sampleRate = 22050;
    const out = ctx.createGain() as unknown as AudioNode;
    for (const id of PAPER_SFX3_IDS) {
      const before = ctx.buffers.length;
      expect(playPaperSfx3(asCtx(ctx), out, id)).toBe(SFX3_LENGTH[id]);
      expect(ctx.buffers.length).toBe(before + 1);
      const nodes = ctx.nodes.length;
      for (let i = 0; i < 10; i++) playPaperSfx3(asCtx(ctx), out, id);
      expect(ctx.buffers.length).toBe(before + 1); // cached: no synthesis per tick
      expect(ctx.nodes.length - nodes).toBe(10); // one buffer source per play, no gain at full volume
      expect(ctx.nodes.slice(nodes).every(n => n.kind === 'buffer')).toBe(true);
    }
  });

  it('every cue makes sound at the packs\' level and fits its length', () => {
    const ctx = new MockCtx(); ctx.sampleRate = 22050;
    for (const id of PAPER_SFX3_IDS) {
      sfx3Buffer(asCtx(ctx), id);
      const data = ctx.buffers.at(-1)!;
      expect(data.length).toBe(Math.ceil(SFX3_LENGTH[id] * 22050));
      let peak = 0, sum = 0;
      for (const x of data) { expect(Number.isFinite(x)).toBe(true); peak = Math.max(peak, Math.abs(x)); sum += x * x; }
      expect(peak).toBeGreaterThan(0.03);
      expect(peak).toBeLessThan(0.45);
      expect(Math.sqrt(sum / data.length)).toBeGreaterThan(0.003);
      expect(Math.abs(data.at(-1)!)).toBeLessThan(0.05); // ends quietly: no click at the end
    }
  });

  it('the peg has three pitches; other cues shift by playback rate; volume adds a gain or nothing at 0', () => {
    const ctx = new MockCtx(); ctx.sampleRate = 22050;
    const out = ctx.createGain() as unknown as AudioNode;
    warmPaperSfx3(asCtx(ctx), ['peg_tick']);
    expect(ctx.buffers).toHaveLength(3);
    const [low, mid, high] = ctx.buffers;
    expect(low).not.toEqual(mid); expect(mid).not.toEqual(high);
    playPaperSfx3(asCtx(ctx), out, 'peg_tick', 0, { pitch: -2 });
    playPaperSfx3(asCtx(ctx), out, 'peg_tick', 0, { pitch: 2 });
    expect(ctx.buffers).toHaveLength(3);
    const before = ctx.nodes.length;
    playPaperSfx3(asCtx(ctx), out, 'party_horn', 0, { pitch: 12, volume: 0.5 });
    expect(ctx.nodes.slice(before).map(n => n.kind)).toEqual(['buffer', 'gain']);
    expect(ctx.nodes.at(-2)!.playbackRate.value).toBeCloseTo(2);
    const n = ctx.nodes.length;
    playPaperSfx3(asCtx(ctx), out, 'party_horn', 0, { volume: 0 });
    expect(ctx.nodes.length).toBe(n);
  });

  it('is the same sound every fill (seeded) and has a gap for every cue', () => {
    const a = new MockCtx(), b = new MockCtx();
    for (const id of PAPER_SFX3_IDS) { sfx3Buffer(asCtx(a), id); sfx3Buffer(asCtx(b), id); }
    expect(a.buffers).toEqual(b.buffers);
    for (const id of PAPER_SFX3_IDS) { expect(isPaperSfx3(id)).toBe(true); expect(SFX3_MIN_GAP_MS[id]).toBeGreaterThan(0); }
    expect(isPaperSfx3('jackpot')).toBe(false);
  });
});

describe('sound.ts routes pack 3', () => {
  it('play() hears pack 3 cues and applies their repeat gap', async () => {
    const { onSfx, play, setSoundEnabled } = await import('../src/v04/ui/sound');
    setSoundEnabled(true);
    const heard: string[] = [];
    const off = onSfx(s => heard.push(s));
    play('season_fanfare'); play('season_fanfare'); // the second is inside the 2 s gap
    play('peg_tick');
    expect(heard).toEqual(['season_fanfare', 'peg_tick']);
    off();
  });
});
