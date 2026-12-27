// A1 (2026-12-27): true-scale looks fill a fit-to-box card (ui/art05.tsx fitStripStyle, engine/fitCrop.json).
import { describe, expect, it } from 'vitest';
import fitCrop from '../src/v04/engine/fitCrop.json';
import { fitStripStyle } from '../src/v04/ui/art05';

type Group = 'characters' | 'monsters';
const CROPS = fitCrop as unknown as Record<Group, Record<string, [number, number, number, number]>>;
const pct = (s: string) => Number(s.replace('%', '')) / 100;

/** Where the art box lands in the card (fractions of the card) under the style's background size and position. */
function placed(group: Group, look: string, pose: 'idle' | 'action') {
  const st = fitStripStyle(group, look, pose)!;
  const [w, h] = String(st.backgroundSize).split(' ').map(pct) as [number, number];
  const [px, py] = String(st.backgroundPosition).split(' ').map(pct) as [number, number];
  const left = px * (1 - w), top = py * (1 - h), z = h, cell = pose === 'action' ? z : 0;
  const [l, t, r, b] = CROPS[group][look]!;
  return { l: left + cell + l * z, r: left + cell + r * z, t: top + t * z, b: top + b * z };
}

describe('fit-to-box crop of true-scale looks', () => {
  it('only looks with a true-scale cell get a crop; others draw the whole cell as before', () => {
    expect(fitStripStyle('monsters', 'not_a_look', 'idle')).toBeUndefined();
    expect(fitStripStyle('monsters', null, 'idle')).toBeUndefined();
    expect(Object.keys(CROPS.monsters).length + Object.keys(CROPS.characters).length).toBeGreaterThan(0);
  });
  it('every crop puts the art in the card: feet 12% above the bottom, centred, inside the edges, in both poses', () => {
    for (const group of ['characters', 'monsters'] as const) for (const look of Object.keys(CROPS[group])) {
      if (!fitStripStyle(group, look, 'idle')) continue; // already fills the box (a huge look)
      for (const pose of ['idle', 'action'] as const) {
        const p = placed(group, look, pose);
        expect(p.b, `${look} ${pose} feet`).toBeCloseTo(0.88, 3);
        expect((p.l + p.r) / 2, `${look} ${pose} centre`).toBeCloseTo(0.5, 3);
        expect(p.l, look).toBeGreaterThanOrEqual(0.039); expect(p.r, look).toBeLessThanOrEqual(0.961);
        expect(p.b - p.t, look).toBeLessThanOrEqual(0.7401);
      }
    }
  });
  it('a tiny look (the slime intern) is zoomed in, and the hit flash mask follows the same box', () => {
    const st = fitStripStyle('monsters', 'slime_intern_a_01', 'idle')!;
    expect(pct(String(st.backgroundSize).split(' ')[1]!)).toBeGreaterThan(1.5);
    expect((st as Record<string, unknown>)['--strip-size']).toBe(st.backgroundSize);
  });
});
