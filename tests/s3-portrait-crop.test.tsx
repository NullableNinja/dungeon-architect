// The lead's audit (A13 / C-01, 2026-12-28): crew portraits in Your crew, the Personnel file and the Merge trio showed an
// empty grey tile with a sliver of sprite: a fixed strip crop (300% 180% at 12.5% 6%) framed the empty top of the cell
// once A1's true-scale art painted small creatures low in it. portraitCrop follows each look's art box (fitCrop.json).
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import fitCrop from '../src/v04/engine/fitCrop.json';
import { newCompany } from '../src/v04/engine/company';
import { CARD_ASPECT, portraitCrop } from '../src/v04/ui/crew/MonsterTile';

type Box = readonly [number, number, number, number];
const CROPS = (fitCrop as unknown as { monsters: Record<string, Box> }).monsters;

/** The idle-cell region a style shows, in cell units [left, top, right, bottom], for a box of height/width `aspect`. */
function shown(style: Record<string, unknown>, aspect: number): Box {
  const [sx, sy] = String(style.backgroundSize).split(' ').map(parseFloat) as [number, number];
  const [px, py] = String(style.backgroundPosition).split(' ').map(parseFloat) as [number, number];
  const cellW = sx / 200, cellH = (sy / 100) * aspect; // in box widths
  const offX = ((100 - sx) / 100) * (px / 100), offY = ((100 - sy) / 100) * aspect * (py / 100);
  return [-offX / cellW, -offY / cellH, (1 - offX) / cellW, (aspect - offY) / cellH];
}
const art = (look: string): Box => CROPS[look]!;

describe('portraitCrop (A13 / C-01)', () => {
  const looks = Object.keys(CROPS);
  for (const aspect of [CARD_ASPECT, 1]) {
    it(`aspect ${aspect.toFixed(2)}: every look's head is in frame, and art fills most of the frame's height`, () => {
      for (const look of looks) {
        const [l, t, r, b] = art(look), [vl, vt, vr, vb] = shown(portraitCrop(look, aspect) as Record<string, unknown>, aspect);
        expect(vt, look).toBeLessThanOrEqual(t + 1e-6); // the top of the figure is visible
        expect(vt, look).toBeGreaterThan(t - 0.25 * (vb - vt)); // and not under a sky of empty cell
        const seen = Math.min(b, vb) - Math.max(t, vt);
        expect(seen / (vb - vt), look).toBeGreaterThan(0.5); // the figure fills most of the height (a wide slime in a square: half)
        expect(Math.min(r, vr) - Math.max(l, vl), look).toBeGreaterThan(0.85 * (r - l)); // and keeps its width
        expect(vl, look).toBeLessThan((l + r) / 2); expect(vr, look).toBeGreaterThan((l + r) / 2); // centred
      }
    });
  }
  it('a small creature low in its cell (slime_intern_b_08) shows whole, not the empty top', () => {
    const [, t, , b] = art('slime_intern_b_08'), [, vt, , vb] = shown(portraitCrop('slime_intern_b_08', CARD_ASPECT) as Record<string, unknown>, CARD_ASPECT);
    expect(vt).toBeGreaterThan(0.6);
    expect(vb).toBeGreaterThanOrEqual(b);
    expect(vt).toBeLessThanOrEqual(t);
  });
  it('the old fixed crop is gone from the starters\' cards; the mask vars match the background', () => {
    const c = newCompany('s3-portrait');
    const m = c.monsters[0]!;
    const style = portraitCrop(m.look, CARD_ASPECT) as Record<string, string>;
    expect(style['--strip-size']).toBe(style.backgroundSize);
    expect(`${style['--strip-x']} ${style['--strip-y']}`).toBe(style.backgroundPosition);
    expect(style.backgroundSize).not.toBe('300% 180%');
    expect(renderToStaticMarkup(<span style={style} />)).not.toContain('12.5% 6%');
  });
});
