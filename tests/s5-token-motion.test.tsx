// S5 (S2's item 5): the party token's motion curves for the raid board.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FIGHT_BEAT_MS, HOP_MS, LAP_MS, LandingDust, fightBeatMs, hopMs, tokenFrame } from '../src/v04/ui/board/tokenMotion';

describe('tokenMotion', () => {
  it('times: 1× and 2× only (a 4× request reads as 2×)', () => {
    expect(hopMs('hop', 1)).toBe(HOP_MS); expect(hopMs('hop', 2)).toBe(Math.round(HOP_MS / 2)); expect(hopMs('hop', 4)).toBe(hopMs('hop', 2));
    expect(hopMs('lap', 1)).toBe(LAP_MS); expect(fightBeatMs(1)).toBe(FIGHT_BEAT_MS); expect(fightBeatMs(4)).toBe(Math.round(FIGHT_BEAT_MS / 2));
  });
  it('a hop starts and ends on the floor at full size, arcs in the middle, and squashes as it lands', () => {
    const start = tokenFrame('hop', 0), end = tokenFrame('hop', 1), mid = tokenFrame('hop', 0.56), land = tokenFrame('hop', 0.91);
    for (const f of [start, end]) { expect(f.lift).toBeCloseTo(0, 5); expect(f.sx).toBeCloseTo(1, 5); expect(f.sy).toBeCloseTo(1, 5); expect(f.opacity).toBe(1); }
    expect(mid.lift).toBeGreaterThan(30);
    expect(land.sy).toBeLessThan(1); expect(land.sx).toBeGreaterThan(1);
    expect(end.along).toBe(1); expect(start.along).toBe(0);
  });
  it('a lap sinks out, jumps while unseen, then drops in from above and lands', () => {
    const sink = tokenFrame('lap', 0.3), gone = tokenFrame('lap', 0.5), fall = tokenFrame('lap', 0.6), end = tokenFrame('lap', 1);
    expect(sink.dy).toBeGreaterThan(0); expect(sink.sy).toBeLessThan(1); expect(sink.opacity).toBeLessThan(1); expect(sink.along).toBe(0);
    expect(gone.opacity).toBe(0); expect(gone.along).toBe(1);
    expect(fall.lift).toBeGreaterThan(40);
    expect(end.lift).toBeCloseTo(0, 5); expect(end.opacity).toBe(1); expect(end.sy).toBeCloseTo(1, 5);
  });
  it('the dust puff is decorative paper flecks', () => {
    const html = renderToStaticMarkup(<LandingDust />);
    expect(html).toContain('aria-hidden="true"');
    expect(html.match(/<i /g)).toHaveLength(6);
  });
});
