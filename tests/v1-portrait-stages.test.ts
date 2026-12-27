// The lead (2026-12-27, from A1's intake claude/v1-a1 fbffa6a7): Competitor Analysis rooms take a portrait stage
// (stages/portrait/<biome>-<panel>.webp, artLibrary.json portraitStages) when one exists for the biome and panel: the
// sign hangs on the panel's plate, the actors stand on its floor, and the divider post is gone for every room. With no
// portrait panel the room is today's landscape stage.
// @ts-ignore -- Node built-ins for reading the stylesheet
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Pretend the PS1 pilot's files are in the build (they are not processed yet): the portrait group only.
vi.mock('../src/v04/ui/artFiles', async orig => {
  const real = await orig<typeof import('../src/v04/ui/artFiles')>();
  return { v05File: (group: string, id: string) => group === 'stages/portrait' ? (['basement', 'postal'].some(b => id.startsWith(`${b}-`)) ? `/art/portrait/${id}.webp` : undefined) : real.v05File(group, id) };
});
const { ART_LIBRARY } = await import('../src/v04/engine/artLibrary');
const { ROOM_W, coverLen, floorStyle, portraitRoom, roomUrl, secretRoomUrl, signStyle } = await import('../src/v04/ui/siteVisit/visitArt');
const { v05File } = await import('../src/v04/ui/artFiles');

const panel = (plate = true) => ({ w: 1170, h: 1560, floorY: 1090, ...(plate ? { plate: { x: 420, y: 180, w: 330, h: 90 } } : {}) });
const pilot = () => Object.fromEntries(['basement', 'postal'].map(b => [b, { walk_1: panel(), walk_2: panel(), walk_3: panel(), walk_4: panel(), secret: panel(false), ceo: panel(false) }]));
afterEach(() => { delete ART_LIBRARY.portraitStages; });

describe('portrait stages', () => {
  it('fall back to the landscape stage while no portrait panel is processed', () => {
    const rooms = Array.from({ length: 12 }, (_, i) => roomUrl(i, 1));
    expect(rooms.every(r => !r.portrait && !r.stage)).toBe(true);
    expect(rooms.some(r => r.url && !r.url.includes('/portrait/'))).toBe(true);
    expect(floorStyle(rooms[0])).toBeUndefined();
  });
  it('a panel needs both its file and its metadata', () => {
    expect(portraitRoom('basement', 'walk_1')).toBeNull(); // file, no metadata
    ART_LIBRARY.portraitStages = { ...pilot(), crypt: { walk_1: panel() } };
    expect(portraitRoom('basement', 'walk_1')?.url).toBe('/art/portrait/basement-walk_1.webp');
    expect(portraitRoom('crypt', 'walk_1')).toBeNull(); // metadata, no file
  });
  it('a biome with portrait panels draws them: the sign on the plate centre, in the panel\'s own pixels', () => {
    ART_LIBRARY.portraitStages = pilot();
    const rooms = Array.from({ length: 24 }, (_, i) => ({ i, ...roomUrl(i, 1) }));
    const portrait = rooms.filter(r => r.portrait);
    expect(portrait.length).toBeGreaterThan(0);
    for (const r of portrait) {
      expect(['basement', 'postal']).toContain(r.biome);
      expect(r.url).toMatch(new RegExp(`/art/portrait/${r.biome}-(walk_[1-4]|ceo)\\.webp$`));
      expect(r.stage).toEqual({ w: 1170, h: 1560 });
      if (r.url!.endsWith('-ceo.webp')) { expect(r.sign).toBe('Corner Office'); expect(r.plate).toBeUndefined(); }
      else expect(r.plate).toEqual({ x: 585, y: 225 });
    }
    // Other biomes keep their landscape stages.
    for (const r of rooms.filter(x => !['basement', 'postal'].includes(x.biome))) expect(r.portrait).toBeUndefined();
  });
  it('the sign and the floor scale as the panel is drawn (k = 0.5 for 1170 px, or the height once a scene passes 780 px)', () => {
    const k = ROOM_W / 1170, st = { w: 1170, h: 1560 };
    const s = signStyle({ x: 585, y: 225 }, st);
    expect(s['--sv-sign-left']).toBe('calc(50% + max(0.0px, 0.00cqh))');
    expect(s['--sv-sign-top']).toBe(`max(30px, calc(100% - max(${((1560 - 225) * k).toFixed(1)}px, ${((1335 / 1560) * 100).toFixed(2)}cqh)))`);
    const f = floorStyle({ portrait: panel() })!['--sv-floor'];
    expect(f).toBe(`max(44px, min(max(${((470 / 2) * k).toFixed(1)}px, ${((235 / 1560) * 100).toFixed(2)}%), calc(100% - 180px)))`);
    // A plate left of centre measures with min.
    expect(coverLen(-100, st, 'cqh')).toBe(`min(${(-100 * k).toFixed(1)}px, ${((-100 / 1560) * 100).toFixed(2)}cqh)`);
  });
  it('the secret room takes the premises\' portrait panel, else the landscape one', () => {
    expect(secretRoomUrl('basement')).toBe(v05File('stages', 'basement-secret') ?? v05File('stages', 'sewer-secret'));
    ART_LIBRARY.portraitStages = pilot();
    expect(secretRoomUrl('basement')).toBe('/art/portrait/basement-secret.webp');
    expect(secretRoomUrl()).toBe(v05File('stages', 'sewer-secret'));
  });
  it('the divider post is gone for every room; actors read the floor variable', () => {
    const css = readFileSync('src/v04/ui/siteVisit/siteVisit.css', 'utf8');
    expect(css).not.toMatch(/\.sv-room::after/);
    expect(css).toMatch(/\.sv-actor \{ position: absolute; bottom: var\(--sv-floor, 44px\)/);
    expect(css).toMatch(/\.sv-actor\.sv-back \{ bottom: calc\(var\(--sv-floor, 44px\) \+ 52px\)/);
  });
});
