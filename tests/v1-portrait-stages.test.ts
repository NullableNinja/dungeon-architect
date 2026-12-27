// S5 (with the lead's PS1 wiring, claude/v1-ps1-wire 4a13a056): one implementation of the Competitor Analysis rooms'
// stage maths. A room draws its stage `cover`, bottom-centred, in a 585 px room (coverLen), so the sign sits on the plate
// and the actors stand on a portrait panel's floor row at any scene height; the divider post is gone for every room.
// @ts-ignore -- Node built-ins for reading the stylesheet
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROOM_W, coverLen, floorStyle, roomUrl, signStyle } from '../src/v04/ui/siteVisit/visitArt';

const panel = { w: 1170, h: 1560, floorY: 1370 };

describe('portrait stage maths', () => {
  it('a portrait walk room carries its panel size and the plate centre; the CEO office has no plate', () => {
    const r = roomUrl(0, 1);
    expect(r.portrait).toBeDefined();
    expect(r.stage).toEqual({ w: r.portrait!.w, h: r.portrait!.h });
    const pl = r.portrait!.plate!;
    expect(r.plate).toEqual({ x: pl.x + pl.w / 2, y: pl.y + pl.h / 2 });
    const ceo = Array.from({ length: 16 }, (_, i) => roomUrl(i, 2)).find(x => x.sign === 'Corner Office')!;
    expect(ceo.portrait).toBeDefined();
    expect(ceo.plate).toBeUndefined();
  });
  it('lengths follow cover: d × 585 / w px while the width governs, d / h of the height after (min for negatives)', () => {
    const k = ROOM_W / 1170;
    expect(coverLen(190, panel, '%')).toBe(`max(${(190 * k).toFixed(1)}px, ${((190 / 1560) * 100).toFixed(2)}%)`);
    expect(coverLen(-100, panel, 'cqh')).toBe(`min(${(-100 * k).toFixed(1)}px, ${((-100 / 1560) * 100).toFixed(2)}cqh)`);
  });
  it('the sign hangs on the plate centre in the panel\'s pixels', () => {
    const k = ROOM_W / 1170;
    const s = signStyle({ x: 585, y: 225 }, panel);
    expect(s['--sv-sign-left']).toBe('calc(50% + max(0.0px, 0.00cqh))');
    expect(s['--sv-sign-top']).toBe(`max(30px, calc(100% - max(${((1560 - 225) * k).toFixed(1)}px, ${((1335 / 1560) * 100).toFixed(2)}cqh)))`);
  });
  it('feet stand on the manifest floor row (floor_y), less the sprite\'s 6 px foot margin; landscape rooms keep 44 px', () => {
    const k = ROOM_W / 1170;
    expect(floorStyle({ portrait: panel })!['--sv-floor']).toBe(`calc(max(${(190 * k).toFixed(1)}px, ${((190 / 1560) * 100).toFixed(2)}%) - 6px)`);
    expect(floorStyle({})).toBeUndefined(); // a landscape room (no portrait panel) keeps 44 px; since PS5 every premises has panels (A1)
  });
  it('the divider post is gone for every room; actors read the floor variable', () => {
    const css = readFileSync('src/v04/ui/siteVisit/siteVisit.css', 'utf8');
    expect(css).not.toMatch(/\.sv-room(\[[^\]]*\])?::after/);
    expect(css).toMatch(/\.sv-actor \{ position: absolute; bottom: var\(--sv-floor, 44px\)/);
    expect(css).toMatch(/\.sv-actor\.sv-back \{ bottom: calc\(var\(--sv-floor, 44px\) \+ 52px\)/);
  });
});
