import { describe, expect, it } from 'vitest';
import { portraitStage } from '../src/v04/engine/artLibrary';
import { ROOM_W, portraitPanel, roomUrl, secretRoom, signStyle } from '../src/v04/ui/siteVisit/visitArt';
import { VISIT } from '../src/v04/engine/siteVisitData';

// PS1 (queue row 39, PR #94): the Basement and Postal portrait stages draw in Competitor Analysis.
describe('portrait stages PS1 wiring', () => {
  for (const biome of ['basement', 'postal'])
    for (const panel of ['walk_1', 'walk_2', 'walk_3', 'walk_4', 'secret', 'ceo'] as const)
      it(`${biome} ${panel}: file and metadata (floor row, plate on walk panels)`, () => {
        const p = portraitPanel(biome, panel);
        expect(p?.url).toMatch(new RegExp(`${biome}-${panel}`));
        expect(p?.meta.floorY).toBe(1370);
        expect(!!portraitStage(biome, panel)?.plate).toBe(panel.startsWith('walk_'));
      });

  it('Brimstone (chapter 1, days 1–15, the Basement) walks the four Basement portrait panels with the sign on each plate', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 4; i++) { const r = roomUrl(i, 1); expect(r.portrait).toBeDefined(); expect(r.url).toMatch(/basement-walk_\d/); seen.add(r.url!.match(/walk_\d/)![0]); expect(r.plate).toBeDefined(); expect(signStyle(r.plate!, r.stage)['--sv-sign-top']).toContain('cqh'); } // S5 reconcile: the plate's centre, in the panel's pixels
    expect(seen.size).toBe(4);
  });

  it('Undertow (chapter 2) walks the Postal panels from day 16 and its CEO office on day 30', () => {
    const roomOfDay = (d: number) => Math.floor(((d - 1) * 270) / ROOM_W);
    expect(roomUrl(roomOfDay(17), 2).url).toMatch(/postal-walk_\d/);
    const ceo = roomUrl(roomOfDay(VISIT.bossDay), 2);
    expect(ceo.url).toMatch(/postal-ceo/);
    expect(ceo.sign).toBe('Corner Office');
  });

  it('the secret room draws the premises’ own portrait secret panel', () => {
    expect(secretRoom('basement').url).toMatch(/basement-secret/);
    expect(secretRoom('postal').portrait?.floorY).toBe(1370);
  });

  it('since PS5 every premises draws its portrait panels: no 960×640 walk stage is left (A1, Row 2 PS3–PS5)', () => {
    for (let ch = 1; ch <= 8; ch++) for (let i = 0; i < 16; i++) expect(roomUrl(i, ch).portrait, `chapter ${ch} room ${i}`).toBeDefined();
  });
});
