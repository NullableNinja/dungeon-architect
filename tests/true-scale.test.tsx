// trueScale (A1, Tommy 2026-12-27): characters at true relative heights instead of fit-to-box, behind the `trueScale`
// switch. Checks the size table (content/looks/sizes.json), the look measurements the art processor writes
// (engine/lookMetrics.json), the geometry, and that MonsterSprite / CharacterSprite change only when a caller asks.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import sizes from '../src/v04/content/looks/sizes.json';
import metrics from '../src/v04/engine/lookMetrics.json';
import { CLASS_IDS, MONSTER_IDS } from '../src/v04/engine/types';
import { MONSTER_LOOKS as LOOKS } from '../src/v04/engine/monsterLooks';
import { DEFAULT_METRICS, hoverOf, lookMetrics, sizeClassOf, spriteScale, trueScaleGeometry } from '../src/v04/engine/trueScale';
import { setFeature } from '../src/v04/engine/features';
import { CharacterSprite, MonsterSprite, loadTrueScale } from '../src/v04/ui/art05';
import { trueScaleStyle } from '../src/v04/ui/trueScaleSprite';

afterEach(() => setFeature('trueScale', null));
beforeAll(async () => { await loadTrueScale(); }); // the drawing loads lazily (out of the entry chunk)

describe('trueScale size table', () => {
  it('gives every monster type and hero class a known size class', () => {
    const classes = Object.keys(sizes.classes);
    expect(Object.keys(sizes.monsters).sort()).toEqual([...MONSTER_IDS].sort());
    expect(Object.keys(sizes.heroes).sort()).toEqual([...CLASS_IDS].sort());
    for (const entry of [...Object.values(sizes.monsters), ...Object.values(sizes.heroes)]) expect(classes).toContain(entry.size);
  });
  it("follows Tommy's draft: slime about knee-high, goblin chest-high, humans 1.0, ogre 1.4", () => {
    expect(spriteScale('monster', 'slime_intern')).toBe(0.45);
    expect(spriteScale('monster', 'goblin_grunt')).toBe(0.7);
    expect(spriteScale('hero', 'knight')).toBe(1);
    expect(spriteScale('monster', 'ogre_bouncer')).toBe(1.4);
    expect(sizeClassOf('monster', 'dragon_cfo')).toBe('huge');
    expect(hoverOf('monster', 'wisp_consultant')).toBeGreaterThan(0);
    expect(hoverOf('monster', 'ogre_bouncer')).toBe(0);
  });
});

describe('look measurements (tools/process-v05-art.py)', () => {
  it('cover every combat look and fall inside the cell', () => {
    const table = metrics.monsters as Record<string, number[]>;
    for (const looks of Object.values(LOOKS)) for (const look of looks) {
      const m = table[look];
      expect(m, look).toBeDefined();
      expect(m![0]).toBeGreaterThanOrEqual(0);
      expect(m![1]).toBeLessThanOrEqual(1);
      expect(m![1]).toBeGreaterThan(m![0]!);
    }
    expect(Object.keys(metrics.characters).length).toBeGreaterThan(200);
  });
  it('falls back to the house average for an unmeasured look', () => {
    expect(lookMetrics('monster', 'no_such_look')).toEqual(DEFAULT_METRICS);
  });
});

describe('true-scale geometry', () => {
  it('draws the art at factor × human height with its feet on the floor', () => {
    for (const [kind, id, look] of [['monster', 'slime_intern', 'slime_intern_a_01'], ['monster', 'dragon_cfo', 'dragon_cfo_01'], ['hero', 'knight', 'knight_a_01']] as const) {
      const [top, bottom] = lookMetrics(kind, look);
      const { cell, drop } = trueScaleGeometry(kind, id, look);
      expect(cell * (bottom - top)).toBeCloseTo(spriteScale(kind, id), 6); // art height in human units
      expect(cell * (1 - bottom) - drop).toBeCloseTo(hoverOf(kind, id), 6); // feet lifted only by hover
    }
  });
  it('makes an ogre taller than a knight and a slime shorter, whatever their boxes', () => {
    const height = (kind: 'hero' | 'monster', id: string, look: string) => { const [t, b] = lookMetrics(kind, look); return trueScaleGeometry(kind, id, look).cell * (b - t); };
    const ogreLook = LOOKS.ogre_bouncer[0]!, slimeLook = LOOKS.slime_intern[0]!;
    expect(height('monster', 'ogre_bouncer', ogreLook)).toBeGreaterThan(height('hero', 'knight', 'knight_a_01'));
    expect(height('monster', 'slime_intern', slimeLook)).toBeLessThan(height('hero', 'knight', 'knight_a_01'));
  });
  it('lifts a hovering creature off the floor', () => {
    const look = LOOKS.wisp_consultant[0]!;
    const [, bottom] = lookMetrics('monster', look);
    const { cell, drop } = trueScaleGeometry('monster', 'wisp_consultant', look);
    expect(cell * (1 - bottom) - drop).toBeCloseTo(0.3, 6);
  });
  it('sizes with the container’s --true-human', () => {
    const style = trueScaleStyle('monster', 'ogre_bouncer', LOOKS.ogre_bouncer[0]);
    expect(String(style.width)).toMatch(/^calc\(var\(--true-human, 96px\) \* [\d.]+\)$/);
    expect(style.position).toBe('absolute');
  });
});

describe('sprites', () => {
  const look = LOOKS.ogre_bouncer[0]!;
  it('keep fit-to-box unless the caller asks and the switch is on', () => {
    setFeature('trueScale', false);
    expect(renderToStaticMarkup(<MonsterSprite look={look} type="ogre_bouncer" trueScale />)).not.toContain('data-true-scale');
    setFeature('trueScale', true);
    expect(renderToStaticMarkup(<MonsterSprite look={look} type="ogre_bouncer" />)).not.toContain('data-true-scale');
  });
  it('draw at true scale, bottom-anchored, when asked with the switch on', () => {
    setFeature('trueScale', true);
    const mon = renderToStaticMarkup(<MonsterSprite look={look} type="ogre_bouncer" className="sv-actor-art" trueScale />);
    expect(mon).toContain('data-true-scale');
    expect(mon).toContain('class="v5-true sv-actor-art"');
    expect(mon).toContain('var(--true-human, 96px)');
    expect(mon).toContain('class="v5-mon v5-mon-idle"');
    const hero = renderToStaticMarkup(<CharacterSprite look="knight_a_01" classId="knight" pose="action" trueScale />);
    expect(hero).toContain('class="v5-char v5-char-action"');
    expect(hero).toContain('data-true-scale');
  });
});
