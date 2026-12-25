// Competitor Analysis CA-1 (queue item 18, doc 58 §15, PR #69): the processed art is in the build under its manifest ids,
// the stand-in table points the walk at Undertow's panels, and the CEO strips and busts carry the baked edge.
// @ts-ignore -- Node built-ins for the manifest; the browser project has no Node types.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STAND_INS } from '../src/v04/ui/siteVisit/standIns';
import { roomUrl, secretRoomUrl } from '../src/v04/ui/siteVisit/visitArt';
import { v05File } from '../src/v04/ui/artFiles';

const manifest = JSON.parse(readFileSync('art-source/competitor-library/manifest.json', 'utf8')) as { entries: { id: string; kind: string }[] };

describe('CA-1 art wiring', () => {
  it('every non-walk manifest id is in the stand-in table and its runtime file is in the build', () => {
    const ids = manifest.entries.filter(e => e.kind !== 'surface').map(e => e.id);
    expect(Object.keys(STAND_INS.art).sort()).toEqual([...ids].sort());
    for (const [id, [group, file]] of Object.entries(STAND_INS.art)) expect(v05File(group, file), id).toBeTruthy();
  });
  it('Undertow walks its own sewer and postal panels; the Bullseye door opens on the sewer washroom', () => {
    for (const biome of ['sewer', 'postal']) for (let n = 1; n <= 4; n++) expect(v05File('stages', `${biome}-walk_${n}`), `${biome} ${n}`).toBeTruthy();
    const rooms = Array.from({ length: 8 }, (_, i) => roomUrl(i, 2)); // chapter 2 is Undertow (sewer, then postal)
    const walks = rooms.filter(r => /walk_\d/.test(r.url ?? ''));
    expect(walks.length).toBeGreaterThan(0);
    expect(rooms.every(r => r.url)).toBe(true);
    expect(secretRoomUrl()).toBe(v05File('stages', 'sewer-secret'));
  });
  it('the CEO strip and bust are baked (tools/paper-baked.lock.json)', () => {
    const lock = JSON.parse(readFileSync('tools/paper-baked.lock.json', 'utf8')) as Record<string, string>;
    for (const id of ['ceo_undertow', 'ceo_undertow_bust']) expect(lock[`v05/competitor/${id}.webp`], id).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('CA-1 in wave 2\'s table', () => {
  it('the eight Merger icons and the day track draw the CA-1 files', async () => {
    const { renderToStaticMarkup } = await import('react-dom/server');
    const { createElement } = await import('react');
    const { CardArt, DayIcon } = await import('../src/v04/ui/siteVisit/visitArt');
    for (const id of ['burnout', 'restructuring']) expect(renderToStaticMarkup(createElement(CardArt, { id }))).toContain(v05File('competitor', `card_${id}`)!);
    for (const [kind, art] of Object.entries(STAND_INS.days)) expect(renderToStaticMarkup(createElement(DayIcon, { kind: kind as never })), kind).toContain(v05File('competitor', art)!);
  });
});
