// S5 (S2's item 5): the party token's motion curves for the raid board.
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BRACE_MS, LAP_MS, LandingDust, hopMs, lapStepMs, tokenFrame } from '../src/v04/ui/board/tokenMotion';
import { stepMs } from '../src/v04/ui/dice/RaidDie';
import { LAP_HOLD_MS } from '../src/v04/ui/RaidView';

describe('tokenMotion', () => {
  it('times: 1× and 2× only (a 4× request reads as 2×)', () => {
    expect(hopMs('hop', 4)).toBe(hopMs('hop', 2));
    expect(hopMs('lap', 1)).toBe(LAP_MS); expect(hopMs('brace', 1)).toBe(BRACE_MS); expect(hopMs('brace', 4)).toBe(hopMs('brace', 2));
  });
  it('a roll of 4–6 reads as separate hops: each hop lands inside its tile step; six tiles at 1× take under 3 s', () => {
    for (const speed of [1, 2]) expect(hopMs('hop', speed)).toBeLessThan(stepMs(speed));
    expect(6 * stepMs(1)).toBeLessThan(3000);
    // RaidView holds the step after the lift for the whole lap (its constant mirrors the motion chunk's)
    expect(LAP_HOLD_MS).toBe(LAP_MS); for (const speed of [1, 2, 4]) expect(lapStepMs(speed)).toBe(hopMs('lap', speed));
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
  it('a brace jumps on the spot: no travel, a small lift, back on the floor', () => {
    expect(tokenFrame('brace', 0.6).lift).toBeGreaterThan(8);
    expect(tokenFrame('brace', 0.1).sy).toBeLessThan(1);
    expect(tokenFrame('brace', 1).lift).toBeCloseTo(0, 5);
  });
  it('the dust puff is decorative paper flecks', () => {
    const html = renderToStaticMarkup(<LandingDust />);
    expect(html).toContain('aria-hidden="true"');
    expect(html.match(/<i /g)).toHaveLength(6);
  });
});
